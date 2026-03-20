export function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value.toLocaleString();
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s`;
}

export function formatMetricValue(metric: string, value: number): string {
  switch (metric) {
    case "bounce_rate":
      return `${Math.round(value)}%`;
    case "visit_duration":
      return formatDuration(value);
    case "views_per_visit":
      return value.toFixed(2);
    default:
      return formatNumber(value);
  }
}

export function barWidth(value: number, maxValue: number): number {
  if (maxValue === 0) return 0;
  return Math.max((value / maxValue) * 100, 1);
}

// Period helpers
export type Period = "day" | "7d" | "30d" | "month" | "6mo" | "12mo" | "custom" | "realtime";

export function periodToDateRange(period: Period, date?: string): { from: Date; to: Date } {
  const now = new Date();
  const to = new Date(now);
  to.setHours(23, 59, 59, 999);

  switch (period) {
    case "realtime":
      return { from: new Date(now.getTime() - 5 * 60 * 1000), to: now };
    case "day":
      const dayStart = new Date(now);
      dayStart.setHours(0, 0, 0, 0);
      return { from: dayStart, to };
    case "7d":
      return { from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), to };
    case "30d":
      return { from: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), to };
    case "month":
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: monthStart, to };
    case "6mo":
      return { from: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000), to };
    case "12mo":
      return { from: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000), to };
    default:
      const dayStart2 = new Date(now);
      dayStart2.setHours(0, 0, 0, 0);
      return { from: dayStart2, to };
  }
}

export function periodLabel(period: Period): string {
  const map: Record<string, string> = {
    realtime: "Realtime",
    day: "Today",
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    month: "Month to Date",
    "6mo": "Last 6 months",
    "12mo": "Last 12 months",
  };
  return map[period] || "Today";
}
