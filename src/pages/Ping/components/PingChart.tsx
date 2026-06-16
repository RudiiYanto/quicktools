import React, { useMemo } from 'react';
import type { PingResult } from '../types';

interface PingChartProps {
  pingHistory: PingResult[];
  isRunning: boolean;
}

const CHART_WIDTH = 800;
const CHART_HEIGHT = 200;
const PADDING = { top: 18, right: 16, bottom: 24, left: 42 };

const PingChart: React.FC<PingChartProps> = ({ pingHistory, isRunning }) => {
  const successPings = useMemo(() => pingHistory.filter(p => p.status === 'success'), [pingHistory]);
  const hasFailures = useMemo(() => pingHistory.some(p => p.status !== 'success'), [pingHistory]);
  const allFailed = useMemo(() => pingHistory.length > 0 && successPings.length === 0, [pingHistory, successPings]);

  const { points, vGridLines, hGridLines, areaPath, linePath } = useMemo(() => {
    if (successPings.length === 0) return { points: [], vGridLines: [], hGridLines: [], areaPath: '', linePath: '', maxLatency: 100 };

    const latencies = successPings.map(p => p.latency);
    const roundedMax = Math.ceil(Math.max(...latencies, 50) / 10) * 10;
    const innerW = CHART_WIDTH - PADDING.left - PADDING.right;
    const innerH = CHART_HEIGHT - PADDING.top - PADDING.bottom;

    const pts = successPings.map((ping, i) => ({
      x: PADDING.left + (i / Math.max(successPings.length - 1, 1)) * innerW,
      y: PADDING.top + (1 - ping.latency / roundedMax) * innerH,
      ping,
    }));

    const vLines = Array.from({ length: 9 }, (_, i) => ({
      x: PADDING.left + ((i + 1) / 10) * innerW
    }));

    const hLines = Array.from({ length: 4 }, (_, i) => {
      const value = Math.round((roundedMax / 4) * (i + 1));
      return { value, y: PADDING.top + (1 - value / roundedMax) * innerH };
    });

    let lp = '', ap = '';
    if (pts.length > 1) {
      lp = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const cx1 = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * 0.4;
        const cx2 = pts[i].x - (pts[i].x - pts[i - 1].x) * 0.4;
        lp += ` C ${cx1} ${pts[i - 1].y}, ${cx2} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
      }
      const bottomY = PADDING.top + innerH;
      ap = lp + ` L ${pts[pts.length - 1].x} ${bottomY} L ${pts[0].x} ${bottomY} Z`;
    }

    return { points: pts, vGridLines: vLines, hGridLines: hLines, areaPath: ap, linePath: lp, maxLatency: roundedMax };
  }, [successPings]);

  const failedMarkers = useMemo(() => {
    if (pingHistory.length === 0) return [];
    const innerW = CHART_WIDTH - PADDING.left - PADDING.right;
    return pingHistory
      .map((p, i) => p.status !== 'success' ? { x: PADDING.left + (i / Math.max(pingHistory.length - 1, 1)) * innerW, index: i } : null)
      .filter(Boolean) as { x: number; index: number }[];
  }, [pingHistory]);

  const isConnected = isRunning && successPings.length > 0 && pingHistory[pingHistory.length - 1]?.status === 'success';
  const avgLatency = successPings.length > 0 ? successPings.reduce((a, b) => a + b.latency, 0) / successPings.length : 0;
  const lossPercent = pingHistory.length > 0 ? (pingHistory.filter(p => p.status !== 'success').length / pingHistory.length) * 100 : 0;

  return (
    <div className="rounded-xl p-3 h-full flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(160deg, rgba(8,12,24,0.95), rgba(5,8,18,0.98))',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)',
      }}>

      {/* Animated top accent bar */}
      {isRunning && (
        <div className="absolute top-0 left-0 right-0 h-[1.5px]" style={{
          background: isConnected
            ? 'linear-gradient(90deg, transparent 5%, #06b6d4, #8b5cf6, transparent 95%)'
            : 'linear-gradient(90deg, transparent 5%, #f43f5e, transparent 95%)',
          boxShadow: isConnected ? '0 0 12px rgba(6,182,212,0.3)' : '0 0 12px rgba(244,63,94,0.3)',
        }} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-2 z-10 relative shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md flex items-center justify-center"
            style={{
              background: isRunning
                ? isConnected ? 'rgba(6,182,212,0.1)' : 'rgba(244,63,94,0.1)'
                : 'rgba(51,65,85,0.08)',
              border: `1px solid ${isRunning ? (isConnected ? 'rgba(6,182,212,0.2)' : 'rgba(244,63,94,0.2)') : 'rgba(51,65,85,0.1)'}`,
            }}>
            <svg className="w-2.5 h-2.5" style={{ color: isRunning ? (isConnected ? '#06b6d4' : '#f43f5e') : '#475569' }}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-[11px] font-bold text-slate-200">Ping Graph</h2>
            {isRunning && (
              <p className="text-[9px] font-semibold" style={{ color: isConnected ? '#67e8f9' : '#f43f5e' }}>
                {isConnected ? `Avg ${Math.round(avgLatency)}ms · ${lossPercent.toFixed(1)}% loss` : `${lossPercent.toFixed(0)}% packet loss`}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-[2px] rounded-full" style={{ background: 'linear-gradient(90deg, #06b6d4, #8b5cf6)' }} />
            <span className="text-[8px] text-slate-500 font-semibold">Latency</span>
          </div>
          {hasFailures && (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-rose-500 rounded-full" style={{ boxShadow: '0 0 4px rgba(244,63,94,0.5)' }} />
              <span className="text-[8px] text-slate-500 font-semibold">Failed</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex-1 min-h-0 rounded-lg overflow-hidden relative"
        style={{
          background: 'rgba(2,4,12,0.8)',
          border: `1px solid ${isRunning ? (isConnected ? 'rgba(6,182,212,0.1)' : 'rgba(244,63,94,0.1)') : 'rgba(30,41,59,0.15)'}`,
        }}>
        <div className="absolute inset-0">
          {/* DISCONNECTED overlay */}
          {isRunning && allFailed && (
            <div className="absolute inset-0 z-20 flex items-center justify-center"
              style={{ background: 'radial-gradient(ellipse at center, rgba(244,63,94,0.08), transparent 70%)' }}>
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <div className="absolute inset-[-15px] rounded-full border border-rose-500/10 animate-ping" style={{ animationDuration: '3s' }} />
                  <div className="absolute inset-[-8px] rounded-full border border-rose-500/15 animate-ping" style={{ animationDuration: '2s' }} />
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      background: 'radial-gradient(circle, rgba(244,63,94,0.15), rgba(244,63,94,0.04))',
                      border: '2px solid rgba(244,63,94,0.25)',
                      boxShadow: '0 0 30px rgba(244,63,94,0.12)',
                    }}>
                    <svg className="w-5 h-5 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M1 1l22 22" /><line x1="12" y1="20" x2="12.01" y2="20" />
                    </svg>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-rose-400 text-xs font-extrabold tracking-wider">CONNECTION LOST</p>
                  <p className="text-rose-500/40 text-[9px] mt-0.5 font-medium">{pingHistory.length} sent · 0 received</p>
                </div>
              </div>
            </div>
          )}

          <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pingAreaGradNew" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                <stop offset="40%" stopColor="#8b5cf6" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="pingLineGradNew" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
              <filter id="lineGlowNew" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="dotGlowNew" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <pattern id="redScanNew" width="8" height="8" patternUnits="userSpaceOnUse">
                <line x1="0" y1="8" x2="8" y2="0" stroke="rgba(244,63,94,0.05)" strokeWidth="1" />
              </pattern>
            </defs>

            {/* Vertical grid */}
            {vGridLines.map((l, i) => (
              <line key={`v${i}`} x1={l.x} y1={PADDING.top} x2={l.x} y2={CHART_HEIGHT - PADDING.bottom} stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
            ))}

            {/* Horizontal grid + labels */}
            {hGridLines.map(l => (
              <g key={`h${l.value}`}>
                <line x1={PADDING.left} y1={l.y} x2={CHART_WIDTH - PADDING.right} y2={l.y} stroke="rgba(255,255,255,0.025)" strokeDasharray="3 6" />
                <text x={PADDING.left - 6} y={l.y + 3} fill="rgba(255,255,255,0.18)" fontSize="8" textAnchor="end" fontFamily="ui-monospace,monospace" fontWeight="600">{l.value}</text>
              </g>
            ))}

            {/* Disconnected scan */}
            {isRunning && allFailed && (
              <rect x={PADDING.left} y={PADDING.top} width={CHART_WIDTH - PADDING.left - PADDING.right}
                height={CHART_HEIGHT - PADDING.top - PADDING.bottom} fill="url(#redScanNew)" opacity="0.8" />
            )}

            {/* Failed markers */}
            {failedMarkers.map((f, i) => (
              <g key={i}>
                <line x1={f.x} y1={PADDING.top} x2={f.x} y2={CHART_HEIGHT - PADDING.bottom}
                  stroke="rgba(244,63,94,0.15)" strokeWidth="1.5" strokeDasharray="4 4" />
                <circle cx={f.x} cy={(CHART_HEIGHT - PADDING.bottom) - 4} r="2" fill="#f43f5e" opacity="0.4">
                  <animate attributeName="opacity" values="0.4;0.15;0.4" dur="2s" repeatCount="indefinite" />
                </circle>
              </g>
            ))}

            {/* Area fill */}
            {areaPath && <path d={areaPath} fill="url(#pingAreaGradNew)" />}

            {/* Line */}
            {linePath && (
              <g filter="url(#lineGlowNew)">
                <path d={linePath} fill="none" stroke="url(#pingLineGradNew)" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}

            {/* Dots */}
            {points.map((p, i) => {
              const step = Math.max(Math.floor(points.length / 7), 1);
              if (i % step !== 0 && i !== points.length - 1) return null;
              const isLast = i === points.length - 1;
              return (
                <g key={i} filter="url(#dotGlowNew)">
                  <circle cx={p.x} cy={p.y} r={isLast ? 8 : 5} fill="#06b6d4" opacity={isLast ? 0.15 : 0.1} />
                  <circle cx={p.x} cy={p.y} r={isLast ? 4 : 2.5} fill="#a78bfa" opacity={isLast ? 0.3 : 0.2} />
                  <circle cx={p.x} cy={p.y} r={isLast ? 2 : 1.2} fill="#fff" opacity={isLast ? 1 : 0.8} />
                </g>
              );
            })}

            {/* Latest label */}
            {points.length > 0 && isConnected && (
              <g>
                <rect x={points[points.length-1].x - 20} y={points[points.length-1].y - 26}
                  width="40" height="16" rx="5" fill="rgba(6,182,212,0.15)" stroke="rgba(6,182,212,0.25)" strokeWidth="0.5" />
                <text x={points[points.length-1].x} y={points[points.length-1].y - 15}
                  fill="#67e8f9" fontSize="9" textAnchor="middle" fontFamily="ui-monospace,monospace" fontWeight="700">
                  {points[points.length-1].ping.latency}ms
                </text>
              </g>
            )}

            {/* Idle */}
            {!isRunning && points.length === 0 && (
              <text x={CHART_WIDTH/2} y={CHART_HEIGHT/2 - 5} fill="rgba(255,255,255,0.1)" fontSize="11" textAnchor="middle" fontFamily="Inter,sans-serif" fontWeight="600">
                Start monitoring to see graph
              </text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default PingChart;
