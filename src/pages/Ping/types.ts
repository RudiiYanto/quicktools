export interface PingResult {
  id: string;
  timestamp: number;
  latency: number; // ms
  status: 'success' | 'timeout' | 'error';
  host: string;
}

export interface DisconnectionEvent {
  id: string;
  startTime: number;
  endTime: number | null; // null if still disconnected
  duration: number; // ms
  pingsBefore: number;
  pingsAfter: number | null;
}

export interface PingStats {
  current: number;
  min: number;
  max: number;
  avg: number;
  jitter: number;
  packetLoss: number; // percentage
  totalPings: number;
  successPings: number;
  failedPings: number;
}

export interface UptimeInfo {
  startTime: number;
  currentUptime: number; // ms since last reconnect
  totalUptime: number; // ms total uptime
  totalDowntime: number; // ms total downtime
  uptimePercentage: number;
  longestUptime: number;
  longestDowntime: number;
}

export interface MonitorState {
  isRunning: boolean;
  isConnected: boolean;
  host: string;
  interval: number; // ms
  pingHistory: PingResult[];
  disconnections: DisconnectionEvent[];
  stats: PingStats;
  uptime: UptimeInfo;
  sessionStartTime: number;
}
