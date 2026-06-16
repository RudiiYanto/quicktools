from fastapi import APIRouter, UploadFile, File
from fastapi.responses import FileResponse, JSONResponse
import fitz  # PyMuPDF
import os
import uuid
import tempfile
import logging
import struct
import re

router = APIRouter()

def try_repair_with_pymupdf(input_path: str, output_path: str) -> dict:
    """
    Strategy 1: PyMuPDF auto-repair.
    PyMuPDF can read many corrupted PDFs and rebuild XREF tables automatically.
    Save with garbage collection, deflation, and cleaning for maximum repair.
    """
    result = {"success": False, "method": "pymupdf_auto", "details": []}
    
    try:
        doc = fitz.open(input_path)
        result["details"].append(f"Opened with PyMuPDF: {doc.page_count} pages detected")
        
        # Check if document needs repair
        if doc.is_repaired:
            result["details"].append("PDF was auto-repaired by PyMuPDF on open (XREF rebuilt)")
        
        # Validate pages
        valid_pages = 0
        damaged_pages = []
        for i in range(doc.page_count):
            try:
                page = doc[i]
                _ = page.rect  # Try to access page rect
                _ = page.get_text("text")  # Try to extract text
                valid_pages += 1
            except Exception as pe:
                damaged_pages.append(i + 1)
                result["details"].append(f"Page {i+1} has issues: {str(pe)[:100]}")
        
        result["details"].append(f"Valid pages: {valid_pages}/{doc.page_count}")
        if damaged_pages:
            result["details"].append(f"Damaged pages: {damaged_pages}")
        
        # Save with maximum repair options:
        # - garbage=4: remove all unused objects + merge duplicate objects + compact xref
        # - clean=True: clean/sanitize content streams
        # - deflate=True: compress streams
        # - linear=True: optimize for web viewing (fast web view)
        # - ascii=False: allow binary content for smaller size
        doc.save(
            output_path,
            garbage=4,
            clean=True,
            deflate=True
        )
        doc.close()
        
        # Verify output
        verify_doc = fitz.open(output_path)
        verify_pages = verify_doc.page_count
        verify_doc.close()
        
        if verify_pages > 0:
            result["success"] = True
            result["details"].append(f"Saved and verified: {verify_pages} pages in output")
        else:
            result["details"].append("Output file has 0 pages")
            
    except Exception as e:
        result["details"].append(f"PyMuPDF auto-repair failed: {str(e)[:200]}")
    
    return result


def try_repair_incremental(input_path: str, output_path: str) -> dict:
    """
    Strategy 2: Incremental page-by-page rebuild.
    Create a new clean PDF and copy each page individually.
    This handles cases where some pages are damaged but others are fine.
    """
    result = {"success": False, "method": "incremental_rebuild", "details": []}
    
    try:
        src_doc = fitz.open(input_path)
        new_doc = fitz.open()  # Create empty new PDF
        
        recovered_pages = 0
        for i in range(src_doc.page_count):
            try:
                # Try to copy this page to the new document
                new_doc.insert_pdf(src_doc, from_page=i, to_page=i)
                recovered_pages += 1
            except Exception as pe:
                result["details"].append(f"Could not recover page {i+1}: {str(pe)[:80]}")
                # Insert a blank page as placeholder
                try:
                    src_page = src_doc[i]
                    blank_rect = src_page.rect
                except:
                    blank_rect = fitz.Rect(0, 0, 612, 792)  # Default US Letter
                    
                new_doc.new_page(width=blank_rect.width, height=blank_rect.height)
                page = new_doc[-1]
                page.insert_text(
                    fitz.Point(50, 50),
                    f"[Page {i+1} could not be recovered - original content was damaged]",
                    fontsize=12,
                    fontname="helv",
                    color=(1, 0, 0)
                )
        
        result["details"].append(f"Recovered {recovered_pages}/{src_doc.page_count} pages")
        
        # Copy metadata from source
        try:
            metadata = src_doc.metadata
            if metadata:
                new_doc.set_metadata(metadata)
                result["details"].append("Metadata recovered")
        except:
            result["details"].append("Could not recover metadata")
        
        # Copy table of contents
        try:
            toc = src_doc.get_toc()
            if toc:
                new_doc.set_toc(toc)
                result["details"].append(f"Table of contents recovered ({len(toc)} entries)")
        except:
            pass
        
        new_doc.save(output_path, garbage=4, clean=True, deflate=True)
        new_doc.close()
        src_doc.close()
        
        if recovered_pages > 0:
            result["success"] = True
            result["details"].append("Incremental rebuild successful")
        
    except Exception as e:
        result["details"].append(f"Incremental rebuild failed: {str(e)[:200]}")
    
    return result


