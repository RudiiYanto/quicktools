from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
import math

router = APIRouter()

@router.post("/convert/watermark")
async def watermark_pdf(file: UploadFile = File(...), text: str = Form("WATERMARK")):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Watermarked_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            rect = page.rect
            
            # Hitung diagonal halaman untuk menentukan ukuran font optimal
            diag = math.sqrt(rect.width**2 + rect.height**2)
            
            # Hitung ukuran font berdasarkan panjang teks dan diagonal halaman
            # Target: teks mengisi ~60% diagonal
            target_width = diag * 0.6
            test_font_size = 60
            if hasattr(fitz, 'get_text_length'):
                text_len = fitz.get_text_length(text, fontname="helv", fontsize=test_font_size)
            elif hasattr(fitz, 'getTextlength'):
                text_len = fitz.getTextlength(text, fontname="helv", fontsize=test_font_size)
            else:
                text_len = len(text) * 30
                
            font_size = test_font_size * (target_width / text_len) if text_len > 0 else 60
            font_size = max(20, min(font_size, 120))  # Clamp antara 20-120
            
            # Sudut rotasi diagonal dari kiri bawah ke kanan atas
            angle = math.degrees(math.atan2(rect.height, rect.width))
            
            # Posisi tengah halaman
            center_x = rect.width / 2
            center_y = rect.height / 2
            
            # Sisipkan watermark DIAGONAL di tengah halaman
            # Menggunakan insert_text dengan rotasi
            page.insert_text(
                fitz.Point(center_x, center_y),
                text,
                fontsize=font_size,
                fontname="helv",
                color=(0.75, 0.75, 0.75),
                fill_opacity=0.3,
                rotate=-angle,  # Rotasi diagonal
            )
            
        # Simpan dengan kompresi optimal
        doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Watermarked_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
