import { describe, expect, it } from 'vitest';
import {
  buildChoices,
  hanOf,
  HSK1_LESSONS,
  level1Coverage,
  CURRICULUM_SOURCE,
  SYLLABUS_CHARS,
} from './level1';
import { CURRICULUM, curriculumAlignment, SUPPLEMENTARY_LESSONS } from './curriculum';

describe('HSK 3.0 L1 study module', () => {
  const official = new Set(SYLLABUS_CHARS);
  it('syllabus inventory has 246 unique characters', () => {
    expect(SYLLABUS_CHARS).toHaveLength(246);
    expect(official.size).toBe(246);
  });
  it('lesson ids are unique and each lesson has words, grammar and sentences', () => {
    expect(new Set(HSK1_LESSONS.map((l) => l.id)).size).toBe(HSK1_LESSONS.length);
    for (const l of HSK1_LESSONS) {
      expect(l.words.length).toBeGreaterThanOrEqual(5);
      expect(l.sentences.length).toBeGreaterThan(0);
      expect(l.grammar.examples.length).toBeGreaterThan(0);
    }
  });
  it('lesson text may use characters beyond the 246 recognition inventory', () => {
    const extra = new Set(
      HSK1_LESSONS.flatMap((l) => l.words.flatMap((x) => hanOf(x.zh))).filter(
        (c) => !official.has(c),
      ),
    );
    expect(extra.size).toBeGreaterThan(0);
  });
  it('no duplicate words across lessons', () => {
    const all = HSK1_LESSONS.flatMap((l) => l.words.map((x) => x.zh));
    expect(new Set(all).size).toBe(all.length);
  });
  it('word fields are complete', () => {
    for (const l of HSK1_LESSONS)
      for (const x of l.words) expect(x.zh && x.pinyin && x.vi).toBeTruthy();
  });
  it('every one of the 246 syllabus characters is taught inside a lesson word (exact set equality)', () => {
    const c = level1Coverage();
    expect(c.officialChars).toBe(246);
    expect([...c.taught].sort()).toEqual([...official].sort());
    expect(c.taughtChars).toBe(246);
  });
  it('multiple choice includes the correct answer at the stated index', () => {
    const pool = HSK1_LESSONS.flatMap((l) => l.words);
    for (const l of HSK1_LESSONS)
      for (const q of buildChoices(l, pool)) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options[q.answer]).toBe(q.word.vi);
      }
  });
  it('does not claim exhaustive textbook vocabulary coverage', () => {
    expect(CURRICULUM_SOURCE.claimsExhaustiveVocabulary).toBe(false);
  });
  it('keeps the original 26 lessons in order and adds the textbook alignment batch', () => {
    const c = level1Coverage();
    expect(c.lessons).toBe(42);
    expect(HSK1_LESSONS[0]!.id).toBe('chao-hoi');
    expect(HSK1_LESSONS[20]!.id).toBe('giai-tri-suc-khoe');
    expect(HSK1_LESSONS[25]!.id).toBe('viec-hang-ngay');
    expect(HSK1_LESSONS.slice(39).map((l) => l.id)).toEqual(['phien-am', 'net-chu', 'bien-dieu']);
    expect(c.wordCount).toBeGreaterThanOrEqual(214 + 13 * 5);
  });
});

describe('curriculum alignment', () => {
  const ids = new Set(HSK1_LESSONS.map((l) => l.id));
  it('every referenced lesson id exists', () => {
    const bad = CURRICULUM.flatMap((u) =>
      u.objectives.flatMap((x) => x.lessons.filter((id) => !ids.has(id))),
    );
    expect(bad).toEqual([]);
  });
  it('objective ids are unique and there are four units', () => {
    const all = CURRICULUM.flatMap((u) => u.objectives.map((x) => x.id));
    expect(new Set(all).size).toBe(all.length);
    expect(CURRICULUM).toHaveLength(4);
  });
  it('all mapped objectives are backed by lessons and nothing is pending', () => {
    const a = curriculumAlignment();
    expect(a.total).toBe(CURRICULUM.flatMap((u) => u.objectives).length);
    expect(a.pending).toEqual([]);
    expect(a.covered).toBe(a.total);
  });
  it('pronunciation, stroke and tone-change objectives map to lessons with teaching and drills', () => {
    const by = (id: string) => HSK1_LESSONS.find((l) => l.id === id)!;
    for (const id of ['phien-am', 'net-chu', 'bien-dieu']) {
      const g = by(id).guide!;
      expect(g.topics.length).toBeGreaterThanOrEqual(3);
      expect(g.drills.length).toBeGreaterThanOrEqual(6);
      for (const d of g.drills) {
        expect(new Set(d.options).size).toBe(d.options.length);
        expect(d.answer).toBeGreaterThanOrEqual(0);
        expect(d.answer).toBeLessThan(d.options.length);
        expect(d.why.length).toBeGreaterThan(0);
      }
    }
  });
  it('pinyin lesson lists 6 finals, 21 initials and 4 tones', () => {
    const topics = HSK1_LESSONS.find((l) => l.id === 'phien-am')!.guide!.topics;
    expect(topics[0]!.table!.rows).toHaveLength(6);
    const initials = topics[1]!.table!.rows.flatMap((r) => r[1]!.split(' '));
    expect(initials).toHaveLength(21);
    expect(new Set(initials).size).toBe(21);
    expect(topics[2]!.table!.rows).toHaveLength(4);
  });
  it('tone-change lesson spells changed tones for 一 and 不 words', () => {
    const ws = new Map(
      HSK1_LESSONS.find((l) => l.id === 'bien-dieu')!.words.map((x) => [x.zh, x.pinyin]),
    );
    expect(ws.get('一个')).toBe('yí ge');
    expect(ws.get('一天')).toBe('yì tiān');
    expect(ws.get('不是')).toBe('búshì');
    expect(ws.get('很好')).toBe('hěn hǎo');
  });
  it('every lesson is mapped to an objective or explicitly listed as supplementary', () => {
    const used = new Set([
      ...CURRICULUM.flatMap((u) => u.objectives.flatMap((x) => x.lessons)),
      ...SUPPLEMENTARY_LESSONS,
    ]);
    const unmapped = HSK1_LESSONS.filter((l) => !used.has(l.id)).map((l) => l.id);
    expect(unmapped).toEqual([]);
  });
});
