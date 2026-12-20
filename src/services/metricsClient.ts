import {
  applyMetricsEvent,
  buildPublicSummary,
  createEmptyMetrics,
  type MetricsData,
  type MetricsEvent,
  type PublicMetricsSummary,
} from './metricsEngine';

const VISITOR_ID_KEY = 'bitflow-quest-visitor-id-v1';
const SESSION_VISIT_RECORDED_KEY = 'bitflow-quest-session-visited-v1';
const LOCAL_METRICS_KEY = 'bitflow-quest-local-metrics-v1';

const API_BASE = (import.meta.env.VITE_METRICS_API_URL as string | undefined) ?? '/api/metrics';

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return 'anonymous-visitor';
  }
}

function readLocalMetrics(): MetricsData {
  try {
    const raw = localStorage.getItem(LOCAL_METRICS_KEY);
    if (!raw) return createEmptyMetrics();
    const parsed = JSON.parse(raw) as Partial<MetricsData>;
    return {
      ...createEmptyMetrics(),
      ...parsed,
      modulePlays: { ...createEmptyMetrics().modulePlays, ...(parsed.modulePlays ?? {}) },
      moduleClears: { ...createEmptyMetrics().moduleClears, ...(parsed.moduleClears ?? {}) },
    };
  } catch {
    return createEmptyMetrics();
  }
}

function writeLocalMetrics(data: MetricsData): void {
  try {
    localStorage.setItem(LOCAL_METRICS_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchMetricsSummary(): Promise<PublicMetricsSummary> {
  try {
    const res = await fetch(API_BASE, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const json = (await res.json()) as PublicMetricsSummary;
      if (typeof json.totalVisits === 'number') {
        return json;
      }
    }
  } catch {
    // Fallback to local storage mode when statically hosted without API
  }
  return buildPublicSummary(readLocalMetrics(), 'local');
}

export async function recordMetricsEvent(event: MetricsEvent): Promise<PublicMetricsSummary> {
  // Always keep local copy updated as fallback
  const localUpdated = applyMetricsEvent(readLocalMetrics(), event);
  writeLocalMetrics(localUpdated);

  try {
    const res = await fetch(`${API_BASE}/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(event),
    });
    if (res.ok) {
      const json = (await res.json()) as PublicMetricsSummary;
      if (typeof json.totalVisits === 'number') {
        return json;
      }
    }
  } catch {
    // Fallback to local summary
  }

  return buildPublicSummary(localUpdated, 'local');
}

/**
 * Records a visit once per browser session (so in-app navigation doesn't double count,
 * while a new browser/tab session increments Total Visits and deduplicates Unique Visitors).
 */
export async function recordInitialVisitIfNeeded(): Promise<PublicMetricsSummary> {
  const visitorId = getOrCreateVisitorId();
  try {
    const alreadyRecorded = sessionStorage.getItem(SESSION_VISIT_RECORDED_KEY);
    if (alreadyRecorded) {
      return fetchMetricsSummary();
    }
    sessionStorage.setItem(SESSION_VISIT_RECORDED_KEY, '1');
  } catch {
    // Proceed even if sessionStorage unavailable
  }

  return recordMetricsEvent({ type: 'visit', visitorId });
}
