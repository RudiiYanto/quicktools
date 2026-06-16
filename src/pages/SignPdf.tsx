import { useState, useRef, useEffect, MouseEvent as ReactMouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { PenTool, FileUp, CheckCircle2, AlertCircle, Trash2, Edit3, Image as ImageIcon, Type, Eraser, Download, MousePointer2, ZoomIn, ZoomOut, ArrowLeft, GripVertical, Crown, PlusCircle, Check, X } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'

// Setup PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.mjs`

interface Annotation { 
  id: string; 
  page: number; 
  x: number; 
  y: number; 
  text: string; 
  color: string;
  type: 'text' | 'image';
  url?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  fontFamily?: string;
  textAlign?: 'left'|'center'|'right';
}

export default function SignPdf() {
  const [file, setFile] = useState<File | null>(null)
  
  // PDF Viewer States
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null)
  const [numPages, setNumPages] = useState<number>(0)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [thumbnails, setThumbnails] = useState<string[]>([])
  const [scale, setScale] = useState(1.4)
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  
  // Custom Signature Generator States
  const [showSignatureModal, setShowSignatureModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'type' | 'draw' | 'upload'>('type')
  const [signName, setSignName] = useState('')
  const [signInitial, setSignInitial] = useState('')
  const [signColor, setSignColor] = useState('#000000') 
  const [selectedFont, setSelectedFont] = useState('Caveat')
  const [isDrawing, setIsDrawing] = useState(false)
  const drawCanvasRef = useRef<HTMLCanvasElement>(null)
  const [stampFile, setStampFile] = useState<File | null>(null)
  const [stampPreview, setStampPreview] = useState<string | null>(null)
  const sigInputRef = useRef<HTMLInputElement>(null)
  
  // The configured signatures stored locally to be dragged multiple times
  const [activeSignatureUrl, setActiveSignatureUrl] = useState<string | null>(null)
  const [activeInitialsUrl, setActiveInitialsUrl] = useState<string | null>(null)
  
  // PDF Document Annotations
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null)
  
  // Dragging mechanism
  const mainCanvasRef = useRef<HTMLCanvasElement>(null)
  const canvasWrapperRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isDraggingAnn, setIsDraggingAnn] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, aX: 0, aY: 0 })

  const fonts = ['Caveat', 'Dancing Script', 'Great Vibes', 'Pacifico', 'Satisfy']
  const colors = ['#000000', '#2563eb', '#ef4444', '#16a34a', '#ffffff']

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    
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

  // --- Drawing Logic ---
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }
  }

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    const ctx = drawCanvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = getCanvasPoint(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const ctx = drawCanvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = getCanvasPoint(e)
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = signColor
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => setIsDrawing(false)

  const clearCanvas = () => {
    const canvas = drawCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0]
      if (f) {
        setStampFile(f)
        setStampPreview(URL.createObjectURL(f))
      }
  }

  // Generate Base64 Strings for Signatures directly natively
  const generateTypedDataURL = async (text: string): Promise<string> => {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 300
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    
    ctx.font = `80px "${selectedFont}", cursive`
    ctx.fillStyle = signColor
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text || 'Signature', canvas.width/2, canvas.height/2)
    return canvas.toDataURL('image/png')
  }

  const saveSignatureSetup = async () => {
     let sigUrl = ''
     let iniUrl = ''
     
     if (activeTab === 'type') {
         sigUrl = await generateTypedDataURL(signName || 'Signature')
         iniUrl = await generateTypedDataURL(signInitial || 'Initials')
     } else if (activeTab === 'draw') {
         const canvas = drawCanvasRef.current
         if (canvas) sigUrl = canvas.toDataURL('image/png')
     } else {
         if (stampPreview) sigUrl = stampPreview
     }

     if (sigUrl) setActiveSignatureUrl(sigUrl)
     if (iniUrl) setActiveInitialsUrl(iniUrl)
     
     setShowSignatureModal(false)
  }

  // Insert elements into canvas interactively
  const spawnAnnotation = (type: 'image' | 'text', url?: string, text?: string, fontSize: number = 24) => {
      if (type === 'image' && !url) {
          setShowSignatureModal(true)
          return
      }

      const annId = Math.random().toString(36).substr(2, 9)

      const defaultAnn = {
          id: annId,
          page: currentPage,
          type,
          x: 50, // Center 50%
          y: 50, // Center 50%
          text: text || '',
          color: signColor,
          url: url || '',
          width: 250,
          height: 125,
          fontSize,
          fontFamily: 'Helvetica',
      }

      if (type === 'image' && url) {
          const img = new Image()
          img.onload = () => {
              const ratio = img.height / img.width
              setAnnotations(prev => prev.map(a => a.id === annId ? { ...a, height: 250 * ratio } : a))
          }
          img.src = url
      }

      setAnnotations(prev => [...prev, defaultAnn])
  }

  // Pointer Handlers for drag and drop
  const onGlobalPointerMove = (e: React.PointerEvent<HTMLDivElement> | MouseEvent) => {
      if (isDraggingAnn && canvasWrapperRef.current) {
         const rect = canvasWrapperRef.current.getBoundingClientRect()
         const xPct = ((e.clientX - rect.left) / rect.width) * 100
         const yPct = ((e.clientY - rect.top) / rect.height) * 100
         setAnnotations(prev => prev.map(a => a.id === isDraggingAnn ? { ...a, x: xPct - (dragStart.aX || 0), y: yPct - (dragStart.aY || 0) } : a))
      }
  }

  const onGlobalPointerUp = () => {
      setIsDraggingAnn(null)
  }

  useEffect(() => {
      window.addEventListener('pointermove', onGlobalPointerMove as any)
      window.addEventListener('pointerup', onGlobalPointerUp)
      return () => {
          window.removeEventListener('pointermove', onGlobalPointerMove as any)
          window.removeEventListener('pointerup', onGlobalPointerUp)
      }
  })

  const removeAnn = (id: string) => {
      setAnnotations(prev => prev.filter(a => a.id !== id))
  }

  const scaleAnn = (id: string, factor: number) => {
      setAnnotations(prev => prev.map(a => {
          if (a.id === id) {
              if (a.type === 'text') return { ...a, fontSize: Math.max(8, (a.fontSize || 24) * factor) }
              if (a.type === 'image') return { ...a, width: Math.max(20, (a.width || 250) * factor), height: Math.max(10, (a.height || 125) * factor) }
          }
          return a;
      }))
  }

  const exportSignedPDF = async () => {
     if (!file) return
     setProcessing(true)

     const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/edit-pdf-advanced"
     const formData = new FormData()
     formData.append('file', file)
     formData.append('annotations_json', JSON.stringify(annotations))

     try {
       const res = await fetch(API_URL, { 
           method: 'POST', body: formData,
           headers: { 'ngrok-skip-browser-warning': 'true' }
       })
       if (!res.ok) throw new Error("Failed to sign document")
       
       const blob = await res.blob()
       const url = URL.createObjectURL(blob)
       setDownloadUrl(url)
     } catch (err) {
       console.error(err)
       alert("Failed to process PDF file.")
     }
     setProcessing(false)
  }


  if (!file) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-gray-500/20 to-gray-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gray-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gray-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-gray-400/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
                    <PenTool className="w-10 h-10 text-gray-400 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Sign PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Add Signatures, Names, and Initials interactively and smoothly to your Health Documents.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-gray-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
                    <input type="file" accept=".pdf" onChange={handleFile} className="hidden" id="pdf-sign-upload" />
                    <label htmlFor="pdf-sign-upload" className="block relative border-2 border-dashed border-gray-400/30 rounded-2xl p-12 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-400/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
                        <div className="absolute inset-0 bg-gradient-to-b from-gray-400/5 to-gray-400/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
                        <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center justify-center mx-auto mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
                            <FileUp className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
                        <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Select or drop a document to start signing.</p>
                    </label>
                </div>
            </div>
        </motion.div>
      </motion.div>
            
    )
  }

  if (downloadUrl) {
     return (
        <div className="tool-page-container min-h-screen py-8">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 rounded-3xl bg-transparent text-center shadow-2xl mx-auto w-full max-w-5xl border border-gray-100 flex flex-col h-[85vh]">
                <div className="flex flex-col sm:flex-row items-center justify-between px-2 pb-6 border-b border-gray-100 gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 flex items-center justify-center bg-emerald-50 rounded-full flex items-center shrink-0">
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        </div>
                        <div className="text-left">
                          <h3 className="text-xl font-extrabold text-gray-200">PDF Successfully Signed!</h3>
                          <p className="text-gray-400 text-sm">Preview your complete document below.</p>
                        </div>
                    </div>
                    <div className="flex w-full sm:w-auto sm:justify-end gap-3 shrink-0">
                      <button onClick={() => { setFile(null); setDownloadUrl(null); }} className="px-6 py-2.5 rounded-xl text-gray-300 bg-white/5 hover:bg-white/10 font-bold transition-colors">Done</button>
                      <a href={downloadUrl} download={`QuickTools_${file.name}`} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-red-500/30 transition-all flex items-center justify-center gap-2">
                        <Download className="w-5 h-5"/> Download PDF
                      </a>
                    </div>
                </div>
                
                <div className="flex-1 w-full bg-white/5 mt-6 rounded-2xl overflow-hidden border border-white/10">
                    <iframe src={`${downloadUrl}#toolbar=0`} className="w-full h-full border-none" title="PDF Preview" />
                </div>
            </motion.div>
        </div>
     )
  }

  return (
    <div className="fixed inset-0 z-[100] flex bg-[#0f1016] font-sans sign-pdf-wrapper">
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
      
      {/* LEFT PANE - THUMBNAILS */}
      <div className="w-24 bg-[#14151a] border-r border-white/10 shadow-[2px_0_10px_rgba(0,0,0,0.3)] flex flex-col items-center py-4 gap-4 overflow-y-auto custom-scrollbar z-10 hidden sm:flex">
         {thumbnails.map((t, idx) => (
             <div key={idx} onClick={() => setCurrentPage(idx + 1)} className={`w-16 cursor-pointer rounded overflow-hidden p-1 transition-all ${currentPage === idx + 1 ? 'ring-2 ring-primary bg-primary/10 shadow-md' : 'border border-white/10 opacity-60 hover:opacity-100'}`}>
                 <img src={t} alt={`p${idx}`} className="w-full h-auto" />
                 <p className="text-[10px] text-center font-bold mt-1 text-gray-400">{idx + 1}</p>
             </div>
         ))}
      </div>

      {/* MID PANE - MAIN VIEWER */}
      <div className="flex-1 bg-[#0f1016] relative overflow-hidden flex flex-col">
         {/* Toolbar Viewer */}
         <div className="h-12 bg-[#14151a]/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4 z-10 shrink-0">
             <div className="flex items-center gap-3">
                 <button onClick={() => setFile(null)} className="p-1.5 text-gray-400 hover:bg-white/10 rounded-md transition-colors"><ArrowLeft className="w-5 h-5"/></button>
                 <span className="font-semibold text-gray-200 truncate w-32 md:w-64">{file.name}</span>
             </div>
             
             <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-1 space-x-1">
                 <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="px-3 hover:bg-white/10 rounded text-sm font-medium text-gray-400">Prev</button>
                 <span className="text-sm font-bold text-gray-200 px-2">{currentPage} / {numPages}</span>
                 <button onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))} className="px-3 hover:bg-white/10 rounded text-sm font-medium text-gray-400">Next</button>
             </div>
             <div>
                <button onClick={() => setScale(s => s + 0.2)} className="p-1.5 hover:bg-white/10 rounded text-gray-400"><ZoomIn className="w-5 h-5"/></button>
                <button onClick={() => setScale(s => s - 0.2)} className="p-1.5 hover:bg-white/10 rounded text-gray-400"><ZoomOut className="w-5 h-5"/></button>
             </div>
         </div>

         {/* Canvas Area */}
         <div ref={scrollContainerRef} className="flex-1 overflow-auto p-8 flex items-center justify-center custom-scrollbar bg-[#0a0b10]">
            <div ref={canvasWrapperRef} className="relative shadow-2xl ring-1 ring-white/10 rounded-sm" style={{ width: mainCanvasRef.current?.width || 0, height: mainCanvasRef.current?.height || 0 }}>
               {/* PDF Renderer */}
               <canvas ref={mainCanvasRef} className="block align-top" />
               
               {/* Annotations Layer */}
               <div className="absolute inset-0 z-20 pointer-events-none">
                  {annotations.filter(a => a.page === currentPage).map(ann => {
                      const isSelected = selectedAnnId === ann.id
                      return (
                         <div
                            key={ann.id}
                             className={`absolute pointer-events-auto border-2 ${isSelected ? 'border-red-500 shadow-xl z-30' : 'border-transparent hover:border-white/20'} transition-colors`}
                            style={{ left: `${ann.x}%`, top: `${ann.y}%`, transform: 'translate(0, -50%)', cursor: 'grab' }}
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedAnnId(ann.id)
                                setIsDraggingAnn(ann.id)
                                if (canvasWrapperRef.current) {
                                  const rect = canvasWrapperRef.current.getBoundingClientRect()
                                  const xPct = ((e.clientX - rect.left) / rect.width) * 100
                                  const yPct = ((e.clientY - rect.top) / rect.height) * 100
                                  setDragStart({ ...dragStart, aX: xPct - ann.x, aY: yPct - ann.y })
                                }
                            }}
                         >
                            {/* Toolbar Context Menu if Selected */}
                            {isSelected && (
                                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 rounded-lg flex items-center p-1 shadow-2xl gap-1">
                                    <button onClick={(e) => {e.stopPropagation(); scaleAnn(ann.id, 0.9)}} className="text-gray-300 p-1.5 hover:bg-gray-800 hover:text-white rounded" title="Decrease Size">
                                       <ZoomOut className="w-4 h-4" />
                                    </button>
                                    <button onClick={(e) => {e.stopPropagation(); scaleAnn(ann.id, 1.1)}} className="text-gray-300 p-1.5 hover:bg-gray-800 hover:text-white rounded" title="Increase Size">
                                       <ZoomIn className="w-4 h-4" />
                                    </button>
                                    <div className="w-px h-5 bg-gray-700 mx-1"></div>
                                    <button onClick={(e) => {e.stopPropagation(); removeAnn(ann.id)}} className="text-red-400 p-1.5 hover:bg-red-500/20 rounded" title="Delete">
                                       <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {/* Render Object */}
                            {ann.type === 'image' && <img src={ann.url} className="pointer-events-none" style={{ width: `${(ann.width || 250) * scale}px`, height: 'auto' }} />}
                            {ann.type === 'text' && <div className="pointer-events-none px-2 font-bold whitespace-nowrap" style={{ fontSize: `${ann.fontSize!*scale}px`, color: ann.color, fontFamily: ann.fontFamily, textShadow: '1px 1px 2px rgba(255,255,255,0.7)' }}>{ann.text}</div>}
                         </div>
                      )
                  })}
               </div>
            </div>
         </div>
      </div>

      {/* RIGHT PANE - SIDEBAR iLovePDF Style */}
      <div className="w-80 bg-[#14151a] border-l border-white/10 shadow-[-4px_0_20px_rgba(0,0,0,0.3)] flex flex-col z-10 shrink-0 h-full overflow-y-auto custom-scrollbar">
         <div className="p-6 border-b border-white/10 bg-[#14151a]">
             <h2 className="text-2xl font-extrabold text-gray-200 tracking-tight">Signing options</h2>
             <p className="text-xs text-gray-400 mt-1">Design & click fields to drop into the document.</p>
         </div>

         <div className="p-6 space-y-8 flex-1">
             
             {/* TYPE */}
             <div className="space-y-3">
                 <h3 className="text-xs uppercase font-bold text-gray-400 tracking-wider">Type</h3>
                 <div className="grid grid-cols-2 gap-3">
                     <button onClick={() => setShowSignatureModal(true)} className="flex flex-col items-center p-4 border-2 border-indigo-500 rounded-xl text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors shadow-sm">
                         <PenTool className="w-6 h-6 mb-2" />
                         <span className="text-xs font-bold leading-tight text-center">Simple<br/>Signature</span>
                     </button>
                     <button className="flex flex-col items-center p-4 border-2 border-white/10 rounded-xl text-gray-500 opacity-60 cursor-not-allowed bg-white/5">
                         <Crown className="w-6 h-6 mb-2" />
                         <span className="text-xs font-bold leading-tight text-center">Digital<br/>Signature</span>
                     </button>
                 </div>
             </div>

             {/* REQUIRED FIELDS */}
             <div className="space-y-3">
                 <h3 className="text-xs uppercase font-bold text-gray-400 tracking-wider">Required fields</h3>
                 
                 <div className="flex items-center gap-3 p-3.5 border border-indigo-500/30 bg-indigo-500/10 rounded-xl shadow-sm hover:border-indigo-400 transition-all cursor-pointer group" onClick={() => spawnAnnotation('image', activeSignatureUrl!)}>
                    <GripVertical className="text-gray-300 group-hover:text-indigo-400" />
                    <div className="flex-1 overflow-hidden">
                      <span className="text-[11px] font-bold text-blue-400 uppercase tracking-widest block mb-1">Signature</span>
                      {activeSignatureUrl ? (
                         <div className="h-10 flex items-center justify-center bg-transparent rounded-lg border border-indigo-500/30 overflow-hidden px-2 py-1 shadow-inner">
                           <img src={activeSignatureUrl} className="max-h-full max-w-full object-contain mx-auto" alt="signature" />
                         </div>
                      ) : (
                         <div className="h-10 flex items-center justify-center bg-transparent rounded-lg border border-dashed border-indigo-500/30 text-xs font-medium text-gray-400 hover:bg-white/5 w-full" onClick={(e) => { e.stopPropagation(); setShowSignatureModal(true) }}>Not Setup - Click</div>
                      )}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setShowSignatureModal(true) }} className="p-2 text-indigo-500 bg-indigo-500/20 hover:bg-indigo-500/30 rounded-lg transition-colors">
                      <Edit3 className="w-4 h-4" />
                    </button>
                 </div>
             </div>

             {/* OPTIONAL FIELDS */}
             <div className="space-y-3">
                 <h3 className="text-xs uppercase font-bold text-gray-400 tracking-wider">Optional fields</h3>
                 
                 <div className="space-y-2">
                     {/* Initials */}
                     <button onClick={() => spawnAnnotation('image', activeInitialsUrl!)} className="w-full flex items-center gap-3 p-3 border border-white/10 bg-transparent rounded-xl shadow-sm hover:border-gray-400 hover:shadow transition-all group">
                         <GripVertical className="text-gray-300 group-hover:text-gray-400 w-4 h-4" />
                         <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center text-[10px] font-bold text-gray-400 uppercase">AC</div>
                         <span className="text-xs font-bold text-gray-300 block flex-1 text-left">Initials</span>
                         {activeInitialsUrl ? <Check className="w-4 h-4 text-emerald-500" /> : <PlusCircle className="w-4 h-4 text-gray-400" />}
                     </button>
                     
                     {/* Name */}
                     <button onClick={() => spawnAnnotation('text', undefined, 'Dr. Smith Anderson', 18)} className="w-full flex items-center gap-3 p-3 border border-white/10 bg-transparent rounded-xl shadow-sm hover:border-gray-400 hover:shadow transition-all group">
                         <GripVertical className="text-gray-300 group-hover:text-gray-400 w-4 h-4" />
                         <div className="w-6 h-6 rounded bg-indigo-500/20 text-indigo-400 flex items-center justify-center"><Type className="w-3.5 h-3.5" /></div>
                         <span className="text-xs font-bold text-gray-300 block flex-1 text-left">Custom Name</span>
                         <PlusCircle className="w-4 h-4 text-gray-400" />
                     </button>

                     {/* Date */}
                     <button onClick={() => spawnAnnotation('text', undefined, new Date().toLocaleDateString('id-ID'), 18)} className="w-full flex items-center gap-3 p-3 border border-white/10 bg-transparent rounded-xl shadow-sm hover:border-gray-400 hover:shadow transition-all group">
                         <GripVertical className="text-gray-300 group-hover:text-gray-400 w-4 h-4" />
                         <div className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">12</div>
                         <span className="text-xs font-bold text-gray-300 block flex-1 text-left">Date (Today)</span>
                         <PlusCircle className="w-4 h-4 text-gray-400" />
                     </button>

                     {/* Text */}
                     <button onClick={() => spawnAnnotation('text', undefined, 'Custom Notes', 16)} className="w-full flex items-center gap-3 p-3 border border-white/10 bg-transparent rounded-xl shadow-sm hover:border-gray-400 hover:shadow transition-all group">
                         <GripVertical className="text-gray-300 group-hover:text-gray-400 w-4 h-4" />
                         <div className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px]"><Type className="w-3.5 h-3.5" /></div>
                         <span className="text-xs font-bold text-gray-300 block flex-1 text-left">Text String</span>
                         <PlusCircle className="w-4 h-4 text-gray-400" />
                     </button>
                 </div>
             </div>
             
         </div>
         
         {/* EXPORT ACTION */}
         <div className="p-6 border-t border-white/10 bg-[#14151a]">
             <button onClick={exportSignedPDF} disabled={processing || annotations.length === 0} className="w-full bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 text-white py-4 px-4 rounded-xl font-bold text-lg shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2">
                 {processing ? <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign PDF'}
             </button>
         </div>
      </div>

      {/* --- MODAL iLovePDF STYLE (Signature Setup) --- */}
      <AnimatePresence>
         {showSignatureModal && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                 <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-[#14151a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh]">
                    
                    <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#1c1d24]">
                        <h2 className="text-2xl font-bold text-gray-200">Customize Your Signature</h2>
                        <button onClick={() => setShowSignatureModal(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><X className="w-6 h-6 text-gray-400"/></button>
                    </div>

                    <div className="flex border-b border-white/10 bg-[#14151a]">
                        <button onClick={() => setActiveTab('type')} className={`flex-1 flex items-center gap-2 py-4 px-4 font-bold text-sm transition-colors border-b-[3px] ${activeTab === 'type' ? 'border-indigo-500 text-indigo-400 bg-[#282a36]' : 'border-transparent text-gray-400 hover:bg-white/5'}`}>
                           <Type className="w-5 h-5" /> Type Keyboard
                        </button>
                        <button onClick={() => { setActiveTab('draw'); setTimeout(clearCanvas, 50) }} className={`flex-1 flex items-center gap-2 py-4 px-4 font-bold text-sm transition-colors border-b-[3px] ${activeTab === 'draw' ? 'border-indigo-500 text-indigo-400 bg-[#282a36]' : 'border-transparent text-gray-400 hover:bg-white/5'}`}>
                           <Edit3 className="w-5 h-5" /> Draw by Mouse
                        </button>
                        <button onClick={() => setActiveTab('upload')} className={`flex-1 flex items-center gap-2 py-4 px-4 font-bold text-sm transition-colors border-b-[3px] ${activeTab === 'upload' ? 'border-indigo-500 text-indigo-400 bg-[#282a36]' : 'border-transparent text-gray-400 hover:bg-white/5'}`}>
                           <ImageIcon className="w-5 h-5" /> Image Stamp
                        </button>
                    </div>

                    <div className="p-8 overflow-y-auto bg-[#14151a] flex-1">
                        {/* TYPE TAB */}
                        {activeTab === 'type' && (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-300">Full name:</label>
                                        <input type="text" value={signName} onChange={e => setSignName(e.target.value)} placeholder="" className="w-full bg-transparent border border-white/20 rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium text-lg shadow-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-300">Initials:</label>
                                        <input type="text" value={signInitial} onChange={e => setSignInitial(e.target.value)} placeholder="" className="w-full bg-transparent border border-white/20 rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium text-lg shadow-sm" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {fonts.map(font => (
                                        <div key={font} onClick={() => setSelectedFont(font)} className={`p-6 flex flex-col items-center gap-2 cursor-pointer bg-gray-100 rounded-2xl border-2 transition-all shadow-sm ${selectedFont === font ? 'border-indigo-500 ring-4 ring-indigo-500/20' : 'border-transparent hover:border-gray-300 hover:shadow-md'}`}>
                                            <div className="w-full text-center py-4" style={{ fontFamily: `"${font}", cursive`, fontSize: '42px', color: signColor, lineHeight: '1' }}>
                                                {signName || 'Signature'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* DRAW TAB */}
                        {activeTab === 'draw' && (
                            <div className="space-y-4 animate-in fade-in">
                                <div className="relative border-2 border-white/20 rounded-2xl bg-transparent overflow-hidden shadow-inner">
                                     <div className="absolute top-1/2 left-10 right-10 h-px bg-white/10 pointer-events-none" />
                                     <p className="absolute bottom-4 left-6 text-sm text-gray-400 pointer-events-none font-medium">Please sign smoothly on the pad</p>
                                     <canvas 
                                        ref={drawCanvasRef}
                                        width={1000} 
                                        height={400}
                                        className="w-full h-[300px] cursor-crosshair touch-none"
                                        onPointerDown={startDrawing}
                                        onPointerMove={draw}
                                        onPointerUp={stopDrawing}
                                        onPointerOut={stopDrawing}
                                     />
                                </div>
                                <div className="flex justify-end">
                                    <button onClick={clearCanvas} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/20 transition-colors">
                                        <Eraser className="w-4 h-4" /> Clear Pad
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* UPLOAD STAMP TAB */}
                        {activeTab === 'upload' && (
                            <div className="animate-in fade-in min-h-[300px] flex items-center justify-center">
                                <input ref={sigInputRef} type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                                {!stampFile ? (
                                    <div onClick={() => sigInputRef.current?.click()} className="group border-2 border-dashed border-emerald-500/40 rounded-3xl w-full p-16 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-500/10 transition-all bg-[#1c1d24]">
                                        <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-emerald-500/30 transition-all">
                                            <FileUp className="w-10 h-10 text-emerald-600" />
                                        </div>
                                        <h3 className="text-xl font-extrabold text-gray-200 mb-2">Upload Stamp / Logo Image</h3>
                                        <p className="text-gray-400">Pick any image (PNG transparent recommended)</p>
                                    </div>
                                ) : (
                                    <div className="w-full border-2 border-white/10 rounded-2xl overflow-hidden shadow-sm bg-[#1c1d24]">
                                        <div className="bg-white/5 p-8 flex border-b min-h-[250px] relative pattern-dots">
                                            <img src={stampPreview!} className="object-contain max-h-56 drop-shadow-lg z-10" alt="Stamp" />
                                        </div>
                                        <div className="p-5 flex items-center justify-between bg-[#1c1d24]">
                                            <div>
                                                <p className="font-bold text-gray-200">{stampFile.name}</p>
                                                <p className="text-sm text-emerald-600 font-bold mt-1">Image Loaded & Ready!</p>
                                            </div>
                                            <button onClick={() => { setStampFile(null); setStampPreview(null) }} className="p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors cursor-pointer">
                                                <Trash2 className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="p-6 bg-[#1c1d24] border-t border-white/10 flex items-center justify-between">
                        {activeTab !== 'upload' ? (
                            <div className="flex items-center gap-4">
                                <span className="font-bold text-gray-300">Ink Color:</span>
                                <div className="flex gap-3">
                                    {colors.map(c => (
                                        <button key={c} onClick={() => setSignColor(c)} className={`w-8 h-8 rounded-full shadow-sm ring-offset-[#1c1d24] ring-offset-2 transition-all hover:scale-110 ${signColor === c ? 'ring-2 ring-indigo-500 scale-110' : 'ring-2 ring-white/10'}`} style={{ backgroundColor: c }} />
                                    ))}
                                </div>
                            </div>
                        ) : ( <div/> )}
                        <div className="flex items-center gap-4">
                            <button onClick={saveSignatureSetup} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all text-lg flex justify-center items-center gap-2">
                               <CheckCircle2 className="w-5 h-5"/> Apply
                            </button>
                        </div>
                    </div>

                 </motion.div>
             </motion.div>
         )}
      </AnimatePresence>

    </div>
  )
}
