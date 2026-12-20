import { ArrowLeft, CheckCircle2, Play, Star } from 'lucide-react';
import { STAGE_LIST } from '../../data/stages';
import { useGameStore } from '../../store/useGameStore';
import type { ModuleType, StageMeta } from '../../types/game';

const MODULE_META: Record<ModuleType, { title: string; subtitle: string; tag: string }> = {
  'cpu-cycle': {
    title: 'CPUの命令実行サイクル',
    subtitle: 'フェッチ・デコード・実行とアドレス/データバスの動作を確認',
    tag: 'CH.01',
  },
  logic: {
    title: '論理回路と2進数演算',
    subtitle: '論理ゲートを組み合わせて半加算器やド・モルガンの法則を検証',
    tag: 'CH.02',
  },
  routing: {
    title: 'パケット転送とルーティング',
    subtitle: 'L2スイッチとL3ルータの転送、MAC書き換えとIP不変の原則を確認',
    tag: 'CH.03',
  },
  subnet: {
    title: 'サブネット分割とIPアドレス設計',
    subtitle: 'CIDR表記・ネットワーク境界・2^h−2 のホスト数計算を視覚的に理解',
    tag: 'CH.04',
  },
};

export function WorldMapView() {
  const { selectedWorld, progress, goHome, openWorld, openStage } = useGameStore();
  const isArch = selectedWorld === 'architecture';
  const moduleTypes: ModuleType[] = isArch ? ['cpu-cycle', 'logic'] : ['routing', 'subnet'];

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCD8CE] pb-4">
        <div>
          <button
            type="button"
            onClick={goHome}
            className="mb-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#64748B] hover:text-[#181C24]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            演習一覧へ戻る
          </button>
          <h1 className="text-2xl font-black text-[#181C24]">
            {isArch ? 'コンピュータアーキテクチャ演習' : 'ネットワーク演習'}
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-[#D9D6CC] bg-white p-1">
          <button
            type="button"
            onClick={() => openWorld('architecture')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              isArch ? 'bg-[#181C24] text-white' : 'text-[#64748B] hover:text-[#181C24]'
            }`}
          >
            アーキテクチャ
          </button>
          <button
            type="button"
            onClick={() => openWorld('network')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              !isArch ? 'bg-[#181C24] text-white' : 'text-[#64748B] hover:text-[#181C24]'
            }`}
          >
            ネットワーク
          </button>
        </div>
      </div>

      <div className="mt-7 space-y-8">
        {moduleTypes.map((mod) => {
          const info = MODULE_META[mod];
          const stages = STAGE_LIST.filter((s) => s.moduleType === mod);
          return (
            <section key={mod}>
              <div className="mb-3 flex items-baseline gap-2.5">
                <span className="rounded bg-[#181C24] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {info.tag}
                </span>
                <h2 className="text-lg font-extrabold text-[#181C24]">{info.title}</h2>
                <span className="hidden text-xs text-[#64748B] sm:inline">— {info.subtitle}</span>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {stages.map((stage, idx) => (
                  <StageWorkbookCard
                    key={stage.id}
                    stage={stage}
                    index={idx + 1}
                    progress={progress[stage.id]}
                    onPlay={() => openStage(stage.id)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function StageWorkbookCard({
  stage,
  index,
  progress,
  onPlay,
}: {
  stage: StageMeta;
  index: number;
  progress?: { cleared: boolean; stars: number };
  onPlay: () => void;
}) {
  const cleared = Boolean(progress?.cleared);
  const stars = progress?.stars ?? 0;

  return (
    <div
      className={`paper-card flex flex-col justify-between rounded-2xl p-4 transition hover:border-[#181C24] ${
        cleared ? 'border-[#6EE7B7]' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-[#64748B]">STAGE 0{index}</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-3.5 w-3.5 ${
                  n <= stars ? 'fill-[#D97706] text-[#D97706]' : 'text-[#D6D3CB]'
                }`}
              />
            ))}
          </div>
        </div>

        <h3 className="mt-2 text-sm font-extrabold text-[#181C24]">{stage.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">{stage.subtitle}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {stage.examTopics.map((topic) => (
            <span
              key={topic}
              className="rounded border border-[#E5E2D9] bg-[#FAF9F5] px-2 py-0.5 text-[10px] font-semibold text-[#475569]"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#ECEAE2] pt-3">
        {cleared ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            クリア済
          </span>
        ) : (
          <span className="font-mono text-[11px] font-semibold text-[#94A3B8]">
            Lv.{stage.difficulty}
          </span>
        )}
        <button
          type="button"
          onClick={onPlay}
          className="tactile-btn btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
        >
          <Play className="h-3 w-3 fill-current" />
          {cleared ? '再挑戦' : '開く'}
        </button>
      </div>
    </div>
  );
}
