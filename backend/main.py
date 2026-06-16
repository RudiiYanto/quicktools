from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pdf2docx import Converter
import os
import uuid
import tempfile
from routers import merge
from routers import compress
from routers import protect
from routers import unlock
from routers import split
from routers import rotate
from routers import pdf_to_jpg
from routers import watermark
from routers import crop
from routers import page_numbers
from routers import pdf_to_powerpoint
from routers import pdf_to_excel
from routers import organize
from routers import sign_pdf
from routers import repair
from routers import redact
from routers import ocr
from routers import compare
from routers import scan
from routers import ppt_to_pdf
from routers import html_to_pdf
from routers import pdf_to_pdfa
from routers import translate_pdf
from routers import edit_pdf
from routers import word_to_pdf
from routers import excel_to_pdf
import asyncio
import concurrent.futures

import models
from database import engine
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(merge.router)
app.include_router(compress.router)
app.include_router(protect.router)
app.include_router(unlock.router)
app.include_router(split.router)
app.include_router(rotate.router)
app.include_router(pdf_to_jpg.router)
app.include_router(watermark.router)
app.include_router(crop.router)
app.include_router(page_numbers.router)
app.include_router(pdf_to_powerpoint.router)
app.include_router(pdf_to_excel.router)
app.include_router(organize.router)
app.include_router(sign_pdf.router)
app.include_router(repair.router)
app.include_router(redact.router)
app.include_router(ocr.router)
app.include_router(compare.router)
app.include_router(scan.router)
app.include_router(ppt_to_pdf.router)
app.include_router(html_to_pdf.router)
app.include_router(pdf_to_pdfa.router)
app.include_router(translate_pdf.router)
app.include_router(edit_pdf.router)
app.include_router(word_to_pdf.router)
from routers import excel_to_pdf
from routers import report
from routers import auth
from routers import payment
from routers import network
from routers import usage
from routers import analytics

