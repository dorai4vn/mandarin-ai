import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVATED_ASSETS_02, CHAPTER_02 } from './chapter02';
import { deriveReviewSvg } from './privateAssets';

const PUB = join(process.cwd(), 'public/hanzi-discovery');
const UP = join(process.cwd(), '../../docs/artifacts/r1a8-upstream');

/** Exact expected stop → public derived asset mapping (glyph:1-based stop). */
const EXPECTED: Record<string, string> = {};
for (const [g, k] of [
  ['人', 'ren'],
  ['父', 'fu'],
  ['母', 'mu'],
  ['子', 'zi'],
] as const) {
  EXPECTED[`${g}:1`] = `/hanzi-discovery/${k}-oracle-jgw.svg`;
  EXPECTED[`${g}:2`] = `/hanzi-discovery/${k}-bronze-zdic.svg`;
  EXPECTED[`${g}:3`] = `/hanzi-discovery/${k}-seal-zdic.svg`;
  EXPECTED[`${g}:4`] = `/hanzi-discovery/${k}-clerical-zdic.svg`;
}

describe('chapter02 (人 父 母 子) runtime glyphs', () => {
  it('has 5 stops per character: 4 local public glyphs + modern text; no private stops', () => {
    expect(CHAPTER_02.chars.map((c) => c.glyph)).toEqual(['人', '父', '母', '子']);
    for (const c of CHAPTER_02.chars) {
      expect(c.stops).toHaveLength(5);
      expect(c.stops.slice(0, 4).every((s) => s.asset && !s.private)).toBe(true);
      expect(c.stops[4]!.text).toBe(c.glyph);
      expect(c.stops[4]!.asset).toBeUndefined();
    }
    expect(ACTIVATED_ASSETS_02).toEqual(EXPECTED);
  });

  it('every stop maps to a distinct existing file and the labels/sources are distinct', () => {
    expect(new Set(Object.values(ACTIVATED_ASSETS_02)).size).toBe(16);
    for (const c of CHAPTER_02.chars) {
      expect(new Set(c.stops.map((s) => s.label)).size).toBe(5);
      for (const s of c.stops.slice(0, 4)) {
        expect(s.source.length, c.glyph).toBeGreaterThan(40);
        expect(s.caption.length).toBeGreaterThan(10);
      }
    }
  });

  it('JGW stops carry CC BY 4.0 attribution; zdic stops flag the unresolved third-party rights', () => {
    for (const c of CHAPTER_02.chars) {
      expect(c.stops[0]!.source).toMatch(/CC BY 4\.0/);
      expect(c.stops[0]!.source).toMatch(/Li, Qing-sheng & Bian, Yu-lin/);
      for (const s of c.stops.slice(1, 4)) expect(s.source).toMatch(/chặn phát hành/);
    }
  });

  it('public copies: MANIFEST hash matches, derived from byte-identical upstream originals, real path data', () => {
    const manifest = readFileSync(join(PUB, 'MANIFEST.txt'), 'utf8');
    for (const pub of Object.values(ACTIVATED_ASSETS_02)) {
      const f = pub.replace('/hanzi-discovery/', '');
      const orig = f.replace(/-(jgw|zdic)\.svg$/, '.svg');
      const raw = readFileSync(join(UP, orig));
      const bytes = readFileSync(join(PUB, f));
      const h = (b: Buffer) => createHash('sha256').update(b).digest('hex');
      expect(manifest, f).toContain(`${h(bytes)}  ${f}  (original sha256 ${h(raw)})`);
      expect(deriveReviewSvg(raw.toString('utf8')), f).toBe(bytes.toString('utf8'));
      expect(
        /<(script|style|image|use|foreignObject)|on\w+=|href|<!DOCTYPE|<!ENTITY/i.test(
          bytes.toString('utf8'),
        ),
        f,
      ).toBe(false);
      expect(/<path\b[^>]*\sd="[^"]{20,}"/.test(bytes.toString('utf8')), `${f}: glyph path`).toBe(
        true,
      );
    }
  });

  it('upstream original hashes equal the recorded per-record SOURCES.tsv and upstream index values', () => {
    const rows = readFileSync(join(UP, 'SOURCES.tsv'), 'utf8').trim().split('\n');
    expect(rows).toHaveLength(16);
    for (const r of rows) {
      const [name, , , sha] = r.split('\t');
      expect(
        createHash('sha256')
          .update(readFileSync(join(UP, `${name}.svg`)))
          .digest('hex'),
        name,
      ).toBe(sha);
    }
    expect(readdirSync(UP).filter((f) => f.endsWith('.svg'))).toHaveLength(16);
  });
});
