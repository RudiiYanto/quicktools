import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import LivePing from './components/LivePing';
import StatsCards from './components/StatsCards';
import UptimeCard from './components/UptimeCard';
import PingChart from './components/PingChart';
import ConnectionTimeline from './components/ConnectionTimeline';
import DisconnectionLog from './components/DisconnectionLog';
import PingHistoryTable from './components/PingHistoryTable';
import { usePingMonitor } from './hooks/usePingMonitor';

function App() {
  const { state, startMonitoring, stopMonitoring, clearHistory } = usePingMonitor();

  return (
    <div className="flex flex-col h-screen max-h-[100dvh] font-sans overflow-hidden relative"
      style={{ background: '#030712' }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.06), transparent 70%)' }} />
        <div className="absolute top-1/2 -left-40 w-[400px] h-[400px] rounded-full blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.05), transparent 70%)' }} />
        <div className="absolute -bottom-40 right-1/4 w-[450px] h-[450px] rounded-full blur-[110px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.04), transparent 70%)' }} />
      </div>

      <Header isRunning={state.isRunning} isConnected={state.isConnected} />

      <main className="relative z-10 flex-1 min-h-0 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-3 pt-1">
        <div className="h-full grid grid-cols-12 gap-3">

          {/* Left Sidebar */}
          <div className="col-span-2 flex flex-col gap-3 min-h-0">
            <ControlPanel
              isRunning={state.isRunning}
              onStart={startMonitoring}
              onStop={stopMonitoring}
              onClear={clearHistory}
            />
            <LivePing
              currentPing={state.stats.current}
              isConnected={state.isConnected}
              isRunning={state.isRunning}
            />
          </div>

          {/* Center */}
          <div className="col-span-6 flex flex-col gap-3 min-h-0">
            <StatsCards stats={state.stats} isRunning={state.isRunning} />
            <div className="flex-1 min-h-0">
              <PingChart pingHistory={state.pingHistory} isRunning={state.isRunning} />
            </div>
            <ConnectionTimeline
              pingHistory={state.pingHistory}
              disconnections={state.disconnections}
              sessionStartTime={state.sessionStartTime}
              isRunning={state.isRunning}
            />
          </div>

          {/* Right Sidebar */}
          <div className="col-span-4 flex flex-col gap-3 min-h-0">
            <div className="flex-1 min-h-0">
              <PingHistoryTable
                pingHistory={state.pingHistory}
                isRunning={state.isRunning}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <UptimeCard
                uptime={state.uptime}
                isRunning={state.isRunning}
                disconnectionCount={state.disconnections.length}
              />
              <DisconnectionLog
                disconnections={state.disconnections}
                isRunning={state.isRunning}
              />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
