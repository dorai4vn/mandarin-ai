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
