import { useState } from 'react'
import { motion } from 'framer-motion'
import { Globe, RefreshCcw, Download, CheckCircle, Link } from 'lucide-react'

export default function HtmlToPdf() {
  const [url, setUrl] = useState('')
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  
  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app"

  const handleProcess = async () => {
    if (!url) return
    let u = url
    if(!u.startsWith('http')) u = 'https://' + u
    
    setProcessing(true)
    const formData = new FormData()
    formData.append('url', u)
    try {
      const res = await fetch(`${API_URL}/convert/html-to-pdf`, { method: 'POST', body: formData })
      if(res.ok) {
        const blob = await res.blob()
        setDownloadUrl(URL.createObjectURL(blob))
      }
    } catch { }
    setProcessing(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-500/20 to-sky-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sky-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(14,165,233,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-sky-600/20 rounded-3xl animate-pulse"></div>
                    <Globe className="w-10 h-10 text-sky-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">HTML to PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert any public web page into a pixel-perfect, print-ready PDF document.</p>
            </div>

            <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-sky-600 rounded-3xl blur-md opacity-30 group-hover:opacity-60 animate-pulse transition duration-1000 group-hover:duration-200"></div>
        
        <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
        {downloadUrl ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
            <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
              <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">Website Captured!</h3>
              <p className="text-gray-400">The webpage has been successfully converted to a PDF.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a href={downloadUrl} download={`QuickTools_Website_Capture.pdf`} className="btn-primary flex justify-center items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 py-4 font-semibold text-lg shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <Download className="w-5 h-5" /> Download PDF
              </a>
              <button onClick={() => { setUrl(''); setDownloadUrl(null) }} className="btn-secondary flex items-center justify-center gap-2 py-4 border-white/5 hover:border-white/10 hover:bg-white/5 font-semibold text-lg">
                <RefreshCcw className="w-5 h-5" /> Convert Another
              </button>
            </div>
          </motion.div>
        ) : (
           <div className="relative border-2 border-dashed border-sky-500/30 rounded-3xl p-16 text-center flex flex-col items-center justify-center min-h-[300px] transition-all duration-300 hover:border-sky-500 hover:bg-sky-500/[0.02] group/dropzone">
                <div className="absolute inset-0 bg-gradient-to-b from-sky-500/5 to-transparent opacity-0 group-hover/dropzone:opacity-100 rounded-3xl transition-opacity duration-300 pointer-events-none"></div>
                <div className="w-20 h-20 bg-[#0a0b10] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-2xl relative z-10 mx-auto group-hover/dropzone:scale-110 transition-transform duration-300 ease-out group-hover/dropzone:shadow-sky-500/20">
                  <Globe className="w-8 h-8 text-sky-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2 relative z-10 tracking-tight">Capture Website</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10 mb-8">
                  Enter a public URL to capture pixel-perfect layout
                </p>
                
                <div className="w-full max-w-md mx-auto relative z-10">
                  <div className="flex className flex-col gap-4">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Link className="w-5 h-5 text-gray-500" />
                      </div>
                      <input 
                          type="url" 
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          placeholder="https://wikipedia.org"
                          className="w-full bg-[#0b0c10] border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white focus:outline-none focus:border-sky-500 hover:border-white/20 transition-colors shadow-inner text-sm"
                      />
                    </div>
                    
                    <button 
                        onClick={handleProcess}
                        disabled={processing || !url}
                        className="bg-gradient-to-r from-blue-500 to-sky-600 hover:from-blue-400 hover:to-sky-500 text-white w-full flex items-center justify-center gap-2 py-3.5 font-bold rounded-xl shadow-[0_0_20px_rgba(14,165,233,0.2)] disabled:opacity-50 transition-all border border-white/10"
                    >
                        {processing ? (
                          <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Capturing...</>
                        ) : (
                          'Convert to PDF'
                        )}
                    </button>
                  </div>
                </div>
           </div>
        )}
        </div>
      </div>
      </motion.div>
    </motion.div>
  )
}
