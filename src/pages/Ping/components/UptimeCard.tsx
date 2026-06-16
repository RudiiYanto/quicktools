import React from 'react';
import type { UptimeInfo } from '../types';
import { formatDuration, getUptimeColor } from '../utils';

interface UptimeCardProps {
  uptime: UptimeInfo;
  isRunning: boolean;
  disconnectionCount: number;
}

const UptimeCard: React.FC<UptimeCardProps> = ({ uptime, isRunning, disconnectionCount }) => {
  const percentage = uptime.uptimePercentage;
  const color = getUptimeColor(percentage);
  const circumference = 2 * Math.PI * 28;
  const dashOffset = circumference - (circumference * (isRunning ? percentage : 0)) / 100;

  const rows = [
    { label: 'Current', value: isRunning ? formatDuration(uptime.currentUptime) : '—', color: '#10b981' },
    { label: 'Total Up', value: isRunning ? formatDuration(uptime.totalUptime) : '—', color: '#06b6d4' },
    { label: 'Downtime', value: isRunning ? formatDuration(uptime.totalDowntime) : '—', color: '#f43f5e' },
    { label: 'Drops', value: isRunning ? `${disconnectionCount}x` : '—', color: disconnectionCount > 0 ? '#f59e0b' : '#10b981' },
  ];

  return (
    <div className="rounded-xl p-3 h-full flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, rgba(15,23,42,0.7), rgba(10,15,30,0.9))',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
      {/* Accent */}
      <div className="absolute top-0 left-3 right-3 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.25), transparent)' }} />

      <div className="flex items-center gap-1.5 mb-2 shrink-0">
        <div className="w-4 h-4 rounded flex items-center justify-center"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
          <svg className="w-2 h-2 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h2 className="text-[10px] font-bold text-slate-300 tracking-wide">Uptime</h2>
      </div>

      {/* Gauge centered */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-0">
        <div className="relative mb-2">
          <svg width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(51,65,85,0.06)" strokeWidth="3" />
            <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={dashOffset}
              transform="rotate(-90 32 32)" className="transition-all duration-1000 ease-out"
              style={{ filter: `drop-shadow(0 0 6px ${color}35)` }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[15px] font-black font-mono leading-none"
              style={{ color, textShadow: `0 0 10px ${color}25` }}>
              {isRunning ? percentage : '—'}
            </span>
            <span className="text-[7px] text-slate-500 mt-0.5 font-bold">{isRunning ? '% up' : 'idle'}</span>
          </div>
        </div>

        {/* Stats rows */}
        <div className="w-full space-y-1">
          {rows.map(row => (
            <div key={row.label} className="flex justify-between items-center text-[9px] px-1">
              <span className="text-slate-500 font-semibold">{row.label}</span>
              <span className="font-bold font-mono" style={{ color: row.color }}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UptimeCard;
