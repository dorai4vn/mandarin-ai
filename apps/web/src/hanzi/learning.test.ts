import { describe, expect, it } from 'vitest';
import { BEGINNER, activeChars } from './beginner200';
import { REMEDIATION } from './artworkRemediation';
import { learningList, learningStats, resolveLearningVisual } from './learning';

describe('learning resolver (accepted representation only)', () => {
  const s = learningStats();
  it('covers all 246 unique active entries: 193 images + 53 remediation', () => {
    expect(s.total).toBe(246);
    expect(new Set(learningList().map((v) => v.char.hanzi)).size).toBe(246);
    expect(s.image).toBe(193);
    expect(s.remediation).toBe(53);
    expect(s.contextual).toBe(42);
    expect(s.counting).toBe(7);
    expect(s.contrast).toBe(3);
    expect(s.imageCaption).toBe(1);
    expect(s.withOriginalImage).toBe(194);
  });
  it('the 52 rejected originals are never resolved to an image; 说 keeps its image + caption', () => {
    for (const r of REMEDIATION) {
      const v = resolveLearningVisual(r.hanzi)!;
      if (r.action === 'retain-with-caption') {
        expect(r.hanzi).toBe('说');
        expect(v.imageSrc).toMatch(/^\/mnemonic-candidates\/.+\.webp$/);
        expect(v.captionVi).toBeTruthy();
      } else expect(v.imageSrc, r.hanzi).toBeNull();
    }
  });
  it('approval file matches dataset artwork files for eligible images', () => {
    for (const c of activeChars(BEGINNER)) {
      const v = resolveLearningVisual(c.hanzi)!;
      if (v.imageSrc) expect(v.imageSrc).toBe(`/mnemonic-candidates/${c.artwork.file}`);
    }
  });
  it('archive characters and unknown glyphs are not learning entries', () => {
    expect(resolveLearningVisual('山')).toBeNull();
    expect(resolveLearningVisual('龍')).toBeNull();
  });
});
