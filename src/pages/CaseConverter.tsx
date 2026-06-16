import { useState } from 'react'
import { motion } from 'framer-motion'
import { CaseSensitive, Copy, Check, ArrowDown } from 'lucide-react'

const TRANSFORMS = [
  { id: 'upper', label: 'UPPERCASE', fn: (s: string) => s.toUpperCase() },
  { id: 'lower', label: 'lowercase', fn: (s: string) => s.toLowerCase() },
  { id: 'title', label: 'Capitalize Each Word', fn: (s: string) => s.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()) },
  { id: 'sentence', label: 'Sentence case', fn: (s: string) => s.toLowerCase().replace(/(^\w|[.!?]\s+\w)/g, c => c.toUpperCase()) },
  { id: 'camel', label: 'camelCase', fn: (s: string) => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
  { id: 'pascal', label: 'PascalCase', fn: (s: string) => s.toLowerCase().replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase()) },
  { id: 'snake', label: 'snake_case', fn: (s: string) => s.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
  { id: 'tobab', label: 'tobab-case', fn: (s: string) => s.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') },
  { id: 'dot', label: 'dot.case', fn: (s: string) => s.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '.').replace(/^\.|\.$/g, '') },
  { id: 'reverse', label: 'esreveR', fn: (s: string) => s.split('').reverse().join('') },
  { id: 'toggle', label: 'tOGGLE cASE', fn: (s: string) => s.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') },
]

export default function CaseConverter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [activeId, setActiveId] = useState('')
  const [copied, setCopied] = useState(false)

  const convert = (id: string, fn: (s: string) => string) => {
        setActiveId(id)
    setOutput(fn(input))
  }

  const copy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-violet-600/20 rounded-3xl animate-pulse"></div>
                    <CaseSensitive className="w-10 h-10 text-indigo-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Case Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Change letter formatting: UPPER, lower, camelCase, snake_case, and more</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-indigo-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <label className="block text-sm font-medium text-gray-300 mb-2">Input Text</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Ketik text here..." className="textarea-field h-28" id="case-input" />

      <div className="flex flex-wrap gap-2 mb-6">
        {TRANSFORMS.map(t => (
          <button
            key={t.id}
            onClick={() => convert(t.id, t.fn)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeId === t.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'glass-card text-gray-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {output && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <ArrowDown className="w-4 h-4" /> Result
            </span>
            <button onClick={copy} className="btn-ghost text-xs flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <div className="p-4 rounded-xl bg-surface/80 border border-white/[0.06] text-white whitespace-pre-wrap break-all" id="case-output">
            {output}
          </div>
        </motion.div>
    )}
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}