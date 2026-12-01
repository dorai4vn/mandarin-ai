import { learningStats } from './learning';

/** One HSK 3.0 level entry for the Visual Hanzi gallery header. */
export type HskLevel = {
  /** Any positive level number; only levels with a dataset provider are `available`. */
  id: number;
  label: string; // pill label, e.g. "Cấp 1"
  title: string; // module title
  subtitle: string;
  /** `available` levels have a dataset; `soon` levels are disabled placeholders (no fake data). */
  status: 'available' | 'soon';
};

/** Registry: add a level here (and its dataset loader in `hskLevelStats`) — the gallery is unchanged. */
export const HSK_LEVELS: readonly HskLevel[] = [
  {
    id: 1,
    label: 'Cấp 1',
    title: 'HSK 3.0 · Cấp 1',
    subtitle: 'Thư viện hình gợi nhớ theo cấu trúc HSK 3.0',
    status: 'available',
  },
  { id: 2, label: 'Cấp 2', title: 'HSK 3.0 · Cấp 2', subtitle: '', status: 'soon' },
  { id: 3, label: 'Cấp 3', title: 'HSK 3.0 · Cấp 3', subtitle: '', status: 'soon' },
];

export const DEFAULT_HSK_LEVEL = HSK_LEVELS[0]!;

export type HskLevelStats = {
  characters: number;
  images: number;
  supplementary: number;
  examples: number;
  counting: number;
  contrast: number;
};

/** Counts derived from the actual dataset; undefined for levels without data. */
export function hskLevelStats(level: HskLevel): HskLevelStats | undefined {
  const provider = LEVEL_STATS_PROVIDERS[level.id];
  return provider ? provider() : undefined;
}

/** Dataset providers per level id. Level 1 is the only real dataset; others stay unregistered. */
const LEVEL_STATS_PROVIDERS: Record<number, () => HskLevelStats> = {
  1: () => {
    const s = learningStats();
    return {
      characters: s.total,
      images: s.image + s.imageCaption,
      supplementary: s.contextual + s.counting + s.contrast,
      examples: s.contextual,
      counting: s.counting,
      contrast: s.contrast,
    };
  },
};
