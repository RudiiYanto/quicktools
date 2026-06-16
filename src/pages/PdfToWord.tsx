import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileOutput, Upload, Download, Trash2, CheckCircle2, AlertCircle, Server } from 'lucide-react'

export default function PdfToWord() {
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState('')
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // URL RDP Server You melalui Ngrok Tunnel
  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/pdf-to-word"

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
      setProgress('Assembling document layout and tables...')
      
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'ngrok-skip-browser-warning': 'true' // Bypass ngrok warning screen (required for API)
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Server Connection Error: ${response.status} ${response.statusText}`)
      }

      setProgress('Downloading your Word document...')

      // Get the converted Docx file
      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        // If server returns JSON error
        const text = await blob.text()
        const json = JSON.parse(text)
        throw new Error(json.error || "Failed to convert PDF.")
      }

      // Create URL to download Word file
      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      setProgress('')
    } catch (err: any) {
      console.error("Conversion Error:", err)
      setErrorMsg(`Connection Failed: ${err.message}.`)
      setProgress('')
    }
    setProcessing(false)
  }

  const downloadFile = () => {
    if (!downloadUrl || !file) return
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = `QuickTools_${(file.name.replace('.pdf', '') || 'document') + '.docx'}`
    a.click()
  }

  const reset = () => {
    setFile(null)
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
    setProgress('')
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-500/20 to-blue-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
                    <FileOutput className="w-10 h-10 text-blue-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">PDF to Word</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Efficient, high-quality conversion preserving tables and layout accuracy.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-blue-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />

        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-blue-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-blue-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <FileOutput className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Drag and drop or select your PDF file here</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.04]">
              <FileOutput className="w-5 h-5 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              {!processing && !downloadUrl && (
                <button onClick={reset} className="text-gray-500 hover:text-white" title="Remove File">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {!downloadUrl && !errorMsg && (
                <motion.button 
                  key="convert-btn"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={convert} disabled={processing}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{progress}</>
                  ) : 'Convert to Word (Fast & Accurate)' }
                </motion.button>
              )}

              {errorMsg && (
                <motion.div key="error-msg" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div className="flex gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm items-center">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-medium">{errorMsg}</p>
                    </div>
                  </div>
                  <button onClick={() => setErrorMsg(null)} className="btn-secondary w-full border-red-500/20 hover:bg-red-500/10">Try Again</button>
                </motion.div>
    )}

              {downloadUrl && (
                <motion.div key="success-msg" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-3 text-emerald-400 mb-2">
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="font-medium text-lg">Conversion Successful!</span>
                    </div>
                    <p className="text-gray-400 text-sm pl-9">Your PDF has been converted perfectly.</p>
                  </div>
                  
                  <button onClick={downloadFile} className="btn-primary w-full flex justify-center items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-base font-semibold py-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <Download className="w-5 h-5" /> Download MS Word (.docx)
                  </button>
                  <button onClick={reset} className="btn-secondary w-full flex items-center justify-center gap-2 py-3 border-white/5 hover:border-white/10 hover:bg-white/5">
                    Convert Another File
                  </button>
                </motion.div>
    )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
        </motion.div>
      </motion.div>
  )
}