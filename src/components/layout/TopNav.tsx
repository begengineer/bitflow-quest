import { BarChart3, BookOpen, Cpu, Home, Network, Star } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useMetricsStore } from '../../store/useMetricsStore';
import { STAGE_LIST } from '../../data/stages';

export function TopNav() {
  const { view, selectedWorld, progress, goHome, openWorld, openGlossary } = useGameStore();
  const { summary, openStatsModal } = useMetricsStore();

  const totalStars = Object.values(progress).reduce((acc, p) => acc + (p.stars ?? 0), 0);
  const maxStars = STAGE_LIST.length * 3;

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9D6CC] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={goHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          {/* Minimalist technical register-mark logo */}
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#181C24] bg-[#181C24] font-mono text-xs font-bold text-white transition-transform group-hover:-rotate-3">
            01
          </span>
          <div className="leading-none">
            <span className="font-mono text-[15px] font-bold tracking-tight text-[#181C24]">
              BitFlow Quest
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-1">
          <NavTab active={view === 'home'} onClick={goHome} icon={<Home className="h-3.5 w-3.5" />} label="一覧" />
          <NavTab
            active={(view === 'world' || view === 'stage') && selectedWorld === 'architecture'}
            onClick={() => openWorld('architecture')}
            icon={<Cpu className="h-3.5 w-3.5" />}
            label="アーキテクチャ"
          />
          <NavTab
            active={(view === 'world' || view === 'stage') && selectedWorld === 'network'}
            onClick={() => openWorld('network')}
            icon={<Network className="h-3.5 w-3.5" />}
            label="ネットワーク"
          />
          <NavTab
            active={view === 'glossary'}
            onClick={openGlossary}
            icon={<BookOpen className="h-3.5 w-3.5" />}
            label="用語図鑑"
          />
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openStatsModal}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-full border border-[#D9D6CC] bg-[#FAF9F5] px-2.5 py-1 text-xs font-bold text-[#181C24] hover:border-[#181C24] hover:bg-white"
            title="訪問者数・みんなの利用統計を見る"
          >
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            <BarChart3 className="h-3.5 w-3.5 text-[#2563EB]" />
            <span className="hidden text-[11px] text-[#64748B] sm:inline">訪問</span>
            <span className="font-mono font-extrabold text-[#181C24]">
              {summary ? summary.totalVisits.toLocaleString() : '—'}
            </span>
          </button>

          <div
            className="flex items-center gap-1.5 rounded-full border border-[#E2DFD5] bg-[#FAF9F5] px-3 py-1"
            title="獲得スター数"
          >
            <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" />
            <span className="font-mono text-xs font-bold text-[#181C24]">
              {totalStars}
              <span className="font-normal text-[#94A3B8]">/{maxStars}</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3 ${
        active
          ? 'bg-[#181C24] text-white'
          : 'text-[#475569] hover:bg-[#F1EFE9] hover:text-[#181C24]'
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </button>
  );
}
