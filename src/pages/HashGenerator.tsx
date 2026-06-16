import { useState } from 'react'
import { motion } from 'framer-motion'
import { Hash, Copy, Check } from 'lucide-react'

async function sha(algo: string, text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const hashBuffer = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function HashGenerator() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [copiedKey, setCopiedKey] = useState('')

  const generate = async () => {
    if (!input) return
        const results: Record<string, string> = {}
    results['SHA-1'] = await sha('SHA-1', input)
    results['SHA-256'] = await sha('SHA-256', input)
    results['SHA-384'] = await sha('SHA-384', input)
    results['SHA-512'] = await sha('SHA-512', input)
    setHashes(results)
  }

  const copy = async (toy: string, value: string) => {
    await navigator.clipboard.writeText(value)
    setCopiedKey(toy)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-red-500/20 to-red-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-rose-600/20 rounded-3xl animate-pulse"></div>
                    <Hash className="w-10 h-10 text-red-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Hash Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Generate hash SHA-1, SHA-256, SHA-384, SHA-512 from text</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-red-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <label className="block text-sm font-medium text-gray-300 mb-2">Input Text</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text to hash..." className="textarea-field h-28" id="hash-input" />
        <button onClick={generate} className="btn-primary w-full mt-4 flex justify-center items-center gap-2" id="hash-generate">
          <Hash className="w-4 h-4" /> Generate Hash
        </button>

      {Object.keys(hashes).length > 0 && (
        <div className="space-y-3">
          {Object.entries(hashes).map(([algo, hash]) => (
            <motion.div key={algo} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-primary">{algo}</span>
                <button onClick={() => copy(algo, hash)} className="btn-ghost text-xs flex items-center gap-1">
                  {copiedKey === algo ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === algo ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="font-mono text-xs text-gray-300 break-all select-all">{hash}</p>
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