import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { MonitorPlay, Upload, FileType, CheckCircle, RefreshCcw, Download } from 'lucide-react'

export default function PowerpointToPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app" // Ganti config global

  const handleProcess = async () => {
    if (!file) return
    setProcessing(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch(`${API_URL}/convert/ppt-to-pdf`, { method: 'POST', body: formData })
      if (!res.ok) {
         const errorText = await res.text()
         try {
             const errData = JSON.parse(errorText)
             alert(`Conversion failed: The server requires Microsoft Office PowerPoint.\n\nError Log:\n${errData.detail || errorText}`)
         } catch {
             alert(`Conversion failed: The server requires Microsoft Office PowerPoint.\n\nError Log:\n${errorText}`)
         }
      } else {
         const blob = await res.blob()
         setDownloadUrl(URL.createObjectURL(blob))
      }
    } catch { 
       alert("An error occurred koneksi.")
    }
    setProcessing(false)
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
                    <div className="absolute inset-0 bg-gradient-to-tr from-gray-100/20 to-gray-400/20 rounded-3xl animate-pulse"></div>
                    <MonitorPlay className="w-10 h-10 text-gray-100 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">PowerPoint to PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert PPT and PPTX presentations into neat PDF documents.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-gray-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
<input ref={inputRef} type="file" accept=".ppt,.pptx" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />

        {downloadUrl ? (
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-6">Conversion Done!</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href={downloadUrl} download={`QuickTools_${file?.name.replace(/\.[^/.]+$/, "")}.pdf`} className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-red-600 hover:opacity-90 text-white rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg transition-all border border-orange-500/50">
                <Download className="w-5 h-5 shrink-0" /> <span className="whitespace-nowrap">Download PDF</span>
              </a>
              <button onClick={() => { setFile(null); setDownloadUrl(null) }} className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex items-center gap-2 transition-all border border-white/10">
                <RefreshCcw className="w-5 h-5 shrink-0" /> <span className="whitespace-nowrap">Convert Again</span>
              </button>
            </div>
          </div>
        ) : !file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-orange-400/30 rounded-2xl p-12 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-400/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-orange-400/5 to-orange-400/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <MonitorPlay className="w-8 h-8 text-orange-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Select PowerPoint File</p>
          </div>
        ) : (
          <div className="w-full max-w-lg bg-white/5 border border-white/10 rounded-xl p-6 relative overflow-hidden">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 flex items-center justify-center bg-orange-500/20 text-orange-400 rounded-lg flex items-center justify-center">
                 <FileType className="w-6 h-6" />
              </div>
              <div className="flex-1 truncate">
                 <p className="font-bold text-white truncate">{file.name}</p>
                 <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button onClick={handleProcess} disabled={processing} className="w-full flex justify-center py-4 text-lg items-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all">
              {processing ? <><RefreshCcw className="w-5 h-5 animate-spin" /> CONVERTING SLIDES...</> : 'CONVERT TO PDF NOW'}
            </button>
          </div>
        )}
        </div>
    </div>
  </motion.div>
</motion.div>
  )
}
