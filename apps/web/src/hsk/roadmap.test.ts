import { describe, expect, it } from 'vitest';
import { buildRoadmap } from './roadmap';
import { HSK1_LESSONS } from './level1';

describe('buildRoadmap', () => {
  const groups = buildRoadmap(HSK1_LESSONS);
  it('places every lesson exactly once, in four units plus supplementary', () => {
    const ids = groups.flatMap((g) => g.lessons.map((l) => l.id));
    expect(ids).toHaveLength(HSK1_LESSONS.length);
    expect(new Set(ids).size).toBe(HSK1_LESSONS.length);
    expect(groups.filter((g) => !g.supplementary)).toHaveLength(4);
  });
  it('is stable and keeps level order inside a group', () => {
    expect(buildRoadmap(HSK1_LESSONS)).toEqual(groups);
    for (const g of groups) {
      const idx = g.lessons.map((l) => HSK1_LESSONS.findIndex((x) => x.id === l.id));
      expect(idx).toEqual([...idx].sort((a, b) => a - b));
    }
  });
});
