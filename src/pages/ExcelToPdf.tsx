import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { FileSpreadsheet, Upload, Download, Trash2, AlertCircle } from 'lucide-react'

export default function ExcelToPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/excel-to-pdf"

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setDownloadUrl(null)
    setErrorMsg(null)
  }

  const convertExcel = async () => {
    if (!file) return
    setProcessing(true)
    setErrorMsg(null)
    setDownloadUrl(null)
    setProgress('Converting spreadsheet document to PDF...')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'ngrok-skip-browser-warning': 'true' },
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Server Error: ${response.status}`)
      }

      const blob = await response.blob()

      if (blob.type.includes("application/json")) {
        const json = JSON.parse(await blob.text())
        throw new Error(json.error || "Conversion failed")
      }

      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while converting the document')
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-green-500/20 to-green-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-green-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-green-500/20 to-emerald-600/20 rounded-3xl animate-pulse"></div>
                    <FileSpreadsheet className="w-10 h-10 text-green-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Excel to PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert Excel (.xlsx, .xls) or CSV files to PDF with clean and readable tables</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-green-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv,.tsv" onChange={handleFile} className="hidden" />

        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-green-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-green-500 hover:bg-green-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-green-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <FileSpreadsheet className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Click to upload Spreadsheet file</p>
          </div>
        ) : (
          <div className="space-y-4">
            {!downloadUrl && !processing && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.04]">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={reset} className="text-gray-500 hover:text-white">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="font-semibold text-sm">{errorMsg}</p>
              </div>
            )}

            {/* Tombol Convert */}
            {!processing && !downloadUrl && (
              <div className="flex justify-center">
                <button onClick={convertExcel} className="bg-gradient-to-r w-full max-w-sm from-green-500 to-emerald-600 hover:opacity-80 text-white px-8 py-3.5 rounded-xl font-bold border border-white/10 shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Convert to PDF
                </button>
              </div>
            )}

            {/* Loading */}
            {processing && (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto" />
                <p className="text-emerald-400 font-medium">{progress || 'Processing...'}</p>
              </div>
            )}

            {/* Download Result */}
            {downloadUrl && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                  <Download className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">PDF Successfully Created!</h3>
                <p className="text-gray-400 text-sm">Your Spreadsheet document (.xlsx/.csv) has been successfully converted to PDF with a neat layout.</p>
                <div className="flex justify-center gap-3 pt-4">
                  <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors">Convert Again</button>
                  <a href={downloadUrl} download={`QuickTools_${file.name.replace(/\.(xlsx?|csv|tsv|txt)$/i, '')}.pdf`} className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 border border-white/10 hover:opacity-80 text-white px-8 py-3 rounded-xl font-medium shadow-lg transition-all">
                    Download PDF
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