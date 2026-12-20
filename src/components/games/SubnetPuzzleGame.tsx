import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import {
  evaluateSubnetPlan,
  prefixToBlockSize,
  prefixToUsableHosts,
  type SubnetBlockInfo,
  type SubnetStageConfig,
} from '../../engines/subnet/subnetEngine';
import type { GameCompletionPayload } from '../../types/game';

interface Props {
  config: SubnetStageConfig;
  usedHint: boolean;
  onComplete: (payload: GameCompletionPayload) => void;
}

const PALETTE: Record<
  string,
  { bar: string; chip: string; activeRing: string; lightBg: string }
> = {
  cyan: {
    bar: 'bg-[#2563EB] text-white border-[#1D4ED8]',
    chip: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    activeRing: 'border-[#2563EB] ring-2 ring-[#2563EB]/20',
    lightBg: 'bg-[#EFF6FF]',
  },
  emerald: {
    bar: 'bg-[#059669] text-white border-[#047857]',
    chip: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    activeRing: 'border-[#059669] ring-2 ring-[#059669]/20',
    lightBg: 'bg-[#ECFDF5]',
  },
  amber: {
    bar: 'bg-[#D97706] text-white border-[#B45309]',
    chip: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    activeRing: 'border-[#D97706] ring-2 ring-[#D97706]/20',
    lightBg: 'bg-[#FFFBEB]',
  },
  violet: {
    bar: 'bg-[#4F46E5] text-white border-[#4338CA]',
    chip: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
    activeRing: 'border-[#4F46E5] ring-2 ring-[#4F46E5]/20',
    lightBg: 'bg-[#EEF2FF]',
  },
  slate: {
    bar: 'bg-[#475569] text-white border-[#334155]',
    chip: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    activeRing: 'border-[#475569]',
    lightBg: 'bg-[#F1F5F9]',
  },
};

