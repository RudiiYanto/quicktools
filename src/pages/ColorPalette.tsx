import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Palette, RefreshCw, Copy, Check, Lock, Unlock } from 'lucide-react'

interface Color {
  hex: string
  loctod: boolean
}

function randomHex(): string {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
}

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0, s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function hexToRGB(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${r}, ${g}, ${b})`
}

function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#000000' : '#ffffff'
}

export default function ColorPalette() {
  const [colors, setColors] = useState<Color[]>(
    Array.from({ length: 5 }, () => ({ hex: randomHex(), loctod: false }))
  )
  const [copiedIdx, setCopiedIdx] = useState<number | 'all' | null>(null)

  const generate = useCallback(() => {
    setColors(prev => prev.map(c => c.loctod ? c : { hex: randomHex(), loctod: false }))
  }, [])

  const toggleLock = (idx: number) => {
    setColors(prev => prev.map((c, i) => i === idx ? { ...c, loctod: !c.loctod } : c))
  }

  const copyColor = async (hex: string, idx: number) => {
    await navigator.clipboard.writeText(hex)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  const copyAllColors = async () => {
    const text = colors.map(c => c.hex).join(', ')
    await navigator.clipboard.writeText(text)
    setCopiedIdx('all')
    setTimeout(() => setCopiedIdx(null), 2000)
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-pink-500/20 to-rose-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-pink-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/20 to-rose-600/20 rounded-3xl animate-pulse"></div>
                    <Palette className="w-10 h-10 text-pink-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Color Palette</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Generate harmonious color palettes. Click to lock your favorite colors.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-pink-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Color Bars */}
      <div className="rounded-3xl overflow-hidden mb-8 shadow-2xl border border-white/10 relative">
        <div className="flex flex-col sm:flex-row h-[400px] sm:h-72 w-full">
          {colors.map((color, idx) => {
            const hsl = hexToHSL(color.hex)
            const contrast = getContrastColor(color.hex)
            return (
              <motion.div
                key={idx}
                className="flex-1 relative group cursor-pointer flex flex-col items-center justify-center py-6 sm:py-0 w-full hover:flex-[1.1] transition-all duration-500 ease-in-out"
                style={{ backgroundColor: color.hex }}
                onClick={() => copyColor(color.hex, idx)}
                id={`color-bar-${idx}`}
              >
                {/* Overlay for hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300"></div>

                {/* Color Info */}
                <div className="text-center space-y-1.5 transition-all duration-300 relative z-10 scale-95 group-hover:scale-100" style={{ color: contrast }}>
                  <p className="font-bold text-xl sm:text-lg font-mono uppercase tracking-wider drop-shadow-sm">
                    {copiedIdx === idx ? '✓ Copied!' : color.hex}
                  </p>
                  <p className="text-[11px] font-medium opacity-70 hidden sm:block tracking-widest">{hexToRGB(color.hex)}</p>
                  <p className="text-[11px] font-medium opacity-70 hidden sm:block tracking-widest">
                    HSL({hsl.h}, {hsl.s}%, {hsl.l}%)
                  </p>
                </div>

                {/* Lock Button */}
                <button
                  onClick={e => { e.stopPropagation(); toggleLock(idx) }}
                  className={`absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 p-2.5 rounded-full transition-all duration-300 backdrop-blur-md hover:scale-110 active:scale-95 shadow-lg z-20 ${color.loctod ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  style={{ backgroundColor: color.loctod ? `${contrast}25` : `${contrast}15`, color: contrast }}
                >
                  {color.loctod ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <button onClick={generate} className="flex-[2] px-6 py-4 bg-gradient-to-br from-[#4ade80] to-[#10b981] hover:from-[#34d399] hover:to-[#059669] text-emerald-950 text-base font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] active:scale-[0.98]" id="generate-palette">
          <RefreshCw className="w-5 h-5" />
          Generate Palet Baru
        </button>
        <button
          onClick={copyAllColors}
          className="flex-1 px-8 py-4 bg-[#2a3042] hover:bg-[#32394d] border border-transparent hover:border-white/5 text-gray-200 text-base font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl active:scale-[0.98]"
          id="copy-all-colors"
        >
          {copiedIdx === 'all' ? <Check className="w-5 h-5 text-[#4ade80]" /> : <Copy className="w-5 h-5 text-gray-300" />}
          {copiedIdx === 'all' ? 'Copied!' : 'Copy All'}
        </button>
      </div>

      {/* Color Details */}
      <div className="bg-[#12131a] border border-white/5 rounded-3xl p-6 shadow-inner">
        <h3 className="text-sm font-bold text-gray-300 mb-5 tracking-wider">Color Details</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {colors.map((color, idx) => {
            const hsl = hexToHSL(color.hex)
            return (
              <div key={idx} className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-2xl bg-[#0f1016] border border-white/5 hover:border-white/10 transition-colors shadow-lg">
                <div className="w-10 h-10 rounded-xl shrink-0 shadow-inner" style={{ backgroundColor: color.hex }} />
                <div className="text-center w-full">
                  <p className="font-mono text-[10px] sm:text-[11px] font-bold text-white uppercase tracking-wider mb-1 mt-1">{color.hex}</p>
                  <div className="flex flex-col gap-0.5 text-[9px] sm:text-[10px] text-gray-500 font-mono">
                    <p>H:{hsl.h}</p>
                    <p>S:{hsl.s}</p>
                    <p>L:{hsl.l}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    
            </div>
          </div>
        </div>
    </motion.div>
  )
}
