'use client';
import { useEffect, useId, useSyncExternalStore } from 'react';
import {
  getTts,
  LISTEN_PLAYS,
  NETWORK_NOTE,
  OTHER_LOCALE_NOTE,
  RATE_NORMAL,
  RATE_SLOW,
  type TtsState,
} from './tts';

const SERVER_STATE: TtsState = {
  availability: 'checking',
  otherLocale: false,
  activeId: null,
  activeRate: null,
  error: null,
};

export function useTtsState(): TtsState {
  return useSyncExternalStore(
    (fn) => getTts().subscribe(fn),
    () => getTts().getState(),
    () => SERVER_STATE,
  );
}

const noopSubscribe = () => () => {};
/** false during SSR/hydration, true afterwards (the speech API only exists in the browser). */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

const btn =
  'inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-control border border-line bg-surface-raised px-3 py-1 text-center text-xs font-medium leading-tight text-fg-muted hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] disabled:opacity-50 aria-pressed:border-[var(--study-blue-icon)] aria-pressed:text-[var(--study-blue-icon)]';

function Speaker() {
  return (
    <svg
      width="18"
      height="18"
      className="shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
    </svg>
  );
}

/** Explicit-gesture listen controls (normal + slow) for one exact Chinese string. */
export function SpeakButton({
  text,
  className = '',
  labelNormal,
  labelSlow,
  onCompleted,
}: {
  text: string;
  className?: string;
  /** Optional non-revealing accessible labels (listening drills must not expose the answer). */
  labelNormal?: string;
  labelSlow?: string;
  /** Called only after every utterance of a click finished successfully. */
  onCompleted?: () => void;
}) {
  const id = useId();
  const s = useTtsState();
  const mounted = useHydrated();
  useEffect(() => () => getTts().stopIf(id), [id]);
  if (!mounted || s.availability === 'unsupported') return null;
  const unavailable = s.availability === 'none';
  const tts = getTts();
  const playing = (rate: number) => s.activeId === id && s.activeRate === rate;
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-2 ${className}`}
      data-testid="tts-controls"
    >
      <button
        type="button"
        data-testid="tts-play"
        className={btn}
        aria-pressed={playing(RATE_NORMAL)}
        aria-label={
          playing(RATE_NORMAL)
            ? `Dừng đọc${labelNormal ? '' : `: ${text}`}`
            : (labelNormal ?? `Nghe: ${text}`)
        }
        disabled={unavailable}
        onClick={() => tts.speak(id, text, RATE_NORMAL, LISTEN_PLAYS, onCompleted)}
      >
        <Speaker />
        <span>Nghe</span>
      </button>
      <button
        type="button"
        data-testid="tts-slow"
        className={btn}
        aria-pressed={playing(RATE_SLOW)}
        aria-label={
          playing(RATE_SLOW)
            ? `Dừng đọc chậm${labelSlow ? '' : `: ${text}`}`
            : (labelSlow ?? `Nghe chậm: ${text}`)
        }
        disabled={unavailable}
        onClick={() => tts.speak(id, text, RATE_SLOW, LISTEN_PLAYS, onCompleted)}
      >
        <Speaker />
        <span>Nghe chậm</span>
      </button>
    </span>
  );
}

/** One status line per lesson: voice disclosure and Vietnamese error/unavailable states. */
export function SpeechNotice({ testId = 'tts-notice' }: { testId?: string } = {}) {
  const s = useTtsState();
  const mounted = useHydrated();
  if (!mounted) return null;
  let msg: string | null = null;
  if (s.error) msg = s.error;
  else if (s.availability === 'unsupported')
    msg = 'Trình duyệt này không hỗ trợ đọc to (Web Speech).';
  else if (s.availability === 'none')
    msg =
      'Thiết bị chưa có giọng đọc tiếng Trung phổ thông. Hãy cài giọng “Chinese (Mandarin)” trong cài đặt hệ thống.';
  else if (s.availability === 'network') msg = NETWORK_NOTE;
  else if (s.otherLocale) msg = OTHER_LOCALE_NOTE;
  if (!msg) return null;
  return (
    <p role="status" data-testid={testId} className="mb-2 text-xs text-fg-muted">
      {msg}
    </p>
  );
}
