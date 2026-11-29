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
    expect(imgs).toBe(194 + 52);
  });
  it('r2 overlays carry exact deterministic text: 百 100, 千 1000, 零 0/0, 五 5, 今 dates', () => {
    expect(html('百')).toMatch(/data-overlay="banknote-denomination".*>100</);
    expect(html('千')).toMatch(/data-overlay="banknote-denomination".*>1000</);
    expect(html('零')).toMatch(/data-overlay="scoreboard-digit".*>0<.*>0</);
    expect(html('五')).toMatch(/data-overlay="numeral-badge".*>5</);
    expect(html('十')).toMatch(/data-overlay="numeral-badge".*>10</);
    expect(html('今')).toContain('data-overlay="calendar-date"');
  });
  it('r3 replacements (租 昨 宜) show the r3 image with image-specific overlays; SVG fallback not rendered', () => {
    expect(html('租')).toContain('zu-rent-r3.webp');
    expect(html('租')).toMatch(/data-overlay="rent-sign".*FOR RENT/);
    expect(html('昨')).toContain('zuo-yesterday-r3.webp');
    expect(html('昨')).toMatch(/data-overlay="calendar-pair".*YESTERDAY.*TODAY/);
    expect(html('宜')).toContain('yi-suitable-r3.webp');
    expect(html('宜')).toMatch(/data-overlay="example-caption".*适宜.*便宜/);
    for (const g of ['租', '昨', '宜']) expect(html(g)).not.toContain('-r2.webp');
  });
  it('说 keeps image with caption; contextual card is example-first', () => {
    expect(html('说')).toContain('<img');
    expect(html('说')).toContain('data-testid="learning-caption"');
    expect(html('吧')).toContain('我们走吧');
  });
});
