import { ArrowRight, BarChart3, BookOpen, Check, Play, Star, Users } from 'lucide-react';
import { STAGE_LIST } from '../../data/stages';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useGameStore } from '../../store/useGameStore';
import { useMetricsStore } from '../../store/useMetricsStore';
import { MechanicalCounter } from '../metrics/MechanicalCounter';
import type { ModuleType, WorldId } from '../../types/game';

interface ModuleDeckMeta {
  moduleType: ModuleType;
  world: WorldId;
  chapter: string;
  title: string;
  oneLiner: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  illustration: React.ReactNode;
}

const MODULE_DECKS: ModuleDeckMeta[] = [
  {
    moduleType: 'cpu-cycle',
    world: 'architecture',
    chapter: 'CH.01  アーキテクチャ',
    title: 'CPUの命令実行サイクル',
    oneLiner: 'PC・IR・ALUとバス配線の動作を追い、命令フェッチから演算までをステップ実行で確認します。',
    accentText: 'text-[#2563EB]',
    accentBg: 'bg-[#EFF6FF]',
    accentBorder: 'border-[#BFDBFE]',
    illustration: <CpuMiniIllustration />,
  },
  {
    moduleType: 'logic',
    world: 'architecture',
    chapter: 'CH.02  アーキテクチャ',
    title: '論理回路と2進数演算',
    oneLiner: 'AND / OR / NOT / XORゲートを組み合わせて、半加算器やド・モルガンの法則を真理値表で検証します。',
    accentText: 'text-[#059669]',
    accentBg: 'bg-[#ECFDF5]',
    accentBorder: 'border-[#A7F3D0]',
    illustration: <LogicMiniIllustration />,
  },
  {
    moduleType: 'routing',
    world: 'network',
    chapter: 'CH.03  ネットワーク',
    title: 'パケット転送とルーティング',
    oneLiner: 'L2スイッチとL3ルータを通過する際のMACアドレス書き換えとIPアドレス不変の仕組みを確認します。',
    accentText: 'text-[#4F46E5]',
    accentBg: 'bg-[#EEF2FF]',
    accentBorder: 'border-[#C7D2FE]',
    illustration: <RoutingMiniIllustration />,
  },
  {
    moduleType: 'subnet',
    world: 'network',
    chapter: 'CH.04  ネットワーク',
    title: 'サブネット分割とIPアドレス設計',
    oneLiner: '256個のIPv4アドレス空間を視覚的に分割し、CIDR境界と割当可能ホスト数の計算を身につけます。',
    accentText: 'text-[#D97706]',
    accentBg: 'bg-[#FFFBEB]',
    accentBorder: 'border-[#FDE68A]',
    illustration: <SubnetMiniIllustration />,
  },
];

