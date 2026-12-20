import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StageProgress, WorldId } from '../types/game';
import { getStageMeta } from '../data/stages';
import { useMetricsStore } from './useMetricsStore';

export type AppView = 'home' | 'world' | 'stage' | 'glossary';

interface GameStoreState {
  view: AppView;
  selectedWorld: WorldId;
  activeStageId: string | null;
  progress: Record<string, StageProgress>;
  unlockedTermIds: string[];

  goHome: () => void;
  openWorld: (world: WorldId) => void;
  openStage: (stageId: string) => void;
  openGlossary: () => void;
  recordStageResult: (params: {
    stageId: string;
    metStar2: boolean;
    usedHint: boolean;
    quizPassed: boolean;
    metricLabel: string;
  }) => number;
  resetAllProgress: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      view: 'home',
      selectedWorld: 'architecture',
      activeStageId: null,
      progress: {},
      unlockedTermIds: ['pc', 'mac-l2switch'],

      goHome: () => set({ view: 'home', activeStageId: null }),

      openWorld: (world) => set({ view: 'world', selectedWorld: world, activeStageId: null }),

      openStage: (stageId) => {
        const meta = getStageMeta(stageId);
        if (meta) {
          void useMetricsStore.getState().trackStagePlay(meta.moduleType);
        }
        set({
          view: 'stage',
          activeStageId: stageId,
          selectedWorld: meta?.world ?? get().selectedWorld,
        });
      },

      openGlossary: () => set({ view: 'glossary', activeStageId: null }),

      recordStageResult: ({ stageId, metStar2, usedHint, quizPassed, metricLabel }) => {
        const meta = getStageMeta(stageId);
        let earnedStars: 1 | 2 | 3 = 1;
        if (metStar2) earnedStars = 2;
        if (metStar2 && !usedHint && quizPassed) earnedStars = 3;

        const prev = get().progress[stageId];
        const bestStars = Math.max(prev?.stars ?? 0, earnedStars) as 0 | 1 | 2 | 3;

        const unlockedSet = new Set(get().unlockedTermIds);
        meta?.unlockedTerms.forEach((t) => unlockedSet.add(t));

        set({
          progress: {
            ...get().progress,
            [stageId]: {
              cleared: true,
              stars: bestStars,
              bestMetric: metricLabel,
              quizPassed: Boolean(prev?.quizPassed || quizPassed),
              attempts: (prev?.attempts ?? 0) + 1,
            },
          },
          unlockedTermIds: Array.from(unlockedSet),
        });

        return earnedStars;
      },

      resetAllProgress: () =>
        set({
          progress: {},
          unlockedTermIds: ['pc', 'mac-l2switch'],
        }),
    }),
    {
      name: 'bitflow-quest-progress-v1',
      partialize: (state) => ({
        progress: state.progress,
        unlockedTermIds: state.unlockedTermIds,
      }),
    }
  )
);
