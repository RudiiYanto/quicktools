import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link2, Copy, Check } from 'lucide-react'

export default function SlugGenerator() {
  const [input, setInput] = useState('')
  const [separator, setSeparator] = useState('-')
  const [copied, setCopied] = useState(false)

  const slug = input
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, separator)

  const copy = async () => {
    await navigator.clipboard.writeText(slug)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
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
                    <Link2 className="w-10 h-10 text-orange-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Slug Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Create URL-friendly slugs from any text. Updates in real-time as you type.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-orange-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Input Text</label>
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            placeholder="Example: QuickTools Web Tools Platform 2026" className="input-field text-lg" id="slug-input" />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Separator</label>
          <div className="flex gap-2">
            {['-', '_', '.'].map(s => (
              <button key={s} onClick={() => setSeparator(s)}
                className={`px-4 py-2 rounded-lg text-sm font-mono font-bold transition-all ${separator === s ? 'bg-primary text-white' : 'glass-card text-gray-400 hover:text-white'}`}>
                {s === '-' ? 'dash (-)' : s === '_' ? 'underscore (_)' : 'dot (.)'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-300">Slug Output</label>
            {slug && <button onClick={copy} className="btn-ghost text-xs flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>}
          </div>
          <div className="p-4 rounded-xl bg-surface/80 border border-white/[0.06] font-mono text-primary text-lg select-all min-h-[3rem]" id="slug-output">
            {slug || <span className="text-gray-600">slug-will-appear-here</span>}
          </div>
        </div>
      </div>
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}