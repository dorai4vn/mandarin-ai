import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAPTER_02, PRIVATE_BASE, PRIVATE_FILE, STAGED_SHA256 } from './chapter02';

const STAGING = join(process.cwd(), '../../docs/artifacts/r1a2-staging');
const PUBLIC = join(process.cwd(), 'public');

describe('chapter02 (人 父) private candidates', () => {
  it('has 5 stops per character: 4 private historical candidates + modern text', () => {
    expect(CHAPTER_02.chars.map((c) => c.glyph)).toEqual(['人', '父']);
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

  it('staged SVGs are safe for display: no active content, external refs; real path data', () => {
    for (const file of Object.keys(STAGED_SHA256)) {
      const t = readFileSync(join(STAGING, file), 'utf8');
      expect(t, file).not.toMatch(
        /<script|foreignObject|<image|<style|<use|@import|javascript:|\son\w+=/i,
      );
      expect(t, file).toMatch(/<path[^>]* d="[^"]{20,}/);
    }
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
