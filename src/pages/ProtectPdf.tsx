import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Lock, FileUp, CheckCircle2, AlertCircle } from 'lucide-react'

export default function ProtectPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/protect-pdf"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
    }
  }

  const convert = async () => {
    if (!file || !password) return
    if (password.length < 3) {
       setErrorMsg("Password must be at least 3 characters long for security.")
       return
    }
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Securing document with AES-256 encryption...')
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('password', password)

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

      setProgress('Downloading encrypted PDF...')

      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        const text = await blob.text()
        const json = JSON.parse(text)
        throw new Error(json.error || "Failed to protect PDF.")
      }

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      
    } catch (err: any) {
      setErrorMsg(err.message || 'A system error occurred')
    }
    setProcessing(false)
  }

  const reset = () => {
    setFile(null)
    setPassword('')
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-red-500/20 to-red-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-rose-600/20 rounded-3xl animate-pulse"></div>
                    <Lock className="w-10 h-10 text-red-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Protect PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Secure your sensitive PDF documents with robust AES-256 password encryption.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-red-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-red-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-red-500 hover:bg-red-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-red-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <Lock className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Choose the document you want to secure with password encryption</p>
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
                  <button onClick={() => setFile(null)} className="text-xs text-rose-400 hover:text-rose-300 font-medium shrink-0">Cancel</button>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label htmlFor="pdfPassTxt" className="text-sm font-semibold text-gray-200">Enter Your Desired Password:</label>
                  <input 
                    id="pdfPassTxt"
                    type="text" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="E.g. HighlySecure123!"
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all font-mono"
                  />
                  <p className="text-xs text-red-300/60 mt-1 flex gap-1"><AlertCircle className="w-4 h-4" /> Please remember this password as it cannot be recovered if lost.</p>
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
                 <button onClick={convert} disabled={!password} className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-red-500/25 transition-all flex items-center justify-center gap-2">
                  <Lock className="w-5 h-5" /> ENCRYPT FILE NOW
                </button>
              </div>
            )}

            {processing && (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin mx-auto" />
                <p className="text-red-400 font-medium">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Document Successfully Protected!</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">Your file is now encrypted. Anyone attempting to open this document will be required to provide the correct password.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name}`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-red-500/25 transition-all">
                    Download Secure Document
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