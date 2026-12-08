/**
 * R3.1 — native Mandarin text-to-speech (Web Speech API). Client-only, no provider, no audio files.
 * The controller is framework-free and takes its environment by injection so it is unit-testable.
 * It NEVER falls back to a non-Mandarin voice: if no suitable voice exists it reports `none`.
 */

export type VoiceLike = { name: string; lang: string; localService: boolean };
export type UtteranceLike = {
  text: string;
  lang: string;
  rate: number;
  voice: unknown;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};
export type SynthLike = {
  getVoices(): VoiceLike[];
  speak(u: UtteranceLike): void;
  cancel(): void;
  addEventListener?(type: 'voiceschanged', fn: () => void): void;
  removeEventListener?(type: 'voiceschanged', fn: () => void): void;
};
export type TtsEnv = { synth: SynthLike; Utterance: new (text: string) => UtteranceLike };

export const RATE_NORMAL = 1;
export const RATE_SLOW = 0.75;
/** Pause between the end of one utterance and the start of its repeat. */
export const REPEAT_GAP_MS = 800;
/** Total reads per click of a SpeakButton control. */
export const LISTEN_PLAYS = 2;

export type Availability =
  | 'checking' // voices not reported yet (asynchronous discovery)
  | 'local' // on-device Mandarin voice
  | 'network' // Mandarin voice that sends text to a remote service (disclosed in UI)
  | 'none' // speech API present but no Mandarin voice
  | 'unsupported'; // no speechSynthesis at all

export type TtsState = {
  availability: Availability;
  /** The chosen voice is Mandarin but not zh-CN (e.g. zh-TW). */
  otherLocale: boolean;
  /** id of the control that currently owns playback, or null. */
  activeId: string | null;
  activeRate: number | null;
  /** Vietnamese message for the last failure, or null. */
  error: string | null;
};

const CANTONESE = /yue|zh-?hk|zh-?mo|cantonese|粤|粵|廣東|广东|sinji|sin-ji|tingting-hk/i;

function norm(lang: string): string {
  return lang.replace(/_/g, '-').toLowerCase();
}

/** 0 = zh-CN/zh-Hans/cmn-CN, 1 = other Mandarin (zh-TW, zh, cmn-TW…), null = not Mandarin. */
export function mandarinTier(v: VoiceLike): 0 | 1 | null {
  const l = norm(v.lang);
  if (CANTONESE.test(l) || CANTONESE.test(v.name)) return null;
  if (
    l === 'zh-cn' ||
    l === 'zh-hans' ||
    l === 'zh-hans-cn' ||
    l === 'cmn-cn' ||
    l === 'cmn-hans-cn'
  ) {
    return 0;
  }
  if (l === 'zh' || l.startsWith('zh-') || l.startsWith('cmn')) return 1;
  return null;
}

export type VoiceChoice = { voice: VoiceLike; otherLocale: boolean; local: boolean } | null;

/** zh-CN local > zh-CN network > other-Mandarin local > other-Mandarin network. */
export function pickVoice(voices: readonly VoiceLike[]): VoiceChoice {
  let best: { v: VoiceLike; score: number } | null = null;
  for (const v of voices) {
    const tier = mandarinTier(v);
    if (tier === null) continue;
    const score = tier * 2 + (v.localService ? 0 : 1);
    if (!best || score < best.score) best = { v, score };
  }
  if (!best) return null;
  return { voice: best.v, otherLocale: mandarinTier(best.v) === 1, local: best.v.localService };
}

export const MSG = {
  unsupported: 'Trình duyệt này không hỗ trợ đọc to (Web Speech).',
  none: 'Thiết bị chưa có giọng đọc tiếng Trung phổ thông. Hãy cài giọng “Chinese (Mandarin)” trong cài đặt hệ thống.',
  failed: 'Không phát được âm thanh. Hãy thử lại.',
  blocked: 'Trình duyệt chặn phát âm thanh. Hãy bấm lại nút nghe.',
} as const;

export const NETWORK_NOTE =
  'Giọng đọc của trình duyệt có thể gửi chữ Hán qua mạng để tạo âm thanh.';
export const OTHER_LOCALE_NOTE = 'Giọng đọc không phải zh-CN (phổ thông Trung Quốc đại lục).';

export class TtsController {
  private state: TtsState;
  private listeners = new Set<() => void>();
  private token = 0;
  private choice: VoiceChoice = null;
  private gapTimer: ReturnType<typeof setTimeout> | null = null;
  private discoveryTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly onVoices = () => this.refresh(true);

