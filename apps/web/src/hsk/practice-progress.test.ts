import { QuizAttemptPayloadSchema } from '@mandarin/contracts';
import { describe, expect, it } from 'vitest';
import { MemoryStore } from '@/offline/store';
import { HSK1_LESSONS } from './level1';
import {
  AttemptBacklog,
  curriculumItemId,
  dueHskCount,
  dueHskWords,
  practiceItemId,
  wordCard,
  lessonAttempt,
  lessonProgress,
  nextQueue,
  resumeLesson,
  vocabIdByHan,
} from './practice-progress';

const lesson = HSK1_LESSONS[0]!;
const idsFor = (n = lesson.words.length) =>
  new Map(lesson.words.slice(0, n).map((w, i) => [w.zh, `vocab-0000${i}-abcd`]));
const answer = (store: MemoryStore, id: string, n: number, correct: boolean, day = '2026-12-06') =>
  store.recordAttempt(
    lessonAttempt({
      roundId: 'hsk1-chao-hoi-aaaa',
      index: n,
      vocabularyItemId: id,
      correct,
      studyDate: day,
      responseMs: 800,
    }),
  );

describe('lesson attempts feed the existing M3 contract', () => {
  it('produces schema-valid, deterministic attempts', () => {
    const a = lessonAttempt({
      roundId: 'hsk1-chao-hoi-aaaa',
      index: 2,
      vocabularyItemId: 'vocab-00000-abcd',
      correct: false,
      studyDate: '2026-12-06',
      responseMs: 9e9,
    });
    expect(QuizAttemptPayloadSchema.safeParse(a).success).toBe(true);
    expect(a.id).toBe('att-hsk1-chao-hoi-aaaa-2');
    expect(a.responseMs).toBe(3_600_000);
  });
});

describe('progress is a truthful projection of review cards', () => {
  it('is new with nothing saved, learning once saved, complete only when all words correct', async () => {
    const store = new MemoryStore();
    expect(lessonProgress(lesson, new Map(), []).status).toBe('new');
    const ids = idsFor();
    expect(lessonProgress(lesson, ids, []).status).toBe('learning');
    let i = 0;
    for (const id of ids.values()) await answer(store, id, i++, true);
    const cards = await store.listCards();
    const p = lessonProgress(lesson, ids, cards);
    expect(p).toMatchObject({ learned: lesson.words.length, status: 'complete' });
  });

  it('is not complete when only some words are in the dictionary, even if all answered right', async () => {
    const store = new MemoryStore();
    const ids = idsFor(2);
    let i = 0;
    for (const id of ids.values()) await answer(store, id, i++, true);
    const p = lessonProgress(lesson, ids, await store.listCards());
    expect(p.status).toBe('learning');
    expect(p.saved).toBe(2);
  });

  it('a later wrong answer reopens a completed lesson and schedules the card for tomorrow', async () => {
    const store = new MemoryStore();
    const ids = idsFor();
    let i = 0;
    for (const id of ids.values()) await answer(store, id, i++, true);
    const first = [...ids.values()][0]!;
    await answer(store, first, 99, false, '2026-12-07');
    const cards = await store.listCards();
    expect(lessonProgress(lesson, ids, cards).status).toBe('learning');
    const c = cards.find((x) => x.vocabularyItemId === first)!;
    expect(c).toMatchObject({ box: 0, lapses: 1, due: '2026-12-07' });
  });

  it('replaying the same attempt id changes nothing (retry after a failed save)', async () => {
    const store = new MemoryStore();
    const id = [...idsFor().values()][0]!;
    await answer(store, id, 0, true);
    const before = await store.listOutbox();
    await answer(store, id, 0, true);
    expect(await store.listOutbox()).toHaveLength(before.length);
    expect((await store.listCards())[0]!.reps).toBe(1);
  });

  it('accounts are isolated: another account store has no progress', async () => {
    const a = new MemoryStore();
    const b = new MemoryStore();
    const ids = idsFor();
    for (const [n, id] of [...ids.values()].entries()) await answer(a, id, n, true);
    expect(lessonProgress(lesson, ids, await b.listCards()).learned).toBe(0);
    expect(await b.listAttempts('hsk1-chao-hoi-aaaa')).toHaveLength(0);
  });

  it('ignores deleted words when mapping vocabulary', () => {
    const m = vocabIdByHan([
      { id: 'vocab-1', simplified: '你好', deleted: true },
      { id: 'vocab-2', simplified: '你好' },
    ]);
    expect(m.get('你好')).toBe('vocab-2');
  });
});

