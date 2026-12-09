'use client';
import { useEffect, useMemo, useReducer, useState } from 'react';
import { HanziText, Pinyin } from '@/components/Hanzi';
import { Button, EmptyState } from '@/components/ui';
import { SpeakButton, SpeechNotice, useTtsState } from '@/speech/SpeakButton';
import { getTts } from '@/speech/tts';
import { HSK1_LESSONS, type HskLesson } from './level1';
import {
  buildListeningRound,
  LISTEN_MODES,
  type ListenMode,
  type ListenQuestion,
} from './listening';
import { gradeListening, reduce, startSession } from './listeningSession';

const POOL = HSK1_LESSONS.flatMap((l) => l.words);
const MODE_LABEL: Record<ListenMode | 'mix', string> = {
  mix: 'Trộn 3 kiểu',
  hanzi: 'Nghe → chữ Hán',
  meaning: 'Nghe → nghĩa',
  pinyin: 'Nghe → pinyin',
};
const PROMPT: Record<ListenMode, string> = {
  hanzi: 'Bạn nghe thấy chữ Hán nào?',
  meaning: 'Từ vừa nghe có nghĩa là gì?',
  pinyin: 'Bạn nghe thấy pinyin nào?',
};

function OptLabel({ mode, text }: { mode: ListenMode; text: string }) {
  if (mode === 'hanzi') return <HanziText className="text-3xl leading-tight">{text}</HanziText>;
  if (mode === 'pinyin') return <Pinyin className="text-lg">{text}</Pinyin>;
  return <span className="text-base">{text}</span>;
}

