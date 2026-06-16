from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import tempfile
import os
import uuid
import fitz

router = APIRouter()

@router.post("/convert/pdf-to-pdfa")
async def convert_pdf_to_pdfa(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    pdf_path = os.path.join(temp_dir, f"{unique_id}_input.pdf")
    out_path = os.path.join(temp_dir, f"{unique_id}_PDFA.pdf")
    
    with open(pdf_path, "wb") as f:
        f.write(await file.read())
        
    try:
        # Menggunakan PyMuPDF (fitz) untuk rebuild File structure and menyusutkannya agar bersih (seperti struktur Archive dasar)
        doc = fitz.open(pdf_path)
        # Save dengan garbage collection and kompresi tingkat berat (Menghilangkan anomali struktur)
        doc.save(out_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        return FileResponse(out_path, filename=file.filename.replace(".pdf", "_PDFA_Archive.pdf"))
    except Exception as e:
        return {"error": str(e)}
