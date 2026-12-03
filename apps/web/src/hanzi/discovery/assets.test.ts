import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTER_01 } from './chapter01';

const DIR = join(process.cwd(), '../../docs/artifacts/r1a1-staging');
const svgs = readdirSync(DIR).filter((f) => f.endsWith('.svg'));

/** Exact expected stop → local asset mapping (glyph, 1-based stop index). */
const EXPECTED: Record<string, string> = {
  '天:1': 'tian-oracle.svg',
  '天:2': 'tian-bronze-shang.svg',
  '天:3': 'tian-seal.svg',
  '天:4': 'tian-clerical-han.svg',
  '地:1': 'di-bronze.svg',
  '地:2': 'di-seal.svg',
  '日:1': 'ri-oracle.svg',
  '日:2': 'ri-bronze.svg',
  '日:3': 'ri-seal.svg',
  '日:4': 'ri-clerical-qing.svg',
  '月:1': 'yue-oracle.svg',
  '月:2': 'yue-oracle-2.svg',
  '月:3': 'yue-silk.svg',
  '月:4': 'yue-clerical-qing.svg',
};

describe('hanzi-discovery assets', () => {
  it('maps exactly the expected stops to local assets', () => {
    const actual: Record<string, string> = {};
    for (const ch of CHAPTER_01.chars) {
      ch.stops.forEach((st, i) => {
        if (st.asset)
          actual[`${ch.glyph}:${i + 1}`] = st.asset.replace('/hanzi-discovery-private/', '');
      });
    }
    expect(actual).toEqual(EXPECTED);
    expect(new Set(Object.values(EXPECTED)).size).toBe(14);
    expect([...svgs].sort()).toEqual(Object.values(EXPECTED).sort());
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
