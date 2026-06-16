import React from 'react';
import type { PingStats } from '../types';

interface StatsCardsProps {
  stats: PingStats;
  isRunning: boolean;
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats, isRunning }) => {
  const cards = [
    { label: 'Min', value: isRunning && stats.min !== Infinity ? stats.min : '—', unit: 'ms', color: '#10b981', icon: '↓' },
    { label: 'Max', value: isRunning && stats.max > 0 ? stats.max : '—', unit: 'ms', color: '#f43f5e', icon: '↑' },
    { label: 'Avg', value: isRunning ? stats.avg : '—', unit: 'ms', color: '#06b6d4', icon: '≈' },
    { label: 'Jitter', value: isRunning ? stats.jitter : '—', unit: 'ms', color: '#f59e0b', icon: '~' },
    { label: 'Loss', value: isRunning ? stats.packetLoss : '—', unit: '%', color: stats.packetLoss > 5 ? '#f43f5e' : '#10b981', icon: '✕' },
    { label: 'Total', value: isRunning ? stats.totalPings : '—', unit: '', color: '#8b5cf6', icon: '#' },
  ];

  return (
    <div className="grid grid-cols-6 gap-1.5 shrink-0">
      {cards.map((card) => (
        <div key={card.label}
          className="relative overflow-hidden group cursor-default"
          style={{
            background: 'linear-gradient(160deg, rgba(15,23,42,0.6), rgba(10,15,30,0.85))',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '12px',
            padding: '6px 8px',
            transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
          }}>
          {/* Top glow line */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[1px] opacity-40 transition-all duration-500 group-hover:w-full group-hover:opacity-70"
            style={{ background: `linear-gradient(90deg, transparent, ${card.color}60, transparent)` }} />
          
          {/* Icon + Label */}
          <div className="flex items-center gap-1 mb-0.5">
            <span className="text-[8px] font-black w-3.5 h-3.5 rounded flex items-center justify-center"
              style={{ 
                color: `${card.color}90`, 
                background: `${card.color}10`,
                fontSize: '8px',
              }}>{card.icon}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.1em]"
              style={{ color: `${card.color}70` }}>{card.label}</span>
          </div>

          {/* Value */}
          <div className="flex items-baseline gap-0.5">
            <span className="text-base font-black font-mono leading-none tracking-tight transition-all duration-300"
              style={{ 
                color: card.color,
                textShadow: isRunning && card.value !== '—' ? `0 0 10px ${card.color}30` : 'none',
              }}>{card.value}</span>
            {card.unit && <span className="text-[8px] font-bold" style={{ color: `${card.color}50` }}>{card.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
