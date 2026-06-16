import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Copy, CheckCircle2 } from 'lucide-react';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

export default function GlassmorphismGenerator() {
  const [blur, setBlur] = useState(16);
  const [transparency, setTransparency] = useState(0.05);
  const [outline, setOutline] = useState(0.1);
  const [glowSpread, setGlowSpread] = useState(40);
  const [glowColor, setGlowColor] = useState('#db2777'); // pink-600
  const [borderRadius, setBorderRadius] = useState(20);
  const [copiedCSS, setCopiedCSS] = useState(false);
  const [copiedTailwind, setCopiedTailwind] = useState(false);
  const [customCss, setCustomCss] = useState('');

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('glassmorphism-generator');

  // Derive RGBA from hex for the glow
  const hexToRgb = (hex: string) => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex[1] + hex[2], 16);
      g = parseInt(hex[3] + hex[4], 16);
      b = parseInt(hex[5] + hex[6], 16);
    }
    return `${r}, ${g}, ${b}`;
  };

  useEffect(() => {
    // Whenever a slider changes, update the customCss textarea
    setCustomCss(`.glass {
  background: rgba(255, 255, 255, ${transparency});
  backdrop-filter: blur(${blur}px);
  -webkit-backdrop-filter: blur(${blur}px);
  border: 1px solid rgba(255, 255, 255, ${outline});
  ${glowSpread > 0 ? `box-shadow: 0 0 ${glowSpread}px rgba(${hexToRgb(glowColor)}, 0.4);` : `/* box-shadow: none; */`}
  border-radius: ${borderRadius}px;
}`);
  }, [blur, transparency, outline, glowSpread, glowColor, borderRadius]);

  const handleCssChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setCustomCss(val);
    
    // Parse rgba(...) for background transparency
    const bgMatch = val.match(/background:\s*rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)/);
    if (bgMatch) setTransparency(Number(bgMatch[1]));

    const blurMatch = val.match(/backdrop-filter:\s*blur\(\s*([\d.]+)\s*px\s*\)/);
    if (blurMatch) setBlur(Number(blurMatch[1]));

    const borderMatch = val.match(/border(?:-[a-z]+)?:\s*.*rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)/);
    if (borderMatch) setOutline(Number(borderMatch[1]));
    
    const shadowMatch = val.match(/box-shadow:\s*0\s*0\s*([\d.]+)\s*px\s*rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*[\d.]+\s*\)/);
    if (shadowMatch) {
      setGlowSpread(Number(shadowMatch[1]));
      const r = Number(shadowMatch[2]);
      const g = Number(shadowMatch[3]);
      const b = Number(shadowMatch[4]);
      const hex = '#' + [r,g,b].map(x => {
        const h = x.toString(16);
        return h.length === 1 ? '0' + h : h;
      }).join('');
      setGlowColor(hex);
    } else {
      setGlowSpread(0);
    }

    const radiusMatch = val.match(/border-radius:\s*([\d.]+)px/);
    if (radiusMatch) setBorderRadius(Number(radiusMatch[1]));
  };

  // Approximation for tailwind
  const tailwindOutput = `bg-white/[${transparency}] backdrop-blur-[${blur}px] border border-white/[${outline}] rounded-[${borderRadius}px] ${glowSpread > 0 ? `shadow-[0_0_${glowSpread}px_rgba(${hexToRgb(glowColor).replace(/ /g, '')},0.4)]` : ''}`.trim();

  const copyToClipboard = (text: string, type: 'css' | 'tailwind') => {
    if (!trackUsage()) return;

    navigator.clipboard.writeText(text);
    if (type === 'css') {
      setCopiedCSS(true);
      setTimeout(() => setCopiedCSS(false), 2000);
    } else {
      setCopiedTailwind(true);
      setTimeout(() => setCopiedTailwind(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-pink-500/20 to-rose-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-500/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-rose-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-6xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(236,72,153,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/20 to-rose-600/20 rounded-3xl animate-pulse"></div>
              <Sparkles className="w-10 h-10 text-pink-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">CSS Glass & Glow Generator</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Create stunning modern glassmorphism UI elements with neon glows visually. Get the exact CSS or Tailwind code instantly.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Controls Panel */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded-3xl blur-md opacity-20 group-hover:opacity-40 animate-pulse transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 flex flex-col gap-6">
              <h2 className="text-2xl font-black text-white mb-2">Adjust Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">Blur Level</label>
                    <span className="text-pink-400 font-mono text-sm">{blur}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={blur} onChange={(e) => setBlur(Number(e.target.value))}
                    className="w-full accent-pink-500 h-2 bg-white/10 rounded-lg outline-none cursor-pointer" 
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">Transparency (White)</label>
                    <span className="text-pink-400 font-mono text-sm">{transparency}</span>
                  </div>
                  <input 
                    type="range" min="0" max="0.5" step="0.01" value={transparency} onChange={(e) => setTransparency(Number(e.target.value))}
                    className="w-full accent-pink-500 h-2 bg-white/10 rounded-lg outline-none cursor-pointer" 
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">Outline Opacity</label>
                    <span className="text-pink-400 font-mono text-sm">{outline}</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05" value={outline} onChange={(e) => setOutline(Number(e.target.value))}
                    className="w-full accent-pink-500 h-2 bg-white/10 rounded-lg outline-none cursor-pointer" 
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">Glow Spread Radius</label>
                    <span className="text-pink-400 font-mono text-sm">{glowSpread}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="150" value={glowSpread} onChange={(e) => setGlowSpread(Number(e.target.value))}
                    className="w-full accent-pink-500 h-2 bg-white/10 rounded-lg outline-none cursor-pointer" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-300 uppercase tracking-widest mb-3">Glow Color</label>
                  <div className="flex gap-4 items-center">
                    <input 
                      type="color" value={glowColor} onChange={(e) => setGlowColor(e.target.value)}
                      className="w-16 h-12 bg-transparent border-0 cursor-pointer p-0 rounded-lg overflow-hidden [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-lg"
                    />
                    <input 
                      type="text" value={glowColor} onChange={(e) => setGlowColor(e.target.value)}
                      className="bg-[#1c1d24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-mono uppercase text-sm w-32"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-bold text-gray-300 uppercase tracking-widest">Border Radius</label>
                    <span className="text-pink-400 font-mono text-sm">{borderRadius}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={borderRadius} onChange={(e) => setBorderRadius(Number(e.target.value))}
                    className="w-full accent-pink-500 h-2 bg-white/10 rounded-lg outline-none cursor-pointer" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview & Code Panel */}
          <div className="flex flex-col gap-8">
            
            {/* Visual Preview Area */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded-3xl blur-md opacity-20 group-hover:opacity-40 animate-pulse transition duration-1000 group-hover:duration-200"></div>
              <div className="relative w-full h-[350px] bg-gradient-to-br from-indigo-900 via-gray-900 to-[#14151a] rounded-3xl overflow-hidden flex items-center justify-center border border-white/10 shadow-2xl">
                {/* Decorative background shapes mimicking an app */}
                <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full blur-2xl opacity-50"></div>
                <div className="absolute bottom-10 right-10 w-40 h-40 bg-purple-500 rounded-full blur-2xl opacity-50"></div>
                
                {/* Glass Element Target */}
                <div 
                  className="w-3/4 h-2/3 max-w-sm flex flex-col justify-center items-center text-center p-6 relative z-10 transition-all"
                  style={{
                    background: `rgba(255, 255, 255, ${transparency})`,
                    backdropFilter: `blur(${blur}px)`,
                    WebkitBackdropFilter: `blur(${blur}px)`,
                    border: `1px solid rgba(255, 255, 255, ${outline})`,
                  boxShadow: glowSpread > 0 ? `0 0 ${glowSpread}px rgba(${hexToRgb(glowColor)}, 0.4)` : 'none',
                  borderRadius: `${borderRadius}px`
                }}
                >
                  <div className="w-12 h-12 rounded-full border border-white/20 bg-white/10 mb-4 shadow-inner flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white/80" />
                  </div>
                  <h3 className="text-white font-extrabold text-2xl tracking-tight mb-2">Beautiful Glass</h3>
                  <p className="text-white/70 font-medium text-sm">Observe the blur and glowing shadow effect against the background.</p>
                </div>
              </div>
            </div>

            {/* Generated Code Area */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded-3xl blur-md opacity-20 group-hover:opacity-40 animate-pulse transition duration-1000"></div>
              <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
                
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-pink-400 uppercase tracking-widest">Editable CSS Output</span>
                    <div className="flex gap-3">
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center">Edit to sync</span>
                      <button onClick={() => copyToClipboard(customCss, 'css')} className="text-xs flex items-center gap-1 font-bold text-gray-400 hover:text-white transition-colors">
                        {copiedCSS ? <CheckCircle2 className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} Copy
                      </button>
                    </div>
                  </div>
                  <textarea 
                    value={customCss}
                    onChange={handleCssChange}
                    className="w-full h-40 bg-[#1c1d24] p-4 rounded-xl border border-pink-500/20 focus:border-pink-500 outline-none focus:ring-1 focus:ring-pink-500 transition-all overflow-auto custom-scrollbar text-xs font-mono text-gray-300 leading-relaxed shadow-inner resize-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-widest">Tailwind CSS Preset</span>
                    <button onClick={() => copyToClipboard(tailwindOutput, 'tailwind')} className="text-xs flex items-center gap-1 font-bold text-gray-400 hover:text-white transition-colors">
                      {copiedTailwind ? <CheckCircle2 className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />} Copy
                    </button>
                  </div>
                  <pre className="bg-[#1c1d24] p-4 rounded-xl border border-white/5 overflow-auto custom-scrollbar text-xs font-mono text-gray-300 leading-relaxed shadow-inner break-all whitespace-pre-wrap">
                    <code>{tailwindOutput}</code>
                  </pre>
                </div>

              </div>
            </div>

          </div>

        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="Glassmorphism Generator" dailyLimit={dailyLimit} />
    </div>
  );
}