describe('resume and due review', () => {
  it('resumes at the first incomplete lesson, null when all are complete', async () => {
    expect(resumeLesson(HSK1_LESSONS, new Map(), [])!.id).toBe(HSK1_LESSONS[0]!.id);
    const store = new MemoryStore();
    const ids = new Map<string, string>();
    let n = 0;
    for (const w of lesson.words) ids.set(w.zh, `vocab-${String(n++).padStart(5, '0')}-x`);
    for (const [k, id] of [...ids.values()].entries()) await answer(store, id, k, true);
    const cards = await store.listCards();
    expect(resumeLesson(HSK1_LESSONS, ids, cards)!.id).toBe(HSK1_LESSONS[1]!.id);
    expect(resumeLesson([lesson], ids, cards)).toBeNull();
  });

  it('counts only due cards of curriculum words', async () => {
    const store = new MemoryStore();
    await answer(store, 'vocab-00001-abcd', 0, true, '2026-12-01');
    await answer(store, 'vocab-00002-abcd', 1, true, '2026-12-01');
    const due = await store.listCards();
    expect(dueHskCount(due, new Set(['vocab-00001-abcd']))).toBe(1);
  });
});

describe('retry queue', () => {
  it('re-asks a missed word exactly once, at the end', () => {
    const q0 = [0, 1, 2];
    const q1 = nextQueue(q0, [{ word: 0, correct: false }]);
    expect(q1).toEqual([0, 1, 2, 0]);
    const q2 = nextQueue(q1, [
      { word: 0, correct: false },
      { word: 1, correct: true },
      { word: 2, correct: true },
      { word: 0, correct: false },
    ]);
    expect(q2).toEqual([0, 1, 2, 0]);
    expect(nextQueue(q0, [{ word: 1, correct: true }])).toEqual(q0);
  });
});