export function HomeView() {
  const { progress, unlockedTermIds, openStage, openWorld, openGlossary } = useGameStore();
  const { summary, openStatsModal } = useMetricsStore();

  const totalCleared = STAGE_LIST.filter((s) => progress[s.id]?.cleared).length;
  const totalPct = Math.round((totalCleared / STAGE_LIST.length) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      {/* Compact Editorial Workbench Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCD8CE] pb-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#181C24] sm:text-3xl">
            動かして学ぶ 基本情報技術者試験
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            暗記で止まりやすいCPUとネットワークの内部動作を、4つの対話型シミュレータで体験できます。
          </p>
        </div>

        {/* Compact Progress Meter */}
        <div className="paper-card flex items-center gap-4 rounded-xl px-4 py-2.5 md:w-72">
          <div className="flex-1">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold text-[#334155]">演習の達成度</span>
              <span className="font-mono font-bold text-[#181C24]">
                {totalCleared}/{STAGE_LIST.length}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#ECEAE2]">
              <div
                className="h-full rounded-full bg-[#181C24] transition-all duration-500"
                style={{ width: `${totalPct}%` }}
              />
            </div>
          </div>
          <span className="font-mono text-lg font-extrabold text-[#181C24]">{totalPct}%</span>
        </div>
      </div>

      {/* Live Visitor & Usage Counter Strip */}
      <section className="paper-card mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#64748B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                累計訪問カウンター
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <MechanicalCounter value={summary?.totalVisits ?? 0} digits={5} size="sm" />
                <span className="text-[11px] font-bold text-[#475569]">回</span>
              </div>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-[#E5E2D9] sm:block" />

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <div>
              <div className="text-[10px] font-bold text-[#64748B]">ユニーク訪問者</div>
              <div className="font-mono text-sm font-black text-[#181C24]">
                {summary ? summary.uniqueVisitors.toLocaleString() : '—'}
                <span className="ml-0.5 font-sans text-[11px] font-semibold text-[#64748B]">人</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[#64748B]">今日の訪問</div>
              <div className="font-mono text-sm font-black text-[#2563EB]">
                {summary ? summary.todayVisits.toLocaleString() : '—'}
                <span className="ml-0.5 font-sans text-[11px] font-semibold text-[#64748B]">回</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[#64748B]">みんなのクリア総数</div>
              <div className="font-mono text-sm font-black text-[#059669]">
                {summary ? summary.totalStageClears.toLocaleString() : '—'}
                <span className="ml-0.5 font-sans text-[11px] font-semibold text-[#64748B]">件</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openStatsModal}
          className="tactile-btn btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
        >
          <BarChart3 className="h-3.5 w-3.5 text-[#2563EB]" />
          推移グラフ・詳細を見る
        </button>
      </section>

      {/* 4 Direct Playable Lab Cards */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {MODULE_DECKS.map((deck) => {
          const stages = STAGE_LIST.filter((s) => s.moduleType === deck.moduleType);
          const nextStage = stages.find((s) => !progress[s.id]?.cleared) ?? stages[0];
          const stars = stages.reduce((acc, s) => acc + (progress[s.id]?.stars ?? 0), 0);

          return (
            <section
              key={deck.moduleType}
              className="paper-card flex flex-col justify-between overflow-hidden rounded-2xl transition-colors hover:border-[#94A3B8]"
            >
              {/* Top: Technical Schematic Preview */}
              <div className={`border-b border-[#E5E2D9] px-5 py-4 ${deck.accentBg}`}>
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[11px] font-bold tracking-wider ${deck.accentText}`}>
                    {deck.chapter}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-[#E2DFD5] bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#64748B]">
                      挑戦 {summary?.modulePlays[deck.moduleType] ?? 0}回
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E2DFD5] bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#334155]">
                      <Star className="h-3 w-3 fill-[#D97706] text-[#D97706]" />
                      {stars}/{stages.length * 3}
                    </span>
                  </div>
                </div>
                <div className="mt-3">{deck.illustration}</div>
              </div>

              {/* Body: Title, One-liner & Direct 1-Click Stage Pills */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-extrabold text-[#181C24]">{deck.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">{deck.oneLiner}</p>

                  {/* Direct stage selector list */}
                  <div className="mt-4 space-y-1.5">
                    {stages.map((st, idx) => {
                      const p = progress[st.id];
                      const cleared = Boolean(p?.cleared);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => openStage(st.id)}
                          className="group flex w-full items-center justify-between rounded-lg border border-[#E5E2D9] bg-[#FAF9F5] px-3 py-2 text-left transition hover:border-[#181C24] hover:bg-white"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                cleared
                                  ? 'bg-[#059669] text-white'
                                  : 'bg-[#E5E2D9] text-[#475569] group-hover:bg-[#181C24] group-hover:text-white'
                              }`}
                            >
                              {cleared ? <Check className="h-3 w-3" /> : `0${idx + 1}`}
                            </span>
                            <span className="truncate text-xs font-bold text-[#181C24]">
                              {st.title}
                            </span>
                          </div>
                          <div className="ml-2 flex shrink-0 items-center gap-0.5">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`h-3 w-3 ${
                                  n <= (p?.stars ?? 0)
                                    ? 'fill-[#D97706] text-[#D97706]'
                                    : 'text-[#D6D3CB]'
                                }`}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openWorld(deck.world)}
                    className="text-xs font-bold text-[#64748B] underline-offset-4 hover:text-[#181C24] hover:underline"
                  >
                    詳細マップを見る
                  </button>
                  <button
                    type="button"
                    onClick={() => openStage(nextStage.id)}
                    className="tactile-btn btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    演習をはじめる
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom Utility Strip: Glossary */}
      <div className="paper-card mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#181C24]">基本情報技術者試験 用語図鑑（ひっかけ対策メモ付き）</h3>
            <p className="text-xs text-[#64748B]">
              演習クリアでカードが解放されます — 現在{' '}
              <span className="font-mono font-bold text-[#059669]">
                {unlockedTermIds.length} / {GLOSSARY_TERMS.length}
              </span>{' '}
              枚解放済み
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openGlossary}
          className="tactile-btn btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
        >
          用語図鑑を開く
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* Crisp custom hardware illustrations (SVG) */
function CpuMiniIllustration() {
  return (
    <svg viewBox="0 0 360 74" className="h-16 w-full">
      <rect x="6" y="10" width="136" height="54" rx="8" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.5" />
      <text x="16" y="26" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#2563EB">CPU</text>
      <rect x="16" y="33" width="36" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
      <text x="34" y="47" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#92400E">PC</text>
      <rect x="57" y="33" width="36" height="22" rx="4" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1" />
      <text x="75" y="47" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#3730A3">IR</text>
      <rect x="98" y="33" width="36" height="22" rx="4" fill="#ECFDF5" stroke="#059669" strokeWidth="1" />
      <text x="116" y="47" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#065F46">ACC</text>
      {/* Buses */}
      <line x1="142" y1="26" x2="226" y2="26" stroke="#D97706" strokeWidth="2.5" />
      <text x="184" y="21" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#B45309">ADDR [05]</text>
      <line x1="142" y1="48" x2="226" y2="48" stroke="#2563EB" strokeWidth="2.5" />
      <text x="184" y="61" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#1D4ED8">DATA 12</text>
      {/* RAM */}
      <rect x="226" y="10" width="128" height="54" rx="8" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.5" />
      <text x="236" y="25" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#475569">RAM</text>
      <rect x="236" y="31" width="108" height="12" rx="3" fill="#F1F5F9" />
      <text x="242" y="40" fontSize="8" fontFamily="monospace" fill="#181C24">[00] LOAD [05]</text>
      <rect x="236" y="46" width="108" height="12" rx="3" fill="#DBEAFE" />
      <text x="242" y="55" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#1E40AF">[05] DATA = 12</text>
    </svg>
  );
}

function LogicMiniIllustration() {
  return (
    <svg viewBox="0 0 360 74" className="h-16 w-full">
      {/* Inputs */}
      <rect x="12" y="14" width="30" height="18" rx="4" fill="#059669" />
      <text x="27" y="26" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#FFF">A:1</text>
      <rect x="12" y="44" width="30" height="18" rx="4" fill="#181C24" />
      <text x="27" y="56" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#FFF">B:0</text>
      {/* Wires */}
      <path d="M42 23 H118 M42 53 H85 V33 H118" fill="none" stroke="#059669" strokeWidth="2.2" />
      <path d="M85 53 H200" fill="none" stroke="#94A3B8" strokeWidth="2" />
      {/* Real XOR Gate shape */}
      <path d="M114 14 Q124 28 114 42" fill="none" stroke="#181C24" strokeWidth="2" />
      <path d="M120 14 Q130 28 120 42 H144 Q162 42 170 28 Q162 14 144 14 Z" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.8" />
      <text x="142" y="31" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#181C24">XOR</text>
      {/* Output S */}
      <line x1="170" y1="28" x2="292" y2="28" stroke="#059669" strokeWidth="2.5" />
      <circle cx="312" cy="28" r="13" fill="#059669" stroke="#181C24" strokeWidth="1.5" />
      <text x="312" y="32" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#FFF">S=1</text>
      {/* Real AND Gate shape */}
      <path d="M200 40 H220 A13 13 0 0 1 220 66 H200 Z" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.8" />
      <text x="216" y="56" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#181C24">AND</text>
      <line x1="233" y1="53" x2="292" y2="53" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="312" cy="53" r="11" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.5" />
      <text x="312" y="57" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#475569">C=0</text>
    </svg>
  );
}

function RoutingMiniIllustration() {
  return (
    <svg viewBox="0 0 360 74" className="h-16 w-full">
      <line x1="56" y1="37" x2="304" y2="37" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="5 4" />
      {/* PC */}
      <rect x="10" y="20" width="54" height="34" rx="7" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.5" />
      <text x="37" y="40" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#181C24">PC-A</text>
      {/* Router */}
      <circle cx="180" cy="37" r="21" fill="#4F46E5" stroke="#181C24" strokeWidth="1.5" />
      <text x="180" y="41" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#FFF">ROUTER</text>
      {/* Packet badges */}
      <rect x="74" y="10" width="76" height="19" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
      <text x="112" y="23" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#92400E">MAC: AA→R1</text>
      <rect x="210" y="10" width="78" height="19" rx="4" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="1" />
      <text x="249" y="23" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#3730A3">MAC: R1→SRV</text>
      <text x="180" y="70" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
        IP: 192.168.1.10 → 192.168.2.50（不変）
      </text>
      {/* Server */}
      <rect x="296" y="20" width="54" height="34" rx="7" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.5" />
      <text x="323" y="40" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#181C24">SRV</text>
    </svg>
  );
}

function SubnetMiniIllustration() {
  return (
    <svg viewBox="0 0 360 74" className="h-16 w-full">
      <text x="8" y="16" fontSize="8.5" fontFamily="monospace" fill="#64748B">.0</text>
      <text x="96" y="16" fontSize="8.5" fontFamily="monospace" fill="#64748B">.64</text>
      <text x="180" y="16" fontSize="8.5" fontFamily="monospace" fill="#64748B">.128</text>
      <text x="330" y="16" fontSize="8.5" fontFamily="monospace" fill="#64748B">.255</text>
      <rect x="8" y="22" width="344" height="32" rx="7" fill="#FFFFFF" stroke="#181C24" strokeWidth="1.5" />
      <rect x="10" y="24" width="86" height="28" rx="5" fill="#2563EB" />
      <text x="53" y="41" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#FFF">/26 (62台)</text>
      <rect x="98" y="24" width="44" height="28" rx="5" fill="#059669" />
      <text x="120" y="41" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#FFF">/27</text>
      <rect x="144" y="24" width="24" height="28" rx="5" fill="#D97706" />
      <text x="156" y="41" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#FFF">/28</text>
      <text x="260" y="41" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#94A3B8">空き帯域 .112〜.255</text>
      <text x="180" y="68" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#92400E">
        2進境界: 11 | 000000（ネット部 | ホスト部）
      </text>
    </svg>
  );
}
