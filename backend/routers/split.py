from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
import zipfile

router = APIRouter()

@router.post("/convert/split-pdf")
async def split_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    zip_path = os.path.join(temp_dir, f"Split_QuickTools_{unique_id}.zip")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Buat file ZIP untuk menampung lembaran-lembaran PDF yang sudah dipisah
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for page_num in range(len(doc)):
                # Bikin dokumen PDF baru berisikan 1 lembar halaman saja
                new_doc = fitz.open()
                new_doc.insert_pdf(doc, from_page=page_num, to_page=page_num)
                
                page_temp_path = os.path.join(temp_dir, f"Page_{page_num + 1}.pdf")
                new_doc.save(page_temp_path, garbage=4, deflate=True, clean=True)
                new_doc.close()
                
                # Masukkan file satuan tsb to ZIP
                zipf.write(page_temp_path, arcname=f"Page_{page_num + 1}.pdf")
                
                # Delete file satuan untuk hemat penyimpanan server
                if os.path.exists(page_temp_path):
                    os.remove(page_temp_path)
                    
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=zip_path,
            filename=f"Split_{file.filename}.zip",
            media_type="application/zip"
        )
    except Exception as e:
        return {"error": str(e)}
