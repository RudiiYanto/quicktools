import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileSpreadsheet, Copy, Check, ArrowRightLeft } from 'lucide-react'

export default function CsvJsonConverter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<'csvToJson' | 'jsonToCsv'>('csvToJson')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const convert = () => {
        setError('')
    try {
      if (mode === 'csvToJson') {
        const lines = input.trim().split('\n')
        if (lines.length < 2) { setError('CSV harus minimal 2 baris (header + data)'); return }
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
        const result = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
          const obj: Record<string, string> = {}
          headers.forEach((h, i) => { obj[h] = values[i] || '' })
          return obj
        })
        setOutput(JSON.stringify(result, null, 2))
      } else {
        const data = JSON.parse(input)
        if (!Array.isArray(data) || data.length === 0) { setError('JSON harus berupa array of objects'); return }
        const headers = Object.keys(data[0])
        const rows = data.map((item: Record<string, unknown>) => headers.map(h => `"${String(item[h] ?? '')}"`).join(','))
        setOutput([headers.join(','), ...rows].join('\n'))
      }
    } catch (e) { setError((e as Error).message) }
  }

  const loadSample = () => {
    if (mode === 'csvToJson') {
      setInput('name,age,city\nJohn,25,New York\nJane,30,London\nBob,28,Paris')
    } else {
      setInput(JSON.stringify([
        { name: 'John', age: 25, city: 'New York' },
        { name: 'Jane', age: 30, city: 'London' },
      ], null, 2))
    }
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-teal-500/20 to-teal-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-teal-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/20 to-emerald-600/20 rounded-3xl animate-pulse"></div>
                    <FileSpreadsheet className="w-10 h-10 text-teal-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">CSV ↔ JSON Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert data between CSV and JSON formats</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-teal-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <button onClick={() => { setMode('csvToJson'); setInput(''); setOutput('') }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'csvToJson' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          CSV → JSON
        </button>
        <button onClick={() => { setMode('jsonToCsv'); setInput(''); setOutput('') }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'jsonToCsv' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          JSON → CSV
        </button>

      {error && <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">{mode === 'csvToJson' ? 'CSV Input' : 'JSON Input'}</span>
            <button onClick={loadSample} className="btn-ghost text-xs">Sample</button>
          </div>
          <textarea value={input} onChange={e => setInput(e.target.value)} className="textarea-field flex-1 min-h-[256px] font-mono text-sm" id="csv-json-input"
            placeholder={mode === 'csvToJson' ? 'name,age,city\nJohn,25,New York' : '[{"name":"John","age":25}]'} />
        </div>
        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">{mode === 'csvToJson' ? 'JSON Output' : 'CSV Output'}</span>
            {output && <button onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="btn-ghost text-xs flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} {copied ? 'Copied!' : 'Copy'}
            </button>}
          </div>
          <textarea value={output} readOnly className="textarea-field flex-1 min-h-[256px] font-mono text-sm" id="csv-json-output" placeholder="Conversion result..." />
        </div>
      </div>

      <div className="flex mt-6">
        <button onClick={convert} className="btn-primary flex justify-center items-center gap-2" id="csv-json-convert">
          <ArrowRightLeft className="w-4 h-4" /> Convert
        </button>
      </div>
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}