import { describe, expect, it } from 'vitest';
import { CHAPTER_01 } from './chapter01';
import { CHAPTER_02 } from './chapter02';
import { CHAPTER_03 } from './chapter03';
import { isRuntimeStop } from './DiscoveryPreview';

describe('learner (integrated tab) runtime stops', () => {
  const chars = [...CHAPTER_01.chars, ...CHAPTER_02.chars, ...CHAPTER_03.chars];
  it('covers 12 characters and shows only publicly servable stops', () => {
    expect(chars).toHaveLength(12);
    const shown = chars.flatMap((c) => c.stops.filter(isRuntimeStop));
    for (const s of shown) {
      expect(s.private).toBeFalsy();
      if (s.asset) expect(s.asset.startsWith('/hanzi-discovery/')).toBe(true);
    }
    expect(shown).toHaveLength(59);
    for (const c of chars) expect(c.stops.filter(isRuntimeStop).length).toBeGreaterThanOrEqual(3);
  });
});
