import { useState } from 'react'
import { motion } from 'framer-motion'
import { Binary, ArrowDown, ArrowUp, Copy, Check } from 'lucide-react'

export default function Base64Converter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const convert = () => {
        setError('')
    try {
      if (mode === 'encode') {
        setOutput(btoa(unescape(encodeURIComponent(input))))
      } else {
        setOutput(decodeURIComponent(escape(atob(input))))
      }
    } catch {
      setError(mode === 'encode' ? 'Failed to encode text.' : 'Invalid Base64.')
      setOutput('')
    }
  }

  const copyOutput = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const swapMode = () => {
    setMode(prev => prev === 'encode' ? 'decode' : 'encode')
    setInput(output)
    setOutput(input)
    setError('')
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-cyan-500/20 to-blue-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 rounded-3xl animate-pulse"></div>
                    <Binary className="w-10 h-10 text-cyan-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Base64 Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Encode and decode text to/from format Base64</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-cyan-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Mode Toggle */}
      <div className="glass-card p-1.5 inline-flex rounded-xl mb-6">
        <button
          onClick={() => setMode('encode')}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === 'encode'
              ? 'bg-primary text-white shadow-lg shadow-primary/20'
              : 'text-gray-400 hover:text-white'
          }`}
          id="mode-encode"
        >
          <span className="flex items-center gap-2">
            <ArrowUp className="w-4 h-4" />
            Encode
          </span>
        </button>
        <button
          onClick={() => setMode('decode')}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === 'decode'
              ? 'bg-primary text-white shadow-lg shadow-primary/20'
              : 'text-gray-400 hover:text-white'
          }`}
          id="mode-decode"
        >
          <span className="flex items-center gap-2">
            <ArrowDown className="w-4 h-4" />
            Decode
          </span>
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Input */}
        <div className="glass-card p-5">
          <label className="block text-sm font-medium text-gray-400 mb-3">
            {mode === 'encode' ? 'Original Text' : 'Base64 String'}
          </label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 string to decode...'}
            className="textarea-field h-36 font-mono text-sm"
            id="base64-input"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 justify-center">
          <button onClick={convert} className="btn-primary flex justify-center items-center gap-2" id="base64-convert">
            {mode === 'encode' ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
            {mode === 'encode' ? 'Encode to Base64' : 'Decode to Text'}
          </button>
          <button onClick={swapMode} className="btn-secondary flex items-center gap-2" id="base64-swap">
            ⇅ Swap
          </button>
        </div>

        {/* Output */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-400">
              {mode === 'encode' ? 'Base64 Output' : 'Text Output'}
            </label>
            {output && (
              <button onClick={copyOutput} className="btn-ghost text-xs flex items-center gap-1" id="base64-copy">
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
          <textarea
            value={output}
            readOnly
            placeholder="Conversion result will appear here..."
            className="textarea-field h-36 font-mono text-sm"
            id="base64-output"
          />
        </div>
      </div>
            </div>
          </div>
        </div>
    </motion.div>
  )
}
