import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Ruler, ArrowRightLeft } from 'lucide-react'

type Category = 'length' | 'weight' | 'temperature' | 'data' | 'time'

interface UnitDef {
  label: string
  toBase: (v: number) => number
  fromBase: (v: number) => number
}

const UNITS: Record<Category, Record<string, UnitDef>> = {
  length: {
    mm: { label: 'Milimeter (mm)', toBase: v => v / 1000, fromBase: v => v * 1000 },
    cm: { label: 'Sentimeter (cm)', toBase: v => v / 100, fromBase: v => v * 100 },
    m: { label: 'Meter (m)', toBase: v => v, fromBase: v => v },
    km: { label: 'Kilometer (km)', toBase: v => v * 1000, fromBase: v => v / 1000 },
    inch: { label: 'Inci (in)', toBase: v => v * 0.0254, fromBase: v => v / 0.0254 },
    ft: { label: 'Kaki (ft)', toBase: v => v * 0.3048, fromBase: v => v / 0.3048 },
    mi: { label: 'Mil (mi)', toBase: v => v * 1609.344, fromBase: v => v / 1609.344 },
  },
  weight: {
    mg: { label: 'Miligram (mg)', toBase: v => v / 1_000_000, fromBase: v => v * 1_000_000 },
    g: { label: 'Gram (g)', toBase: v => v / 1000, fromBase: v => v * 1000 },
    kg: { label: 'Kilogram (kg)', toBase: v => v, fromBase: v => v },
    ton: { label: 'Ton (t)', toBase: v => v * 1000, fromBase: v => v / 1000 },
    lb: { label: 'Pound (lb)', toBase: v => v * 0.453592, fromBase: v => v / 0.453592 },
    oz: { label: 'Ounce (oz)', toBase: v => v * 0.0283495, fromBase: v => v / 0.0283495 },
  },
  temperature: {
    celsius: { label: 'Celsius (°C)', toBase: v => v, fromBase: v => v },
    fahrenheit: { label: 'Fahrenheit (°F)', toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
    kelvin: { label: 'Kelvin (K)', toBase: v => v - 273.15, fromBase: v => v + 273.15 },
  },
  data: {
    b: { label: 'Byte (B)', toBase: v => v, fromBase: v => v },
    kb: { label: 'Kilobyte (KB)', toBase: v => v * 1024, fromBase: v => v / 1024 },
    mb: { label: 'Megabyte (MB)', toBase: v => v * 1024 ** 2, fromBase: v => v / 1024 ** 2 },
    gb: { label: 'Gigabyte (GB)', toBase: v => v * 1024 ** 3, fromBase: v => v / 1024 ** 3 },
    tb: { label: 'Terabyte (TB)', toBase: v => v * 1024 ** 4, fromBase: v => v / 1024 ** 4 },
  },
  time: {
    ms: { label: 'Milliseconds (ms)', toBase: v => v / 1000, fromBase: v => v * 1000 },
    s: { label: 'Seconds (s)', toBase: v => v, fromBase: v => v },
    min: { label: 'Minutes (min)', toBase: v => v * 60, fromBase: v => v / 60 },
    hr: { label: 'Hours (hr)', toBase: v => v * 3600, fromBase: v => v / 3600 },
    day: { label: 'Days (d)', toBase: v => v * 86400, fromBase: v => v / 86400 },
    week: { label: 'Weeks (w)', toBase: v => v * 604800, fromBase: v => v / 604800 },
  },
}

const CATEGORY_LABELS: Record<Category, string> = {
  length: '📏 Panjang',
  weight: '⚖️ Berat',
  temperature: '🌡️ Suhu',
  data: '💾 Data',
  time: '⏱️ Time',
}

export default function UnitConverter() {
  const [category, setCategory] = useState<Category>('length')
  const [fromUnit, setFromUnit] = useState('m')
  const [toUnit, setToUnit] = useState('km')
  const [value, setValue] = useState('1')

  const units = UNITS[category]

  const result = useMemo(() => {
    const num = parseFloat(value)
    if (isNaN(num)) return ''
    const baseValue = units[fromUnit].toBase(num)
    const converted = units[toUnit].fromBase(baseValue)
    return converted % 1 === 0 ? converted.toString() : converted.toPrecision(10).replace(/\.?0+$/, '')
  }, [value, fromUnit, toUnit, units])

  const swap = () => {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
  }

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat)
    const toys = Object.keys(UNITS[cat])
    setFromUnit(toys[0])
    setToUnit(toys[1] || toys[0])
    setValue('1')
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-lime-500/20 to-green-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-lime-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-lime-500/10 blur-[100px] rounded-full z-0"></div>
        </div>

        <div className="w-full max-w-2xl relative z-10 px-6 my-auto">
            <div className="text-center mb-10 mt-12 md:mt-0">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-lime-500/20 to-green-600/20 rounded-3xl animate-pulse"></div>
                    <Ruler className="w-10 h-10 text-lime-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Unit Converter</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Convert various units: length, weight, temperature, data, and time</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-lime-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-3 mb-8 justify-center sm:justify-start">
        {(Object.keys(UNITS) as Category[]).map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 flex items-center gap-2 shadow-lg ${
              category === cat
                ? 'bg-gradient-to-br from-lime-500/20 to-green-600/20 text-lime-400 border border-lime-500/30 shadow-[0_0_15px_rgba(132,204,22,0.15)] scale-105'
                : 'bg-[#0f1016] border border-white/5 text-gray-400 hover:text-gray-200 hover:border-white/10 hover:bg-white/[0.02]'
            }`}
            id={`cat-${cat}`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Converter Layout */}
      <div className="bg-[#181a25] border border-white/5 rounded-3xl p-6 sm:p-8 shadow-inner relative">
        <div className="flex flex-col gap-6 relative">
          
          {/* From Section */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">From</label>
            <div className="flex flex-col gap-3">
              <select
                value={fromUnit}
                onChange={e => setFromUnit(e.target.value)}
                className="w-full bg-[#0d0e14] border border-white/5 hover:border-white/10 rounded-2xl px-5 py-4 text-base font-semibold text-white focus:outline-none focus:border-lime-500/50 transition-colors shadow-inner appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_16px_top_50%] bg-no-repeat cursor-pointer"
                id="unit-from-select"
              >
                {Object.entries(units).map(([toy, u]) => (
                  <option key={toy} value={toy}>{u.label}</option>
                ))}
              </select>
              <input
                type="number"
                value={value}
                onChange={e => setValue(e.target.value)}
                className="w-full bg-[#0d0e14] border border-white/5 focus:border-lime-500/50 rounded-2xl px-5 py-4 text-xl sm:text-2xl font-bold text-white shadow-inner outline-none transition-colors placeholder:text-gray-600"
                placeholder="0"
                id="unit-from-value"
              />
            </div>
          </div>

          {/* Swap Button Area */}
          <div className="relative flex items-center justify-center -my-3 z-10">
            <div className="absolute w-full h-px bg-white/5 top-1/2 -translate-y-1/2"></div>
            <button 
              onClick={swap} 
              className="w-14 h-14 rounded-full bg-[#181a25] border border-white/10 flex items-center justify-center hover:bg-[#2a3042] hover:border-lime-500/30 transition-all shadow-xl active:scale-95 text-gray-400 hover:text-lime-400 group relative" 
              id="unit-swap"
            >
              <div className="absolute inset-0 rounded-full bg-lime-400/0 group-hover:bg-lime-400/10 transition-colors"></div>
              <ArrowRightLeft className="w-6 h-6 rotate-90 sm:rotate-0" />
            </button>
          </div>

          {/* To Section */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">To</label>
            <div className="flex flex-col gap-3">
              <select
                value={toUnit}
                onChange={e => setToUnit(e.target.value)}
                className="w-full bg-[#0d0e14] border border-white/5 hover:border-white/10 rounded-2xl px-5 py-4 text-base font-semibold text-white focus:outline-none focus:border-lime-500/50 transition-colors shadow-inner appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_16px_top_50%] bg-no-repeat cursor-pointer"
                id="unit-to-select"
              >
                {Object.entries(units).map(([toy, u]) => (
                  <option key={toy} value={toy}>{u.label}</option>
                ))}
              </select>
              <div 
                className="w-full bg-[#0d0e14] border border-transparent rounded-2xl px-5 py-4 text-xl sm:text-2xl font-bold text-lime-400 shadow-inner overflow-hidden text-ellipsis whitespace-nowrap" 
                id="unit-result"
              >
                {result || '0'}
              </div>
            </div>
          </div>
        </div>

        {/* Formula */}
        {value && result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 px-5 py-4 rounded-2xl bg-[#0d0e14] border border-white/5 text-center shadow-inner"
          >
            <span className="text-sm sm:text-base text-gray-400">
              <span className="text-white font-bold">{value}</span> {units[fromUnit].label} ={' '}
              <span className="text-lime-400 font-bold">{result}</span> {units[toUnit].label}
            </span>
          </motion.div>
        )}
      </div>
    
            </div>
          </div>
        </div>
</motion.div>
  )
}
