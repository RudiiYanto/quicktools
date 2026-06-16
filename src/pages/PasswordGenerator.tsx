import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, RefreshCw, Copy, Check, Shield, ShieldCheck } from 'lucide-react'

const CHARS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
}

function getStrength(password: string): { label: string; color: string; width: string; score: number } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (password.length >= 16) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++

  if (score <= 2) return { label: 'Lemah', color: 'text-red-400', width: 'w-1/4', score }
  if (score <= 3) return { label: 'Medium', color: 'text-yellow-400', width: 'w-2/4', score }
  if (score <= 4) return { label: 'Kuat', color: 'text-blue-400', width: 'w-3/4', score }
  return { label: 'Sangat Kuat', color: 'text-emerald-400', width: 'w-full', score }
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [useLowercase, setUseLowercase] = useState(true)
  const [useUppercase, setUseUppercase] = useState(true)
  const [useNumbers, setUseNumbers] = useState(true)
  const [useSymbols, setUseSymbols] = useState(true)
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState<string[]>([])

  const generate = useCallback(() => {
    let charset = ''
    if (useLowercase) charset += CHARS.lowercase
    if (useUppercase) charset += CHARS.uppercase
    if (useNumbers) charset += CHARS.numbers
    if (useSymbols) charset += CHARS.symbols
    if (!charset) { setPassword(''); return }

    const arr = new Uint32Array(length)
    crypto.getRandomValues(arr)
    const pw = Array.from(arr, v => charset[v % charset.length]).join('')
    setPassword(pw)
    setHistory(prev => [pw, ...prev.slice(0, 4)])
  }, [length, useLowercase, useUppercase, useNumbers, useSymbols])

  const copyPassword = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const strength = password ? getStrength(password) : null

  if (!password && history.length === 0) {
    generate()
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-emerald-500/20 to-teal-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-teal-600/20 rounded-3xl animate-pulse"></div>
                    <KeyRound className="w-10 h-10 text-emerald-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Password Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Generate strong and cryptographically secure passwords</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-emerald-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      <div className="space-y-6">
        {/* Password Display */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 px-4 py-4 bg-surface/80 rounded-xl border border-white/[0.06] font-mono text-lg text-white break-all select-all" id="password-display">
              {password || 'Click Generate...'}
            </div>
            <button onClick={() => copyPassword(password)} className="btn-secondary shrink-0" id="password-copy">
              {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
            </button>
            <button onClick={() => generate()} className="btn-primary shrink-0 !px-4" id="password-generate">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {/* Strength Meter */}
          {strength && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {strength.score >= 5 ? (
                    <ShieldCheck className={`w-4 h-4 ${strength.color}`} />
                  ) : (
                    <Shield className={`w-4 h-4 ${strength.color}`} />
                  )}
                  <span className={`text-sm font-medium ${strength.color}`}>
                    {strength.label}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{password.length} characters</span>
              </div>
              <div className="h-1.5 bg-surface-lighter rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${
                    strength.score <= 2 ? 'bg-red-500' :
                    strength.score <= 3 ? 'bg-yellow-500' :
                    strength.score <= 4 ? 'bg-blue-500' : 'bg-emerald-500'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: strength.width === 'w-full' ? '100%' : strength.width === 'w-3/4' ? '75%' : strength.width === 'w-2/4' ? '50%' : '25%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Options */}
        <div className="glass-card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Panjang Password: <span className="text-primary font-bold">{length}</span>
            </label>
            <input
              type="range"
              min={6}
              max={64}
              value={length}
              onChange={e => { setLength(Number(e.target.value)); }}
              className="w-full accent-primary"
              id="password-length"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>6</span><span>64</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Lowercase Letters (a-z)', checked: useLowercase, set: setUseLowercase, id: 'opt-lower' },
              { label: 'Uppercase Letters (A-Z)', checked: useUppercase, set: setUseUppercase, id: 'opt-upper' },
              { label: 'Numbers (0-9)', checked: useNumbers, set: setUseNumbers, id: 'opt-numbers' },
              { label: 'Simbol (!@#$)', checked: useSymbols, set: setUseSymbols, id: 'opt-symbols' },
            ].map(opt => (
              <label key={opt.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.06] cursor-pointer hover:border-white/10 transition-colors" id={opt.id}>
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={e => { opt.set(e.target.checked); }}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-sm text-gray-300">{opt.label}</span>
              </label>
            ))}
          </div>

          <button onClick={() => generate()} className="btn-primary w-full flex items-center justify-center gap-2" id="generate-btn">
            <RefreshCw className="w-4 h-4" />
            Generate Password Baru
          </button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Riwayat</h3>
            <div className="space-y-2">
              {history.map((pw, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2 rounded-lg bg-surface/60 border border-white/[0.04]">
                  <span className="flex-1 font-mono text-sm text-gray-300 truncate">{pw}</span>
                  <button onClick={() => copyPassword(pw)} className="text-gray-500 hover:text-white transition-colors">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    
            </div>
          </div>
        </div>
    </motion.div>
  )
}
