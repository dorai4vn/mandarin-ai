import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVATED_ASSETS_02, CHAPTER_02, PRIVATE_FILE } from './chapter02';
import { deriveReviewSvg } from './privateAssets';

const PUB = join(process.cwd(), 'public/hanzi-discovery');
const UP = join(process.cwd(), '../../docs/artifacts/r1a8-upstream');

const LISHU = join(process.cwd(), '../../docs/artifacts/r1a14-commons');
const STAGE = join(process.cwd(), '../../docs/artifacts/r1a2-staging');
/** Exact expected stop → public derived asset mapping (glyph:1-based stop) and its original (upstream JGW or staged Commons). */
const COMMONS: Record<string, [string, 'sinica' | 'sears' | 'lishu']> = {
  '人:2': ['ren-bronze', 'sinica'],
  '人:3': ['ren-seal', 'sinica'],
  '人:4': ['ren-silk', 'sinica'],
  '父:2': ['fu-oracle', 'sinica'],
  '父:3': ['fu-bronze', 'sears'],
  '父:4': ['fu-seal', 'sears'],
  '母:2': ['mu-oracle', 'sinica'],
  '母:3': ['mu-seal', 'sears'],
  '母:4': ['mu-bigseal', 'sears'],
  '子:2': ['zi-oracle', 'sinica'],
  '子:3': ['zi-lishu-1', 'lishu'],
  '子:4': ['zi-lishu-2', 'lishu'],
};
/** derived public name -> Commons original in docs/artifacts/r1a2-staging */
const ORIG: Record<string, string> = {
  'ren-bronze-commons.svg': '人-bronze.svg',
  'ren-seal-commons.svg': '人-seal.svg',
  'ren-silk-commons.svg': '人-silk.svg',
  'fu-oracle-commons.svg': '父-oracle.svg',
  'fu-bronze-commons.svg': '父-bronze.svg',
  'fu-seal-commons.svg': '父-seal.svg',
  'mu-oracle-commons.svg': '母-oracle.svg',
  'mu-seal-commons.svg': '母-seal.svg',
  'mu-bigseal-commons.svg': '母-bigseal.svg',
  'zi-oracle-commons.svg': '子-oracle.svg',
};
/** SHA-1 reported by the Commons API for the same files (2026-12-04). */
const COMMONS_SHA1: Record<string, string> = {
  '人-bronze.svg': '9cf875388f24646c9872a7a5ac82f9782b8ed8fd',
  '人-seal.svg': 'ccfc88fae5f63a490de55922908d3502d666d0e1',
  '人-silk.svg': '64d84bbfb85a00db81cda2083a22243c43f2410a',
  '父-oracle.svg': '5abd40f35dc242de86be0bf8a7df9f5ff6febbc3',
  '父-bronze.svg': '6d4a5dded399924f1e43a88ceaf36f349afec79a',
  '父-seal.svg': 'a1a122c55fa199fa6fa120efa97456a87f6517d8',
  '母-oracle.svg': 'b4bbe402837823ecea9c91f907c0c08c782b9c57',
  '母-seal.svg': '4038ef4b34783ee7171eb53a4486b75debe6b683',
  '母-bigseal.svg': 'c47fb7155db9e6c351fd19add2a6a346d3439bbf',
  '子-oracle.svg': 'dde444a1a3dd14be727fecf5e074d63a0ebecc19',
};
const EXPECTED: Record<string, string> = {};
for (const [g, k] of [
  ['人', 'ren'],
  ['父', 'fu'],
  ['母', 'mu'],
  ['子', 'zi'],
] as const) {
  EXPECTED[`${g}:1`] = `/hanzi-discovery/${k}-oracle-jgw.svg`;
  for (let n = 2; n <= 4; n++) {
    const [slug, rights] = COMMONS[`${g}:${n}`]!;
    EXPECTED[`${g}:${n}`] =
      rights === 'sears'
        ? `/hanzi-discovery-private/${PRIVATE_FILE[ORIG[`${slug}-commons.svg`]!]!}`
        : rights === 'lishu'
          ? `/hanzi-discovery/${slug}.svg`
          : `/hanzi-discovery/${slug}-commons.svg`;
  }
}

