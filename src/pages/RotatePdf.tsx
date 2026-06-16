import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCcw, FileUp, CheckCircle2, AlertCircle, RotateCw, RotateCcw } from 'lucide-react'

export default function RotatePdf() {
  const [file, setFile] = useState<File | null>(null)
  const [degree, setDegree] = useState(90) // Default putar kanan 90 derajat
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/rotate-pdf"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
      setDegree(90) // reset derajat saat file baru masuk
    }
  }

  const convert = async () => {
    if (!file) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress(`Rotating entire PDF document to ${degree} degrees...`)
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('degree', degree.toString())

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

      setProgress('Downloading new PDF bundle with perfect upright orientation...')

      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        const text = await blob.text()
        const json = JSON.parse(text)
        throw new Error(json.error || "Failed to rotate PDF. The file may be protected.")
      }

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred')
    }
    setProcessing(false)
  }

  const reset = () => {
    setFile(null)
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

  const incrementRotate = () => setDegree(prev => prev + 90)

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-violet-500/20 to-violet-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
                    <RefreshCcw className="w-10 h-10 text-violet-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Rotate PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Fix the orientation of your scanned or misaligned PDF pages by rotating them to any angle.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-violet-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-violet-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-violet-500 hover:bg-violet-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-violet-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <RefreshCcw className="w-8 h-8 text-violet-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Correct sideways or upside-down scanned pages instantly.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="truncate pr-4">
                  <p className="text-sm font-medium text-white truncate">{file.name}</p>
            <p className="text-xs text-gray-400 text-left">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button onClick={() => setFile(null)} className="text-xs text-rose-400 hover:text-rose-300 font-medium shrink-0">Cancel</button>
              </div>
            )}

            {!downloadUrl && !processing && (
              <div className="p-6 rounded-2xl bg-black/30 border border-white/5 flex flex-col items-center space-y-4">
                <p className="text-sm text-gray-400 font-medium">Preview PDF Rotation Direction (Click Rotate Icon):</p>
                
                <div className="flex flex-col items-center gap-6">
                   <div className="relative">
                     {/* PDF Mockup box that rotates */}
                     <motion.div 
                        initial={false}
                        animate={{ rotate: degree }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="w-24 h-32 bg-white rounded-md shadow-lg flex flex-col p-2"
                     >
                        <div className="w-full h-2 bg-red-500/20 mb-2 rounded-full" />
                        <div className="w-full h-1 bg-gray-200 mb-1 rounded-full" />
                        <div className="w-3/4 h-1 bg-gray-200 mb-1 rounded-full" />
                        <div className="w-full h-1 bg-gray-200 mb-1 rounded-full" />
                        <div className="w-1/2 h-1 bg-gray-200 rounded-full" />
                     </motion.div>
                     
                     {/* Tombol Control */}
                     <button 
                        onClick={incrementRotate} 
                        className="absolute -right-6 -bottom-6 w-12 h-12 flex items-center justify-center bg-violet-600 rounded-full flex items-center text-white shadow-lg hover:bg-violet-500 hover:scale-110 active:scale-95 transition-all outline-none"
                     >
                        <RotateCw className="w-6 h-6" />
                     </button>
                   </div>
                </div>

                <div className="mt-4 px-4 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-sm font-medium">
                  PDF will be rotated: {(degree % 360) === 0 ? "Original" : `Rotated ${degree % 360}° Degrees`}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="font-semibold text-sm">{errorMsg}</p>
              </div>
            )}

            {!processing && !downloadUrl && (
               <div className="flex justify-center pt-4">
                <button onClick={convert} className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white px-10 py-3 rounded-xl font-medium shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:shadow-[0_0_40px_rgba(139,92,246,0.5)] active:scale-95 transition-all text-lg flex justify-center gap-2 items-center outline-none">
                  Apply Rotation
                </button>
              </div>
            )}

            {processing && (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin mx-auto" />
                <p className="text-violet-400 font-medium">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Successfully Rotated!</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">All pages have been rotated by {degree % 360}° as requested.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name}`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-violet-500/25 transition-all">
                    Download Rotated File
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