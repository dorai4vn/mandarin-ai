// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { CONTEXT_SCENES } from './contextScenes';
import { ContextScene } from './ContextScene';
import { REMEDIATION } from './artworkRemediation';
import { learningList } from './learning';

const PUNCT = /[，。？！、\s]/g;

describe('contextual scenes (42 entries)', () => {
  const ctx = learningList().filter((v) => v.representation === 'contextual');
  it('every contextual entry has exactly one scene, and no extras', () => {
    expect(ctx).toHaveLength(42);
    expect(Object.keys(CONTEXT_SCENES).sort()).toEqual(ctx.map((v) => v.char.hanzi).sort());
  });
  it('chips reproduce the example sentence exactly and highlight the target glyph', () => {
    for (const v of ctx) {
      const h = v.char.hanzi;
      const card = REMEDIATION.find((r) => r.hanzi === h)!.card!;
      const s = CONTEXT_SCENES[h]!;
      expect(s.chips.map((c) => c[0]).join(''), h).toBe(card.zh.replace(PUNCT, ''));
      expect(
        s.chips.some((c) => c[0].includes(h)),
        h,
      ).toBe(true);
      expect(s.label.length, h).toBeLessThanOrEqual(16);
      expect(card.vi.length, h).toBeLessThanOrEqual(34);
      const html = renderToStaticMarkup(
        createElement(ContextScene, { hanzi: h, zh: card.zh, pinyin: card.pinyin, vi: card.vi }),
      );
      expect(html).toContain('data-testid="context-scene"');
      expect(html).toContain('data-hl=""');
    }
  });
});
