import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Play, XCircle } from 'lucide-react';
import {
  evaluateCircuit,
  verifyTruthTable,
  type GateType,
  type LogicStageConfig,
} from '../../engines/logic/logicEngine';
import type { GameCompletionPayload } from '../../types/game';

interface Props {
  config: LogicStageConfig;
  usedHint: boolean;
  onComplete: (payload: GameCompletionPayload) => void;
}

const GATE_DESC: Record<GateType, string> = {
  AND: '両方1のとき1',
  OR: 'どちらか1で1',
  NOT: '0と1を反転',
  XOR: '異なるとき1',
  NAND: 'ANDの反転',
  BUF: 'そのまま通す',
};

export function LogicCircuitGame({ config, usedHint, onComplete }: Props) {
  const [inputValues, setInputValues] = useState<Record<string, 0 | 1>>(() => {
    const init: Record<string, 0 | 1> = {};
    config.inputs.forEach((inp) => (init[inp.id] = 0));
    return init;
  });

  const [selectedGates, setSelectedGates] = useState<Record<string, GateType | null>>(() => {
    const init: Record<string, GateType | null> = {};
    config.gates.forEach((g) => (init[g.id] = g.fixedGate ?? null));
    return init;
  });

  const [activeSlotId, setActiveSlotId] = useState<string>(config.gates[0]?.id ?? '');
  const [testRuns, setTestRuns] = useState(0);
  const [verified, setVerified] = useState<ReturnType<typeof verifyTruthTable> | null>(null);

  const liveEval = useMemo(
    () => evaluateCircuit(config, inputValues, selectedGates),
    [config, inputValues, selectedGates]
  );

  const nodePos = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {};
    config.inputs.forEach((i) => (map[i.id] = { x: i.x, y: i.y }));
    config.gates.forEach((g) => (map[g.id] = { x: g.x, y: g.y }));
    config.outputs.forEach((o) => (map[o.id] = { x: o.x, y: o.y }));
    return map;
  }, [config]);

  const activeSlot = config.gates.find((g) => g.id === activeSlotId) ?? config.gates[0];

  const toggleInput = (id: string) => {
    setInputValues((prev) => ({ ...prev, [id]: prev[id] === 1 ? 0 : 1 }));
  };

  const assignGate = (slotId: string, gate: GateType) => {
    setSelectedGates((prev) => ({ ...prev, [slotId]: gate }));
    setVerified(null);
    // Auto-advance focus to next empty slot for effortless flow
    const nextEmpty = config.gates.find(
      (g) => g.id !== slotId && !(g.fixedGate ?? selectedGates[g.id])
    );
    if (nextEmpty) setActiveSlotId(nextEmpty.id);
  };

  const handleRunTest = () => {
    const res = verifyTruthTable(config, selectedGates);
    setVerified(res);
    setTestRuns((n) => n + 1);
  };

  const allSlotsFilled = config.gates.every((g) => Boolean(g.fixedGate ?? selectedGates[g.id]));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Main Circuit Drafting Canvas */}
      <div className="space-y-3 lg:col-span-8">
        <div className="paper-card rounded-2xl p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#181C24]">
              回路ボード（スイッチで 0/1 切替・ゲート枠をクリックして部品を配置）
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-[#059669]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                HIGH (1)
              </span>
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
                LOW (0)
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border-2 border-[#181C24] bg-[#FAF9F5] p-2">
            <svg viewBox="0 0 680 300" className="h-auto w-full min-w-[540px]">
              {/* Subtle schematic dot grid inside SVG */}
              <defs>
                <pattern id="pcb-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="#D9D6CC" />
                </pattern>
              </defs>
              <rect width="680" height="300" fill="url(#pcb-grid)" />

              {/* Wires: inputs/gates -> gates */}
              {config.gates.map((gate) =>
                gate.inputs.map((srcId, iIdx) => {
                  const from = nodePos[srcId];
                  const to = {
                    x: gate.x - 42,
                    y: gate.inputs.length === 1 ? gate.y : gate.y + (iIdx === 0 ? -15 : 15),
                  };
                  const val = liveEval.nodeValues[srcId] ?? 0;
                  const midX = (from.x + 36 + to.x) / 2;
                  const pathD = `M ${from.x + 36} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${to.x} ${to.y}`;
                  return (
                    <g key={`${srcId}-${gate.id}-${iIdx}`}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={val === 1 ? '#059669' : '#94A3B8'}
                        strokeWidth={val === 1 ? 3.5 : 2.2}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                      {val === 1 && (
                        <circle cx={to.x} cy={to.y} r="3.5" fill="#059669" />
                      )}
                    </g>
                  );
                })
              )}

              {/* Wires: gates -> outputs */}
              {config.outputs.map((out) => {
                const from = nodePos[out.sourceId];
                const to = { x: out.x - 36, y: out.y };
                const val = liveEval.outputValues[out.id] ?? 0;
                const midX = (from.x + 44 + to.x) / 2;
                const pathD = `M ${from.x + 44} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${to.x} ${to.y}`;
                return (
                  <path
                    key={`out-${out.id}`}
                    d={pathD}
                    fill="none"
                    stroke={val === 1 ? '#059669' : '#94A3B8'}
                    strokeWidth={val === 1 ? 3.5 : 2.2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Physical Toggle Switches (Inputs) */}
              {config.inputs.map((inp) => {
                const val = inputValues[inp.id] ?? 0;
                return (
                  <g
                    key={inp.id}
                    onClick={() => toggleInput(inp.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={inp.x - 38}
                      y={inp.y - 26}
                      width={74}
                      height={52}
                      rx={10}
                      fill="#FFFFFF"
                      stroke="#181C24"
                      strokeWidth={2}
                    />
                    <text
                      x={inp.x - 1}
                      y={inp.y - 9}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize={10}
                      fontWeight={800}
                    >
                      入力 {inp.label}
                    </text>
                    {/* Toggle Track */}
                    <rect
                      x={inp.x - 24}
                      y={inp.y - 1}
                      width={46}
                      height={20}
                      rx={10}
                      fill={val === 1 ? '#059669' : '#CBD5E1'}
                    />
                    <circle
                      cx={val === 1 ? inp.x + 12 : inp.x - 14}
                      cy={inp.y + 9}
                      r={7}
                      fill="#FFFFFF"
                    />
                    <text
                      x={val === 1 ? inp.x - 9 : inp.x + 7}
                      y={inp.y + 13}
                      textAnchor="middle"
                      fill={val === 1 ? '#FFFFFF' : '#334155'}
                      fontSize={11}
                      fontFamily="monospace"
                      fontWeight={800}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Authentic MIL/IEEE Logic Gate Symbols */}
              {config.gates.map((gate) => {
                const chosen = gate.fixedGate ?? selectedGates[gate.id];
                const isFocused = activeSlot?.id === gate.id;
                const outVal = liveEval.nodeValues[gate.id] ?? 0;
                return (
                  <g
                    key={gate.id}
                    transform={`translate(${gate.x}, ${gate.y})`}
                    onClick={() => setActiveSlotId(gate.id)}
                    className="cursor-pointer"
                  >
                    {/* Selection halo */}
                    {isFocused && (
                      <rect
                        x={-52}
                        y={-34}
                        width={104}
                        height={68}
                        rx={14}
                        fill="#EFF6FF"
                        stroke="#2563EB"
                        strokeWidth={2}
                        strokeDasharray="4 3"
                      />
                    )}
                    <LogicGateShape
                      type={chosen}
                      activeOut={outVal === 1}
                    />
                    <text
                      x={0}
                      y={-42}
                      textAnchor="middle"
                      fill={isFocused ? '#1D4ED8' : '#64748B'}
                      fontSize={10}
                      fontWeight={800}
                    >
                      {gate.label}
                    </text>
                  </g>
                );
              })}

              {/* Output LED Bulbs */}
              {config.outputs.map((out) => {
                const val = liveEval.outputValues[out.id] ?? 0;
                return (
                  <g key={out.id} transform={`translate(${out.x}, ${out.y})`}>
                    <rect
                      x={-40}
                      y={-30}
                      width={88}
                      height={60}
                      rx={12}
                      fill={val === 1 ? '#ECFDF5' : '#FFFFFF'}
                      stroke={val === 1 ? '#059669' : '#181C24'}
                      strokeWidth={2}
                    />
                    <circle
                      cx={-18}
                      cy={2}
                      r={9}
                      fill={val === 1 ? '#059669' : '#E2E8F0'}
                      stroke="#181C24"
                      strokeWidth={1.5}
                    />
                    <text
                      x={18}
                      y={-7}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize={10}
                      fontWeight={800}
                    >
                      {out.label}
                    </text>
                    <text
                      x={18}
                      y={16}
                      textAnchor="middle"
                      fill={val === 1 ? '#047857' : '#64748B'}
                      fontSize={17}
                      fontFamily="monospace"
                      fontWeight={900}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Inline Gate Parts Tray for Currently Selected Slot */}
          {activeSlot && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3">
              <div>
                <div className="text-xs font-black text-[#1E3A8A]">
                  選択中：{activeSlot.label} に配置するゲートを選ぶ
                </div>
                <div className="text-[11px] font-medium text-[#3B82F6]">
                  {selectedGates[activeSlot.id]
                    ? `現在：${selectedGates[activeSlot.id]}（${GATE_DESC[selectedGates[activeSlot.id]!]}）`
                    : '下の部品チップをクリックして回路に差し込んでください'}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeSlot.allowedGates.map((g) => {
                  const isSelected = selectedGates[activeSlot.id] === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => assignGate(activeSlot.id, g)}
                      className={`tactile-btn rounded-xl border-2 px-3 py-1.5 text-center transition ${
                        isSelected
                          ? 'border-[#181C24] bg-[#181C24] text-white shadow-[0_2px_0_#475569]'
                          : 'border-[#181C24] bg-white text-[#181C24] shadow-[0_2px_0_#181C24] hover:bg-[#FAF9F5]'
                      }`}
                    >
                      <div className="font-mono text-xs font-extrabold">{g}</div>
                      <div className={`text-[9px] ${isSelected ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}>
                        {GATE_DESC[g]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Interactive Truth Table */}
      <div className="space-y-3 lg:col-span-4">
        <div className="paper-card rounded-2xl p-4">
          <h2 className="text-xs font-black text-[#181C24]">真理値表（行クリックで入力テスト）</h2>
          <p className="mt-0.5 text-[11px] text-[#64748B]">
            全パターンが目標出力と一致するとクリアです。
          </p>

          <div className="mt-3 overflow-hidden rounded-xl border border-[#D9D6CC]">
            <table className="w-full text-center font-mono text-xs">
              <thead className="bg-[#FAF9F5] text-[#475569]">
                <tr>
                  {config.inputs.map((inp) => (
                    <th key={inp.id} className="px-2 py-2 font-bold">
                      {inp.label}
                    </th>
                  ))}
                  {config.outputs.map((out) => (
                    <th key={out.id} className="px-2 py-2 font-bold text-[#2563EB]">
                      目標 {out.id}
                    </th>
                  ))}
                  <th className="px-2 py-2 font-bold">判定</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE2] bg-white">
                {config.truthTable.map((row, rIdx) => {
                  const isCurrentRow = config.inputs.every(
                    (inp) => row.inputs[inp.id] === inputValues[inp.id]
                  );
                  const checkRow = verified?.rows[rIdx];
                  return (
                    <tr
                      key={rIdx}
                      onClick={() => setInputValues({ ...row.inputs })}
                      className={`cursor-pointer transition ${
                        isCurrentRow ? 'bg-[#EFF6FF] font-bold' : 'hover:bg-[#FAF9F5]'
                      }`}
                    >
                      {config.inputs.map((inp) => (
                        <td key={inp.id} className="px-2 py-2 text-[#181C24]">
                          {row.inputs[inp.id]}
                        </td>
                      ))}
                      {config.outputs.map((out) => (
                        <td key={out.id} className="px-2 py-2 font-extrabold text-[#1D4ED8]">
                          {row.expected[out.id]}
                        </td>
                      ))}
                      <td className="px-2 py-2">
                        {checkRow ? (
                          checkRow.passed ? (
                            <CheckCircle2 className="mx-auto h-4 w-4 text-[#059669]" />
                          ) : (
                            <XCircle className="mx-auto h-4 w-4 text-[#E11D48]" />
                          )
                        ) : (
                          <span className="text-[#CBD5E1]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            disabled={!allSlotsFilled}
            onClick={handleRunTest}
            className="tactile-btn btn-emerald mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            全パターン真理値表テストを実行
          </button>

          {verified && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 rounded-xl border-2 p-3.5 text-xs ${
                verified.allPassed
                  ? 'border-[#059669] bg-[#ECFDF5]'
                  : 'border-[#E11D48] bg-[#FFF1F2]'
              }`}
            >
              {verified.allPassed ? (
                <div>
                  <div className="font-black text-[#065F46]">
                    全 {verified.rows.length} パターン完全一致！
                  </div>
                  <p className="mt-1 text-[#334155]">
                    回路が正しく動作しました（検証回数：{testRuns}回）。
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onComplete({
                        stageId: config.stageId,
                        metStar2: testRuns <= 1,
                        usedHint,
                        metricLabel: `検証回数：${testRuns} 回（全パターン合格）`,
                      })
                    }
                    className="tactile-btn btn-primary mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-bold"
                  >
                    確認クイズ＆リザルトへ
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="font-black text-[#9F1239]">
                    一致：{verified.passedCount} / {verified.rows.length} パターン
                  </div>
                  <p className="mt-1 text-[#475569]">
                    ×の行をクリックして入力をセットし、どのゲート出力がずれているか観察しよう。
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Authentic MIL/IEEE SVG Gate Symbols */
function LogicGateShape({ type, activeOut }: { type: GateType | null; activeOut: boolean }) {
  const fill = activeOut ? '#ECFDF5' : '#FFFFFF';
  const stroke = activeOut ? '#059669' : '#181C24';

  if (!type) {
    return (
      <g>
        <rect
          x={-40}
          y={-24}
          width={80}
          height={48}
          rx={10}
          fill="#FFFBEB"
          stroke="#D97706"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        <text x={0} y={5} textAnchor="middle" fill="#B45309" fontSize={12} fontWeight={800}>
          ？選択
        </text>
      </g>
    );
  }

  switch (type) {
    case 'AND':
      return (
        <g>
          <path d="M -36 -25 H 2 A 25 25 0 0 1 2 25 H -36 Z" fill={fill} stroke={stroke} strokeWidth={2.4} />
          <text x={-6} y={4} textAnchor="middle" fill="#181C24" fontSize={11} fontFamily="monospace" fontWeight={800}>
            AND
          </text>
        </g>
      );
    case 'NAND':
      return (
        <g>
          <path d="M -38 -25 H -2 A 25 25 0 0 1 -2 25 H -38 Z" fill={fill} stroke={stroke} strokeWidth={2.4} />
          <circle cx={30} cy={0} r={5.5} fill={fill} stroke={stroke} strokeWidth={2.4} />
          <text x={-10} y={4} textAnchor="middle" fill="#181C24" fontSize={10} fontFamily="monospace" fontWeight={800}>
            NAND
          </text>
        </g>
      );
    case 'OR':
      return (
        <g>
          <path
            d="M -38 -25 Q -24 0 -38 25 H -6 Q 22 25 36 0 Q 22 -25 -6 -25 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={2.4}
          />
          <text x={-4} y={4} textAnchor="middle" fill="#181C24" fontSize={11} fontFamily="monospace" fontWeight={800}>
            OR
          </text>
        </g>
      );
    case 'XOR':
      return (
        <g>
          <path d="M -42 -25 Q -28 0 -42 25" fill="none" stroke={stroke} strokeWidth={2.4} />
          <path
            d="M -34 -25 Q -20 0 -34 25 H -4 Q 24 25 38 0 Q 24 -25 -4 -25 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={2.4}
          />
          <text x={-1} y={4} textAnchor="middle" fill="#181C24" fontSize={11} fontFamily="monospace" fontWeight={800}>
            XOR
          </text>
        </g>
      );
    case 'NOT':
      return (
        <g>
          <polygon points="-34,-24 22,0 -34,24" fill={fill} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
          <circle cx={29} cy={0} r={5.5} fill={fill} stroke={stroke} strokeWidth={2.4} />
          <text x={-14} y={4} textAnchor="middle" fill="#181C24" fontSize={10} fontFamily="monospace" fontWeight={800}>
            NOT
          </text>
        </g>
      );
    case 'BUF':
      return (
        <g>
          <polygon points="-34,-24 28,0 -34,24" fill={fill} stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" />
          <text x={-12} y={4} textAnchor="middle" fill="#181C24" fontSize={10} fontFamily="monospace" fontWeight={800}>
            BUF
          </text>
        </g>
      );
  }
}
