from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/protect-pdf")
async def protect_pdf(file: UploadFile = File(...), password: str = Form(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    protected_pdf_path = os.path.join(temp_dir, f"Protected_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Simpan dengan Enkripsi Password
        perm = int(
            fitz.PDF_PERM_PRINT | 
            fitz.PDF_PERM_COPY | 
            fitz.PDF_PERM_ANNOTATE
        )
        
        doc.save(
            protected_pdf_path,
            encryption=fitz.PDF_ENCRYPT_AES_256,
            owner_pw=password,
            user_pw=password,
            permissions=perm
        , garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=protected_pdf_path,
            filename=f"Protected_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