  constructor(
    private readonly env: TtsEnv | null,
    private readonly discoveryMs = 1500,
    private readonly repeatGapMs = REPEAT_GAP_MS,
  ) {
    this.state = {
      availability: env ? 'checking' : 'unsupported',
      otherLocale: false,
      activeId: null,
      activeRate: null,
      error: null,
    };
    if (env) {
      env.synth.addEventListener?.('voiceschanged', this.onVoices);
      this.refresh(false);
      if (this.state.availability === 'checking') {
        this.discoveryTimer = setTimeout(() => this.refresh(true), discoveryMs);
      }
    }
  }

  getState = (): TtsState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  private set(patch: Partial<TtsState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  /** Re-read the voice list. `final` = give up waiting when still empty. */
  private refresh(final: boolean) {
    if (!this.env) return;
    const voices = this.env.synth.getVoices();
    this.choice = pickVoice(voices);
    if (this.choice) {
      this.set({
        availability: this.choice.local ? 'local' : 'network',
        otherLocale: this.choice.otherLocale,
      });
    } else if (voices.length > 0 || final) {
      this.set({ availability: 'none', otherLocale: false });
    }
  }

  /**
   * Toggle: pressing the control that is already playing at the same rate stops it.
   * `plays` = total number of separate utterances of the exact same text (default 1). Each extra
   * utterance starts only after the previous one ended successfully plus `repeatGapMs`.
   */
  speak(id: string, text: string, rate: number, plays = 1, onDone?: () => void): void {
    const env = this.env;
    if (!env) return this.set({ error: MSG.unsupported });
    if (this.state.activeId === id && this.state.activeRate === rate) return this.stop();
    this.refresh(true);
    const choice = this.choice;
    if (!choice) {
      this.stop();
      return this.set({ error: MSG.none });
    }
    const my = ++this.token;
    this.clearGap();
    env.synth.cancel();
    this.set({ activeId: id, activeRate: rate, error: null });
    this.playOnce(env, choice, my, text, rate, Math.max(1, Math.floor(plays)), onDone);
  }

  private clearGap() {
    if (this.gapTimer) clearTimeout(this.gapTimer);
    this.gapTimer = null;
  }

  private playOnce(
    env: TtsEnv,
    choice: NonNullable<VoiceChoice>,
    my: number,
    text: string,
    rate: number,
    remaining: number,
    onDone?: () => void,
  ) {
    if (my !== this.token) return;
    const u = new env.Utterance(text);
    u.voice = choice.voice;
    u.lang = choice.voice.lang || 'zh-CN';
    u.rate = rate;
    let settled = false; // guards duplicate end/error callbacks of this utterance
    u.onend = () => {
      if (settled || my !== this.token) return;
      settled = true;
      if (remaining > 1) {
        // Keep active/pressed state through the gap; stop()/speak() clear this timer.
        this.gapTimer = setTimeout(() => {
          this.gapTimer = null;
          this.playOnce(env, choice, my, text, rate, remaining - 1, onDone);
        }, this.repeatGapMs);
        return;
      }
      this.set({ activeId: null, activeRate: null });
      onDone?.(); // all plays finished successfully (never on error/cancel)
    };
    u.onerror = (e) => {
      if (settled || my !== this.token) return; // stale callback of a cancelled utterance
      settled = true;
      const code = e?.error;
      if (code === 'canceled' || code === 'interrupted') {
        this.set({ activeId: null, activeRate: null });
        return;
      }
      this.set({
        activeId: null,
        activeRate: null,
        error: code === 'not-allowed' ? MSG.blocked : MSG.failed,
      });
    };
    try {
      env.synth.speak(u);
    } catch {
      if (my === this.token && !settled) {
        settled = true;
        this.set({ activeId: null, activeRate: null, error: MSG.failed });
      }
    }
  }

  stop(): void {
    this.token++; // invalidate callbacks of the utterance being cancelled
    this.clearGap();
    this.env?.synth.cancel();
    if (this.state.activeId !== null) this.set({ activeId: null, activeRate: null });
  }

  /** Stop only if `id` owns playback (component unmount). */
  stopIf(id: string): void {
    if (this.state.activeId === id) this.stop();
  }

  dispose(): void {
    this.stop();
    if (this.discoveryTimer) clearTimeout(this.discoveryTimer);
    this.env?.synth.removeEventListener?.('voiceschanged', this.onVoices);
  }
}

let shared: TtsController | null = null;

/** Lazily-created singleton so that every control shares one utterance queue. Client only. */
export function getTts(): TtsController {
  if (!shared) {
    const w = typeof window === 'undefined' ? null : window;
    const env: TtsEnv | null =
      w && 'speechSynthesis' in w && 'SpeechSynthesisUtterance' in w
        ? {
            synth: w.speechSynthesis as unknown as SynthLike,
            Utterance: w.SpeechSynthesisUtterance as unknown as TtsEnv['Utterance'],
          }
        : null;
    shared = new TtsController(env);
    w?.addEventListener('pagehide', () => shared?.stop());
  }
  return shared;
}