describe('chapter02 (人 父 母 子) runtime glyphs', () => {
  it('has 5 stops per character; sears-permission stops are PRIVATE (quarantined), the rest public; modern is text', () => {
    expect(CHAPTER_02.chars.map((c) => c.glyph)).toEqual(['人', '父', '母', '子']);
    for (const c of CHAPTER_02.chars) {
      expect(c.stops).toHaveLength(5);
      for (const [i, s] of c.stops.slice(0, 4).entries()) {
        expect(s.asset).toBeTruthy();
        const sears = i > 0 && COMMONS[`${c.glyph}:${i + 1}`]![1] === 'sears';
        expect(!!s.private, `${c.glyph}:${i + 1}`).toBe(sears);
        expect(s.asset!.startsWith(sears ? '/hanzi-discovery-private/' : '/hanzi-discovery/')).toBe(
          true,
        );
      }
      expect(c.stops[4]!.text).toBe(c.glyph);
      expect(c.stops[4]!.asset).toBeUndefined();
    }
    expect(ACTIVATED_ASSETS_02).toEqual(EXPECTED);
  });

  it('every stop maps to a distinct existing file and the labels/sources are distinct', () => {
    expect(new Set(Object.values(ACTIVATED_ASSETS_02)).size).toBe(16);
    expect(readdirSync(PUB).filter((f) => /^(ren|fu|mu|zi)-.*zdic/.test(f))).toHaveLength(0);
    // quarantine: no sears-permission file may exist under public/
    for (const [slug, r] of Object.values(COMMONS)
      .filter(([, r]) => r === 'sears')
      .map((x) => x))
      expect(existsSync(join(PUB, `${slug}-commons.svg`)), `${slug} ${r}`).toBe(false);
    for (const c of CHAPTER_02.chars) {
      expect(new Set(c.stops.map((s) => s.label)).size).toBe(5);
      for (const s of c.stops.slice(0, 4)) {
        expect(s.source.length, c.glyph).toBeGreaterThan(40);
        expect(s.caption.length).toBeGreaterThan(10);
      }
    }
  });

  it('JGW stops carry CC BY 4.0 attribution; Sears-permission stops stay flagged as rights exceptions; no zdic left', () => {
    for (const c of CHAPTER_02.chars) {
      expect(c.stops[0]!.source).toMatch(/CC BY 4\.0/);
      expect(c.stops[0]!.source).toMatch(/Li, Qing-sheng & Bian, Yu-lin/);
      c.stops.slice(1, 4).forEach((s, i) => {
        const [, rights] = COMMONS[`${c.glyph}:${i + 2}`]!;
        expect(s.source, `${c.glyph}:${i + 2}`).toMatch(/Wikimedia Commons File:/);
        expect(s.source).not.toMatch(/zdic/i);
        if (rights === 'sears') expect(s.source).toMatch(/chặn phát hành/);
        else expect(s.source).not.toMatch(/chặn phát hành/);
      });
    }
    expect(Object.values(COMMONS).filter(([, r]) => r === 'sears')).toHaveLength(4);
  });

  it('public copies: MANIFEST hash matches, derived from byte-identical originals (JGW upstream / staged Commons), real path data', () => {
    const manifest = readFileSync(join(PUB, 'MANIFEST.txt'), 'utf8');
    for (const pub of Object.values(ACTIVATED_ASSETS_02).filter((p) => !p.includes('-private/'))) {
      const f = pub.replace('/hanzi-discovery/', '');
      const raw = f.endsWith('-jgw.svg')
        ? readFileSync(join(UP, f.replace(/-jgw\.svg$/, '.svg')))
        : f.includes('-lishu-')
          ? readFileSync(join(LISHU, f))
          : readFileSync(join(STAGE, ORIG[f]!));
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

  it('staged Commons originals are byte-identical to the Commons API SHA-1 and recorded SHA-256', () => {
    expect(Object.keys(COMMONS_SHA1).sort()).toEqual(Object.values(ORIG).sort());
    for (const [f, sha1] of Object.entries(COMMONS_SHA1))
      expect(
        createHash('sha1')
          .update(readFileSync(join(STAGE, f)))
          .digest('hex'),
        f,
      ).toBe(sha1);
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
