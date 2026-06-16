import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Info, CheckCircle2, Copy } from 'lucide-react';
import cronstrue from 'cronstrue';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

const PRESETS = [
  { label: 'Every minute', value: '* * * * *' },
  { label: 'Every 5 minutes', value: '*/5 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Every day at midnight', value: '0 0 * * *' },
  { label: 'Every Monday 8 AM', value: '0 8 * * 1' },
  { label: 'Every weekday 9 AM', value: '0 9 * * 1-5' },
];

export default function CronGenerator() {
  const [cronExp, setCronExp] = useState('* * * * *');
  const [explanation, setExplanation] = useState('Every minute');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('cron-generator');

  const handleTranslate = () => {
    if (!cronExp.trim()) return;
    if (!trackUsage()) return;

    try {
      const parsed = cronstrue.toString(cronExp, { use24HourTimeFormat: true });
      setExplanation(parsed);
      setErrorMsg(null);
    } catch (err: any) {
      setExplanation('');
      setErrorMsg(err.toString());
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cronExp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-emerald-500/20 to-cyan-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(16,185,129,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-cyan-600/20 rounded-3xl animate-pulse"></div>
              <Clock className="w-10 h-10 text-emerald-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Cron Schedule Explainer</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Translate complicated Cron expressions into human-readable schedules effortlessly.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
            
            <div className="flex flex-col gap-8">
              {/* Input Area */}
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">Cron Expression</label>
                <div className="relative">
                  <input
                    type="text"
                    value={cronExp}
                    onChange={(e) => setCronExp(e.target.value)}
                    className="w-full bg-[#1c1d24] border border-white/10 rounded-xl pl-6 pr-32 py-5 text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono text-2xl sm:text-3xl tracking-widest font-black"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex gap-2 sm:gap-4 mt-3 text-xs sm:text-sm font-mono text-gray-500 justify-center">
                  <span>min</span><span className="opacity-50">•</span>
                  <span>hour</span><span className="opacity-50">•</span>
                  <span>day(month)</span><span className="opacity-50">•</span>
                  <span>month</span><span className="opacity-50">•</span>
                  <span>day(week)</span>
                </div>
                
                <div className="mt-5 flex justify-center">
                  <button
                    onClick={handleTranslate}
                    disabled={!cronExp}
                    className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
                  >
                    Translate Cron
                  </button>
                </div>
              </div>

              {/* Realtime Output Explanation */}
              <div className="bg-[#1c1d24] border border-white/10 rounded-2xl p-6 flex items-start gap-4">
                <Info className={`w-8 h-8 shrink-0 mt-1 ${errorMsg ? 'text-red-500' : 'text-cyan-400'}`} />
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Schedule Meaning</h3>
                  {errorMsg ? (
                    <p className="text-xl sm:text-2xl font-bold text-red-400">{errorMsg}</p>
                  ) : (
                    <p className="text-xl sm:text-2xl font-bold text-cyan-300">{explanation}</p>
                  )}
                </div>
              </div>

              {/* Presets Grid */}
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-4 uppercase tracking-wider">Quick Presets</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => { setCronExp(preset.value); setExplanation(''); setErrorMsg(null); }}
                      className={`p-4 rounded-xl border transition-all text-left group flex flex-col gap-2 ${cronExp === preset.value ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/20' : 'bg-[#1c1d24] border-white/10 text-gray-400 hover:bg-white/5 hover:border-white/20 hover:text-white'}`}
                    >
                      <span className="text-sm font-bold">{preset.label}</span>
                      <span className={`text-xs font-mono font-medium ${cronExp === preset.value ? 'text-cyan-400/80' : 'text-gray-500 group-hover:text-gray-400'}`}>{preset.value}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="Cron Explainer" dailyLimit={dailyLimit} />
    </div>
  );
}
