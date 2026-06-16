import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Type, FileText, AlignLeft, Hash, Clock } from 'lucide-react'

export default function TextCounter() {
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    const characters = text.length
    const charactersNoSpaces = text.replace(/\s/g, '').length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const sentences = text.trim() ? text.split(/[.!?]+/).filter(s => s.trim()).length : 0
    const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0
    const lines = text.trim() ? text.split('\n').length : 0
    const readingTime = Math.ceil(words / 200)
    const speakingTime = Math.ceil(words / 130)
    return { characters, charactersNoSpaces, words, sentences, paragraphs, lines, readingTime, speakingTime }
  }, [text])

  const statCards = [
    { label: 'Characters', value: stats.characters, icon: Hash, color: 'from-violet-500 to-purple-600' },
    { label: 'Tanpa Spasi', value: stats.charactersNoSpaces, icon: Hash, color: 'from-blue-500 to-indigo-600' },
    { label: 'Words', value: stats.words, icon: Type, color: 'from-emerald-500 to-teal-600' },
    { label: 'Sentences', value: stats.sentences, icon: AlignLeft, color: 'from-amber-500 to-orange-600' },
    { label: 'Paragraphs', value: stats.paragraphs, icon: FileText, color: 'from-pink-500 to-rose-600' },
    { label: 'Baris', value: stats.lines, icon: AlignLeft, color: 'from-cyan-500 to-blue-600' },
    { label: 'Reading Time', value: `${stats.readingTime} mnt`, icon: Clock, color: 'from-fuchsia-500 to-purple-600' },
    { label: 'Speaking Time', value: `${stats.speakingTime} mnt`, icon: Clock, color: 'from-lime-500 to-green-600' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32"
    >
      
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-blue-500/20 to-indigo-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-indigo-600/20 rounded-3xl animate-pulse"></div>
                    <Type className="w-10 h-10 text-blue-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Text Counter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Count characters, words, sentences, and estimated reading time.</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-blue-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-6 h-6 rounded-md bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs text-gray-500">{stat.label}</span>
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Text Input */}
      <div className="glass-card p-6">
        <label className="block text-sm font-medium text-gray-300 mb-3">Enter Text</label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type or paste your text here to analyze..."
          className="textarea-field h-64 font-mono text-sm leading-relaxed"
          id="text-input"
        />
        <div className="flex justify-end mt-3">
          <button onClick={() => setText('')} className="btn-ghost text-sm" id="text-clear">
            Clear All
          </button>
        </div>
      </div>
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
