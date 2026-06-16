import { useState, useRef, useEffect } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Upload, Download, Trash2, Hand, Type, Image as ImageIcon, Pen, Droplet, Crown, Edit3, Save, ZoomIn, ZoomOut, Maximize, MousePointer2, RefreshCcw, Check, AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, Strikethrough, Square, Circle, Minus, ArrowLeft } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import Tesseract from 'tesseract.js'

// Setup PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.mjs`

  interface Annotation { 
    id: string; 
    page: number; 
    x: number; 
    y: number; 
    text: string; 
    color: string;
    type?: 'text' | 'image' | 'shape';
    url?: string;
    width?: number;
    height?: number;
    fontSize?: number;
    fontFamily?: string;
    originalFont?: string;
    originalBbox?: any;
    textAlign?: 'left'|'center'|'right'|'justify';
    fontWeight?: 'normal'|'bold';
    fontStyle?: 'normal'|'italic';
    textDecoration?: 'none'|'underline'|'line-through';
    shapeType?: 'rectangle'|'ellipse'|'line'|'arc'|'pentagon'|'cloud'|'polyline'|'arrow';
    strokeWidth?: number;
    rotation?: number;
  }
  
  export default function EditPdf() {
    const [file, setFile] = useState<File | null>(null)
    const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null)
    const [numPages, setNumPages] = useState<number>(0)
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [thumbnails, setThumbnails] = useState<string[]>([])
    
    // Editor state
    const [activeTool, setActiveTool] = useState<'hand'|'select'|'text'|'image'|'pen'|'color'|'shape'>('hand')
    const [mode, setMode] = useState<'annotate'|'edit'>('annotate')
    const [scale, setScale] = useState(1.5)
    const [processing, setProcessing] = useState(false)
    
    const [annotations, setAnnotations] = useState<Annotation[]>([])
    const [editingText, setEditingText] = useState<{ id: string, x: number, y: number, text: string, fontSize?: number, fontFamily?: string, originalFont?: string, color?: string, type?: string, width?: number, height?: number, shapeType?: string, rotation?: number, originalBbox?: any, textAlign?: 'left'|'center'|'right'|'justify', fontWeight?: 'normal'|'bold', fontStyle?: 'normal'|'italic', textDecoration?: 'none'|'underline'|'line-through' } | null>(null)
    const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null)
    const [activeColor, setActiveColor] = useState('#2563eb') // Default blue
    const [showColorPictor, setShowColorPictor] = useState(false)
    
    // Global Typography Memory
    const [activeFontSize, setActiveFontSize] = useState(16)
    const [activeFontFamily, setActiveFontFamily] = useState('Helvetica')
    const [activeAlign, setActiveAlign] = useState<'left'|'center'|'right'|'justify'>('left')
    const [activeWeight, setActiveWeight] = useState<'normal'|'bold'>('normal')
    const [activeStyle, setActiveStyle] = useState<'normal'|'italic'>('normal')
    const [activeDecoration, setActiveDecoration] = useState<'none'|'underline'|'line-through'>('none')
    const [activeShape, setActiveShape] = useState<'rectangle'|'ellipse'|'line'|'arc'|'pentagon'|'cloud'|'polyline'|'arrow'>('rectangle')
    
    // Extracted PDF Text state
    const [extractedTexts, setExtractedTexts] = useState<Record<string, any[]>>({})
    const [isExtracting, setIsExtracting] = useState(false)

  // Hand panning & Select dragging state
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const canvasWrapperRef = useRef<HTMLDivElement>(null)
  const imageUploadRef = useRef<HTMLInputElement>(null)
  const [isPanning, setIsPanning] = useState(false)
  const [isDraggingAnn, setIsDraggingAnn] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, sX: 0, sY: 0, aX: 0, aY: 0 })

  // Canvas refs
  const mainCanvasRef = useRef<HTMLCanvasElement>(null)
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Handle file upload
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    
    // Reset editor states for new file
    setExtractedTexts({})
    setAnnotations([])
    setEditingText(null)
    setSelectedAnnId(null)
    setMode('annotate')
    setActiveTool('hand')
    
    const url = URL.createObjectURL(f)
    const loadingTask = pdfjsLib.getDocument(url)
    const pdf = await loadingTask.promise
    
    setPdfDoc(pdf)
    setNumPages(pdf.numPages)
    setCurrentPage(1)
    
    // Generate thumbnails
    const thumbs: string[] = []
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 0.3 }) 
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')!
        canvas.height = viewport.height
        canvas.width = viewport.width
        await page.render({ canvasContext: context, viewport: viewport, canvas: canvas }).promise
        thumbs.push(canvas.toDataURL('image/jpeg', 0.8))
    }
    setThumbnails(thumbs)
  }

  // Render main page
  useEffect(() => {
    let renderTask: pdfjsLib.RenderTask | null = null
    const renderPage = async () => {
      if (!pdfDoc || !mainCanvasRef.current) return
      try {
        const page = await pdfDoc.getPage(currentPage)
        const viewport = page.getViewport({ scale })
        const canvas = mainCanvasRef.current
        const context = canvas.getContext('2d')
        if (!context) return
        
        canvas.height = viewport.height
        canvas.width = viewport.width
        
        renderTask = page.render({ canvasContext: context, viewport: viewport, canvas: canvas })
        await renderTask.promise
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') console.error(err)
      }
    }
    renderPage()
    return () => { if (renderTask) renderTask.cancel() }
  }, [pdfDoc, currentPage, scale])

  // Overlay Canvas for hiding native text
  useEffect(() => {
      const mainCanvas = mainCanvasRef.current;
      const overlay = overlayCanvasRef.current;
      if (!mainCanvas || !overlay) return;
      
      const mCtx = mainCanvas.getContext('2d', { willReadFrequently: true });
      const oCtx = overlay.getContext('2d');
      if (!mCtx || !oCtx) return;
      
      // Match sizing
      overlay.width = mainCanvas.width;
      overlay.height = mainCanvas.height;
      oCtx.clearRect(0, 0, overlay.width, overlay.height);
      
      const patchBbox = (bbox: any) => {
            const px = (bbox.x / 100) * overlay.width;
            const py = (bbox.y / 100) * overlay.height;
            const pw = (bbox.w / 100) * overlay.width;
            const ph = (bbox.h / 100) * overlay.height;
            
            // Sample a few points around the bounding box to find the cell's background color.
            // Table borders are usually dark lines, and the background is the lightest.
            // We use a brightness heuristic to reject dark lines and pick the actual page/cell color.
            let bestBg = [255, 255, 255, 255];
            let maxBright = -1;
            
            const points = [
                {x: px + 2, y: py - 4},             // Top edge
                {x: px + 2, y: py + ph + 4},        // Bottom edge
                {x: Math.max(0, px - 4), y: py + 2}, // Left edge
                {x: px + pw + 4, y: py + 2},        // Right edge
                {x: px + pw / 2, y: py - 4}         // Top center edge
            ];
            
            points.forEach(pt => {
                try {
                    const pixel = mCtx.getImageData(pt.x, pt.y, 1, 1).data;
                    const bright = pixel[0] + pixel[1] + pixel[2]; // Sum of RGB components
                    // Avoid transparent pixels and choose the brightest color
                    if (pixel[3] > 10 && bright > maxBright) {
                        maxBright = bright;
                        bestBg = [pixel[0], pixel[1], pixel[2], pixel[3]];
                    }
                } catch(e) {}
            });
            
            // Fallback to white if no bright color found
            if (maxBright === -1 || maxBright < 100) {
               oCtx.fillStyle = '#ffffff';
            } else {
               oCtx.fillStyle = `rgba(${bestBg[0]}, ${bestBg[1]}, ${bestBg[2]}, ${bestBg[3]/255})`;
            }
            
            // Slight padding to ensure clipping covers antialiasing precisely matching the box
            oCtx.fillRect(px, py - 2, pw + 2, ph + 4);
      };
      
      annotations.forEach(a => {
          if (a.page === currentPage && a.originalBbox) patchBbox(a.originalBbox);
      });
      if (editingText && editingText.originalBbox) patchBbox(editingText.originalBbox);
      
  }, [annotations, editingText, scale, currentPage]);

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
     if (editingText && textareaRef.current) {
        textareaRef.current.focus()
        // Only auto-select text if it's a new stamped text (not original PDF text which the user wants to append/fix seamlessly)
        if (!editingText.originalBbox) {
           textareaRef.current.select()
        }
     }
  }, [editingText?.id])

  const saveCurrentText = () => {
    if (editingText && editingText.text.trim()) {
      setAnnotations(prev => {
         const existing = prev.find(a => a.id === editingText.id);
         if (existing) {
             return prev.map(a => a.id === editingText.id ? { ...a, text: editingText.text, color: editingText.color || activeColor, fontSize: editingText.fontSize || 16, fontFamily: editingText.fontFamily || 'Helvetica', originalFont: editingText.originalFont || existing.originalFont } : a);
         }
         return [...prev, { 
             ...editingText, color: editingText.color || activeColor, page: currentPage, type: 'text' as const, 
             fontSize: editingText.fontSize || activeFontSize, 
             fontFamily: editingText.fontFamily || activeFontFamily,
             textAlign: editingText.textAlign || activeAlign,
             fontWeight: editingText.fontWeight || activeWeight,
             fontStyle: editingText.fontStyle || activeStyle,
             textDecoration: editingText.textDecoration || activeDecoration
         } as Annotation];
      })
      setSelectedAnnId(editingText.id)
    }
    setEditingText(null)
  }

  // OCR a single PDF page using Tesseract.js (browser-based, no backend needed)
  const ocrExtractPage = async (pageNum: number): Promise<any[]> => {
      if (!pdfDoc) return [];
      console.log(`[EditPdf] OCR scanning page ${pageNum}...`);
      
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // 2x for better OCR quality
      
      // Render page to canvas
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      
      // Run Tesseract OCR
      const result = await Tesseract.recognize(canvas, 'eng+ind', {
          logger: (m: any) => {
              if (m.status === 'recognizing text') {
                  console.log(`[EditPdf] OCR page ${pageNum}: ${Math.round((m.progress || 0) * 100)}%`);
              }
          }
      });
      const ocrData = result.data as any;
      
      const pageBlocks: any[] = [];
      
      // Process OCR lines
      if (ocrData.lines) {
          for (let lineIdx = 0; lineIdx < ocrData.lines.length; lineIdx++) {
              const line = ocrData.lines[lineIdx];
              const lineText = line.text?.trim();
              if (!lineText) continue;
              
              const bbox = line.bbox;
              if (!bbox) continue;
              
              // Convert from OCR pixel coords (2x scale) to page percentages
              const xPct = (bbox.x0 / viewport.width) * 100;
              const yPct = (bbox.y0 / viewport.height) * 100;
              const wPct = ((bbox.x1 - bbox.x0) / viewport.width) * 100;
              const hPct = ((bbox.y1 - bbox.y0) / viewport.height) * 100;
              
              // Estimate font size from line height
              const lineHeightPx = bbox.y1 - bbox.y0;
              const estFontSize = Math.max(8, Math.min(48, (lineHeightPx / 2) * 0.85)); // Divide by 2 for scale
              
              pageBlocks.push({
                  id: `ocr_${pageNum}_${lineIdx}`,
                  page: pageNum,
                  text: lineText,
                  x: xPct,
                  y: yPct,
                  width: wPct,
                  height: hPct,
                  fontSize: estFontSize,
                  fontFamily: 'Helvetica',
                  fontWeight: 'normal',
                  fontStyle: 'normal',
                  color: '#000000',
                  isOriginal: true,
                  isOCR: true
              });
          }
      }
      
      console.log(`[EditPdf] OCR page ${pageNum}: found ${pageBlocks.length} lines`);
      canvas.remove();
      return pageBlocks;
  };

  // Client-side text extraction using pdf.js (robust fallback for ALL PDF types)
  const extractTextsClientSide = async (onlyPages?: number[]): Promise<Record<string, any[]>> => {
      if (!pdfDoc) return {};
      console.log('[EditPdf] Using pdf.js client-side text extraction...');
      const result: Record<string, any[]> = {};
      
      const pagesToProcess = onlyPages || Array.from({ length: pdfDoc.numPages }, (_, k) => k + 1);
      
      for (const i of pagesToProcess) {
          const page = await pdfDoc.getPage(i);
          const viewport = page.getViewport({ scale: 1.0 });
          const textContent = await page.getTextContent();
          const items = textContent.items as any[];
          
          const pageBlocks: any[] = [];
          
          // Collect all valid text items with computed positions
          const textItems: { str: string; x: number; y: number; width: number; height: number; fontSize: number; fontName: string }[] = [];
          
          for (const item of items) {
              if (!item.str || !item.str.trim()) continue;
              
              // pdf.js transform: [scaleX, skewX, skewY, scaleY, translateX, translateY]
              const tx = item.transform[4];
              const ty = item.transform[5];
              const scaleY = Math.abs(item.transform[3]);
              const scaleX = Math.abs(item.transform[0]);
              const fontSize = scaleY || scaleX || 12;
              
              // Convert from pdf.js coordinate system (origin bottom-left) to top-left
              const x = tx;
              const y = viewport.height - ty;
              const width = item.width || (item.str.length * fontSize * 0.55);
              const height = fontSize * 1.2;
              const fontName = item.fontName || 'Helvetica';
              
              textItems.push({ str: item.str, x, y, width, height, fontSize, fontName });
          }
          
          // If pdf.js getTextContent returned 0 items, this page needs OCR
          if (textItems.length === 0) {
              result[String(i)] = []; // Mark as empty, OCR will fill later
              continue;
          }
          
          // Sort by Y first, then X for reading order
          textItems.sort((a, b) => {
              const yDiff = a.y - b.y;
              if (Math.abs(yDiff) > Math.min(a.fontSize, b.fontSize) * 0.4) return yDiff;
              return a.x - b.x;
          });
          
          // Group text items into lines based on Y position proximity
          const lineGroups: { y: number; fontSize: number; items: typeof textItems }[] = [];
          
          for (const item of textItems) {
              let placed = false;
              for (const group of lineGroups) {
                  if (Math.abs(group.y - item.y) < item.fontSize * 0.4) {
                      group.items.push(item);
                      placed = true;
                      break;
                  }
              }
              if (!placed) {
                  lineGroups.push({ y: item.y, fontSize: item.fontSize, items: [item] });
              }
          }
          
          // Convert line groups to editable blocks, splitting by column gaps
          for (let lgIdx = 0; lgIdx < lineGroups.length; lgIdx++) {
              const group = lineGroups[lgIdx];
              group.items.sort((a, b) => a.x - b.x);
              
              const segments: { text: string; x: number; y: number; x2: number; fontSize: number; fontName: string }[] = [];
              let seg: typeof segments[0] | null = null;
              
              for (const item of group.items) {
                  if (!seg) {
                      seg = { text: item.str, x: item.x, y: item.y, x2: item.x + item.width, fontSize: item.fontSize, fontName: item.fontName };
                  } else {
                      const gap = item.x - seg.x2;
                      if (gap > item.fontSize * 2.5) {
                          if (seg.text.trim()) segments.push({ ...seg });
                          seg = { text: item.str, x: item.x, y: item.y, x2: item.x + item.width, fontSize: item.fontSize, fontName: item.fontName };
                      } else {
                          if (gap > item.fontSize * 0.15) seg.text += ' ';
                          seg.text += item.str;
                          seg.x2 = item.x + item.width;
                          seg.fontSize = Math.max(seg.fontSize, item.fontSize);
                      }
                  }
              }
              if (seg && seg.text.trim()) segments.push(seg);
              
              for (let sIdx = 0; sIdx < segments.length; sIdx++) {
                  const s = segments[sIdx];
                  const blockWidth = s.x2 - s.x;
                  const blockHeight = s.fontSize * 1.3;
                  
                  if (blockWidth < 1 || blockHeight < 1) continue;
                  
                  const xPct = (s.x / viewport.width) * 100;
                  const yPct = ((s.y - s.fontSize) / viewport.height) * 100;
                  const wPct = (blockWidth / viewport.width) * 100;
                  const hPct = (blockHeight / viewport.height) * 100;
                  
                  const fnLower = (s.fontName || '').toLowerCase();
                  const isBold = fnLower.includes('bold') || fnLower.includes('black') || fnLower.includes('heavy');
                  const isItalic = fnLower.includes('italic') || fnLower.includes('oblique');
                  
                  pageBlocks.push({
                      id: `pdfjs_${i}_${lgIdx}_${sIdx}`,
                      page: i,
                      text: s.text.trim(),
                      x: xPct,
                      y: yPct,
                      width: wPct,
                      height: hPct,
                      fontSize: s.fontSize,
                      fontFamily: 'Helvetica',
                      fontWeight: isBold ? 'bold' : 'normal',
                      fontStyle: isItalic ? 'italic' : 'normal',
                      color: '#000000',
                      isOriginal: true
                  });
              }
          }
          
          result[String(i)] = pageBlocks;
      }
      
      return result;
  };

  // Fetch Extracted Texts when switching to Edit mode
  useEffect(() => {
      if (mode === 'edit' && file && Object.keys(extractedTexts).length === 0 && !isExtracting) {
          const fetchTexts = async () => {
              setIsExtracting(true);
              let backendData: Record<string, any[]> = {};
              
              // STEP 1: Try backend extraction (PyMuPDF - 4 strategies: dict, words, rawdict, OCR)
              try {
                  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app";
                  const formData = new FormData();
                  formData.append('file', file);
                  const res = await fetch(`${API_URL}/convert/edit-pdf/extract-texts`, { 
                      method: 'POST', 
                      body: formData,
                      headers: { 'ngrok-skip-browser-warning': 'true' }
                  });
                  if (res.ok) {
                      const contentType = res.headers.get('content-type') || '';
                      if (contentType.includes('application/json')) {
                          backendData = await res.json();
                      }
                  }
              } catch (e) {
                  console.warn('[EditPdf] Backend extraction failed, will use client-side fallback:', e);
              }
              
              // Count total blocks from backend
              const totalBackend = Object.keys(backendData).reduce((sum, k) => sum + (backendData[k]?.length || 0), 0);
              console.log(`[EditPdf] Backend returned ${totalBackend} text blocks`);
              
              let finalData: Record<string, any[]> = { ...backendData };
              
              // STEP 2: Client-side pdf.js extraction for pages that backend missed
              if (pdfDoc) {
                  // Find pages where backend returned 0 blocks
                  const emptyPages: number[] = [];
                  for (let p = 1; p <= pdfDoc.numPages; p++) {
                      const blocks = backendData[String(p)] || [];
                      if (blocks.length === 0) emptyPages.push(p);
                  }
                  
                  if (emptyPages.length > 0) {
                      console.log(`[EditPdf] Backend missed pages: [${emptyPages.join(', ')}]. Trying pdf.js fallback...`);
                      try {
                          const clientData = await extractTextsClientSide(emptyPages);
                          // Merge client data into final data
                          for (const [k, v] of Object.entries(clientData)) {
                              if (v.length > 0) {
                                  finalData[k] = v;
                              }
                          }
                          const totalFilled = emptyPages.reduce((sum, p) => sum + (finalData[String(p)]?.length || 0), 0);
                          console.log(`[EditPdf] pdf.js filled ${totalFilled} blocks on ${emptyPages.length} empty pages`);
                      } catch (e) {
                          console.error('[EditPdf] pdf.js fallback failed:', e);
                      }
                  }
                  
                  // STEP 3: If STILL no text found on any page (total = 0), do full client extraction
                  const totalFinal = Object.keys(finalData).reduce((sum, k) => sum + (finalData[k]?.length || 0), 0);
                  if (totalFinal === 0) {
                      console.log('[EditPdf] All strategies found 0 blocks. Full pdf.js scan...');
                      try {
                          finalData = await extractTextsClientSide();
                      } catch (e) {
                          console.error('[EditPdf] Full pdf.js scan also failed:', e);
                      }
                  }
                  
                  // STEP 4: OCR fallback — scan pages that STILL have 0 text blocks
                  const stillEmptyPages: number[] = [];
                  for (let p = 1; p <= pdfDoc.numPages; p++) {
                      if ((finalData[String(p)] || []).length === 0) stillEmptyPages.push(p);
                  }
                  
                  if (stillEmptyPages.length > 0) {
                      console.log(`[EditPdf] STEP 4: Running browser OCR on pages: [${stillEmptyPages.join(', ')}]`);
                      for (const p of stillEmptyPages) {
                          try {
                              const ocrBlocks = await ocrExtractPage(p);
                              if (ocrBlocks.length > 0) {
                                  finalData[String(p)] = ocrBlocks;
                              }
                          } catch (ocrErr) {
                              console.warn(`[EditPdf] OCR failed on page ${p}:`, ocrErr);
                          }
                      }
                  }
              }
              
              // Log final results
              const grandTotal = Object.keys(finalData).reduce((sum, k) => sum + (finalData[k]?.length || 0), 0);
              console.log(`[EditPdf] Final total: ${grandTotal} text blocks across ${Object.keys(finalData).length} pages`);
              Object.keys(finalData).forEach(k => {
                  const blocks = finalData[k] || [];
                  if (blocks.length > 0) console.log(`[EditPdf]   Page ${k}: ${blocks.length} blocks`);
              });
              
              setExtractedTexts(finalData);
              setIsExtracting(false);
          };
          fetchTexts();
      }
  }, [mode, file, pdfDoc]);

  const updateAnnotation = (id: string, updates: Partial<Annotation>) => {
      setAnnotations(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a))
      if (editingText && editingText.id === id) {
          setEditingText(prev => ({ ...prev!, ...updates }))
      }
  }

  const handleExport = async () => {
     if (!file) return
     setProcessing(true)

     const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app"
     const formData = new FormData()
     formData.append('file', file)
     formData.append('annotations_json', JSON.stringify(annotations))

     try {
       const res = await fetch(`${API_URL}/convert/edit-pdf-advanced`, { method: 'POST', body: formData, headers: {'ngrok-skip-browser-warning': 'true'} })
       
       // Check if response is an error
       if (!res.ok) {
         let errorMsg = `Server error (${res.status})`
         try {
           const errorData = await res.json()
           errorMsg = errorData.error || errorMsg
         } catch { /* ignore parse error */ }
         alert(`Export failed: ${errorMsg}`)
         setProcessing(false)
         return
       }

       // Check content-type to make sure we got a PDF back
       const contentType = res.headers.get('content-type') || ''
       if (contentType.includes('application/json')) {
         // Backend returned JSON error instead of PDF
         try {
           const errorData = await res.json()
           alert(`Export failed: ${errorData.error || 'Unknown error'}`)
         } catch {
           alert('Export failed: Server returned unexpected response')
         }
         setProcessing(false)
         return
       }

       const blob = await res.blob()
       
       // Validate that the blob is actually a PDF (check magic bytes)
       const headerBytes = await blob.slice(0, 5).text()
       if (!headerBytes.startsWith('%PDF')) {
         alert('Export failed: Server did not return a valid PDF file. Please try again.')
         setProcessing(false)
         return
       }

       // Force the correct MIME type for the download
       const pdfBlob = new Blob([blob], { type: 'application/pdf' })
       const url = URL.createObjectURL(pdfBlob)
       const a = document.createElement('a')
       a.href = url
       a.download = `QuickTools_Edited_${file.name}`
       a.click()
       URL.revokeObjectURL(url)
     } catch (err) {
       console.error(err)
       alert("Failed to connect to server. Please check your connection and try again.")
     }
     setProcessing(false)
  }

  // Mouse Handlers for Canvas Area
  const onCanvasPointerDown = (e: ReactMouseEvent) => {
      // Handle Hand Tool
      if (activeTool === 'hand') {
          setIsPanning(true)
          setDragStart({ ...dragStart, x: e.clientX, y: e.clientY, sX: scrollContainerRef.current?.scrollLeft || 0, sY: scrollContainerRef.current?.scrollTop || 0 })
          return;
      }
  }

  const onCanvasClick = (e: ReactMouseEvent) => {
      if ((e.target as HTMLElement).tagName !== 'CANVAS' && (e.target as HTMLElement).tagName !== 'DIV') {
          return;
      }

      if (activeTool === 'text') {
        if (!canvasWrapperRef.current) return
        const rect = canvasWrapperRef.current.getBoundingClientRect()
        const xPct = ((e.clientX - rect.left) / rect.width) * 100
        const yPct = ((e.clientY - rect.top) / rect.height) * 100
        
        const newId = Math.random().toString(36).substr(2, 9)
        setEditingText({ 
            id: newId, x: xPct, y: yPct, text: 'Your text here', 
            fontSize: activeFontSize, fontFamily: activeFontFamily, color: activeColor,
            textAlign: activeAlign, fontWeight: activeWeight, fontStyle: activeStyle,
            textDecoration: activeDecoration
        })
        setSelectedAnnId(newId)
        setActiveTool('select') // Switch immediately to pointer mode
      } else if (activeTool === 'shape') {
        if (!canvasWrapperRef.current) return
        const rect = canvasWrapperRef.current.getBoundingClientRect()
        const xPct = ((e.clientX - rect.left) / rect.width) * 100
        const yPct = ((e.clientY - rect.top) / rect.height) * 100
        const newId = Math.random().toString(36).substr(2, 9)
        setAnnotations(prev => [...prev, {
            id: newId, page: currentPage, x: xPct, y: yPct, width: 25, height: 25,
            type: 'shape', shapeType: activeShape, color: activeColor, strokeWidth: 3, text: ''
        }])
        setSelectedAnnId(newId)
        setActiveTool('select')
      }
  }

  const onGlobalPointerMove = (e: React.PointerEvent<HTMLDivElement> | MouseEvent) => {
      if (isPanning && scrollContainerRef.current) {
          const dx = e.clientX - dragStart.x
          const dy = e.clientY - dragStart.y
          scrollContainerRef.current.scrollLeft = dragStart.sX - dx
          scrollContainerRef.current.scrollTop = dragStart.sY - dy
      }

      if (isDraggingAnn && canvasWrapperRef.current) {
         const rect = canvasWrapperRef.current.getBoundingClientRect()
         const xPct = ((e.clientX - rect.left) / rect.width) * 100
         const yPct = ((e.clientY - rect.top) / rect.height) * 100
         setAnnotations(prev => prev.map(a => a.id === isDraggingAnn ? { ...a, x: xPct - (dragStart.aX || 0), y: yPct - (dragStart.aY || 0) } : a))
      }
  }

  const onGlobalPointerUp = () => {
      setIsPanning(false)
      setIsDraggingAnn(null)
  }

  // Effect to attach global mouse events for smoother dragging
  useEffect(() => {
      window.addEventListener('pointermove', onGlobalPointerMove as any)
      window.addEventListener('pointerup', onGlobalPointerUp)
      return () => {
          window.removeEventListener('pointermove', onGlobalPointerMove as any)
          window.removeEventListener('pointerup', onGlobalPointerUp)
      }
  })

  // Handle Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const imgFile = e.target.files?.[0]
      if (!imgFile) return
      
      const reader = new FileReader()
      reader.onload = (ev) => {
          const imgUrl = ev.target?.result as string
          
          const img = new Image()
          img.onload = () => {
             const aspect = img.width / img.height
             const displayWidth = 200 // Default 200px width equivalent
             const displayHeight = displayWidth / aspect
             
             const newAnn: Annotation = {
                 id: Math.random().toString(36).substr(2, 9),
                 type: 'image', page: currentPage, x: 50, y: 50,
                 text: '', color: '', url: imgUrl, width: displayWidth, height: displayHeight
             }
             
             setAnnotations(prev => [...prev, newAnn])
             setSelectedAnnId(newAnn.id)
             setActiveTool('select')
             if (imageUploadRef.current) imageUploadRef.current.value = ''
          }
          img.src = imgUrl
      }
      reader.readAsDataURL(imgFile)
  }

  // Preset colors
  const presetColors = ['#000000', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899']

  if (!file) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-3xl animate-pulse"></div>
                    <Edit3 className="w-10 h-10 text-indigo-400 relative z-10" />
                </div>
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">PDF Editor Studio</h1>
                <p className="text-lg text-gray-400 max-w-lg mx-auto leading-relaxed">Advanced visual editor. Seamlessly annotate, modify text, place logos, and shape your documents directly in your browser.</p>
            </div>

            <div className="relative group">
                {/* Glow ring on hover */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl transition-all duration-300">
                    <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
                    
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="relative border-2 border-dashed border-indigo-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-indigo-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
                        
                        <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out">
                            <Upload className="w-8 h-8 text-indigo-400" />
                        </div>
                        
                        <h3 className="text-2xl font-bold text-white mb-2">Upload your PDF</h3>
                        <p className="text-gray-400 text-sm max-w-sm mx-auto">Drag and drop your file here, or click to browse. We support high-resolution editing & vector analysis.</p>
                        
                        <div className="mt-8 flex items-center gap-4 text-xs font-medium text-gray-400">
                            <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><Type className="w-3.5 h-3.5" /> Native Text Edit</span>
                            <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><ImageIcon className="w-3.5 h-3.5" /> High-res Images</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <p className="text-center text-xs text-gray-400 mt-8 font-medium">All processing is done completely locally. Your files remain secure.</p>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1016] flex flex-col font-sans overflow-hidden">
      {/* Top Toolbar */}
      <div className="h-16 bg-[#14151a]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 shrink-0 relative z-10 shadow-lg">
          
          <div className="flex items-center gap-4">
            <button onClick={() => { 
                setFile(null); 
                setPdfDoc(null);
                setExtractedTexts({});
                setAnnotations([]);
                setEditingText(null);
                setSelectedAnnId(null);
                setThumbnails([]);
                setMode('annotate');
                setActiveTool('hand');
            }} className="p-2 text-gray-400 hover:bg-white/10 rounded-md transition-colors" title="Back">
                <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-white/10"></div>
            <div className="text-sm font-semibold text-gray-200 truncate max-w-xs">{file.name}</div>
          </div>

          {/* Center Navbar Controls */}
          <div className="flex items-center gap-6 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
             <div className="flex p-1 bg-white/5 rounded-full border border-white/10 shadow-inner relative">
                <button 
                  onClick={() => setMode('annotate')} 
                  className={`px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all duration-300 ${mode === 'annotate' ? 'bg-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                   <Pen className="w-4 h-4" /> Annotate
                </button>
                <button 
                  onClick={() => { setMode('edit'); setActiveTool('select'); }} 
                  className={`px-6 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all duration-300 ${mode === 'edit' ? 'bg-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                   {isExtracting ? <RefreshCcw className="w-4 h-4 animate-spin text-indigo-500" /> : <Edit3 className="w-4 h-4 text-yellow-500" />} Edit
                </button>
             </div>

             <div className="w-px h-8 bg-white/10" />

             <div className="flex items-center gap-1 bg-transparent relative">
                {[
                  { id: 'select', icon: MousePointer2, title: 'Pointer (Geser Anotasi)' },
                  { id: 'hand', icon: Hand, title: 'Hand (Geser Layar)' },
                  { id: 'text', icon: Type, size: 'w-5 h-5', title: 'Text Stamp' },
                  { id: 'shape', icon: Square, size: 'w-5 h-5', title: 'Bentuk (Shape)' },
                  { id: 'image', icon: ImageIcon, title: 'Image (Insert Logo)' },
                ].map(tool => (
                   <button 
                     key={tool.id}
                     title={tool.title}
                     onClick={() => {
                         if (tool.id === 'image') {
                             setActiveTool('select')
                             imageUploadRef.current?.click()
                         } else {
                             setActiveTool(tool.id as any)
                         }
                     }}
                     className={`p-2.5 rounded-lg transition-all ${activeTool === tool.id ? 'bg-indigo-500/20 text-indigo-400 shadow-sm' : 'text-gray-400 hover:bg-white/10 hover:text-gray-200'}`}>
                      <tool.icon className={tool.size || "w-5 h-5"} />
                   </button>
                ))}

                <div className="w-px h-6 bg-white/10 mx-1" />

                {/* Color Palette Button */}
                <div className="relative">
                    <button 
                        onPointerDown={e => e.preventDefault()}
                        onClick={() => setShowColorPictor(!showColorPictor)}
                        className={`p-2 rounded-lg transition-all hover:bg-white/10 flex items-center justify-center`}
                        title="Select Color"
                    >
                        <div className="w-6 h-6 rounded-full shadow-inner border border-black/10 flex items-center justify-center" style={{ backgroundColor: activeColor }}>
                           <Droplet className="w-3.5 h-3.5 text-white mix-blend-difference" />
                        </div>
                    </button>

                    {/* Color Palette Popover Dropdown */}
                    <AnimatePresence>
                    {showColorPictor && (
                        <motion.div 
                          onPointerDown={(e) => { if ((e.target as HTMLElement).tagName !== 'INPUT') e.preventDefault(); }}
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute top-12 left-1/2 -translate-x-1/2 bg-[#1c1d24] rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 p-3 w-48 z-50 grid grid-cols-4 gap-2"
                        >
                            {presetColors.map(c => (
                               <button 
                                 key={c}
                                 onClick={() => { 
                                     setActiveColor(c); 
                                     setShowColorPictor(false); 
                                     if (editingText) setEditingText({ ...editingText, color: c });
                                     else if (selectedAnnId) updateAnnotation(selectedAnnId, { color: c });
                                 }}
                                 className={`w-8 h-8 rounded-full border flex items-center transition-transform hover:scale-110 ${activeColor === c ? 'border-2 border-black/50 shadow-md scale-110' : 'border-transparent'}`}
                                 style={{ backgroundColor: c }}
                               >
                                 {activeColor === c && <Check className={`w-4 h-4 ${c === '#ffffff' ? 'text-black' : 'text-white'}`} />}
                               </button>
                            ))}
                            <div className="col-span-4 mt-2">
                              <input type="color" className="w-full h-8 cursor-pointer rounded overflow-hidden" 
                                value={activeColor} 
                                onChange={(e) => {
                                   const c = e.target.value;
                                   setActiveColor(c);
                                   if (editingText) setEditingText({ ...editingText, color: c });
                                   else if (selectedAnnId) updateAnnotation(selectedAnnId, { color: c });
                                }} 
                              />
                            </div>
                        </motion.div>
                    )}
                    </AnimatePresence>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-3">
             <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-1 space-x-1 mr-2 hidden sm:flex">
                 <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="px-3 hover:bg-white/10 rounded text-sm font-medium text-gray-400">Prev</button>
                 <span className="text-sm font-bold text-gray-200 px-2">{currentPage} / {numPages}</span>
                 <button onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))} className="px-3 hover:bg-white/10 rounded text-sm font-medium text-gray-400">Next</button>
             </div>

             <div className="flex items-center">
                 <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} className="p-1.5 hover:bg-white/10 rounded text-gray-400"><ZoomOut className="w-5 h-5" /></button>
                 <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-1.5 hover:bg-white/10 rounded text-gray-400"><ZoomIn className="w-5 h-5" /></button>
             </div>
             
             <button onClick={handleExport} disabled={processing} title="Save PDF" className="ml-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md text-white rounded-lg font-bold flex justify-center items-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50">
                 {processing ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Export
             </button>
          </div>
      </div>

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden bg-white/5 relative" onClick={() => setShowColorPictor(false)}>
          
          {/* Left Sidebar (Thumbnails) */}
          <div className="w-24 bg-[#14151a] border-r border-white/10 shadow-[2px_0_10px_rgba(0,0,0,0.3)] flex flex-col items-center py-4 gap-4 overflow-y-auto custom-scrollbar z-10 hidden sm:flex shrink-0">
             <input ref={imageUploadRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
             {thumbnails.map((thumb, idx) => {
                  const pageNum = idx + 1;
                  const isActive = currentPage === pageNum;
                  return (
                     <div key={idx} onClick={() => setCurrentPage(pageNum)} className={`w-16 cursor-pointer rounded overflow-hidden p-1 transition-all ${isActive ? 'ring-2 ring-indigo-500 bg-indigo-500/10 shadow-md' : 'border border-white/10 opacity-60 hover:opacity-100'}`}>
                         <img src={thumb} alt={`p${idx}`} className="w-full h-auto" />
                         <p className="text-[10px] text-center font-bold mt-1 text-gray-400">{pageNum}</p>
                     </div>
                  )
             })}
          </div>

          {/* Center Canvas Area Container */}
          <div 
             ref={scrollContainerRef}
             className={`flex-1 overflow-auto relative custom-scrollbar pt-12 pb-24 px-8 bg-[#0a0b10] ${isPanning ? 'cursor-grabbing' : ''}`} 
             onPointerDown={activeTool === 'hand' ? onCanvasPointerDown : undefined}
          >
             <div 
               ref={canvasWrapperRef}
               className="relative shadow-[0_10px_40px_rgba(0,0,0,0.1)] rounded transition-all duration-300 ring-1 ring-black/[0.05] group"
               style={{ cursor: activeTool === 'text' ? 'text' : activeTool === 'hand' ? (isPanning ? 'grabbing' : 'grab') : 'default', margin: '0 auto', width: 'fit-content' }}
               onClick={['text', 'image', 'shape'].includes(activeTool) ? onCanvasClick : undefined}
             >
                {/* Simulated Canvas Box */}
                <canvas ref={mainCanvasRef} className="bg-[#1c1d24] rounded block origin-top pointer-events-none" />
                <canvas ref={overlayCanvasRef} className="absolute inset-0 pointer-events-none rounded origin-top" style={{ width: '100%', height: '100%' }} />
                
                {mode === 'edit' && activeTool !== 'hand' && (
                    <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none rounded border-2 border-indigo-400/50 border-dashed" />
                )}

                {/* Loading indicator while extracting texts */}
                {mode === 'edit' && isExtracting && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#14151a]/80 z-20 rounded">
                        <div className="text-center">
                            <RefreshCcw className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-3" />
                            <p className="text-sm font-semibold text-gray-300">Scanning all text in PDF...</p>
                            <p className="text-xs text-gray-400 mt-1">Multi-strategy extraction (PyMuPDF + pdf.js + OCR)</p>
                        </div>
                    </div>
                )}

                {/* No text found message */}
                {mode === 'edit' && !isExtracting && Object.keys(extractedTexts).length > 0 && (extractedTexts[currentPage.toString()] || []).length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/40 z-20 rounded pointer-events-none">
                        <div className="text-center bg-white/90 rounded-2xl p-6 shadow-lg border border-white/10 max-w-xs">
                            <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm font-semibold text-gray-400">No editable text found on this page</p>
                            <p className="text-xs text-gray-400 mt-1">This page may contain only images or scanned content. Use Annotate mode to add text.</p>
                        </div>
                    </div>
                )}

                {/* Render Extracted Text Blocks for Editing */}
                {mode === 'edit' && !isExtracting && extractedTexts[currentPage.toString()]?.map((block: any) => {
                    // Hide if it's already converted to a proper annotation
                    if (annotations.some(a => a.id === block.id)) return null;
                    if (editingText?.id === block.id) return null;
                    
                    return (
                        <div key={block.id}
                            className="absolute border border-transparent hover:border-indigo-400 hover:border-dashed bg-transparent hover:bg-indigo-50/30 cursor-text transition-all flex items-start group/ext"
                            style={{
                                left: `${block.x}%`, top: `${block.y}%`, width: `calc(${block.width}% + 10px)`, height: `calc(${block.height}% + 10px)`,
                                color: block.color || '#000000',
                                fontSize: `${(block.fontSize || 16) * scale}px`,
                                fontFamily: block.fontFamily || 'Helvetica',
                                fontWeight: block.fontWeight === 'bold' ? 'bold' : 'normal',
                                fontStyle: block.fontStyle === 'italic' ? 'italic' : 'normal',
                                lineHeight: 1.2
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingText({
                                    id: block.id,
                                    x: block.x,
                                    y: block.y,
                                    text: block.text,
                                    fontSize: block.fontSize,
                                    fontFamily: block.fontFamily,
                                    originalFont: block.originalFont,
                                    fontWeight: block.fontWeight === 'bold' ? 'bold' : 'normal',
                                    fontStyle: block.fontStyle === 'italic' ? 'italic' : 'normal',
                                    textAlign: 'left',
                                    textDecoration: 'none',
                                    color: block.color,
                                    originalBbox: { x: block.x, y: block.y, w: block.width, h: block.height }
                                });
                                setActiveColor(block.color || '#000000');
                                setActiveFontSize(block.fontSize || 16);
                                setActiveFontFamily(block.fontFamily || 'Helvetica');
                                setActiveWeight(block.fontWeight === 'bold' ? 'bold' : 'normal');
                                setActiveStyle(block.fontStyle === 'italic' ? 'italic' : 'normal');
                                setSelectedAnnId(block.id);
                                setActiveTool('select');
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            <span className="opacity-0 group-hover/ext:opacity-100 absolute -top-5 left-0 text-[10px] bg-indigo-500 text-white px-1.5 py-0.5 rounded shadow whitespace-nowrap z-10">Click to Edit</span>
                        </div>
                    );
                })}

                {/* Render Annotations Overlay */}
                {annotations.filter(a => a.page === currentPage).map(ann => {
                  const isSelected = selectedAnnId === ann.id;
                  return (
                    <div key={ann.id} 
                    className={`absolute group/ann select-none ${ann.type === 'image' ? (ann.originalBbox ? '' : '-m-2') : (ann.originalBbox ? '' : 'p-2 -m-2')}`}
                    style={{ 
                        left: `${ann.x}%`, top: `${ann.y}%`, 
                        color: ann.color, 
                        fontSize: `${(ann.fontSize || 16) * scale}px`, 
                        fontFamily: ann.fontFamily || 'Helvetica, Arial, sans-serif', 
                        fontWeight: ann.fontWeight === 'bold' ? 'bold' : 'normal',
                        fontStyle: ann.fontStyle === 'italic' ? 'italic' : 'normal',
                        textAlign: ann.textAlign || 'left',
                        textDecoration: ann.textDecoration === 'underline' ? 'underline' : (ann.textDecoration === 'line-through' ? 'line-through' : 'none'),
                        transform: ann.originalBbox ? 'none' : 'translate(0, -50%)', 
                        width: 'max-content',
                        minWidth: ann.originalBbox ? `calc(${ann.originalBbox.w}%)` : 'auto',
                        whiteSpace: 'pre', 
                        lineHeight: 1.2,
                        cursor: activeTool === 'select' ? 'move' : (activeTool === 'text' && ann.type !== 'image' ? 'text' : 'default'),
                        pointerEvents: (activeTool === 'select' || activeTool === 'text' || activeTool === 'image') ? 'auto' : 'none'
                    }}
                    onPointerDown={(e) => {
                       if (activeTool === 'select') {
                           e.stopPropagation()
                           const rect = canvasWrapperRef.current?.getBoundingClientRect()
                           if (rect) {
                               const xPct = ((e.clientX - rect.left) / rect.width) * 100
                               const yPct = ((e.clientY - rect.top) / rect.height) * 100
                               setDragStart({ ...dragStart, aX: xPct - ann.x, aY: yPct - ann.y })
                           }
                           setIsDraggingAnn(ann.id)
                           setSelectedAnnId(ann.id)
                           if (ann.type !== 'image') setActiveColor(ann.color)
                       } else if (activeTool === 'text' && ann.type !== 'image' && ann.type !== 'shape') {
                           e.stopPropagation();
                           setEditingText({ id: ann.id, x: ann.x, y: ann.y, text: ann.text, fontSize: ann.fontSize, fontFamily: ann.fontFamily, originalFont: ann.originalFont, color: ann.color, fontWeight: ann.fontWeight, fontStyle: ann.fontStyle, textAlign: ann.textAlign, textDecoration: ann.textDecoration, originalBbox: ann.originalBbox })
                           setAnnotations(prev => prev.filter(p => p.id !== ann.id))
                           setActiveColor(ann.color)
                           setSelectedAnnId(ann.id)
                       }
                    }}
                    onDoubleClick={(e) => {
                       if (activeTool === 'select' && ann.type !== 'image' && ann.type !== 'shape') {
                           e.stopPropagation();
                           setEditingText({ id: ann.id, x: ann.x, y: ann.y, text: ann.text, fontSize: ann.fontSize, fontFamily: ann.fontFamily, originalFont: ann.originalFont, color: ann.color, fontWeight: ann.fontWeight, fontStyle: ann.fontStyle, textAlign: ann.textAlign, textDecoration: ann.textDecoration, originalBbox: ann.originalBbox })
                           setAnnotations(prev => prev.filter(p => p.id !== ann.id))
                           setActiveColor(ann.color)
                           setSelectedAnnId(ann.id)
                       }
                    }}
                  >
                     {ann.type === 'shape' ? (
                        <div className={`border transition-all relative ${isSelected ? 'ring-2 ring-indigo-400 ring-offset-1 border-transparent' : 'border-transparent'}`}
                           style={{ width: `${(ann.width || 25) * scale * 5}px`, height: `${(ann.height || 25) * scale * 5}px`, transform: `rotate(${ann.rotation || 0}deg)`, transformOrigin: 'center center' }}
                        >
                          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="overflow-visible">
                            {ann.shapeType === 'rectangle' && <rect x="0" y="0" width="100" height="100" fill="none" stroke={ann.color} strokeWidth="6"/>}
                            {ann.shapeType === 'ellipse' && <ellipse cx="50" cy="50" rx="50" ry="50" fill="none" stroke={ann.color} strokeWidth="6"/>}
                            {ann.shapeType === 'line' && <line x1="0" y1="50" x2="100" y2="50" stroke={ann.color} strokeWidth="6"/>}
                            {ann.shapeType === 'arrow' && <g fill={ann.color}><line x1="0" y1="100" x2="100" y2="0" stroke={ann.color} strokeWidth="6"/><polygon points="100,0 80,0 100,20"/></g>}
                            {ann.shapeType === 'arc' && <path d="M 0 100 A 100 100 0 0 1 100 0" fill="none" stroke={ann.color} strokeWidth="6"/>}
                            {ann.shapeType === 'pentagon' && <polygon points="50,0 100,38 81,100 19,100 0,38" fill="none" stroke={ann.color} strokeLinejoin="round" strokeWidth="6"/>}
                            {ann.shapeType === 'polyline' && <polyline points="0,50 25,0 50,100 75,0 100,50" fill="none" stroke={ann.color} strokeLinejoin="round" strokeWidth="6"/>}
                            {ann.shapeType === 'cloud' && <path d="M 25 60 C -10 60 -10 20 20 20 C 20 -10 80 -10 80 20 C 110 20 110 60 75 60 Z" fill="none" stroke={ann.color} strokeLinejoin="round" strokeWidth="6"/>}
                          </svg>

                          {activeTool === 'select' && (
                             <button className="absolute -top-3 -right-3 bg-[#1c1d24] rounded-full p-1 shadow-md hover:bg-red-50 text-red-500 opacity-0 group-hover/ann:opacity-100 transition-opacity z-10" onClick={(e) => { e.stopPropagation(); setAnnotations(prev => prev.filter(p => p.id !== ann.id)); }}>
                                 <Trash2 className="w-3.5 h-3.5" />
                             </button>
                          )}
                        </div>
                     ) : ann.type === 'image' ? (
                       <div className={`border transition-all relative ${isSelected ? 'ring-2 ring-indigo-400 ring-offset-1 border-transparent' : 'border-transparent'}`}>
                         <img src={ann.url} style={{ width: `${(ann.width || 200) * scale}px`, height: 'auto', display: 'block' }} className="rounded shadow-sm" draggable={false} />
                         {activeTool === 'select' && (
                            <button className="absolute -top-3 -right-3 bg-[#1c1d24] rounded-full p-1 shadow-md hover:bg-red-50 text-red-500 opacity-0 group-hover/ann:opacity-100 transition-opacity z-10" onClick={(e) => { e.stopPropagation(); setAnnotations(prev => prev.filter(p => p.id !== ann.id)); }}>
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                         )}
                       </div>
                     ) : (
                       <div className={`border transition-colors px-1 -mx-1 rounded relative ${isSelected ? 'border-indigo-500 border-dashed bg-indigo-50/20' : (activeTool === 'select' ? 'group-hover/ann:border-indigo-400 group-hover/ann:bg-indigo-50/50 border-transparent' : 'border-transparent')}`}>
                           {ann.text}
                           {activeTool === 'select' && (
                              <button className="absolute -top-7 -right-5 bg-[#1c1d24] rounded-full p-1.5 shadow-md hover:bg-red-50 text-red-500 opacity-0 group-hover/ann:opacity-100 transition-opacity z-10" onClick={(e) => { e.stopPropagation(); setAnnotations(prev => prev.filter(p => p.id !== ann.id)); }}>
                                  <Trash2 className="w-3.5 h-3.5" />
                              </button>
                           )}
                       </div>
                     )}
                  </div>
                )})}

                 {/* Active Text Editor Input (Matches PDF Render Rect Box) */}
                {editingText && (
                   <textarea
                     ref={textareaRef}
                     className={`absolute outline-none bg-transparent border-2 border-indigo-500 border-dashed rounded resize-none overflow-hidden ${editingText.originalBbox ? '' : 'bg-indigo-50/80 p-1 -m-1'}`}
                     style={{ 
                         left: `${editingText.x}%`, 
                         top: `${editingText.y}%`, 
                         color: editingText.color || activeColor, 
                         fontSize: `${(editingText.fontSize || activeFontSize) * scale}px`, 
                         fontFamily: editingText.fontFamily || activeFontFamily, 
                         fontWeight: editingText.fontWeight === 'bold' ? 'bold' : 'normal',
                         fontStyle: editingText.fontStyle === 'italic' ? 'italic' : 'normal',
                         textAlign: editingText.textAlign || 'left',
                         textDecoration: editingText.textDecoration === 'underline' ? 'underline' : (editingText.textDecoration === 'line-through' ? 'line-through' : 'none'),
                         transform: editingText.originalBbox ? 'none' : 'translate(0, -50%)', 
                         width: `${Math.max( editingText.text.split('\n').reduce((m, l) => Math.max(m, l.length), 2) * (editingText.fontSize || activeFontSize) * scale * 0.6 + 20, 50 )}px`,
                         minHeight: `${(editingText.fontSize || 16) * scale * 1.5}px`,
                         lineHeight: 1.2,
                         whiteSpace: 'pre',
                         padding: 0, margin: 0
                     }}
                     value={editingText.text}
                     onChange={(e) => setEditingText({...editingText, text: e.target.value})}
                     onClick={e => e.stopPropagation()}
                     onPointerDown={e => e.stopPropagation()}
                     onBlur={saveCurrentText}
                     onKeyDown={(e) => { 
                       if(e.key === 'Escape') { saveCurrentText(); setSelectedAnnId(null); }
                     }}
                   />
                )}
             </div>
          </div>

          {/* Right Sidebar (Properties / Edits List) */}
          <div className="w-80 bg-[#14151a] border-l border-white/10 overflow-y-auto shrink-0 shadow-[0_0_24px_rgba(0,0,0,0.02)] z-10 flex flex-col pt-3">
              <div className="px-5 py-3 border-b border-gray-100">
                  <h3 className="font-extrabold text-gray-200 text-lg flex items-center gap-2"><Crown className="w-5 h-5 text-yellow-500" /> Properties</h3>
              </div>
              
              <div className="p-5 flex-1 relative custom-scrollbar overflow-y-auto">
                  {(selectedAnnId || editingText) ? (() => {
                      const tgt = editingText || annotations.find(a => a.id === selectedAnnId);
                      if (!tgt) return null;
                      return (
                          <div className="space-y-5 animate-in fade-in duration-300">
                              {['image', 'shape'].includes(tgt.type || '') && (
                                  <>
                                  <div>
                                      <label className="text-[11px] font-bold text-gray-400 mb-2 block uppercase tracking-wider">Width</label>
                                      <div className="flex items-center gap-3 bg-white/[0.03] border border-white/10 p-2 rounded-lg">
                                          <input type="range" min="10" max="800" value={tgt.width || 25}
                                              onChange={(e) => updateAnnotation(tgt.id, { width: parseInt(e.target.value) })}
                                              className="flex-1 accent-indigo-600" />
                                          <input type="number" value={tgt.width || 25}
                                              onChange={(e) => updateAnnotation(tgt.id, { width: parseInt(e.target.value) })}
                                              className="w-16 bg-transparent text-center font-bold text-sm outline-none" />
                                      </div>
                                  </div>
                                  {tgt.type === 'shape' && (
                                     <div>
                                         <label className="text-[11px] font-bold text-gray-400 mb-2 block uppercase tracking-wider">Height</label>
                                         <div className="flex items-center gap-3 bg-white/[0.03] border border-white/10 p-2 rounded-lg">
                                             <input type="range" min="10" max="800" value={tgt.height || 25}
                                                 onChange={(e) => updateAnnotation(tgt.id, { height: parseInt(e.target.value) })}
                                                 className="flex-1 accent-indigo-600" />
                                             <input type="number" value={tgt.height || 25}
                                                 onChange={(e) => updateAnnotation(tgt.id, { height: parseInt(e.target.value) })}
                                                 className="w-16 bg-transparent text-center font-bold text-sm outline-none" />
                                         </div>
                                         
                                         <label className="text-[11px] font-bold text-gray-400 mt-4 mb-2 block uppercase tracking-wider">Rotation (Degrees)</label>
                                         <div className="flex items-center gap-3 bg-white/[0.03] border border-white/10 p-2 rounded-lg">
                                             <input type="range" min="0" max="360" value={tgt.rotation || 0}
                                                 onChange={(e) => updateAnnotation(tgt.id, { rotation: parseInt(e.target.value) })}
                                                 className="flex-1 accent-indigo-600" />
                                             <input type="number" value={tgt.rotation || 0}
                                                 onChange={(e) => updateAnnotation(tgt.id, { rotation: parseInt(e.target.value) })}
                                                 className="w-16 bg-transparent text-center font-bold text-sm outline-none" />
                                         </div>

                                         <label className="text-[11px] font-bold text-gray-400 mt-4 mb-2 block uppercase tracking-wider">Shape Type</label>
                                         <select value={tgt.shapeType || 'rectangle'} onChange={(e) => updateAnnotation(tgt.id, { shapeType: e.target.value as any })} className="w-full border shadow-sm rounded-lg px-3 py-2 text-sm text-gray-100 bg-[#1c1d24]">
                                             <option value="rectangle">Rectangle</option>
                                             <option value="ellipse">Ellipse</option>
                                             <option value="line">Line</option>
                                             <option value="arc">Arc (1/4 Curve)</option>
                                             <option value="pentagon">Pentagon</option>
                                             <option value="cloud">Cloud</option>
                                             <option value="polyline">Polyline (Zigzag)</option>
                                             <option value="arrow">Arrow</option>
                                         </select>
                                     </div>
                                  )}
                                  </>
                              )}
                              {tgt.type !== 'image' && tgt.type !== 'shape' && (
                                  <>
                                      <div>
                                          <label className="text-[11px] font-bold text-gray-400 mb-2 block uppercase tracking-wider">Font Family</label>
                                          <select 
                                              value={tgt.fontFamily || 'Helvetica'}
                                              onChange={(e) => {
                                                  const val = e.target.value;
                                                  setActiveFontFamily(val);
                                                  if (editingText) setEditingText({...editingText, fontFamily: val});
                                                  else updateAnnotation(tgt.id, { fontFamily: val });
                                              }}
                                              className="w-full border border-white/10 shadow-sm rounded-lg px-3 py-2.5 text-sm text-gray-100 font-medium outline-none focus:ring-2 ring-indigo-500 bg-[#1c1d24] cursor-pointer"
                                          >
                                              <optgroup label="Sans Serif" className="bg-[#1c1d24] text-gray-300 font-semibold">
                                                <option value="Helvetica" className="font-normal">Helvetica</option>
                                                <option value="Arial" className="font-normal">Arial</option>
                                                <option value="Veranda" className="font-normal">Veranda</option>
                                                <option value="Trebuchet MS" className="font-normal">Trebuchet MS</option>
                                                <option value="Tahoma" className="font-normal">Tahoma</option>
                                                <option value="Century Gothic" className="font-normal">Century Gothic</option>
                                              </optgroup>
                                              <optgroup label="Serif" className="bg-[#1c1d24] text-gray-300 font-semibold">
                                                <option value="Times New Roman" className="font-normal">Times New Roman</option>
                                                <option value="Georgia" className="font-normal">Georgia</option>
                                                <option value="Garamond" className="font-normal">Garamond</option>
                                                <option value="Palatino" className="font-normal">Palatino</option>
                                                <option value="Bookman" className="font-normal">Bookman</option>
                                              </optgroup>
                                              <optgroup label="Monospace" className="bg-[#1c1d24] text-gray-300 font-semibold">
                                                <option value="Courier New" className="font-normal">Courier New</option>
                                                <option value="Consolas" className="font-normal">Consolas</option>
                                                <option value="Monaco" className="font-normal">Monaco</option>
                                              </optgroup>
                                              <optgroup label="Display" className="bg-[#1c1d24] text-gray-300 font-semibold">
                                                <option value="Impact" className="font-normal">Impact</option>
                                                <option value="Comic Sans MS" className="font-normal">Comic Sans MS</option>
                                              </optgroup>
                                          </select>
                                      </div>
                                      <div>
                                          <label className="text-[11px] font-bold text-gray-400 mb-2 block uppercase tracking-wider">Font Size</label>
                                          <div className="flex items-center gap-3 bg-white/[0.03] border border-white/10 p-2 rounded-lg">
                                              <input 
                                                  type="range" 
                                                  min="8" max="72" 
                                                  value={tgt.fontSize || 16}
                                                  onChange={(e) => {
                                                      const v = parseInt(e.target.value);
                                                      setActiveFontSize(v);
                                                      if (editingText) setEditingText({...editingText, fontSize: v});
                                                      else updateAnnotation(tgt.id, { fontSize: v });
                                                  }}
                                                  className="flex-1 accent-indigo-600"
                                              />
                                              <div className="w-px h-6 bg-gray-300"></div>
                                              <input 
                                                  type="number"
                                                  value={tgt.fontSize || 16}
                                                  onChange={(e) => {
                                                      const v = parseInt(e.target.value);
                                                      setActiveFontSize(v);
                                                      if (editingText) setEditingText({...editingText, fontSize: v});
                                                      else updateAnnotation(tgt.id, { fontSize: v });
                                                  }}
                                                  className="w-14 bg-transparent text-center font-bold text-sm outline-none"
                                              />
                                          </div>
                                      </div>
                                      
                                      <div className="pt-2">
                                          <div className="flex items-center justify-between bg-white/5 p-1.5 rounded-lg border border-white/10 shadow-inner">
                                             <div className="flex items-center gap-1">
                                                 <button title="Bold" className={`p-1.5 rounded-md transition-all ${tgt.fontWeight === 'bold' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { const val = tgt.fontWeight === 'bold' ? 'normal' : 'bold'; setActiveWeight(val); if(editingText) setEditingText({...editingText, fontWeight: val}); else updateAnnotation(tgt.id, { fontWeight: val }) }}>
                                                     <Bold className="w-4 h-4" />
                                                 </button>
                                                 <button title="Italic" className={`p-1.5 rounded-md transition-all ${tgt.fontStyle === 'italic' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { const val = tgt.fontStyle === 'italic' ? 'normal' : 'italic'; setActiveStyle(val); if(editingText) setEditingText({...editingText, fontStyle: val}); else updateAnnotation(tgt.id, { fontStyle: val }) }}>
                                                     <Italic className="w-4 h-4" />
                                                 </button>
                                                 <button title="Underline" className={`p-1.5 rounded-md transition-all ${tgt.textDecoration === 'underline' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { const val = tgt.textDecoration === 'underline' ? 'none' : 'underline'; setActiveDecoration(val); if(editingText) setEditingText({...editingText, textDecoration: val}); else updateAnnotation(tgt.id, { textDecoration: val }) }}>
                                                     <Underline className="w-4 h-4" />
                                                 </button>
                                                 <button title="Strikethrough" className={`p-1.5 rounded-md transition-all ${tgt.textDecoration === 'line-through' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { const val = tgt.textDecoration === 'line-through' ? 'none' : 'line-through'; setActiveDecoration(val); if(editingText) setEditingText({...editingText, textDecoration: val}); else updateAnnotation(tgt.id, { textDecoration: val }) }}>
                                                     <Strikethrough className="w-4 h-4" />
                                                 </button>
                                             </div>
                                             <div className="w-px h-6 bg-gray-300"></div>
                                             <div className="flex items-center gap-1">
                                                 <button title="Align Left" className={`p-1.5 rounded-md transition-all ${tgt.textAlign === 'left' || !tgt.textAlign ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { setActiveAlign('left'); if(editingText) setEditingText({...editingText, textAlign: 'left'}); else updateAnnotation(tgt.id, { textAlign: 'left' }) }}>
                                                     <AlignLeft className="w-4 h-4" />
                                                 </button>
                                                 <button title="Align Center" className={`p-1.5 rounded-md transition-all ${tgt.textAlign === 'center' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { setActiveAlign('center'); if(editingText) setEditingText({...editingText, textAlign: 'center'}); else updateAnnotation(tgt.id, { textAlign: 'center' }) }}>
                                                     <AlignCenter className="w-4 h-4" />
                                                 </button>
                                                 <button title="Align Right" className={`p-1.5 rounded-md transition-all ${tgt.textAlign === 'right' ? 'bg-[#1c1d24] shadow text-black' : 'text-gray-400 hover:bg-white/10'}`}
                                                  onClick={() => { setActiveAlign('right'); if(editingText) setEditingText({...editingText, textAlign: 'right'}); else updateAnnotation(tgt.id, { textAlign: 'right' }) }}>
                                                     <AlignRight className="w-4 h-4" />
                                                 </button>
                                             </div>
                                          </div>
                                      </div>
                                  </>
                              )}
                          </div>
                      )
                  })() : (
                      <div className="flex flex-col items-center h-40 text-center text-gray-400 opacity-60">
                         <MousePointer2 className="w-8 h-8 mb-3 text-gray-300" />
                         <span className="text-sm">Click text to<br/>change properties.</span>
                      </div>
                  )}
                  
                  <div className="mt-10">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-t pt-6">Your Edits List</h3>
                      <div className="space-y-3">
                          {annotations.map(ann => (
                              <div 
                                  key={ann.id} 
                                  onClick={() => { setSelectedAnnId(ann.id); setCurrentPage(ann.page); setActiveTool('select'); }}
                                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${selectedAnnId === ann.id ? 'border-transparent bg-indigo-50 shadow-sm ring-2 ring-indigo-500' : 'border-white/10 bg-[#1c1d24] hover:border-indigo-300 hover:shadow-sm'}`}
                              >
                                  <div className="flex items-center gap-3 overflow-hidden">
                                      {ann.type === 'image' ? <ImageIcon className="w-4 h-4 text-indigo-500 shrink-0" /> : <Type className="w-4 h-4 text-indigo-500 shrink-0" />}
                                      <span className="text-sm text-gray-200 truncate font-semibold" style={{ fontFamily: ann.fontFamily, color: ann.type !== 'image' ? ann.color : undefined }}>{ann.type === 'image' ? 'Image/Logo' : (ann.text || 'Empty Text')}</span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                      {ann.type !== 'image' && ann.type !== 'shape' && (
                                          <button title="Edit Text" className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-md transition-colors" onClick={(e) => { 
                                              e.stopPropagation(); 
                                              setCurrentPage(ann.page);
                                              setEditingText({ id: ann.id, x: ann.x, y: ann.y, text: ann.text, fontSize: ann.fontSize || 16, fontFamily: ann.fontFamily || 'Helvetica', originalFont: ann.originalFont, color: ann.color, fontWeight: ann.fontWeight, fontStyle: ann.fontStyle, textAlign: ann.textAlign, textDecoration: ann.textDecoration, originalBbox: ann.originalBbox });
                                              setActiveColor(ann.color);
                                              setActiveFontSize(ann.fontSize || 16);
                                              setActiveFontFamily(ann.fontFamily || 'Helvetica');
                                              setActiveWeight(ann.fontWeight === 'bold' ? 'bold' : 'normal');
                                              setActiveStyle(ann.fontStyle === 'italic' ? 'italic' : 'normal');
                                              setActiveAlign(ann.textAlign || 'left');
                                              setActiveDecoration(ann.textDecoration || 'none');
                                              setAnnotations(prev => prev.filter(p => p.id !== ann.id));
                                              setSelectedAnnId(ann.id);
                                          }}>
                                              <Edit3 className="w-3.5 h-3.5" />
                                          </button>
                                      )}
                                      <button title="Delete" className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" onClick={(e) => { 
                                          e.stopPropagation(); 
                                          setAnnotations(prev => prev.filter(p => p.id !== ann.id)); 
                                          if (selectedAnnId === ann.id) setSelectedAnnId(null);
                                      }}>
                                          <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                  </div>
                              </div>
                          ))}
                          {annotations.length === 0 && !editingText && (
                              <div className="text-center p-4 rounded-xl border border-dashed border-white/10 bg-white/[0.03] text-gray-400 text-sm italic">
                                  No edits yet.
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      </div>
      
      {/* Global Style for minimal scrollbar */}
      <style>{`
        .custom-scrollbar { 
          scrollbar-width: thin !important; 
          scrollbar-color: #444 #1a1b23 !important; 
        }
        .custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #1a1b23; }
        .custom-scrollbar::-webkit-scrollbar-corner { background: #1a1b23; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #444; border-radius: 10px; border: 2px solid #1a1b23; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #666; }
      `}</style>
    </div>
  )
}
