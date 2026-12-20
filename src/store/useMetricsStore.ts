import { create } from 'zustand';
import type { ModuleType } from '../types/game';
import type { PublicMetricsSummary } from '../services/metricsEngine';
import {
  fetchMetricsSummary,
  recordInitialVisitIfNeeded,
  recordMetricsEvent,
} from '../services/metricsClient';

interface MetricsStoreState {
  summary: PublicMetricsSummary | null;
  loading: boolean;
  statsModalOpen: boolean;
  initialized: boolean;

  initVisit: () => Promise<void>;
  refresh: () => Promise<void>;
  trackStagePlay: (moduleType: ModuleType) => Promise<void>;
  trackStageClear: (moduleType: ModuleType) => Promise<void>;
  openStatsModal: () => void;
  closeStatsModal: () => void;
}

export const useMetricsStore = create<MetricsStoreState>((set, get) => ({
  summary: null,
  loading: false,
  statsModalOpen: false,
  initialized: false,

  initVisit: async () => {
    if (get().initialized) return;
    set({ initialized: true, loading: true });
    const summary = await recordInitialVisitIfNeeded();
    set({ summary, loading: false });
  },

  refresh: async () => {
    set({ loading: true });
    const summary = await fetchMetricsSummary();
    set({ summary, loading: false });
  },

  trackStagePlay: async (moduleType) => {
    const summary = await recordMetricsEvent({ type: 'stage_play', moduleType });
    set({ summary });
  },

  trackStageClear: async (moduleType) => {
    const summary = await recordMetricsEvent({ type: 'stage_clear', moduleType });
    set({ summary });
  },

  openStatsModal: () => {
    set({ statsModalOpen: true });
    void get().refresh();
  },

  closeStatsModal: () => set({ statsModalOpen: false }),
}));