describe('R2-D: automatic progress for words that are not saved', () => {
  const words = lesson.words;
  const none = new Map<string, string>();

  it('curriculum ids are deterministic, valid and unique', () => {
    const all = HSK1_LESSONS.flatMap((l) => l.words.map((w) => curriculumItemId(w.zh)));
    expect(curriculumItemId('你好')).toBe(curriculumItemId('你好'));
    expect(new Set(all).size).toBe(
      new Set(HSK1_LESSONS.flatMap((l) => l.words.map((w) => w.zh))).size,
    );
    for (const id of all) expect(id.length >= 8 && id.length <= 64).toBe(true);
  });

  it('practice of unsaved words completes the lesson and schedules cards, with no dictionary entry', async () => {
    const store = new MemoryStore();
    for (const [i, w] of words.entries()) await answer(store, practiceItemId(w.zh, none), i, true);
    const cards = await store.listCards();
    expect(lessonProgress(lesson, none, cards)).toMatchObject({
      saved: 0,
      learned: words.length,
      status: 'complete',
    });
    expect(await store.listVocabulary()).toHaveLength(0);
    // personal quiz never sees them (not dictionary words) …
    expect(await store.dueCards('2027-01-01', 'meaning', 100)).toHaveLength(0);
    // … the HSK review does, once due (box 1 → next day)
    expect(dueHskWords(words, none, cards, '2026-12-06')).toHaveLength(0);
    expect(dueHskWords(words, none, cards, '2026-12-07').length).toBe(words.length);
  });

  it('a wrong answer on an unsaved word reopens it and makes it due the next day', async () => {
    const store = new MemoryStore();
    const id = practiceItemId(words[0]!.zh, none);
    await answer(store, id, 0, true);
    await answer(store, id, 1, false, '2026-12-07');
    const cards = await store.listCards();
    expect(wordCard(words[0]!.zh, none, cards)).toMatchObject({ lastCorrect: false, lapses: 1 });
    expect(lessonProgress(lesson, none, cards).status).toBe('learning');
  });

  it('saving with the curriculum id keeps the same card: no duplicate, no lost attempts', async () => {
    const store = new MemoryStore();
    const han = words[0]!.zh;
    await answer(store, practiceItemId(han, none), 0, true);
    await store.recordVocabulary('create', {
      id: curriculumItemId(han),
      lexemeId: null,
      fields: {
        simplified: han,
        traditional: null,
        pinyin: 'x',
        meaningVi: 'y',
        example: null,
        notes: null,
        tags: ['hsk3-l1'],
      },
      addition: {
        key: 'lesson:t',
        studyDate: '2026-12-06',
        method: 'lesson',
        lessonId: null,
        courseId: null,
      },
    });
    const saved = vocabIdByHan(await store.listVocabulary());
    expect(practiceItemId(han, saved)).toBe(curriculumItemId(han));
    await answer(store, practiceItemId(han, saved), 1, true, '2026-12-07');
    const cards = await store.listCards();
    expect(cards).toHaveLength(1);
    expect(cards[0]!.reps).toBe(2);
    // now a dictionary word: the personal quiz can schedule it
    expect(await store.cardedItemIds('meaning')).toContain(curriculumItemId(han));
  });

  it('a word saved elsewhere with a random id: both identities are merged, freshest answer wins', async () => {
    const store = new MemoryStore();
    const han = words[0]!.zh;
    await answer(store, curriculumItemId(han), 0, true, '2026-12-01');
    const saved = new Map([[han, 'vocab-random-0001']]);
    await answer(store, 'vocab-random-0001', 1, false, '2026-12-05');
    const cards = await store.listCards();
    expect(wordCard(han, saved, cards)).toMatchObject({
      vocabularyItemId: 'vocab-random-0001',
      lastCorrect: false,
    });
    expect(lessonProgress(lesson, saved, cards).learned).toBe(0);
  });

  it('two accounts do not share curriculum progress', async () => {
    const a = new MemoryStore();
    const b = new MemoryStore();
    await answer(a, practiceItemId(words[0]!.zh, none), 0, true);
    expect(lessonProgress(lesson, none, await b.listCards()).status).toBe('new');
  });
});

describe('AttemptBacklog (R2-D: no answer is lost before completion is shown)', () => {
  const att = (i: number, correct = true) =>
    lessonAttempt({
      roundId: 'hsk1-chao-hoi-abc123',
      index: i,
      vocabularyItemId: curriculumItemId(lesson.words[i]!.zh),
      correct,
      studyDate: '2026-12-07',
      responseMs: 10,
    });

  it('keeps answers given before the store opened and writes them once it is available', async () => {
    const store = new MemoryStore();
    const b = new AttemptBacklog();
    b.push([att(0)]);
    expect((await b.drain()).map((a) => a.id)).toEqual([att(0).id]); // not lost, not saved
    expect(await store.listCards()).toHaveLength(0);
    b.setStore(store);
    b.push([att(1)]);
    expect(await b.drain()).toEqual([]);
    expect((await store.listCards()).length).toBe(2);
  });

  it('a delayed earlier write is never overtaken, and the last answer is durable when drain resolves', async () => {
    const store = new MemoryStore();
    const order: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const slow = {
      async recordAttempt(a: ReturnType<typeof att>) {
        if (a.id.endsWith('-0')) await gate;
        order.push(a.id);
        return store.recordAttempt(a);
      },
    };
    const b = new AttemptBacklog();
    b.setStore(slow);
    b.push([att(0)]);
    const d0 = b.drain();
    b.push([att(1)]);
    const d1 = b.drain();
    release();
    await d0;
    expect(await d1).toEqual([]);
    expect(order).toEqual([att(0).id, att(1).id]);
    expect((await store.listCards()).every((c) => c.lastCorrect)).toBe(true);
  });

  it('a failed write stays queued; a later success cannot erase or jump it; retry recovers', async () => {
    const store = new MemoryStore();
    let failFirst = true;
    const flaky = {
      async recordAttempt(a: ReturnType<typeof att>) {
        if (failFirst && a.id.endsWith('-0')) throw new Error('quota');
        return store.recordAttempt(a);
      },
    };
    const b = new AttemptBacklog();
    b.setStore(flaky);
    b.push([att(0)]);
    expect((await b.drain()).length).toBe(1);
    b.push([att(1)]);
    expect((await b.drain()).map((a) => a.id)).toEqual([att(0).id, att(1).id]);
    expect(await store.listCards()).toHaveLength(0); // nothing overtook the unsaved answer
    failFirst = false;
    expect(await b.drain()).toEqual([]);
    expect(await store.listCards()).toHaveLength(2);
    // replaying (reload / double drain) never duplicates
    b.push([att(0), att(1)]);
    await b.drain();
    expect(await store.listCards()).toHaveLength(2);
  });
});

