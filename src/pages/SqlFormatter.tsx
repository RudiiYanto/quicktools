import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, CheckCircle2, Copy, FileText } from 'lucide-react';
import { format } from 'sql-formatter';
import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';

export default function SqlFormatter() {
  const [sql, setSql] = useState('');
  const [formattedSql, setFormattedSql] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { remaining, isLimited, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('sql-formatter');

  const handleFormat = () => {
    if (!sql.trim()) return;

    if (!trackUsage()) return;

    setErrorMsg(null);
    setFormattedSql('');

    try {
      // Use uppercase for keywords, indent with 4 spaces
      const formatted = format(sql, {
        language: 'sql', 
        keywordCase: 'upper',
        tabWidth: 4,
        linesBetweenQueries: 2,
      });
      
      setFormattedSql(formatted);
    } catch (error: any) {
      setErrorMsg(error.message || 'Failed to format SQL. Please check for syntax errors.');
    }
  };

  const copyToClipboard = () => {
    if (!formattedSql) return;
    navigator.clipboard.writeText(formattedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setSql(text);
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-sky-500/20 to-blue-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sky-500/10 blur-[100px] rounded-full z-0"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full z-0"></div>
      </div>
      
      <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl relative z-10 px-6 my-auto"
      >
        <div className="text-center mb-10 mt-12 md:mt-0">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(14,165,233,0.15)] mb-6 backdrop-blur-xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/20 to-blue-600/20 rounded-3xl animate-pulse"></div>
              <Database className="w-10 h-10 text-sky-500 relative z-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">SQL Formatter</h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
            Instantly format, indent, and beautify your raw SQL queries into readable code blocks. Secure, client-side processing.
          </p>
          <div className="mt-8">
            <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-sky-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Input Section */}
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">Raw SQL Input</label>
                  <button 
                    onClick={handlePaste}
                    className="text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" /> Paste from Clipboard
                  </button>
                </div>
                <textarea
                  value={sql}
                  onChange={(e) => setSql(e.target.value)}
                  placeholder="select * from users where id = 1 order by created_at desc..."
                  className="w-full h-64 lg:h-96 bg-[#1c1d24] border border-white/10 rounded-xl p-5 text-gray-300 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all font-mono text-sm leading-relaxed resize-none custom-scrollbar"
                />
              </div>

              {/* Output Section */}
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">Formatted Output</label>
                  {formattedSql && (
                     <button 
                      onClick={copyToClipboard}
                      className="text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1"
                    >
                      {copied ? <CheckCircle2 className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied to Clipboard' : 'Copy Result'}
                    </button>
                  )}
                </div>
                <div className="w-full h-64 lg:h-96 bg-[#1c1d24] border border-white/10 rounded-xl relative overflow-hidden group/output flex flex-col">
                    {formattedSql ? (
                      <pre className="p-5 overflow-auto custom-scrollbar flex-1 text-sky-300 font-mono text-sm leading-relaxed">
                        <code>{formattedSql}</code>
                      </pre>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center border-2 border-dashed border-white/5 m-2 rounded-lg bg-white/5">
                        <Database className="w-8 h-8 mb-3 opacity-20" />
                        <p className="text-sm">Processed code will appear here</p>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3">
                <div className="mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                </div>
                <div className="text-sm">
                  <p className="font-semibold mb-1">Formatting Error</p>
                  <p className="text-red-400/80">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="mt-8 pt-6 border-t border-white/10 flex justify-center">
              <button
                onClick={handleFormat}
                disabled={!sql}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(14,165,233,0.4)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
              >
                <Database className="w-5 h-5" /> Beautify SQL
              </button>
            </div>

          </div>
        </div>
      </motion.div>
      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="SQL Formatter" dailyLimit={dailyLimit} />
    </div>
  );
}
