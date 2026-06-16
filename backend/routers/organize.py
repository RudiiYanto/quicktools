from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/organize-pdf")
async def organize_pdf(file: UploadFile = File(...), order: str = Form("")):
    # order is a comma separated string of 1-based page numbers lito "1,3,2,5"
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Organized_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        doc = fitz.open(input_pdf_path)
        
        # Jika user mengosongkan order, biarkan saja utuh urutannya
        if not order.strip():
            page_sequence = list(range(1, len(doc) + 1))
        else:
            try:
                # Konversi menjadi integer list dikurangi 1 (0-based list untuk PyMuPDF)
                # Validasi jika angka di luar batas
                page_sequence = [int(p.strip()) for p in order.split(",") if p.strip().isdigit()]
            except:
                return {"error": "Format susunan angka tidak valid or mengandung karakter aneh!"}
                
        if len(page_sequence) == 0:
            return {"error": "Anda menghapus semua halaman. Hasilkan PDF kosong tidak diperbolehkan."}
            
        new_doc = fitz.open()
        
        # Mengekstrak masing-masing halaman sesuai urutan yang diurutkan user
        for page_num in page_sequence:
            index_0_based = page_num - 1
            if 0 <= index_0_based < len(doc):
                new_doc.insert_pdf(doc, from_page=index_0_based, to_page=index_0_based)
                
        new_doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        new_doc.close()
        doc.close()
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_pdf_path,
            filename=f"Organized_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
