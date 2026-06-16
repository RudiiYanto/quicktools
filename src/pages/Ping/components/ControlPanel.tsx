import React, { useState } from 'react';

interface ControlPanelProps {
  isRunning: boolean;
  onStart: (host: string, interval: number) => void;
  onStop: () => void;
  onClear: () => void;
}

const INTERVALS = [
  { label: '500ms', value: 500 },
  { label: '1s', value: 1000 },
  { label: '2s', value: 2000 },
  { label: '5s', value: 5000 },
];

const PRESETS = [
  { label: 'Google', value: '8.8.8.8' },
  { label: 'Cloudflare', value: '1.1.1.1' },
  { label: 'Local', value: '127.0.0.1' },
];

const ControlPanel: React.FC<ControlPanelProps> = ({ isRunning, onStart, onStop, onClear }) => {
  const [host, setHost] = useState('8.8.8.8');
  const [interval, setInterval] = useState(1000);

  const handleStart = () => {
    if (host.trim()) onStart(host.trim(), interval);
  };

  return (
    <div className="flex items-center gap-2.5 flex-wrap lg:flex-nowrap">
      {/* Target Host */}
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <label className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.15em] shrink-0 hidden xl:block">Host</label>
        <div className="relative flex-1 min-w-[120px]">
          <input
            type="text"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            disabled={isRunning}
            className={`w-full rounded-lg px-2.5 py-1.5 text-[11px] font-mono font-semibold text-slate-200 placeholder:text-slate-600 focus:outline-none transition-all ${isRunning ? 'opacity-40 cursor-not-allowed' : ''}`}
            style={{
              background: 'rgba(2,6,16,0.6)',
              border: '1px solid rgba(255,255,255,0.06)',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',
            }}
            onFocus={(e) => {
              if (!isRunning) {
                e.target.style.borderColor = 'rgba(6,182,212,0.3)';
                e.target.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.3), 0 0 0 2px rgba(6,182,212,0.08)';
              }
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(255,255,255,0.06)';
              e.target.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.3)';
            }}
            placeholder="8.8.8.8"
          />
        </div>
        {/* Quick presets */}
        {!isRunning && (
          <div className="flex gap-1 shrink-0">
            {PRESETS.map(p => (
              <button key={p.value} onClick={() => setHost(p.value)}
                className={`px-1.5 py-0.5 rounded text-[8px] font-bold transition-all cursor-pointer ${
                  host === p.value
                    ? 'text-cyan-300 bg-cyan-500/10 border border-cyan-500/20'
                    : 'text-slate-500 hover:text-slate-400 bg-slate-800/30 border border-transparent'
                }`}>
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="w-px h-5 bg-slate-700/30 shrink-0 hidden lg:block" />

      {/* Interval */}
      <div className="flex items-center gap-1.5 shrink-0">
        <label className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.15em] hidden xl:block">Interval</label>
        <div className="flex gap-0.5">
          {INTERVALS.map(i => (
            <button
              key={i.value}
              onClick={() => setInterval(i.value)}
              disabled={isRunning}
              className={`px-2 py-1 rounded-md text-[9px] font-bold transition-all duration-200 ${
                interval === i.value
                  ? 'text-cyan-300'
                  : 'text-slate-500 hover:text-slate-400'
              } ${isRunning ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
              style={interval === i.value ? {
                background: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(139,92,246,0.08))',
                border: '1px solid rgba(6,182,212,0.25)',
              } : {
                background: 'rgba(2,6,16,0.5)',
                border: '1px solid rgba(255,255,255,0.04)',
              }}
            >
              {i.label}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-5 bg-slate-700/30 shrink-0 hidden lg:block" />

      {/* Action buttons */}
      <div className="flex gap-1.5 shrink-0">
        {!isRunning ? (
          <button
            onClick={handleStart}
            id="start-monitoring-btn"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white text-[10px] font-bold transition-all duration-300 cursor-pointer active:scale-[0.97]"
            style={{
              background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
              boxShadow: '0 3px 15px rgba(6,182,212,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 6px 25px rgba(6,182,212,0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 3px 15px rgba(6,182,212,0.3)'; e.currentTarget.style.transform = 'none'; }}
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
            Start
          </button>
        ) : (
          <button
            onClick={onStop}
            id="stop-monitoring-btn"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white text-[10px] font-bold transition-all duration-300 cursor-pointer active:scale-[0.97]"
            style={{
              background: 'linear-gradient(135deg, #f43f5e, #ec4899)',
              boxShadow: '0 3px 15px rgba(244,63,94,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
            Stop
          </button>
        )}
        <button
          onClick={onClear}
          id="clear-history-btn"
          className="px-2.5 py-1.5 rounded-lg text-slate-500 text-[10px] font-bold hover:text-slate-300 transition-all duration-200 cursor-pointer"
          style={{
            background: 'rgba(2,6,16,0.5)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;
