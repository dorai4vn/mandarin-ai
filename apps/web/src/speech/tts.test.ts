import { describe, expect, it, vi } from 'vitest';
import {
  MSG,
  pickVoice,
  RATE_NORMAL,
  RATE_SLOW,
  TtsController,
  type SynthLike,
  type UtteranceLike,
  type VoiceLike,
} from './tts';

const v = (name: string, lang: string, localService = true): VoiceLike => ({
  name,
  lang,
  localService,
});

function makeEnv(voices: VoiceLike[]) {
  const spoken: UtteranceLike[] = [];
  let listener: (() => void) | null = null;
  const cancel = vi.fn<() => void>();
  const synth: SynthLike & { voices: VoiceLike[] } = {
    voices,
    getVoices() {
      return this.voices;
    },
    speak: (u) => void spoken.push(u),
    cancel,
    addEventListener: (_t, fn) => void (listener = fn),
    removeEventListener: () => void (listener = null),
  };
  class U implements UtteranceLike {
    lang = '';
    rate = 1;
    voice: unknown = null;
    onstart = null;
    onend: (() => void) | null = null;
    onerror: ((e: { error?: string }) => void) | null = null;
    constructor(public text: string) {}
  }
  return { env: { synth, Utterance: U }, synth, spoken, fire: () => listener?.() };
}

describe('pickVoice', () => {
  it('prefers local zh-CN, then network zh-CN, then other Mandarin', () => {
    expect(pickVoice([v('A', 'zh-TW'), v('B', 'zh-CN', false), v('C', 'zh_CN')])?.voice.name).toBe(
      'C',
    );
    expect(pickVoice([v('A', 'zh-TW'), v('B', 'zh-CN', false)])?.voice.name).toBe('B');
    const c = pickVoice([v('A', 'zh-TW', false), v('B', 'zh-TW')]);
    expect(c).toMatchObject({ otherLocale: true });
    expect(c?.voice.name).toBe('B');
  });
  it('never picks non-Mandarin or Cantonese voices', () => {
    expect(pickVoice([v('Eng', 'en-US'), v('Vi', 'vi-VN'), v('Ja', 'ja-JP')])).toBeNull();
    expect(
      pickVoice([v('Sin-ji', 'zh-HK'), v('Yue', 'yue-HK'), v('Cantonese', 'zh-CN')]),
    ).toBeNull();
  });
});

describe('TtsController', () => {
  it('speaks exact text with zh-CN voice at normal and slow rates', () => {
    const { env, spoken } = makeEnv([v('Eng', 'en-US'), v('Ting', 'zh-CN')]);
    const t = new TtsController(env);
    expect(t.getState().availability).toBe('local');
    t.speak('a', '你好', RATE_NORMAL);
    t.speak('a', '你好', RATE_SLOW);
    expect(spoken.map((u) => [u.text, u.lang, u.rate])).toEqual([
      ['你好', 'zh-CN', 1],
      ['你好', 'zh-CN', 0.75],
    ]);
    t.dispose();
  });

  it('discovers voices asynchronously via voiceschanged', () => {
    const { env, synth, fire } = makeEnv([]);
    const t = new TtsController(env);
    expect(t.getState().availability).toBe('checking');
    synth.voices = [v('Net', 'zh-CN', false)];
    fire();
    expect(t.getState().availability).toBe('network');
    t.dispose();
  });

  it('reports none after discovery timeout with empty list and never speaks', () => {
    vi.useFakeTimers();
    const { env, spoken } = makeEnv([]);
    const t = new TtsController(env, 100);
    vi.advanceTimersByTime(150);
    expect(t.getState().availability).toBe('none');
    t.speak('a', '你好', 1);
    expect(spoken).toHaveLength(0);
    expect(t.getState().error).toBe(MSG.none);
    expect(t.getState().activeId).toBeNull();
    t.dispose();
    vi.useRealTimers();
  });

  it('with only non-Mandarin voices reports none (no default-voice fallback)', () => {
    const { env, spoken } = makeEnv([v('Eng', 'en-US')]);
    const t = new TtsController(env);
    expect(t.getState().availability).toBe('none');
    t.speak('a', '你好', 1);
    expect(spoken).toHaveLength(0);
  });

  it('unsupported environment reports Vietnamese error', () => {
    const t = new TtsController(null);
    expect(t.getState().availability).toBe('unsupported');
    t.speak('a', '你好', 1);
    expect(t.getState().error).toBe(MSG.unsupported);
  });

  it('switching cancels previous and stale callbacks are ignored; same button toggles stop', () => {
    const { env, synth, spoken } = makeEnv([v('Ting', 'zh-CN')]);
    const t = new TtsController(env);
    t.speak('a', '你', 1);
    t.speak('b', '好', 1);
    expect(synth.cancel).toHaveBeenCalledTimes(2);
    expect(t.getState().activeId).toBe('b');
    spoken[0]!.onerror?.({ error: 'interrupted' }); // stale
    spoken[0]!.onend?.();
    expect(t.getState().activeId).toBe('b');
    expect(t.getState().error).toBeNull();
    t.speak('b', '好', 1); // toggle
    expect(t.getState().activeId).toBeNull();
    expect(spoken).toHaveLength(2);
  });

  it('end clears state; real errors show Vietnamese message; stopIf only for owner', () => {
    const { env, spoken } = makeEnv([v('Ting', 'zh-CN')]);
    const t = new TtsController(env);
    t.speak('a', '你', 1);
    spoken[0]!.onend?.();
    expect(t.getState().activeId).toBeNull();
    t.speak('a', '你', 1);
    t.stopIf('other');
    expect(t.getState().activeId).toBe('a');
    t.stopIf('a');
    expect(t.getState().activeId).toBeNull();
    t.speak('a', '你', 1);
    spoken[2]!.onerror?.({ error: 'synthesis-failed' });
    expect(t.getState().error).toBe(MSG.failed);
    expect(t.getState().activeId).toBeNull();
  });
});

