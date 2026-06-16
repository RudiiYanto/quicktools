from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/page-numbers")
async def page_numbers_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"PageNum_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        total_pages = len(doc)
        
        for i in range(total_pages):
            page = doc[i]
            rect = page.rect
            
            text = f"{i + 1} / {total_pages}"
            
            # Membubuhi nomor halaman di pojok kanan bawah
            font_size = 12
            # Perkirakan lebar teks sederhana
            text_length = len(text) * 7 
            
            p_x = rect.width - text_length - 20
            p_y = rect.height - 20
            
            page.insert_text(fitz.Point(p_x, p_y), text, fontsize=font_size, color=(0.2, 0.2, 0.2))
            
        doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Numbered_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
