import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import APIRouter, Form
from fastapi.responses import JSONResponse
import logging

router = APIRouter()

# Konfigurasi Email
SENDER_EMAIL = "quicktools.report@gmail.com"  
SENDER_PASSWORD = "xwqx xyzz abcd efgh"       
RECEIVER_EMAIL = "rudiyantozone@gmail.com"

import google.generativeai as genai

# --- PENTING UNTUK DEVELOPER ---
# Masukkan API Key Google Gemini Anda di sini agar bot bisa menganalisis kode.
# Anda bisa mendapatkan API Key gratis dari: https://aistudio.google.com/app/apikey
GEMINI_API_KEY = "AIzaSyBwLT1z_6ZEo88x_Sze2jr0rOaqtp_7Zbg"  # <-- Ganti dengan string API Key Anda
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

@router.post("/convert/ai-analyze")
async def analyze_report_with_ai(
    report_type: str = Form(...),
    user_message: str = Form(...),
    lang: str = Form("id")
):
    try:
        if not GEMINI_API_KEY:
            # Fallback santun jika API key belum diisi developer
            msg = ("[Developer belum memasukkan Gemini API Key]. Tapi tenang saja, laporan Anda sudah kami catat." 
                   if lang == 'id' else 
                   "[Developer has not set up the Gemini API Key]. Don't worry, your report is noted.")
            return JSONResponse(status_code=200, content={"analysis": msg})

        # Konteks System Prompt (Membuat bot "Paham" seluruh isi website QuickTools)
        system_instruction = """
        You are 'QuickTools AI Assistant', an elite senior software engineer. 
        Your job is to analyze bug reports or feature ideas from end-users for the 'QuickTools' Web App.
        
        ABOUT THE PROJECT:
        - Frontend: React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons.
        - Backend: Python FastAPI, uvicorn. 
        - Backend tools used: pdf2docx (PDF to Word), PyMuPDF/fitz (Edit PDF, Watermark, PDF to Image), reportlab (Image/HTML to PDF).
        - Features: Merge PDF, Compress PDF, Protect PDF (password), Unlock PDF, Split, Rotate, 
          PDF to JPG, Watermark, Crop, Page Numbers, PDF to PPT/Excel (simulation/basic), Organize Pages, 
          Sign PDF, Repair PDF, Redact, OCR, Compare, Scan QR to PDF, Edit PDF.
        
        INSTRUCTIONS FOR YOUR RESPONSE:
        - Read the user's issue (which could be a bug or an idea).
        - Give a very short, polite greeting.
        - Analyze technically: Guess which frontend component or backend router/library might be causing it, or how the new feature would be implemented in this stack.
        - Sound professional, very smart, but user-friendly. 
        - DO NOT give code fixing steps to the user! The user is just an end-user. Just explain the analysis that you will "forward to the Chief Developer".
        - ALWAYS respond in the language requested by the user.
        """

        prompt = f"User language preference: {'Indonesian' if lang == 'id' else 'English'}.\n"
        prompt += f"Report Type: {report_type}\n"
        prompt += f"User Message: {user_message}\n\n"
        prompt += "Analyze this issue based on our tech stack briefly (3-4 sentences maximum), assuring the user it will be sent to the developer team."

        model = genai.GenerativeModel('gemini-2.5-flash', system_instruction=system_instruction)
        response = model.generate_content(prompt)
        
        return JSONResponse(status_code=200, content={"analysis": response.text.strip()})
        
    except Exception as e:
        logging.error(f"AI error: {str(e)}")
        fallback = ("Maaf, sistem AI sedang repot. Laporan tetap akan diteruskan!" if lang == 'id' else "Sorry, the AI system is busy. But the report will still be forwarded!")
        return JSONResponse(status_code=200, content={"analysis": fallback})

@router.post("/convert/send-report")
async def send_report(
    report_type: str = Form(...),
    user_message: str = Form(...),
    ai_analysis: str = Form(...)
):
    try:
        subject = f"[{report_type.upper()}] New Report from QuickTools"
        
        # Template Email HTML yang sangat modern
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #f4f7f6; padding: 20px;">
                <div style="max-w: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <div style="background-color: {'#e11d48' if report_type == 'bug' else '#059669'}; padding: 20px; text-align: center;">
                        <h2 style="color: #ffffff; margin: 0;">{ '🚨 Bug Report' if report_type == 'bug' else '💡 Feature Request' }</h2>
                    </div>
                    <div style="padding: 30px;">
                        <h3 style="color: #333333; margin-top: 0; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">User Input:</h3>
                        <p style="color: #555555; background-color: #f9fafb; padding: 15px; border-radius: 8px; border-left: 4px solid {'#e11d48' if report_type == 'bug' else '#059669'};">
                            "{user_message}"
                        </p>
                        
                        <h3 style="color: #333333; margin-top: 30px; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">🤖 AI Analysis / Hypothesis:</h3>
                        <p style="color: #555555; background-color: #eff6ff; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                            {ai_analysis}
                        </p>
                    </div>
                    <div style="background-color: #1f2937; padding: 15px; text-align: center;">
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">Sent automatically via QuickTools AI Assistant</p>
                    </div>
                </div>
            </body>
        </html>
        """

        # Mengirim Email secara INSTAN tanpa memerlukan login apa pun (menggunakan endpoint Formspree)
        FORMSPREE_ENDPOINT = "https://formsubmit.co/ajax/rudiyantozone@gmail.com" 

        payload = {
            "_subject": subject,
            "_template": "table",
            "Report Type": "[ BUG ]" if report_type == "bug" else "[ FEATURE IDEA ]",
            "User Message": user_message,
            "AI Analysis": ai_analysis
        }

        # Menggunakan urllib bawaan Python agar terhindar dari error modul httpx (cgi module bug di Python 3.14)
        import urllib.request
        import json

        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(FORMSPREE_ENDPOINT, data=data, headers={
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        
        with urllib.request.urlopen(req) as response:
            res_code = response.getcode()
            if res_code not in (200, 201):
                raise Exception(f"Formsubmit API Error: {res_code}")

        return JSONResponse(status_code=200, content={"status": "success", "message": "Email sent automatically without login"})
        
    except Exception as e:
        logging.error(f"Failed to send email: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})
