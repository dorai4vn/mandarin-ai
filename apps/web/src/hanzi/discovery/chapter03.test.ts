import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVATED_ASSETS_03, CHAPTER_03 } from './chapter03';
import { deriveReviewSvg } from './privateAssets';

const PUB = join(process.cwd(), 'public/hanzi-discovery');
const UP = join(process.cwd(), '../../docs/artifacts/r1a9-upstream');
const LISHU3 = join(process.cwd(), '../../docs/artifacts/r1a16-commons');
const STAGE3 = join(process.cwd(), '../../docs/artifacts/r1a3-staging');

/** Exact expected stop → public derived asset mapping (glyph:1-based stop). */
const EXPECTED: Record<string, string> = {};
for (const [g, files] of [
  ['山', ['shan-oracle-jgw', 'shan-lishu-1', 'shan-lishu-2', 'shan-lishu-3']],
  ['水', ['shui-oracle-jgw', 'shui-oracle-commons', 'shui-lishu-1', 'shui-lishu-2']],
  ['火', ['huo-oracle-jgw', 'huo-oracle-commons', 'huo-lishu-1', 'huo-lishu-2']],
  ['木', ['mu3-oracle-jgw', 'mu3-lishu-1', 'mu3-lishu-2', 'mu3-clerical-zdic']],
] as const)
  files.forEach((f, i) => {
    EXPECTED[`${g}:${i + 1}`] =
      `${f.endsWith('-zdic') ? '/hanzi-discovery-private/' : '/hanzi-discovery/'}${f}.svg`;
  });

describe('chapter03 (山 水 火 木) runtime glyphs', () => {
  it('has 5 stops per character; zdic stops are PRIVATE (quarantined), JGW/Commons-Sinica public; modern is text', () => {
    expect(CHAPTER_03.chars.map((c) => c.glyph)).toEqual(['山', '水', '火', '木']);
    for (const c of CHAPTER_03.chars) {
      expect(c.stops).toHaveLength(5);
      for (const s of c.stops.slice(0, 4)) {
        expect(s.asset).toBeTruthy();
        expect(!!s.private, s.asset).toBe(s.asset!.endsWith('-zdic.svg'));
      }
      expect(c.stops[4]!.text).toBe(c.glyph);
      expect(c.stops[4]!.asset).toBeUndefined();
    }
    expect(ACTIVATED_ASSETS_03).toEqual(EXPECTED);
  });

  it('every stop maps to a distinct existing file and the labels/sources are distinct', () => {
    expect(new Set(Object.values(ACTIVATED_ASSETS_03)).size).toBe(16);
    expect(Object.values(ACTIVATED_ASSETS_03).filter((p) => p.includes('-private/'))).toHaveLength(
      1,
    );
    for (const c of CHAPTER_03.chars) {
      expect(new Set(c.stops.map((s) => s.label)).size).toBe(5);
      for (const s of c.stops.slice(0, 4)) {
        expect(s.source.length, c.glyph).toBeGreaterThan(40);
        expect(s.caption.length).toBeGreaterThan(10);
      }
    }
  });

  it('JGW stops carry CC BY 4.0 attribution; zdic stops flag the unresolved third-party rights', () => {
    for (const c of CHAPTER_03.chars) {
      expect(c.stops[0]!.source).toMatch(/CC BY 4\.0/);
      expect(c.stops[0]!.source).toMatch(/Li, Qing-sheng & Bian, Yu-lin/);
      for (const s of c.stops.slice(1, 4))
        if (s.private) expect(s.source).toMatch(/chặn phát hành/);
        else expect(s.source).toMatch(/Sinica Database là CC0|漢隸字源/);
    }
  });

  it('public copies: MANIFEST hash matches, derived from byte-identical upstream originals, real path data', () => {
    const manifest = readFileSync(join(PUB, 'MANIFEST.txt'), 'utf8');
    expect(readdirSync(PUB).filter((f) => /zdic/.test(f))).toHaveLength(0);
    for (const pub of Object.values(ACTIVATED_ASSETS_03).filter((p) => !p.includes('-private/'))) {
      const f = pub.replace('/hanzi-discovery/', '');
      const orig = f.replace(/-(jgw|zdic)\.svg$/, '.svg');
      const raw = f.includes('-lishu-')
        ? readFileSync(join(LISHU3, f))
        : f.endsWith('-commons.svg')
          ? readFileSync(join(STAGE3, f.startsWith('shui') ? '水-oracle.svg' : '火-oracle.svg'))
          : readFileSync(join(UP, orig));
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

describe('chapter03 火 bronze flag', () => {
  it('no 火-bronze stop remains; 火 uses two oracle redraws + two Hán lệ transcriptions', () => {
    const huo = CHAPTER_03.chars.find((c) => c.glyph === '火')!;
    expect(huo.stops.some((s) => /kim văn/i.test(s.label))).toBe(false);
    expect(huo.stops.map((s) => s.label)).toEqual([
      'Giáp cốt (bộ JGW)',
      'Giáp cốt (Sinica, bản vẽ lại)',
      'Lệ thư — 帝堯碑',
      'Lệ thư — 成陽靈臺碑',
      'Hiện đại',
    ]);
  });
});

describe('superseded R1-A3 private staging stays hash-checked and unmapped', () => {
  it('staged bytes match recorded SHA-256 and none is a stop asset', async () => {
    const { STAGED3_SHA256, PRIVATE3_FILE } = await import('./chapter03.staged');
    const dir = join(process.cwd(), '../../docs/artifacts/r1a3-staging');
    for (const [file, sha] of Object.entries(STAGED3_SHA256))
      expect(
        createHash('sha256')
          .update(readFileSync(join(dir, file)))
          .digest('hex'),
        file,
      ).toBe(sha);
    const used = new Set(CHAPTER_03.chars.flatMap((c) => c.stops.map((s) => s.asset ?? '')));
    for (const f of Object.values(PRIVATE3_FILE))
      expect(used.has(`/hanzi-discovery-private/${f}`)).toBe(false);
  });
});
