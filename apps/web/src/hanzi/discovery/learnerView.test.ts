import { describe, expect, it } from 'vitest';
import { CHAPTER_01 } from './chapter01';
import { CHAPTER_02 } from './chapter02';
import { CHAPTER_03 } from './chapter03';
import { isRuntimeStop } from './DiscoveryPreview';

describe('learner (integrated tab) runtime stops', () => {
  const chars = [...CHAPTER_01.chars, ...CHAPTER_02.chars, ...CHAPTER_03.chars];
  it('covers 12 characters and shows only publicly servable stops', () => {
    expect(chars).toHaveLength(12);
    const shown = chars.flatMap((c) => c.stops.filter(isRuntimeStop));
    for (const s of shown) {
      expect(s.private).toBeFalsy();
      if (s.asset) expect(s.asset.startsWith('/hanzi-discovery/')).toBe(true);
    }
    expect(shown).toHaveLength(59);
    for (const c of chars) expect(c.stops.filter(isRuntimeStop).length).toBeGreaterThanOrEqual(3);
  });
});

import { ARTWORK } from './artwork';
import {
  learnerArtCaption,
  learnerLead,
  learnerStopSource,
  learnerStorySource,
} from './learnerView';

const REVIEW_RE =
  /Lớp tranh|Ghi chú tranh|ứng viên|đang được hoàn thiện|bản nháp|chủ dự án|điều phối viên|issue #|R1-[AB]\d|chưa duyệt|chưa kiểm|chưa xác nhận|chưa liên hệ|SHA-?\d|ngoại lệ|chặn phát hành|giữ riêng|CHƯA/;

describe('learner view strips review metadata but keeps attribution', () => {
  const chapters = [CHAPTER_01, CHAPTER_02, CHAPTER_03];
  const chars = chapters.flatMap((c) => c.chars);
  it('no review wording in any learner-visible string of the 12 characters', () => {
    for (const ch of chapters) expect(learnerLead(ch.lead)).not.toMatch(REVIEW_RE);
    for (const c of chars) {
      expect(learnerStorySource(c), c.glyph).toMatch(/^CUHK, mục /);
      expect(learnerStorySource(c), c.glyph).not.toMatch(REVIEW_RE);
      expect(c.story, c.glyph).not.toMatch(REVIEW_RE);
      const cap = learnerArtCaption(ARTWORK[c.glyph]!);
      expect(cap, c.glyph).not.toBeNull();
      expect(`${cap!.title} ${cap!.note}`, c.glyph).not.toMatch(REVIEW_RE);
      for (const s of c.stops.filter(isRuntimeStop)) {
        const src = learnerStopSource(s);
        expect(src.length, `${c.glyph} ${s.label}`).toBeGreaterThan(8);
        expect(src, `${c.glyph} ${s.label}`).not.toMatch(REVIEW_RE);
        expect(s.caption, `${c.glyph} ${s.label}`).not.toMatch(REVIEW_RE);
      }
    }
  });
  it('keeps honest uncertainty and related-art disclosure', () => {
    expect(learnerArtCaption(ARTWORK['父']!)!.title).toContain('爸');
    expect(learnerArtCaption(ARTWORK['父']!)!.note).toContain('không phải chính chữ này');
    expect(learnerArtCaption(ARTWORK['天']!)!.note).toContain('không phải chữ cổ');
    const tian = CHAPTER_01.chars[0]!.stops.find((s) => s.label.startsWith('Giáp cốt'))!;
    expect(learnerStopSource(tian)).toMatch(/mâu thuẫn/);
  });
});
