import React from 'react';

interface HeaderProps {
  isRunning: boolean;
  isConnected: boolean;
}

const Header: React.FC<HeaderProps> = ({ isRunning, isConnected }) => {
  return (
    <header className="relative z-10 shrink-0">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                  boxShadow: '0 4px 20px rgba(6,182,212,0.25)',
                }}>
                <svg className="w-[18px] h-[18px] text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              {isRunning && (
                <span className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-[2px] border-[#030712] ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`}>
                  {isConnected && <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />}
                </span>
              )}
            </div>
            <div className="leading-none">
              <h1 className="text-[15px] font-extrabold tracking-tight">
                <span className="text-white">Ping</span>
                <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent ml-0.5">Monitor</span>
              </h1>
              <p className="text-[9px] text-slate-500 font-semibold tracking-[0.2em] uppercase mt-0.5">Real-time Network</p>
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-2.5">
            {isRunning ? (
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all duration-500 backdrop-blur-md ${
                isConnected
                  ? 'text-emerald-300 border border-emerald-500/25'
                  : 'text-rose-300 border border-rose-500/25'
              }`}
              style={{
                background: isConnected
                  ? 'rgba(16,185,129,0.08)'
                  : 'rgba(244,63,94,0.08)',
                boxShadow: isConnected
                  ? '0 0 20px rgba(16,185,129,0.1), inset 0 0 20px rgba(16,185,129,0.05)'
                  : '0 0 20px rgba(244,63,94,0.1), inset 0 0 20px rgba(244,63,94,0.05)',
              }}>
                <span className="relative flex h-2 w-2">
                  <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-500 animate-pulse'
                  }`} style={{ animationDuration: '2s' }} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    isConnected ? 'bg-emerald-400' : 'bg-rose-500'
                  }`} style={{
                    boxShadow: isConnected ? '0 0 6px rgba(16,185,129,0.8)' : '0 0 6px rgba(244,63,94,0.8)',
                  }} />
                </span>
                {isConnected ? 'Connected' : 'Disconnected'}
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold text-slate-500 border border-slate-700/40 backdrop-blur-md"
                style={{ background: 'rgba(30,41,59,0.3)' }}>
                <span className="w-2 h-2 rounded-full bg-slate-600" />
                Idle
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Bottom border with gradient */}
      <div className="h-[1px]" style={{
        background: isRunning
          ? (isConnected
            ? 'linear-gradient(90deg, transparent, rgba(6,182,212,0.2) 20%, rgba(139,92,246,0.2) 80%, transparent)'
            : 'linear-gradient(90deg, transparent, rgba(244,63,94,0.2) 30%, rgba(244,63,94,0.2) 70%, transparent)')
          : 'linear-gradient(90deg, transparent, rgba(51,65,85,0.15) 30%, rgba(51,65,85,0.15) 70%, transparent)',
      }} />
    </header>
  );
};

export default Header;
