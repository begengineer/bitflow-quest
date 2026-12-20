import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { useMetricsStore } from '../../store/useMetricsStore';
import type { ModuleType } from '../../types/game';
import { MechanicalCounter } from './MechanicalCounter';

const MODULE_LABELS: { key: ModuleType; label: string; color: string }[] = [
  { key: 'cpu-cycle', label: 'CPUの命令実行サイクル', color: '#2563EB' },
  { key: 'logic', label: '論理回路と2進数演算', color: '#059669' },
  { key: 'routing', label: 'パケット転送とルーティング', color: '#4F46E5' },
  { key: 'subnet', label: 'サブネット分割とIPアドレス設計', color: '#D97706' },
];

export function UsageStatsModal() {
  const { summary, loading, statsModalOpen, closeStatsModal, refresh } = useMetricsStore();

  const maxDaily = Math.max(
    1,
    ...(summary?.last7Days.map((d) => d.visits) ?? [1])
  );

  const maxPlays = Math.max(
    1,
    ...MODULE_LABELS.map((m) => summary?.modulePlays[m.key] ?? 0)
  );

  return (
    <AnimatePresence>
      {statsModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeStatsModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C24]/50 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ scale: 0.96, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="ink-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E2D9] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#047857]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                    {summary?.source === 'server' ? 'サーバー集計中' : 'ローカル計測モード'}
                  </span>
                </div>
                <h2 className="mt-1.5 flex items-center gap-2 text-lg font-black text-[#181C24]">
                  <BarChart3 className="h-5 w-5 text-[#2563EB]" />
                  訪問者数・みんなの利用状況
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void refresh()}
                  disabled={loading}
                  title="最新データを取得"
                  className="tactile-btn btn-secondary rounded-lg p-2 disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={closeStatsModal}
                  aria-label="閉じる"
                  className="tactile-btn btn-secondary rounded-lg p-2"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {summary ? (
              <div className="mt-4 space-y-5">
                {/* 4 Key Counter Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <StatBox
                    icon={<Activity className="h-4 w-4 text-[#2563EB]" />}
                    label="累計訪問数"
                    value={
                      <MechanicalCounter value={summary.totalVisits} digits={4} size="sm" />
                    }
                    unit="回"
                  />
                  <StatBox
                    icon={<Users className="h-4 w-4 text-[#4F46E5]" />}
                    label="ユニーク訪問者"
                    value={
                      <MechanicalCounter value={summary.uniqueVisitors} digits={4} size="sm" />
                    }
                    unit="人"
                  />
                  <StatBox
                    icon={<Calendar className="h-4 w-4 text-[#D97706]" />}
                    label="今日の訪問"
                    value={
                      <MechanicalCounter value={summary.todayVisits} digits={4} size="sm" />
                    }
                    unit="回"
                  />
                  <StatBox
                    icon={<CheckCircle2 className="h-4 w-4 text-[#059669]" />}
                    label="累計クリア数"
                    value={
                      <MechanicalCounter value={summary.totalStageClears} digits={4} size="sm" />
                    }
                    unit="件"
                  />
                </div>

                {/* 7-Day Daily Visits Bar Chart */}
                <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-[#181C24]">
                      直近7日間の訪問推移
                    </h3>
                    <span className="font-mono text-[10px] text-[#64748B]">日別アクセス回数</span>
                  </div>

                  <div className="mt-3 grid grid-cols-7 items-end gap-2 pt-2">
                    {summary.last7Days.map((day, idx) => {
                      const heightPct = Math.max(8, Math.round((day.visits / maxDaily) * 100));
                      const isToday = idx === summary.last7Days.length - 1;
                      return (
                        <div key={day.date} className="flex flex-col items-center gap-1">
                          <span className="font-mono text-[10px] font-bold text-[#334155]">
                            {day.visits}
                          </span>
                          <div className="flex h-20 w-full items-end justify-center rounded-md bg-white/80 p-1">
                            <div
                              className={`w-full max-w-[28px] rounded-t transition-all duration-300 ${
                                isToday ? 'bg-[#2563EB]' : 'bg-[#94A3B8]'
                              }`}
                              style={{
                                height: day.visits === 0 ? '4px' : `${heightPct}%`,
                              }}
                            />
                          </div>
                          <span
                            className={`font-mono text-[10px] ${
                              isToday ? 'font-extrabold text-[#2563EB]' : 'text-[#64748B]'
                            }`}
                          >
                            {day.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Module Popularity Breakdown */}
                <div className="rounded-xl border border-[#E5E2D9] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-[#181C24]">
                      分野別の挑戦・クリア状況
                    </h3>
                    <span className="text-[10px] font-semibold text-[#64748B]">
                      どの分野がよく使われているか
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {MODULE_LABELS.map((m) => {
                      const plays = summary.modulePlays[m.key] ?? 0;
                      const clears = summary.moduleClears[m.key] ?? 0;
                      const widthPct = plays === 0 ? 0 : Math.max(6, Math.round((plays / maxPlays) * 100));
                      return (
                        <div key={m.key}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#181C24]">{m.label}</span>
                            <span className="font-mono text-[11px] text-[#475569]">
                              挑戦 <strong className="text-[#181C24]">{plays}</strong>回 ・ クリア{' '}
                              <strong className="text-[#059669]">{clears}</strong>回
                            </span>
                          </div>
                          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#F1EFE9]">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${widthPct}%`, backgroundColor: m.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#64748B]">
                  {summary.source === 'server'
                    ? '※ 訪問者数はサーバー側（data/metrics.json）にリアルタイム保存されています。同一セッション内の画面移動では重複カウントされず、別ブラウザや新規訪問ごとに正確にカウントされます。'
                    : '※ 静的サイト環境のためブラウザローカルで計測しています。公開サーバーで全ユーザー合算を行うには環境変数 VITE_METRICS_API_URL に計測APIを設定してください。'}
                </p>
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-[#64748B]">読み込み中...</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatBox({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  unit: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
        {icon}
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        {value}
        <span className="text-[11px] font-bold text-[#64748B]">{unit}</span>
      </div>
    </div>
  );
}
