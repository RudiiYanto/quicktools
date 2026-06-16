import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  QrCode, KeyRound, Palette, Type, Braces, Binary, FileText, Ruler,
  ImageDown, CaseSensitive, Hash, Fingerprint, FileSpreadsheet,
  FileCode, Link2, Globe, Clock, GitCompare, Calculator, FileImage,
  Crown, Unlock, FileOutput,
  Merge, Scissors, Minimize2, MonitorPlay, Edit, 
  PenTool, Stamp, RefreshCcw, Lock, LayoutGrid, Archive, Wrench, 
  ScanLine, ScanText, Eraser, Crop, Languages, Search, X, Network, Activity, Terminal, Code2, Key, Database, Sparkles, ArrowLeftRight
} from 'lucide-react'
import ToolCard from '../components/ToolCard'

const pdfTools = [
  { title: 'Merge PDF', description: 'Combine PDFs in the order you want with the easiest PDF merger available.', icon: Merge, path: '/merge-pdf', gradient: 'from-orange-500 to-red-600' },
  { title: 'Split PDF', description: 'Separate one page or a whole set for easy conversion into independent PDF files.', icon: Scissors, path: '/split-pdf', gradient: 'from-orange-500 to-red-600' },
  { title: 'Compress PDF', description: 'Reduce file size while optimizing for maximal PDF quality.', icon: Minimize2, path: '/compress-pdf', gradient: 'from-emerald-500 to-green-600' },
  { title: 'PDF to Word', description: 'Extract text from PDF documents into Word (.doc).', icon: FileOutput, path: '/pdf-to-word', gradient: 'from-blue-500 to-purple-600' },
  { title: 'PDF to PowerPoint', description: 'Turn your PDF files into easy to edit PPT and PPTX slideshows.', icon: MonitorPlay, path: '/pdf-to-powerpoint', gradient: 'from-orange-400 to-orange-600' },
  { title: 'PDF to Excel', description: 'Pull data straight from PDFs into Excel spreadsheets in a few short seconds.', icon: FileSpreadsheet, path: '/pdf-to-excel', gradient: 'from-green-500 to-emerald-600' },
  { title: 'Word to PDF', description: 'Make DOC and DOCX files easy to read by converting them to PDF.', icon: FileText, path: '/word-to-pdf', gradient: 'from-blue-500 to-indigo-600' },
  { title: 'PowerPoint to PDF', description: 'Make PPT and PPTX slideshows easy to view by converting them to PDF.', icon: MonitorPlay, path: '/powerpoint-to-pdf', gradient: 'from-orange-400 to-orange-600' },
  { title: 'Excel to PDF', description: 'Export CSV data to a cleanly formatted PDF document.', icon: FileSpreadsheet, path: '/excel-to-pdf', gradient: 'from-green-500 to-emerald-600' },
  { title: 'Edit PDF', description: 'Add text, images, shapes or freehand annotations to a PDF document.', icon: Edit, path: '/edit-pdf', gradient: 'from-pink-500 to-rose-600' },
  { title: 'PDF to JPG', description: 'Convert each PDF page into a JPG or extract all images contained in a PDF.', icon: ImageDown, path: '/pdf-to-jpg', gradient: 'from-yellow-400 to-yellow-600' },
  { title: 'JPG to PDF', description: 'Combine multiple images into a single PDF document.', icon: FileImage, path: '/image-to-pdf', gradient: 'from-yellow-400 to-yellow-600' },
  { title: 'Sign PDF', description: 'Sign yourself or request electronic signatures from others.', icon: PenTool, path: '/sign-pdf', gradient: 'from-blue-500 to-purple-600' },
  { title: 'Watermark', description: 'Stamp an image or text over your PDF in seconds.', icon: Stamp, path: '/watermark-pdf', gradient: 'from-gray-500 to-zinc-600' },
  { title: 'Rotate PDF', description: 'Rotate your PDFs the way you need them. You can even rotate multiple PDFs at once!', icon: RefreshCcw, path: '/rotate-pdf', gradient: 'from-violet-500 to-purple-600' },
  { title: 'HTML to PDF', description: 'Convert webpages in HTML to PDF.', icon: Globe, path: '/html-to-pdf', gradient: 'from-blue-500 to-sky-600' },
  { title: 'Unlock PDF', description: 'Remove PDF password security, giving you freedom to use your PDFs.', icon: Unlock, path: '/unlock-pdf', gradient: 'from-emerald-500 to-teal-600' },
  { title: 'Protect PDF', description: 'Protect PDF files with a password. Encrypt PDF documents.', icon: Lock, path: '/protect-pdf', gradient: 'from-red-500 to-rose-600' },
  { title: 'Organize PDF', description: 'Sort pages of your PDF file however you like.', icon: LayoutGrid, path: '/organize-pdf', gradient: 'from-orange-500 to-amber-600' },
  { title: 'PDF to PDF/A', description: 'Transform your PDF to PDF/A for long-term archiving.', icon: Archive, path: '/pdf-to-pdfa', gradient: 'from-indigo-500 to-blue-600' },
  { title: 'Repair PDF', description: 'Repair a damaged PDF and recover data from corrupt PDF.', icon: Wrench, path: '/repair-pdf', gradient: 'from-teal-500 to-emerald-600' },
  { title: 'Page Numbers', description: 'Add page numbers into PDFs with ease.', icon: Hash, path: '/page-numbers-pdf', gradient: 'from-cyan-500 to-blue-600' },
  { title: 'Scan to PDF', description: 'Capture document scans from your mobile device directly to PDF.', icon: ScanLine, path: '/scan-to-pdf', gradient: 'from-red-500 to-orange-600' },
  { title: 'OCR PDF', description: 'Easily convert scanned PDF into searchable and selectable documents.', icon: ScanText, path: '/ocr-pdf', gradient: 'from-green-500 to-emerald-600' },
  { title: 'Compare PDF', description: 'Show a side-by-side document comparison to easily spot changes.', icon: GitCompare, path: '/compare-pdf', gradient: 'from-blue-500 to-indigo-600' },
  { title: 'Redact PDF', description: 'Redact text and graphics to permanently remove sensitive information.', icon: Eraser, path: '/redact-pdf', gradient: 'from-slate-500 to-gray-600' },
  { title: 'Crop PDF', description: 'Crop margins of PDF documents or select specific areas.', icon: Crop, path: '/crop-pdf', gradient: 'from-fuchsia-500 to-pink-600' },
  { title: 'Translate PDF', description: 'Easily translate PDF files powered by AI.', icon: Languages, path: '/translate-pdf', gradient: 'from-blue-500 to-cyan-600' },
]

