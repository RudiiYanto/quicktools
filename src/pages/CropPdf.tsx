import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Crop, FileUp, CheckCircle2, AlertCircle, Download, RotateCcw, Scissors } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.mjs`

export default function CropPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [margins, setMargins] = useState({ top: 10, bottom: 10, left: 10, right: 10 })
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/crop-pdf"

  // Render first page of PDF as preview
  const renderPreview = useCallback(async (pdfFile: File) => {
    try {
      const url = URL.createObjectURL(pdfFile)
      const loadingTask = pdfjsLib.getDocument(url)
      const pdf = await loadingTask.promise
      const page = await pdf.getPage(1)
      const viewport = page.getViewport({ scale: 1.5 })
      
      const canvas = document.createElement('canvas')
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')!
      
      await page.render({ canvasContext: ctx, viewport, canvas } as any).promise
      setPreviewImg(canvas.toDataURL('image/jpeg', 0.9))
      
      pdf.destroy()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('Preview render failed:', e)
    }
  }, [])

  useEffect(() => {
    if (file) renderPreview(file)
  }, [file, renderPreview])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
      setPreviewImg(null)
    }
  }

  const setMargin = (side: keyof typeof margins, value: number) => {
    setMargins(prev => ({ ...prev, [side]: Math.max(0, Math.min(45, value)) }))
  }

  const convert = async () => {
    if (!file) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Analyzing page dimensions...')
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('top', margins.top.toString())
      formData.append('bottom', margins.bottom.toString())
      formData.append('left', margins.left.toString())
      formData.append('right', margins.right.toString())

      setProgress('Trimming margins from all pages...')
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'ngrok-skip-browser-warning': 'true' },
        body: formData,
      })

      if (!response.ok) throw new Error(`Server Error: ${response.status} ${response.statusText}`)

      const blob = await response.blob()
      if (blob.type === "application/json") {
        const json = JSON.parse(await blob.text())
        throw new Error(json.error || "Failed to crop.")
      }

      setDownloadUrl(URL.createObjectURL(blob))
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred')
    }
    setProcessing(false)
  }

  const reset = () => {
    setFile(null)
    setMargins({ top: 10, bottom: 10, left: 10, right: 10 })
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
    setPreviewImg(null)
  }

  const sides = [
    { key: 'top' as const, label: 'Top', color: 'from-rose-500 to-pink-500', bg: 'bg-rose-500' },
    { key: 'bottom' as const, label: 'Bottom', color: 'from-amber-500 to-orange-500', bg: 'bg-amber-500' },
    { key: 'left' as const, label: 'Left', color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-500' },
    { key: 'right' as const, label: 'Right', color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-rose-500/20 to-rose-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/20 to-pink-500/20 rounded-3xl animate-pulse"></div>
                    <Crop className="w-10 h-10 text-rose-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Crop PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Remove blank margins and white space around the document. Perfect for e-books and journals with excess whitespace.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-rose-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
<input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-fuchsia-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-fuchsia-500 hover:bg-fuchsia-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-fuchsia-500/5 to-fuchsia-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <CheckCircle2 className="w-8 h-8 text-fuchsia-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Best for e-books, journals, and scanned documents with too much white space around the content.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <>
                {/* File Info */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-fuchsia-500/10 flex items-center shrink-0">
                      <Scissors className="w-5 h-5 text-fuchsia-400" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-white truncate">{file.name}</p>
                      <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button onClick={() => { setFile(null); setPreviewImg(null); }} className="text-xs text-gray-400 hover:text-rose-400 font-medium px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors">Change</button>
                </div>

                {/* Main Crop Interface */}
                <div className="flex flex-col lg:flex-row gap-6">
                  
                  {/* Left: Visual Preview */}
                  <div className="flex-1 flex flex-col items-center">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <Crop className="w-4 h-4 text-fuchsia-400" /> Live Preview
                    </h3>
                    <div className="relative bg-[#1a1a2e] rounded-2xl p-6 w-full max-w-sm mx-auto border border-white/5">
                      {/* Page Container */}
                      <div className="relative w-full aspect-[1/1.414] bg-white rounded-md shadow-2xl overflow-hidden mx-auto">
                        {/* PDF Preview Image */}
                        {previewImg && (
                          <img src={previewImg} alt="PDF Preview" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                        )}
                        
                        {/* Crop Overlay - Top */}
                        <div 
                          className="absolute top-0 left-0 right-0 bg-red-500/25 backdrop-blur-[1px] border-b-2 border-dashed border-red-400/60 transition-all duration-300"
                          style={{ height: `${margins.top}%` }}
                        >
                          {margins.top > 5 && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-red-200 bg-red-500/60 px-1.5 py-0.5 rounded">{margins.top}%</span>}
                        </div>
                        
                        {/* Crop Overlay - Bottom */}
                        <div 
                          className="absolute bottom-0 left-0 right-0 bg-amber-500/25 backdrop-blur-[1px] border-t-2 border-dashed border-amber-400/60 transition-all duration-300"
                          style={{ height: `${margins.bottom}%` }}
                        >
                          {margins.bottom > 5 && <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-amber-200 bg-amber-500/60 px-1.5 py-0.5 rounded">{margins.bottom}%</span>}
                        </div>
                        
                        {/* Crop Overlay - Left */}
                        <div 
                          className="absolute top-0 bottom-0 left-0 bg-blue-500/25 backdrop-blur-[1px] border-r-2 border-dashed border-blue-400/60 transition-all duration-300"
                          style={{ width: `${margins.left}%` }}
                        >
                          {margins.left > 8 && <span className="absolute top-1/2 -translate-y-1/2 right-1 text-[9px] font-bold text-blue-200 bg-blue-500/60 px-1 py-0.5 rounded" style={{ writingMode: 'vertical-lr' }}>{margins.left}%</span>}
                        </div>
                        
                        {/* Crop Overlay - Right */}
                        <div 
                          className="absolute top-0 bottom-0 right-0 bg-emerald-500/25 backdrop-blur-[1px] border-l-2 border-dashed border-emerald-400/60 transition-all duration-300"
                          style={{ width: `${margins.right}%` }}
                        >
                          {margins.right > 8 && <span className="absolute top-1/2 -translate-y-1/2 left-1 text-[9px] font-bold text-emerald-200 bg-emerald-500/60 px-1 py-0.5 rounded" style={{ writingMode: 'vertical-lr' }}>{margins.right}%</span>}
                        </div>

                        {/* Keep Area Indicator */}
                        <div 
                          className="absolute border-2 border-white/40 pointer-events-none transition-all duration-300 rounded-sm"
                          style={{ top: `${margins.top}%`, bottom: `${margins.bottom}%`, left: `${margins.left}%`, right: `${margins.right}%` }}
                        />
                      </div>
                      
                      {/* Legend */}
                      <div className="flex items-center gap-3 mt-4">
                        <div className="flex items-center gap-1">
                          <div className="w-2.5 h-2.5 rounded-sm bg-red-500/50" />
                          <span className="text-[9px] text-gray-500">Remove</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2.5 h-2.5 rounded-sm border border-white/40" />
                          <span className="text-[9px] text-gray-500">Keep</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Sliders */}
                  <div className="flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <Scissors className="w-4 h-4 text-fuchsia-400" /> Crop Amount
                    </h3>
                    
                    <div className="space-y-5">
                      {sides.map(({ key, label, bg }) => (
                        <div key={key} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className={`w-2.5 h-2.5 rounded-full ${bg}`} />
                              <span className="text-sm font-semibold text-white">{label}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input 
                                type="text" 
                                inputMode="numeric"
                                value={margins[key].toString()} 
                                onChange={(e) => {
                                  const raw = e.target.value.replace(/[^0-9]/g, '')
                                  setMargin(key, raw === '' ? 0 : parseInt(raw, 10))
                                }}
                                className="w-14 bg-black/40 border border-white/15 rounded-lg text-center py-1 text-sm text-white font-bold focus:border-fuchsia-400 outline-none transition-colors"
                              />
                              <span className="text-xs text-gray-500 font-medium">%</span>
                            </div>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={45}
                            value={margins[key]}
                            onChange={(e) => setMargin(key, parseInt(e.target.value))}
                            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                            style={{
                              background: `linear-gradient(to right, var(--tw-gradient-stops)) 0% 0% / ${(margins[key] / 45) * 100}% 100% no-repeat, rgba(255,255,255,0.06)`,
                              ['--tw-gradient-from' as any]: key === 'top' ? '#f43f5e' : key === 'bottom' ? '#f59e0b' : key === 'left' ? '#3b82f6' : '#10b981',
                              ['--tw-gradient-to' as any]: key === 'top' ? '#ec4899' : key === 'bottom' ? '#f97316' : key === 'left' ? '#6366f1' : '#14b8a6',
                            }}
                          />
                          <div className="flex justify-between mt-1">
                            <span className="text-[10px] text-gray-600">0%</span>
                            <span className="text-[10px] text-gray-600">45%</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Quick Presets */}
                    <div className="mt-5">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Quick Presets</p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Light (5%)', v: 5 },
                          { label: 'Medium (10%)', v: 10 },
                          { label: 'Heavy (20%)', v: 20 },
                          { label: 'Extreme (30%)', v: 30 },
                        ].map(p => (
                          <button 
                            key={p.label}
                            onClick={() => setMargins({ top: p.v, bottom: p.v, left: p.v, right: p.v })}
                            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-gray-300 hover:bg-fuchsia-500/10 hover:border-fuchsia-500/30 hover:text-fuchsia-300 transition-all"
                          >
                            {p.label}
                          </button>
                        ))}
                        <button 
                          onClick={() => setMargins({ top: 0, bottom: 0, left: 0, right: 0 })}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-gray-400 hover:bg-white/10 transition-all flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Error */}
            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="font-semibold text-sm">{errorMsg}</p>
              </div>
            )}

            {/* Crop Button */}
            {!processing && !downloadUrl && (
              <div className="flex justify-center pt-2">
                <button onClick={convert} className="bg-gradient-to-r w-full max-w-md mx-auto from-fuchsia-500 to-pink-600 hover:from-fuchsia-400 hover:to-pink-500 text-white px-8 py-3.5 rounded-xl font-bold border border-white/10 shadow-[0_0_30px_rgba(192,38,211,0.2)] hover:shadow-[0_0_40px_rgba(192,38,211,0.4)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                  <Scissors className="w-5 h-5" /> Crop All Pages
                </button>
              </div>
            )}

            {/* Processing */}
            {processing && (
              <div className="py-12 text-center space-y-4">
                <div className="relative w-14 h-14 mx-auto">
                  <div className="absolute inset-0 border-4 border-fuchsia-500/10 rounded-full" />
                  <div className="absolute inset-0 border-4 border-transparent border-t-fuchsia-500 rounded-full animate-spin" />
                </div>
                <p className="text-fuchsia-400 font-medium tracking-wide">{progress}</p>
              </div>
            )}

            {/* Success */}
            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-gradient-to-b from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20 text-center space-y-5">
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500/20 to-teal-500/10 rounded-full flex items-center justify-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </motion.div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Successfully Cropped!</h3>
                  <p className="text-gray-400 text-sm max-w-sm mx-auto">All margins have been trimmed. Your content is now front and center.</p>
                </div>
                <div className="flex justify-center gap-3 pt-2">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-all">Convert Again</button>
                  <a href={downloadUrl} download={`Cropped_${file.name}`} className="bg-gradient-to-r from-fuchsia-500 to-pink-600 border border-white/10 hover:opacity-90 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                    <Download className="w-5 h-5" /> Download Cropped PDF
                  </a>
                </div>
              </motion.div>
            )}
          </div>
        )}
        </div>
    </div>
  </motion.div>
</motion.div>
  )
}