def try_repair_binary(input_path: str, output_path: str) -> dict:
    """
    Strategy 3: Binary-level repair.
    Manually fix common binary corruption issues:
    - Fix broken %PDF header
    - Fix missing/broken %%EOF marker
    - Fix broken XREF table by rebuilding from object markers
    - Remove null bytes and other corruption artifacts
    """
    result = {"success": False, "method": "binary_repair", "details": []}
    
    try:
        with open(input_path, "rb") as f:
            raw_data = f.read()
        
        original_size = len(raw_data)
        result["details"].append(f"Raw file size: {original_size} bytes")
        
        # Check and fix PDF header
        if not raw_data.startswith(b"%PDF-"):
            # Try to find PDF header anywhere in the file
            header_pos = raw_data.find(b"%PDF-")
            if header_pos > 0:
                raw_data = raw_data[header_pos:]
                result["details"].append(f"Fixed: removed {header_pos} junk bytes before PDF header")
            elif header_pos == -1:
                # No PDF header found - try to add one
                raw_data = b"%PDF-1.7\n" + raw_data
                result["details"].append("Fixed: added missing PDF header")
        
        # Remove null bytes (common corruption)
        null_count = raw_data.count(b"\x00\x00\x00\x00")
        if null_count > 100:
            # Excessive null bytes - clean up runs of nulls (but keep singles for binary content)
            cleaned = re.sub(b'\x00{4,}', b'', raw_data)
            if len(cleaned) > 100:  # Don't if it destroys the file
                result["details"].append(f"Cleaned {null_count} null-byte sequences")
                raw_data = cleaned
        
        # Ensure %%EOF marker exists at end
        if b"%%EOF" not in raw_data[-128:]:
            # Check if it exists somewhere earlier
            last_eof = raw_data.rfind(b"%%EOF")
            if last_eof > 0:
                # Truncate after last valid %%EOF
                raw_data = raw_data[:last_eof + 5] + b"\n"
                result["details"].append("Fixed: truncated data after last %%EOF marker")
            else:
                # Add missing %%EOF
                raw_data = raw_data.rstrip() + b"\n%%EOF\n"
                result["details"].append("Fixed: added missing %%EOF marker")
        
        # Write repaired binary
        repaired_bin_path = input_path + ".bin_repaired.pdf"
        with open(repaired_bin_path, "wb") as f:
            f.write(raw_data)
        
        # Now try to open the binary-repaired file with PyMuPDF
        try:
            doc = fitz.open(repaired_bin_path)
            if doc.page_count > 0:
                doc.save(output_path, garbage=4, clean=True, deflate=True)
                doc.close()
                result["success"] = True
                result["details"].append(f"Binary repair + PyMuPDF save successful: {doc.page_count} pages")
            else:
                doc.close()
                result["details"].append("Binary repaired file has 0 pages")
        except Exception as e2:
            result["details"].append(f"Binary repaired file still unreadable: {str(e2)[:100]}")
        
        # Cleanup temp file
        try:
            os.remove(repaired_bin_path)
        except:
            pass
            
    except Exception as e:
        result["details"].append(f"Binary repair failed: {str(e)[:200]}")
    
    return result


def try_repair_content_stream(input_path: str, output_path: str) -> dict:
    """
    Strategy 4: Content stream repair.
    Open the PDF, iterate through each page, and rebuild content streams.
    This fixes issues with corrupted rendering instructions.
    """
    result = {"success": False, "method": "content_stream_repair", "details": []}
    
    try:
        doc = fitz.open(input_path)
        
        repaired_streams = 0
        for i in range(doc.page_count):
            try:
                page = doc[i]
                
                # Get and set the contents - this forces PyMuPDF to parse and re-serialize
                # the content stream, fixing many encoding issues
                xref = page.xref
                
                # Try to clean the page content
                try:
                    page.clean_contents()
                    repaired_streams += 1
                except:
                    result["details"].append(f"Could not clean content stream on page {i+1}")
                
                # Try to re-wrap text (fixes some text rendering issues)
                try:
                    text_dict = page.get_text("dict")
                    # Just accessing the text dict forces parsing
                except:
                    pass
                    
            except Exception as pe:
                result["details"].append(f"Page {i+1} content repair failed: {str(pe)[:80]}")
        
        result["details"].append(f"Cleaned content streams on {repaired_streams}/{doc.page_count} pages")
        
        # Remove broken annotations that might cause issues
        removed_annots = 0
        for i in range(doc.page_count):
            try:
                page = doc[i]
                annots = list(page.annots()) if page.annots() else []
                for annot in annots:
                    try:
                        _ = annot.type  # Test if annotation is valid
                    except:
                        page.delete_annot(annot)
                        removed_annots += 1
            except:
                pass
        
        if removed_annots > 0:
            result["details"].append(f"Removed {removed_annots} corrupted annotations")
        
        doc.save(output_path, garbage=4, clean=True, deflate=True)
        doc.close()
        
        # Verify
        verify = fitz.open(output_path)
        if verify.page_count > 0:
            result["success"] = True
            result["details"].append(f"Content stream repair successful: {verify.page_count} pages")
        verify.close()
        
    except Exception as e:
        result["details"].append(f"Content stream repair failed: {str(e)[:200]}")
    
    return result


