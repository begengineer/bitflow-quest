export type WorldId = 'architecture' | 'network';

export type ModuleType = 'cpu-cycle' | 'logic' | 'routing' | 'subnet';

export interface QuizQuestion {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  examRef: string; // e.g. "基本情報技術者 テクノロジ系（コンピュータ構成要素）"
}

export interface GlossaryTerm {
  id: string;
  term: string;
  reading: string;
  world: WorldId;
  category: string;
  shortDesc: string;
  detailDesc: string;
  examTip: string;
}

export interface StageClearConditions {
  star1: string;
  star2: string;
  star3: string;
}

export interface StageMeta {
  id: string;
  world: WorldId;
  moduleType: ModuleType;
  order: number;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3;
  examTopics: string[];
  missionDescription: string;
  clearConditions: StageClearConditions;
  hints: string[];
  reviewQuestions: QuizQuestion[];
  unlockedTerms: string[];
}

export interface StageProgress {
  cleared: boolean;
  stars: 0 | 1 | 2 | 3;
  bestMetric?: string;
  quizPassed: boolean;
  attempts: number;
}

export interface GameCompletionPayload {
  stageId: string;
  metStar2: boolean;
  usedHint: boolean;
  metricLabel: string;
}