describe('R2-E regressions', () => {
  const att = (i: number) =>
    lessonAttempt({
      roundId: 'hsk1-chao-hoi-r2e000',
      index: i,
      vocabularyItemId: curriculumItemId(lesson.words[i]!.zh),
      correct: true,
      studyDate: '2026-12-07',
      responseMs: 10,
    });

  it('unsaved answers are never written into another account store after an account switch', async () => {
    const a = new MemoryStore();
    const b = new MemoryStore();
    const bl = new AttemptBacklog();
    bl.setStore(a);
    bl.push([att(0)]);
    bl.setStore(null);
    bl.setStore(b);
    await bl.drain();
    expect(await b.listCards()).toHaveLength(0);
    expect(bl.unsaved).toHaveLength(0);
  });

  it('answers queued before the first store opens still reach that store', async () => {
    const a = new MemoryStore();
    const bl = new AttemptBacklog();
    bl.push([att(0)]);
    bl.setStore(a);
    await bl.drain();
    expect(await a.listCards()).toHaveLength(1);
  });

  it('a curriculum word saved then deleted then re-saved keeps one fresh progress; due is merged across ids', async () => {
    const store = new MemoryStore();
    const han = lesson.words[0]!.zh;
    const fields = {
      simplified: han,
      traditional: null,
      pinyin: 'x',
      meaningVi: 'y',
      example: null,
      notes: null,
      tags: ['hsk3-l1'],
    };
    const addition = {
      key: 'lesson:t',
      studyDate: '2026-12-06',
      method: 'lesson' as const,
      lessonId: null,
      courseId: null,
    };
    await store.recordVocabulary('create', {
      id: curriculumItemId(han),
      lexemeId: null,
      fields,
      addition,
    });
    await answer(store, curriculumItemId(han), 0, true, '2026-12-01');
    await store.recordVocabulary('delete', { id: curriculumItemId(han) });
    // tombstoned: not a live saved word any more
    expect(vocabIdByHan(await store.listVocabulary()).has(han)).toBe(false);
    // re-save under a random id (the tombstoned id cannot be reused)
    await store.recordVocabulary('create', {
      id: 'vocab-random-r2e',
      lexemeId: null,
      fields,
      addition,
    });
    const saved = vocabIdByHan(await store.listVocabulary());
    expect(saved.get(han)).toBe('vocab-random-r2e');
    await answer(store, 'vocab-random-r2e', 1, false, '2026-12-05');
    const cards = await store.listCards();
    expect(wordCard(han, saved, cards)).toMatchObject({ lastCorrect: false });
    // due once its card's date has arrived, across both identities
    const due = dueHskWords([lesson.words[0]!], saved, cards, '2026-12-31');
    expect(due).toHaveLength(1);
    expect(wordCard(han, saved, cards)!.due).toBe('2026-12-05'); // first miss: relearn same day (domain schedule)
    expect(dueHskWords([lesson.words[0]!], saved, cards, '2026-12-04')).toHaveLength(0);
  });
});
