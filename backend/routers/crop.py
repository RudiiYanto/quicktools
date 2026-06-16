from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/crop-pdf")
async def crop_pdf(file: UploadFile = File(...), left: int = Form(10), right: int = Form(10), top: int = Form(10), bottom: int = Form(10)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Cropped_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            rect = page.rect
            
            # Memotong tepi PDF sesuai persentase yang diberikan user (misal margin 10%)
            # Fitur ini diubah from % pinggir PDF menjadi ukuran Pixel asli
            w = rect.width
            h = rect.height
            
            px_left = (left / 100.0) * w
            px_right = (right / 100.0) * w
            px_top = (top / 100.0) * h
            px_bottom = (bottom / 100.0) * h
            
            new_rect = fitz.Rect(
                rect.x0 + px_left, 
                rect.y0 + px_top, 
                rect.x1 - px_right, 
                rect.y1 - px_bottom
            )
            
            # Aplikasi CropBox to halaman
            page.set_cropbox(new_rect)
            
        doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Cropped_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
