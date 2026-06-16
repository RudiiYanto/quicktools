from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/compress-pdf")
async def compress_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    compressed_pdf_path = os.path.join(temp_dir, f"Compressed_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
        
        original_size = os.path.getsize(input_pdf_path)
        
        doc = fitz.open(input_pdf_path)
        
        # ═══════════════════════════════════════════════════════════
        # STRATEGY: Multi-Layer Compression
        # 1. Recompress semua gambar di dalam PDF (JPEG quality 75)
        # 2. Hapus metadata yang tidak perlu
        # 3. Garbage collection level 4 (max)
        # 4. Deflate compression
        # 5. Linearize untuk fast web view
        # ═══════════════════════════════════════════════════════════
        
        from PIL import Image
        import io
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            image_list = page.get_images(full=True)
            
            for img_info in image_list:
                xref = img_info[0]
                try:
                    base_image = doc.extract_image(xref)
                    if not base_image:
                        continue
                    
                    img_bytes = base_image["image"]
                    img_ext = base_image.get("ext", "png")
                    
                    # Skip gambar yang sudah sangat kecil
                    if len(img_bytes) < 5000:
                        continue
                    
                    # Buka gambar dan rekompresi sebagai JPEG
                    img = Image.open(io.BytesIO(img_bytes))
                    
                    # Konversi ke RGB jika perlu (CMYK/RGBA -> RGB)
                    if img.mode in ("RGBA", "P"):
                        img = img.convert("RGB")
                    elif img.mode == "CMYK":
                        img = img.convert("RGB")
                    elif img.mode == "L":
                        pass  # Grayscale OK
                    elif img.mode != "RGB":
                        img = img.convert("RGB")
                    
                    # Resize gambar yang terlalu besar (> 2000px di sisi terpanjang)
                    max_dim = max(img.width, img.height)
                    if max_dim > 2000:
                        scale = 2000 / max_dim
                        new_w = int(img.width * scale)
                        new_h = int(img.height * scale)
                        img = img.resize((new_w, new_h), Image.LANCZOS)
                    
                    # Compress ke JPEG dengan quality 75
                    buf = io.BytesIO()
                    if img.mode == "L":
                        img.save(buf, format="JPEG", quality=75, optimize=True)
                    else:
                        img.save(buf, format="JPEG", quality=75, optimize=True)
                    compressed_bytes = buf.getvalue()
                    
                    # Hanya replace jika benar-benar lebih kecil
                    if len(compressed_bytes) < len(img_bytes) * 0.9:
                        doc._deleteObject(xref)
                        page.replace_image(xref, stream=compressed_bytes)
                except Exception:
                    continue
        
        # Hapus metadata yang tidak diperlukan
        doc.set_metadata({})
        
        # Simpan dengan Kompresi Maximum
        doc.save(
            compressed_pdf_path, 
            garbage=4,          # Level tertinggi: hapus semua objek tidak terpakai
            deflate=True,       # Compress streams dengan Deflate/zlib
            clean=True,         # Bersihkan content streams
            pretty=False,       # Compact output (no formatting)
            no_new_id=True,     # Jangan generate ID baru
        )
        doc.close()
        
        compressed_size = os.path.getsize(compressed_pdf_path)
        reduction = ((original_size - compressed_size) / original_size) * 100 if original_size > 0 else 0
        
        print(f"Compression: {original_size/1024:.1f}KB -> {compressed_size/1024:.1f}KB ({reduction:.1f}% reduction)")
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=compressed_pdf_path,
            filename=f"Compressed_{file.filename}",
            media_type="application/pdf"
        )
    except Exception as e:
        return {"error": str(e)}
