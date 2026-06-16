from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse, JSONResponse
import tempfile
import os
import uuid
import fitz
import json
import logging

router = APIRouter()

# Map PDF internal font names to web-safe CSS font families
def map_pdf_font_to_web(pdf_font_name: str) -> str:
    """Map PDF font name to a CSS-safe font family for frontend display."""
    f = pdf_font_name.lower()
    # Strip subset prefix like "ABCDEF+"
    if "+" in f:
        f = f.split("+", 1)[1]
    
    if any(k in f for k in ["arial", "helvetica", "helv", "sans"]):
        return "Arial, Helvetica, sans-serif"
    elif any(k in f for k in ["times", "tiro", "serif"]):
        return "Times New Roman, Times, serif"
    elif any(k in f for k in ["courier", "cour", "mono", "consolas", "menlo"]):
        return "Courier New, Courier, monospace"
    elif any(k in f for k in ["calibri"]):
        return "Calibri, Arial, sans-serif"
    elif any(k in f for k in ["cambria"]):
        return "Cambria, Times New Roman, serif"
    elif any(k in f for k in ["georgia"]):
        return "Georgia, Times New Roman, serif"
    elif any(k in f for k in ["verdana"]):
        return "Verdana, Geneva, sans-serif"
    elif any(k in f for k in ["tahoma"]):
        return "Tahoma, Geneva, sans-serif"
    elif any(k in f for k in ["trebuchet"]):
        return "Trebuchet MS, sans-serif"
    elif any(k in f for k in ["impact"]):
        return "Impact, sans-serif"
    elif any(k in f for k in ["comic"]):
        return "Comic Sans MS, sans-serif"
    elif any(k in f for k in ["garamond"]):
        return "Garamond, Times New Roman, serif"
    elif any(k in f for k in ["palatino"]):
        return "Palatino, Times New Roman, serif"
    elif any(k in f for k in ["book", "bookman"]):
        return "Bookman, Times New Roman, serif"
    elif any(k in f for k in ["symbol"]):
        return "Symbol, serif"
    else:
        return "Arial, Helvetica, sans-serif"

# Map font info to the best PyMuPDF base14 font for export
def map_font_to_fitz(font_family: str, original_font: str, is_bold: bool, is_italic: bool) -> str:
    """Map font information to the best PyMuPDF base14 font name."""
    # Use originalFont if available for better detection
    check_str = (original_font or font_family or "").lower()
    if "+" in check_str:
        check_str = check_str.split("+", 1)[1]
    
    # Also check font_family
    family_lower = (font_family or "").lower()
    
    # Detect base family
    if any(k in check_str for k in ["times", "tiro", "cambria", "georgia", "garamond", "palatino", "book"]):
        base = "ti"
    elif any(k in check_str for k in ["courier", "cour", "mono", "consolas", "menlo"]):
        base = "co"
    elif any(k in family_lower for k in ["times", "serif", "georgia", "cambria", "garamond", "palatino"]):
        base = "ti"
    elif any(k in family_lower for k in ["courier", "mono", "consolas"]):
        base = "co"
    else:
        base = "he"  # Helvetica as default
    
    # Also check font name itself for bold/italic hints
    if not is_bold:
        is_bold = any(k in check_str for k in ["bold", "black", "heavy", "demi"])
    if not is_italic:
        is_italic = any(k in check_str for k in ["italic", "oblique", "slant"])
    
    # Build font name
    if is_bold and is_italic:
        return base + "bi"
    elif is_bold:
        return base + "bo"
    elif is_italic:
        return base + "it"
    else:
        if base == "he": return "helv"
        elif base == "co": return "cour"
        elif base == "ti": return "tiro"
        return "helv"

