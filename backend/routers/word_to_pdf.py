from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import os
import uuid
import tempfile
import fitz  # PyMuPDF - for post-process compression

router = APIRouter()

@router.post("/convert/word-to-pdf")
async def word_to_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    ext = os.path.splitext(file.filename or "doc.docx")[1].lower()
    input_path = os.path.join(temp_dir, f"input_{unique_id}{ext}")
    output_path = os.path.join(temp_dir, f"PDF_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_path, "wb") as f:
            f.write(await file.read())
        
        converted = False
        
        # ═══════════════════════════════════════════════════════════
        # STRATEGY 1: docx2pdf (menggunakan Microsoft Word COM)
        # Paling akurat karena pakai engine Word asli
        # ═══════════════════════════════════════════════════════════
        if not converted:
            try:
                from docx2pdf import convert
                convert(input_path, output_path)
                if os.path.exists(output_path) and os.path.getsize(output_path) > 100:
                    converted = True
            except Exception:
                pass
        
        # ═══════════════════════════════════════════════════════════
        # STRATEGY 2: LibreOffice command line (fallback)
        # ═══════════════════════════════════════════════════════════
        if not converted:
            try:
                import subprocess
                # Cari LibreOffice
                lo_paths = [
                    r"C:\Program Files\LibreOffice\program\soffice.exe",
                    r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
                    "soffice"
                ]
                lo_exe = None
                for p in lo_paths:
                    if os.path.exists(p) or p == "soffice":
                        lo_exe = p
                        break
                
                if lo_exe:
                    result = subprocess.run([
                        lo_exe, "--headless", "--convert-to", "pdf",
                        "--outdir", temp_dir, input_path
                    ], capture_output=True, timeout=60)
                    
                    # LibreOffice output filename = input filename with .pdf
                    lo_output = os.path.join(temp_dir, f"input_{unique_id}.pdf")
                    if os.path.exists(lo_output):
                        os.rename(lo_output, output_path)
                        converted = True
            except Exception:
                pass
        
        # ═══════════════════════════════════════════════════════════
        # STRATEGY 3: python-docx + reportlab/fpdf (basic fallback)
        # ═══════════════════════════════════════════════════════════
        if not converted:
            try:
                from docx import Document
                from fpdf import FPDF
                
                doc = Document(input_path)
                pdf = FPDF()
                pdf.set_auto_page_break(auto=True, margin=15)
                pdf.add_page()
                pdf.set_font("Arial", size=11)
                
                for para in doc.paragraphs:
                    text = para.text.strip()
                    if not text:
                        pdf.ln(5)
                        continue
                    
                    # Deteksi heading
                    style_name = (para.style.name or "").lower()
                    if "heading 1" in style_name:
                        pdf.set_font("Arial", "B", 16)
                        pdf.ln(8)
                    elif "heading 2" in style_name:
                        pdf.set_font("Arial", "B", 14)
                        pdf.ln(6)
                    elif "heading 3" in style_name:
                        pdf.set_font("Arial", "B", 12)
                        pdf.ln(4)
                    else:
                        # Cek bold from runs
                        has_bold = any(r.bold for r in para.runs if r.bold)
                        if has_bold:
                            pdf.set_font("Arial", "B", 11)
                        else:
                            pdf.set_font("Arial", "", 11)
                    
                    # Encode text aman
                    safe_text = text.encode('latin-1', 'replace').decode('latin-1')
                    pdf.multi_cell(0, 7, safe_text)
                    pdf.set_font("Arial", "", 11)
                
                # Tabel from docx
                for table in doc.tables:
                    pdf.ln(5)
                    for row in table.rows:
                        row_text = " | ".join(cell.text.strip() for cell in row.cells)
                        safe_row = row_text.encode('latin-1', 'replace').decode('latin-1')
                        pdf.set_font("Arial", "", 9)
                        pdf.multi_cell(0, 6, safe_row)
                    pdf.ln(3)
                
                pdf.output(output_path)
                if os.path.exists(output_path):
                    converted = True
            except Exception:
                pass
        
        if not converted:
            return {"error": "Gagal mengkonversi dokumen. Pastikan format file valid."}
        
        # Cleanup input
        if os.path.exists(input_path):
            os.remove(input_path)
        
        out_filename = f"PDF_{os.path.splitext(file.filename or 'document')[0]}.pdf"
        
        # POSTPROCESS COMPRESSION
        try:
            comp_doc = fitz.open(output_path)
            comp_path = output_path.replace('.pdf', '_comp.pdf')
            comp_doc.save(comp_path, garbage=4, deflate=True, clean=True)
            comp_doc.close()
            os.replace(comp_path, output_path)
        except:
            pass
        
        return FileResponse(
            path=output_path,
            filename=out_filename,
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
