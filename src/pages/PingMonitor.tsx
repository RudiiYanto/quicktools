import { useUsageLimit } from '../hooks/useUsageLimit';
import UsageBadge from '../components/UsageBadge';
import UpgradeModal from '../components/UpgradeModal';
import ControlPanel from './Ping/components/ControlPanel';
import LivePing from './Ping/components/LivePing';
import StatsCards from './Ping/components/StatsCards';
import UptimeCard from './Ping/components/UptimeCard';
import PingChart from './Ping/components/PingChart';
import ConnectionTimeline from './Ping/components/ConnectionTimeline';
import DisconnectionLog from './Ping/components/DisconnectionLog';
import PingHistoryTable from './Ping/components/PingHistoryTable';
import { usePingMonitor } from './Ping/hooks/usePingMonitor';

export default function PingMonitor() {
  const { state, startMonitoring, stopMonitoring, clearHistory } = usePingMonitor();
  const { remaining, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('ping-monitor');

  const handleStart = (host: string, interval: number) => {
    if (!state.isRunning) {
      if (!trackUsage()) return;
    }
    startMonitoring(host, interval);
  };

  return (
    <div className="flex flex-col overflow-hidden relative"
      style={{
        background: '#030712',
        height: 'calc(100vh - 4rem)',
        maxHeight: 'calc(100dvh - 4rem)',
      }}>

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.06), transparent 70%)' }} />
        <div className="absolute top-1/2 -left-40 w-[400px] h-[400px] rounded-full blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.05), transparent 70%)' }} />
      </div>

      {/* ═══ Dashboard Content ═══ */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col gap-2 p-2 sm:p-3 max-w-[1600px] w-full mx-auto">

        {/* ═══ Top Bar: Controls ═══ */}
        <div className="shrink-0 flex items-center gap-2.5 px-1">
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <div className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                  boxShadow: '0 2px 8px rgba(6,182,212,0.25)',
                }}>
                <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              {state.isRunning && (
                <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border-[1.5px] border-[#030712] ${state.isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
              )}
            </div>
            <h1 className="text-[12px] font-extrabold tracking-tight hidden sm:block">
              <span className="text-white">Ping</span>
              <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent ml-0.5">Monitor</span>
            </h1>
          </div>
          <div className="w-px h-4 bg-slate-700/30 shrink-0" />
          <div className="flex-1 min-w-0">
            <ControlPanel
              isRunning={state.isRunning}
              onStart={handleStart}
              onStop={stopMonitoring}
              onClear={clearHistory}
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:block">
              <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
            </div>
            {state.isRunning ? (
              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                state.isConnected ? 'text-emerald-300 border border-emerald-500/20' : 'text-rose-300 border border-rose-500/20'
              }`} style={{ background: state.isConnected ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)' }}>
                <span className="relative flex h-1.5 w-1.5">
                  <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${state.isConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-500 animate-pulse'}`} style={{ animationDuration: '2s' }} />
                  <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${state.isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                </span>
                {state.isConnected ? 'Online' : 'Offline'}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold text-slate-500 border border-slate-700/30"
                style={{ background: 'rgba(30,41,59,0.3)' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                Idle
              </div>
            )}
          </div>
        </div>

        {/* ═══ ROW 1: 1 big card (LivePing) + 3 small cards ═══ */}
        <div className="shrink-0 grid grid-cols-12 gap-2" style={{ height: '40%' }}>
          {/* Big card — LivePing */}
          <div className="col-span-3 min-h-0">
            <LivePing
              currentPing={state.stats.current}
              isConnected={state.isConnected}
              isRunning={state.isRunning}
            />
          </div>

          {/* 3 smaller cards */}
          <div className="col-span-3 min-h-0">
            <PingHistoryTable
              pingHistory={state.pingHistory}
              isRunning={state.isRunning}
            />
          </div>
          <div className="col-span-3 min-h-0">
            <UptimeCard
              uptime={state.uptime}
              isRunning={state.isRunning}
              disconnectionCount={state.disconnections.length}
            />
          </div>
          <div className="col-span-3 min-h-0">
            <DisconnectionLog
              disconnections={state.disconnections}
              isRunning={state.isRunning}
            />
          </div>
        </div>

        {/* ═══ ROW 2: Full-width chart area ═══ */}
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          {/* Stats row */}
          <StatsCards stats={state.stats} isRunning={state.isRunning} />

          {/* Chart — fills remaining */}
          <div className="flex-1 min-h-0">
            <PingChart pingHistory={state.pingHistory} isRunning={state.isRunning} />
          </div>
        </div>

        {/* ═══ Bottom bar: Timeline ═══ */}
        <ConnectionTimeline
          pingHistory={state.pingHistory}
          disconnections={state.disconnections}
          sessionStartTime={state.sessionStartTime}
          isRunning={state.isRunning}
        />
      </div>

      <UpgradeModal show={showUpgrade} onClose={closeUpgrade} toolName="Ping Monitor" dailyLimit={dailyLimit} />
    </div>
  );
}
