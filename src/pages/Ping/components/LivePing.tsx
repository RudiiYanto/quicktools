import React from 'react';
import { getLatencyColor, getLatencyLabel } from '../utils';
import WaveAnimation from './WaveAnimation';

interface LivePingProps {
  currentPing: number;
  isConnected: boolean;
  isRunning: boolean;
}

const LivePing: React.FC<LivePingProps> = ({ currentPing, isConnected, isRunning }) => {
  const color = isConnected ? getLatencyColor(currentPing) : '#f43f5e';
  const label = isConnected ? getLatencyLabel(currentPing) : 'Offline';

  return (
    <div className="rounded-2xl flex flex-col items-center justify-center relative overflow-hidden h-full"
      style={{
        background: 'linear-gradient(160deg, rgba(15,23,42,0.7), rgba(10,15,30,0.9))',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)',
        minHeight: 0,
      }}>

      {/* Wave Animation Background */}
      <WaveAnimation isConnected={isConnected} isRunning={isRunning} currentPing={currentPing} />

      {/* Inner ambient glow */}
      <div className="absolute inset-0 transition-all duration-1000 pointer-events-none"
        style={{
          background: isRunning
            ? `radial-gradient(circle at 50% 40%, ${color}10, transparent 70%)`
            : 'transparent',
        }} />

      {/* Label */}
      <p className="text-[7px] font-extrabold text-slate-500 uppercase tracking-[0.25em] mb-2 relative z-10">
        Live Ping
      </p>

      {/* Main ping circle */}
      <div className="relative mb-2 z-10">
        {/* Pulsing outer rings */}
        {isRunning && isConnected && (
          <>
            <div className="absolute inset-[-12px] rounded-full pointer-events-none"
              style={{
                border: `1px solid ${color}15`,
                animation: 'ping 3s cubic-bezier(0,0,0.2,1) infinite',
              }} />
            <div className="absolute inset-[-7px] rounded-full pointer-events-none transition-all duration-700"
              style={{
                border: `1.5px solid ${color}20`,
                boxShadow: `0 0 20px ${color}10`,
                animation: 'pulse 2.5s ease-in-out infinite',
              }} />
          </>
        )}

        {/* Main circle */}
        <div className="relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500"
          style={{
            background: isRunning
              ? `radial-gradient(circle at 40% 35%, ${color}15, ${color}04)`
              : 'rgba(30,41,59,0.15)',
            border: `2px solid ${isRunning ? color + '30' : 'rgba(51,65,85,0.15)'}`,
            boxShadow: isRunning && isConnected
              ? `0 0 30px ${color}10, 0 0 60px ${color}05, inset 0 0 20px ${color}08`
              : 'inset 0 2px 10px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(12px)',
          }}>
          <div className="text-center">
            <span className="text-2xl font-black font-mono transition-all duration-300 block leading-none tracking-tight"
              style={{
                color: isRunning ? color : '#334155',
                textShadow: isRunning && isConnected ? `0 0 20px ${color}60, 0 2px 4px rgba(0,0,0,0.3)` : 'none',
              }}>
              {isRunning ? (isConnected ? currentPing : '—') : '—'}
            </span>
            <span className="block text-[8px] font-bold mt-0.5 tracking-wider"
              style={{ color: `${isRunning ? color : '#334155'}80` }}>
              ms
            </span>
          </div>
        </div>

        {/* Status dot */}
        {isRunning && (
          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full transition-all duration-300"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 8px ${color}90, 0 0 16px ${color}40`,
              animation: isConnected ? 'pulse 1.5s ease-in-out infinite' : 'none',
            }} />
        )}
      </div>

      {/* Status label */}
      <div className="px-3 py-0.5 rounded-full text-[9px] font-extrabold relative z-10 transition-all duration-500 tracking-wide"
        style={{
          backgroundColor: isRunning ? `${color}10` : 'rgba(30,41,59,0.15)',
          color: isRunning ? color : '#475569',
          border: `1px solid ${isRunning ? color + '25' : 'rgba(51,65,85,0.15)'}`,
          boxShadow: isRunning && isConnected ? `0 0 12px ${color}10` : 'none',
          backdropFilter: 'blur(8px)',
        }}>
        {isRunning ? label : 'Idle'}
      </div>
    </div>
  );
};

export default LivePing;
