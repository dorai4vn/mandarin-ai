// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LearningVisualCard } from './LearningVisualCard';
import { learningList } from './learning';

const html = (g: string) => renderToStaticMarkup(createElement(LearningVisualCard, { glyph: g }));
const BANNED = /UNCERTAIN|FAIL|PASS|chưa duyệt|ứng viên|Ứng viên|audit|Ảnh gốc|sơ bộ|Đề xuất/;

describe('LearningVisualCard', () => {
  it('no QC/audit wording or rejected original image for any of the 246 cards', () => {
    let imgs = 0;
    for (const v of learningList()) {
      const h = html(v.char.hanzi);
      expect(h, v.char.hanzi).not.toMatch(BANNED);
      imgs += (h.match(/<img/g) ?? []).length;
      const src = v.imageSrc ?? v.replacementSrc;
      if (src) expect(h).toContain(src);
      else expect(h).not.toContain('<img');
    }
    expect(imgs).toBe(194 + 49);
  });
  it('r2 overlays carry exact deterministic text: 百 100, 千 1000, 零 0/0, 五 5, 今 dates', () => {
    expect(html('百')).toMatch(/data-overlay="banknote-denomination".*>100</);
    expect(html('千')).toMatch(/data-overlay="banknote-denomination".*>1000</);
    expect(html('零')).toMatch(/data-overlay="scoreboard-digit".*>0<.*>0</);
    expect(html('五')).toMatch(/data-overlay="numeral-badge".*>5</);
    expect(html('十')).toMatch(/data-overlay="numeral-badge".*>10</);
    expect(html('今')).toContain('data-overlay="calendar-date"');
  });
  it('held replacements (租 昨 宜) keep the deterministic fallback and no r2 image', () => {
    expect(html('租')).toContain('data-visual="rental-sign"');
    expect(html('昨')).toContain('data-visual="calendar-yesterday"');
    expect(html('宜')).toContain('data-testid="context-scene"');
    for (const g of ['租', '昨', '宜']) expect(html(g)).not.toContain('-r2.webp');
  });
  it('说 keeps image with caption; contextual card is example-first', () => {
    expect(html('说')).toContain('<img');
    expect(html('说')).toContain('data-testid="learning-caption"');
    expect(html('吧')).toContain('我们走吧');
  });
});
