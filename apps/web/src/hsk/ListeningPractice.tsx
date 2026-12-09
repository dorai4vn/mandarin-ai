'use client';
import type { QuizAttemptPayload } from '@mandarin/contracts';
import type { ReviewCard } from '@mandarin/domain';
import type { LocalStore } from '@/offline/store';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useOffline } from '@/components/OfflineProvider';
import { useLearning } from '@/learning/LearningProvider';
import { HanziText, Pinyin } from '@/components/Hanzi';
import { Button, EmptyState } from '@/components/ui';
import { SpeakButton, SpeechNotice, useTtsState } from '@/speech/SpeakButton';
import { getTts } from '@/speech/tts';
import { HSK1_LESSONS, type HskLesson } from './level1';
import {
  buildListeningRound,
  LISTEN_MODES,
  MAX_ROUND,
  type ListenMode,
  type ListenQuestion,
} from './listening';
import { gradeListening, reduce, startSession } from './listeningSession';
import {
  AttemptBacklog,
  dueListeningWords,
  listeningAttempt,
  localDay,
  practiceItemId,
  prioritizeDueListening,
  type SaveStatus,
  saveStatus,
  vocabIdByHan,
} from './practice-progress';

const NO_CARDS: ReviewCard[] = [];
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

function SaveNotice({
  status,
  unsaved,
  cloudPending,
  onRetry,
}: {
  status: SaveStatus;
  unsaved: number;
  cloudPending: number;
  onRetry: () => void;
}) {
  if (status === 'saving')
    return (
      <p role="status" data-testid="listen-saving" className="text-xs text-fg-muted">
        Đang lưu {unsaved} câu trả lời trên thiết bị…
      </p>
    );
  if (status === 'failed')
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-danger">
        <span data-testid="listen-unsaved">
          {unsaved} câu trả lời chưa được lưu trên thiết bị. Đừng đóng trang cho tới khi lưu xong.
        </span>
        <Button size="sm" variant="secondary" data-testid="listen-retry-save" onClick={onRetry}>
          Thử lưu lại
        </Button>
      </div>
    );
  return (
    <p className="text-xs text-fg-muted" data-testid="listen-saved-note">
      Kết quả nghe đã lưu trên thiết bị này.{' '}
      {cloudPending > 0
        ? `Còn ${cloudPending} thao tác đang chờ đồng bộ với tài khoản.`
        : 'Đồng bộ tài khoản chạy riêng khi có mạng.'}{' '}
      Từ chưa được lưu vào từ của tôi không tự thêm vào từ điển.
    </p>
  );
}

function OptLabel({ mode, text }: { mode: ListenMode; text: string }) {
  if (mode === 'hanzi') return <HanziText className="text-3xl leading-tight">{text}</HanziText>;
  if (mode === 'pinyin') return <Pinyin className="text-lg">{text}</Pinyin>;
  return <span className="text-base">{text}</span>;
}

const newSession = (lessonId: string) =>
  `lst-${lessonId}-${
    typeof crypto?.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  }`.slice(0, 80);

/**
 * Lesson-local listening practice. R3.2.2: each graded answer is saved as a `listening` attempt
 * (idempotent by attempt id) through the existing local store → outbox → account sync pipeline and
 * folds into the word's own listening card. Meaning cards/progress are never touched. Words the
 * learner has not saved are recorded under their curriculum id (same R2-D policy as meaning
 * practice) and are not added to the dictionary.
 */
