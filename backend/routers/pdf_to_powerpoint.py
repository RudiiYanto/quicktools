from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import os
import uuid
import tempfile
import fitz  # PyMuPDF
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

router = APIRouter()

@router.post("/convert/pdf-to-powerpoint")
async def pdf_to_powerpoint(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_{unique_id}.pdf")
    output_pptx_path = os.path.join(temp_dir, f"output_{unique_id}.pptx")
    image_paths = []

    try:
        # Simpan file PDF dari user
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())

        # Buka PDF dengan PyMuPDF
        pdf_doc = fitz.open(input_pdf_path)
        total_pages = len(pdf_doc)

        if total_pages == 0:
            return {"error": "File PDF kosong atau rusak."}

        # Ambil dimensi halaman pertama untuk ukuran slide
        first_page = pdf_doc[0]
        page_rect = first_page.rect
        pdf_width_pt = page_rect.width    # width dalam points
        pdf_height_pt = page_rect.height  # height dalam points

        # Konversi points ke inches (1 inch = 72 points)
        slide_width_in = pdf_width_pt / 72.0
        slide_height_in = pdf_height_pt / 72.0

        # Buat presentasi baru dengan ukuran sesuai PDF
        prs = Presentation()
        prs.slide_width = Inches(slide_width_in)
        prs.slide_height = Inches(slide_height_in)

        # Render setiap halaman PDF sebagai gambar dan masukkan ke slide
        zoom = 2.0  # resolusi 2x untuk kualitas tinggi (144 DPI)
        mat = fitz.Matrix(zoom, zoom)

        for page_num in range(total_pages):
            page = pdf_doc[page_num]
            
            # Render halaman sebagai gambar PNG
            pix = page.get_pixmap(matrix=mat, alpha=False)
            img_path = os.path.join(temp_dir, f"page_{unique_id}_{page_num}.png")
            pix.save(img_path)
            image_paths.append(img_path)

            # Tambah slide kosong (blank layout)
            slide_layout = prs.slide_layouts[6]  # layout blank
            slide = prs.slides.add_slide(slide_layout)

            # Set background slide putih
            background = slide.background
            fill = background.fill
            fill.solid()
            fill.fore_color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

            # Tambahkan gambar ke slide (full size)
            slide.shapes.add_picture(
                img_path,
                left=Inches(0),
                top=Inches(0),
                width=prs.slide_width,
                height=prs.slide_height
            )

        pdf_doc.close()

        # Simpan file PPTX
        prs.save(output_pptx_path)

        print(f"✅ PDF to PPTX berhasil: {file.filename} ({total_pages} halaman)")

        # Nama file output yang rapi
        original_name = str(file.filename).lower().replace('.pdf', '')
        output_filename = f"QuickTools_{original_name}.pptx"

        return FileResponse(
            path=output_pptx_path,
            filename=output_filename,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
        )

    except Exception as e:
        return {"error": str(e)}
    finally:
        # Cleanup semua file sementara
        for img_path in image_paths:
            if os.path.exists(img_path):
                try:
                    os.remove(img_path)
                except:
                    pass
        if os.path.exists(input_pdf_path):
            try:
                os.remove(input_pdf_path)
            except:
                pass
