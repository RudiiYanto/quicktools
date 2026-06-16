import { useState, useCallback, useRef, useEffect } from 'react';
import type { MonitorState, PingResult, DisconnectionEvent, PingStats, UptimeInfo } from '../types';

const generateId = () => Math.random().toString(36).substring(2, 11);

const DEFAULT_STATS: PingStats = {
  current: 0,
  min: Infinity,
  max: 0,
  avg: 0,
  jitter: 0,
  packetLoss: 0,
  totalPings: 0,
  successPings: 0,
  failedPings: 0,
};

const DEFAULT_UPTIME: UptimeInfo = {
  startTime: 0,
  currentUptime: 0,
  totalUptime: 0,
  totalDowntime: 0,
  uptimePercentage: 100,
  longestUptime: 0,
  longestDowntime: 0,
};

const DEFAULT_STATE: MonitorState = {
  isRunning: false,
  isConnected: true,
  host: '8.8.8.8',
  interval: 1000,
  pingHistory: [],
  disconnections: [],
  stats: DEFAULT_STATS,
  uptime: DEFAULT_UPTIME,
  sessionStartTime: 0,
};

const API_URL = import.meta.env.VITE_API_URL || 'https://f7ac-113-212-162-99.ngrok-free.app';

// Detect if IP is a local/private network address
function isPrivateIP(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4 || parts.some(p => isNaN(Number(p)))) return false;
  const [a, b] = parts.map(Number);
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

// ─── BACKEND PING ───────────────────────────────────────────────
// Uses real ICMP ping via the backend server (most accurate)
async function backendPing(host: string): Promise<{ latency: number; status: 'success' | 'timeout' | 'error' }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${API_URL}/network/ping`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify({ host }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    if (res.ok && data.status === 'UP' && data.icmp_latency_ms !== null) {
      return { latency: Math.round(data.icmp_latency_ms), status: 'success' };
    }
    return { latency: 0, status: 'timeout' };
  } catch {
    return { latency: 0, status: 'error' };
  }
}

// ─── CLIENT-SIDE PING (for private/local IPs) ──────────────────
// Fast, single fetch-based TCP timing. Completes in <200ms typically.
// Note: Browser TCP values will be higher than ICMP by ~100-150ms
// due to TCP handshake + HTTP overhead. This is a browser limitation.
async function clientSidePing(host: string): Promise<{ latency: number; status: 'success' | 'timeout' | 'error' }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2000);
  const start = performance.now();

  try {
    await fetch(`http://${host}/`, {
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const latency = Math.round(performance.now() - start);
    return { latency: Math.max(latency, 1), status: 'success' };
  } catch {
    clearTimeout(timeoutId);
    const elapsed = performance.now() - start;

    // Aborted by our timeout → host unreachable
    if (controller.signal.aborted) {
      return { latency: 0, status: 'timeout' };
    }

    // Fast error (<500ms) = host reachable, TCP RST or connection refused
    // The elapsed time represents the network round-trip
    if (elapsed < 500) {
      return { latency: Math.max(Math.round(elapsed), 1), status: 'success' };
    }

    return { latency: 0, status: 'timeout' };
  }
}

// ─── SMART PING ROUTER ─────────────────────────────────────────
// Private IPs → client-side (fast, no ngrok delay, 1s interval works)
// Public IPs  → backend ICMP (accurate values matching terminal)
async function actualPing(host: string): Promise<{ latency: number; status: 'success' | 'timeout' | 'error' }> {
  if (isPrivateIP(host)) {
    // Private IPs: use client-side directly for speed
    // Going through ngrok would take 3-5s per request, breaking 1s intervals
    return clientSidePing(host);
  }

  // Public IPs: use backend ICMP for accurate results
  return backendPing(host);
}

