import React, { useMemo } from 'react';
import type { PingResult } from '../types';
import { formatTime, getLatencyColor } from '../utils';

interface PingHistoryTableProps {
  pingHistory: PingResult[];
  isRunning: boolean;
}

const PingHistoryTable: React.FC<PingHistoryTableProps> = ({ pingHistory, isRunning }) => {
  const recentPings = useMemo(() => [...pingHistory].reverse().slice(0, 100), [pingHistory]);

  return (
    <div className="rounded-xl p-3 h-full flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, rgba(15,23,42,0.7), rgba(10,15,30,0.9))',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
      {/* Accent */}
      <div className="absolute top-0 left-3 right-3 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.25), transparent)' }} />

      <div className="flex items-center justify-between mb-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
            <svg className="w-2 h-2 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </div>
          <h2 className="text-[10px] font-bold text-slate-300 tracking-wide">Ping Log</h2>
        </div>
        <span className="text-[8px] font-extrabold font-mono px-1.5 py-0.5 rounded-full"
          style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.15)' }}>
          {recentPings.length}
        </span>
      </div>

      {recentPings.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-slate-500">
          <p className="text-[9px] font-semibold">{isRunning ? 'Waiting...' : 'No data'}</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto min-h-0 pr-0.5">
          <table className="w-full">
            <thead className="sticky top-0 z-10">
              <tr style={{
                background: 'rgba(10,15,30,0.97)',
                backdropFilter: 'blur(8px)',
              }}>
                <th className="text-left text-[7px] font-extrabold text-slate-500 uppercase tracking-[0.12em] py-1 px-1.5 rounded-l-md">#</th>
                <th className="text-left text-[7px] font-extrabold text-slate-500 uppercase tracking-[0.12em] py-1 px-1.5">Time</th>
                <th className="text-right text-[7px] font-extrabold text-slate-500 uppercase tracking-[0.12em] py-1 px-1.5">Latency</th>
                <th className="text-center text-[7px] font-extrabold text-slate-500 uppercase tracking-[0.12em] py-1 px-1.5 rounded-r-md w-6">St</th>
              </tr>
            </thead>
            <tbody>
              {recentPings.map((ping, index) => (
                <tr key={ping.id} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors">
                  <td className="py-1 px-1.5 text-[9px] font-mono text-slate-600 font-semibold">{pingHistory.length - index}</td>
                  <td className="py-1 px-1.5 text-[9px] font-mono text-slate-400 font-medium">{formatTime(ping.timestamp)}</td>
                  <td className="py-1 px-1.5 text-right">
                    {ping.status === 'success' ? (
                      <span className="text-[9px] font-mono font-bold" style={{ color: getLatencyColor(ping.latency) }}>{ping.latency}ms</span>
                    ) : <span className="text-[9px] font-mono text-slate-600">—</span>}
                  </td>
                  <td className="py-1 px-1.5 text-center">
                    {ping.status === 'success' ? (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"
                        style={{ boxShadow: '0 0 4px rgba(16,185,129,0.5)' }} title="OK" />
                    ) : ping.status === 'timeout' ? (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400"
                        style={{ boxShadow: '0 0 4px rgba(245,158,11,0.5)' }} title="Timeout" />
                    ) : (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500"
                        style={{ boxShadow: '0 0 4px rgba(244,63,94,0.5)' }} title="Error" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PingHistoryTable;
