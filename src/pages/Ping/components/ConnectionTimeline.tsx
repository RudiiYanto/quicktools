import React, { useMemo, useState, useEffect } from 'react';
import type { PingResult, DisconnectionEvent } from '../types';

interface ConnectionTimelineProps {
  pingHistory: PingResult[];
  disconnections: DisconnectionEvent[];
  sessionStartTime: number;
  isRunning: boolean;
}

const ConnectionTimeline: React.FC<ConnectionTimelineProps> = ({ pingHistory, disconnections, sessionStartTime, isRunning }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isRunning) {
      intervalId = setInterval(() => setNow(Date.now()), 1000);
    }
    return () => { if (intervalId) clearInterval(intervalId); };
  }, [isRunning]);

  const segments = useMemo(() => {
    if (!isRunning || pingHistory.length === 0) return [];
    const totalDuration = now - sessionStartTime;
    if (totalDuration <= 0) return [];

    const segs: { start: number; end: number; type: 'up' | 'down' }[] = [];
    let prevEnd = sessionStartTime;
    const sorted = [...disconnections].sort((a, b) => a.startTime - b.startTime);
    for (const d of sorted) {
      if (d.startTime > prevEnd) segs.push({ start: prevEnd, end: d.startTime, type: 'up' });
      segs.push({ start: d.startTime, end: d.endTime || now, type: 'down' });
      prevEnd = d.endTime || now;
    }
    if (prevEnd < now) segs.push({ start: prevEnd, end: now, type: 'up' });

    return segs.map(s => ({ ...s, widthPercent: ((s.end - s.start) / totalDuration) * 100 }));
  }, [pingHistory, disconnections, sessionStartTime, isRunning, now]);

  const fmt = (ts: number) => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <div className="rounded-xl px-3 py-2 relative overflow-hidden shrink-0"
      style={{
        background: 'linear-gradient(160deg, rgba(15,23,42,0.7), rgba(10,15,30,0.9))',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
      {/* Accent */}
      <div className="absolute top-0 left-4 right-4 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.25), transparent)' }} />

      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded flex items-center justify-center"
            style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
            <svg className="w-2 h-2 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h2 className="text-[10px] font-bold text-slate-400 tracking-wide">Timeline</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1">
            <div className="w-2 h-1 rounded-sm" style={{ background: 'rgba(16,185,129,0.5)' }} />
            <span className="text-[7px] text-slate-500 font-semibold">Up</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-1 rounded-sm" style={{ background: 'rgba(244,63,94,0.5)' }} />
            <span className="text-[7px] text-slate-500 font-semibold">Down</span>
          </div>
        </div>
      </div>

      {segments.length === 0 ? (
        <div className="h-5 rounded-md flex items-center justify-center"
          style={{ background: 'rgba(2,6,16,0.5)', border: '1px solid rgba(255,255,255,0.03)' }}>
          <p className="text-[8px] text-slate-600 font-semibold">{isRunning ? 'Building...' : 'Idle'}</p>
        </div>
      ) : (
        <>
          <div className="flex items-center h-5 rounded-md overflow-hidden"
            style={{ background: 'rgba(2,6,16,0.5)', border: '1px solid rgba(255,255,255,0.03)' }}>
            {segments.map((seg, i) => (
              <div key={i}
                className="h-full relative transition-all duration-300"
                style={{
                  width: `${Math.max(seg.widthPercent, 0.5)}%`,
                  background: seg.type === 'up'
                    ? 'linear-gradient(180deg, rgba(16,185,129,0.4), rgba(16,185,129,0.1))'
                    : 'linear-gradient(180deg, rgba(244,63,94,0.45), rgba(244,63,94,0.15))',
                }}
                title={`${seg.type === 'up' ? '🟢 Up' : '🔴 Down'} ${fmt(seg.start)}—${fmt(seg.end)}`}
              >
                {seg.type === 'down' && (
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,rgba(244,63,94,0.12)_2px,rgba(244,63,94,0.12)_4px)]" />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[7px] text-slate-600 font-mono font-semibold">{fmt(sessionStartTime)}</span>
            <span className="text-[7px] text-slate-600 font-mono font-semibold">{fmt(Date.now())}</span>
          </div>
        </>
      )}
    </div>
  );
};

export default ConnectionTimeline;