@router.post("/convert/repair-pdf")
async def repair_pdf(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())
    temp_dir = tempfile.gettempdir()
    
    input_pdf_path = os.path.join(temp_dir, f"broken_input_{unique_id}.pdf")
    output_pdf_path = os.path.join(temp_dir, f"Repaired_QuickTools_{unique_id}.pdf")
    
    try:
        with open(input_pdf_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        file_size = len(content)
        if file_size == 0:
            return JSONResponse(
                status_code=400,
                content={"error": "File is empty (0 bytes). Cannot repair an empty file."}
            )
        
        all_results = []
        repair_succeeded = False
        
        # ============================================================
        # STRATEGY 1: PyMuPDF auto-repair (fastest, handles most cases)
        # ============================================================
        logging.info(f"[RepairPDF] Strategy 1: PyMuPDF auto-repair for {file.filename}")
        r1 = try_repair_with_pymupdf(input_pdf_path, output_pdf_path)
        all_results.append(r1)
        
        if r1["success"]:
            repair_succeeded = True
            logging.info(f"[RepairPDF] Strategy 1 succeeded")
        else:
            # ============================================================
            # STRATEGY 2: Content stream repair
            # ============================================================
            logging.info(f"[RepairPDF] Strategy 2: Content stream repair")
            r2 = try_repair_content_stream(input_pdf_path, output_pdf_path)
            all_results.append(r2)
            
            if r2["success"]:
                repair_succeeded = True
                logging.info(f"[RepairPDF] Strategy 2 succeeded")
            else:
                # ============================================================
                # STRATEGY 3: Incremental page-by-page rebuild
                # ============================================================
                logging.info(f"[RepairPDF] Strategy 3: Incremental page rebuild")
                r3 = try_repair_incremental(input_pdf_path, output_pdf_path)
                all_results.append(r3)
                
                if r3["success"]:
                    repair_succeeded = True
                    logging.info(f"[RepairPDF] Strategy 3 succeeded")
                else:
                    # ============================================================
                    # STRATEGY 4: Binary-level repair (last resort)
                    # ============================================================
                    logging.info(f"[RepairPDF] Strategy 4: Binary-level repair")
                    r4 = try_repair_binary(input_pdf_path, output_pdf_path)
                    all_results.append(r4)
                    
                    if r4["success"]:
                        repair_succeeded = True
                        logging.info(f"[RepairPDF] Strategy 4 succeeded")
        
        # Cleanup input
        try:
            os.remove(input_pdf_path)
        except:
            pass
        
        if repair_succeeded and os.path.exists(output_pdf_path):
            # Collect repair summary
            methods_tried = [r["method"] for r in all_results]
            successful_method = next((r["method"] for r in all_results if r["success"]), "unknown")
            
            logging.info(f"[RepairPDF] Success via '{successful_method}'. Tried: {methods_tried}")
            
            return FileResponse(
                path=output_pdf_path,
                filename=f"Repaired_{file.filename}",
                media_type="application/pdf",
                headers={
                    "X-Repair-Method": successful_method,
                    "X-Repair-Strategies-Tried": str(len(all_results))
                }
            )
        else:
            # All strategies failed
            all_details = []
            for r in all_results:
                all_details.extend(r["details"])
            
            return JSONResponse(
                status_code=422,
                content={
                    "error": "All repair strategies failed. The file may be too severely damaged or is not a valid PDF.",
                    "details": all_details,
                    "strategies_tried": [r["method"] for r in all_results]
                }
            )
            
    except Exception as e:
        logging.error(f"[RepairPDF] Unexpected error: {str(e)}")
        # Cleanup
        try:
            os.remove(input_pdf_path)
        except:
            pass
        return JSONResponse(
            status_code=500,
            content={"error": f"Internal repair engine error: {str(e)}"}
        )
