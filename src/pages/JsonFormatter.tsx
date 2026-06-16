import { useState } from 'react'
import { motion } from 'framer-motion'
import { Braces, Copy, Check, Minimize2, Maximize2, AlertCircle, CheckCircle } from 'lucide-react'

export default function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [indent, setIndent] = useState(2)
  const [copied, setCopied] = useState(false)

  const formatJSON = () => {
    if (!input.trim()) {
      setError('Please enter some JSON data first.')
      setOutput('')
      return
    }
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, indent))
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const minifyJSON = () => {
    if (!input.trim()) {
      setError('Please enter some JSON data first.')
      setOutput('')
      return
    }
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed))
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const validateJSON = () => {
    if (!input.trim()) {
      setError('Please enter some JSON data first.')
      setOutput('')
      return
    }
    try {
      JSON.parse(input)
      setError('')
      setOutput('✅ JSON is valid!')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const copyOutput = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const loadSample = () => {
    const sample = {
      name: "QuickTools",
      type: "Web Tools Platform",
      version: "1.0.0",
      features: ["QR Code", "Password Generator", "JSON Formatter"],
      settings: { theme: "dark", language: "id" },
      active: true
    }
    setInput(JSON.stringify(sample))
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-amber-500/20 to-orange-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-orange-600/20 rounded-3xl animate-pulse"></div>
                    <Braces className="w-10 h-10 text-amber-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">JSON Formatter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Easily format, validate, and minify JSON data</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-amber-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={formatJSON} className="btn-primary flex justify-center items-center gap-2" id="json-format">
          <Maximize2 className="w-4 h-4" />
          Format
        </button>
        <button onClick={minifyJSON} className="btn-secondary flex items-center gap-2" id="json-minify">
          <Minimize2 className="w-4 h-4" />
          Minify
        </button>
        <button onClick={validateJSON} className="btn-secondary flex items-center gap-2" id="json-validate">
          <CheckCircle className="w-4 h-4" />
          Validate
        </button>
        <button onClick={loadSample} className="btn-ghost text-sm" id="json-sample">
          Load Sample
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <label className="text-xs text-gray-500">Indent:</label>
          <select
            value={indent}
            onChange={e => setIndent(Number(e.target.value))}
            className="px-2 py-1 rounded-lg bg-surface-lighter border border-white/[0.08] text-sm text-gray-300 outline-none"
            id="json-indent"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value={1}>1 tab</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Editor Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">Input</span>
            <button onClick={() => setInput('')} className="btn-ghost text-xs">Clear</button>
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='{"toy": "value"}'
            className="textarea-field flex-1 min-h-[320px] font-mono text-sm"
            id="json-input"
          />
        </div>

        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">Output</span>
            {output && (
              <button onClick={copyOutput} className="btn-ghost text-xs flex items-center gap-1" id="json-copy">
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
          <textarea
            value={output}
            readOnly
            placeholder="Result will appear here..."
            className="textarea-field flex-1 min-h-[320px] font-mono text-sm"
            id="json-output"
          />
        </div>
      </div>
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
