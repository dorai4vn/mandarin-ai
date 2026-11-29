import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEGINNER, activeChars } from './beginner200';
import approval from './learningApproval.json';
import remediationArt from './remediationArt.json';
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
    expect(s.replacementImages).toBe(49);
  });
  it('the 52 rejected originals are never resolved to an image; 说 keeps its image + caption', () => {
    for (const r of REMEDIATION) {
      const v = resolveLearningVisual(r.hanzi)!;
      if (r.action === 'retain-with-caption') {
        expect(r.hanzi).toBe('说');
        expect(v.imageSrc).toMatch(/^\/mnemonic-candidates\/.+\.webp$/);
        expect(v.captionVi).toBeTruthy();
      } else {
        expect(v.imageSrc, r.hanzi).toBeNull();
        if (v.replacementSrc) expect(v.replacementSrc).toMatch(/-r2\.webp$/);
      }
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

describe('r2 replacement provenance (run 46235425241)', () => {
  const root = new URL('../../../../', import.meta.url);
  const m = JSON.parse(
    readFileSync(
      new URL('docs/artifacts/mnemonic-art-manifest-run-46235425241.json', root),
      'utf8',
    ),
  ) as { spentUsdEstimated: number; entries: Record<string, { sha256: string; bytes: number }> };
  const rows = (
    approval as {
      entries: {
        hanzi: string;
        replacement?: { file: string; sha256: string; qc: string; overlay: string };
      }[];
    }
  ).entries.filter((e) => e.replacement);
  it('exactly 52 replacements match remediationArt.json, manifest and on-disk checksums', () => {
    expect(rows).toHaveLength(52);
    expect(m.spentUsdEstimated).toBeLessThanOrEqual(6);
    const art = new Map(remediationArt.characters.map((c) => [c.hanzi, c.artwork.file]));
    for (const e of rows) {
      const r = e.replacement!;
      expect(r.file, e.hanzi).toBe(art.get(e.hanzi));
      const buf = readFileSync(new URL(`apps/web/public/mnemonic-candidates/${r.file}`, root));
      expect(createHash('sha256').update(buf).digest('hex'), e.hanzi).toBe(r.sha256);
      expect(m.entries[r.file]?.sha256, e.hanzi).toBe(r.sha256);
    }
    expect(
      rows
        .filter((e) => e.replacement!.qc === 'held')
        .map((e) => e.hanzi)
        .sort(),
    ).toEqual(['昨', '宜', '租'].sort());
  });
  it('说 is retained and has no replacement', () => {
    expect(rows.some((e) => e.hanzi === '说')).toBe(false);
  });
});
