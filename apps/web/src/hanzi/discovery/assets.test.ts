import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTER_01 } from './chapter01';
import { ACTIVATED_ASSETS_02 } from './chapter02';
import { ACTIVATED_ASSETS_03 } from './chapter03';
import { deriveReviewSvg } from './privateAssets';

const DIR = join(process.cwd(), '../../docs/artifacts/r1a1-staging');
const svgs = readdirSync(DIR).filter((f) => f.endsWith('.svg'));

/** Exact expected PUBLIC (activated) stop → derived asset mapping (glyph:1-based stop index). */
const PUBLIC: Record<string, string> = {
  '天:1': 'tian-oracle.svg',
  '天:2': 'tian-bronze-shang.svg',
  '天:4': 'tian-clerical-han.svg',
  '地:1': 'di-bronze.svg',
  '日:1': 'ri-oracle.svg',
  '月:1': 'yue-oracle.svg',
};
/** R1-A10 public stops (Commons PD files; originals byte-identical in docs/artifacts/r1a10-commons). Replace the 7 R1-A7 zdic exceptions. */
const A10: Record<string, string> = {
  '地:2': 'di-silk.svg',
  '日:2': 'ri-lishu-1.svg',
  '日:3': 'ri-lishu-3.svg',
  '日:4': 'ri-lishu-4.svg',
  '月:2': 'yue-oracle-2.svg',
  '月:3': 'yue-lishu-2.svg',
  '月:4': 'yue-lishu-5.svg',
};
const DIR10 = join(process.cwd(), '../../docs/artifacts/r1a10-commons');
/** Commons-reported SHA-1 (API iiprop=sha1, 2026-12-04) — local original bytes must equal it. */
const SHA1_10: Record<string, string> = {
  'di-silk.svg': 'cd1a0361c3475044411287c870d614b89d2b0dcb',
  'yue-oracle-2.svg': 'f8f1fa4bea31d7f3a2111798d709ade7cc6d008a',
  'ri-lishu-1.svg': '652678f7084b4935c7ae2429ff6f426026404df5',
  'ri-lishu-3.svg': '12b9c6b55cdc5d3ce0d9aac7212d81ef0f0758b9',
  'ri-lishu-4.svg': '9060e9e0bbae5cb20cad7a0c0351c9b2c69e6473',
  'yue-lishu-2.svg': '1abadf6d58222598cfb5dbb7e83a8427cbf4822d',
  'yue-lishu-5.svg': 'c7147b6eb4e1ce4367f291596ce7ac368ab766ec',
};
/** Exact expected PRIVATE (licence unresolved) stop → staged asset mapping. */
const PRIVATE: Record<string, string> = {}; // R1-A7: every chapter-01 stop is public or text; superseded candidates are staged only, not mapped
/** Staged originals (docs/artifacts/r1a1-staging): 7 still public + unmapped superseded/quarantined candidates. */
const EXPECTED_STAGING = [
  ...Object.values(PUBLIC),
  'yue-oracle-2.svg', // CC0/PD, no longer a stop (spare)
  'tian-seal.svg', // staged only (replaced by 兲)
  'di-seal.svg',
  'ri-bronze.svg',
  'ri-seal.svg',
  'ri-clerical-qing.svg',
  'yue-silk.svg',
  'yue-clerical-qing.svg', // quarantined, unmapped
];
const PUB_DIR = join(process.cwd(), 'public/hanzi-discovery');

