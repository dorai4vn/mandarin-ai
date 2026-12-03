import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRIVATE_BASE, sanitizeStagedSvg } from './chapter02';
import { CHAPTER_03, PRIVATE3_FILE, STAGED3_SHA256 } from './chapter03';
import { PILOT_SHAN_SHA256 } from './chapter03.pilot';

const STAGING = join(process.cwd(), '../../docs/artifacts/r1a3-staging');
const PUBLIC = join(process.cwd(), 'public');

describe('chapter03 (山 水 火 木) private candidates', () => {
  it('5 stops per character: 4 private candidates + modern text; 山 水 火 木', () => {
    expect(CHAPTER_03.chars.map((c) => c.glyph)).toEqual(['山', '水', '火', '木']);
    for (const c of CHAPTER_03.chars) {
      expect(c.stops).toHaveLength(5);
      expect(c.stops.slice(0, 4).every((s) => s.private && s.asset?.startsWith(PRIVATE_BASE))).toBe(
        true,
      );
      expect(c.stops[4]!.text).toBe(c.glyph);
    }
  });

  it('staged bytes match recorded SHA-256; exact per-stop mapping, no reuse', () => {
    for (const [file, sha] of Object.entries(STAGED3_SHA256)) {
      expect(
        createHash('sha256')
          .update(readFileSync(join(STAGING, file)))
          .digest('hex'),
        file,
      ).toBe(sha);
    }
    const mapped = CHAPTER_03.chars.flatMap((c) =>
      c.stops.filter((s) => s.asset).map((s) => s.asset!.slice(PRIVATE_BASE.length)),
    );
    expect(mapped.sort()).toEqual(Object.values(PRIVATE3_FILE).sort());
    expect(new Set(mapped).size).toBe(16);
  });

  it('山 oracle/bronze/seal are byte-identical to the M3.5 pilot hashes', () => {
    for (const k of ['oracle', 'bronze', 'seal'] as const)
      expect(STAGED3_SHA256[`山-${k}.svg`]).toBe(PILOT_SHAN_SHA256[k]);
  });

  it('SVGs are safe after sanitising and have real path data', () => {
    for (const file of Object.keys(STAGED3_SHA256)) {
      const t = sanitizeStagedSvg(readFileSync(join(STAGING, file), 'utf8'));
      expect(t, file).toMatch(/<path[^>]* d="[^"]{20,}/);
    }
  });

  it('are NOT in public/', () => {
    const pub = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? pub(join(d, e.name)) : [e.name],
      );
    const names = new Set(pub(PUBLIC));
    for (const f of Object.values(PRIVATE3_FILE)) expect(names.has(f), f).toBe(false);
    expect(existsSync(join(PUBLIC, PRIVATE_BASE))).toBe(false);
  });
});

describe('sanitizeStagedSvg style allowlist', () => {
  it('accepts a plain fill:black class but rejects other styles', () => {
    expect(() =>
      sanitizeStagedSvg(
        '<svg><style><![CDATA[ .fil0 {fill:black} ]]></style><path d="M0 0"/></svg>',
      ),
    ).not.toThrow();
    expect(() => sanitizeStagedSvg('<svg><style>.a{fill:url(http://x/y)}</style></svg>')).toThrow();
    expect(() => sanitizeStagedSvg('<svg><style>@import "x";</style></svg>')).toThrow();
  });
});
