from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
from typing import List

router = APIRouter()

@router.post("/convert/merge-pdf")
async def merge_pdf(files: List[UploadFile] = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    merged_pdf_path = os.path.join(temp_dir, f"merged_quicktools_{unique_id}.pdf")
    
    # Inisialisasi PDF Dokumen Gabungan
    merged_doc = fitz.open()
    
    try:
        # Loop semua file yang diupload user
        for file in files:
            file_tmp_path = os.path.join(temp_dir, f"{str(uuid.uuid4())}.pdf")
            
            # Simpan file 1 per 1 to server RDP
            with open(file_tmp_path, "wb") as f:
                f.write(await file.read())
            
            # Buka PDF yg barusan disave, lalu masukan to dokumen Gabungan (Merge)
            doc_to_merge = fitz.open(file_tmp_path)
            merged_doc.insert_pdf(doc_to_merge)
            doc_to_merge.close()
            
            # Delete file mentahan agar hemat RAM server RDP
            if os.path.exists(file_tmp_path):
                os.remove(file_tmp_path)
                
        # Simpan menjadi 1 File Utuh
        merged_doc.save(merged_pdf_path, garbage=4, deflate=True, clean=True)
        merged_doc.close()
        
        # Kirimkan PDF gabungan tsb to user download langsung
        return FileResponse(
            path=merged_pdf_path,
            filename="Merged_QuickTools.pdf",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
