import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileCode, Copy, Check, ArrowRightLeft } from 'lucide-react'

function markdownToHtml(md: string): string {
  let html = md
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>')
  html = html.replace(/`(.+?)`/g, '<code>$1</code>')
  html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />')
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
  html = html.replace(/^\- (.+)$/gm, '<li>$1</li>')
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
  html = html.replace(/^---$/gm, '<hr />')
  html = html.replace(/^(?!<[hluoid])(.*\S.*)$/gm, '<p>$1</p>')
  return html.trim()
}

function htmlToMarkdown(html: string): string {
  let md = html
  md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1')
  md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1')
  md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1')
  md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
  md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**')
  md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
  md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*')
  md = md.replace(/<del[^>]*>(.*?)<\/del>/gi, '~~$1~~')
  md = md.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi, '![$2]($1)')
  md = md.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1')
  md = md.replace(/<\/?[uo]l[^>]*>/gi, '')
  md = md.replace(/<hr\s*\/?>/gi, '---')
  md = md.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1')
  md = md.replace(/<br\s*\/?>/gi, '\n')
  md = md.replace(/<[^>]+>/g, '')
  return md.trim()
}

export default function MarkdownHtmlConverter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<'mdToHtml' | 'htmlToMd'>('mdToHtml')
  const [copied, setCopied] = useState(false)

  const convert = () => {
        setOutput(mode === 'mdToHtml' ? markdownToHtml(input) : htmlToMarkdown(input))
  }

  const loadSample = () => {
    if (mode === 'mdToHtml') {
      setInput('# Hello World\n\nThis is **bold text** and *italic*.\n\n- Item one\n- Item two\n- Item three\n\n[QuickTools](https://quicktools.com)\n\n---\n\n`inline code` is also supported.')
    } else {
      setInput('<h1>Hello World</h1>\n<p>This is <strong>bold text</strong> and <em>italic</em>.</p>\n<ul>\n<li>Item one</li>\n<li>Item two</li>\n</ul>\n<a href="https://quicktools.com">QuickTools</a>')
    }
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-sky-500/20 to-sky-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sky-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-sky-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 to-blue-600/20 rounded-3xl animate-pulse"></div>
                    <FileCode className="w-10 h-10 text-sky-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Markdown ↔ HTML</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert between Markdown and HTML</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-sky-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <button onClick={() => { setMode('mdToHtml'); setInput(''); setOutput('') }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'mdToHtml' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          Markdown → HTML
        </button>
        <button onClick={() => { setMode('htmlToMd'); setInput(''); setOutput('') }}
          className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === 'htmlToMd' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white'}`}>
          HTML → Markdown
        </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4 items-stretch">
        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">{mode === 'mdToHtml' ? 'Markdown' : 'HTML'}</span>
            <button onClick={loadSample} className="btn-ghost text-xs">Sample</button>
          </div>
          <textarea value={input} onChange={e => setInput(e.target.value)} className="textarea-field flex-1 min-h-[256px] font-mono text-sm" id="md-html-input" />
        </div>
        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3 min-h-[32px]">
            <span className="text-sm font-medium text-gray-400">{mode === 'mdToHtml' ? 'HTML' : 'Markdown'}</span>
            {output && <button onClick={async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="btn-ghost text-xs flex items-center gap-1">
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} {copied ? 'Copied!' : 'Copy'}
            </button>}
          </div>
          <textarea value={output} readOnly className="textarea-field flex-1 min-h-[256px] font-mono text-sm" id="md-html-output" />
        </div>
      </div>

      <div className="flex justify-center">
        <button onClick={convert} className="btn-primary flex justify-center items-center gap-2" id="md-html-convert">
          <ArrowRightLeft className="w-4 h-4" /> Convert
        </button>
      </div>
                </div>
    </div>
        </motion.div>
      </motion.div>
  )
}