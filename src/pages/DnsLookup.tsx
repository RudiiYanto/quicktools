import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Globe, Network, ArrowRight } from 'lucide-react';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

interface DnsResult {
  domain: string;
  main_ip: string;
  aliases: string[];
  ips: string[];
}

export default function DnsLookup() {
  const [host, setHost] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<DnsResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('dns-lookup');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!host) return;
    
    if (!trackUsage()) return;

    setIsSearching(true);
    setResult(null);
    setErrorMsg(null);
    try {
      const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app/network/dns";
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ host })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to lookup DNS');
      
      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 to-purple-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(99,102,241,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
              <Network className="w-10 h-10 text-indigo-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">DNS Lookup</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Instantly resolve domain names to IP addresses. Identify alias records (CNAME) and underlying server locations.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-indigo-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Globe className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={host}
              onChange={(e) => setHost(e.target.value)}
              placeholder="e.g., netflix.com"
              className="w-full bg-[#1c1d24] border border-white/10 rounded-xl pl-11 pr-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono text-lg"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !host}
            className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
          >
            {isSearching ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
            Lookup DNS
          </button>
        </form>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3 mb-8">
            <Network className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold mb-1">DNS Lookup Failed</p>
              <p className="text-red-400/80">{errorMsg}</p>
            </div>
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
                <div className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-2">Host Domain</div>
                <div className="text-2xl font-bold text-white font-mono">{result.domain}</div>
              </div>

              <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                <div className="text-emerald-400 text-sm font-bold uppercase tracking-wider mb-2">Primary IP Address</div>
                <div className="text-2xl font-bold text-white font-mono">{result.main_ip}</div>
              </div>
            </div>

            <div className="bg-[#14151a] border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">Detailed DNS Records</h3>
              <div className="space-y-4">
                {result.ips && result.ips.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full">A / AAAA Records</span>
                    <ul className="space-y-2 mt-3">
                      {result.ips.map(ip => (
                        <li key={ip} className="flex items-center gap-2 text-gray-200 font-mono text-lg bg-white/5 px-4 py-2 border border-white/10 rounded-lg">
                          <ArrowRight className="w-4 h-4 text-emerald-500" /> {ip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.aliases && result.aliases.length > 0 && (
                  <div className="space-y-2 mt-6">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full">CNAME / Aliases</span>
                    <ul className="space-y-2 mt-3">
                      {result.aliases.map(alias => (
                        <li key={alias} className="flex items-center gap-2 text-gray-200 font-mono text-lg bg-white/5 px-4 py-2 border border-white/10 rounded-lg">
                          <ArrowRight className="w-4 h-4 text-blue-500" /> {alias}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {(!result.aliases || result.aliases.length === 0) && (!result.ips || result.ips.length === 0) && (
                   <p className="text-gray-500 italic mt-2">No additional records found.</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="DNS Lookup" dailyLimit={dailyLimit} />
    </div>
  );
}