/** Lesson-local listening practice (R3.2.1). Results are session-only: nothing is saved. */
export function ListeningPractice({ lesson }: { lesson: HskLesson }) {
  const [mode, setMode] = useState<ListenMode | 'mix'>('mix');
  const [round, setRound] = useState<ListenQuestion[] | null>(null);
  const [roundId, setRoundId] = useState(0);
  const tts = useTtsState();
  const preview = useMemo(() => buildListeningRound(lesson, POOL, { seed: 'preview' }), [lesson]);
  const unsupported = tts.availability === 'unsupported';

  const start = () => {
    getTts().stop();
    const seed = `${Date.now()}-${Math.random()}`;
    const modes = mode === 'mix' ? LISTEN_MODES : [mode];
    setRound(buildListeningRound(lesson, POOL, { seed, modes }).questions);
    setRoundId((n) => n + 1);
  };
  const close = () => {
    getTts().stop();
    setRound(null);
  };

  return (
    <div
      data-testid="listen"
      className="rounded-panel border border-line bg-surface-raised p-4 md:p-5"
    >
      {round === null ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-fg-muted">
            Nghe từ trong bài (đọc 2 lần), rồi chọn đáp án. Kết quả chỉ trong phiên này, chưa được
            lưu. Đây là bài luyện nghe của ứng dụng, không phải đề thi chính thức.
          </p>
          <SpeechNotice testId="listen-notice" />
          <div role="group" aria-label="Kiểu bài nghe" className="flex flex-wrap gap-2">
            {(Object.keys(MODE_LABEL) as (ListenMode | 'mix')[]).map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`listen-mode-${m}`}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className="min-h-10 rounded-control border border-line bg-surface-raised px-3 text-sm font-medium text-fg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] aria-pressed:border-[var(--study-blue-icon)] aria-pressed:text-[var(--study-blue-icon)]"
              >
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
          {unsupported ? (
            <EmptyState
              title="Chưa dùng được bài nghe"
              description="Trình duyệt này không hỗ trợ đọc to (Web Speech)."
            />
          ) : preview.questions.length === 0 ? (
            <EmptyState
              title="Chưa đủ từ để tạo bài nghe"
              description="Bài này chưa có đủ từ không gây nhầm lẫn về cách đọc để tạo câu hỏi."
            />
          ) : (
            <div>
              <Button data-testid="listen-start" onClick={start}>
                Bắt đầu luyện nghe
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Round key={roundId} questions={round} onClose={close} onRestart={start} />
      )}
    </div>
  );
}

function Round({
  questions,
  onClose,
  onRestart,
}: {
  questions: ListenQuestion[];
  onClose: () => void;
  onRestart: () => void;
}) {
  const [s, dispatch] = useReducer(reduce, questions, startSession);
  useEffect(() => () => getTts().stop(), []);

  if (s.phase === 'done') {
    const missed = s.missed.map((i) => s.questions[i]!);
    return (
      <div data-testid="listen-result" className="flex flex-col gap-3">
        <h4 className="text-lg font-bold">Hoàn thành</h4>
        <p data-testid="listen-score" className="text-sm">
          Lần đầu đúng {s.firstCorrect}/{s.firstTotal}
          {s.missed.length > 0 && (
            <>
              {' '}
              · làm lại đúng {s.retryCorrect}/{s.missed.length}
            </>
          )}
        </p>
        <p className="text-xs text-fg-muted">Kết quả chỉ trong phiên này, chưa được lưu.</p>
        {missed.length > 0 && (
          <ul data-testid="listen-missed" className="grid gap-2 sm:grid-cols-2">
            {missed.map((q) => (
              <li key={q.key} className="rounded-control border border-line px-3 py-2">
                <HanziText className="block text-2xl">{q.word.zh}</HanziText>
                <Pinyin className="block text-sm text-fg-muted">{q.word.pinyin}</Pinyin>
                <span className="block text-sm">{q.word.vi}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button data-testid="listen-restart" onClick={onRestart}>
            Luyện vòng mới
          </Button>
          <Button variant="secondary" data-testid="listen-close" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    );
  }

  const q = s.questions[s.queue[s.pos]!]!;
  const answered = s.picked !== null;
  const lastInQueue = s.pos + 1 >= s.queue.length;
  const stopThen = (fn: () => void) => () => {
    getTts().stop();
    fn();
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs text-fg-muted">
        <span data-testid="listen-progress">
          {s.phase === 'retry' ? 'Làm lại ' : 'Câu '}
          {s.pos + 1}/{s.queue.length}
        </span>
        <button
          type="button"
          data-testid="listen-close"
          className="min-h-10 rounded-control px-3 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
          onClick={stopThen(onClose)}
        >
          Thoát
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Tiến độ luyện nghe"
        aria-valuemin={0}
        aria-valuemax={s.queue.length}
        aria-valuenow={s.pos + 1}
        className="h-2 overflow-hidden rounded-full bg-surface-sunken"
      >
        <div
          className="h-full rounded-full bg-accent-base"
          style={{ width: `${((s.pos + 1) / s.queue.length) * 100}%` }}
        />
      </div>
      <SpeechNotice testId="listen-notice" />
      <div
        data-testid="listen-panel"
        className="flex flex-col items-center gap-2 rounded-card bg-[linear-gradient(135deg,#0a1f37_0%,#0d3446_55%,#0f5a52_100%)] p-4 text-center text-white"
      >
        <p className="font-medium" data-testid="listen-prompt">
          {PROMPT[q.mode]}
        </p>
        <SpeakButton
          key={`${s.phase}-${q.key}`}
          text={q.word.zh}
          labelNormal="Nghe từ"
          labelSlow="Nghe từ chậm"
          onCompleted={() => dispatch({ type: 'audio-done' })}
        />
        <p data-testid="listen-audio-state" className="text-xs text-[#c5d6ea]" role="status">
          {s.audioReady
            ? 'Đã nghe xong. Chọn đáp án.'
            : 'Bấm “Nghe” và nghe hết 2 lần để chọn đáp án.'}
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2" aria-label="Đáp án">
        {q.options.map((o) => {
          const isPicked = s.picked === o.id;
          const tone = !answered
            ? ''
            : gradeListening(q, o.id)
              ? 'border-success-base bg-success-subtle text-fg'
              : isPicked
                ? 'border-error-base bg-error-subtle text-fg'
                : 'opacity-70';
          return (
            <li key={o.id}>
              <button
                type="button"
                data-testid="listen-option"
                disabled={!s.audioReady || answered}
                aria-pressed={isPicked}
                onClick={() => {
                  getTts().stop();
                  dispatch({ type: 'answer', optionId: o.id });
                }}
                className={`flex min-h-14 w-full items-center justify-center rounded-control border border-line bg-surface-raised px-3 py-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] disabled:cursor-not-allowed ${tone}`}
              >
                <OptLabel mode={q.mode} text={o.label} />
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div
          data-testid="listen-feedback"
          role="status"
          className="rounded-control bg-surface-sunken p-3"
        >
          <p className="text-sm font-semibold">
            {gradeListening(q, s.picked!) ? 'Chính xác' : 'Chưa đúng'}
          </p>
          <HanziText className="block text-3xl">{q.word.zh}</HanziText>
          <Pinyin className="block text-sm text-fg-muted">{q.word.pinyin}</Pinyin>
          <span className="block text-sm">{q.word.vi}</span>
          <div className="mt-3">
            <Button data-testid="listen-next" onClick={stopThen(() => dispatch({ type: 'next' }))}>
              {lastInQueue && !(s.phase === 'first' && s.missed.length > 0)
                ? 'Xem kết quả'
                : 'Tiếp'}
            </Button>
          </div>
        </div>
      )}
      {/* restart is only offered on the result screen; leaving mid-round uses “Thoát” */}
    </div>
  );
}
