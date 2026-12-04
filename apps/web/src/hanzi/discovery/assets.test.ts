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
/** R1-A7 public stops derived from upstream bytes stored in docs/artifacts/r1a7-upstream (pinned changweihua/hanzi-glyphs-svg@0760adb). */
const ZDIC: Record<string, string> = {
  '地:2': 'di-seal-zdic.svg',
  '日:2': 'ri-bronze-zdic.svg',
  '日:3': 'ri-seal-zdic.svg',
  '日:4': 'ri-clerical-zdic.svg',
  '月:2': 'yue-bronze-zdic.svg',
  '月:3': 'yue-seal-zdic.svg',
  '月:4': 'yue-clerical-zdic.svg',
};
const DIR7 = join(process.cwd(), '../../docs/artifacts/r1a7-upstream');
/** Upstream sha256 from glyphs/{seal,bronze,clerical}/index.csv at the pinned commit (read 2026-12-04). */
const UPSTREAM_SHA256: Record<string, string> = {
  'di-seal': 'd567545ce9cc6dbcf42eead39a6a9e8196a5f62c12c55a62f35678cc2795c69d',
  'ri-bronze': '919891be99f3b922cfa63d4b63557004b4f07d19e2d51374d60988b19eaac313',
  'ri-seal': 'f0f925cd63e86edc9dc37a9e504db500e7af1053dd9e03fb388a150f0cb3c386',
  'ri-clerical': '0b72e81fbf63431110996f3f788783c66b3562c6c10275e95a11ed9cc45e6507',
  'yue-bronze': '47c7a75958d3adbc13f90eb357ed47ad0e203fd028c05716ba968a9a84834390',
  'yue-seal': '730f1f9c3b7d8f753b6c5088a6ef8cde44799366b9d7dba8c4610a1eeb76fb5e',
  'yue-clerical': 'c8c7cacaceb94be89949373a69edc3241932b52cf2f3f3dbc838486f1c595c8c',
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
    expect(pub).toEqual({ ...PUBLIC, ...ZDIC });
    expect(priv).toEqual(PRIVATE);
    expect([...svgs].sort()).toEqual([...EXPECTED_STAGING].sort());
  });

  it('public derived copies: hash matches MANIFEST, safe, and original SHA-256 matches staged bytes', () => {
    const manifest = readFileSync(join(PUB_DIR, 'MANIFEST.txt'), 'utf8');
    const files = readdirSync(PUB_DIR).filter((f) => f.endsWith('.svg'));
    expect(files.sort()).toEqual(
      [
        ...Object.values(PUBLIC),
        ...Object.values(ZDIC),
        ...Object.values(ACTIVATED_ASSETS_02).map((p) => p.replace('/hanzi-discovery/', '')),
        ...Object.values(ACTIVATED_ASSETS_03).map((p) => p.replace('/hanzi-discovery/', '')),
      ].sort(),
    );
    for (const f of files.filter((x) => !/^(ren|fu|mu|zi|shan|shui|huo|mu3)-/.test(x))) {
      // chapter 02/03 files are verified in chapter02.test.ts / chapter03.test.ts
      const zdic = f.endsWith('-zdic.svg');
      const srcDir = zdic ? DIR7 : DIR;
      const srcName = zdic ? f.replace('-zdic', '') : f;
      const bytes = readFileSync(join(PUB_DIR, f));
      const h = createHash('sha256').update(bytes).digest('hex');
      const orig = createHash('sha256')
        .update(readFileSync(join(srcDir, srcName)))
        .digest('hex');
      if (zdic)
        expect(orig, `${f} upstream sha256`).toBe(UPSTREAM_SHA256[srcName.replace('.svg', '')]);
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