describe('TtsController repeat (plays = 2)', () => {
  const setup = () => {
    const m = makeEnv([v('Ting', 'zh-CN')]);
    const t = new TtsController(m.env, 1500, 800);
    return { ...m, t };
  };

  it.each([RATE_NORMAL, RATE_SLOW])(
    'reads exactly twice at rate %s, 800ms after first end',
    (rate) => {
      vi.useFakeTimers();
      const { t, spoken } = setup();
      t.speak('a', '你好', rate, 2);
      expect(spoken).toHaveLength(1);
      spoken[0]!.onend?.();
      expect(spoken).toHaveLength(1);
      expect(t.getState().activeId).toBe('a'); // pressed during gap
      vi.advanceTimersByTime(799);
      expect(spoken).toHaveLength(1);
      vi.advanceTimersByTime(1);
      expect(spoken).toHaveLength(2);
      expect(spoken[1]).not.toBe(spoken[0]);
      expect(spoken.map((u) => [u.text, u.rate, u.voice])).toEqual([
        ['你好', rate, spoken[0]!.voice],
        ['你好', rate, spoken[0]!.voice],
      ]);
      expect(t.getState().activeId).toBe('a');
      spoken[1]!.onend?.();
      spoken[1]!.onend?.(); // duplicate
      expect(t.getState().activeId).toBeNull();
      vi.advanceTimersByTime(5000);
      expect(spoken).toHaveLength(2); // no third read
      t.dispose();
      vi.useRealTimers();
    },
  );

  it('keeps the original voice if the voice list changes during the gap', () => {
    vi.useFakeTimers();
    const { t, synth, spoken, fire } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onend?.();
    synth.voices = [v('Other', 'zh-CN')];
    fire();
    vi.advanceTimersByTime(800);
    expect(spoken).toHaveLength(2);
    expect(spoken[1]!.voice).toBe(spoken[0]!.voice);
    spoken[1]!.onend?.();
    expect(t.getState().activeId).toBeNull();
    t.dispose();
    vi.useRealTimers();
  });

  it('a new request without a suitable voice cancels the pending repeat', () => {
    vi.useFakeTimers();
    const { t, synth, spoken, fire } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onend?.();
    synth.voices = [];
    fire();
    t.speak('b', '好', 1, 2);
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(1);
    expect(t.getState().activeId).toBeNull();
    expect(t.getState().error).toBe(MSG.none);
    t.dispose();
    vi.useRealTimers();
  });

  it('duplicate onend of first utterance schedules only one repeat', () => {
    vi.useFakeTimers();
    const { t, spoken } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onend?.();
    spoken[0]!.onend?.();
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(2);
    t.dispose();
    vi.useRealTimers();
  });

  it('toggle stops during first read, gap and second read', () => {
    vi.useFakeTimers();
    const { t, spoken } = setup();
    t.speak('a', '你', 1, 2);
    t.speak('a', '你', 1, 2); // stop during first
    expect(t.getState().activeId).toBeNull();
    spoken[0]!.onend?.(); // stale
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(1);

    t.speak('a', '你', 1, 2);
    spoken[1]!.onend?.();
    t.speak('a', '你', 1, 2); // stop during gap
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(2);
    expect(t.getState().activeId).toBeNull();

    t.speak('a', '你', 1, 2);
    spoken[2]!.onend?.();
    vi.advanceTimersByTime(800);
    expect(spoken).toHaveLength(4);
    t.speak('a', '你', 1, 2); // stop during second
    expect(t.getState().activeId).toBeNull();
    spoken[3]!.onend?.(); // stale
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(4);
    t.dispose();
    vi.useRealTimers();
  });

  it('switching speed/item or stopIf during the gap cancels pending repeat', () => {
    vi.useFakeTimers();
    const { t, spoken } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onend?.();
    t.speak('a', '你', RATE_SLOW, 2); // switch speed in gap
    vi.advanceTimersByTime(800);
    expect(spoken.map((u) => u.rate)).toEqual([1, RATE_SLOW]);
    spoken[1]!.onend?.();
    t.stopIf('a'); // unmount in gap
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(2);
    t.speak('b', '好', 1, 2);
    spoken[2]!.onend?.();
    t.speak('c', '吗', 1, 2); // other item
    vi.advanceTimersByTime(800);
    expect(spoken.map((u) => u.text)).toEqual(['你', '你', '好', '吗']);
    t.dispose();
    vi.useRealTimers();
  });

  it('no repeat after error or cancel; default plays is a single read', () => {
    vi.useFakeTimers();
    const { t, spoken } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onerror?.({ error: 'synthesis-failed' });
    expect(t.getState().error).toBe(MSG.failed);
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(1);
    t.speak('a', '你', 1, 2);
    spoken[1]!.onerror?.({ error: 'canceled' });
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(2);
    t.speak('a', '你', 1);
    spoken[2]!.onend?.();
    vi.advanceTimersByTime(5000);
    expect(spoken).toHaveLength(3);
    t.dispose();
    vi.useRealTimers();
  });

  it('error on the second read surfaces and ends playback', () => {
    vi.useFakeTimers();
    const { t, spoken } = setup();
    t.speak('a', '你', 1, 2);
    spoken[0]!.onend?.();
    vi.advanceTimersByTime(800);
    spoken[1]!.onerror?.({ error: 'not-allowed' });
    expect(t.getState().error).toBe(MSG.blocked);
    expect(t.getState().activeId).toBeNull();
    t.dispose();
    vi.useRealTimers();
  });
});

describe('onDone completion callback', () => {
  it('fires only after the last utterance ends successfully, not on cancel', () => {
    vi.useFakeTimers();
    const spoken: UtteranceLike[] = [];
    const synth: SynthLike = {
      getVoices: () => [v('Ting-Ting', 'zh-CN')],
      speak: (u) => void spoken.push(u),
      cancel: () => {},
    };
    class U {
      onstart = null;
      onend: (() => void) | null = null;
      onerror = null;
      voice: unknown = null;
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    }
    const c = new TtsController({ synth, Utterance: U as never }, 1500, 800);
    const done = vi.fn();
    c.speak('a', '你', 1, 2, done);
    spoken[0]!.onend?.();
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(800);
    spoken[1]!.onend?.();
    expect(done).toHaveBeenCalledTimes(1);
    c.speak('b', '你', 1, 1, done);
    c.stop();
    spoken[2]!.onend?.();
    expect(done).toHaveBeenCalledTimes(1);
    c.dispose();
    vi.useRealTimers();
  });
});
