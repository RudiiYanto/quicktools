import { useState } from 'react'
import { motion } from 'framer-motion'
import { Globe, Copy, Check, ArrowUp, ArrowDown } from 'lucide-react'

export default function UrlEncoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [copied, setCopied] = useState(false)

  const convert = () => {
    try {
      setOutput(mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input))
    } catch {
      setOutput('Error: Invalid input')
    }
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-green-600/20 rounded-3xl animate-pulse"></div>
                    <Globe className="w-10 h-10 text-emerald-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">URL Encoder / Decoder</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Encode and decode special characters in URL</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-emerald-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <button onClick={() => setMode('encode')}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'encode' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          <span className="flex items-center gap-2"><ArrowUp className="w-4 h-4" />Encode</span>
        </button>
        <button onClick={() => setMode('decode')}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'decode' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          <span className="flex items-center gap-2"><ArrowDown className="w-4 h-4" />Decode</span>
        </button>

      <div className="space-y-4">
        <div className="glass-card p-5">
          <label className="block text-sm font-medium text-gray-400 mb-3">{mode === 'encode' ? 'Original URL / Text' : 'URL Encoded'}</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} className="textarea-field h-28 font-mono text-sm" id="url-input"
            placeholder={mode === 'encode' ? 'https://quicktools.com/tools?q=hello+world&lang=en' : 'https%3A%2F%2Fquicktools.com'} />
        </div>

        <div className="flex justify-center">
          <button onClick={convert} className="btn-primary flex justify-center items-center gap-2" id="url-convert">
            {mode === 'encode' ? 'Encode URL' : 'Decode URL'}
          </button>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-400">Output</label>
            {output && <button onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="btn-ghost text-xs flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} {copied ? 'Copied!' : 'Copy'}
            </button>}
          </div>
          <textarea value={output} readOnly className="textarea-field h-28 font-mono text-sm" id="url-output" />
        </div>
      </div>
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}