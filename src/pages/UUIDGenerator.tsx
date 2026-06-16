import { useState } from 'react'
import { motion } from 'framer-motion'
import { Fingerprint, Copy, Check, RefreshCw, Trash2 } from 'lucide-react'

function generateUUID(): string {
  return crypto.randomUUID()
}

export default function UUIDGenerator() {
  const [uuids, setUuids] = useState<string[]>([])
  const [count, setCount] = useState(1)
  const [uppercase, setUppercase] = useState(false)
  const [noDashes, setNoDashes] = useState(false)
  const [copied, setCopied] = useState('')

  const generate = () => {
        const newUuids = Array.from({ length: count }, () => {
      let uuid = generateUUID()
      if (uppercase) uuid = uuid.toUpperCase()
      if (noDashes) uuid = uuid.replace(/-/g, '')
      return uuid
    })
    setUuids(prev => [...newUuids, ...prev])
  }

  const copy = async (uuid: string) => {
    await navigator.clipboard.writeText(uuid)
    setCopied(uuid)
    setTimeout(() => setCopied(''), 2000)
  }

  const copyAll = async () => {
    await navigator.clipboard.writeText(uuids.join('\n'))
    setCopied('all')
    setTimeout(() => setCopied(''), 2000)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-violet-500/20 to-violet-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-violet-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-indigo-600/20 rounded-3xl animate-pulse"></div>
                    <Fingerprint className="w-10 h-10 text-violet-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">UUID Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Generate cryptographically unique UUID v4</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-violet-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
          {/* Left Column: Controls */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-200">Count: {count}</label>
              <input type="range" min={1} max={20} value={count} onChange={e => setCount(Number(e.target.value))} className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400" />
            </div>
            
            <label className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#0f1016] border border-white/5 cursor-pointer hover:border-white/10 transition-colors shadow-inner">
              <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} className="w-4 h-4 rounded appearance-none bg-white/10 border border-white/20 checked:bg-emerald-400 checked:border-emerald-400 checked:after:content-['✓'] checked:after:text-white checked:after:text-xs checked:after:flex checked:after:items-center checked:after:justify-center transition-all cursor-pointer" />
              <span className="text-sm font-semibold text-gray-200">UPPERCASE</span>
            </label>
            
            <label className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#0f1016] border border-white/5 cursor-pointer hover:border-white/10 transition-colors shadow-inner">
              <input type="checkbox" checked={noDashes} onChange={e => setNoDashes(e.target.checked)} className="w-4 h-4 rounded appearance-none bg-white/10 border border-white/20 checked:bg-emerald-400 checked:border-emerald-400 checked:after:content-['✓'] checked:after:text-white checked:after:text-xs checked:after:flex checked:after:items-center checked:after:justify-center transition-all cursor-pointer" />
              <span className="text-sm font-semibold text-gray-200">Tanpa Dash (—)</span>
            </label>
          </div>

          {/* Right Column: Generate Button */}
          <div className="flex flex-col min-h-[160px]">
            <button onClick={generate} className="flex-1 w-full bg-gradient-to-br from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-teal-950 font-bold text-lg rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_30px_rgba(52,211,153,0.3)] active:scale-[0.98]" id="uuid-generate">
              <RefreshCw className="w-5 h-5" /> Generate
            </button>
          </div>
        </div>

        {uuids.length > 0 && (
          <div className="flex gap-3 pt-4 border-t border-white/10">
              <button onClick={copyAll} className="btn-secondary flex-1 flex items-center justify-center gap-2 py-3 bg-[#0f1016] border border-white/10 hover:bg-white/5">
                {copied === 'all' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                <span className="font-semibold text-gray-200">Copy All</span>
              </button>
              <button onClick={() => setUuids([])} className="btn-secondary px-6 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400">
                <Trash2 className="w-5 h-5" />
              </button>
          </div>
        )}

      {uuids.length > 0 && (
        <div className="glass-card p-4 space-y-2 max-h-96 overflow-y-auto">
          {uuids.map((uuid, i) => (
            <motion.div key={`${uuid}-${i}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-surface/60 border border-white/[0.04] group hover:border-white/10 transition-colors"
            >
              <span className="text-xs text-gray-600 w-6">{i + 1}</span>
              <span className="flex-1 font-mono text-sm text-gray-200 select-all">{uuid}</span>
              <button onClick={() => copy(uuid)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                {copied === uuid ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-500 hover:text-white" />}
              </button>
            </motion.div>
          ))}
        </div>
      )}
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}