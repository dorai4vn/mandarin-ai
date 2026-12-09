import 'fake-indexeddb/auto';
import { QuizAttemptPayloadSchema } from '@mandarin/contracts';
import { describe, expect, it } from 'vitest';
import { IndexedDbStore, MemoryStore, type LocalStore } from '@/offline/store';
import { HSK1_LESSONS } from './level1';
import {
  AttemptBacklog,
  curriculumItemId,
  dueListeningWords,
  lessonAttempt,
  listeningAttempt,
  practiceItemId,
  saveStatus,
  wordCard,
} from './practice-progress';

const lesson = HSK1_LESSONS[0]!;
const w = lesson.words[0]!;
const item = curriculumItemId(w.zh);
const listen = (n: number, correct: boolean, day = '2026-12-09', sessionId = 'lst-sess-0001') =>
  listeningAttempt({
    sessionId,
    index: n,
    vocabularyItemId: item,
    correct,
    studyDate: day,
    responseMs: 700,
  });

describe('listeningAttempt', () => {
  it('is a valid listening / audio_recognition attempt with a deterministic id', () => {
    const a = listen(3, true);
    expect(QuizAttemptPayloadSchema.safeParse(a).success).toBe(true);
    expect(a).toMatchObject({ skill: 'listening', quizType: 'audio_recognition' });
    expect(listen(3, true).id).toBe(a.id);
    expect(listen(4, true).id).not.toBe(a.id);
  });
});

describe.each([
  ['IndexedDB', () => IndexedDbStore.open(`listen-${Math.random()}`)],
  ['memory', async () => new MemoryStore()],
])('listening persistence on %s store', (_n, open) => {
  it('is idempotent: a replay adds nothing', async () => {
    const s: LocalStore = await open();
    await s.recordAttempt(listen(0, true));
    await s.recordAttempt(listen(0, true));
    expect(await s.listOutbox()).toHaveLength(2);
    expect((await s.listCards())[0]).toMatchObject({ skill: 'listening', reps: 1, box: 1 });
  });

  it('keeps listening and meaning schedules apart (no invented meaning attempt)', async () => {
    const s: LocalStore = await open();
    await s.recordAttempt(
      lessonAttempt({
        roundId: 'hsk1-x-aaaa',
        index: 0,
        vocabularyItemId: item,
        correct: true,
        studyDate: '2026-12-08',
        responseMs: 500,
      }),
    );
    await s.recordAttempt(listen(0, false, '2026-12-09'));
    const cards = await s.listCards();
    expect(cards.find((c) => c.skill === 'meaning')).toMatchObject({ box: 1, lapses: 0 });
    expect(cards.find((c) => c.skill === 'listening')).toMatchObject({ box: 0, lapses: 1 });
    const none = new Map<string, string>();
    expect(wordCard(w.zh, none, cards)?.skill).toBe('meaning');
    expect(wordCard(w.zh, none, cards, 'listening')?.skill).toBe('listening');
  });

  it('a listening-only word has no meaning card', async () => {
    const s: LocalStore = await open();
    await s.recordAttempt(listen(0, true));
    expect((await s.listCards()).map((c) => c.skill)).toEqual(['listening']);
  });

  it('syncs across devices and stays in its own account store', async () => {
    const a: LocalStore = await open();
    await a.recordAttempt(listen(0, true, '2026-12-08'));
    await a.recordAttempt(listen(1, false, '2026-12-09'));
    const ops = (await a.listOutbox()).map((e, i) => ({ ...e.op, serverSeq: i + 1 }));
    const b: LocalStore = await open();
    await b.applyPulled([...ops].reverse(), ops.length);
    await b.applyPulled(ops, ops.length); // redelivery
    expect(await b.listCards()).toEqual(await a.listCards());
    expect(await b.listOutbox()).toHaveLength(0);
    const other: LocalStore = await open(); // another account: separate store, no cards
    expect(await other.listCards()).toEqual([]);
  });
});

