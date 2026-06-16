export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h ${minutes % 60}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function getLatencyColor(latency: number): string {
  if (latency <= 20) return '#10b981'; // green
  if (latency <= 50) return '#06b6d4'; // cyan
  if (latency <= 100) return '#f59e0b'; // amber
  if (latency <= 200) return '#f97316'; // orange
  return '#f43f5e'; // rose
}

export function getLatencyLabel(latency: number): string {
  if (latency <= 20) return 'Excellent';
  if (latency <= 50) return 'Good';
  if (latency <= 100) return 'Fair';
  if (latency <= 200) return 'Poor';
  return 'Bad';
}

export function getUptimeColor(percentage: number): string {
  if (percentage >= 99.9) return '#10b981';
  if (percentage >= 99) return '#06b6d4';
  if (percentage >= 95) return '#f59e0b';
  if (percentage >= 90) return '#f97316';
  return '#f43f5e';
}