@router.post("/convert/edit-pdf/extract-texts")
async def extract_pdf_texts(file: UploadFile = File(...)):
    temp_dir = tempfile.gettempdir()
    unique_id = str(uuid.uuid4())
    pdf_path = os.path.join(temp_dir, f"{unique_id}_extract.pdf")
    
    with open(pdf_path, "wb") as f:
        f.write(await file.read())
        
    pages_data = {}
    try:
        doc = fitz.open(pdf_path)
        for i in range(doc.page_count):
            page = doc[i]
            rect = page.rect
            page_blocks = []
            
            # ============================================================
            # STRATEGY 1: Dict mode — most detailed (font info, color, bold/italic)
            # Works for most PDFs with standard text encoding
            # ============================================================
            blocks = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE | fitz.TEXT_PRESERVE_LIGATURES | fitz.TEXT_PRESERVE_IMAGES).get("blocks", [])
            
            line_idx = 0
            for b_idx, block in enumerate(blocks):
                if block.get("type", 0) != 0:
                    continue  # Skip image blocks
                    
                for line in block.get("lines", []):
                    spans = line.get("spans", [])
                    if not spans:
                        continue
                    
                    # Collect all spans in this line, splitting by large gaps (columns)
                    segments = []
                    current_text = ""
                    current_bbox = None
                    current_font_size = 12
                    current_font_name = "Helvetica"
                    current_color = 0
                    current_font_weight = "normal"
                    current_font_style = "normal"
                    
                    for span in spans:
                        span_text = span.get("text", "")
                        if not span_text:
                            continue
                            
                        sx0, sy0, sx1, sy1 = span["bbox"]
                        span_size = span.get("size", 12)
                        span_flags = span.get("flags", 0)
                        
                        # Detect bold/italic using BOTH flags (reliable) and font name (fallback)
                        # PyMuPDF flags: bit 0=superscript, bit 1=italic, bit 2=serif, bit 3=monospace, bit 4=bold
                        span_font_name = span.get("font", "Helvetica") or "Helvetica"
                        f_lower = span_font_name.lower()
                        span_is_bold = bool(span_flags & 16) or any(k in f_lower for k in ["bold", "black", "heavy", "demi"])
                        span_is_italic = bool(span_flags & 2) or any(k in f_lower for k in ["italic", "oblique"])
                        
                        if current_bbox is None:
                            current_text = span_text
                            current_bbox = [sx0, sy0, sx1, sy1]
                            current_font_size = span_size
                            current_font_name = span_font_name
                            current_color = span.get("color", 0)
                            current_font_weight = "bold" if span_is_bold else "normal"
                            current_font_style = "italic" if span_is_italic else "normal"
                        else:
                            gap = sx0 - current_bbox[2]
                            threshold = max(span_size * 3, 40)
                            
                            if gap > threshold:
                                if current_text.strip():
                                    segments.append({
                                        "text": current_text,
                                        "bbox": list(current_bbox),
                                        "fontSize": current_font_size,
                                        "fontFamily": current_font_name,
                                        "color": current_color,
                                        "fontWeight": current_font_weight,
                                        "fontStyle": current_font_style,
                                    })
                                current_text = span_text
                                current_bbox = [sx0, sy0, sx1, sy1]
                                current_font_size = span_size
                                current_font_name = span_font_name
                                current_color = span.get("color", 0)
                                current_font_weight = "bold" if span_is_bold else "normal"
                                current_font_style = "italic" if span_is_italic else "normal"
                            else:
                                current_text += span_text
                                current_bbox[0] = min(current_bbox[0], sx0)
                                current_bbox[1] = min(current_bbox[1], sy0)
                                current_bbox[2] = max(current_bbox[2], sx1)
                                current_bbox[3] = max(current_bbox[3], sy1)
                    
                    if current_text.strip() and current_bbox:
                        segments.append({
                            "text": current_text,
                            "bbox": list(current_bbox),
                            "fontSize": current_font_size,
                            "fontFamily": current_font_name,
                            "color": current_color,
                            "fontWeight": current_font_weight,
                            "fontStyle": current_font_style,
                        })
                    
                    for seg_idx, seg in enumerate(segments):
                        text = seg["text"].strip()
                        if not text:
                            continue
                            
                        x0, y0, x1, y1 = seg["bbox"]
                        
                        if (x1 - x0) < 1 or (y1 - y0) < 1:
                            continue
                        
                        c = seg["color"]
                        if isinstance(c, int):
                            r_val = (c >> 16) & 255
                            g_val = (c >> 8) & 255
                            b_val = c & 255
                        else:
                            r_val, g_val, b_val = 0, 0, 0
                        color_hex = f"#{r_val:02x}{g_val:02x}{b_val:02x}"
                        
                        x_pct = (x0 / rect.width) * 100
                        y_pct = (y0 / rect.height) * 100
                        w_pct = ((x1 - x0) / rect.width) * 100
                        h_pct = ((y1 - y0) / rect.height) * 100
                        
                        raw_font = seg["fontFamily"]
                        web_font = map_pdf_font_to_web(raw_font)
                        
                        page_blocks.append({
                            "id": f"orig_{i}_{b_idx}_{line_idx}_{seg_idx}",
                            "page": i + 1,
                            "text": text,
                            "x": x_pct,
                            "y": y_pct,
                            "width": w_pct,
                            "height": h_pct,
                            "fontSize": seg["fontSize"],
                            "fontFamily": web_font,
                            "originalFont": raw_font,
                            "fontWeight": seg["fontWeight"],
                            "fontStyle": seg["fontStyle"],
                            "color": color_hex,
                            "isOriginal": True
                        })
                    
                    line_idx += 1
            
            # ============================================================
            # STRATEGY 2: Word-level extraction fallback
            # For PDFs where dict mode returns empty (CIDFont, Type3 fonts, etc)
            # ============================================================
            if not page_blocks:
                words = page.get_text("words")
                if words:
                    line_groups = {}
                    for w in words:
                        x0, y0, x1, y1, text, block_no, line_no, word_no = w
                        key = f"{block_no}_{line_no}"
                        if key not in line_groups:
                            line_groups[key] = {"texts": [], "bbox": [x0, y0, x1, y1]}
                        else:
                            line_groups[key]["bbox"][0] = min(line_groups[key]["bbox"][0], x0)
                            line_groups[key]["bbox"][1] = min(line_groups[key]["bbox"][1], y0)
                            line_groups[key]["bbox"][2] = max(line_groups[key]["bbox"][2], x1)
                            line_groups[key]["bbox"][3] = max(line_groups[key]["bbox"][3], y1)
                        line_groups[key]["texts"].append(text)
                    
                    for lg_idx, (key, lg) in enumerate(line_groups.items()):
                        full_text = " ".join(lg["texts"]).strip()
                        if not full_text:
                            continue
                        x0, y0, x1, y1 = lg["bbox"]
                        height = y1 - y0
                        est_font_size = max(8, min(72, height * 0.85))
                        
                        x_pct = (x0 / rect.width) * 100
                        y_pct = (y0 / rect.height) * 100
                        w_pct = ((x1 - x0) / rect.width) * 100
                        h_pct = ((y1 - y0) / rect.height) * 100
                        
                        page_blocks.append({
                            "id": f"orig_w_{i}_{lg_idx}",
                            "page": i + 1,
                            "text": full_text,
                            "x": x_pct,
                            "y": y_pct,
                            "width": w_pct,
                            "height": h_pct,
                            "fontSize": est_font_size,
                            "fontFamily": "Helvetica",
                            "fontWeight": "normal",
                            "fontStyle": "normal",
                            "color": "#000000",
                            "isOriginal": True
                        })
            
            # ============================================================
            # STRATEGY 3: Raw text extraction + get_text("rawdict") fallback
            # For PDFs with unusual encodings where dict and words fail
            # ============================================================
            if not page_blocks:
                try:
                    raw_blocks = page.get_text("rawdict", flags=fitz.TEXT_PRESERVE_WHITESPACE).get("blocks", [])
                    for b_idx, block in enumerate(raw_blocks):
                        if block.get("type", 0) != 0:
                            continue
                        for line in block.get("lines", []):
                            chars = []
                            for span in line.get("spans", []):
                                for char in span.get("chars", []):
                                    c_val = char.get("c", "")
                                    if c_val:
                                        chars.append({
                                            "c": c_val,
                                            "bbox": char.get("bbox", [0,0,0,0]),
                                            "size": span.get("size", 12),
                                            "font": span.get("font", "Helvetica"),
                                            "color": span.get("color", 0),
                                        })
                            
                            if not chars:
                                continue
                            
                            # Group chars into segments by proximity
                            segments = []
                            seg_chars = [chars[0]]
                            for ci in range(1, len(chars)):
                                prev = seg_chars[-1]
                                curr = chars[ci]
                                gap = curr["bbox"][0] - prev["bbox"][2]
                                if gap > curr["size"] * 3:
                                    segments.append(seg_chars)
                                    seg_chars = [curr]
                                else:
                                    seg_chars.append(curr)
                            segments.append(seg_chars)
                            
                            for seg_idx, seg_chars in enumerate(segments):
                                text = "".join(c["c"] for c in seg_chars).strip()
                                if not text:
                                    continue
                                
                                seg_x0 = min(c["bbox"][0] for c in seg_chars)
                                seg_y0 = min(c["bbox"][1] for c in seg_chars)
                                seg_x1 = max(c["bbox"][2] for c in seg_chars)
                                seg_y1 = max(c["bbox"][3] for c in seg_chars)
                                
                                if (seg_x1 - seg_x0) < 1 or (seg_y1 - seg_y0) < 1:
                                    continue
                                
                                avg_size = sum(c["size"] for c in seg_chars) / len(seg_chars)
                                c = seg_chars[0]["color"]
                                if isinstance(c, int):
                                    r_val = (c >> 16) & 255
                                    g_val = (c >> 8) & 255
                                    b_val = c & 255
                                else:
                                    r_val, g_val, b_val = 0, 0, 0
                                
                                font_name = seg_chars[0].get("font", "Helvetica") or "Helvetica"
                                f_lower = font_name.lower()
                                
                                page_blocks.append({
                                    "id": f"orig_r_{i}_{b_idx}_{seg_idx}",
                                    "page": i + 1,
                                    "text": text,
                                    "x": (seg_x0 / rect.width) * 100,
                                    "y": (seg_y0 / rect.height) * 100,
                                    "width": ((seg_x1 - seg_x0) / rect.width) * 100,
                                    "height": ((seg_y1 - seg_y0) / rect.height) * 100,
                                    "fontSize": avg_size,
                                    "fontFamily": font_name,
                                    "fontWeight": "bold" if ("bold" in f_lower or "black" in f_lower or "heavy" in f_lower) else "normal",
                                    "fontStyle": "italic" if ("italic" in f_lower or "oblique" in f_lower) else "normal",
                                    "color": f"#{r_val:02x}{g_val:02x}{b_val:02x}",
                                    "isOriginal": True
                                })
                except Exception as raw_err:
                    logging.warning(f"rawdict extraction failed: {raw_err}")
            
            # ============================================================
            # STRATEGY 4: OCR fallback for scanned/image-based PDFs
            # Only runs if ALL previous strategies found zero text
            # ============================================================
            if not page_blocks:
                try:
                    import pytesseract
                    from PIL import Image
                    import io
                    
                    pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
                    if not os.path.exists(pytesseract.pytesseract.tesseract_cmd):
                        pytesseract.pytesseract.tesseract_cmd = 'tesseract'
                    
                    # Render page at 300 DPI for OCR
                    pix = page.get_pixmap(matrix=fitz.Matrix(3, 3))
                    img_data = pix.tobytes("png")
                    img = Image.open(io.BytesIO(img_data))
                    
                    # Use TSV output for bounding box data
                    tsv_data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DATAFRAME)
                    tsv_data = tsv_data[tsv_data['conf'] > 0].copy()
                    
                    if not tsv_data.empty:
                        grouped = tsv_data.groupby(['block_num', 'line_num'])
                        
                        for ocr_idx, ((block_num, line_num), group) in enumerate(grouped):
                            words = group.sort_values('word_num')
                            line_text = " ".join(str(w) for w in words['text'].tolist()).strip()
                            if not line_text:
                                continue
                            
                            # Get bounding box from OCR (in pixel coords at 3x scale)
                            ocr_x0 = words['left'].min()
                            ocr_y0 = words['top'].min()
                            ocr_x1 = (words['left'] + words['width']).max()
                            ocr_y1 = (words['top'] + words['height']).max()
                            avg_height = words['height'].mean()
                            
                            # Convert from OCR pixel coords (3x scale) to page percentage
                            x_pct = (ocr_x0 / (rect.width * 3)) * 100
                            y_pct = (ocr_y0 / (rect.height * 3)) * 100
                            w_pct = ((ocr_x1 - ocr_x0) / (rect.width * 3)) * 100
                            h_pct = ((ocr_y1 - ocr_y0) / (rect.height * 3)) * 100
                            
                            est_font_size = max(8, min(48, avg_height / 3.0))
                            
                            page_blocks.append({
                                "id": f"orig_ocr_{i}_{ocr_idx}",
                                "page": i + 1,
                                "text": line_text,
                                "x": x_pct,
                                "y": y_pct,
                                "width": w_pct,
                                "height": h_pct,
                                "fontSize": est_font_size,
                                "fontFamily": "Helvetica",
                                "fontWeight": "normal",
                                "fontStyle": "normal",
                                "color": "#000000",
                                "isOriginal": True,
                                "isOCR": True
                            })
                            
                except ImportError:
                    logging.warning("pytesseract not available for OCR fallback")
                except Exception as ocr_err:
                    logging.warning(f"OCR extraction failed on page {i+1}: {ocr_err}")
            
            pages_data[str(i + 1)] = page_blocks
        doc.close()
        
    except Exception as e:
        import traceback
        logging.error(f"Failed to extract text: {e}\n{traceback.format_exc()}")
        
    finally:
        if os.path.exists(pdf_path):
            try: os.remove(pdf_path)
            except: pass
            
    return JSONResponse(content=pages_data)

