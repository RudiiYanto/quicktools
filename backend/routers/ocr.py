from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
import pytesseract
from PIL import Image

# Konfigurasi Tesseract & Language Data Path mutlak untuk RDP Windows (Wajib)
os.environ['TESSDATA_PREFIX'] = r'C:\Users\Administrator\AppData\Local\Programs\Tesseract-OCR\tessdata'
pytesseract.pytesseract.tesseract_cmd = r'C:\Users\Administrator\AppData\Local\Programs\Tesseract-OCR\tesseract.exe'

router = APIRouter()

@router.post("/convert/ocr-pdf")
async def ocr_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"OCR_QuickTools_{unique_id}.pdf")
    
    try:
        # Pengecekan apakah Tesseract OCR di RDP sudah tersedia terinstall
        try:
            pytesseract.get_tesseract_version()
        except:
            return {"error": "OCR service is not configured. Please ensure Tesseract-OCR is installed and added to the system PATH."}

        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        out_pdf = fitz.open() # Objek PDF baru berisikan Teks
        
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            
            # Change halaman to gambar super HQ untuk OCR
            pix = page.get_pixmap(matrix=fitz.Matrix(3, 3))
            img_path = os.path.join(temp_dir, f"ocr_img_{unique_id}_{page_num}.png")
            pix.save(img_path)
            
            # Gunakan PyTesseract untuk Merajut Ulang Gambar menjadi File PDF Teks (Searchable PDF)
            # engine "pdf" = akan meng-generate halaman PDF Invisible Text
            pdf_bytes = pytesseract.image_to_pdf_or_hocr(img_path, extension='pdf')
            
            # Gabungkan byte PDF-nya menjadi satu dokumen PDF master
            temp_pdf_page_path = os.path.join(temp_dir, f"ocr_page_{unique_id}_{page_num}.pdf")
            with open(temp_pdf_page_path, "wb") as tf:
                tf.write(pdf_bytes)
                
            temp_doc = fitz.open(temp_pdf_page_path)
            out_pdf.insert_pdf(temp_doc)
            
            temp_doc.close()
            
            # Delete residu temporary
            if os.path.exists(img_path): os.remove(img_path)
            if os.path.exists(temp_pdf_page_path): os.remove(temp_pdf_page_path)
            
        out_pdf.save(output_pdf_path, garbage=4, deflate=True)
        out_pdf.close()
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Searchable_OCR_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