const freeTools = [
  { title: 'Text Counter', description: 'Count characters, words, sentences, and reading time.', icon: Type, path: '/text-counter', gradient: 'from-blue-500 to-indigo-600' },
  { title: 'Lorem Ipsum', description: 'Generate lorem ipsum placeholder text for designs.', icon: FileText, path: '/lorem-ipsum', gradient: 'from-fuchsia-500 to-purple-600' },
  { title: 'Slug Generator', description: 'Create URL-friendly slugs in real-time.', icon: Link2, path: '/slug-generator', gradient: 'from-orange-500 to-red-600' },
  { title: 'URL Encoder', description: 'Encode/decode special characters in URLs.', icon: Globe, path: '/url-encoder', gradient: 'from-emerald-500 to-green-600' },
  { title: 'Color Palette', description: 'Generate harmonious color palettes from a base color.', icon: Palette, path: '/color-palette', gradient: 'from-pink-500 to-rose-600' },
  { title: 'Unit Converter', description: 'Convert length, weight, temperature, and data.', icon: Ruler, path: '/unit-converter', gradient: 'from-lime-500 to-green-600' },
  { title: 'Number Base', description: 'Binary, Octal, Decimal, Hexadecimal conversions.', icon: Calculator, path: '/number-base', gradient: 'from-cyan-500 to-teal-600' },
  { title: 'Timestamp', description: 'Convert between Unix timestamps and standard dates.', icon: Clock, path: '/timestamp', gradient: 'from-amber-500 to-yellow-600' },
]