export function SubnetPuzzleGame({ config, usedHint, onComplete }: Props) {
  const [blocks, setBlocks] = useState<SubnetBlockInfo[]>(() => {
    const startBase = config.fixedBlocks.length > 0 ? 64 : 0;
    const defaultPrefix = config.allowedPrefixes[config.allowedPrefixes.length - 1] ?? 27;
    return config.requirements.map((req, idx) => ({
      id: req.id,
      departmentName: req.departmentName,
      requiredHosts: req.requiredHosts,
      startOffset: Math.min(240, startBase + idx * 16),
      prefix: defaultPrefix,
      color: req.color,
    }));
  });

  const [selectedId, setSelectedId] = useState<string>(config.requirements[0]?.id ?? '');

  const allBlocks = useMemo(
    () => [...config.fixedBlocks, ...blocks],
    [config.fixedBlocks, blocks]
  );

  const plan = useMemo(
    () => evaluateSubnetPlan(config.baseNetworkPrefix3Octets, allBlocks),
    [config.baseNetworkPrefix3Octets, allBlocks]
  );

  const selectedBlock = blocks.find((b) => b.id === selectedId) ?? blocks[0];
  const selectedComputed = plan.computed.find((c) => c.id === selectedBlock?.id);

  const updateBlock = (id: string, patch: Partial<SubnetBlockInfo>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  // Clickable aligned drop-zones for the currently selected department
  const snapSlots = useMemo(() => {
    if (!selectedBlock) return [];
    const size = prefixToBlockSize(selectedBlock.prefix);
    const list: { start: number; end: number }[] = [];
    for (let s = 0; s < 256; s += size) {
      list.push({ start: s, end: s + size - 1 });
    }
    return list;
  }, [selectedBlock]);

  return (
    <div className="space-y-4">
      {/* Interactive 256-Address Space Map + Direct Clickable Drop Grid */}
      <div className="paper-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-black text-[#181C24]">
              IPv4 アドレス空間マップ（{config.baseNetworkPrefix3Octets}.0/24 — 全256個）
            </h2>
            <p className="text-[11px] text-[#64748B]">
              下の部署カードを選んで、プレフィックス変更やマップの区画クリックで配置しよう
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold text-[#475569]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
              先頭＝ネットワーク
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#E11D48]" />
              末尾＝ブロードキャスト
            </span>
          </div>
        </div>

        {/* Ruler */}
        <div className="relative mt-4 h-4 font-mono text-[10px] font-bold text-[#64748B]">
          {[0, 32, 64, 96, 128, 160, 192, 224].map((tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2"
              style={{ left: `${(tick / 256) * 100}%` }}
            >
              .{tick}
            </span>
          ))}
          <span className="absolute right-0">.255</span>
        </div>

        {/* Main 256 Space Visual Bar */}
        <div className="relative h-14 w-full overflow-hidden rounded-xl border-2 border-[#181C24] bg-[#FAF9F5]">
          {[32, 64, 96, 128, 160, 192, 224].map((tick) => (
            <div
              key={tick}
              className="pointer-events-none absolute inset-y-0 w-px bg-[#DCD8CE]"
              style={{ left: `${(tick / 256) * 100}%` }}
            />
          ))}

          {plan.computed.map((sub) => {
            const leftPct = (sub.startOffset / 256) * 100;
            const widthPct = Math.min(100 - leftPct, (sub.blockSize / 256) * 100);
            const hasErr =
              !sub.isAligned ||
              !sub.inBounds ||
              !sub.meetsHostRequirement ||
              sub.overlapsWith.length > 0;
            const raw = allBlocks.find((b) => b.id === sub.id)!;
            const pal = PALETTE[raw.color] ?? PALETTE.cyan;
            const isSelected = selectedBlock?.id === sub.id;

            return (
              <motion.button
                key={sub.id}
                type="button"
                layout
                disabled={raw.locked}
                onClick={() => !raw.locked && setSelectedId(sub.id)}
                transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                className={`absolute inset-y-1 flex items-center justify-center overflow-hidden rounded-lg border-2 px-1 text-[11px] font-extrabold shadow-sm ${
                  hasErr ? 'border-[#9F1239] bg-[#E11D48] text-white' : pal.bar
                } ${isSelected ? 'z-20 ring-2 ring-[#181C24] ring-offset-1' : 'z-10'}`}
                style={{
                  left: `${leftPct}%`,
                  width: `${Math.max(widthPct, 2.5)}%`,
                }}
                title={`${sub.departmentName} (${sub.networkAddress}/${sub.prefix})`}
              >
                <span className="absolute inset-y-0 left-0 w-1.5 bg-[#FBBF24]" />
                <span className="absolute inset-y-0 right-0 w-1.5 bg-[#FB7185]" />
                <span className="truncate px-1.5">
                  {sub.departmentName} /{sub.prefix}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Direct Clickable Snap-Slot Track for Selected Department */}
        {selectedBlock && (
          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#334155]">
                「{selectedBlock.departmentName}（/{selectedBlock.prefix}・サイズ{prefixToBlockSize(selectedBlock.prefix)}）」の配置先をクリック：
              </span>
              <span className="font-mono text-[#64748B]">
                境界ルール：{prefixToBlockSize(selectedBlock.prefix)} の倍数から開始
              </span>
            </div>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${snapSlots.length}, minmax(0, 1fr))` }}
            >
              {snapSlots.map((slot) => {
                const isHere = selectedBlock.startOffset === slot.start;
                return (
                  <button
                    key={slot.start}
                    type="button"
                    onClick={() => updateBlock(selectedBlock.id, { startOffset: slot.start })}
                    className={`rounded-lg border py-1 font-mono text-[10px] font-bold transition ${
                      isHere
                        ? 'border-[#181C24] bg-[#181C24] text-white'
                        : 'border-[#D9D6CC] bg-[#FAF9F5] text-[#475569] hover:border-[#181C24] hover:bg-white'
                    }`}
                  >
                    .{slot.start}–.{slot.end}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Validation Status Banner */}
        <div className="mt-4">
          {plan.allValid ? (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#059669] bg-[#ECFDF5] px-4 py-3"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
                <div>
                  <div className="text-sm font-black text-[#065F46]">
                    サブネット設計クリア！
                    {plan.allMinimal ? '（全ブロック最小サイズ＝最適設計達成！）' : ''}
                  </div>
                  <p className="text-xs text-[#334155]">
                    {plan.allMinimal
                      ? 'アドレスの無駄が最小の完璧なVLSM設計です（★2条件達成）。'
                      : '要件クリア済み！さらに無駄のない最小プレフィックスを選ぶと★2を獲得できます。'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onComplete({
                    stageId: config.stageId,
                    metStar2: plan.allMinimal,
                    usedHint,
                    metricLabel: plan.allMinimal
                      ? `最適VLSM設計（消費 ${plan.totalAllocatedAddresses}/256）`
                      : `要件クリア（消費 ${plan.totalAllocatedAddresses}/256）`,
                  })
                }
                className="tactile-btn btn-emerald inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                確認クイズ＆リザルトへ
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ) : (
            <div className="rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] px-4 py-2.5 text-xs text-[#9F1239]">
              <div className="mb-1 flex items-center gap-1.5 font-extrabold">
                <AlertCircle className="h-4 w-4 text-[#E11D48]" />
                修正ポイント（残り {plan.errors.length} 件）
              </div>
              <ul className="list-disc space-y-0.5 pl-4 font-medium">
                {plan.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Department Control Cards + 8-bit Visual Binary Strip */}
      <div className="grid gap-3 md:grid-cols-2">
        {plan.computed.map((sub) => {
          const raw = allBlocks.find((b) => b.id === sub.id)!;
          const pal = PALETTE[raw.color] ?? PALETTE.cyan;
          const isSelected = selectedBlock?.id === sub.id;
          const bits = sub.startOffset.toString(2).padStart(8, '0').split('');
          const netBitCount = Math.max(0, Math.min(8, sub.prefix - 24));

          return (
            <div
              key={sub.id}
              onClick={() => !raw.locked && setSelectedId(sub.id)}
              className={`paper-card rounded-2xl p-4 transition ${
                raw.locked
                  ? 'bg-[#FAF9F5] opacity-85'
                  : isSelected
                    ? `cursor-pointer ${pal.activeRing}`
                    : 'cursor-pointer hover:border-[#94A3B8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${pal.chip}`}>
                    {sub.departmentName}
                  </span>
                  {raw.locked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B]">
                      <Lock className="h-3 w-3" />
                      固定
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#334155]">
                      必要 <span className="font-mono text-[#181C24]">{sub.requiredHosts}</span>台
                    </span>
                  )}
                </div>
                <span
                  className={`font-mono text-xs font-extrabold ${
                    sub.meetsHostRequirement ? 'text-[#059669]' : 'text-[#E11D48]'
                  }`}
                >
                  割当可 {sub.usableHosts}台
                </span>
              </div>

              {!raw.locked && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {/* Prefix Keycaps */}
                  <div className="flex flex-wrap gap-1">
                    {config.allowedPrefixes.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(raw.id);
                          const newSize = prefixToBlockSize(p);
                          const snapped = Math.floor(raw.startOffset / newSize) * newSize;
                          updateBlock(raw.id, { prefix: p, startOffset: snapped });
                        }}
                        className={`tactile-btn rounded-lg border px-2 py-1 font-mono text-[11px] font-extrabold transition ${
                          raw.prefix === p
                            ? 'border-[#181C24] bg-[#181C24] text-white'
                            : 'border-[#D9D6CC] bg-[#FAF9F5] text-[#334155] hover:border-[#181C24]'
                        }`}
                      >
                        /{p}
                        <span className="ml-0.5 text-[9px] font-normal opacity-80">
                          ({prefixToUsableHosts(p)})
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Left/Right Block Slide Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`${sub.departmentName} を左へ移動`}
                      disabled={raw.startOffset - sub.blockSize < 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(raw.id);
                        updateBlock(raw.id, {
                          startOffset: Math.max(0, raw.startOffset - sub.blockSize),
                        });
                      }}
                      className="tactile-btn btn-secondary rounded-lg p-1.5 disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-12 text-center font-mono text-xs font-extrabold text-[#181C24]">
                      .{sub.startOffset}
                    </span>
                    <button
                      type="button"
                      aria-label={`${sub.departmentName} を右へ移動`}
                      disabled={raw.startOffset + sub.blockSize * 2 > 256}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(raw.id);
                        updateBlock(raw.id, {
                          startOffset: Math.min(256 - sub.blockSize, raw.startOffset + sub.blockSize),
                        });
                      }}
                      className="tactile-btn btn-secondary rounded-lg p-1.5 disabled:opacity-35"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Compact Calculated Breakdown + Visual 8-bit Binary Strip */}
              <div className="mt-3 rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-2.5 font-mono text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span>
                    <span className="text-[#64748B]">NW:</span>{' '}
                    <strong className="text-[#B45309]">
                      {sub.networkAddress}/{sub.prefix}
                    </strong>
                  </span>
                  <span>
                    <span className="text-[#64748B]">ホスト:</span>{' '}
                    <strong className="text-[#047857]">
                      .{sub.startOffset + 1}〜.{Math.min(254, sub.endOffset - 1)}
                    </strong>
                  </span>
                  <span>
                    <span className="text-[#64748B]">BC:</span>{' '}
                    <strong className="text-[#BE123C]">.{sub.endOffset}</strong>
                  </span>
                </div>

                {/* 8-bit Binary Cell Strip */}
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E5E2D9] pt-2">
                  <span className="font-sans text-[10px] font-bold text-[#64748B]">
                    第4オクテット 2進境界
                  </span>
                  <div className="flex items-center gap-0.5">
                    {bits.map((bit, bIdx) => (
                      <div key={bIdx} className="flex items-center">
                        {bIdx === netBitCount && (
                          <span className="mx-1 h-4 w-0.5 bg-[#E11D48]" title="ネット部/ホスト部境界" />
                        )}
                        <span
                          className={`flex h-5 w-4 items-center justify-center rounded text-[10px] font-extrabold ${
                            bIdx < netBitCount
                              ? 'bg-[#181C24] text-white'
                              : 'border border-[#CBD5E1] bg-white text-[#475569]'
                          }`}
                        >
                          {bit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Subnet quick summary footer for accessibility */}
      {selectedComputed && (
        <div className="text-right font-mono text-[11px] text-[#64748B]">
          選択中：{selectedComputed.departmentName} — サブネットマスク {selectedComputed.subnetMask}（ブロックサイズ {selectedComputed.blockSize}）
        </div>
      )}
    </div>
  );
}
