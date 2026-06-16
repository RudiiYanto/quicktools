import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FileText, Copy, Check, RefreshCw } from 'lucide-react'

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis', 'unde',
  'omnis', 'iste', 'natus', 'error', 'voluptatem', 'accusantium', 'doloremque',
  'lauandtium', 'totam', 'rem', 'aperiam', 'eaque', 'ipsa', 'quae', 'ab', 'illo',
  'inventore', 'veritatis', 'quasi', 'architecto', 'beatae', 'vitae', 'dicta',
  'explicabo', 'nemo', 'ipsam', 'quia', 'voluptas', 'aspernatur', 'aut', 'odit',
  'fugit', 'consequuntur', 'magni', 'dolores', 'eos', 'ratione', 'sequi', 'nesciunt',
]

function generateSentence(minWords: number, maxWords: number): string {
  const count = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords
  const words = Array.from({ length: count }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)])
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return words.join(' ') + '.'
}

function generateParagraph(sentences: number): string {
  return Array.from({ length: sentences }, () => generateSentence(6, 15)).join(' ')
}

export default function LoremIpsum() {
  const [count, setCount] = useState(3)
  const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs')
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [copied, setCopied] = useState(false)
  const [seed, setSeed] = useState(0)

  const text = useMemo(() => {
    void seed // trigger regeneration
    let result = ''
    if (type === 'paragraphs') {
      const paras = Array.from({ length: count }, () => generateParagraph(4 + Math.floor(Math.random() * 3)))
      result = paras.join('\n\n')
    } else if (type === 'sentences') {
      result = Array.from({ length: count }, () => generateSentence(6, 15)).join(' ')
    } else {
      const words = Array.from({ length: count }, () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)])
      result = words.join(' ') + '.'
      result = result.charAt(0).toUpperCase() + result.slice(1)
    }

    if (startWithLorem) {
      result = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + result
    }

    return result
  }, [count, type, startWithLorem, seed])

  const copyText = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-fuchsia-500/20 to-purple-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fuchsia-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
                    <FileText className="w-10 h-10 text-fuchsia-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Lorem Ipsum Generator</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Generate text placeholders for design and mockup</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-fuchsia-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Options */}
      <div className="bg-[#181a25] border border-white/5 rounded-3xl p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
          <div className="flex flex-col gap-2 md:col-span-3">
            <label className="text-sm font-bold text-gray-200">Tipe</label>
            <select
              value={type}
              onChange={e => setType(e.target.value as typeof type)}
              className="w-full bg-[#0d0e14] border border-white/5 hover:border-white/10 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-teal-400 transition-colors shadow-inner appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_14px_top_50%] bg-no-repeat cursor-pointer"
              id="lorem-type"
            >
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2 md:col-span-5">
            <label className="text-sm font-bold text-gray-200">
              Count: <span className="text-teal-400">{count}</span>
            </label>
            <input
              type="range"
              min={1}
              max={type === 'words' ? 200 : type === 'sentences' ? 30 : 10}
              value={count}
              onChange={e => setCount(Number(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-teal-400 my-auto"
              id="lorem-count"
            />
          </div>
          <div className="flex items-end md:col-span-4">
            <label className="flex items-center gap-3 px-4 sm:px-5 py-3.5 rounded-xl bg-[#0d0e14] border border-white/5 cursor-pointer hover:border-white/10 transition-colors shadow-inner w-full h-[52px]" id="lorem-start">
              <input
                type="checkbox"
                checked={startWithLorem}
                onChange={e => setStartWithLorem(e.target.checked)}
                className="min-w-[16px] w-4 h-4 rounded appearance-none bg-white/10 border border-white/20 checked:bg-teal-400 checked:border-teal-400 checked:after:content-['✓'] checked:after:text-teal-950 checked:after:text-xs checked:after:font-black checked:after:flex checked:after:items-center checked:after:justify-center transition-all cursor-pointer shrink-0"
              />
              <span className="text-sm font-medium text-gray-200 whitespace-nowrap overflow-hidden text-ellipsis">Start with "Lorem ipsum..."</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <button onClick={() => setSeed(Date.now())} className="px-6 py-3 bg-gradient-to-br from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-teal-950 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(52,211,153,0.2)] active:scale-[0.98]" id="lorem-regenerate">
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
          <button onClick={copyText} className="px-6 py-3 bg-[#2a3042] hover:bg-[#32394d] border border-transparent hover:border-white/5 text-gray-200 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]" id="lorem-copy">
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-300" />}
            {copied ? 'Copied!' : 'Copy Text'}
          </button>
        </div>
      </div>

      {/* Output */}
      <div className="bg-[#12131a] border border-white/5 rounded-3xl p-6 shadow-inner">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
          <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">Result Generated</span>
          <span className="text-xs font-semibold text-teal-500 bg-teal-500/10 px-3 py-1.5 rounded-lg border border-teal-500/20">
            {text.split(/\s+/).length} words &middot; {text.length} characters
          </span>
        </div>
        <div className="prose prose-invert max-w-none">
          <div className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm md:text-base selection:bg-teal-500/30 font-medium" id="lorem-output">
            {text}
          </div>
        </div>
      </div>
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
