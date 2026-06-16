import { useState } from 'react'
import { motion } from 'framer-motion'
import { GitCompare } from 'lucide-react'

export default function DiffChecker() {
  const [textA, setTextA] = useState('')
  const [textB, setTextB] = useState('')
  const [diff, setDiff] = useState<{ type: 'same' | 'add' | 'remove'; line: string }[]>([])

  const compare = () => {
        const linesA = textA.split('\n')
    const linesB = textB.split('\n')
    const maxLen = Math.max(linesA.length, linesB.length)
    const result: typeof diff = []
    for (let i = 0; i < maxLen; i++) {
      const a = linesA[i] ?? ''
      const b = linesB[i] ?? ''
      if (a === b) { result.push({ type: 'same', line: a }) }
      else {
        if (a) result.push({ type: 'remove', line: a })
        if (b) result.push({ type: 'add', line: b })
      }
    }
    setDiff(result)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">      
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-purple-500/20 to-violet-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-violet-600/20 rounded-3xl animate-pulse"></div>
                    <GitCompare className="w-10 h-10 text-purple-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Diff Checker</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Compare two texts side-by-side to find differences</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-purple-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6 items-stretch">
        <div className="glass-card p-5 flex flex-col">
          <span className="text-sm font-medium text-gray-400 mb-3 block min-h-[32px] flex items-center">Original Text</span>
          <textarea value={textA} onChange={e => setTextA(e.target.value)} className="textarea-field flex-1 min-h-[192px] font-mono text-sm" id="diff-a" placeholder="Paste original text here..." />
        </div>
        <div className="glass-card p-5 flex flex-col">
          <span className="text-sm font-medium text-gray-400 mb-3 block min-h-[32px] flex items-center">Modified Text</span>
          <textarea value={textB} onChange={e => setTextB(e.target.value)} className="textarea-field flex-1 min-h-[192px] font-mono text-sm" id="diff-b" placeholder="Paste modified text here..." />
        </div>
      </div>

      <div className="flex justify-center mb-6">
        <button onClick={compare} className="btn-primary flex justify-center items-center gap-2" id="diff-compare">
          <GitCompare className="w-4 h-4" /> Compare
        </button>
      </div>

      {diff.length > 0 && (
        <div className="glass-card p-5 font-mono text-sm overflow-x-auto">
          {diff.map((d, i) => (
            <div key={i} className={`px-3 py-1 border-l-2 ${
              d.type === 'add' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' :
              d.type === 'remove' ? 'bg-red-500/10 border-red-500 text-red-300' :
              'border-transparent text-gray-400'
            }`}>
              <span className="mr-2 text-gray-600 select-none">{d.type === 'add' ? '+' : d.type === 'remove' ? '-' : ' '}</span>
              {d.line || '\u00A0'}
            </div>
          ))}
        </div>
      )}
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
