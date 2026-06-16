import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Stamp, FileUp, CheckCircle2, AlertCircle } from 'lucide-react'

export default function WatermarkPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('CONFIDENTIAL DOCUMENT')
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/watermark"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
    }
  }

  const convert = async () => {
    if (!file || !text) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Uploading document to server...')
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('text', text)

      setProgress('Applying watermark to every page...')
      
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

      setProgress('Downloading new PDF bundle with your Watermark protection...')

      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        const textResult = await blob.text()
        const json = JSON.parse(textResult)
        throw new Error(json.error || "Failed to apply watermark.")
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
    setText('RAHASIA. JANGAN DISEBAR!')
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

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
                    <div className="absolute inset-0 bg-gradient-to-tr from-gray-500/20 to-zinc-600/20 rounded-3xl animate-pulse"></div>
                    <Stamp className="w-10 h-10 text-gray-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Watermark PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Add a persistent watermark overlay to protect your PDF documents from unauthorized use.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-gray-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-gray-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-gray-500 hover:bg-gray-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-gray-500/5 to-gray-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <Stamp className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Your document will be stamped with a permanent watermark that cannot be removed.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <div className="p-5 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="truncate pr-4">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
            <p className="text-xs text-gray-400 text-left">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                  <button onClick={() => setFile(null)} className="text-xs text-rose-400 hover:text-rose-300 font-medium shrink-0">Change Document</button>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label htmlFor="watermarkText" className="text-sm font-bold text-gray-200">Watermark Text:</label>
                  <input 
                    id="watermarkText"
                    type="text" 
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Example: CONFIDENTIAL, COPYRIGHT Â©"
                    maxLength={30}
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-all text-xl text-center uppercase tracking-widest font-black"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-center">This text will be embedded beneath the original content to prevent tampering.</p>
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
              <div className="flex justify-end pt-2">
                 <button onClick={convert} disabled={!text} className="bg-gradient-to-r from-gray-500 to-zinc-600 hover:from-gray-400 hover:to-zinc-500 text-white px-8 py-3 rounded-xl font-bold border border-zinc-400/20 shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                   APPLY WATERMARK
                </button>
              </div>
            )}

            {processing && (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-gray-500/20 border-t-gray-500 rounded-full animate-spin mx-auto" />
                <p className="text-gray-300 font-medium tracking-wide">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Watermark Successfully Applied!</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">All pages have been permanently stamped with the text <span className='text-amber-300 font-bold'>"{text}"</span> across the center.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name}`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-gray-500 to-zinc-600 border border-zinc-400/20 hover:from-gray-400 hover:to-zinc-500 text-white px-8 py-3 rounded-xl font-medium shadow-lg transition-all">
                    Download Watermarked PDF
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