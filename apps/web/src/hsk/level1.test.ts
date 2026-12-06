import { describe, expect, it } from 'vitest';
import {
  buildChoices,
  hanOf,
  HSK1_LESSONS,
  level1Coverage,
  OFFICIAL_WORD_INVENTORY,
  SYLLABUS_CHARS,
} from './level1';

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
  it('every taught word is built only from official Level 1 characters', () => {
    const bad = HSK1_LESSONS.flatMap((l) =>
      l.words.flatMap((x) =>
        hanOf(x.zh)
          .filter((c) => !official.has(c))
          .map((c) => `${x.zh}:${c}`),
      ),
    );
    expect(bad).toEqual([]);
  });
  it('sentences and grammar examples use only official Level 1 characters', () => {
    const bad = HSK1_LESSONS.flatMap((l) =>
      [...l.sentences, ...l.grammar.examples].flatMap((x) =>
        hanOf(x.zh).filter((c) => !official.has(c)),
      ),
    );
    expect(bad).toEqual([]);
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
  it('does not claim an official word inventory until one is verified', () => {
    expect(OFFICIAL_WORD_INVENTORY.status).toBe('unverified');
    expect(OFFICIAL_WORD_INVENTORY.claimedCount).toBeNull();
    expect(level1Coverage().lessons).toBe(26);
  });
  it('R2-B final batch: 26 lessons, 21 preserved in order', () => {
    const c = level1Coverage();
    expect(c.lessons).toBe(26);
    expect(HSK1_LESSONS[20]!.id).toBe('giai-tri-suc-khoe');
    expect(c.wordCount).toBeGreaterThanOrEqual(214);
  });
});
