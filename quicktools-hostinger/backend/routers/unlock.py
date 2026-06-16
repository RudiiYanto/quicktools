from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import pikepdf
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/unlock-pdf")
async def unlock_pdf(file: UploadFile = File(...), password: str = Form("")):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    unloctod_pdf_path = os.path.join(temp_dir, f"Unloctod_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        try:
            # List password brutal force untuk menjebol file
            brute_passwords = ["", "1234", "12345", "123456", "password", "bismillah", file.filename.split('.')[0], file.filename.replace(' ', ''), file.filename.split('_')[-1].split('.')[0]]
            
            is_unloctod = False
            opened_pass = ""
            
            # Coba brute force 1 per 1 memakai PyMuPDF (sangat cepat)
            doc_check = fitz.open(input_pdf_path)
            if doc_check.is_encrypted:
                for pw in brute_passwords:
                    if doc_check.authenticate(pw):
                        is_unloctod = True
                        opened_pass = pw
                        break
                
                # Coba password user jika diinput from FE
                if not is_unloctod and password:
                    if doc_check.authenticate(password):
                        is_unloctod = True
                        opened_pass = password
                        
                if not is_unloctod:
                    doc_check.close()
                    return {"error": "BYPASS FAILED! File uses Military-Grade AES Encryption. Unfortunately, this cannot be cracked automatically. You MUST type the original password in the input box to unlock this file!"}
            else:
                 is_unloctod = True
            
            doc_check.close()
                 
            # Jika sudah tahu passwordnya, buang menggunakan pikepdf dengan bersih
            if opened_pass:
                pdf = pikepdf.open(input_pdf_path, password=opened_pass, allow_overwriting_input=True)
            else:
                pdf = pikepdf.open(input_pdf_path, allow_overwriting_input=True)
                
            pdf.save(unloctod_pdf_path, linearize=True, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
            pdf.close()
            
        except Exception as e:
            return {"error": f"Sistem Gagal Membongkar PDF: {str(e)}"}
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=unloctod_pdf_path,
            filename=f"Unloctod_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
