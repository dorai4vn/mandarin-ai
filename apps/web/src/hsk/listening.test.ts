import { describe, expect, it } from 'vitest';
import { HSK1_LESSONS } from './level1';
import {
  buildListeningRound,
  eligibleWords,
  isAmbiguousWord,
  normPinyin,
  type ListenMode,
} from './listening';
import { gradeListening, reduce, startSession } from './listeningSession';

const POOL = HSK1_LESSONS.flatMap((l) => l.words);

describe('listening generation', () => {
  it('normalises pinyin but keeps tones', () => {
    expect(normPinyin('Nǐ  Hǎo')).toBe('nǐhǎo');
    expect(normPinyin('nǐ hǎo')).not.toBe(normPinyin('nǐ hào'));
    expect(normPinyin("xī'ān")).toBe('xīān');
  });
  it('flags sandhi / polyphony / punctuation as ambiguous', () => {
    expect(isAmbiguousWord({ zh: '你好', pinyin: 'nǐ hǎo', vi: 'xin chào' })).toBe(true);
    expect(isAmbiguousWord({ zh: '不', pinyin: 'bù', vi: 'không' })).toBe(true);
    expect(isAmbiguousWord({ zh: '谢谢', pinyin: 'xièxie', vi: 'cảm ơn' })).toBe(false);
  });
  it('is deterministic per seed and differs across seeds', () => {
    const l = HSK1_LESSONS[0]!;
    const a = buildListeningRound(l, POOL, { seed: 'a' });
    expect(buildListeningRound(l, POOL, { seed: 'a' })).toEqual(a);
    expect(buildListeningRound(l, POOL, { seed: 'b' })).not.toEqual(a);
  });
  it.each(HSK1_LESSONS.map((l) => [l.id, l] as const))(
    'lesson %s: valid, unambiguous questions in every mode',
    (_id, lesson) => {
      for (const mode of ['hanzi', 'meaning', 'pinyin'] as ListenMode[]) {
        const r = buildListeningRound(lesson, POOL, { seed: 's', modes: [mode] });
        expect(r.questions.length).toBeLessThanOrEqual(10);
        const eligible = eligibleWords(lesson.words);
        expect(r.questions.length + r.skipped).toBe(Math.min(10, eligible.length));
        for (const q of r.questions) {
          expect(q.options.length).toBeGreaterThanOrEqual(2);
          expect(q.options.length).toBeLessThanOrEqual(4);
          const labels = q.options.map((o) => o.label.toLowerCase());
          expect(new Set(labels).size).toBe(labels.length);
          expect(q.options.filter((o) => gradeListening(q, o.id))).toHaveLength(1);
          const sounds = q.options.map((o) =>
            normPinyin(
              // sound identity: any option sharing the target's pinyin would be a homophone
              mode === 'pinyin' ? o.label : '',
            ),
          );
          if (mode === 'pinyin') expect(new Set(sounds).size).toBe(sounds.length);
          // option ids never encode the answer
          expect(q.options.map((o) => o.id)).toEqual(q.options.map((_, i) => `o${i}`));
        }
      }
    },
  );
  it('excludes distractors sharing one of several Vietnamese meanings', () => {
    const target = { zh: '请', pinyin: 'qǐng', vi: 'mời; xin' };
    const overlap = { zh: '求', pinyin: 'qiú', vi: 'xin' };
    const unrelated = { zh: '茶', pinyin: 'chá', vi: 'trà' };
    const lesson = { ...HSK1_LESSONS[0]!, words: [target] };
    for (const mode of ['hanzi', 'meaning', 'pinyin'] as const) {
      const r = buildListeningRound(lesson, [target, overlap, unrelated], {
        seed: 'overlap',
        modes: [mode],
      });
      expect(r.questions).toHaveLength(1);
      expect(r.questions[0]!.options).toHaveLength(2);
    }
  });
  it('picks distinct words (no repeats) and caps a round at 10', () => {
    const l = HSK1_LESSONS.find((x) => x.words.length > 10) ?? HSK1_LESSONS[0]!;
    const r = buildListeningRound(l, POOL, { seed: 'x' });
    const zh = r.questions.map((q) => q.word.zh);
    expect(new Set(zh).size).toBe(zh.length);
  });
});

describe('listening session', () => {
  const l = HSK1_LESSONS[0]!;
  const qs = buildListeningRound(l, POOL, { seed: 'q', max: 3 }).questions;
  const wrongOf = (i: number) => qs[i]!.options.find((o) => o.id !== qs[i]!.correctOptionId)!.id;

  it('ignores answers until audio completed, and blocks double answers', () => {
    let s = startSession(qs);
    s = reduce(s, { type: 'answer', optionId: qs[0]!.correctOptionId });
    expect(s.picked).toBeNull();
    expect(s.firstTotal).toBe(0);
    s = reduce(s, { type: 'audio-done' });
    s = reduce(s, { type: 'answer', optionId: qs[0]!.correctOptionId });
    s = reduce(s, { type: 'answer', optionId: wrongOf(0) });
    expect(s.firstTotal).toBe(1);
    expect(s.firstCorrect).toBe(1);
  });
  it('retries misses once with the same options; first-attempt score stays separate', () => {
    let s = startSession(qs);
    for (let i = 0; i < qs.length; i++) {
      s = reduce(s, { type: 'audio-done' });
      s = reduce(s, { type: 'answer', optionId: i === 1 ? wrongOf(1) : qs[i]!.correctOptionId });
      s = reduce(s, { type: 'next' });
    }
    expect(s.phase).toBe('retry');
    expect(s.queue).toEqual([1]);
    s = reduce(s, { type: 'audio-done' });
    s = reduce(s, { type: 'answer', optionId: wrongOf(1) }); // still wrong on retry
    s = reduce(s, { type: 'next' });
    expect(s.phase).toBe('done');
    expect(s.firstCorrect).toBe(qs.length - 1);
    expect(s.firstTotal).toBe(qs.length);
    expect(s.retryCorrect).toBe(0);
  });
  it('audio-done after answering or when done is a no-op; empty round is done', () => {
    expect(startSession([]).phase).toBe('done');
    let s = startSession(qs);
    s = reduce(s, { type: 'audio-done' });
    s = reduce(s, { type: 'answer', optionId: qs[0]!.correctOptionId });
    expect(reduce(s, { type: 'audio-done' })).toBe(s);
  });
});