describe('hanzi-discovery assets', () => {
  it('maps exactly the expected stops to public / private assets', () => {
    const pub: Record<string, string> = {};
    const priv: Record<string, string> = {};
    for (const ch of CHAPTER_01.chars) {
      ch.stops.forEach((st, i) => {
        if (!st.asset) return;
        if (st.private)
          priv[`${ch.glyph}:${i + 1}`] = st.asset.replace('/hanzi-discovery-private/', '');
        else pub[`${ch.glyph}:${i + 1}`] = st.asset.replace('/hanzi-discovery/', '');
      });
    }
    expect(pub).toEqual({ ...PUBLIC, ...A10 });
    expect(priv).toEqual(PRIVATE);
    expect([...svgs].sort()).toEqual([...EXPECTED_STAGING].sort());
  });

  it('public derived copies: hash matches MANIFEST, safe, and original SHA-256 matches staged bytes', () => {
    const manifest = readFileSync(join(PUB_DIR, 'MANIFEST.txt'), 'utf8');
    const files = readdirSync(PUB_DIR).filter((f) => f.endsWith('.svg'));
    expect(files.sort()).toEqual(
      [
        ...Object.values(PUBLIC),
        ...Object.values(A10),
        ...Object.values(ACTIVATED_ASSETS_02)
          .filter((p) => !p.includes('-private/'))
          .map((p) => p.replace('/hanzi-discovery/', '')),
        ...Object.values(ACTIVATED_ASSETS_03)
          .filter((p) => !p.includes('-private/'))
          .map((p) => p.replace('/hanzi-discovery/', '')),
      ].sort(),
    );
    for (const f of files.filter((x) => !/^(ren|fu|mu|zi|shan|shui|huo|mu3)-/.test(x))) {
      // chapter 02/03 files are verified in chapter02.test.ts / chapter03.test.ts
      const a10 = Object.values(A10).includes(f);
      const srcDir = a10 ? DIR10 : DIR;
      const srcName = f;
      const bytes = readFileSync(join(PUB_DIR, f));
      const h = createHash('sha256').update(bytes).digest('hex');
      const orig = createHash('sha256')
        .update(readFileSync(join(srcDir, srcName)))
        .digest('hex');
      expect(manifest, f).toContain(`${h}  ${f}  (original sha256 ${orig})`);
      expect(deriveReviewSvg(readFileSync(join(srcDir, srcName), 'utf8')), f).toBe(
        bytes.toString('utf8'),
      );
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

  it('SHA-256 of every shipped SVG matches MANIFEST.txt', () => {
    const manifest = readFileSync(join(DIR, 'MANIFEST.txt'), 'utf8');
    for (const f of svgs) {
      const h = createHash('sha256')
        .update(readFileSync(join(DIR, f)))
        .digest('hex');
      expect(manifest, f).toContain(`${h}  ${f}`);
    }
  });

  it('upstream SHA1 of newly acquired files matches Commons-reported value', () => {
    const sha1 = (f: string) =>
      createHash('sha1')
        .update(readFileSync(join(DIR, f)))
        .digest('hex');
    expect(sha1('yue-silk.svg')).toBe('fed19ed70bb68c5a43cf9e349f33441f34975e7b');
    expect(sha1('yue-clerical-qing.svg')).toBe('af1fdcf7588c52d72dc81741796ac4d10a670520');
  });

  it('R1-A10 originals: SHA-1 equals Commons-reported value', () => {
    for (const [f, sha] of Object.entries(SHA1_10))
      expect(
        createHash('sha1')
          .update(readFileSync(join(DIR10, f)))
          .digest('hex'),
        f,
      ).toBe(sha);
  });

  it('SVGs contain no active content or external references', () => {
    const bannedEl =
      /<\s*(script|foreignObject|style|image|use|a|iframe|object|embed|animate\w*|set|link|audio|video)\b/i;
    for (const f of svgs) {
      const t = readFileSync(join(DIR, f), 'utf8');
      expect(bannedEl.test(t), `${f}: banned element`).toBe(false);
      expect(/\son[a-z]+\s*=/i.test(t), `${f}: event handler`).toBe(false);
      expect(/href\s*=/i.test(t), `${f}: href`).toBe(false);
      expect(/url\(\s*['"]?(?!#)/i.test(t), `${f}: external url()`).toBe(false);
      expect(/javascript:|data:/i.test(t), `${f}: scheme`).toBe(false);
      // Only namespace/metadata URIs may appear (never fetched by <img>).
      const urls = t.match(/https?:\/\/[^"'\s<)]+/g) ?? [];
      for (const u of urls) {
        expect(
          /^https?:\/\/(www\.w3\.org|purl\.org|creativecommons\.org|sodipodi\.sourceforge\.net|www\.inkscape\.org)/.test(
            u,
          ),
          `${f}: ${u}`,
        ).toBe(true);
      }
    }
  });
});
