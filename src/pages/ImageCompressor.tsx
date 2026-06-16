import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { ImageDown, Upload, Download, Trash2, ShieldAlert } from 'lucide-react'
import { useUsageLimit } from '../hooks/useUsageLimit'
import UsageBadge from '../components/UsageBadge'
import UpgradeModal from '../components/UpgradeModal'

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>('')
  const [compressed, setCompressed] = useState<string>('')
  const [quality, setQuality] = useState(70)
  const [originalSize, setOriginalSize] = useState(0)
  const [compressedSize, setCompressedSize] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const { remaining, trackUsage, showUpgrade, closeUpgrade, dailyLimit, maxFileSizeMB } = useUsageLimit('compress-image')

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    
    // Check file size Limit
    if (f.size > maxFileSizeMB * 1024 * 1024) {
      setErrorMsg(`File too large! Max allowed size for your plan is ${maxFileSizeMB} MB.`)
      setFile(null)
      return
    }
    setErrorMsg(null)
    
    setFile(f)
    setOriginalSize(f.size)
    setCompressed('')
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target?.result as string)
    reader.readAsDataURL(f)
  }

  const compress = () => {
    if (!file || !preview) return
    if (!trackUsage()) return
    
    setProcessing(true)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const dataUrl = canvas.toDataURL('image/jpeg', quality / 100)
      setCompressed(dataUrl)
      const byteString = atob(dataUrl.split(',')[1])
      setCompressedSize(byteString.length)
      setProcessing(false)
    }
    img.src = preview
  }

  const download = () => {
    if (!compressed) return
    const a = document.createElement('a')
    a.href = compressed
    a.download = `QuickTools_Compressed_${file?.name || 'image'}.jpg`
    a.click()
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  const savings = originalSize > 0 && compressedSize > 0
    ? Math.round((1 - compressedSize / originalSize) * 100)
    : 0

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-rose-500/20 to-rose-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/20 to-pink-600/20 rounded-3xl animate-pulse"></div>
                    <ImageDown className="w-10 h-10 text-rose-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Image Compressor</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Compress image without significant quality loss</p>
                <div className="mt-8">
                  <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
                </div>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-rose-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        {/* Upload */}
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center cursor-pointer hover:border-primary/30 transition-colors"
        >
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" id="img-upload" />
          <Upload className="w-8 h-8 text-gray-500 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">{file ? file.name : 'Click or drag image here'}</p>
          {originalSize > 0 && <p className="text-xs text-gray-500 mt-1">Measurean asli: {formatSize(originalSize)}</p>}
          <p className="text-xs font-bold text-rose-400 mt-3 border border-rose-500/20 bg-rose-500/10 px-3 py-1 rounded-full inline-block shadow-sm">Max {maxFileSizeMB} MB</p>
        </div>
        
        {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="font-semibold text-sm">{errorMsg}</p>
            </div>
        )}

        {/* Quality */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Quality: <span className="text-primary font-bold">{quality}%</span>
          </label>
          <input type="range" min={10} max={95} value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full accent-primary" />
          <div className="flex justify-between text-xs text-gray-500 mt-1"><span>Small</span><span>High Quality</span></div>
        </div>

        <button onClick={compress} disabled={!file || processing} className="btn-primary w-full flex justify-center items-center gap-2 disabled:opacity-50" id="compress-btn">
          {processing ? 'Compressing...' : 'Compress Image'}
        </button>

        {/* Result */}
        {compressed && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.04] text-center">
                <p className="text-xs text-gray-500 mb-1">Original</p>
                <p className="text-lg font-bold text-white">{formatSize(originalSize)}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.04] text-center">
                <p className="text-xs text-gray-500 mb-1">Result</p>
                <p className="text-lg font-bold text-emerald-400">{formatSize(compressedSize)}</p>
              </div>
              <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.04] text-center">
                <p className="text-xs text-gray-500 mb-1">Hemat</p>
                <p className="text-lg font-bold text-amber-400">{savings}%</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={download} className="btn-primary flex-1 flex justify-center items-center gap-2" id="img-download">
                <Download className="w-4 h-4" /> Download
              </button>
              <button onClick={() => { setFile(null); setPreview(''); setCompressed('') }} className="btn-secondary flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Reset
              </button>
            </div>
          </motion.div>
    )}
      </div>
    </div>
        </motion.div>
        
        <UpgradeModal 
          show={showUpgrade} 
          onClose={closeUpgrade} 
          toolName="Image Compressor" 
          dailyLimit={dailyLimit}
        />
      </motion.div>
  )
}