from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/sign-pdf")
async def sign_pdf(file: UploadFile = File(...), signature: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    sig_img_path = os.path.join(temp_dir, f"sig_{unique_id}.png")
    output_pdf_path = os.path.join(temp_dir, f"Signed_QuickTools_{unique_id}.pdf")
    
    try:
        # Simpan file PDF Asli
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        # Simpan Gambar Tanda Tangan
        with open(sig_img_path, "wb") as f:
            f.write(await signature.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Tempelkan Gambar Tanda Tangan to Lembar *Paling Akhir* milik Dokumen (Bottom Right)
        last_page = doc[-1] # Dapatkan halaman index terakhir
        rect = last_page.rect
        
        # Tentukan letak presisi gambar pada sudut Kanan Bawah
        # Kita setel ukuran tanda tangannya lebar=180px and tinggi proporsi=90px
        sig_width = 180
        sig_height = 90
        
        # Hitung Posisi Koordinat Pojok Kanan Bawah dengan Margin 40px
        x0 = rect.width - sig_width - 40
        y0 = rect.height - sig_height - 40
        x1 = rect.width - 40
        y1 = rect.height - 40
        
        target_rect = fitz.Rect(x0, y0, x1, y1)
        
        # Tempelkan gambar to dokumen PDF di posisi target koordinat rect
        last_page.insert_image(target_rect, filename=sig_img_path)
            
        doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
        if os.path.exists(sig_img_path):
            os.remove(sig_img_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Signed_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
