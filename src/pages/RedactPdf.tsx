import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Eraser, FileUp, CheckCircle2, AlertCircle } from 'lucide-react'

export default function RedactPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [keyword, setKeyword] = useState('')
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/redact-pdf"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
    }
  }

  const convert = async () => {
    if (!file || !keyword.trim()) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Redaction Started: Reading original text from PDF...')
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('keyword', keyword.trim())

      setProgress(`Searching for "${keyword}" and permanently redacting matching text...`)
      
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
        throw new Error(json.error || "Failed to redact the specified text.")
      }
      
      setProgress('Metadata cleanup complete. The file has been fully redacted.')

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      
    } catch (err: any) {
      setErrorMsg(err.message || 'The redaction engine encountered an error')
    }
    setProcessing(false)
  }

  const reset = () => {
    setFile(null)
    setKeyword('')
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-slate-500/20 to-slate-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-slate-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-500/20 to-gray-600/20 rounded-3xl animate-pulse"></div>
                    <Eraser className="w-10 h-10 text-slate-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Redact PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Find and permanently black out sensitive information such as IDs, financial data, or passwords in your documents.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-slate-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-slate-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-slate-500 hover:bg-slate-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-slate-500/5 to-slate-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <Eraser className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Protect confidential documents by permanently removing sensitive text before sharing.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <div className="flex flex-col gap-6">
                {/* File PDF Detail */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-500/10 border border-slate-500/20">
                    <div className="truncate pr-4">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
            <p className="text-xs text-gray-400 text-left">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                    <button onClick={() => setFile(null)} className="text-xs text-rose-400 hover:text-rose-300 font-medium shrink-0">Cancel</button>
                </div>

                {/* Input Keyword Rahasia */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-500/5 rounded-bl-full pointer-events-none" />
                    
                    <h3 className="text-white font-semibold mb-1">What information should be redacted?</h3>
                    <p className="text-xs text-gray-400 mb-5">Enter a specific word or number. All matching instances will be permanently blacked out on every page.</p>
                    
                    <div className="relative">
                        <input 
                            type="text" 
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="E.g. Social Security Number, Client Name, Account Balance..."
                            className="w-full pl-12 pr-6 py-4 rounded-xl bg-black/60 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all text-lg font-mono font-bold tracking-wide shadow-inner"
                        />
                        <Eraser className="w-6 h-6 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    </div>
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
               <div className="flex justify-center pt-2">
                 <button onClick={convert} disabled={!keyword} className="bg-gradient-to-r w-full from-slate-600 to-gray-700 disabled:opacity-50 hover:bg-slate-500 text-white px-8 py-4 rounded-xl font-bold border border-white/10 shadow-[0_0_30px_rgba(71,85,105,0.2)] hover:shadow-[0_0_40px_rgba(71,85,105,0.4)] transition-all flex items-center justify-center gap-2">
                   <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-2" /> Redact All Instances of '{keyword || '...'}'
                 </button>
               </div>
            )}

            {processing && (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-slate-500/20 border-t-slate-500 rounded-full animate-spin mx-auto" />
                <p className="text-slate-400 font-medium tracking-wide">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="text-2xl font-bold text-white">Successfully Redacted</h3>
                <p className="text-gray-400 text-sm max-w-md mx-auto">The text "<b>{keyword}</b>" has been permanently redacted and blacked out across all pages.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name}`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-slate-500 to-gray-600 border border-white/10 hover:opacity-80 text-white px-8 py-3 rounded-xl font-medium shadow-lg transition-all">
                    Download Cleaned Secret File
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