import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FastForward,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  evaluateCpuResult,
  formatAddress,
  formatInstruction,
  simulateCpuProgram,
  type CpuInstruction,
  type CpuOpCode,
  type CpuSnapshot,
  type CpuStageConfig,
} from '../../engines/cpu/cpuEngine';
import type { GameCompletionPayload } from '../../types/game';

interface Props {
  config: CpuStageConfig;
  usedHint: boolean;
  onComplete: (payload: GameCompletionPayload) => void;
}

const OP_META: Record<CpuOpCode, { short: string; color: string }> = {
  LOAD: { short: '読込', color: 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' },
  ADD: { short: '加算', color: 'border-[#059669] bg-[#ECFDF5] text-[#047857]' },
  SUB: { short: '減算', color: 'border-[#D97706] bg-[#FFFBEB] text-[#B45309]' },
  STORE: { short: '書戻', color: 'border-[#4F46E5] bg-[#EEF2FF] text-[#3730A3]' },
  HALT: { short: '停止', color: 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]' },
  NOP: { short: '空', color: 'border-[#94A3B8] bg-[#F8FAFC] text-[#475569]' },
};

export function CpuCycleGame({ config, usedHint, onComplete }: Props) {
  if (config.mode === 'manual-control') {
    return <CpuManualControlMode config={config} usedHint={usedHint} onComplete={onComplete} />;
  }
  return <CpuProgramMode config={config} usedHint={usedHint} onComplete={onComplete} />;
}

function CpuProgramMode({ config, usedHint, onComplete }: Props) {
  const dataCells = useMemo(
    () => config.initialMemory.filter((c) => c.kind === 'data'),
    [config.initialMemory]
  );

  const initialProgram: CpuInstruction[] = useMemo(() => {
    const arr: CpuInstruction[] = [];
    for (let i = 0; i < config.programSlots; i++) {
      const cell = config.initialMemory.find((c) => c.address === i);
      arr.push(cell?.instruction ? { ...cell.instruction } : { op: 'NOP', operand: null });
    }
    return arr;
  }, [config]);

  const [program, setProgram] = useState<CpuInstruction[]>(initialProgram);
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [snapshots, setSnapshots] = useState<CpuSnapshot[]>(() =>
    simulateCpuProgram(config.initialMemory, initialProgram, config.initialAcc ?? 0)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(850);
  const [hasRun, setHasRun] = useState(false);
  const [resultFeedback, setResultFeedback] = useState<{ passed: boolean; message: string } | null>(
    null
  );

  const current = snapshots[Math.min(stepIdx, snapshots.length - 1)];
  const activeInst = program[selectedSlot] ?? program[0];

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= snapshots.length - 1) {
      setIsPlaying(false);
      setResultFeedback(evaluateCpuResult(snapshots, config.targetCheck));
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((s) => Math.min(snapshots.length - 1, s + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, snapshots, speedMs, config.targetCheck]);

  const updateSlot = (idx: number, patch: Partial<CpuInstruction>) => {
    const next = program.map((inst, i) => {
      if (i !== idx) return inst;
      const updated = { ...inst, ...patch };
      if (updated.op === 'HALT' || updated.op === 'NOP') {
        updated.operand = null;
      } else if (updated.operand === null) {
        updated.operand = dataCells[0]?.address ?? 5;
      }
      return updated;
    });
    setProgram(next);
    setIsPlaying(false);
    setHasRun(false);
    setResultFeedback(null);
    setSnapshots(simulateCpuProgram(config.initialMemory, next, config.initialAcc ?? 0));
    setStepIdx(0);
  };

  const handleRun = () => {
    const trace = simulateCpuProgram(config.initialMemory, program, config.initialAcc ?? 0);
    setSnapshots(trace);
    setStepIdx(0);
    setHasRun(true);
    setResultFeedback(null);
    setIsPlaying(true);
  };

  const handleInstantFinish = () => {
    const trace = simulateCpuProgram(config.initialMemory, program, config.initialAcc ?? 0);
    setSnapshots(trace);
    setStepIdx(trace.length - 1);
    setHasRun(true);
    setIsPlaying(false);
    setResultFeedback(evaluateCpuResult(trace, config.targetCheck));
  };

  const usedInstructionCount = program.filter((p) => p.op !== 'NOP').length;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Left Column: Tactile Instruction Deck */}
      <div className="space-y-3 lg:col-span-4">
        <div className="paper-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black tracking-wide text-[#181C24]">
              1. 命令スロットをクリックして編集
            </h2>
            <span className="rounded bg-[#F1EFE9] px-2 py-0.5 font-mono text-[11px] font-bold text-[#475569]">
              {usedInstructionCount} 命令
            </span>
          </div>

          {/* Clickable Program Tape */}
          <div className="mt-2.5 space-y-1.5">
            {program.map((inst, idx) => {
              const isSelected = selectedSlot === idx;
              const isCurrentPc = current.pc === idx && current.phase !== 'HALTED';
              const meta = OP_META[inst.op];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedSlot(idx)}
                  className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2 text-left transition ${
                    isSelected
                      ? 'border-[#181C24] bg-[#FAF9F5] shadow-[0_2px_0_#181C24]'
                      : isCurrentPc
                        ? 'border-[#F59E0B] bg-[#FFFBEB]'
                        : 'border-[#E5E2D9] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-extrabold text-[#B45309]">
                      {formatAddress(idx)}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${meta.color}`}
                    >
                      {inst.op}
                    </span>
                    {inst.operand !== null && (
                      <span className="font-mono text-xs font-bold text-[#181C24]">
                        {formatAddress(inst.operand)}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-[#94A3B8]">
                    {isSelected ? '編集中' : meta.short}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tactile Keycap Palette for Selected Slot */}
          <div className="mt-3 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-3">
            <div className="text-[11px] font-extrabold text-[#475569]">
              番地 <span className="font-mono text-[#B45309]">{formatAddress(selectedSlot)}</span> の命令チップ
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {config.allowedOps.map((op) => {
                const selected = activeInst.op === op;
                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => updateSlot(selectedSlot, { op })}
                    className={`tactile-btn rounded-lg border-2 px-2 py-1.5 text-center transition ${
                      selected
                        ? 'border-[#181C24] bg-[#181C24] text-white shadow-[0_2px_0_#475569]'
                        : 'border-[#D9D6CC] bg-white text-[#181C24] shadow-[0_2px_0_#D9D6CC] hover:border-[#64748B]'
                    }`}
                  >
                    <div className="font-mono text-xs font-extrabold">{op}</div>
                    <div className={`text-[10px] ${selected ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}>
                      {OP_META[op].short}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeInst.op !== 'HALT' && activeInst.op !== 'NOP' && (
              <div className="mt-3 border-t border-[#E5E2D9] pt-2.5">
                <div className="text-[11px] font-extrabold text-[#475569]">
                  参照するデータ番地（右のRAMからもクリック可）
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {dataCells.map((cell) => {
                    const selected = activeInst.operand === cell.address;
                    return (
                      <button
                        key={cell.address}
                        type="button"
                        onClick={() => updateSlot(selectedSlot, { operand: cell.address })}
                        className={`tactile-btn rounded-lg border px-2 py-1 font-mono text-[11px] font-bold transition ${
                          selected
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#2563EB]'
                        }`}
                      >
                        {formatAddress(cell.address)}{' '}
                        <span className="font-sans text-[10px] opacity-85">
                          ({cell.value})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Primary Run Bar */}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleRun}
              className="tactile-btn btn-cobalt flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              実行して動きを見る
            </button>
            <button
              type="button"
              onClick={handleInstantFinish}
              title="最後まで一気に実行"
              className="tactile-btn btn-secondary inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-bold"
            >
              <FastForward className="h-3.5 w-3.5" />
              結果へ
            </button>
          </div>
        </div>

        {/* Result Banner */}
        {resultFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border-2 p-4 ${
              resultFeedback.passed
                ? 'border-[#059669] bg-[#ECFDF5]'
                : 'border-[#E11D48] bg-[#FFF1F2]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {resultFeedback.passed ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]" />
              )}
              <div className="flex-1">
                <div
                  className={`text-sm font-black ${
                    resultFeedback.passed ? 'text-[#065F46]' : 'text-[#9F1239]'
                  }`}
                >
                  {resultFeedback.passed ? 'ミッション成功！' : '惜しい！結果を確認しよう'}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  {resultFeedback.message}
                </p>
                {resultFeedback.passed && (
                  <button
                    type="button"
                    onClick={() =>
                      onComplete({
                        stageId: config.stageId,
                        metStar2: usedInstructionCount <= (config.star2MaxInstructions ?? 99),
                        usedHint,
                        metricLabel: `使用命令数：${usedInstructionCount} 命令（最終 ACC = ${current.acc}）`,
                      })
                    }
                    className="tactile-btn btn-emerald mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    確認クイズ＆リザルトへ
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Right Column: Interactive CPU Hardware Workbench */}
      <div className="space-y-3 lg:col-span-8">
        <CpuSchematicBoard
          snapshot={current}
          onPickDataAddress={(addr) => {
            if (activeInst.op !== 'HALT' && activeInst.op !== 'NOP') {
              updateSlot(selectedSlot, { operand: addr });
            }
          }}
        />

        {/* Step Scrubber & Live Narration */}
        <div className="paper-card rounded-2xl p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((s) => Math.max(0, s - 1));
                }}
                disabled={stepIdx === 0}
                className="tactile-btn btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                <SkipBack className="h-3.5 w-3.5" />
                戻る
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!hasRun) handleRun();
                  else if (stepIdx >= snapshots.length - 1) {
                    setStepIdx(0);
                    setIsPlaying(true);
                  } else setIsPlaying((p) => !p);
                }}
                className="tactile-btn btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? '一時停止' : '再生'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  const nextIdx = Math.min(snapshots.length - 1, stepIdx + 1);
                  setStepIdx(nextIdx);
                  if (nextIdx === snapshots.length - 1) {
                    setResultFeedback(evaluateCpuResult(snapshots, config.targetCheck));
                  }
                }}
                disabled={stepIdx >= snapshots.length - 1}
                className="tactile-btn btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                次へ
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              {[
                { label: '0.5x', ms: 1500 },
                { label: '1x', ms: 850 },
                { label: '2x', ms: 400 },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSpeedMs(s.ms)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-bold ${
                    speedMs === s.ms
                      ? 'bg-[#181C24] text-white'
                      : 'bg-[#F1EFE9] text-[#64748B] hover:text-[#181C24]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
              <span className="ml-1 font-mono text-xs font-bold text-[#64748B]">
                STEP {stepIdx}/{snapshots.length - 1}
              </span>
            </div>
          </div>

          <div className="mt-2.5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#181C24]">
            <span className="mr-2 inline-block rounded bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
              {current.phase}
            </span>
            {current.narration}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Stage 3: Manual Control Unit Challenge */
function CpuManualControlMode({ config, usedHint, onComplete }: Props) {
  const manualSteps = config.manualSteps ?? [];
  const program = useMemo(
    () =>
      config.initialMemory
        .filter((c) => c.kind === 'instruction' && c.instruction)
        .map((c) => c.instruction!),
    [config.initialMemory]
  );

  const fullTrace = useMemo(
    () => simulateCpuProgram(config.initialMemory, program, config.initialAcc ?? 0),
    [config.initialMemory, program, config.initialAcc]
  );

  const snapshotMap = useMemo(() => {
    const findIdx = (pred: (s: CpuSnapshot) => boolean, fallback: number) => {
      const idx = fullTrace.findIndex(pred);
      return idx >= 0 ? idx : fallback;
    };
    return [
      0,
      findIdx((s) => s.cycle === 1 && s.phase === 'FETCH_ADDR', 1),
      findIdx((s) => s.cycle === 1 && s.phase === 'FETCH_INST', 2),
      findIdx((s) => s.cycle === 1 && s.phase === 'EXEC_OP', 5),
      findIdx((s) => s.cycle === 2 && s.phase === 'FETCH_INST', 7),
      findIdx((s) => s.cycle === 2 && s.phase === 'EXEC_OP', 10),
      fullTrace.length - 1,
    ];
  }, [fullTrace]);

  const [stepNum, setStepNum] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentSnapshot = fullTrace[snapshotMap[Math.min(stepNum, snapshotMap.length - 1)]];
  const currentQuestion = manualSteps[stepNum];

  const handleChoose = (optId: string) => {
    if (!currentQuestion) return;
    const chosen = currentQuestion.options.find((o) => o.id === optId);
    if (!chosen) return;
    if (chosen.id === currentQuestion.correctActionId) {
      setWrongMsg(null);
      const nextStep = stepNum + 1;
      setStepNum(nextStep);
      if (nextStep >= manualSteps.length) setCompleted(true);
    } else {
      setMistakes((m) => m + 1);
      setWrongMsg(chosen.wrongReason);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-5">
        <div className="paper-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-[#2563EB]">
              STEP {Math.min(stepNum + 1, manualSteps.length)} / {manualSteps.length}
            </span>
            <span className="font-mono font-bold text-[#64748B]">ミス: {mistakes}回</span>
          </div>

          {!completed && currentQuestion ? (
            <>
              <h2 className="mt-2 text-sm font-extrabold leading-snug text-[#181C24]">
                {currentQuestion.prompt}
              </h2>
              <div className="mt-3 space-y-2">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChoose(opt.id)}
                    className="tactile-btn btn-secondary w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-bold leading-relaxed"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {wrongMsg && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs font-medium text-[#9F1239]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                  <span>{wrongMsg}</span>
                </div>
              )}
            </>
          ) : (
            <div className="mt-3 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#059669]" />
              <h3 className="mt-2 text-base font-black text-[#181C24]">制御装置サイクル完走！</h3>
              <p className="mt-1 text-xs text-[#475569]">
                ミス {mistakes} 回で LOAD → ADD → HALT（最終 ACC = 40）を正確に制御しました。
              </p>
              <button
                type="button"
                onClick={() =>
                  onComplete({
                    stageId: config.stageId,
                    metStar2: mistakes <= (config.star2MaxMistakes ?? 1),
                    usedHint,
                    metricLabel: `ミス回数：${mistakes} 回（全6マイクロ操作完走）`,
                  })
                }
                className="tactile-btn btn-emerald mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                確認クイズ＆リザルトへ
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="paper-card rounded-xl px-4 py-3 text-xs leading-relaxed text-[#334155]">
          <div className="mb-1 font-mono text-[10px] font-bold text-[#2563EB]">CPU 動作ログ</div>
          {currentSnapshot.narration}
        </div>
      </div>

      <div className="lg:col-span-7">
        <CpuSchematicBoard snapshot={currentSnapshot} />
      </div>
    </div>
  );
}

/** High-contrast Blueprint CPU + Bus + RAM Hardware Diagram */
function CpuSchematicBoard({
  snapshot,
  onPickDataAddress,
}: {
  snapshot: CpuSnapshot;
  onPickDataAddress?: (address: number) => void;
}) {
  const active = new Set(snapshot.bus.highlightComponents);

  return (
    <div className="paper-card rounded-2xl p-4">
      <div className="grid gap-3 md:grid-cols-12">
        {/* CPU Chip Box */}
        <div className="rounded-xl border-2 border-[#181C24] bg-[#FAF9F5] p-3.5 md:col-span-6">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#E2DFD5] pb-2">
            <span className="font-mono text-xs font-black tracking-wide text-[#181C24]">
              CPU（中央処理装置）
            </span>
            <span className="rounded bg-[#181C24] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              CYCLE {snapshot.cycle}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <RegisterTile
              code="PC"
              name="プログラムカウンタ"
              value={formatAddress(snapshot.pc)}
              active={active.has('PC')}
              tone="amber"
            />
            <RegisterTile
              code="MAR"
              name="アドレスレジスタ"
              value={formatAddress(snapshot.mar)}
              active={active.has('MAR')}
              tone="amber"
            />
            <RegisterTile
              code="IR"
              name="命令レジスタ"
              value={formatInstruction(snapshot.ir)}
              active={active.has('IR')}
              tone="indigo"
            />
            <RegisterTile
              code="CU"
              name="制御装置"
              value={snapshot.bus.controlBus?.label ?? '待機'}
              active={active.has('CU')}
              tone="indigo"
            />
            <RegisterTile
              code="ALU"
              name="演算装置"
              value={snapshot.aluSummary}
              active={active.has('ALU')}
              tone="cobalt"
            />
            <RegisterTile
              code="ACC"
              name="アキュムレータ"
              value={String(snapshot.acc)}
              active={active.has('ACC')}
              tone="emerald"
              emphasized
            />
          </div>
        </div>

        {/* SVG Signal Buses */}
        <div className="flex flex-col justify-center gap-2.5 md:col-span-2">
          <BusTrack
            name="アドレスバス"
            active={Boolean(snapshot.bus.addressBus)}
            payload={snapshot.bus.addressBus?.value}
            color="#D97706"
            bg="#FFFBEB"
          />
          <BusTrack
            name="データバス"
            active={Boolean(snapshot.bus.dataBus)}
            payload={snapshot.bus.dataBus?.value}
            color="#2563EB"
            bg="#EFF6FF"
          />
          <BusTrack
            name="制御バス"
            active={Boolean(snapshot.bus.controlBus)}
            payload={snapshot.bus.controlBus?.label}
            color="#4F46E5"
            bg="#EEF2FF"
          />
        </div>

        {/* Main Memory (RAM) */}
        <div className="rounded-xl border-2 border-[#181C24] bg-[#FAF9F5] p-3.5 md:col-span-4">
          <div className="mb-2 flex items-center justify-between border-b border-[#E2DFD5] pb-2">
            <span className="font-mono text-xs font-black text-[#181C24]">主記憶（RAM）</span>
            {onPickDataAddress && (
              <span className="text-[10px] font-bold text-[#64748B]">クリックで選択可</span>
            )}
          </div>
          <div className="space-y-1">
            {snapshot.memory.map((cell) => {
              const isHit = active.has(`MEM_${cell.address}`);
              const clickable = Boolean(onPickDataAddress && cell.kind === 'data');
              return (
                <button
                  key={cell.address}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onPickDataAddress?.(cell.address)}
                  className={`flex w-full items-center justify-between rounded-lg border px-2 py-1.5 font-mono text-xs transition ${
                    isHit
                      ? 'border-[#2563EB] bg-[#DBEAFE] font-extrabold text-[#1E3A8A]'
                      : cell.kind === 'data'
                        ? 'border-[#E2DFD5] bg-white text-[#181C24] hover:border-[#2563EB]'
                        : 'border-[#E5E2D9] bg-[#F1EFE9]/80 text-[#475569]'
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#B45309]">
                    {formatAddress(cell.address)}
                  </span>
                  {cell.kind === 'instruction' ? (
                    <span className="text-[11px] font-bold text-[#3730A3]">
                      {formatInstruction(cell.instruction)}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      {cell.label && (
                        <span className="font-sans text-[10px] text-[#64748B]">
                          {cell.label.split(' ')[0]}
                        </span>
                      )}
                      <span className="rounded bg-[#ECFDF5] px-1.5 py-0.5 font-bold text-[#047857]">
                        {cell.value}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterTile({
  code,
  name,
  value,
  active,
  tone,
  emphasized,
}: {
  code: string;
  name: string;
  value: string;
  active: boolean;
  tone: 'amber' | 'indigo' | 'cobalt' | 'emerald';
  emphasized?: boolean;
}) {
  const activeStyle = {
    amber: 'border-[#D97706] bg-[#FEF3C7] shadow-[0_2px_0_#D97706]',
    indigo: 'border-[#4F46E5] bg-[#E0E7FF] shadow-[0_2px_0_#4F46E5]',
    cobalt: 'border-[#2563EB] bg-[#DBEAFE] shadow-[0_2px_0_#2563EB]',
    emerald: 'border-[#059669] bg-[#D1FAE5] shadow-[0_2px_0_#059669]',
  }[tone];

  return (
    <div
      className={`rounded-lg border-2 p-2 transition-all duration-150 ${
        active ? activeStyle : 'border-[#E2DFD5] bg-white'
      }`}
    >
      <div className="flex items-baseline justify-between gap-1">
        <span className="font-mono text-xs font-black text-[#181C24]">{code}</span>
        <span className="truncate text-[9px] font-semibold text-[#64748B]">{name}</span>
      </div>
      <div
        className={`mt-1 truncate font-mono font-extrabold ${
          emphasized ? 'text-lg text-[#047857]' : 'text-xs text-[#181C24]'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function BusTrack({
  name,
  active,
  payload,
  color,
  bg,
}: {
  name: string;
  active: boolean;
  payload?: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      className="rounded-lg border-2 px-2 py-2 text-center transition-all"
      style={{
        borderColor: active ? color : '#E2DFD5',
        backgroundColor: active ? bg : '#FAF9F5',
      }}
    >
      <div className="text-[10px] font-extrabold text-[#475569]">{name}</div>
      <svg viewBox="0 0 80 14" className="mx-auto my-1 h-3.5 w-full">
        <line
          x1="4"
          y1="7"
          x2="76"
          y2="7"
          stroke={active ? color : '#CBD5E1'}
          strokeWidth={active ? 3 : 2}
          strokeDasharray={active ? '6 4' : undefined}
        />
        <polygon points="76,7 69,3 69,11" fill={active ? color : '#CBD5E1'} />
      </svg>
      <div
        className="truncate font-mono text-[10px] font-extrabold"
        style={{ color: active ? color : '#94A3B8' }}
      >
        {payload ?? '待機'}
      </div>
    </div>
  );
}
