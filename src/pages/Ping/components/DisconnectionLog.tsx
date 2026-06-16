import React, { useState, useEffect } from 'react';
import type { DisconnectionEvent } from '../types';
import { formatTime, formatDuration } from '../utils';

interface DisconnectionLogProps {
  disconnections: DisconnectionEvent[];
  isRunning: boolean;
}

const DisconnectionLog: React.FC<DisconnectionLogProps> = ({ disconnections, isRunning }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isRunning) {
      intervalId = setInterval(() => setNow(Date.now()), 1000);
    }
    return () => { if (intervalId) clearInterval(intervalId); };
  }, [isRunning]);

  const sorted = [...disconnections].reverse();

  return (
    <div className="rounded-xl p-3 flex flex-col h-full relative overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, rgba(15,23,42,0.7), rgba(10,15,30,0.9))',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
      {/* Accent */}
      <div className="absolute top-0 left-3 right-3 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(244,63,94,0.25), transparent)' }} />

      <div className="flex items-center justify-between mb-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded flex items-center justify-center"
            style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.15)' }}>
            <svg className="w-2 h-2 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2 className="text-[10px] font-bold text-slate-300 tracking-wide">Disconnections</h2>
        </div>
        {disconnections.length > 0 && (
          <span className="px-1.5 py-0.5 text-[8px] font-extrabold rounded-full"
            style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.15)' }}>
            {disconnections.length}x
          </span>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-slate-500">
          <div className="text-center">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1.5"
              style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.1)' }}>
              <svg className="w-3.5 h-3.5 text-emerald-500/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-[9px] font-semibold">{isRunning ? 'No drops ✓' : 'Idle'}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5 overflow-y-auto flex-1 min-h-0 pr-0.5">
          {sorted.map((disc, i) => (
            <div key={disc.id} className="rounded-lg p-2 text-[9px]"
              style={{
                background: 'rgba(2,6,16,0.5)',
                border: `1px solid ${disc.endTime ? 'rgba(255,255,255,0.04)' : 'rgba(244,63,94,0.12)'}`,
              }}>
              <div className="flex items-center justify-between mb-1">
                <span className={`font-extrabold text-[8px] tracking-wide ${disc.endTime ? 'text-amber-400' : 'text-rose-400'}`}>
                  {disc.endTime ? '✓ Resolved' : '● Active'}
                </span>
                <span className="text-slate-600 font-mono text-[7px] font-bold">#{disconnections.length - i}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[8px]">
                <span className="text-rose-400 font-mono font-bold">{formatTime(disc.startTime)}</span>
                <span className="text-slate-600">→</span>
                <span className="text-emerald-400 font-mono font-bold">{disc.endTime ? formatTime(disc.endTime) : '—'}</span>
                <span className="text-slate-600 ml-auto">·</span>
                <span className="text-amber-400 font-mono font-bold">{disc.endTime ? formatDuration(disc.duration) : formatDuration(now - disc.startTime)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DisconnectionLog;
