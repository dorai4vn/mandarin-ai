import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { deriveReviewSvg } from './privateAssets';
import { ACTIVATED_ASSETS, CHAPTER_01 } from './chapter01';
import { ACTIVATED_ASSETS_02, CHAPTER_02 } from './chapter02';
import { ACTIVATED_ASSETS_03, CHAPTER_03 } from './chapter03';

const ROOT = join(process.cwd(), '../..');
const PUBLIC = join(process.cwd(), 'public');
const DIRS = ['r1a1-staging', 'r1a2-staging', 'r1a3-staging'].map((d) =>
  join(ROOT, 'docs/artifacts', d),
);

describe('derived review SVG (strict allow-list)', () => {
  it('every staged SVG derives to a safe copy with real path data; original bytes untouched', () => {
    let n = 0;
    for (const dir of DIRS)
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.svg'))) {
        const raw = readFileSync(join(dir, f), 'utf8');
        const before = createHash('sha256').update(raw).digest('hex');
        const out = deriveReviewSvg(raw);
        expect(createHash('sha256').update(raw).digest('hex')).toBe(before);
        expect(
          /<(script|style|image|use|foreignObject|metadata)\b|\son\w+=|href|url\(/i.test(out),
          f,
        ).toBe(false);
        expect(/<(path|polygon|rect|circle|polyline|ellipse|line)\b/.test(out), f).toBe(true);
        n++;
      }
    expect(n).toBeGreaterThanOrEqual(46);
  });

  it('normalises an exact-safe style rule and style attribute to presentation attributes', () => {
    const out = deriveReviewSvg(
      '<svg><style>.a{fill:black}</style><path class="a" d="M0 0"/><path style="fill:#000;stroke:none" d="M1 1"/></svg>',
    );
    expect(out).not.toContain('<style');
    expect(out).toContain('fill="black"');
    expect(out).toContain('stroke="none"');
  });

  it.each([
    ['script element', '<svg><script>alert(1)</script></svg>'],
    ['foreignObject', '<svg><foreignObject><p/></foreignObject></svg>'],
    ['image element', '<svg><image href="http://x/y.png"/></svg>'],
    ['use element', '<svg><use href="#a"/></svg>'],
    ['event handler', '<svg onload="alert(1)"><path d="M0 0"/></svg>'],
    ['href attribute', '<svg><a href="javascript:alert(1)"><path d="M0 0"/></a></svg>'],
    ['style url()', '<svg><path style="fill:url(http://evil/x)" d="M0 0"/></svg>'],
    ['style @import', '<svg><style>@import url(http://evil/a.css);</style></svg>'],
    ['style non-class selector', '<svg><style>svg{fill:red}</style></svg>'],
    ['style property', '<svg><style>.a{background:url(x)}</style></svg>'],
    ['DTD internal subset', '<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg/>'],
    ['ENTITY', '<!ENTITY a "b"><svg/>'],
    ['custom entity ref', '<svg><title>&xxe;</title></svg>'],
    ['external fill url', '<svg><path fill="url(http://evil/x#a)" d="M0 0"/></svg>'],
    ['unknown attribute', '<svg><path d="M0 0" onclick="x"/></svg>'],
    ['CSS expression', '<svg><path style="fill:expression(alert(1))" d="M0 0"/></svg>'],
    ['not svg', '<html/>'],
  ])('rejects %s', (_n, svg) => {
    expect(() => deriveReviewSvg(svg)).toThrow();
  });

  it('drops a simple external-DTD DOCTYPE without following it', () => {
    const out = deriveReviewSvg(
      '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd"><svg><path d="M0 0"/></svg>',
    );
    expect(out).not.toMatch(/DOCTYPE|dtd/i);
  });
});

describe('release exposure audit', () => {
  it('public/hanzi-discovery holds ONLY the activated chapter-01 (13) + public (non-quarantined) chapter-02/03 files files; nothing else is public', () => {
    expect(existsSync(join(PUBLIC, 'hanzi-discovery-private'))).toBe(false);
    const pubFiles = readdirSync(join(PUBLIC, 'hanzi-discovery')).filter((f) => f.endsWith('.svg'));
    expect(pubFiles.sort()).toEqual(
      [
        ...Object.values(ACTIVATED_ASSETS),
        ...Object.values(ACTIVATED_ASSETS_02).filter((p) => !p.includes('-private/')),
        ...Object.values(ACTIVATED_ASSETS_03).filter((p) => !p.includes('-private/')),
      ]
        .map((p) => p.replace('/hanzi-discovery/', ''))
        .sort(),
    );
  });
  it('every stop image is either an activated public asset or private; chapters 02 and 03 are activated', () => {
    for (const ch of CHAPTER_01.chars)
      for (const s of ch.stops)
        if (s.asset) {
          if (s.private) expect(s.asset.startsWith('/hanzi-discovery-private/')).toBe(true);
          else expect(Object.values(ACTIVATED_ASSETS), `${ch.glyph} ${s.label}`).toContain(s.asset);
        }
    for (const ch of CHAPTER_02.chars)
      for (const s of ch.stops)
        if (s.asset)
          expect(Object.values(ACTIVATED_ASSETS_02), `${ch.glyph} ${s.label}`).toContain(s.asset);
    for (const ch of CHAPTER_03.chars)
      for (const s of ch.stops)
        if (s.asset)
          expect(Object.values(ACTIVATED_ASSETS_03), `${ch.glyph} ${s.label}`).toContain(s.asset);
  });
  it('R1-A12 quarantine: every chapter 02/03 stop flagged "chặn phát hành" is private, and no private stop is under public/', () => {
    for (const ch of [...CHAPTER_02.chars, ...CHAPTER_03.chars])
      for (const s of ch.stops) {
        if (/chặn phát hành/.test(s.source)) expect(s.private, `${ch.glyph} ${s.label}`).toBe(true);
        if (s.private) {
          expect(s.asset!.startsWith('/hanzi-discovery-private/')).toBe(true);
          expect(existsSync(join(PUBLIC, 'hanzi-discovery', s.asset!.split('/').pop()!))).toBe(
            false,
          );
        }
      }
  });
});
