import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ScanText, FileUp, CheckCircle2, AlertCircle } from 'lucide-react'

export default function OcrPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/ocr-pdf"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
    }
  }

  const convert = async () => {
    if (!file) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Initializing OCR engine. This may take a moment, please wait...')
      
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'ngrok-skip-browser-warning': 'true' 
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Server Error: ${response.status} ${response.statusText}`)
      }

      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        const textResult = await blob.text()
        const json = JSON.parse(textResult)
        throw new Error(json.error || "Failed to convert file to searchable OCR text.")
      }
      
      setProgress('Optical scan successful! Embedded font layer applied over original images.')

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      
    } catch (err: any) {
      setErrorMsg(err.message || 'OCR Scan mechanism failed (Tesseract might not be integrated).')
    }
    setProcessing(false)
  }

  const reset = () => {
    setFile(null)
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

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
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-indigo-500/20 rounded-3xl animate-pulse"></div>
                    <ScanText className="w-10 h-10 text-indigo-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Optical Scan (OCR) PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Transform printed books, scanned documents, and images into digital searchable PDFs where text can be selected, searched, and copied.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-indigo-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
<input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-indigo-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-indigo-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <FileUp className="w-8 h-8 text-indigo-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Scanned PDFs, blurry photos, and receipts can be easily read by our engine.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#10b981]/5 border border-[#10b981]/10">
                    <div className="truncate pr-4">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                    <p className="text-xs text-emerald-400/80 text-left">{(file.size / 1024 / 1024).toFixed(2)} MB - Estimated OCR Time: ~3 Seconds per Page</p>
                    </div>
                    <button onClick={() => setFile(null)} className="text-xs text-rose-400 hover:text-rose-300 font-medium shrink-0">Change File</button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start flex-col gap-2 relative overflow-hidden">
                <div className="flex items-center">
                   <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 mr-2" />
                   <h1 className="font-bold text-lg text-rose-300 underline">ENGINE ERROR SYSTEM #0xTess</h1>
                </div>
                <p className="font-semibold text-xs leading-relaxed opacity-90">{errorMsg}</p>
              </div>
            )}

            {!processing && !downloadUrl && (
              <div className="flex justify-center pt-2">
                 <button onClick={convert} className="relative overflow-hidden group bg-gradient-to-r w-full max-w-sm mx-auto from-[#10b981] to-[#059669] hover:opacity-80 text-white px-8 py-3.5 rounded-xl font-bold border border-white/10 shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2">
                   <div className="absolute inset-y-0 -inset-x-2 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-[150%] stow-x-[30deg] group-hover:translate-x-[150%] transition-transform duration-1000" />
                   Start Text Extraction (OCR)
                 </button>
              </div>
            )}

            {processing && (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-[#10b981]/20 border-t-[#10b981] rounded-full animate-spin mx-auto" />
                <p className="text-[#10b981] font-medium tracking-wide animate-pulse">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-[#0f766e]/10 border border-[#0f766e]/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-[#0f766e]/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-[#14b8a6]" />
                </div>
                <h3 className="text-xl font-bold text-white">Transkrip Data Tuntas Sempurna!</h3>
                <p className="text-gray-400 text-sm max-w-md mx-auto">We have generated a PDF clone from the original with a precise invisible metadata layer over the images. You can now select (CTRL+C) or search the text!</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name}`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#10b981] to-[#059669] border border-white/10 hover:opacity-80 text-white px-8 py-3 rounded-xl font-medium shadow-lg transition-all">
                    Download File (Searchable PDF)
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
