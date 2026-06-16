from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse
import pdfplumber
import pandas as pd
import os
import uuid
import tempfile

router = APIRouter()

@router.post("/convert/pdf-to-excel")
async def pdf_to_excel(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"input_table_{unique_id}.pdf")
    output_excel_path = os.path.join(temp_dir, f"Excel_QuickTools_{unique_id}.xlsx")
    
    try:
        with open(input_pdf_path, "wb") as f:
            f.write(await file.read())
            
        tables_data = []
        
        # Mengekstrak tabel from PDF menggunakan pdfplumber engine (mirip iLovePDF engine bactond)
        with pdfplumber.open(input_pdf_path) as pdf:
            for i, page in enumerate(pdf.pages):
                tables = page.extract_tables()
                for j, table in enumerate(tables):
                    if len(table) > 1: # Ada isinya minimal Header Row and Data Row
                        # Membuat Dataframe per Tabel and menamai Header otomatis
                        df = pd.DataFrame(table[1:], columns=table[0])
                        tables_data.append((f"Page_{i+1}_Tb_{j+1}", df))
                        
        if len(tables_data) == 0:
            return {"error": "Sorry, our algorithm could NOT find any Excel Table Data in this PDF file!"}
            
        # Simpan seluruh tabel array PDF tersebut to dalam format .xlsx asli Microsoft Excel
        with pd.ExcelWriter(output_excel_path, engine='openpyxl') as writer:
            for sheet_name, df in tables_data:
                # Batasi nama sheet maks 31 karakters untuk patuh topada aturan MS Excel Sheet rules
                safe_sheet = sheet_name[:31]
                df.to_excel(writer, sheet_name=safe_sheet, index=False)
        
        if os.path.exists(input_pdf_path):
            os.remove(input_pdf_path)
            
        return FileResponse(
            path=output_excel_path,
            filename=f"QuickTools_{str(file.filename).replace('.pdf', '')}.xlsx",
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
    except Exception as e:
        return {"error": str(e)}
