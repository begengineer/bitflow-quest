import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import {
  simulateRoutingJourney,
  type RoutingStageConfig,
} from '../../engines/routing/routingEngine';
import type { GameCompletionPayload } from '../../types/game';

interface Props {
  config: RoutingStageConfig;
  usedHint: boolean;
  onComplete: (payload: GameCompletionPayload) => void;
}

export function PacketRoutingGame({ config, usedHint, onComplete }: Props) {
  const [selections, setSelections] = useState<Record<string, string | null>>({});
  const [activeDecisionIdx, setActiveDecisionIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [lastWrongFeedback, setLastWrongFeedback] = useState<string | null>(null);
  const [inspectStepIdx, setInspectStepIdx] = useState<number | null>(null);

  const sim = useMemo(() => simulateRoutingJourney(config, selections), [config, selections]);

  const displayIdx =
    inspectStepIdx !== null
      ? Math.min(inspectStepIdx, sim.snapshots.length - 1)
      : sim.snapshots.length - 1;
  const currentSnap = sim.snapshots[displayIdx];
  const currentDecision = config.decisions[activeDecisionIdx];

  const nodeById = useMemo(() => {
    const map: Record<string, (typeof config.nodes)[number]> = {};
    config.nodes.forEach((n) => (map[n.id] = n));
    return map;
  }, [config.nodes]);

  const packetNode = nodeById[currentSnap.currentNodeId] ?? config.nodes[0];

  const handleSelectOption = (decisionId: string, optionId: string) => {
    const decision = config.decisions.find((d) => d.id === decisionId);
    const opt = decision?.options.find((o) => o.id === optionId);
    if (!opt) return;

    setInspectStepIdx(null);

    if (!opt.isCorrect) {
      setMistakes((m) => m + 1);
      setLastWrongFeedback(opt.feedback);
      return;
    }

    setLastWrongFeedback(null);
    setSelections((prev) => ({ ...prev, [decisionId]: optionId }));
    setActiveDecisionIdx((idx) => Math.min(config.decisions.length, idx + 1));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Left: Network Map + Nested Ethernet/IP Frame Capsule */}
      <div className="space-y-3 lg:col-span-8">
        <div className="paper-card rounded-2xl p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#181C24]">
              ネットワーク構成図（ホップ番号クリックで過去の状態を比較可能）
            </span>
            <div className="flex items-center gap-1">
              {sim.snapshots.map((snap, idx) => (
                <button
                  key={snap.step}
                  type="button"
                  onClick={() => setInspectStepIdx(idx)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold transition ${
                    displayIdx === idx
                      ? 'bg-[#181C24] text-white'
                      : 'bg-[#F1EFE9] text-[#64748B] hover:text-[#181C24]'
                  }`}
                >
                  Hop {idx}
                </button>
              ))}
            </div>
          </div>

          {/* Drafting-paper SVG Network Diagram */}
          <div className="overflow-x-auto rounded-xl border-2 border-[#181C24] bg-[#FAF9F5] p-2">
            <svg viewBox="0 0 800 300" className="h-auto w-full min-w-[600px]">
              <defs>
                <pattern id="net-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="#D9D6CC" />
                </pattern>
              </defs>
              <rect width="800" height="300" fill="url(#net-grid)" />

              {/* Links */}
              {config.links.map((link) => {
                const a = nodeById[link.fromNodeId];
                const b = nodeById[link.toNodeId];
                if (!a || !b) return null;
                const isActiveEdge =
                  (currentSnap.fromNodeId === a.id && currentSnap.toNodeId === b.id) ||
                  (currentSnap.fromNodeId === b.id && currentSnap.toNodeId === a.id);
                return (
                  <line
                    key={link.id}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isActiveEdge ? '#4F46E5' : '#94A3B8'}
                    strokeWidth={isActiveEdge ? 4 : 2.5}
                    strokeDasharray={isActiveEdge ? '7 4' : undefined}
                  />
                );
              })}

              {/* Devices */}
              {config.nodes.map((node) => {
                const isCurrent = currentSnap.currentNodeId === node.id;
                const isTarget = config.targetNodeId === node.id;
                const accent =
                  node.kind === 'router'
                    ? '#4F46E5'
                    : node.kind === 'switch'
                      ? '#0284C7'
                      : '#181C24';

                return (
                  <g key={node.id}>
                    <rect
                      x={node.x - 68}
                      y={node.y - 42}
                      width={136}
                      height={84}
                      rx={node.kind === 'router' ? 24 : 10}
                      fill="#FFFFFF"
                      stroke={isCurrent ? '#2563EB' : isTarget ? '#059669' : accent}
                      strokeWidth={isCurrent ? 3 : 2}
                    />
                    {/* Device Type Header Pill */}
                    <rect
                      x={node.x - 32}
                      y={node.y - 51}
                      width={64}
                      height={16}
                      rx={8}
                      fill={accent}
                    />
                    <text
                      x={node.x}
                      y={node.y - 40}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={8.5}
                      fontFamily="monospace"
                      fontWeight={800}
                    >
                      {node.kind === 'router' ? 'L3 ROUTER' : node.kind === 'switch' ? 'L2 SW' : 'HOST'}
                    </text>

                    <text
                      x={node.x}
                      y={node.y - 16}
                      textAnchor="middle"
                      fill="#181C24"
                      fontSize={12}
                      fontWeight={800}
                    >
                      {node.name}
                    </text>

                    {node.interfaces.slice(0, 2).map((iface, idx) => (
                      <text
                        key={iface.id}
                        x={node.x}
                        y={node.y + 3 + idx * 15}
                        textAnchor="middle"
                        fill={iface.ip ? '#1D4ED8' : '#475569'}
                        fontSize={9.5}
                        fontFamily="monospace"
                        fontWeight={700}
                      >
                        {iface.ip ? iface.ip : iface.label}
                      </text>
                    ))}
                    <text
                      x={node.x}
                      y={node.y + 34}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize={8.5}
                      fontFamily="monospace"
                    >
                      MAC {node.interfaces[0]?.mac}
                    </text>

                    {node.subnetLabel && (
                      <text
                        x={node.x}
                        y={node.y + 58}
                        textAnchor="middle"
                        fill="#475569"
                        fontSize={10}
                        fontFamily="monospace"
                        fontWeight={700}
                      >
                        {node.subnetLabel}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Floating Animated Packet Token (positioned cleanly above device badge) */}
              {packetNode && (
                <motion.g
                  animate={{ x: packetNode.x, y: packetNode.y - 72 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 18 }}
                >
                  <rect
                    x={-38}
                    y={-13}
                    width={76}
                    height={24}
                    rx={12}
                    fill={currentSnap.status === 'delivered' ? '#059669' : '#4F46E5'}
                    stroke="#181C24"
                    strokeWidth={1.8}
                  />
                  <text
                    x={0}
                    y={3}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={9.5}
                    fontFamily="monospace"
                    fontWeight={800}
                  >
                    PACKET
                  </text>
                </motion.g>
              )}
            </svg>
          </div>

          {/* Nested Encapsulation Inspector: L2 Frame wrapping L3 IP Packet wrapping Payload */}
          <div
            className={`mt-3 rounded-xl border-2 p-3 transition-colors ${
              currentSnap.macChanged
                ? 'border-[#D97706] bg-[#FFFBEB]'
                : 'border-[#4F46E5] bg-[#EEF2FF]/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-[#181C24]">
                <span className="rounded bg-[#4F46E5] px-1.5 py-0.5 font-mono text-[10px] text-white">
                  L2 フレーム（区間ごとに張替え）
                </span>
                <span className="font-mono text-xs">
                  <span className="text-[#64748B]">Src:</span>{' '}
                  <strong className="text-[#3730A3]">{currentSnap.headers.srcMac}</strong>
                  {' → '}
                  <span className="text-[#64748B]">Dst:</span>{' '}
                  <strong className="text-[#B45309]">{currentSnap.headers.dstMac}</strong>
                </span>
              </div>
              {currentSnap.macChanged && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D97706] bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-black text-[#92400E]">
                  <RefreshCw className="h-3 w-3" />
                  ルータ通過でMAC書き換わった！
                </span>
              )}
            </div>

            {/* Inner L3 IP Packet Box */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-[#2563EB] bg-white px-3 py-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  L3 IPパケット
                </span>
                <span className="font-mono font-bold text-[#181C24]">
                  {currentSnap.headers.srcIp} <span className="text-[#64748B]">→</span>{' '}
                  <span className="text-[#059669]">{currentSnap.headers.dstIp}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                  データ: {currentSnap.headers.payload}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-extrabold text-[#1D4ED8]">
                  <Lock className="h-2.5 w-2.5" />
                  終端まで不変
                </span>
              </div>
            </div>
          </div>

          {/* Step Narration */}
          <div className="mt-2.5 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] px-3.5 py-2 text-xs font-medium leading-relaxed text-[#181C24]">
            <span className="mr-2 rounded bg-[#181C24] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
              HOP {displayIdx}
            </span>
            {currentSnap.narration}
          </div>
        </div>
      </div>

      {/* Right: Action Choices + Reference Tables Compact Stack */}
      <div className="space-y-3 lg:col-span-4">
        <div className="paper-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-extrabold text-[#4F46E5]">
              転送操作 {Math.min(activeDecisionIdx + 1, config.decisions.length)} /{' '}
              {config.decisions.length}
            </span>
            <span className="font-mono font-bold text-[#64748B]">ミス: {mistakes}回</span>
          </div>

          {!sim.delivered && currentDecision ? (
            <div className="mt-2.5">
              <div className="text-[11px] font-bold text-[#64748B]">{currentDecision.title}</div>
              <p className="mt-1 text-sm font-extrabold leading-snug text-[#181C24]">
                {currentDecision.prompt}
              </p>

              <div className="mt-3 space-y-2">
                {currentDecision.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentDecision.id, opt.id)}
                    className="tactile-btn btn-secondary w-full rounded-xl p-3 text-left"
                  >
                    <div className="text-xs font-extrabold text-[#181C24]">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="mt-0.5 text-[11px] text-[#64748B]">{opt.sublabel}</div>
                    )}
                  </button>
                ))}
              </div>

              {lastWrongFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-start gap-2 rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs font-medium leading-relaxed text-[#9F1239]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                  <span>{lastWrongFeedback}</span>
                </motion.div>
              )}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-3 text-center"
            >
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#059669]" />
              <h3 className="mt-1.5 text-base font-black text-[#181C24]">パケット配送完了！</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                左上の「Hop 0〜{sim.snapshots.length - 1}」を押すと、ルータ前後でのMAC書換とIP不変を比較できます。
              </p>
              <button
                type="button"
                onClick={() =>
                  onComplete({
                    stageId: config.stageId,
                    metStar2: mistakes <= config.star2MaxMistakes,
                    usedHint,
                    metricLabel: `ミス回数：${mistakes} 回（${config.decisions.length} ホップ配送成功）`,
                  })
                }
                className="tactile-btn btn-emerald mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                確認クイズ＆リザルトへ
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </div>

        {/* Compact Reference Tables right below Action Card */}
        {config.referenceTables.map((table) => (
          <div key={table.title} className="paper-card rounded-2xl p-3.5">
            <h3 className="text-xs font-extrabold text-[#181C24]">{table.title}</h3>
            <div className="mt-2 overflow-x-auto rounded-lg border border-[#E5E2D9]">
              <table className="w-full text-left font-mono text-[10.5px]">
                <thead className="bg-[#FAF9F5] text-[#64748B]">
                  <tr>
                    {table.columns.map((c) => (
                      <th key={c} className="whitespace-nowrap px-2 py-1.5 font-bold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAE2] bg-white text-[#181C24]">
                  {table.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2 py-1.5 font-medium">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
