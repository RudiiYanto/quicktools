import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitCompare, X, Search, CheckCircle2, Download, FileText, ArrowLeftRight, Upload, RefreshCw } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.mjs`

export default function ComparePdf() {
  const [file1, setFile1] = useState<{ file: File; url: string } | null>(null)
  const [file2, setFile2] = useState<{ file: File; url: string } | null>(null)
  const inputRef1 = useRef<HTMLInputElement>(null)
  const inputRef2 = useRef<HTMLInputElement>(null)
  
  const [processing, setProcessing] = useState(false)
  const [diffResultUrl, setDiffResultUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')

  // Rendered pages as images for smooth scrolling
  const [diffPages, setDiffPages] = useState<string[]>([])
  const [renderingPages, setRenderingPages] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Render PDF pages to images when diff result is available
  const renderPdfToImages = useCallback(async (pdfUrl: string) => {
    setRenderingPages(true)
    setDiffPages([])
    
    try {
      const loadingTask = pdfjsLib.getDocument(pdfUrl)
      const pdf = await loadingTask.promise
      const pages: string[] = []
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 2 })
        
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d')!
        
        await page.render({ canvasContext: ctx, viewport, canvas } as any).promise
        pages.push(canvas.toDataURL('image/jpeg', 0.92))
        
        // Update progressively
        setDiffPages([...pages])
      }
      
      pdf.destroy()
    } catch (e) {
      console.error('Failed to render PDF pages:', e)
    }
    setRenderingPages(false)
  }, [])

  useEffect(() => {
    if (diffResultUrl) {
      renderPdfToImages(diffResultUrl)
    } else {
      setDiffPages([])
    }
  }, [diffResultUrl, renderPdfToImages])

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/compare-pdf"

  const handleFile1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
        if(file1) URL.revokeObjectURL(file1.url)
        setFile1({ file: f, url: URL.createObjectURL(f) })
        setDiffResultUrl(null)
    }
  }

  const handleFile2 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
        if(file2) URL.revokeObjectURL(file2.url)
        setFile2({ file: f, url: URL.createObjectURL(f) })
        setDiffResultUrl(null)
    }
  }

  const removeFile1 = () => {
    if(file1) URL.revokeObjectURL(file1.url)
    setFile1(null)
    setDiffResultUrl(null)
  }

  const removeFile2 = () => {
    if(file2) URL.revokeObjectURL(file2.url)
    setFile2(null)
    setDiffResultUrl(null)
  }

  const runVisualDiff = async () => {
      if(!file1 || !file2) return
      setProcessing(true)
      setErrorMsg(null)
      
      try {
          setProgress('Reading both documents into engine memory...')
          const formData = new FormData()
          formData.append('file1', file1.file)
          formData.append('file2', file2.file)

          setProgress('Analyzing visuals pixel by pixel... finding differences...')
          
          const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'ngrok-skip-browser-warning': 'true' },
            body: formData,
          })

          if (!response.ok) {
            throw new Error(`Server Error: ${response.status} ${response.statusText}`)
          }

          const blob = await response.blob()
          if (blob.type === "application/json") {
            const textResult = await blob.text()
            const json = JSON.parse(textResult)
            throw new Error(json.error || "Failed to Compare (Diff Engine Crash).")
          }
          
          setProgress('Differences successfully highlighted!')
          const url = URL.createObjectURL(blob)
          setDiffResultUrl(url)
          
      } catch (e: any) {
          setErrorMsg(e.message || "Visual Compare engine failed!")
      }
      setProcessing(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-red-500/20 to-rose-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(225,29,72,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-rose-600/20 rounded-3xl animate-pulse"></div>
                    <GitCompare className="w-10 h-10 text-rose-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Visual Compare</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Upload Old PDF vs New Revised PDF. The engine will detect differences visually and highlight them with a Red Block!</p>
            </div>

      {/* Upload Controls */}
      <div className="relative group max-w-2xl w-full mx-auto mb-12">
        <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-rose-600 rounded-3xl blur-md opacity-30 group-hover:opacity-60 animate-pulse transition duration-1000 group-hover:duration-200"></div>
        
        <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
          <div className="flex flex-col gap-6 w-full">
             {/* Left Upload (Original) */}
             <div className="flex-1 min-w-0">
               {file1 ? (
                 <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 h-full relative overflow-hidden group/uploaded1">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full pointer-events-none" />
                   <div className="w-14 h-14 rounded-2xl bg-[#0a0b10] flex items-center justify-center shrink-0 shadow-lg border border-white/5 relative z-10 mx-auto sm:mx-0">
                     <FileText className="w-6 h-6 text-blue-500" />
                   </div>
                   <div className="flex-1 min-w-0 flex flex-col justify-center">
                     <h3 className="font-bold text-white text-base mb-1">Original Document</h3>
                     <p className="text-sm text-blue-300/80 truncate max-w-[200px] sm:max-w-[300px] mx-auto sm:mx-0">{file1.file.name}</p>
                   </div>
                   <button onClick={removeFile1} className="mt-2 sm:mt-0 p-2.5 bg-[#0b0c10] border border-white/10 hover:border-rose-500/30 text-rose-400 rounded-xl shrink-0 transition-all shadow-inner">
                     <X className='w-5 h-5' />
                   </button>
                 </div>
               ) : (
                 <label className="relative border-2 border-dashed border-rose-500/30 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[160px] transition-all duration-300 hover:border-rose-500 hover:bg-rose-500/[0.02] group/dropzone1 cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent opacity-0 group-hover/dropzone1:opacity-100 rounded-3xl transition-opacity duration-300 pointer-events-none"></div>
                    <div className="w-16 h-16 bg-[#0a0b10] border border-white/5 rounded-2xl flex items-center justify-center mb-4 shadow-xl relative z-10 mx-auto group-hover/dropzone1:scale-110 transition-transform duration-300 ease-out group-hover/dropzone1:shadow-rose-500/20">
                      <FileText className="w-6 h-6 text-rose-500" />
                    </div>
                    <span className="text-white font-bold text-lg tracking-tight z-10 relative mb-1">Old Version (Original)</span>
                    <span className="text-gray-500 text-sm z-10 relative">Click to upload the base PDF</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFile1} />
                 </label>
               )}
             </div>

             {/* Divider */}
             <div className="flex items-center justify-center w-full relative h-[1px] bg-white/10 my-2">
                 <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1c1d24] border border-white/10 flex items-center justify-center shadow-lg">
                     <ArrowLeftRight className="w-4 h-4 text-gray-500 rotate-90" />
                 </div>
             </div>

             {/* Right Upload (Revised) */}
             <div className="flex-1 min-w-0">
               {file2 ? (
                 <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 h-full relative overflow-hidden group/uploaded1">
                   <div className="absolute top-0 left-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />
                   <div className="w-14 h-14 rounded-2xl bg-[#0a0b10] flex items-center justify-center shrink-0 shadow-lg border border-white/5 relative z-10 mx-auto sm:mx-0">
                     <FileText className="w-6 h-6 text-purple-500" />
                   </div>
                   <div className="flex-1 min-w-0 flex flex-col justify-center">
                     <h3 className="font-bold text-white text-base mb-1">Revised Document</h3>
                     <p className="text-sm text-purple-300/80 truncate max-w-[200px] sm:max-w-[300px] mx-auto sm:mx-0">{file2.file.name}</p>
                   </div>
                   <button onClick={removeFile2} className="mt-2 sm:mt-0 p-2.5 bg-[#0b0c10] border border-white/10 hover:border-rose-500/30 text-rose-400 rounded-xl shrink-0 transition-all shadow-inner">
                     <X className='w-5 h-5' />
                   </button>
                 </div>
               ) : (
                 <label className="relative border-2 border-dashed border-rose-500/30 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[160px] transition-all duration-300 hover:border-rose-500 hover:bg-rose-500/[0.02] group/dropzone2 cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent opacity-0 group-hover/dropzone2:opacity-100 rounded-3xl transition-opacity duration-300 pointer-events-none"></div>
                    <div className="w-16 h-16 bg-[#0a0b10] border border-white/5 rounded-2xl flex items-center justify-center mb-4 shadow-xl relative z-10 mx-auto group-hover/dropzone2:scale-110 transition-transform duration-300 ease-out group-hover/dropzone2:shadow-rose-500/20">
                      <FileText className="w-6 h-6 text-rose-500" />
                    </div>
                    <span className="text-white font-bold text-lg tracking-tight z-10 relative mb-1">New Version (Revised)</span>
                    <span className="text-gray-500 text-sm z-10 relative">Click to upload the modified PDF</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFile2} />
                 </label>
               )}
             </div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-semibold">
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compare Button */}
          {file1 && file2 && !diffResultUrl && (
             <div className="mt-8 pt-8 w-full max-w-md mx-auto">
                 <button onClick={runVisualDiff} disabled={processing} className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white w-full flex items-center justify-center gap-2 py-3.5 font-bold rounded-xl shadow-[0_0_20px_rgba(225,29,72,0.2)] disabled:opacity-50 transition-all border border-white/10 relative overflow-hidden group">
                    {processing ? (
                      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
                    ) : (
                      <>
                        <div className="absolute inset-y-0 -inset-x-2 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-[150%] stow-x-[30deg] group-hover:translate-x-[150%] transition-transform duration-1000" />
                        <Search className="w-5 h-5" /> Compare Documents
                      </>
                    )}
                 </button>
             </div>
          )}
        </div>
      </div>
      </motion.div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {diffResultUrl ? (
          /* ======= DIFF RESULT VIEW ======= */
          <motion.div 
            key="result"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0a0f1e] flex flex-col"
          >
            {/* Result Header */}
            <div className="px-5 py-3 bg-gradient-to-r from-red-950/80 to-rose-950/60 border-b border-red-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <CheckCircle2 className="text-red-400 w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Differences Found</h2>
                  <p className="text-xs text-red-300/60">Red highlighted areas indicate changes between documents</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setDiffResultUrl(null); setDiffPages([]); }} className="px-4 py-2 hover:bg-white/5 text-gray-400 hover:text-white text-sm font-medium rounded-lg transition-colors">
                  Close
                </button>
                <a href={diffResultUrl} download="QuickTools_Highlighted_Diff.pdf" className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-sm rounded-lg shadow-lg flex items-center gap-2 transition-colors">
                  <Download className="w-4 h-4" /> Download Result
                </a>
              </div>
            </div>
            
            {/* Smooth Image-based Viewer */}
            <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto bg-[#2a2a2a]" style={{ WebkitOverflowScrolling: 'touch' as any }}>
              <div className="flex flex-col items-center gap-4 py-6 px-4">
                {diffPages.length > 0 ? (
                  diffPages.map((src, idx) => (
                    <img 
                      key={idx} 
                      src={src} 
                      alt={`Page ${idx + 1}`}
                      className="max-w-full shadow-2xl rounded-sm"
                      style={{ contain: 'content' }}
                      draggable={false}
                    />
                  ))
                ) : renderingPages ? (
                  <div className="flex flex-col items-center justify-center h-full py-20 gap-4">
                    <div className="w-10 h-10 border-3 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                    <p className="text-sm text-gray-400">Rendering pages for smooth viewing...</p>
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ======= SIDE-BY-SIDE PREVIEW (FULLSCREEN) ======= */
          (file1 || file2) && (
            <motion.div 
              key="preview"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#0d1117] flex flex-col"
            >
              {/* Top Bar */}
              <div className="px-5 py-2.5 bg-[#161b22] border-b border-white/[0.06] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <GitCompare className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-bold text-white">Visual Compare</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-medium truncate max-w-[180px]">{file1?.file.name || 'No file'}</span>
                    <ArrowLeftRight className="w-3 h-3 text-gray-600" />
                    <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-medium truncate max-w-[180px]">{file2?.file.name || 'No file'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {file1 && file2 && (
                    <button 
                      onClick={runVisualDiff} 
                      disabled={processing} 
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                    >
                      {processing ? (
                        <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {progress}</>
                      ) : (
                        <><Search className="w-3.5 h-3.5" /> Scan Differences</>
                      )}
                    </button>
                  )}
                  <button 
                    onClick={() => { removeFile1(); removeFile2(); }} 
                    className="px-3 py-1.5 hover:bg-white/5 text-gray-400 hover:text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* Panels - fill remaining space */}
              <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
                {/* Left Panel */}
                <div className="flex-1 flex flex-col border-r border-white/[0.04] min-h-0">
                  <div className="px-3 py-2 bg-blue-950/30 border-b border-blue-500/10 flex items-center gap-2 shrink-0">
                    <div className="w-5 h-5 rounded bg-blue-500/20 flex items-center justify-center">
                      <FileText className="w-3 h-3 text-blue-400" />
                    </div>
                    <span className="text-xs font-bold text-white">Original</span>
                    <input ref={inputRef1} type="file" accept=".pdf" className="hidden" onChange={handleFile1} />
                    {file1 && (
                      <button onClick={() => inputRef1.current?.click()} className="ml-auto px-3 py-1 rounded-md text-[10px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/20 hover:bg-blue-500/30 transition-colors flex items-center gap-1.5 cursor-pointer">
                        <RefreshCw className="w-3 h-3" /> Change
                      </button>
                    )}
                  </div>
                  <div className="flex-1 min-h-0">
                    {file1 ? (
                      <iframe src={`${file1.url}#toolbar=0&navpanes=0&view=FitH`} className="w-full h-full bg-white" title="Original PDF" style={{ border: 'none' }} />
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center gap-4 bg-[#1a1f2e] cursor-pointer hover:bg-[#1e2535] transition-colors relative group/dropzone overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover/dropzone:opacity-100 transition-opacity duration-300"></div>
                        <div className="w-16 h-16 rounded-2xl bg-[#1c1d24] border border-white/5 flex items-center justify-center shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 relative z-10">
                          <Upload className="w-7 h-7 text-blue-500/60 group-hover/dropzone:text-blue-500 transition-colors" />
                        </div>
                        <div className="text-center relative z-10">
                          <p className="text-sm text-blue-400 font-bold tracking-wide mb-1">Upload Original PDF</p>
                          <p className="text-xs text-gray-500">Drag & drop or click here</p>
                        </div>
                        <input type="file" accept=".pdf" className="hidden" onChange={handleFile1} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Right Panel */}
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="px-3 py-2 bg-purple-950/30 border-b border-purple-500/10 flex items-center gap-2 shrink-0">
                    <div className="w-5 h-5 rounded bg-purple-500/20 flex items-center justify-center">
                      <FileText className="w-3 h-3 text-purple-400" />
                    </div>
                    <span className="text-xs font-bold text-white">Revised</span>
                    <input ref={inputRef2} type="file" accept=".pdf" className="hidden" onChange={handleFile2} />
                    {file2 && (
                      <button onClick={() => inputRef2.current?.click()} className="ml-auto px-3 py-1 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/20 hover:bg-purple-500/30 transition-colors flex items-center gap-1.5 cursor-pointer">
                        <RefreshCw className="w-3 h-3" /> Change
                      </button>
                    )}
                  </div>
                  <div className="flex-1 min-h-0">
                    {file2 ? (
                      <iframe src={`${file2.url}#toolbar=0&navpanes=0&view=FitH`} className="w-full h-full bg-white" title="Revised PDF" style={{ border: 'none' }} />
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center gap-4 bg-[#1a1f2e] cursor-pointer hover:bg-[#1e2535] transition-colors relative group/dropzone overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover/dropzone:opacity-100 transition-opacity duration-300"></div>
                        <div className="w-16 h-16 rounded-2xl bg-[#1c1d24] border border-white/5 flex items-center justify-center shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 relative z-10">
                          <Upload className="w-7 h-7 text-purple-500/60 group-hover/dropzone:text-purple-500 transition-colors" />
                        </div>
                        <div className="text-center relative z-10">
                          <p className="text-sm text-purple-400 font-bold tracking-wide mb-1">Upload Revised PDF</p>
                          <p className="text-xs text-gray-500">Drag & drop or click here</p>
                        </div>
                        <input type="file" accept=".pdf" className="hidden" onChange={handleFile2} />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </motion.div>
  )
}
