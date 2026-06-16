import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Calculator, Copy, Check } from 'lucide-react'

const BASES = [
  { id: 'bin', label: 'Binary (2)', radix: 2 },
  { id: 'oct', label: 'Octal (8)', radix: 8 },
  { id: 'dec', label: 'Decimal (10)', radix: 10 },
  { id: 'hex', label: 'Hexadecimal (16)', radix: 16 },
]

export default function NumberBaseConverter() {
  const [input, setInput] = useState('255')
  const [fromBase, setFromBase] = useState(10)
  const [copied, setCopied] = useState('')

  const decimal = useMemo(() => {
    try { return parseInt(input, fromBase) } catch { return NaN }
  }, [input, fromBase])

  const conversions = useMemo(() => {
    if (isNaN(decimal)) return {}
    return Object.fromEntries(BASES.map(b => [b.id, decimal.toString(b.radix).toUpperCase()]))
  }, [decimal])

  const copy = async (toy: string, val: string) => {
    await navigator.clipboard.writeText(val)
    setCopied(toy)
    setTimeout(() => setCopied(''), 2000)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-teal-600/20 rounded-3xl animate-pulse"></div>
                    <Calculator className="w-10 h-10 text-cyan-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Number Base Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert numbers: Binary, Octal, Decimal, Hexadecimal</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-cyan-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
      <div className="flex flex-col gap-6 w-full max-w-lg mb-10">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-gray-300">Base From</label>
          <select 
            value={fromBase} 
            onChange={e => setFromBase(Number(e.target.value))} 
            className="w-full bg-[#14151a] border border-white/5 hover:border-white/10 rounded-xl px-4 py-3.5 text-base font-bold text-white focus:outline-none focus:border-cyan-500/30 transition-colors shadow-inner appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_16px_top_50%] bg-no-repeat cursor-pointer" 
            id="base-from"
          >
            {BASES.map(b => <option key={b.id} value={b.radix}>{b.label}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-gray-300">Input Number</label>
          <input 
            type="text" 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            className="w-full bg-[#14151a] border border-white/5 focus:border-cyan-500/30 rounded-xl px-4 py-3.5 text-lg font-bold text-white shadow-inner outline-none transition-colors placeholder:text-gray-600" 
            id="base-input" 
          />
        </div>
      </div>

      {!isNaN(decimal) && (
        <div className="space-y-4 w-full">
          {BASES.map(b => (
            <div key={b.id} className="relative flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-6 p-5 sm:px-6 sm:py-5 rounded-2xl bg-[#1e2029] border border-white/5 hover:border-white/10 transition-all shadow-lg group cursor-pointer" onClick={() => copy(b.id, conversions[b.id])}>
              <span className="text-sm font-medium text-gray-500 w-36 shrink-0">{b.label}</span>
              <span className="flex-1 font-mono text-lg font-bold text-white tracking-widest break-all select-all">{conversions[b.id]}</span>
              <button className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 sm:right-6 top-1/2 -translate-y-1/2">
                {copied === b.id ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-gray-500 hover:text-white transition-colors" />}
              </button>
            </div>
          ))}
        </div>
      )}
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}