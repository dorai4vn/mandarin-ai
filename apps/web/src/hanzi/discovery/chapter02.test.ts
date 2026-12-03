import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CHAPTER_02,
  PRIVATE_BASE,
  PRIVATE_FILE,
  STAGED_SHA256,
  sanitizeStagedSvg,
} from './chapter02';

const STAGING = join(process.cwd(), '../../docs/artifacts/r1a2-staging');
const PUBLIC = join(process.cwd(), 'public');

describe('chapter02 (人 父) private candidates', () => {
  it('has 5 stops per character: 4 private historical candidates + modern text', () => {
    expect(CHAPTER_02.chars.map((c) => c.glyph)).toEqual(['人', '父', '母', '子']);
    for (const c of CHAPTER_02.chars) {
      expect(c.stops).toHaveLength(5);
      expect(c.stops.slice(0, 4).every((s) => s.private && s.asset?.startsWith(PRIVATE_BASE))).toBe(
        true,
      );
      expect(c.stops[4]!.text).toBe(c.glyph);
      expect(c.stops[4]!.asset).toBeUndefined();
    }
  });

  it('staged bytes match the recorded SHA-256', () => {
    for (const [file, sha] of Object.entries(STAGED_SHA256)) {
      const got = createHash('sha256')
        .update(readFileSync(join(STAGING, file)))
        .digest('hex');
      expect(got, file).toBe(sha);
    }
  });

  it('every stop maps to exactly one staged file and no file is reused', () => {
    const mapped = CHAPTER_02.chars.flatMap((c) =>
      c.stops.filter((s) => s.asset).map((s) => s.asset!.slice(PRIVATE_BASE.length)),
    );
    expect(mapped).toHaveLength(16);
    expect(new Set(mapped).size).toBe(16);
    expect(mapped.sort()).toEqual(Object.values(PRIVATE_FILE).sort());
    const per = (g: string) =>
      CHAPTER_02.chars.find((c) => c.glyph === g)!.stops.filter((s) => s.asset).length;
    expect(['人', '父', '母', '子'].map(per)).toEqual([4, 4, 4, 4]);
  });

  it('staged SVGs are safe after sanitising (DOCTYPE stripped, nothing active/external); real path data', () => {
    let doctype = 0;
    for (const file of Object.keys(STAGED_SHA256)) {
      const raw = readFileSync(join(STAGING, file), 'utf8');
      if (/<!DOCTYPE/i.test(raw)) doctype++;
      const t = sanitizeStagedSvg(raw);
      expect(t, file).not.toMatch(/<!DOCTYPE|<!ENTITY/i);
      expect(t, file).toMatch(/<path[^>]* d="[^"]{20,}/);
    }
    expect(doctype).toBeGreaterThan(0); // the sanitiser is actually exercised (母-* files)
    expect(() => sanitizeStagedSvg('<svg><script>1</script></svg>')).toThrow();
    expect(() => sanitizeStagedSvg('<!DOCTYPE svg [<!ENTITY x "y">]><svg/>')).toThrow();
  });

  it('unresolved-licence assets are NOT in public/ (never served)', () => {
    const pub = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? pub(join(d, e.name)) : [e.name],
      );
    const names = new Set(pub(PUBLIC));
    for (const f of Object.values(PRIVATE_FILE)) expect(names.has(f), f).toBe(false);
    expect(existsSync(join(PUBLIC, PRIVATE_BASE))).toBe(false);
    // And no stop references a staged file outside the private base.
    for (const c of CHAPTER_02.chars)
      for (const s of c.stops) if (s.asset) expect(s.asset.startsWith(PRIVATE_BASE)).toBe(true);
  });
});
