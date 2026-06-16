from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
import zipfile

router = APIRouter()

@router.post("/convert/pdf-to-jpg")
async def pdf_to_jpg(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    zip_path = os.path.join(temp_dir, f"JPG_QuickTools_{unique_id}.zip")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Buat file ZIP untuk menampung lembaran-lembaran JPG gambar
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                # Render halaman PDF ini menjadi Pixel / JPG dengan rasio 2x lebih tajam (zoom 2,2)
                pix = page.get_pixmap(matrix=fitz.Matrix(2, 2)) 
                
                jpg_temp_path = os.path.join(temp_dir, f"Page_{page_num + 1}.jpg")
                pix.save(jpg_temp_path)
                
                # Masukkan gambar JPG tersebut to dalam file ZIP Donwload
                zipf.write(jpg_temp_path, arcname=f"Page_{page_num + 1}.jpg")
                
                # Segera bersihkan file mentah gambar agar memori tak bocor
                if os.path.exists(jpg_temp_path):
                    os.remove(jpg_temp_path)
                    
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=zip_path,
            filename=f"JPG_{file.filename}.zip",
            media_type="application/zip"
        )
    except Exception as e:
        return {"error": str(e)}
