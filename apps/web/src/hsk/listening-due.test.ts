import { describe, expect, it } from 'vitest';
import { MemoryStore } from '@/offline/store';
import { HSK1_LESSONS } from './level1';
import { buildListeningRound, eligibleWords } from './listening';
import {
  curriculumItemId,
  dueListeningWords,
  lessonAttempt,
  listeningAttempt,
  prioritizeDueListening,
} from './practice-progress';

const lesson = HSK1_LESSONS[0]!;
const POOL = HSK1_LESSONS.flatMap((l) => l.words);
const none = new Map<string, string>();
const TODAY = '2026-12-20';

async function cardsFor(
  rows: { zh: string; day: string; ok: boolean; skill?: 'listening' | 'meaning' }[],
) {
  const s = new MemoryStore();
  let n = 0;
  for (const r of rows) {
    const common = {
      vocabularyItemId: curriculumItemId(r.zh),
      correct: r.ok,
      studyDate: r.day,
      responseMs: 500,
    };
    await s.recordAttempt(
      r.skill === 'meaning'
        ? lessonAttempt({ roundId: `hsk1-m${n}-aaaa`, index: n, ...common })
        : listeningAttempt({ sessionId: `lst-${n}-aaaa`, index: n, ...common }),
    );
    n += 1;
  }
  return s.listCards();
}

describe('due listening round (R3.2.3)', () => {
  const el = eligibleWords(lesson.words);

  it('targets only due, eligible lesson words; not-due words are never targets', async () => {
    const [a, b, c] = el;
    const cards = await cardsFor([
      { zh: a!.zh, day: '2026-12-01', ok: true },
      { zh: b!.zh, day: TODAY, ok: true }, // answered today → not due
    ]);
    const queue = prioritizeDueListening(lesson.words, none, cards, TODAY);
    expect(queue.map((w) => w.zh)).toEqual([a!.zh]);
    const r = buildListeningRound(lesson, POOL, { seed: 's', targets: queue });
    expect(r.questions.map((q) => q.word.zh)).toEqual([a!.zh]);
    expect(r.questions.map((q) => q.word.zh)).not.toContain(c!.zh);
  });

  it('prioritises most overdue, then incorrect, then lesson order — deterministic', async () => {
    const [a, b, c, d] = el;
    const cards = await cardsFor([
      { zh: d!.zh, day: '2026-12-02', ok: true },
      { zh: c!.zh, day: '2026-12-05', ok: false },
      { zh: b!.zh, day: '2026-12-05', ok: false },
      { zh: a!.zh, day: '2026-12-10', ok: false },
    ]);
    const q1 = prioritizeDueListening(lesson.words, none, cards, TODAY).map((w) => w.zh);
    const q2 = prioritizeDueListening([...lesson.words], none, [...cards].reverse(), TODAY).map(
      (w) => w.zh,
    );
    expect(q1).toEqual(q2);
    expect(q1[0]).toBe(d!.zh);
    expect(q1.indexOf(b!.zh)).toBeLessThan(q1.indexOf(c!.zh)); // lesson order tie-break
    expect(q1.at(-1)).toBe(a!.zh);
  });

  it('caps at 10 distinct targets and keeps the given order', async () => {
    const many = el.slice(0, 12);
    const cards = await cardsFor(many.map((w) => ({ zh: w.zh, day: '2026-12-01', ok: false })));
    const queue = prioritizeDueListening(lesson.words, none, cards, TODAY);
    const r = buildListeningRound(lesson, POOL, { seed: 'x', targets: queue });
    const zh = r.questions.map((q) => q.word.zh);
    expect(zh.length).toBeLessThanOrEqual(10);
    expect(new Set(zh).size).toBe(zh.length);
    expect(zh).toEqual(queue.map((w) => w.zh).filter((z) => zh.includes(z)));
  });

  it('empty when nothing is due; ambiguous due words are not forced into questions', async () => {
    expect(prioritizeDueListening(lesson.words, none, [], TODAY)).toEqual([]);
    expect(buildListeningRound(lesson, POOL, { seed: 's', targets: [] }).questions).toEqual([]);
    const amb = lesson.words.find((w) => !el.includes(w));
    if (amb) {
      const cards = await cardsFor([{ zh: amb.zh, day: '2026-12-01', ok: false }]);
      const queue = prioritizeDueListening(lesson.words, none, cards, TODAY);
      expect(queue).toHaveLength(1);
      expect(buildListeningRound(lesson, POOL, { seed: 's', targets: queue }).questions).toEqual(
        [],
      );
    }
  });

  it('honours every mode with due targets; options are valid and unique', async () => {
    const cards = await cardsFor(
      el.slice(0, 4).map((w) => ({ zh: w.zh, day: '2026-12-01', ok: false })),
    );
    const queue = prioritizeDueListening(lesson.words, none, cards, TODAY);
    for (const m of ['hanzi', 'meaning', 'pinyin'] as const) {
      const r = buildListeningRound(lesson, POOL, { seed: m, modes: [m], targets: queue });
      expect(r.questions.length).toBeGreaterThan(0);
      for (const q of r.questions) {
        expect(q.mode).toBe(m);
        expect(queue.map((w) => w.zh)).toContain(q.word.zh);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('meaning-only cards do not make a word due for listening', async () => {
    const w = el[0]!;
    const cards = await cardsFor([{ zh: w.zh, day: '2026-12-01', ok: false, skill: 'meaning' }]);
    expect(prioritizeDueListening(lesson.words, none, cards, TODAY)).toEqual([]);
    expect(dueListeningWords(lesson.words, none, cards, TODAY)).toEqual([]);
  });

  it('backfills past a skipped due target up to the cap (no silent shortfall)', () => {
    // Synthetic fixture: the first target overlaps every other meaning, so it has no distractor.
    const rest = ['猫', '狗', '鱼', '鸟', '马', '牛', '羊', '兔', '鸡', '鸭'].map((zh, i) => ({
      zh,
      pinyin: ['māo', 'gǒu', 'yú', 'niǎo', 'mǎ', 'niú', 'yáng', 'tù', 'jī', 'yā'][i]!,
      vi: `fixture-${i}`,
    }));
    const blocked = { zh: '动物', pinyin: 'dòngwù', vi: rest.map((w) => w.vi).join('; ') };
    const targets = [blocked, ...rest];
    const fixture = { ...lesson, words: targets };
    const r = buildListeningRound(fixture, targets, { seed: 'bf', modes: ['hanzi'], targets });
    expect(r.skipped).toBe(1);
    expect(r.questions.map((q) => q.word.zh)).toEqual(rest.map((w) => w.zh));
  });
});
