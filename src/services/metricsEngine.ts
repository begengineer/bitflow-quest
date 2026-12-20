import type { ModuleType } from '../types/game';

export interface MetricsData {
  totalVisits: number;
  uniqueVisitorIds: string[];
  dailyVisits: Record<string, number>; // YYYY-MM-DD -> count
  totalStageClears: number;
  modulePlays: Record<ModuleType, number>;
  moduleClears: Record<ModuleType, number>;
  updatedAt: string;
}

export interface PublicMetricsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  todayVisits: number;
  totalStageClears: number;
  modulePlays: Record<ModuleType, number>;
  moduleClears: Record<ModuleType, number>;
  last7Days: { date: string; label: string; visits: number }[];
  source: 'server' | 'local';
  updatedAt: string;
}

export type MetricsEvent =
  | { type: 'visit'; visitorId: string; dateKey?: string }
  | { type: 'stage_play'; moduleType: ModuleType }
  | { type: 'stage_clear'; moduleType: ModuleType };

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyMetrics(now = new Date()): MetricsData {
  return {
    totalVisits: 0,
    uniqueVisitorIds: [],
    dailyVisits: {},
    totalStageClears: 0,
    modulePlays: {
      'cpu-cycle': 0,
      logic: 0,
      routing: 0,
      subnet: 0,
    },
    moduleClears: {
      'cpu-cycle': 0,
      logic: 0,
      routing: 0,
      subnet: 0,
    },
    updatedAt: now.toISOString(),
  };
}

export function applyMetricsEvent(
  prev: MetricsData,
  event: MetricsEvent,
  now = new Date()
): MetricsData {
  const next: MetricsData = {
    ...prev,
    uniqueVisitorIds: [...prev.uniqueVisitorIds],
    dailyVisits: { ...prev.dailyVisits },
    modulePlays: { ...prev.modulePlays },
    moduleClears: { ...prev.moduleClears },
    updatedAt: now.toISOString(),
  };

  if (event.type === 'visit') {
    const key = event.dateKey ?? getDateKey(now);
    next.totalVisits += 1;
    next.dailyVisits[key] = (next.dailyVisits[key] ?? 0) + 1;
    if (event.visitorId && !next.uniqueVisitorIds.includes(event.visitorId)) {
      next.uniqueVisitorIds.push(event.visitorId);
    }
  } else if (event.type === 'stage_play') {
    next.modulePlays[event.moduleType] = (next.modulePlays[event.moduleType] ?? 0) + 1;
  } else if (event.type === 'stage_clear') {
    next.totalStageClears += 1;
    next.moduleClears[event.moduleType] = (next.moduleClears[event.moduleType] ?? 0) + 1;
  }

  return next;
}

export function buildPublicSummary(
  data: MetricsData,
  source: 'server' | 'local',
  now = new Date()
): PublicMetricsSummary {
  const todayKey = getDateKey(now);
  const last7Days: { date: string; label: string; visits: number }[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = getDateKey(d);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    last7Days.push({
      date: key,
      label,
      visits: data.dailyVisits[key] ?? 0,
    });
  }

  return {
    totalVisits: data.totalVisits,
    uniqueVisitors: data.uniqueVisitorIds.length,
    todayVisits: data.dailyVisits[todayKey] ?? 0,
    totalStageClears: data.totalStageClears,
    modulePlays: { ...data.modulePlays },
    moduleClears: { ...data.moduleClears },
    last7Days,
    source,
    updatedAt: data.updatedAt,
  };
}