@router.post("/convert/edit-pdf-advanced")
async def convert_edit_pdf_advanced(
    file: UploadFile = File(...), 
    annotations_json: str = Form("[]")
):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    pdf_path = os.path.join(temp_dir, f"{unique_id}_asli.pdf")
    out_path = os.path.join(temp_dir, f"{unique_id}_EDITED.pdf")
    
    with open(pdf_path, "wb") as f:
        f.write(await file.read())
        
    try:
        doc = fitz.open(pdf_path)
        annotations = json.loads(annotations_json)
        
        # PASS 1: Remove original text cleanly (Redactions) 
        redacted_pages = set()
        for ann in annotations:
            orig_bbox = ann.get("originalBbox")
            if orig_bbox:
                page_num = int(ann.get("page", 1)) - 1
                if page_num < 0 or page_num >= doc.page_count:
                    continue
                
                page = doc[page_num]
                rect = page.rect
                
                ox = float(orig_bbox.get("x", 0))
                oy = float(orig_bbox.get("y", 0))
                ow = float(orig_bbox.get("w", 0))
                oh = float(orig_bbox.get("h", 0))
                
                rx0 = (ox / 100.0) * rect.width
                ry0 = (oy / 100.0) * rect.height
                rx1 = rx0 + (ow / 100.0) * rect.width
                ry1 = ry0 + (oh / 100.0) * rect.height
                
                # Keep redaction rect padded to guarantee it intersects and removes all original digital text
                redact_rect = fitz.Rect(rx0 - 1, ry0 - 1, rx1 + 1, ry1 + 1)
                # Use fill=False so NO white boxes break the background (transparent)
                page.add_redact_annot(redact_rect, fill=False)
                redacted_pages.add(page_num)
                
        # Execute all page cleanups before stamping new objects
        for page_num in redacted_pages:
            try:
                # images=0 so we don't accidentally wipe out the whole page on image-heavy PDFs
                doc[page_num].apply_redactions(images=0, graphics=0)
            except Exception as e:
                logging.warning(f"Failed to apply redac on page {page_num}: {e}")
            
        # PASS 2: Stamp all annotations onto specific pages
        for ann in annotations:
            page_num = int(ann.get("page", 1)) - 1
            if page_num < 0 or page_num >= doc.page_count:
                continue
                
            page = doc[page_num]
            rect = page.rect
            ann_type = ann.get("type", "text")
            
            x_pct = float(ann.get("x", 0))
            y_pct = float(ann.get("y", 0))
            
            x_abs = (x_pct / 100.0) * rect.width
            y_abs = (y_pct / 100.0) * rect.height
            
            if ann_type == "image":
                img_data_url = str(ann.get("url", ""))
                if img_data_url.startswith("data:"):
                    try:
                        import base64
                        header, base64_str = img_data_url.split(',', 1)
                        img_bytes = base64.b64decode(base64_str)
                        
                        img_w = float(ann.get("width", 200))
                        img_h = float(ann.get("height", 200))
                        
                        img_rect = fitz.Rect(x_abs, y_abs - (img_h/2), x_abs + img_w, y_abs + (img_h/2))
                        page.insert_image(img_rect, stream=img_bytes)
                    except Exception as img_ex:
                        logging.error(f"Failed to insert image stream: {img_ex}")
                        pass
            elif ann_type == "shape":
                shape_type = str(ann.get("shapeType", "rectangle"))
                w_abs = (float(ann.get("width", 10)) / 100.0) * rect.width
                h_abs = (float(ann.get("height", 10)) / 100.0) * rect.height
                
                shape_rect = fitz.Rect(x_abs, y_abs, x_abs + w_abs, y_abs + h_abs)
                
                color_hex = str(ann.get("color", "#000000"))
                r, g, b = (0, 0, 0)
                if color_hex.startswith("#") and len(color_hex) == 7:
                    try:
                        r = int(color_hex[1:3], 16) / 255.0
                        g = int(color_hex[3:5], 16) / 255.0
                        b = int(color_hex[5:7], 16) / 255.0
                    except: pass
                
                stroke_width = float(ann.get("strokeWidth", 2))
                rotation = float(ann.get("rotation", 0))
                
                color_tup = (r, g, b)
                
                import math
                def rotate_pt(x, y, cx, cy, th_deg):
                    if th_deg == 0: return fitz.Point(x, y)
                    rad = math.radians(th_deg)
                    nx = math.cos(rad) * (x - cx) - math.sin(rad) * (y - cy) + cx
                    ny = math.sin(rad) * (x - cx) + math.cos(rad) * (y - cy) + cy
                    return fitz.Point(nx, ny)
                    
                cx = x_abs + w_abs / 2
                cy = y_abs + h_abs / 2
                
                def rp(x, y):
                    return rotate_pt(x, y, cx, cy, rotation)
                
                if shape_type == "rectangle":
                    pts = [rp(x_abs, y_abs), rp(x_abs+w_abs, y_abs), rp(x_abs+w_abs, y_abs+h_abs), rp(x_abs, y_abs+h_abs)]
                    try:
                        page.draw_polygon(pts, color=color_tup, width=stroke_width)
                    except AttributeError:
                        for si in range(len(pts)):
                            page.draw_line(pts[si], pts[(si+1)%4], color=color_tup, width=stroke_width)
                elif shape_type == "ellipse":
                    c = 0.55228
                    page.draw_bezier(rp(x_abs + w_abs/2, y_abs), rp(x_abs + w_abs*(0.5 + c/2), y_abs), rp(x_abs + w_abs, y_abs + h_abs*(0.5 - c/2)), rp(x_abs + w_abs, y_abs + h_abs/2), color=color_tup, width=stroke_width)
                    page.draw_bezier(rp(x_abs + w_abs, y_abs + h_abs/2), rp(x_abs + w_abs, y_abs + h_abs*(0.5 + c/2)), rp(x_abs + w_abs*(0.5 + c/2), y_abs + h_abs), rp(x_abs + w_abs/2, y_abs + h_abs), color=color_tup, width=stroke_width)
                    page.draw_bezier(rp(x_abs + w_abs/2, y_abs + h_abs), rp(x_abs + w_abs*(0.5 - c/2), y_abs + h_abs), rp(x_abs, y_abs + h_abs*(0.5 + c/2)), rp(x_abs, y_abs + h_abs/2), color=color_tup, width=stroke_width)
                    page.draw_bezier(rp(x_abs, y_abs + h_abs/2), rp(x_abs, y_abs + h_abs*(0.5 - c/2)), rp(x_abs + w_abs*(0.5 - c/2), y_abs), rp(x_abs + w_abs/2, y_abs), color=color_tup, width=stroke_width)
                elif shape_type == "line":
                    page.draw_line(rp(x_abs, y_abs + h_abs*0.5), rp(x_abs + w_abs, y_abs + h_abs*0.5), color=color_tup, width=stroke_width)
                elif shape_type == "arrow":
                    p_start = rp(x_abs, y_abs + h_abs)
                    p_end = rp(x_abs + w_abs, y_abs)
                    page.draw_line(p_start, p_end, color=color_tup, width=stroke_width)
                    p1 = rp(x_abs + w_abs, y_abs)
                    p2 = rp(x_abs + w_abs*0.8, y_abs)
                    p3 = rp(x_abs + w_abs, y_abs + h_abs*0.2)
                    try:
                        page.draw_polygon([p1, p2, p3], color=color_tup, fill=color_tup)
                    except AttributeError:
                        page.draw_line(p1, p2, color=color_tup, width=stroke_width)
                        page.draw_line(p2, p3, color=color_tup, width=stroke_width)
                        page.draw_line(p3, p1, color=color_tup, width=stroke_width)
                elif shape_type == "arc":
                    c = 0.55228
                    p0 = rp(x_abs, y_abs + h_abs)
                    p1 = rp(x_abs, y_abs + h_abs * (1 - c))
                    p2 = rp(x_abs + w_abs * (1 - c), y_abs)
                    p3 = rp(x_abs + w_abs, y_abs)
                    page.draw_bezier(p0, p1, p2, p3, color=color_tup, width=stroke_width)
                elif shape_type == "pentagon":
                    pts = [
                        rp(x_abs + w_abs*0.5, y_abs),
                        rp(x_abs + w_abs, y_abs + h_abs*0.38),
                        rp(x_abs + w_abs*0.81, y_abs + h_abs),
                        rp(x_abs + w_abs*0.19, y_abs + h_abs),
                        rp(x_abs, y_abs + h_abs*0.38)
                    ]
                    try:
                        page.draw_polygon(pts, color=color_tup, width=stroke_width)
                    except AttributeError:
                        page.draw_polyline(pts + [pts[0]], color=color_tup, width=stroke_width)
                elif shape_type == "polyline":
                    pts = [
                        rp(x_abs, y_abs + h_abs*0.5),
                        rp(x_abs + w_abs*0.25, y_abs),
                        rp(x_abs + w_abs*0.5, y_abs + h_abs),
                        rp(x_abs + w_abs*0.75, y_abs),
                        rp(x_abs + w_abs, y_abs + h_abs*0.5)
                    ]
                    try:
                        page.draw_polyline(pts, color=color_tup, width=stroke_width)
                    except AttributeError:
                        for si in range(len(pts)-1):
                            page.draw_line(pts[si], pts[si+1], color=color_tup, width=stroke_width)
                elif shape_type == "cloud":
                    page.draw_bezier(rp(x_abs + w_abs*0.25, y_abs + h_abs*0.6), rp(x_abs - w_abs*0.1, y_abs + h_abs*0.6), rp(x_abs - w_abs*0.1, y_abs + h_abs*0.2), rp(x_abs + w_abs*0.2, y_abs + h_abs*0.2), color=color_tup, width=stroke_width)
                    page.draw_bezier(rp(x_abs + w_abs*0.2, y_abs + h_abs*0.2), rp(x_abs + w_abs*0.2, y_abs - h_abs*0.1), rp(x_abs + w_abs*0.8, y_abs - h_abs*0.1), rp(x_abs + w_abs*0.8, y_abs + h_abs*0.2), color=color_tup, width=stroke_width)
                    page.draw_bezier(rp(x_abs + w_abs*0.8, y_abs + h_abs*0.2), rp(x_abs + w_abs*1.1, y_abs + h_abs*0.2), rp(x_abs + w_abs*1.1, y_abs + h_abs*0.6), rp(x_abs + w_abs*0.75, y_abs + h_abs*0.6), color=color_tup, width=stroke_width)
                    page.draw_line(rp(x_abs + w_abs*0.75, y_abs + h_abs*0.6), rp(x_abs + w_abs*0.25, y_abs + h_abs*0.6), color=color_tup, width=stroke_width)
                    
            else:
                # Text Annotation
                text = str(ann.get("text", ""))
                color_hex = str(ann.get("color", "#000000"))
                
                r, g, b = 0.0, 0.0, 0.0
                if color_hex.startswith("#") and len(color_hex) == 7:
                    try:
                        r = int(color_hex[1:3], 16) / 255.0
                        g = int(color_hex[3:5], 16) / 255.0
                        b = int(color_hex[5:7], 16) / 255.0
                    except:
                        pass
                rgb = (r, g, b)
                
                font_size = float(ann.get("fontSize", 16))
                font_family = str(ann.get("fontFamily", "Helvetica"))
                original_font = str(ann.get("originalFont", ""))
                font_weight = str(ann.get("fontWeight", "normal")).lower()
                font_style = str(ann.get("fontStyle", "normal")).lower()
                text_align = str(ann.get("textAlign", "left")).lower()
                text_decoration = str(ann.get("textDecoration", "none")).lower()
                
                is_bold = "bold" in font_weight
                is_italic = "italic" in font_style
                
                # Use the improved font mapper that checks originalFont
                fitz_font = map_font_to_fitz(font_family, original_font, is_bold, is_italic)

                align_map = {"left": 0, "center": 1, "right": 2, "justify": 3}
                align_val = align_map.get(text_align, 0)
                
                orig_bbox = ann.get("originalBbox")
                margin_y = 0  # Default for orig_bbox path; overridden for new annotations
                
                if orig_bbox:
                    box_w = (float(orig_bbox.get("w", 50)) / 100.0) * rect.width
                    orig_h = (float(orig_bbox.get("h", 5)) / 100.0) * rect.height
                else:
                    # For NEW annotations: calculate actual text width, not percentage
                    try:
                        text_w = fitz.get_text_length(text, fontname=fitz_font, fontsize=font_size)
                    except:
                        text_w = len(text) * font_size * 0.5
                    box_w = max(text_w + font_size * 2, 100)  # text width + padding
                
                if orig_bbox:
                    # For edited original text: use insert_text (baseline-based) for EXACT positioning
                    # y_abs = top of original bounding box
                    # baseline = top + ~80% of font height (ascender)
                    baseline_y = y_abs + font_size * 0.82
                    
                    try:
                        lines = text.split('\n')
                        for line_idx, line_str in enumerate(lines):
                            if not line_str:
                                continue
                            line_y = baseline_y + (line_idx * font_size * 1.2)
                            lx = x_abs
                            if align_val in (1, 2):  # center or right
                                try:
                                    tw = fitz.get_text_length(line_str, fontname=fitz_font, fontsize=font_size)
                                except:
                                    tw = len(line_str) * font_size * 0.5
                                
                                if align_val == 1:  # center
                                    lx = x_abs + (box_w - tw) / 2
                                elif align_val == 2:  # right
                                    lx = x_abs + box_w - tw
                            
                            page.insert_text(
                                fitz.Point(lx, line_y), 
                                line_str, 
                                fontsize=font_size, 
                                fontname=fitz_font, 
                                color=rgb
                            )
                    except Exception as ex:
                        logging.warning(f"insert_text failed: {ex}")
                    # y_abs = top of original bounding box
                        # Fallback to textbox
                        try:
                            text_rect = fitz.Rect(x_abs, y_abs, x_abs + box_w + 10, y_abs + font_size * 2)
                            page.insert_textbox(text_rect, text, fontsize=font_size, fontname=fitz_font, color=rgb, align=align_val)
                        except:
                            pass
                else:
                    # For NEW text annotations: match frontend CSS translate(0, -50%) with lineHeight 1.2
                    # Frontend visual top = y_pos - (fontSize * lineHeight) / 2 = y_pos - fontSize * 0.6
                    margin_y = font_size * 0.6
                    
                    # Use insert_text (baseline method) for precise positioning
                    # Baseline = visual_top + fontSize * 0.82 (ascender)
                    baseline_y = y_abs - margin_y + font_size * 0.82
                    
                    # Handle multi-line text
                    lines = text.split('\n')
                    for line_idx, line_str in enumerate(lines):
                        if not line_str:
                            continue
                        line_y = baseline_y + (line_idx * font_size * 1.2)
                        
                        insert_x = x_abs
                        if align_val in (1, 2):  # center or right
                            try:
                                tw = fitz.get_text_length(line_str, fontname=fitz_font, fontsize=font_size)
                            except:
                                tw = len(line_str) * font_size * 0.5
                            if align_val == 1:  # center
                                insert_x = x_abs + (box_w - tw) / 2
                            elif align_val == 2:  # right
                                insert_x = x_abs + box_w - tw
                        
                        try:
                            page.insert_text(
                                fitz.Point(insert_x, line_y),
                                line_str,
                                fontsize=font_size,
                                fontname=fitz_font,
                                color=rgb
                            )
                        except Exception as ex:
                            logging.warning(f"insert_text failed for new annotation: {ex}")
                
                if text_decoration in ["underline", "line-through"]:
                    words = text.replace("\n", " \n ").split(" ")
                    wrapped_lines = []
                    current_line = ""
                    
                    for w in words:
                        if w == "\n":
                            wrapped_lines.append(current_line)
                            current_line = ""
                            continue
                            
                        test_line = current_line + (" " if current_line else "") + w
                        tw = fitz.get_text_length(test_line, fontname=fitz_font, fontsize=font_size)
                        if tw > box_w and current_line:
                            wrapped_lines.append(current_line)
                            current_line = w
                        else:
                            current_line = test_line
                    if current_line:
                        wrapped_lines.append(current_line)
                        
                    for l_idx, line_str in enumerate(wrapped_lines):
                        if not line_str.strip():
                            continue
                        
                        actual_line_width = fitz.get_text_length(line_str, fontname=fitz_font, fontsize=font_size)
                        lx_start = x_abs
                        if align_val == 1:
                            lx_start = x_abs + (box_w/2) - (actual_line_width/2)
                        elif align_val == 2:
                            lx_start = x_abs + box_w - actual_line_width
                            
                        deco_y = y_abs - margin_y + (font_size * 1.05) + (l_idx * font_size * 1.2)
                        if text_decoration == "line-through":
                            deco_y -= (font_size * 0.35)
                            
                        page.draw_line(fitz.Point(lx_start, deco_y), fitz.Point(lx_start + actual_line_width, deco_y), color=rgb, width=max(1, font_size*0.06))

        # Save with safe settings — avoid clean=True which can corrupt some PDFs
        try:
            doc.save(out_path, garbage=4, deflate=True)
        except Exception as save_err:
            logging.warning(f"Primary save failed: {save_err}, trying fallback save...")
            try:
                doc.save(out_path, garbage=0, deflate=False)
            except Exception as fallback_err:
                doc.close()
                logging.error(f"Fallback save also failed: {fallback_err}")
                return JSONResponse(status_code=500, content={"error": f"Failed to save PDF: {fallback_err}"})
        doc.close()
        
        # Validate output file exists and is a valid PDF (minimum size check)
        if not os.path.exists(out_path):
            return JSONResponse(status_code=500, content={"error": "Output file was not created"})
        
        file_size = os.path.getsize(out_path)
        if file_size < 100:  # A valid PDF is at least a few hundred bytes
            return JSONResponse(status_code=500, content={"error": f"Output PDF is too small ({file_size} bytes), likely corrupt"})
        
        # Quick check: verify the file starts with %PDF header
        with open(out_path, "rb") as check_f:
            header = check_f.read(5)
            if not header.startswith(b"%PDF"):
                return JSONResponse(status_code=500, content={"error": "Generated file is not a valid PDF"})
        
        return FileResponse(
            out_path, 
            filename=file.filename.replace(".pdf", "_Edited_QuickTools.pdf"),
            media_type="application/pdf"
        )
    except Exception as e:
        import traceback
        logging.error(f"Error editing PDF: {e}\n{traceback.format_exc()}")
        return JSONResponse(status_code=400, content={"error": str(e)})
