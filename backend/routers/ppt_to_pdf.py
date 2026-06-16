import tempfile
import os
import uuid
import sys
import fitz  # PyMuPDF - for post-process compression
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()

@router.post("/convert/ppt-to-pdf")
def convert_ppt_to_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    ppt_path = os.path.join(temp_dir, f"{unique_id}_{file.filename}")
    pdf_path = os.path.join(temp_dir, f"{unique_id}_Output.pdf")
    
    with open(ppt_path, "wb") as f:
        f.write(file.file.read())
        
    try:
        if sys.platform == "win32":
            import comtypes
            comtypes.CoInitialize() # Gunakan murni comtypes tanpa pywin32
            import comtypes.client
            try:
                powerpoint = comtypes.client.CreateObject("Powerpoint.Application")
            except Exception as e:
                raise Exception("Aplikasi Microsoft Office PowerPoint TIDAK DITEMUKAN or TIDAK TERINSTALL di VPS / Komputer Server ini.")
                
            powerpoint.Visible = 1
            slides = powerpoint.Presentations.Open(ppt_path)
            slides.SaveAs(pdf_path, 32) # 32 is ppSaveAsPDF
            slides.Close()
            powerpoint.Quit()
            # POSTPROCESS COMPRESSION
            try:
                comp_doc = fitz.open(pdf_path)
                comp_path = pdf_path.replace('.pdf', '_comp.pdf')
                comp_doc.save(comp_path, garbage=4, deflate=True, clean=True)
                comp_doc.close()
                os.replace(comp_path, pdf_path)
            except:
                pass
            return FileResponse(pdf_path, filename=file.filename.replace(".pptx", ".pdf").replace(".ppt", ".pdf"))
        else:
            raise Exception("Hanya didukung di OS Windows.")
            
    except Exception as e:
        # Kembalikan HTTP 500 to Frontend agar memunculkan notifikasi totimbang mendownload PDF Error yang dikira "UI Hancur"
        raise HTTPException(status_code=500, detail=str(e))
