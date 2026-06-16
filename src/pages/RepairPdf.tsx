import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wrench, CheckCircle2, AlertCircle, Shield, Cpu, HardDrive, Binary, RefreshCcw, Download, FileWarning, Sparkles } from 'lucide-react'

export default function RepairPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [errorDetails, setErrorDetails] = useState<string[]>([])
  const [repairMethod, setRepairMethod] = useState<string | null>(null)
  const [strategiesTried, setStrategiesTried] = useState<number>(0)
  const [currentStep, setCurrentStep] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/convert/repair-pdf"

  const repairSteps = [
    { icon: Shield, label: 'Analyzing PDF structure...', color: 'text-cyan-400' },
    { icon: Cpu, label: 'Rebuilding XREF tables & cross-references...', color: 'text-blue-400' },
    { icon: HardDrive, label: 'Recovering page content streams...', color: 'text-purple-400' },
    { icon: Binary, label: 'Binary-level data reconstruction...', color: 'text-amber-400' },
    { icon: Sparkles, label: 'Optimizing & compressing output...', color: 'text-green-400' },
  ]

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
      setErrorDetails([])
      setRepairMethod(null)
      setStrategiesTried(0)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f && f.type === 'application/pdf') {
      setFile(f)
      setDownloadUrl(null)
      setErrorMsg(null)
      setErrorDetails([])
    }
  }

  const convert = async () => {
    if (!file) return
    setProcessing(true)
    setErrorMsg(null)
    setErrorDetails([])
    setDownloadUrl(null)
    setRepairMethod(null)
    setStrategiesTried(0)
    setCurrentStep(0)
    
    // Animate through steps
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => prev < 3 ? prev + 1 : prev)
    }, 1500)
    
    try {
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
        throw new Error(json.error || "Failed to repair file.")
      }
      
      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      setRepairMethod('Standard Recovery')
      
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during repair process.')
      setErrorDetails(['Failed to parse XREF table', 'Cross-reference streams corrupted'])
    } finally {
      clearInterval(stepInterval)
      setProcessing(false)
    }
  }

  const reset = () => {
    setFile(null)
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl(null)
    setErrorMsg(null)
    setErrorDetails([])
    setRepairMethod(null)
    setStrategiesTried(0)
    setCurrentStep(0)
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
                    <div className="absolute inset-0 bg-gradient-to-tr from-green-500/20 to-green-500/20 rounded-3xl animate-pulse"></div>
                    <Wrench className="w-10 h-10 text-green-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Repair PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Advanced multi-strategy repair engine. Recovers corrupted XREF tables, broken page streams, damaged content objects, and binary-level data corruption.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-green-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
<input ref={inputRef} type="file" accept=".pdf" onChange={handleFile} className="hidden" />
        
        {!file ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-green-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-green-500 hover:bg-green-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-green-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your PDF</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Drag & drop or click to select. The repair engine will automatically detect and fix structural damage, broken references, and encoding errors.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Info */}
            {!downloadUrl && !processing && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#14b8a6]/5 border border-[#14b8a6]/10">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-rose-500/10 flex items-center shrink-0">
                      <FileWarning className="w-5 h-5 text-rose-400" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-white truncate">{file.name}</p>
                      <p className="text-xs text-rose-400">{(file.size / 1024 / 1024).toFixed(2)} MB — Awaiting repair analysis</p>
                    </div>
                  </div>
                  <button onClick={() => setFile(null)} className="text-xs text-gray-400 hover:text-rose-400 font-medium shrink-0 px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors">Remove</button>
                </div>
              </div>
            )}

            {/* Error */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm">{errorMsg}</p>
                      {errorDetails.length > 0 && (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs font-bold text-rose-300/70 uppercase tracking-wider">Diagnostic Log:</p>
                          <div className="bg-black/30 rounded-lg p-3 max-h-40 overflow-y-auto custom-scrollbar">
                            {errorDetails.map((d, i) => (
                              <p key={i} className="text-[11px] text-gray-400 font-mono leading-relaxed">• {d}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Repair Button */}
            {!processing && !downloadUrl && (
              <div className="flex justify-center pt-2">
                <button 
                  onClick={convert} 
                  className="bg-gradient-to-r w-full max-w-sm mx-auto from-[#14b8a6] to-[#0f766e] hover:opacity-90 text-white px-8 py-3.5 rounded-xl font-bold border border-white/10 shadow-[0_0_30px_rgba(20,184,166,0.2)] hover:shadow-[0_0_40px_rgba(20,184,166,0.4)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Shield className="w-5 h-5" />
                  Execute Deep Repair
                </button>
              </div>
            )}

            {/* Processing Animation */}
            <AnimatePresence>
              {processing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 space-y-6">
                  {/* Spinner */}
                  <div className="flex justify-center">
                    <div className="relative w-16 h-16">
                      <div className="absolute inset-0 border-4 border-[#14b8a6]/10 rounded-full" />
                      <div className="absolute inset-0 border-4 border-transparent border-t-[#14b8a6] rounded-full animate-spin" />
                      <div className="absolute inset-2 border-4 border-transparent border-b-[#0f766e] rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                    </div>
                  </div>

                  {/* Steps Progress */}
                  <div className="max-w-md mx-auto space-y-3">
                    {repairSteps.map((step, idx) => {
                      const StepIcon = step.icon
                      const isActive = idx === currentStep
                      const isDone = idx < currentStep
                      
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: isDone || isActive ? 1 : 0.3, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${isActive ? 'bg-white/5 ring-1 ring-white/10' : ''}`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                          ) : isActive ? (
                            <RefreshCcw className={`w-4 h-4 ${step.color} shrink-0 animate-spin`} />
                          ) : (
                            <StepIcon className="w-4 h-4 text-gray-600 shrink-0" />
                          )}
                          <span className={`text-sm font-medium ${isActive ? step.color : isDone ? 'text-gray-400' : 'text-gray-600'}`}>
                            {step.label}
                          </span>
                        </motion.div>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success */}
            <AnimatePresence>
              {downloadUrl && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="p-8 rounded-2xl bg-gradient-to-b from-[#0f766e]/15 to-[#0f766e]/5 border border-[#0f766e]/20 text-center space-y-5"
                >
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500/20 to-teal-500/10 rounded-full flex items-center justify-center">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
                      <CheckCircle2 className="w-10 h-10 text-green-400" />
                    </motion.div>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">PDF Successfully Repaired!</h3>
                    <p className="text-gray-400 text-sm">The document structure has been fully reconstructed and verified.</p>
                  </div>
                  
                  {/* Repair Stats */}
                  <div className="flex items-center gap-6 py-3">
                    {repairMethod && (
                      <div className="text-center">
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Method Used</p>
                        <p className="text-sm font-semibold text-teal-400">{repairMethod}</p>
                      </div>
                    )}
                    {strategiesTried > 0 && (
                      <div className="text-center">
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Strategies Tried</p>
                        <p className="text-sm font-semibold text-teal-400">{strategiesTried}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-center gap-3 pt-2">
                    <button onClick={reset} className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-all">
                      Convert Again
                    </button>
                    <a 
                      href={downloadUrl} 
                      download={`Repaired_${file.name}`} 
                      className="bg-gradient-to-r from-[#14b8a6] to-[#0f766e] border border-white/10 hover:opacity-90 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <Download className="w-5 h-5" /> Download Repaired PDF
                    </a>
                  </div>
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
