import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import type { GameCompletionPayload, StageMeta } from '../../types/game';
import { STAGE_LIST } from '../../data/stages';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useGameStore } from '../../store/useGameStore';
import { useMetricsStore } from '../../store/useMetricsStore';

interface StageShellProps {
  stage: StageMeta;
  children: (helpers: {
    usedHint: boolean;
    onComplete: (payload: GameCompletionPayload) => void;
  }) => React.ReactNode;
}

export function StageShell({ stage, children }: StageShellProps) {
  const { openWorld, openStage, recordStageResult, progress } = useGameStore();
  const trackStageClear = useMetricsStore((s) => s.trackStageClear);

  const [revealedHintCount, setRevealedHintCount] = useState(0);
  const [showStarsInfo, setShowStarsInfo] = useState(false);
  const [completion, setCompletion] = useState<GameCompletionPayload | null>(null);
  const [phase, setPhase] = useState<'playing' | 'quiz' | 'result'>('playing');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [resetSeed, setResetSeed] = useState(0);

  const usedHint = revealedHintCount > 0;
  const question = stage.reviewQuestions[0];

  const moduleStages = STAGE_LIST.filter((s) => s.moduleType === stage.moduleType);
  const worldStages = STAGE_LIST.filter((s) => s.world === stage.world);
  const currentWorldIdx = worldStages.findIndex((s) => s.id === stage.id);
  const nextStage = currentWorldIdx >= 0 ? worldStages[currentWorldIdx + 1] : undefined;

  const handleGameComplete = (payload: GameCompletionPayload) => {
    void trackStageClear(stage.moduleType);
    setCompletion(payload);
    setSelectedChoice(null);
    setQuizSubmitted(false);
    setPhase(question ? 'quiz' : 'result');
    if (!question) {
      const stars = recordStageResult({
        stageId: stage.id,
        metStar2: payload.metStar2,
        usedHint: payload.usedHint || usedHint,
        quizPassed: true,
        metricLabel: payload.metricLabel,
      });
      setEarnedStars(stars);
    }
  };

  const handleQuizSubmit = () => {
    if (selectedChoice === null || !question || !completion) return;
    setQuizSubmitted(true);
    const quizPassed = selectedChoice === question.correctIndex;
    const stars = recordStageResult({
      stageId: stage.id,
      metStar2: completion.metStar2,
      usedHint: completion.usedHint || usedHint,
      quizPassed,
      metricLabel: completion.metricLabel,
    });
    setEarnedStars(stars);
  };

  const handleReplay = () => {
    setCompletion(null);
    setPhase('playing');
    setSelectedChoice(null);
    setQuizSubmitted(false);
    setRevealedHintCount(0);
    setResetSeed((n) => n + 1);
  };

  const unlockedGlossary = GLOSSARY_TERMS.filter((t) => stage.unlockedTerms.includes(t.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
      {/* Compact Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openWorld(stage.world)}
            className="tactile-btn btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            一覧
          </button>

          {/* 1-click sibling stage switcher */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#D9D6CC] bg-white p-0.5">
            {moduleStages.map((s, idx) => {
              const active = s.id === stage.id;
              const cleared = Boolean(progress[s.id]?.cleared);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openStage(s.id)}
                  title={s.title}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#181C24] text-white'
                      : cleared
                        ? 'text-[#059669] hover:bg-[#ECFDF5]'
                        : 'text-[#64748B] hover:bg-[#F1EFE9]'
                  }`}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>

          <h1 className="text-sm font-black text-[#181C24] sm:text-base">{stage.title}</h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowStarsInfo((v) => !v)}
            className={`tactile-btn inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
              showStarsInfo
                ? 'border-[#D97706] bg-[#FFFBEB] text-[#B45309]'
                : 'border-[#D9D6CC] bg-white text-[#475569] hover:text-[#181C24]'
            }`}
          >
            <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" />
            ★条件
          </button>
          <button
            type="button"
            onClick={() => setRevealedHintCount((c) => Math.min(stage.hints.length, c + 1))}
            disabled={revealedHintCount >= stage.hints.length}
            className="tactile-btn inline-flex items-center gap-1 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-1.5 text-xs font-bold text-[#B45309] hover:bg-[#FEF3C7] disabled:opacity-50"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            ヒント ({revealedHintCount}/{stage.hints.length})
          </button>
          <button
            type="button"
            onClick={handleReplay}
            className="tactile-btn btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            リセット
          </button>
        </div>
      </div>

      {/* Ultra-compact Mission Strip */}
      <div className="paper-card mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5">
        <div className="flex items-baseline gap-2.5">
          <span className="shrink-0 rounded bg-[#181C24] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
            お題
          </span>
          <p className="text-xs font-bold leading-snug text-[#181C24] sm:text-sm">
            {stage.missionDescription}
          </p>
        </div>
        <div className="hidden flex-wrap gap-1 lg:flex">
          {stage.examTopics.map((t) => (
            <span
              key={t}
              className="rounded border border-[#E5E2D9] bg-[#FAF9F5] px-2 py-0.5 text-[10px] font-semibold text-[#64748B]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Collapsible Star Conditions */}
      <AnimatePresence>
        {showStarsInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 grid gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#78350F] sm:grid-cols-3">
              <div><strong>★1：</strong>{stage.clearConditions.star1}</div>
              <div><strong>★2：</strong>{stage.clearConditions.star2}</div>
              <div><strong>★3：</strong>{stage.clearConditions.star3}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Hints */}
      <AnimatePresence>
        {revealedHintCount > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#78350F]">
              <div className="mb-1 flex items-center gap-1.5 font-extrabold text-[#B45309]">
                <Lightbulb className="h-3.5 w-3.5" />
                ヒント（ヒント使用時は最大★2）
              </div>
              <ul className="list-disc space-y-0.5 pl-4">
                {stage.hints.slice(0, revealedHintCount).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Interactive Game Workbench */}
      <div key={`${stage.id}-${resetSeed}`} className="mt-4">
        {children({ usedHint, onComplete: handleGameComplete })}
      </div>

      {/* FE Confirmation Quiz & Result Modal */}
      <AnimatePresence>
        {(phase === 'quiz' || phase === 'result') && completion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C24]/55 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.96, y: 8, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="ink-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6"
            >
              {phase === 'quiz' && question && (
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#059669]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    演習クリア（{completion.metricLabel}）
                  </div>
                  <h2 className="mt-3 text-lg font-black text-[#181C24]">
                    仕上げの1問：基本情報技術者試験 定着チェック
                  </h2>
                  <p className="text-[11px] font-semibold text-[#64748B]">{question.examRef}</p>

                  <div className="mt-3 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 text-sm font-bold leading-relaxed text-[#181C24]">
                    {question.question}
                  </div>

                  <div className="mt-3 space-y-2">
                    {question.choices.map((choice, idx) => {
                      const isSelected = selectedChoice === idx;
                      const isCorrect = idx === question.correctIndex;
                      let cls =
                        'border-[#D9D6CC] bg-white text-[#181C24] hover:border-[#181C24]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                        } else if (isSelected && !isCorrect) {
                          cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#9F1239]';
                        } else {
                          cls = 'border-[#E5E2D9] bg-[#FAF9F5] text-[#94A3B8]';
                        }
                      } else if (isSelected) {
                        cls = 'border-[#181C24] bg-[#181C24] text-white';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setSelectedChoice(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition sm:text-sm ${cls}`}
                        >
                          <span>
                            <span className="mr-2 font-mono opacity-75">
                              {['ア', 'イ', 'ウ', 'エ'][idx]}.
                            </span>
                            {choice}
                          </span>
                          {quizSubmitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                          )}
                          {quizSubmitted && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-[#E11D48]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="mt-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#334155]">
                      <div className="mb-1 font-extrabold text-[#181C24]">
                        {selectedChoice === question.correctIndex ? '正解！知識が定着しました' : '解説を確認しよう'}
                      </div>
                      {question.explanation}
                    </div>
                  )}

                  <div className="mt-5 flex justify-end">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        disabled={selectedChoice === null}
                        onClick={handleQuizSubmit}
                        className="tactile-btn btn-primary rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-40"
                      >
                        回答を確定する
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPhase('result')}
                        className="tactile-btn btn-emerald inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold"
                      >
                        結果を見る
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {phase === 'result' && (
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#181C24] bg-[#FEF3C7] text-[#B45309]">
                    <Award className="h-6 w-6" />
                  </div>
                  <h2 className="mt-2.5 text-xl font-black text-[#181C24]">STAGE CLEAR</h2>
                  <p className="mt-0.5 text-xs font-semibold text-[#64748B]">
                    {completion.metricLabel}
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-2.5">
                    {[1, 2, 3].map((n) => (
                      <motion.div
                        key={n}
                        initial={{ scale: 0, rotate: -15 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: n * 0.1, type: 'spring' }}
                      >
                        <Star
                          className={`h-10 w-10 ${
                            n <= earnedStars
                              ? 'fill-[#D97706] text-[#B45309]'
                              : 'text-[#E2DFD5]'
                          }`}
                        />
                      </motion.div>
                    ))}
                  </div>

                  {unlockedGlossary.length > 0 && (
                    <div className="mt-5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-left">
                      <div className="text-[11px] font-extrabold text-[#065F46]">
                        用語図鑑が解放されました
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {unlockedGlossary.map((g) => (
                          <span
                            key={g.id}
                            className="rounded-md border border-[#A7F3D0] bg-white px-2 py-0.5 text-xs font-bold text-[#065F46]"
                          >
                            {g.term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="tactile-btn btn-secondary rounded-xl px-4 py-2 text-xs font-bold"
                    >
                      もう一度プレイ
                    </button>
                    <button
                      type="button"
                      onClick={() => openWorld(stage.world)}
                      className="tactile-btn btn-secondary rounded-xl px-4 py-2 text-xs font-bold"
                    >
                      マップへ戻る
                    </button>
                    {nextStage && (
                      <button
                        type="button"
                        onClick={() => openStage(nextStage.id)}
                        className="tactile-btn btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        次のステージへ
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
