'use client';
import { useState } from 'react';
import { LearningVisualCard } from './LearningVisualCard';
import {
  REPRESENTATION_LABEL,
  learningList,
  learningStats,
  type LearningRepresentation,
} from './learning';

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
  const all = learningList();
  const stats = learningStats();
  const count = (f: Filter) =>
    f === 'all' ? all.length : all.filter((v) => group(v.representation) === f).length;
  const shown = all.filter((v) => filter === 'all' || group(v.representation) === filter);
  return (
    <div data-testid="learning-gallery">
      <p className="mb-2 text-sm" data-testid="learning-summary" role="status">
        {stats.total} chữ đang học · {stats.image + stats.imageCaption} hình gợi nhớ ·{' '}
        {stats.remediation - stats.imageCaption} thẻ ví dụ, đếm số và so sánh.
      </p>
      <p className="mb-3 text-xs font-semibold text-accent-text" data-testid="learning-notice">
        Gợi nhớ hiện đại — không phải bằng chứng lịch sử.
      </p>
      <div role="group" aria-label="Lọc theo kiểu minh họa" className="mb-3 flex flex-wrap gap-2">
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
  );
}
