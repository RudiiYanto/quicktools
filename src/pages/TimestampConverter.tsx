import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Copy, Check, ArrowRightLeft } from 'lucide-react'

export default function TimestampConverter() {
  const [timestamp, setTimestamp] = useState(Math.floor(Date.now() / 1000).toString())
  const [dateStr, setDateStr] = useState('')
  const [copied, setCopied] = useState('')

  const now = () => setTimestamp(Math.floor(Date.now() / 1000).toString())

  const tsDate = (() => {
    const n = Number(timestamp)
    if (isNaN(n)) return null
    return new Date(timestamp.length > 10 ? n : n * 1000)
  })()

  const dateToTs = () => {
    const d = new Date(dateStr)
    if (!isNaN(d.getTime())) setTimestamp(Math.floor(d.getTime() / 1000).toString())
  }

  const copy = async (toy: string, val: string) => {
    await navigator.clipboard.writeText(val)
    setCopied(toy)
    setTimeout(() => setCopied(''), 2000)
  }

  const rows = tsDate ? [
    { label: 'UTC', value: tsDate.toUTCString() },
    { label: 'Local', value: tsDate.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'long' }) },
    { label: 'ISO 8601', value: tsDate.toISOString() },
    { label: 'Unix (s)', value: Math.floor(tsDate.getTime() / 1000).toString() },
    { label: 'Unix (ms)', value: tsDate.getTime().toString() },
  ] : []

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-amber-500/20 to-yellow-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-4xl relative z-10 px-4 sm:px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-yellow-600/20 rounded-3xl animate-pulse"></div>
                    <Clock className="w-10 h-10 text-amber-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Timestamp Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert Unix timestamp to date and vice versa</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-amber-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-[#1e2029] border border-white/5 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-bold text-gray-300">Timestamp → Date</h3>
          <div className="flex gap-3">
            <input 
              type="text" 
              value={timestamp} 
              onChange={e => setTimestamp(e.target.value)} 
              className="flex-1 bg-[#14151a] border border-white/5 focus:border-amber-500/30 rounded-xl px-4 py-3 min-w-0 text-base font-bold text-white shadow-inner outline-none transition-colors" 
              id="ts-input" 
            />
            <button 
              onClick={now} 
              className="shrink-0 bg-[#32394d] hover:bg-[#3f4761] border border-transparent hover:border-white/5 px-6 py-3 rounded-xl text-sm font-bold text-gray-200 transition-all shadow-md active:scale-95"
            >
              Now
            </button>
          </div>
        </div>
        <div className="bg-[#1e2029] border border-white/5 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col gap-4">
          <h3 className="text-sm font-bold text-gray-300">Date → Timestamp</h3>
          <div className="flex gap-3">
            <input 
              type="datetime-local" 
              value={dateStr} 
              onChange={e => setDateStr(e.target.value)} 
              className="flex-1 bg-[#14151a] border border-white/5 focus:border-amber-500/30 rounded-xl px-4 py-3 min-w-0 text-base font-bold text-white shadow-inner outline-none transition-colors [color-scheme:dark]" 
              id="date-input" 
            />
            <button 
              onClick={dateToTs} 
              className="shrink-0 bg-gradient-to-br from-[#6ee7b7] to-[#14b8a6] hover:from-[#34d399] hover:to-[#0f766e] px-6 py-3 rounded-xl text-sm font-bold text-teal-950 flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
            >
              <ArrowRightLeft className="w-4 h-4" /> Convert
            </button>
          </div>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="flex flex-col w-full bg-[#181a25] border border-white/5 rounded-3xl p-4 sm:p-6 shadow-inner">
          {rows.map((r, i) => (
            <div key={r.label} className={`relative flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-6 px-4 py-4 sm:px-6 sm:py-5 group ${i !== rows.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/[0.02] transition-colors rounded-xl`}>
              <span className="text-sm font-bold text-gray-500 w-24 shrink-0">{r.label}</span>
              <span className="flex-1 text-sm sm:text-base text-gray-100 font-mono font-bold break-words w-full sm:w-auto pr-8 sm:pr-0">{r.value}</span>
              <button onClick={() => copy(r.label, r.value)} className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 sm:right-6 top-4 sm:top-1/2 sm:-translate-y-1/2 p-2 rounded-lg bg-white/5 hover:bg-white/10 sm:p-0 sm:bg-transparent sm:hover:bg-transparent">
                {copied === r.label ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-gray-500 hover:text-white transition-colors" />}
              </button>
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