app.include_router(excel_to_pdf.router)
app.include_router(report.router)
app.include_router(auth.router)
app.include_router(payment.router)
app.include_router(network.router, prefix="/network")
app.include_router(usage.router)
app.include_router(analytics.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Terima permintaan from domain manapun (termasuk localhost and internet)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/convert/pdf-to-word")
async def convert_pdf_to_word(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    pdf_path = os.path.join(temp_dir, f"{unique_id}.pdf")
    docx_path = os.path.join(temp_dir, f"{unique_id}.docx")
    
    with open(pdf_path, "wb") as f:
        f.write(await file.read())

    def run_converter():
        from docx import Document
        from docx.shared import Pt, RGBColor
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        from docx.enum.table import WD_TABLE_ALIGNMENT
        from docx.oxml.ns import qn
        from docx.oxml import OxmlElement
        import fitz  # PyMuPDF

        # ═══════════════════════════════════════════════════════════════
        # LANGKAH 0: Quick-scan PDF dengan PyMuPDF (INSTAN, < 0.1 detik)
        # Tentukan apakah PDF punya teks digital or scanned (gambar)
        # ═══════════════════════════════════════════════════════════════
        pdf_doc = fitz.open(pdf_path)
        
        total_digital_text = ""
        pages_with_content = []  # Track halaman yang punya isi
        for page_idx in range(len(pdf_doc)):
            page = pdf_doc[page_idx]
            page_text = page.get_text("text").strip()
            total_digital_text += page_text
            if len(page_text) > 5:
                pages_with_content.append(page_idx)
        
        has_digital_text = len(total_digital_text.strip()) > 30
        pdf_doc.close()

        # ═══════════════════════════════════════════════════════════════
        # STRATEGY 1 (AKURAT): pdf2docx — Layout paling presisi
        # ═══════════════════════════════════════════════════════════════
        if has_digital_text:
            try:
                cv = Converter(pdf_path)
                cv.convert(docx_path, start=0, end=None)
                cv.close()

                if os.path.exists(docx_path):
                    doc = Document(docx_path)
                    para_text = "\n".join([p.text for p in doc.paragraphs]).strip()
                    table_text = ""
                    for tbl in doc.tables:
                        for row in tbl.rows:
                            for cell in row.cells:
                                table_text += cell.text + " "
                    if len((para_text + " " + table_text).strip()) > 30:
                        return  # pdf2docx berhasil! Output paling akurat.
            except Exception:
                pass

        # ═══════════════════════════════════════════════════════════════
        # STRATEGY 2 (FALLBACK): PyMuPDF + pdfplumber
        # Dijalankan hanya jika pdf2docx gagal total
        # ═══════════════════════════════════════════════════════════════
        if has_digital_text:
            import pdfplumber
            
            try:
                pdf_doc = fitz.open(pdf_path)
                doc = Document()
                
                style = doc.styles['Normal']
                font = style.font
                font.name = 'Calibri'
                font.size = Pt(11)
                
                with pdfplumber.open(pdf_path) as plumber:
                    pages_written = 0
                    for page_num in range(len(pdf_doc)):
                        page = pdf_doc[page_num]
                        
                        # Skip halaman kosong
                        if page_num not in pages_with_content:
                            continue
                        
                        if pages_written > 0:
                            doc.add_page_break()
                        
                        plumber_page = plumber.pages[page_num] if page_num < len(plumber.pages) else None
                        
                        # Deteksi tabel
                        tables_data = []
                        table_bboxes = []
                        if plumber_page:
                            try:
                                found_tables = plumber_page.find_tables()
                                for ft in found_tables:
                                    tdata = ft.extract()
                                    if tdata and len(tdata) > 0:
                                        tables_data.append(tdata)
                                        table_bboxes.append(ft.bbox)
                            except Exception:
                                pass
                        
                        blocks = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)["blocks"]
                        
                        non_table_blocks = []
                        for block in blocks:
                            if block["type"] != 0:
                                continue
                            bx0, by0, bx1, by1 = block["bbox"]
                            cy = (by0 + by1) / 2
                            cx = (bx0 + bx1) / 2
                            
                            in_table = False
                            for tbbox in table_bboxes:
                                tx0, ttop, tx1, tbottom = tbbox
                                if tx0 - 5 <= cx <= tx1 + 5 and ttop - 5 <= cy <= tbottom + 5:
                                    in_table = True
                                    break
                            
                            if not in_table:
                                non_table_blocks.append(block)
                        
                        elements = []
                        for block in non_table_blocks:
                            elements.append({"type": "text", "y": block["bbox"][1], "block": block})
                        for i, tdata in enumerate(tables_data):
                            ty = table_bboxes[i][1] if i < len(table_bboxes) else 0
                            elements.append({"type": "table", "y": ty, "data": tdata})
                        elements.sort(key=lambda e: e["y"])
                        
                        page_width = page.rect.width
                        for elem in elements:
                            if elem["type"] == "text":
                                for line in elem["block"].get("lines", []):
                                    para = doc.add_paragraph()
                                    
                                    lx0 = line["bbox"][0]
                                    lx1 = line["bbox"][2]
                                    center_x = (lx0 + lx1) / 2
                                    
                                    if abs(center_x - page_width / 2) < 30:
                                        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                                    elif lx0 > page_width * 0.55:
                                        para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
                                    
                                    for span in line.get("spans", []):
                                        text = span.get("text", "")
                                        if not text:
                                            continue
                                        
                                        run = para.add_run(text)
                                        
                                        size = span.get("size", 11)
                                        size = max(6, min(72, size))
                                        run.font.size = Pt(size)
                                        
                                        flags = span.get("flags", 0)
                                        fn = span.get("font", "")
                                        if (flags & 16) or "bold" in fn.lower() or "heavy" in fn.lower():
                                            run.bold = True
                                        if (flags & 2) or "italic" in fn.lower() or "oblique" in fn.lower():
                                            run.italic = True
                                        
                                        color = span.get("color", 0)
                                        if color and color != 0:
                                            r_v = (color >> 16) & 0xFF
                                            g_v = (color >> 8) & 0xFF
                                            b_v = color & 0xFF
                                            if r_v or g_v or b_v:
                                                run.font.color.rgb = RGBColor(r_v, g_v, b_v)
                                        
                                        clean_fn = fn.split("+")[-1].split("-")[0].split(",")[0].strip()
                                        if clean_fn:
                                            run.font.name = clean_fn
                            
                            elif elem["type"] == "table":
                                tdata = elem["data"]
                                if not tdata:
                                    continue
                                num_rows = len(tdata)
                                num_cols = max(len(r) for r in tdata) if tdata else 0
                                if num_rows == 0 or num_cols == 0:
                                    continue
                                
                                word_table = doc.add_table(rows=num_rows, cols=num_cols)
                                word_table.style = 'Table Grid'
                                word_table.alignment = WD_TABLE_ALIGNMENT.CENTER
                                
                                for ri, row in enumerate(tdata):
                                    for ci in range(num_cols):
                                        cell_text = str(row[ci] or "").strip() if ci < len(row) else ""
                                        cell = word_table.cell(ri, ci)
                                        cell.text = cell_text
                                        
                                        for p in cell.paragraphs:
                                            for r in p.runs:
                                                r.font.size = Pt(10)
                                                r.font.name = 'Calibri'
                                        
                                        if ri == 0:
                                            for p in cell.paragraphs:
                                                for r in p.runs:
                                                    r.bold = True
                                                shading = OxmlElement('w:shd')
                                                shading.set(qn('w:fill'), 'D9E2F3')
                                                shading.set(qn('w:val'), 'clear')
                                                cell._element.get_or_add_tcPr().append(shading)
                                
                                doc.add_paragraph()
                        
                        pages_written += 1
                
                doc.save(docx_path)
                pdf_doc.close()
                return
                
            except Exception:
                try:
                    pdf_doc.close()
                except:
                    pass

        # ═══════════════════════════════════════════════════════════════
        # STRATEGY 3: OCR untuk Scanned PDF (Gambar/Foto)
        # Menggunakan Tesseract TSV mode + skip halaman kosong
        # ═══════════════════════════════════════════════════════════════
        import pytesseract
        from PIL import Image
        import io

        pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
        if not os.path.exists(pytesseract.pytesseract.tesseract_cmd):
            pytesseract.pytesseract.tesseract_cmd = 'tesseract'

        pdf_doc = fitz.open(pdf_path)
        doc_ocr = Document()
        style = doc_ocr.styles['Original']
        style.font.name = 'Calibri'
        style.font.size = Pt(11)

        pages_written = 0
        for page_num in range(len(pdf_doc)):
            page = pdf_doc.load_page(page_num)
            
            # Quick check: skip halaman yang benar-benar kosong (putih polos)
            pix_small = page.get_pixmap(matrix=fitz.Matrix(0.5, 0.5))  # Low-res check
            samples = pix_small.samples
            # Jika semua pixel putih/hampir putih → skip
            if len(samples) > 0:
                avg_val = sum(samples) / len(samples)
                if avg_val > 250:  # Hampir full putih
                    continue
            
            if pages_written > 0:
                doc_ocr.add_page_break()

            # Render 300 DPI untuk OCR
            pix = page.get_pixmap(matrix=fitz.Matrix(3, 3))
            img_data = pix.tobytes("png")
            img = Image.open(io.BytesIO(img_data))

            try:
                tsv_data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DATAFRAME)
                tsv_data = tsv_data[tsv_data['conf'] > 0].copy()
                
                if tsv_data.empty:
                    continue  # Skip halaman tanpa teks terdeteksi
                
                grouped = tsv_data.groupby(['block_num', 'line_num'])
                
                lines_list = []
                for (block_num, line_num), group in grouped:
                    words = group.sort_values('word_num')
                    line_text = " ".join(str(w) for w in words['text'].tolist())
                    lines_list.append({
                        "text": line_text.strip(),
                        "block": block_num,
                        "left": words['left'].mean(),
                        "top": words['top'].iloc[0],
                        "height": words['height'].mean()
                    })
                
                blocks_dict = {}
                for ln in lines_list:
                    b = ln["block"]
                    if b not in blocks_dict:
                        blocks_dict[b] = []
                    blocks_dict[b].append(ln)
                
                for block_num in sorted(blocks_dict.keys()):
                    for ln in blocks_dict[block_num]:
                        text = ln["text"]
                        if not text:
                            continue
                        
                        para = doc_ocr.add_paragraph()
                        run = para.add_run(text)
                        
                        est_size = max(8, min(14, ln["height"] / 3.0))
                        run.font.size = Pt(est_size)
                        run.font.name = 'Calibri'
                        
                        img_w = img.width
                        lc = ln["left"] + (len(text) * est_size * 0.3)
                        if abs(lc - img_w / 2) < img_w * 0.15:
                            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                
                pages_written += 1
                
            except Exception:
                extracted_text = pytesseract.image_to_string(img)
                if extracted_text.strip():
                    doc_ocr.add_paragraph(extracted_text)
                    pages_written += 1

        doc_ocr.save(docx_path)
        pdf_doc.close()

    try:
        loop = asyncio.get_running_loop()
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            await loop.run_in_executor(pool, run_converter)

        return FileResponse(
            path=docx_path,
            filename=file.filename.replace(".pdf", ".docx"),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
    except Exception as e:
        return {"error": str(e)}