const premiumTools = [
  { title: 'QR Code Generator', description: 'Create custom QR codes with colors and styling.', icon: QrCode, path: '/qr-code', gradient: 'from-violet-500 to-purple-600' },
  { title: 'Password Generator', description: 'Cryptographically secure strong password generator.', icon: KeyRound, path: '/password', gradient: 'from-emerald-500 to-teal-600' },
  { title: 'Image Compressor', description: 'Compress images efficiently without noticeable quality loss.', icon: ImageDown, path: '/image-compressor', gradient: 'from-rose-500 to-pink-600' },
  { title: 'Case Converter', description: 'Convert string styles: UPPER, lower, camelCase, snake_case.', icon: CaseSensitive, path: '/case-converter', gradient: 'from-indigo-500 to-violet-600' },
  { title: 'JSON Formatter', description: 'Format, validate, and minify JSON data easily.', icon: Braces, path: '/json-formatter', gradient: 'from-amber-500 to-orange-600' },
  { title: 'Base64 Converter', description: 'Encode/decode strings to and from Base64 format.', icon: Binary, path: '/base64', gradient: 'from-cyan-500 to-blue-600' },
  { title: 'CSV ↔ JSON', description: 'Easily convert between CSV and JSON data formats.', icon: FileSpreadsheet, path: '/csv-json', gradient: 'from-teal-500 to-emerald-600' },
  { title: 'Markdown ↔ HTML', description: 'Convert standard Markdown into HTML elements.', icon: FileCode, path: '/markdown-html', gradient: 'from-sky-500 to-blue-600' },
  { title: 'Hash Generator', description: 'Generate SHA-1, SHA-256, SHA-512 hashes.', icon: Hash, path: '/hash-generator', gradient: 'from-red-500 to-rose-600' },
  { title: 'UUID Generator', description: 'Generate cryptographically unique v4 UUIDs.', icon: Fingerprint, path: '/uuid-generator', gradient: 'from-violet-500 to-indigo-600' },
  { title: 'Diff Checker', description: 'Compare two texts side-by-side to find differences.', icon: GitCompare, path: '/diff-checker', gradient: 'from-purple-500 to-violet-600' },
]

const developerTools = [
  { title: 'Project Generator', description: 'Quickly set up ready-to-use project boilerplates.', icon: Terminal, path: '/project-generator', gradient: 'from-blue-500 to-indigo-600' },
  { title: 'Ping Monitor', description: 'Monitor website uptime and latency.', icon: Activity, path: '/ping-monitor', gradient: 'from-emerald-500 to-teal-600' },
  { title: 'DNS Lookup', description: 'Instantly resolve domain names and DNS records.', icon: Network, path: '/dns-lookup', gradient: 'from-indigo-500 to-purple-600' },
  { title: 'JWT Decoder', description: 'Decode and debug JSON Web Tokens simply and securely.', icon: Key, path: '/jwt-decoder', gradient: 'from-fuchsia-500 to-purple-600' },
  { title: 'SQL Formatter', description: 'Beautify and format messy SQL queries easily.', icon: Database, path: '/sql-formatter', gradient: 'from-sky-500 to-blue-600' },
  { title: 'Mock Data Generator', description: 'Generate thousands of realistic fake data items instantly.', icon: Database, path: '/dummy-data-generator', gradient: 'from-orange-500 to-amber-600' },
  { title: 'Cron Explainer', description: 'Translate complicated Cron expressions into human-readable schedules.', icon: Clock, path: '/cron-generator', gradient: 'from-emerald-500 to-cyan-600' },
  { title: 'Glassmorphism UI', description: 'Create stunning modern glass UI with glows visually.', icon: Sparkles, path: '/glassmorphism-generator', gradient: 'from-pink-500 to-rose-600' },
  { title: 'cURL Converter', description: 'Convert cURL commands to JS/Node/Python fetch code.', icon: ArrowLeftRight, path: '/curl-converter', gradient: 'from-indigo-500 to-violet-600' },
]

