import { useState, useRef } from 'react'
import { motion, Reorder } from 'framer-motion'
import { Merge, FileUp, X, CheckCircle2, AlertCircle, GripVertical } from 'lucide-react'

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([])
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // URL RDP Server You melalui Ngrok Tunnel
  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/merge-pdf"

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    if (selected.length > 0) {
      setFiles(prev => [...prev, ...selected])
      setDownloadUrl(null)
      setErrorMsg(null)
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const convert = async () => {
    if (files.length < 2) {
      setErrorMsg("Minimum 2 PDFs required to merge!")
      return
    }
    
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    
    try {
      setProgress('Sending multiple PDF files to server...')
      
      const formData = new FormData()
      files.forEach((file) => {
        formData.append('files', file)
      })

      setProgress('Merging your PDF pages... (1-2 Seconds)')
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'ngrok-skip-browser-warning': 'true' // Bypass ngrok warning screen (required for API)
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Server Error: ${response.status} ${response.statusText}`)
      }

      setProgress('Downloading your merged result...')

      const blob = await response.blob()
      
      if (blob.type === "application/json") {
        const text = await blob.text()
        const json = JSON.parse(text)
        throw new Error(json.error || "Failed to merge PDF.")
      }

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred sistem')
    }
    setProcessing(false)
  }

  const downloadFile = () => {
    if (!downloadUrl) return
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = 'QuickTools_Merged.pdf'
    a.click()
  }

  const reset = () => {
    setFiles([])
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
    setProgress('')
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-orange-500/20 to-orange-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-red-600/20 rounded-3xl animate-pulse"></div>
                    <Merge className="w-10 h-10 text-orange-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Merge PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Combine multiple PDF files into one with easy page-order customization.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-orange-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".pdf" multiple onChange={handleFiles} className="hidden" />
        
        {files.length === 0 ? (
          <div 
            onClick={() => inputRef.current?.click()}
            className="relative border-2 border-dashed border-orange-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-orange-500 hover:bg-orange-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 to-orange-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <Merge className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload Initial PDFs</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Select two or more PDF files to merge together.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {!downloadUrl && !processing && (
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-400"><span className="text-primary font-bold">{files.length}</span> Files selected (You can drag to change the sequence!)</p>
                <button onClick={() => inputRef.current?.click()} className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                  + Add More Files
                </button>
              </div>
            )}

            {!downloadUrl && !processing && (
              <Reorder.Group axis="y" values={files} onReorder={setFiles} className="space-y-2">
                {files.map((file, idx) => (
                  <Reorder.Item key={file.name + idx} value={file} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 group cursor-grab active:cursor-grabbing">
                    <div className="flex items-center gap-3 truncate">
                      <GripVertical className="w-4 h-4 text-gray-500 cursor-grab" />
                      <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-red-400">PDF</span>
                      </div>
                      <div className="truncate text-left">
                        <p className="text-sm font-medium text-white truncate">{file.name}</p>
                        <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button onClick={() => removeFile(idx)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold mb-1">Failed to contact RDP Server</p>
                  <p className="text-rose-400/80">{errorMsg}</p>
                </div>
              </div>
            )}

            {!processing && !downloadUrl && (
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={reset} className="px-6 py-2.5 rounded-xl border border-white/10 font-medium text-gray-300 hover:bg-white/5 transition-colors">Cancel</button>
                <button onClick={convert} className="btn-primary flex items-center justify-center gap-2">Merge PDF Now!</button>
              </div>
            )}

            {processing && (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
                <p className="text-primary font-medium">{progress}</p>
              </div>
            )}

            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Successfully Merged!</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">The RDP engine has perfectly combined your {files.length} PDF documents into one.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <button onClick={downloadFile} className="btn-primary">Download File Gabungan</button>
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