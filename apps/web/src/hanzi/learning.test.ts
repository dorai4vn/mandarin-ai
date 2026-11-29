import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BEGINNER, activeChars } from './beginner200';
import approval from './learningApproval.json';
import remediationArt from './remediationArt.json';
import remediationArtR3 from './remediationArtR3.json';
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
    expect(s.replacementImages).toBe(52);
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
        if (v.replacementSrc) expect(v.replacementSrc).toMatch(/-r[23]\.webp$/);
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

describe('r2 + r3 replacement provenance (runs 46235425241, 46249296055)', () => {
  const root = new URL('../../../../', import.meta.url);
  type Man = { spentUsdEstimated: number; entries: Record<string, { sha256: string }> };
  const load = (id: string) =>
    JSON.parse(
      readFileSync(new URL(`docs/artifacts/mnemonic-art-manifest-run-${id}.json`, root), 'utf8'),
    ) as Man;
  const m2 = load('46235425241');
  const m3 = load('46249296055');
  const rows = (
    approval as {
      entries: {
        hanzi: string;
        replacement?: {
          file: string;
          sha256: string;
          runId: string;
          qc: string;
          overlay: string;
          supersedes?: { file: string; sha256: string; qc: string };
        };
      }[];
    }
  ).entries.filter((e) => e.replacement);
  const R3 = ['昨', '宜', '租'];
  it('52 replacements: 49 r2 + 3 r3, all matching dataset, manifests and on-disk checksums', () => {
    expect(rows).toHaveLength(52);
    expect(m3.spentUsdEstimated).toBeCloseTo(6.006, 6);
    expect(m3.spentUsdEstimated).toBeLessThanOrEqual(6.1);
    const art = new Map(remediationArt.characters.map((c) => [c.hanzi, c.artwork.file]));
    for (const c of remediationArtR3.characters) art.set(c.hanzi, c.artwork.file);
    for (const e of rows) {
      const r = e.replacement!;
      const isR3 = R3.includes(e.hanzi);
      expect(r.file, e.hanzi).toBe(art.get(e.hanzi));
      expect(r.file.endsWith(isR3 ? '-r3.webp' : '-r2.webp'), e.hanzi).toBe(true);
      expect(r.runId).toBe(isR3 ? '46249296055' : '46235425241');
      const buf = readFileSync(new URL(`apps/web/public/mnemonic-candidates/${r.file}`, root));
      expect(createHash('sha256').update(buf).digest('hex'), e.hanzi).toBe(r.sha256);
      expect((isR3 ? m3 : m2).entries[r.file]?.sha256, e.hanzi).toBe(r.sha256);
      expect(r.qc, e.hanzi).toBe('candidate-pass');
    }
  });
  it('r3 supersedes held r2: prior 302 manifest entries unchanged, r2 files kept on disk', () => {
    for (const k of Object.keys(m2.entries)) expect(m3.entries[k]).toEqual(m2.entries[k]);
    expect(Object.keys(m3.entries)).toHaveLength(Object.keys(m2.entries).length + 3);
    for (const e of rows.filter((x) => R3.includes(x.hanzi))) {
      const s = e.replacement!.supersedes!;
      expect(s.qc).toBe('held');
      expect(m2.entries[s.file]?.sha256).toBe(s.sha256);
      expect(() =>
        readFileSync(new URL(`apps/web/public/mnemonic-candidates/${s.file}`, root)),
      ).not.toThrow();
    }
  });
  it('说 is retained and has no replacement', () => {
    expect(rows.some((e) => e.hanzi === '说')).toBe(false);
  });
});