export function ListeningPractice({ lesson }: { lesson: HskLesson }) {
  const { store, lastSync, pending: cloudPending } = useOffline();
  const { vocabulary } = useLearning();
  const ids = useMemo(() => vocabIdByHan(vocabulary), [vocabulary]);
  const [backlog] = useState(() => new AttemptBacklog());
  useEffect(() => backlog.setStore(store), [backlog, store]);
  const [unsaved, setUnsaved] = useState(0);
  const [writes, setWrites] = useState(0);
  // Cards are tagged with the store they were read from, so a stale/other-account read is never shown.
  const [loaded, setLoaded] = useState<{ store: LocalStore; cards: ReviewCard[] } | null>(null);
  const cards = loaded && loaded.store === store ? loaded.cards : NO_CARDS;
  const latest = useRef(0);
  const reloadCards = useCallback(() => {
    if (!store) return;
    const mine = ++latest.current;
    void store
      .listCards()
      .then((l) => {
        if (mine === latest.current) setLoaded({ store, cards: l });
      })
      .catch(() => undefined);
  }, [store]);
  useEffect(() => {
    reloadCards();
    return () => {
      latest.current += 1; // invalidate reads still in flight for the previous store
    };
  }, [reloadCards]);
  // Operations pulled from the account's other devices land in the same local store: re-read.
  const syncedAt = lastSync?.at;
  useEffect(() => {
    if (syncedAt) reloadCards();
  }, [syncedAt, reloadCards]);
  const drain = useCallback(() => {
    setUnsaved(backlog.unsaved.length);
    setWrites((n) => n + 1);
    void backlog.drain().then((left) => {
      setWrites((n) => n - 1);
      setUnsaved(left.length);
      reloadCards();
    });
  }, [backlog, reloadCards]);
  const record = useCallback(
    (a: QuizAttemptPayload) => {
      backlog.push([a]);
      drain();
    },
    [backlog, drain],
  );
  // answers given before the local store opened are written once it is available
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- flushes to an external store
    if (store && backlog.unsaved.length > 0) drain();
  }, [store, backlog, drain]);
  // Never leave silently while answers are unsaved: warn on page close, best-effort flush on unmount.
  useEffect(() => {
    if (unsaved === 0) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);
  useEffect(
    () => () => {
      if (backlog.unsaved.length > 0) void backlog.drain();
    },
    [backlog],
  );
  const status = saveStatus(unsaved, writes);
  const today = localDay();
  const [mode, setMode] = useState<ListenMode | 'mix'>('mix');
  const dueCount = dueListeningWords(lesson.words, ids, cards, today).length;
  // Due words that can honestly become a question (unambiguous with a valid distractor).
  const dueQueue = useMemo(
    () => prioritizeDueListening(lesson.words, ids, cards, today),
    [lesson, ids, cards, today],
  );
  const duePreview = useMemo(
    () =>
      buildListeningRound(lesson, POOL, {
        seed: 'due-preview',
        modes: mode === 'mix' ? LISTEN_MODES : [mode],
        targets: dueQueue,
        max: dueQueue.length,
      }),
    [lesson, dueQueue, mode],
  );
  const dueAvailable = duePreview.questions.length;
  const [sessionId, setSessionId] = useState(() => newSession(lesson.id));

  const [round, setRound] = useState<ListenQuestion[] | null>(null);
  const [roundId, setRoundId] = useState(0);
  const tts = useTtsState();
  const preview = useMemo(() => buildListeningRound(lesson, POOL, { seed: 'preview' }), [lesson]);
  const unsupported = tts.availability === 'unsupported';

  const start = (dueOnly = false) => {
    getTts().stop();
    const seed = `${Date.now()}-${Math.random()}`;
    const modes = mode === 'mix' ? LISTEN_MODES : [mode];
    // Due mode snapshots the queue now; later sync/reloads never change the active questions.
    const questions = buildListeningRound(lesson, POOL, {
      seed,
      modes,
      ...(dueOnly ? { targets: dueQueue } : {}),
    }).questions;
    if (dueOnly && questions.length === 0) return;
    setRound(questions);
    setSessionId(newSession(lesson.id));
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
            Nghe từ trong bài (đọc 2 lần), rồi chọn đáp án. Kết quả nghe được lưu theo tài khoản và
            có lịch ôn nghe riêng, tách khỏi tiến độ nghĩa; từ chưa được lưu vào từ của tôi vẫn được
            tính nhưng không tự thêm vào từ điển. Đây là bài luyện nghe của ứng dụng, không phải đề
            thi chính thức.
          </p>
          {dueCount > 0 && (
            <p data-testid="listen-due" className="text-sm font-medium">
              {dueCount} từ trong bài đến hạn ôn nghe
              {dueAvailable < dueCount ? ` (${dueAvailable} từ có thể ra đề nghe).` : '.'}
            </p>
          )}
          {status !== 'saved' && (
            <SaveNotice
              status={status}
              unsaved={unsaved}
              cloudPending={cloudPending}
              onRetry={drain}
            />
          )}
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
            <div className="flex flex-wrap gap-2">
              {dueAvailable > 0 && (
                <Button data-testid="listen-start-due" onClick={() => start(true)}>
                  Ôn nghe đến hạn ({Math.min(dueAvailable, MAX_ROUND)})
                </Button>
              )}
              <Button
                data-testid="listen-start"
                variant={dueAvailable > 0 ? 'secondary' : 'primary'}
                onClick={() => start(false)}
              >
                Bắt đầu luyện nghe
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Round
          key={roundId}
          questions={round}
          sessionId={sessionId}
          ids={ids}
          unsaved={unsaved}
          status={status}
          cloudPending={cloudPending}
          onRecord={record}
          onRetrySave={drain}
          onClose={close}
          onRestart={() => start(false)}
        />
      )}
    </div>
  );
}

function Round({
  questions,
  sessionId,
  ids,
  unsaved,
  status,
  cloudPending,
  onRecord,
  onRetrySave,
  onClose,
  onRestart,
}: {
  questions: ListenQuestion[];
  sessionId: string;
  ids: ReadonlyMap<string, string>;
  unsaved: number;
  status: SaveStatus;
  cloudPending: number;
  onRecord: (a: QuizAttemptPayload) => void;
  onRetrySave: () => void;
  onClose: () => void;
  onRestart: () => void;
}) {
  const [s, dispatch] = useReducer(reduce, questions, startSession);
  useEffect(() => () => getTts().stop(), []);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [s.phase, s.pos]);
  // Deterministic per (phase, position): a replayed/double answer maps to the same attempt id.
  // Synchronous guard: a second click before React re-renders must not repeat any side effect.
  const answeredKey = useRef<string | null>(null);
  const answer = (optionId: string, now: number) => {
    const q = s.questions[s.queue[s.pos]!]!;
    const key = `${s.phase}-${s.pos}`;
    if (s.picked !== null || !s.audioReady || answeredKey.current === key) return;
    answeredKey.current = key;
    onRecord(
      listeningAttempt({
        sessionId,
        index: (s.phase === 'retry' ? s.questions.length : 0) + s.pos,
        vocabularyItemId: practiceItemId(q.word.zh, ids),
        correct: gradeListening(q, optionId),
        studyDate: localDay(),
        responseMs: now - shownAt.current,
      }),
    );
    dispatch({ type: 'answer', optionId });
  };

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
        <SaveNotice
          status={status}
          unsaved={unsaved}
          cloudPending={cloudPending}
          onRetry={onRetrySave}
        />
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
      {status !== 'saved' && (
        <SaveNotice
          status={status}
          unsaved={unsaved}
          cloudPending={cloudPending}
          onRetry={onRetrySave}
        />
      )}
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
                  answer(o.id, performance.now());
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
