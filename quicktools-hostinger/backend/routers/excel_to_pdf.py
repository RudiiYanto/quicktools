from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import os
import uuid
import tempfile
import subprocess
import fitz  # PyMuPDF - for post-process compression

router = APIRouter()

@router.post("/convert/excel-to-pdf")
async def excel_to_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    ext = os.path.splitext(file.filename or "file.xlsx")[1].lower()
    input_path = os.path.join(temp_dir, f"input_{unique_id}{ext}")
    output_path = os.path.join(temp_dir, f"PDF_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_path, "wb") as f:
            f.write(await file.read())
        
        converted = False
        
        # ═══════════════════════════════════════════════════════════
        # STRATEGY: pandas + fpdf (Dynamic Page Width)
        # ═══════════════════════════════════════════════════════════
        if not converted:
            try:
                import pandas as pd
                from fpdf import FPDF
                
                if ext in ['.csv', '.tsv', '.txt']:
                    sep = ',' if ext == '.csv' else '\t'
                    df = pd.read_csv(input_path, sep=sep, header=None) # No header assumption
                else:
                    df = pd.read_excel(input_path, header=None)
                
                # Convert string and pastikan aman di fpdf
                df = df.fillna("").astype(str)
                
                # 1. HITUNG LEBAR SETIAP KOLOM (agar muat)
                col_widths = []
                for col_idx in df.columns:
                    # Cari teks paling panjang di kolom ini
                    max_chars = max([len(str(x)) for x in df[col_idx]])
                    # Per char: ~1.6mm pada size 8, plus padding 4mm. Minimal width = 10mm
                    w = float(max(10.0, float(max_chars) * 1.6 + 4.0))
                    col_widths.append(w)
                
                total_req_width = float(sum(col_widths)) + 30.0 # 15mm left + 15mm right margin
                
                # 2. BUAT PDF DENGAN UKURAN KERTAS CUSTOM (Elastis!)
                page_w = float(max(297.0, total_req_width)) # 297mm is A4 Landscape
                page_h = 210.0 # A4 height, bisa di-adjust jika perlu
                
                # Gunakan orientation='P' agar tuple format dipakai apa aandya tanpa FPDF menukarnya jadi vertikal
                pdf = FPDF(orientation='P', unit='mm', format=(page_w, page_h))
                pdf.set_auto_page_break(auto=True, margin=15)
                pdf.add_page()
                pdf.set_font("Arial", size=8)
                
                # 3. RENDER TABEL
                for row_idx, row in df.iterrows():
                    max_h = 6.0
                    for col_idx, cell_data in enumerate(row):
                        safe_text = str(cell_data).encode('latin-1', 'replace').decode('latin-1')
                        pdf.cell(w=float(col_widths[col_idx]), h=max_h, txt=str(safe_text)[:100], border=1, ln=0)
                    pdf.ln(max_h)
                
                pdf.output(output_path)
                if os.path.exists(output_path):
                    converted = True
            except Exception as e:
                pass
            
        if not converted:
            return {"error": "Gagal mengkonversi Excel/CSV to PDF. Pastikan format didukung."}
            
        # Cleanup
        if os.path.exists(input_path):
            os.remove(input_path)
            
        out_filename = f"PDF_{os.path.splitext(file.filename or 'spreadsheet')[0]}.pdf"
        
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
