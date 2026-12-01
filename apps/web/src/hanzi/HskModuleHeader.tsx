import type { ReactNode } from 'react';
import { HSK_LEVELS, hskLevelStats, type HskLevel } from './hskLevels';

const icon = 'h-5 w-5 shrink-0';
const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={icon}
  >
    {children}
  </svg>
);
const Layers = () => (
  <Svg>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </Svg>
);
const Lock = () => (
  <Svg>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
const Hanzi = () => (
  <Svg>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M12 4v16M4 12h16" />
  </Svg>
);
const Picture = () => (
  <Svg>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 16 5-5 4 4 3-3 6 5" />
  </Svg>
);
const Cards = () => (
  <Svg>
    <rect x="3" y="7" width="13" height="12" rx="2" />
    <path d="M8 4h11a2 2 0 0 1 2 2v9" />
  </Svg>
);

/**
 * Compact full-width HSK level module header (level selection only; card-type filters live in the
 * gallery). Level pills come from the registry; counts come from the dataset passed in.
 */
export function HskModuleHeader({
  level,
  onSelect,
}: {
  level: HskLevel;
  onSelect?: (l: HskLevel) => void;
}) {
  const stats = hskLevelStats(level);
  const groups = stats
    ? [
        { key: 'characters', icon: <Hanzi />, value: stats.characters, label: 'chữ Hán' },
        { key: 'images', icon: <Picture />, value: stats.images, label: 'hình gợi nhớ' },
        {
          key: 'supplementary',
          icon: <Cards />,
          value: stats.supplementary,
          label: 'thẻ bổ trợ',
          hint: `${stats.examples} câu ví dụ + ${stats.counting} đếm số + ${stats.contrast} so sánh`,
        },
      ]
    : [];
  return (
    <section
      aria-label={level.title}
      data-testid="hsk-module-header"
      data-level={level.id}
      className="relative mb-4 overflow-hidden rounded-panel border border-line bg-study-blue p-3 sm:p-4"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 240 80"
        preserveAspectRatio="xMaxYMax meet"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-20 text-study-blue-icon opacity-20 sm:block"
      >
        <path d="M0 80 70 20l30 30 40-40 100 70Z" fill="currentColor" />
      </svg>
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-study-blue-icon">
            <Layers />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-fg" data-testid="hsk-module-title">
              {level.title}
            </h2>
            <p className="text-sm text-fg-muted">{level.subtitle}</p>
          </div>
        </div>
        <div role="group" aria-label="Chọn cấp HSK" className="flex flex-wrap gap-2">
          {HSK_LEVELS.map((l) => {
            const active = l.id === level.id;
            const soon = l.status === 'soon';
            return (
              <button
                key={l.id}
                type="button"
                disabled={soon}
                aria-pressed={active}
                data-testid={`hsk-level-${l.id}`}
                onClick={() => onSelect?.(l)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  active
                    ? 'border-primary bg-primary font-semibold text-on-primary'
                    : 'border-line bg-transparent text-fg-muted disabled:cursor-not-allowed disabled:opacity-80'
                }`}
              >
                {soon ? <Lock /> : null}
                <span>{l.label}</span>
                {soon ? <span className="text-xs">Sắp ra mắt</span> : null}
              </button>
            );
          })}
        </div>
      </div>
      {stats ? (
        <ul
          data-testid="hsk-module-stats"
          className="relative mt-3 grid grid-cols-1 gap-2 rounded-card border border-line bg-surface p-3 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line"
        >
          {groups.map((g) => (
            <li
              key={g.key}
              data-testid={`hsk-stat-${g.key}`}
              className="flex items-center gap-3 sm:justify-center sm:px-3"
            >
              <span className="text-study-blue-icon">{g.icon}</span>
              <span className="min-w-0">
                <span className="text-lg font-bold text-fg">{g.value}</span>{' '}
                <span className="text-sm text-fg-muted">{g.label}</span>
                {g.hint ? <span className="block text-xs text-fg-muted">{g.hint}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
