import { useState, useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { motion } from 'framer-motion'
import { QrCode, Download, Copy, Check } from 'lucide-react'

export default function QRCodeGenerator() {
  const [text, setText] = useState('https://quicktools.com')
  const [size, setSize] = useState(256)
  const [bgColor, setBgColor] = useState('#0f172a')
  const [fgColor, setFgColor] = useState('#ffffff')
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)

  const downloadQR = () => {
        const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = 'QuickTools_QRCode.png'
    a.click()
  }

  const copyToClipboard = async () => {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return
    canvas.toBlob(async (blob) => {
      if (!blob) return
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32"
    >      
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-violet-500/20 to-purple-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
                    <QrCode className="w-10 h-10 text-violet-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">QR Code Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Create a QR Code from text or URL instantly</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-violet-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      <div className="space-y-6">
        {/* Input Panel */}
        <div className="glass-card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Text / URL</label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Enter text or URL..."
              className="textarea-field h-28"
              id="qr-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Size: {size}px</label>
            <input
              type="range"
              min={128}
              max={512}
              step={32}
              value={size}
              onChange={e => setSize(Number(e.target.value))}
              className="w-full accent-primary"
              id="qr-size"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">QR Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={fgColor}
                  onChange={e => setFgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg flex items-center justify-center border border-white/10 cursor-pointer bg-transparent"
                  id="qr-fg-color"
                />
                <span className="text-sm text-gray-400 font-mono">{fgColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg flex items-center justify-center border border-white/10 cursor-pointer bg-transparent"
                  id="qr-bg-color"
                />
                <span className="text-sm text-gray-400 font-mono">{bgColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="glass-card p-6 flex flex-col items-center gap-6">
          <p className="text-sm font-medium text-gray-400">Preview</p>
          <div ref={canvasRef} className="p-4 rounded-2xl bg-white/5 border border-white/[0.06] overflow-hidden flex items-center justify-center max-w-[280px] mx-auto">
            {text ? (
              <QRCodeCanvas
                value={text}
                size={Math.min(size, 220)}
                bgColor={bgColor}
                fgColor={fgColor}
                level="H"
                includeMargin
              />
            ) : (
              <div className="w-[200px] h-[200px] flex items-center justify-center text-gray-500">
                Enter text...
              </div>
            )}
          </div>

          <div className="flex gap-3 w-full">
            <button onClick={downloadQR} className="btn-primary flex-1 flex items-center justify-center gap-2" id="qr-download">
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button onClick={copyToClipboard} className="btn-secondary flex items-center gap-2" id="qr-copy">
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
