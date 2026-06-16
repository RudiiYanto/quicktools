from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/redact-pdf")
async def redact_pdf(file: UploadFile = File(...), keyword: str = Form(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Redacted_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        redaction_count = 0
        
        for page in doc:
            # Mencari semua instansi from kata kunci / keyword rahasia
            text_instances = page.search_for(keyword)
            
            for inst in text_instances:
                # Tambahkan kotak Redact (sensor) berwarna hitam (0,0,0) di atas teks koordinat tersebut
                page.add_redact_annot(inst, fill=(0, 0, 0))
                redaction_count += 1
                
            # Terapkan Redaction (Fitur ini secara fisik akan menghancurkan data teks biner di balik kotak hitamnya agar tak bisa di-copy paste)
            page.apply_redactions()
            
        doc.save(output_pdf_path, garbage=4, deflate=True) # Garbage 4 memastikan metadata yang dihapus tidak tersisa
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        if redaction_count == 0:
            return {"error": f"Kata '{keyword}' tidak ditemukan sama sekali di dalam dokumen PDF ini!"}
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Censored_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