export default function AllTools() {
  const [search, setSearch] = useState('')
  
  const allToolsList = [...pdfTools, ...premiumTools, ...developerTools, ...freeTools]
  const totalCount = allToolsList.length

  const filteredPdf = search ? pdfTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase())) : pdfTools
  const filteredPremium = search ? premiumTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase())) : premiumTools
  const filteredDev = search ? developerTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase())) : developerTools
  const filteredFree = search ? freeTools.filter(t => t.title.toLowerCase().includes(search.toLowerCase())) : freeTools

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-transparent relative overflow-x-hidden font-sans">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[10%] left-0 w-[500px] h-[500px] bg-[#EF99F4]/15 blur-[120px] rounded-full z-0 animate-pulse"></div>
          <div className="absolute top-[20%] right-0 w-[400px] h-[400px] bg-[#6404A9]/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-[20%] w-[600px] h-[600px] bg-[#92E9A1]/15 blur-[120px] rounded-full z-0"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full relative z-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-14 text-center sm:text-left flex flex-col items-center sm:items-start">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#EF99F4] to-[#DD68B2] mb-4 tracking-tight">All Tools</h1>
        <p className="text-gray-400 font-medium text-lg mb-8 max-w-2xl">
          {totalCount} premium tools available to boost your productivity. All accessible for your needs.
        </p>
        
        {/* Search */}
        <div className="relative w-full max-w-xl group">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#6404A9]/30 to-[#EF99F4]/30 rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition duration-500"></div>
          <div className="relative flex items-center bg-[#150d1e]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 shadow-2xl">
            <Search className="w-6 h-6 text-gray-500 ml-4 mr-2" />
            <input 
              type="text" 
              placeholder="Search tools... (e.g. PDF, Merge, Image)" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent border-none font-semibold text-lg text-white placeholder:text-gray-500 outline-none py-3 px-2 focus:ring-0"
            />
            {search && (
              <button onClick={() => setSearch('')} className="p-2 text-gray-500 hover:text-[#EF99F4] mr-2 transition-colors">
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* PDF Tools */}
      {filteredPdf.length > 0 && (
        <div className="mb-16">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-7 rounded-full bg-gradient-to-b from-blue-400 to-indigo-600" />
            <FileText className="w-7 h-7 text-blue-400" />
            <h2 className="text-2xl font-extrabold text-white">PDF Tools</h2>
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">{filteredPdf.length}</span>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredPdf.map((tool, idx) => (
              <ToolCard key={tool.path} {...tool} delay={idx} />
            ))}
          </div>
        </div>
      )}

      {/* Developer Tools */}
      {filteredDev.length > 0 && (
        <div className="mb-16">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-7 rounded-full bg-gradient-to-b from-blue-400 to-indigo-600" />
            <Code2 className="w-7 h-7 text-blue-400" />
            <h2 className="text-2xl font-extrabold text-white">Developer Tools</h2>
            <span className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400 font-bold shadow-sm">PREMIUM</span>
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">{filteredDev.length}</span>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredDev.map((tool, idx) => (
              <ToolCard key={tool.path} {...tool} delay={idx} isPremium />
            ))}
          </div>
        </div>
      )}

      {/* Premium / Advanced Tools */}
      {filteredPremium.length > 0 && (
        <div className="mb-16">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[#EF99F4] to-[#6404A9]" />
            <Crown className="w-7 h-7 text-[#EF99F4]" />
            <h2 className="text-2xl font-extrabold text-white">Advanced Tools</h2>
            <span className="text-xs font-bold text-[#EF99F4] bg-[#EF99F4]/10 border border-[#EF99F4]/20 px-3 py-1 rounded-full">{filteredPremium.length}</span>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredPremium.map((tool, idx) => (
              <ToolCard key={tool.path} {...tool} delay={idx} isPremium />
            ))}
          </div>
        </div>
      )}

      {/* Essential / Free Tools */}
      {filteredFree.length > 0 && (
        <div className="mb-16">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[#92E9A1] to-emerald-600" />
            <Unlock className="w-7 h-7 text-[#92E9A1]" />
            <h2 className="text-2xl font-extrabold text-white">Essential Tools</h2>
            <span className="text-xs font-bold text-[#92E9A1] bg-[#92E9A1]/10 border border-[#92E9A1]/20 px-3 py-1 rounded-full">{filteredFree.length}</span>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {freeTools.map((tool, idx) => (
              <ToolCard key={tool.path} {...tool} delay={idx} />
            ))}
          </div>
        </div>
      )}

      {/* No results */}
      {search && filteredPdf.length === 0 && filteredPremium.length === 0 && filteredDev.length === 0 && filteredFree.length === 0 && (
        <div className="text-center py-24 bg-[#150d1e]/50 border border-white/5 shadow-xl rounded-3xl mt-12 backdrop-blur-xl">
          <div className="w-20 h-20 bg-white/5 border border-white/10 shadow-md rounded-2xl flex items-center justify-center mx-auto mb-6">
             <Search className="w-10 h-10 text-gray-500" />
          </div>
          <p className="text-white text-2xl font-extrabold mb-2">No tools found for "{search}"</p>
          <p className="text-gray-400 font-medium text-lg">Try using different keywords like 'Convert' or 'Format'</p>
        </div>
      )}
      </div>
    </div>
  )
}
