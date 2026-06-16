from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/rotate-pdf")
async def rotate_pdf(file: UploadFile = File(...), degree: int = Form(...)): # 90, 180, or 270 (kiri, terbalik, kanan)
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    rotated_pdf_path = os.path.join(temp_dir, f"Rotated_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Iterasi Putar tiap halamannya
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            
            # Putar Halaman (Menambahkan sudut putar baru to rotasi lama dengan Modulo 360) 
            current_rotation = page.rotation
            new_rotation = (current_rotation + degree) % 360
            page.set_rotation(new_rotation)
            
        # Simpan tombali PDF yang posisinya telah sukses diputar
        doc.save(rotated_pdf_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=rotated_pdf_path,
            filename=f"Rotated_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