describe('listening backlog (offline / retry)', () => {
  it('keeps answers on a failed write and retries with the same ids, in order', async () => {
    const real = new MemoryStore();
    let fail = true;
    const store = {
      recordAttempt: async (a: Parameters<MemoryStore['recordAttempt']>[0]) => {
        if (fail) throw new Error('quota');
        return real.recordAttempt(a);
      },
    };
    const b = new AttemptBacklog();
    b.setStore(store);
    b.push([listen(0, true), listen(1, false)]);
    expect(await b.drain()).toHaveLength(2);
    fail = false;
    expect(await b.drain()).toHaveLength(0);
    expect(await b.drain()).toHaveLength(0);
    const card = (await real.listCards())[0]!;
    expect(card).toMatchObject({ skill: 'listening', reps: 2 });
    expect((await real.listOutbox()).length).toBe(4);
  });

  it('never writes unsaved answers into another account store', async () => {
    const a = new MemoryStore();
    const c = new MemoryStore();
    const b = new AttemptBacklog();
    b.setStore(a);
    b.push([listen(0, true)]);
    b.setStore(c);
    await b.drain();
    expect(await c.listCards()).toEqual([]);
  });
});

describe('dueListeningWords', () => {
  it('only counts listening cards; meaning cards do not make a word due for listening', async () => {
    const s = new MemoryStore();
    const none = new Map<string, string>();
    await s.recordAttempt(
      lessonAttempt({
        roundId: 'hsk1-x-aaaa',
        index: 0,
        vocabularyItemId: item,
        correct: false,
        studyDate: '2026-12-09',
        responseMs: 1,
      }),
    );
    expect(dueListeningWords(lesson.words, none, await s.listCards(), '2026-12-09')).toEqual([]);
    await s.recordAttempt(listen(0, false));
    expect(dueListeningWords(lesson.words, none, await s.listCards(), '2026-12-09')).toEqual([w]);
    expect(practiceItemId(w.zh, none)).toBe(item);
  });
});

describe('truthful save state', () => {
  it('is saved only when nothing is queued or in flight', () => {
    expect(saveStatus(0, 0)).toBe('saved');
    expect(saveStatus(1, 1)).toBe('saving');
    expect(saveStatus(1, 0)).toBe('failed');
  });

  it('a delayed write stays unsaved until it resolves, then retry keeps ids and order', async () => {
    const real = new MemoryStore();
    let release!: () => void;
    let mode: 'delay' | 'fail' | 'ok' = 'delay';
    const store = {
      recordAttempt: async (a: Parameters<MemoryStore['recordAttempt']>[0]) => {
        if (mode === 'delay') await new Promise<void>((r) => (release = r));
        if (mode === 'fail') throw new Error('quota');
        return real.recordAttempt(a);
      },
    };
    const b = new AttemptBacklog();
    b.setStore(store);
    b.push([listen(0, true)]);
    const d = b.drain();
    expect(b.unsaved).toHaveLength(1); // in flight is not saved
    await new Promise((r) => setTimeout(r, 0));
    mode = 'fail';
    release();
    expect(await d).toHaveLength(1); // failed → still unsaved
    mode = 'ok';
    expect(await b.drain()).toHaveLength(0);
    expect((await real.listCards())[0]).toMatchObject({ skill: 'listening', reps: 1 });
  });

  it('an account switch during an in-flight write does not drop or leak answers', async () => {
    const a = new MemoryStore();
    const c = new MemoryStore();
    let release!: () => void;
    const slow = {
      recordAttempt: async (x: Parameters<MemoryStore['recordAttempt']>[0]) => {
        await new Promise<void>((r) => (release = r));
        return a.recordAttempt(x);
      },
    };
    const b = new AttemptBacklog();
    b.setStore(slow);
    b.push([listen(0, true)]);
    const d = b.drain();
    await new Promise((r) => setTimeout(r, 0));
    b.setStore(c); // other account
    b.push([listen(1, false)]);
    release();
    await d;
    expect(b.unsaved.map((x) => x.id)).toEqual([listen(1, false).id]);
    await b.drain();
    expect(await c.listCards()).toHaveLength(1);
  });

  it('pulled listening operations produce a due listening card on re-read', async () => {
    const a = new MemoryStore();
    await a.recordAttempt(listen(0, false));
    const ops = (await a.listOutbox()).map((e, i) => ({ ...e.op, serverSeq: i + 1 }));
    const b = new MemoryStore();
    const none = new Map<string, string>();
    expect(dueListeningWords(lesson.words, none, await b.listCards(), '2026-12-09')).toEqual([]);
    await b.applyPulled(ops, ops.length);
    expect(dueListeningWords(lesson.words, none, await b.listCards(), '2026-12-09')).toEqual([w]);
  });
});
