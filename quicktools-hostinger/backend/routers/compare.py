from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse, JSONResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
from PIL import Image, ImageChops

router = APIRouter()

@router.post("/convert/compare-pdf")
async def compare_pdf(file1: UploadFile = File(...), file2: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    path1 = os.path.join(temp_dir, f"comp1_{unique_id}.pdf")
    path2 = os.path.join(temp_dir, f"comp2_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Diff_Result_{unique_id}.pdf")
    
    try:
        with open(path1, "wb") as f:
            f.write(await file1.read())
        with open(path2, "wb") as f:
            f.write(await file2.read())
            
        doc1 = fitz.open(path1)
        doc2 = fitz.open(path2)
        out_doc = fitz.open()
        
        # Matrix zoom untuk gambar High-Definition Super Tajam (Mencegah Buram)
        # Semakin tinggi angka, semakin jernih resolusinya namun butuh RAM lebih besar. 4x sudah Super HD (288 DPI).
        mat = fitz.Matrix(4, 4)
        
        max_pages = max(len(doc1), len(doc2))
        differences_found = False
        
        for page_num in range(max_pages):
            # Load render PDF 1
            if page_num < len(doc1):
                pix1 = doc1[page_num].get_pixmap(matrix=mat)
                img1 = Image.frombytes("RGB", [pix1.width, pix1.height], pix1.samples)
            else:
                # Jika file 1 lebih pendek halamannya, buat gambar putih kosong sebesar file 2
                pix_ref = doc2[page_num].get_pixmap(matrix=mat)
                img1 = Image.new("RGB", (pix_ref.width, pix_ref.height), "white")
                
            # Load render PDF 2
            if page_num < len(doc2):
                pix2 = doc2[page_num].get_pixmap(matrix=mat)
                img2 = Image.frombytes("RGB", [pix2.width, pix2.height], pix2.samples)
            else:
                img2 = Image.new("RGB", (img1.width, img1.height), "white")
                
            # Pastikan ukuran mereka persis sama (Pixel per pixel) sebelum dibandingkan
            if img1.size != img2.size:
                img2 = img2.resize(img1.size, Image.Resampling.LANCZOS)
                
            # Mencari titik koordinat Pixel yang BERBEDA secara absolut
            diff = ImageChops.difference(img1, img2)
            
            if diff.getbbox():
                differences_found = True
            
            # Buat Mastor Hitam-Putih: Titik perbedaan diubah menjadi warna putih pekat (255) dengan toleransi
            # Artinya semua perbedaan setocil apapun akan terbaca sebagai area Putih
            mask = diff.convert("L").point(lambda x: 255 if x > 15 else 0)
            
            # Buat overlay warna MERAH NYALA untuk menandai letak beandya
            red_overlay = Image.new("RGB", img1.size, (255, 0, 0))
            
            # Gambar ulang (Composite): Gambar Kiri ditimpa dengan Warna Merah khusus pada area Mastor perbedaan tersebut
            hasil_diff_img = Image.composite(red_overlay, img1, mask)
            
            # Simpan komposit gambar to PDF master Out File
            temp_img_path = os.path.join(temp_dir, f"temp_diff_{unique_id}_{page_num}.png")
            hasil_diff_img.save(temp_img_path, format="PNG")
            
            img_pdf_bytes = fitz.open(temp_img_path).convert_to_pdf()
            temp_pdf = fitz.open("pdf", img_pdf_bytes)
            out_doc.insert_pdf(temp_pdf)
            
            temp_pdf.close()
            if os.path.exists(temp_img_path): os.remove(temp_img_path)
            
        out_doc.save(output_pdf_path, garbage=4, deflate=True, clean=True)
        out_doc.close()
        doc1.close()
        doc2.close()
        
        if os.path.exists(path1): os.remove(path1)
        if os.path.exists(path2): os.remove(path2)
        
        if not differences_found:
            return JSONResponse(status_code=400, content={"error": "No differences found between the two documents."})
        
        return FileResponse(
            path=output_pdf_path,
            filename=f"Highlighted_Diff.pdf",
            media_type="application/pdf"
        )
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