export function usePingMonitor() {
  const [state, setState] = useState<MonitorState>(DEFAULT_STATE);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const uptimeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastConnectedTimeRef = useRef<number>(0);
  const currentDisconnectionRef = useRef<DisconnectionEvent | null>(null);
  const allPingsRef = useRef<PingResult[]>([]);
  const disconnectionsRef = useRef<DisconnectionEvent[]>([]);
  const statsRef = useRef<PingStats>({ ...DEFAULT_STATS });
  const sessionStartRef = useRef<number>(0);
  const wasConnectedRef = useRef<boolean>(true);
  const isPingingRef = useRef<boolean>(false);

  // Consecutive failures to trigger disconnection event
  const consecutiveFailsRef = useRef<number>(0);
  const DISCONNECT_THRESHOLD = 3;

  const calculateStats = useCallback((pings: PingResult[]): PingStats => {
    if (pings.length === 0) return { ...DEFAULT_STATS };

    const successPings = pings.filter(p => p.status === 'success');
    const failedPings = pings.filter(p => p.status !== 'success');
    const latencies = successPings.map(p => p.latency);

    if (latencies.length === 0) {
      return {
        current: 0,
        min: 0,
        max: 0,
        avg: 0,
        jitter: 0,
        packetLoss: (failedPings.length / pings.length) * 100,
        totalPings: pings.length,
        successPings: 0,
        failedPings: failedPings.length,
      };
    }

    const current = latencies[latencies.length - 1];
    const min = Math.min(...latencies);
    const max = Math.max(...latencies);
    const avg = Math.round((latencies.reduce((a, b) => a + b, 0) / latencies.length) * 10) / 10;

    // Calculate jitter (average difference between consecutive pings)
    let jitter = 0;
    if (latencies.length > 1) {
      let totalDiff = 0;
      for (let i = 1; i < latencies.length; i++) {
        totalDiff += Math.abs(latencies[i] - latencies[i - 1]);
      }
      jitter = Math.round((totalDiff / (latencies.length - 1)) * 10) / 10;
    }

    return {
      current,
      min,
      max,
      avg,
      jitter,
      packetLoss: Math.round((failedPings.length / pings.length) * 1000) / 10,
      totalPings: pings.length,
      successPings: successPings.length,
      failedPings: failedPings.length,
    };
  }, []);

  const calculateUptime = useCallback((): UptimeInfo => {
    const now = Date.now();
    const sessionStart = sessionStartRef.current;
    if (!sessionStart) return { ...DEFAULT_UPTIME };

    const totalSessionTime = now - sessionStart;
    let totalDowntime = 0;
    let longestDowntime = 0;
    let longestUptime = 0;

    const discs = disconnectionsRef.current;
    for (const d of discs) {
      const dur = d.endTime ? d.endTime - d.startTime : now - d.startTime;
      totalDowntime += dur;
      if (dur > longestDowntime) longestDowntime = dur;
    }

    // Calculate uptime segments
    let prevEnd = sessionStart;
    for (const d of discs) {
      const uptimeSegment = d.startTime - prevEnd;
      if (uptimeSegment > longestUptime) longestUptime = uptimeSegment;
      prevEnd = d.endTime || now;
    }
    const lastSegment = now - prevEnd;
    if (lastSegment > longestUptime) longestUptime = lastSegment;

    const totalUptime = totalSessionTime - totalDowntime;
    const currentUptime = currentDisconnectionRef.current
      ? 0
      : now - (lastConnectedTimeRef.current || sessionStart);

    return {
      startTime: sessionStart,
      currentUptime,
      totalUptime,
      totalDowntime,
      uptimePercentage: totalSessionTime > 0 ? Math.round((totalUptime / totalSessionTime) * 10000) / 100 : 100,
      longestUptime,
      longestDowntime,
    };
  }, []);

  const doPing = useCallback(async (host: string) => {
    // Prevent overlapping pings (if previous ping hasn't finished yet)
    if (isPingingRef.current) return;
    isPingingRef.current = true;

    try {
      const now = Date.now();
      const result = await actualPing(host);

      const pingResult: PingResult = {
        id: generateId(),
        timestamp: now,
        latency: result.latency,
        status: result.status,
        host,
      };

      allPingsRef.current = [...allPingsRef.current.slice(-499), pingResult];

      if (result.status !== 'success') {
        consecutiveFailsRef.current += 1;
      } else {
        consecutiveFailsRef.current = 0;
      }

      const isNowConnected = consecutiveFailsRef.current < DISCONNECT_THRESHOLD;

      // Transition: connected -> disconnected
      if (wasConnectedRef.current && !isNowConnected) {
        const disconnection: DisconnectionEvent = {
          id: generateId(),
          startTime: now - (DISCONNECT_THRESHOLD * 1000),
          endTime: null,
          duration: 0,
          pingsBefore: allPingsRef.current.length - DISCONNECT_THRESHOLD,
          pingsAfter: null,
        };
        currentDisconnectionRef.current = disconnection;
        disconnectionsRef.current = [...disconnectionsRef.current, disconnection];
      }

      // Transition: disconnected -> connected
      if (!wasConnectedRef.current && isNowConnected) {
        if (currentDisconnectionRef.current) {
          currentDisconnectionRef.current.endTime = now;
          currentDisconnectionRef.current.duration = now - currentDisconnectionRef.current.startTime;
          currentDisconnectionRef.current.pingsAfter = allPingsRef.current.length;
          disconnectionsRef.current = disconnectionsRef.current.map(d =>
            d.id === currentDisconnectionRef.current!.id ? { ...currentDisconnectionRef.current! } : d
          );
          currentDisconnectionRef.current = null;
          lastConnectedTimeRef.current = now;
        }
      }

      wasConnectedRef.current = isNowConnected;

      const newStats = calculateStats(allPingsRef.current);
      statsRef.current = newStats;

      setState(prev => ({
        ...prev,
        isConnected: isNowConnected,
        pingHistory: allPingsRef.current.slice(-100),
        disconnections: [...disconnectionsRef.current],
        stats: newStats,
        uptime: calculateUptime(),
      }));
    } finally {
      isPingingRef.current = false;
    }
  }, [calculateStats, calculateUptime]);

  const startMonitoring = useCallback((host: string, interval: number) => {
    // Clear any existing intervals
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (uptimeIntervalRef.current) clearInterval(uptimeIntervalRef.current);

    const now = Date.now();
    sessionStartRef.current = now;
    lastConnectedTimeRef.current = now;
    allPingsRef.current = [];
    disconnectionsRef.current = [];
    currentDisconnectionRef.current = null;
    consecutiveFailsRef.current = 0;
    wasConnectedRef.current = true;
    isPingingRef.current = false;
    statsRef.current = { ...DEFAULT_STATS };

    setState({
      isRunning: true,
      isConnected: true,
      host,
      interval,
      pingHistory: [],
      disconnections: [],
      stats: { ...DEFAULT_STATS },
      uptime: { ...DEFAULT_UPTIME, startTime: now },
      sessionStartTime: now,
    });

    // Start pinging
    doPing(host);
    intervalRef.current = setInterval(() => doPing(host), interval);

    // Update uptime every second
    uptimeIntervalRef.current = setInterval(() => {
      setState(prev => ({
        ...prev,
        uptime: calculateUptime(),
      }));
    }, 1000);
  }, [doPing, calculateUptime]);

  const stopMonitoring = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (uptimeIntervalRef.current) {
      clearInterval(uptimeIntervalRef.current);
      uptimeIntervalRef.current = null;
    }
    setState(prev => ({ ...prev, isRunning: false }));
  }, []);

  const clearHistory = useCallback(() => {
    allPingsRef.current = [];
    disconnectionsRef.current = [];
    currentDisconnectionRef.current = null;
    consecutiveFailsRef.current = 0;
    wasConnectedRef.current = true;
    isPingingRef.current = false;
    statsRef.current = { ...DEFAULT_STATS };
    const now = Date.now();
    sessionStartRef.current = now;
    lastConnectedTimeRef.current = now;

    setState(prev => ({
      ...prev,
      pingHistory: [],
      disconnections: [],
      stats: { ...DEFAULT_STATS },
      uptime: { ...DEFAULT_UPTIME, startTime: now },
      sessionStartTime: now,
    }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (uptimeIntervalRef.current) clearInterval(uptimeIntervalRef.current);
    };
  }, []);

  return {
    state,
    startMonitoring,
    stopMonitoring,
    clearHistory,
  };
}
