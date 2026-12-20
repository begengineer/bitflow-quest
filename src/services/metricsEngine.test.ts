import { describe, expect, it } from 'vitest';
import {
  applyMetricsEvent,
  buildPublicSummary,
  createEmptyMetrics,
} from './metricsEngine';

describe('metricsEngine', () => {
  it('counts total visits and deduplicates unique visitors accurately', () => {
    const now = new Date('2026-12-20T15:00:00+09:00');
    let data = createEmptyMetrics(now);

    data = applyMetricsEvent(data, { type: 'visit', visitorId: 'user-a', dateKey: '2026-12-20' }, now);
    data = applyMetricsEvent(data, { type: 'visit', visitorId: 'user-a', dateKey: '2026-12-20' }, now);
    data = applyMetricsEvent(data, { type: 'visit', visitorId: 'user-b', dateKey: '2026-12-20' }, now);

    const summary = buildPublicSummary(data, 'server', now);
    expect(summary.totalVisits).toBe(3);
    expect(summary.uniqueVisitors).toBe(2);
    expect(summary.todayVisits).toBe(3);
    expect(summary.last7Days).toHaveLength(7);
    expect(summary.last7Days[6].visits).toBe(3);
  });

  it('tracks per-module plays and total stage clears', () => {
    const now = new Date('2026-12-20T15:00:00+09:00');
    let data = createEmptyMetrics(now);

    data = applyMetricsEvent(data, { type: 'stage_play', moduleType: 'cpu-cycle' }, now);
    data = applyMetricsEvent(data, { type: 'stage_play', moduleType: 'subnet' }, now);
    data = applyMetricsEvent(data, { type: 'stage_clear', moduleType: 'cpu-cycle' }, now);

    const summary = buildPublicSummary(data, 'local', now);
    expect(summary.modulePlays['cpu-cycle']).toBe(1);
    expect(summary.modulePlays.subnet).toBe(1);
    expect(summary.moduleClears['cpu-cycle']).toBe(1);
    expect(summary.totalStageClears).toBe(1);
  });
});
