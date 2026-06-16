from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
import os
import shutil
import time

router = APIRouter()
SCAN_DIR = os.path.join(os.environ.get('TEMP', '/tmp'), 'quicktools_scans')
os.makedirs(SCAN_DIR, exist_ok=True)

@router.get("/convert/scan-redirect")
async def scan_redirect(session_id: str, frontend_url: str):
    """
    Solves the free ngrok block for mobile devices.
    User scans QR -> hits this ngrok URL -> Ngrok shows warning -> User clicks 'Visit Site' (sets cookie) -> hits this endpoint -> Redirects to frontend app.
    Now the phone's browser has the ngrok cookie and all subsequent API calls (like POST upload) work flawlessly!
    """
    return RedirectResponse(url=f"{frontend_url}/scan-to-pdf?session={session_id}")

@router.post("/convert/scan-upload")
async def scan_upload(session_id: str = Form(...), file: UploadFile = File(...)):
    session_dir = os.path.join(SCAN_DIR, session_id)
    os.makedirs(session_dir, exist_ok=True)
    
    # Simpan file dengan nama timestamp agar selalu berurutan
    filename = f"{int(time.time()*1000)}_{file.filename}"
    filepath = os.path.join(session_dir, filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"status": "ok", "filename": filename}

@router.get("/convert/scan-poll")
async def scan_poll(session_id: str):
    session_dir = os.path.join(SCAN_DIR, session_id)
    if not os.path.exists(session_dir):
        return {"images": []}
    
    files = sorted(os.listdir(session_dir))
    return {"images": files}

@router.get("/convert/scan-image")
async def scan_image(session_id: str, filename: str):
    import base64
    import mimetypes
    filepath = os.path.join(SCAN_DIR, session_id, filename)
    if os.path.exists(filepath):
        mime_type, _ = mimetypes.guess_type(filepath)
        if not mime_type:
            mime_type = "image/jpeg"
            
        with open(filepath, "rb") as image_file:
            encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
            return {"image_data": f"data:{mime_type};base64,{encoded_string}"}
            
    return JSONResponse(status_code=404, content={"error": "Gambar Tidak Ditemukan"})

@router.post("/convert/scan-clear")
async def scan_clear(session_id: str = Form(...)):
    session_dir = os.path.join(SCAN_DIR, session_id)
    if os.path.exists(session_dir):
        shutil.rmtree(session_dir)
    return {"status": "ok"}
