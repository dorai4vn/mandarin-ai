'use client';
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { HskModuleHeader } from './HskModuleHeader';
import { DEFAULT_HSK_LEVEL } from './hskLevels';
import { LearningVisualCard } from './LearningVisualCard';
import { REPRESENTATION_LABEL, learningList, type LearningRepresentation } from './learning';

// Lazy: the three-chapter discovery data/art only loads when the tab opens (integrated learner view).
const loadDiscovery = () => import('./discovery/DiscoveryTab');
const DiscoveryTab = lazy(loadDiscovery);
const prefetchHistoryView = () => void loadDiscovery().catch(() => undefined);

type Tab = 'mnemonic' | 'history';
const TABS: { id: Tab; label: string }[] = [
  { id: 'mnemonic', label: 'Hình gợi nhớ' },
  { id: 'history', label: 'Lịch sử Hán tự' },
];

type Filter = 'all' | 'image' | 'contextual' | 'counting' | 'contrast';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'image', label: REPRESENTATION_LABEL.image },
  { id: 'contextual', label: REPRESENTATION_LABEL.contextual },
  { id: 'counting', label: REPRESENTATION_LABEL.counting },
  { id: 'contrast', label: REPRESENTATION_LABEL.contrast },
];
const group = (r: LearningRepresentation): Filter => (r === 'image-caption' ? 'image' : r);

/** Default learner gallery: 246 active characters, accepted representation only. */
export function LearningGallery() {
  const [filter, setFilter] = useState<Filter>('all');
  const [tab, setTab] = useState<Tab>('mnemonic');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const n = TABS.length;
    const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : -1;
    if (e.key === 'Home' || e.key === 'End' || j >= 0) {
      e.preventDefault();
      const t = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : j;
      setTab(TABS[t]!.id);
      tabRefs.current[t]?.focus();
    }
  };
  // Deep link: ?tab=history opens the history tab (read after mount to stay hydration-safe).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tab') !== 'history') return;
    const id = window.setTimeout(() => setTab('history'), 0);
    return () => window.clearTimeout(id);
  }, []);
  // Prefetch the small history chunk shortly after mount so the tab opens instantly.
  useEffect(() => {
    const id = window.setTimeout(prefetchHistoryView, 1500);
    return () => window.clearTimeout(id);
  }, []);
  const all = learningList();
  const count = (f: Filter) =>
    f === 'all' ? all.length : all.filter((v) => group(v.representation) === f).length;
  const shown = all.filter((v) => filter === 'all' || group(v.representation) === filter);
  return (
    <div data-testid="learning-gallery">
      <HskModuleHeader level={DEFAULT_HSK_LEVEL} />
      <div role="tablist" aria-label="Nội dung cấp HSK" className="mb-4 flex gap-2">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`hsk-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`hsk-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            data-testid={`hsk-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            onPointerEnter={prefetchHistoryView}
            onFocus={prefetchHistoryView}
            onKeyDown={(e) => onTabKey(e, i)}
            className={`min-h-[44px] rounded-control border px-4 text-sm ${
              tab === t.id
                ? 'border-primary bg-primary-subtle font-semibold text-primary-strong'
                : 'border-line text-fg-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="hsk-panel-history"
        aria-labelledby="hsk-tab-history"
        hidden={tab !== 'history'}
        data-testid="hsk-panel-history"
      >
        {tab === 'history' ? (
          <Suspense
            fallback={
              <p className="text-sm text-fg-muted" role="status" data-testid="discovery-loading">
                Đang tải lịch sử Hán tự…
              </p>
            }
          >
            <DiscoveryTab />
          </Suspense>
        ) : null}
      </div>
      {tab === 'mnemonic' ? (
        <div
          role="tabpanel"
          id="hsk-panel-mnemonic"
          aria-labelledby="hsk-tab-mnemonic"
          data-testid="hsk-panel-mnemonic"
        >
          <p className="mb-3 text-xs font-semibold text-accent-text" data-testid="learning-notice">
            Gợi nhớ hiện đại — không phải bằng chứng lịch sử.
          </p>
          <div
            role="group"
            aria-label="Lọc theo kiểu minh họa"
            className="mb-3 flex flex-wrap gap-2"
          >
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                data-testid={`learning-filter-${f.id}`}
                onClick={() => setFilter(f.id)}
                className={`min-h-[44px] rounded-control border px-3 text-sm ${
                  filter === f.id ? 'border-accent-text font-semibold' : 'border-line'
                }`}
              >
                {f.label} ({count(f.id)})
              </button>
            ))}
          </div>
          <ul
            className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            data-testid="learning-grid"
            aria-label="Chữ Hán đang học"
          >
            {shown.map((v) => (
              <li key={v.char.hanzi} className="min-w-0 [&>*]:h-full">
                <LearningVisualCard glyph={v.char.hanzi} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
