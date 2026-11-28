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
      if (v.imageSrc) expect(h).toContain(v.imageSrc);
      else expect(h).not.toContain('<img');
    }
    expect(imgs).toBe(194);
  });
  it('visual overrides: 百 100, 千 1000, 零 0, 今/昨 calendar, 租 sign', () => {
    expect(html('百')).toContain('data-banknote="100"');
    expect(html('千')).toContain('data-banknote="1000"');
    expect(html('零')).toContain('data-visual="scoreboard-0"');
    expect(html('今')).toContain('data-visual="calendar-today"');
    expect(html('昨')).toContain('data-visual="calendar-yesterday"');
    expect(html('租')).toContain('data-visual="rental-sign"');
  });
  it('说 keeps image with caption; contextual card is example-first', () => {
    expect(html('说')).toContain('<img');
    expect(html('说')).toContain('data-testid="learning-caption"');
    expect(html('吧')).toContain('我们走吧');
  });
});
