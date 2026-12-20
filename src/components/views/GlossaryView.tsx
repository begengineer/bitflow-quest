import { useState } from 'react';
import { ArrowLeft, Lightbulb, Lock, Search } from 'lucide-react';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useGameStore } from '../../store/useGameStore';
import type { WorldId } from '../../types/game';

export function GlossaryView() {
  const { unlockedTermIds, goHome } = useGameStore();
  const [filter, setFilter] = useState<'all' | WorldId>('all');
  const [query, setQuery] = useState('');

  const unlockedSet = new Set(unlockedTermIds);

  const filtered = GLOSSARY_TERMS.filter((item) => {
    if (filter !== 'all' && item.world !== filter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        item.term.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q)
      );
    }
    return true;
  });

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
          <h1 className="text-2xl font-black text-[#181C24]">基本情報技術者試験 用語図鑑</h1>
          <p className="mt-0.5 text-xs text-[#64748B]">
            解放済み：<span className="font-mono font-bold text-[#181C24]">{unlockedTermIds.length} / {GLOSSARY_TERMS.length}</span> カード
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="キーワードで絞り込み..."
              className="rounded-xl border border-[#D9D6CC] bg-white py-1.5 pl-8 pr-3 text-xs text-[#181C24] placeholder-[#94A3B8] focus:border-[#181C24] focus:outline-none"
            />
          </div>
          <div className="inline-flex rounded-xl border border-[#D9D6CC] bg-white p-1 text-xs font-bold">
            {(['all', 'architecture', 'network'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  filter === f ? 'bg-[#181C24] text-white' : 'text-[#64748B] hover:text-[#181C24]'
                }`}
              >
                {f === 'all' ? 'すべて' : f === 'architecture' ? 'アーキテクチャ' : 'ネットワーク'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {filtered.map((term) => {
          const isUnlocked = unlockedSet.has(term.id);
          return (
            <article
              key={term.id}
              className={`paper-card rounded-2xl p-5 ${!isUnlocked ? 'bg-[#FAF9F5] opacity-75' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                      term.world === 'architecture'
                        ? 'bg-[#EFF6FF] text-[#2563EB]'
                        : 'bg-[#EEF2FF] text-[#4F46E5]'
                    }`}
                  >
                    {term.category}
                  </span>
                  <h2 className="mt-1.5 text-base font-extrabold text-[#181C24]">{term.term}</h2>
                  <p className="font-mono text-[11px] text-[#64748B]">{term.reading}</p>
                </div>
                {!isUnlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D9D6CC] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#64748B]">
                    <Lock className="h-3 w-3" />
                    未解放
                  </span>
                )}
              </div>

              {isUnlocked ? (
                <div className="mt-3 space-y-2.5">
                  <p className="text-xs font-bold leading-relaxed text-[#181C24]">{term.shortDesc}</p>
                  <p className="text-xs leading-relaxed text-[#475569]">{term.detailDesc}</p>
                  <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#B45309]">
                      <Lightbulb className="h-3.5 w-3.5" />
                      出題ひっかけポイント
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#78350F]">{term.examTip}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[#94A3B8]">
                  関連ステージをクリアすると詳細解説と出題対策メモが開きます。
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
