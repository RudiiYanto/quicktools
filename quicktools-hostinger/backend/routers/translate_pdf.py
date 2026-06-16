import tempfile
import os
import uuid
from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse

router = APIRouter()

@router.post("/convert/translate-pdf")
def convert_translate_pdf(file: UploadFile = File(...), lang: str = Form("id")):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    pdf_path = os.path.join(temp_dir, f"{unique_id}_raw.pdf")
    out_path = os.path.join(temp_dir, f"{unique_id}_TERJEMAHAN.pdf")
    
    with open(pdf_path, "wb") as f:
        f.write(file.file.read())
        
    try:
        import fitz
        import concurrent.futures
        
        doc = fitz.open(pdf_path)
        
        # ═══════════════════════════════════════════════════════════════
        # STRATEGI FINAL: DETEKSI GARIS TABEL + INSERT_TEXT
        #
        # 1. Deteksi GARIS VERTIKAL TABEL dari drawings di setiap halaman
        #    → ini memberikan batas kolom yang PASTI (bukan tebakan)
        # 2. Untuk setiap baris teks, cari garis vertikal terdekat
        #    di sebelah KANAN origin → itu batas sel yang TEPAT
        # 3. Gunakan batas sel untuk width guard
        # 4. Font size dikurangi HANYA jika teks melewati batas sel
        #    yang sebenarnya, dengan pengurangan MINIMAL
        # ═══════════════════════════════════════════════════════════════
        
        all_lines_info = []
        unique_texts = set()
        page_vlines = {}  # Garis vertikal per halaman
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            
            # DETEKSI GARIS VERTIKAL TABEL
            vlines = set()
            try:
                drawings = page.get_drawings()
                for d in drawings:
                    for item in d.get("items", []):
                        if item[0] == "l":  # line segment
                            p1 = item[1]
                            p2 = item[2]
                            # Garis vertikal: x0 ≈ x1 (selisih < 2px)
                            if abs(p1.x - p2.x) < 2 and abs(p1.y - p2.y) > 10:
                                vlines.add(round(p1.x, 1))
                        elif item[0] == "re":  # rectangle (border sel)
                            rect = item[1]
                            vlines.add(round(rect.x0, 1))
                            vlines.add(round(rect.x1, 1))
            except Exception:
                pass
            
            page_vlines[page_num] = sorted(vlines)
            
            # EXTRACT TEXT per LINE
            text_dict = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)
            
            for block in text_dict.get("blocks", []):
                if block.get("type") != 0:
                    continue
                    
                for line in block.get("lines", []):
                    spans = line.get("spans", [])
                    if not spans:
                        continue
                    
                    full_text = ""
                    for sp in spans:
                        full_text += sp.get("text", "")
                    full_text = full_text.strip()
                    
                    if not full_text or len(full_text) < 1:
                        continue
                    
                    dominant_span = max(spans, key=lambda s: len(s.get("text", "")))
                    first_span = spans[0]
                    
                    lx0 = min(s["bbox"][0] for s in spans)
                    ly0 = min(s["bbox"][1] for s in spans)
                    lx1 = max(s["bbox"][2] for s in spans)
                    ly1 = max(s["bbox"][3] for s in spans)
                    
                    origin = first_span.get("origin", [lx0, ly1])
                    
                    d_flags = dominant_span.get("flags", 0)
                    d_font = dominant_span.get("font", "")
                    is_bold = (d_flags & 16) != 0 or "bold" in d_font.lower()
                    
                    line_info = {
                        "page_num": page_num,
                        "text": full_text,
                        "bbox": [lx0, ly0, lx1, ly1],
                        "origin": origin,
                        "size": dominant_span.get("size", 10.0),
                        "color": dominant_span.get("color", 0),
                        "is_bold": is_bold,
                        "spans": spans,
                    }
                    all_lines_info.append(line_info)
                    unique_texts.add(full_text)
        
        # PHASE 2: Batch translate
        unique_texts_list = list(unique_texts)
        translation_cache = {}
        
        def translate_chunk(chunk):
            if not chunk:
                return
            separator = " \n\n###\n\n "
            combined = separator.join(chunk)
            try:
                from deep_translator import GoogleTranslator
                translator = GoogleTranslator(source='auto', target=lang)
                result = translator.translate(combined)
                parts = result.split("###")
                if len(parts) == len(chunk):
                    for i, orig in enumerate(chunk):
                        translation_cache[orig] = parts[i].strip()
                else:
                    raise Exception("Split mismatch")
            except Exception:
                from deep_translator import GoogleTranslator
                translator = GoogleTranslator(source='auto', target=lang)
                for orig in chunk:
                    try:
                        translation_cache[orig] = translator.translate(orig)
                    except Exception:
                        translation_cache[orig] = orig
        
        chunks = [unique_texts_list[i:i + 15] for i in range(0, len(unique_texts_list), 15)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            executor.map(translate_chunk, chunks)
        
        # PHASE 3: Kelompokkan per halaman
        pages_lines = {}
        for ln in all_lines_info:
            pn = ln["page_num"]
            if pn not in pages_lines:
                pages_lines[pn] = []
            pages_lines[pn].append(ln)
        
        # Fungsi: cari batas kanan sel dari garis vertikal tabel
        def find_cell_right(origin_x, vlines_sorted):
            """Cari garis vertikal pertama di sebelah KANAN origin_x"""
            for vx in vlines_sorted:
                if vx > origin_x + 5:
                    return vx
            return None
        
        # PHASE 4: Redact + Insert
        for page_num, lines_list in pages_lines.items():
            page = doc[page_num]
            vlines = page_vlines.get(page_num, [])
            
            # Redact per span
            for ln in lines_list:
                for sp in ln["spans"]:
                    sb = sp["bbox"]
                    page.add_redact_annot(
                        fitz.Rect(sb[0] - 0.3, sb[1] - 0.3, sb[2] + 0.3, sb[3] + 0.3)
                    )
            page.apply_redactions(images=0, graphics=0)
            
            # Insert teks terjemahan
            for ln in lines_list:
                original_text = ln["text"]
                translated = translation_cache.get(original_text, original_text)
                if not translated:
                    translated = original_text
                
                size = ln["size"]
                color_int = ln["color"]
                origin = ln["origin"]
                
                r_c = ((color_int >> 16) & 255) / 255.0
                g_c = ((color_int >> 8) & 255) / 255.0
                b_c = (color_int & 255) / 255.0
                
                f_name = "hebo" if ln["is_bold"] else "helv"
                
                # Cari batas sel dari garis vertikal tabel
                cell_right = find_cell_right(origin[0], vlines)
                
                fit_size = size
                if cell_right is not None:
                    max_width = cell_right - origin[0]
                    try:
                        text_width = fitz.get_text_length(translated, fontname=f_name, fontsize=fit_size)
                        
                        if text_width > max_width:
                            # GUARD PROPORSIONAL: sesuaikan dengan tingkat overflow
                            overflow_ratio = text_width / max_width
                            
                            if overflow_ratio <= 1.15:
                                # Sedikit overflow (≤15%): maks 0.5pt
                                max_reduce = 0.5
                            elif overflow_ratio <= 1.40:
                                # Sedang (15-40%): maks 1.5pt
                                max_reduce = 1.5
                            else:
                                # Banyak (>40%, German/dll): maks 2.5pt
                                max_reduce = 2.5
                            
                            min_size = max(size - max_reduce, 4.0)
                            while text_width > max_width and fit_size > min_size:
                                fit_size -= 0.1
                                text_width = fitz.get_text_length(translated, fontname=f_name, fontsize=fit_size)
                    except Exception:
                        fit_size = size
                
                try:
                    page.insert_text(
                        (origin[0], origin[1]),
                        translated,
                        fontsize=fit_size,
                        fontname=f_name,
                        color=(r_c, g_c, b_c),
                    )
                except Exception:
                    pass

        doc.save(out_path, garbage=4, deflate=True, clean=True)
        doc.close()

        return FileResponse(out_path, filename=f"Translate_{lang.upper()}_{file.filename}")
    except Exception as e:
        from fpdf import FPDF
        pdf_err = FPDF()
        pdf_err.add_page()
        pdf_err.set_font("Arial", size=10)
        pdf_err.multi_cell(190, 8, txt=f"Terjadi Kesalahan Mesin Terjemahan: {str(e)}")
        pdf_err.output(out_path)
        return FileResponse(out_path, filename="Error_Terjemahan.pdf")
