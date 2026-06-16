from fastapi import APIRouter, Form
from fastapi.responses import FileResponse
import tempfile
import os
import uuid
import logging
import fitz  # PyMuPDF - for post-process compression
from playwright.sync_api import sync_playwright

router = APIRouter()

@router.post("/convert/html-to-pdf")
def convert_html_to_pdf(url: str = Form(...)):
    if not url.startswith("http"):
        url = "https://" + url

    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    pdf_path = os.path.join(temp_dir, f"{unique_id}_Website.pdf")
    
    try:
        with sync_playwright() as p:
            # Gunakan chromium yang kuat & aman untuk WAF
            browser = p.chromium.launch(headless=True, args=['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'])
            context = browser.new_context(
                viewport={'width': 1920, 'height': 1080},
                user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                bypass_csp=True,
                ignore_https_errors=True
            )
            # Hindari pemblokiran bot
            context.set_extra_http_headers({
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
            })
            page = context.new_page()
            
            try:
                # domcontentloaded jauh lebih cepat dan jarang timeout dibanding 'load' di React SPA
                page.goto(url, wait_until='domcontentloaded', timeout=45000)
                page.wait_for_timeout(3000) # Berikan waktu React untuk re-render
            except Exception as nav_e:
                logging.warning(f"Timeout/Nav error for {url}: {nav_e}. Will try to snap anyway.")
            
            try:
                # Scroll halus sampai dasar bawah untuk Memicu Gambar "Lazy Load" & Animasi
                page.evaluate("""
                    async () => {
                        await new Promise((resolve) => {
                            let totalHeight = 0;
                            const distance = 500;
                            const timer = setInterval(() => {
                                const scrollHeight = document.body.scrollHeight;
                                window.scrollBy(0, distance);
                                totalHeight += distance;
                                if (totalHeight >= scrollHeight - window.innerHeight || totalHeight > 15000) {
                                    clearInterval(timer);
                                    window.scrollTo(0, 0);
                                    resolve();
                                }
                            }, 100);
                        });
                    }
                """)
            except Exception as js_e:
                logging.warning(f"JS scroll error: {js_e}")
            
            # Berikan waktu 2 detik agar asset yang telat load muncul sepenuhnya
            page.wait_for_timeout(2000)
            
            # Print page to PDF
            page.pdf(
                path=pdf_path,
                format="A4",
                print_background=True,
                margin={"top": "0in", "bottom": "0in", "left": "0in", "right": "0in"}
            )
            
            browser.close()
            
        # POSTPROCESS COMPRESSION
        try:
            comp_doc = fitz.open(pdf_path)
            comp_path = pdf_path.replace('.pdf', '_comp.pdf')
            comp_doc.save(comp_path, garbage=4, deflate=True, clean=True)
            comp_doc.close()
            os.replace(comp_path, pdf_path)
        except:
            pass
        
        return FileResponse(pdf_path, filename="WebsiteCapture_QuickTools.pdf")
    except Exception as e:
        logging.error(f"Failed to capture HTML: {e}")
        from fpdf import FPDF
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", size=12)
        pdf.multi_cell(190, 10, txt=f"Gagal mencetak Website: {url}\n\nKemungkinan Website mencegah bot Playwright, or URL salah.\n\nError: {str(e)}")
        pdf.output(pdf_path)
        return FileResponse(pdf_path, filename="Failed_Capture.pdf")
