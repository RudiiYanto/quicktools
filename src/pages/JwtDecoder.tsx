import { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, ShieldAlert, CheckCircle2, Copy } from 'lucide-react';
import {jwtDecode} from 'jwt-decode';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

export default function JwtDecoder() {
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('jwt-decoder');

  const handleDecode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (!trackUsage()) return;

    setErrorMsg(null);
    setDecoded(null);
    
    try {
      const decodedHeader = jwtDecode(token, { header: true });
      const decodedPayload = jwtDecode(token);
      
      const isExpired = decodedPayload.exp ? (decodedPayload.exp * 1000) < Date.now() : false;

      setDecoded({
        header: decodedHeader,
        payload: decodedPayload,
        isExpired,
      });
    } catch (error: any) {
      setErrorMsg('Invalid JWT Token. Please make sure the format is correct.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-fuchsia-500/20 to-purple-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fuchsia-500/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(217,70,239,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-500/20 to-purple-600/20 rounded-3xl animate-pulse"></div>
              <Key className="w-10 h-10 text-fuchsia-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">JWT Decoder</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Instantly decode, verify, and debug your JSON Web Tokens (JWT) directly in your browser. No data is sent to our servers.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-fuchsia-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
            <form onSubmit={handleDecode} className="flex flex-col gap-4 mb-8">
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Paste JWT Token</label>
                  <textarea
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    rows={4}
                    className="w-full bg-[#1c1d24] border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all font-mono text-sm leading-relaxed"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!token}
                    className="px-8 py-3 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(217,70,239,0.4)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
                  >
                    Decode Token
                  </button>
                </div>
            </form>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3 mb-8">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold mb-1">Decoding Failed</p>
                  <p className="text-red-400/80">{errorMsg}</p>
                </div>
              </div>
            )}

            {decoded && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Status bar */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${decoded.isExpired ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'} text-sm font-bold`}>
                    {decoded.isExpired ? <ShieldAlert className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    {decoded.isExpired ? 'Token Expired' : 'Token Valid (Not Expired)'}
                  </div>
                   <div className="flex items-center gap-2 px-4 py-2 rounded-full border bg-blue-500/10 border-blue-500/20 text-blue-400 text-sm font-bold">
                    Algorithm: {decoded.header?.alg || 'Unknown'}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Header */}
                  <div className="bg-[#1c1d24] border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                    <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Header</h3>
                    </div>
                    <div className="p-6 relative group overflow-auto hidden-scrollbar flex-1 text-sm font-mono whitespace-pre text-fuchsia-300">
                        {JSON.stringify(decoded.header, null, 2)}
                    </div>
                  </div>

                  {/* Payload */}
                  <div className="bg-[#1c1d24] border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                    <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Payload (Data)</h3>
                    </div>
                    <div className="p-6 relative group overflow-auto hidden-scrollbar flex-1 text-sm font-mono whitespace-pre text-purple-300">
                        {JSON.stringify(decoded.payload, null, 2)}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end mt-4">
                   <button
                    onClick={() => copyToClipboard(JSON.stringify(decoded, null, 2))}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border border-white/10"
                   >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy All JSON'}
                   </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="JWT Decoder" dailyLimit={dailyLimit} />
    </div>
  );
}
