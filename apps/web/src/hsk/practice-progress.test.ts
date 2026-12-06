import { QuizAttemptPayloadSchema } from '@mandarin/contracts';
import { describe, expect, it } from 'vitest';
import { MemoryStore } from '@/offline/store';
import { HSK1_LESSONS } from './level1';
import {
  dueHskCount,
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
