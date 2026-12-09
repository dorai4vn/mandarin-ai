'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { QuizAttemptPayload } from '@mandarin/contracts';
import type { ReviewCard } from '@mandarin/domain';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useOffline } from '@/components/OfflineProvider';
import { HanziText, Pinyin } from '@/components/Hanzi';
import {
  ArrowRightIcon,
  CurriculumIcon,
  DictionaryIcon,
  PracticeIcon,
  UndoIcon,
} from '@/components/icons';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ProgressBar,
  useToast,
} from '@/components/ui';
import { useLearning } from '@/learning/LearningProvider';
import { SpeakButton, SpeechNotice } from '@/speech/SpeakButton';
import { getTts } from '@/speech/tts';
import {
  buildChoices,
  HSK1_LESSONS,
  level1Coverage,
  SYLLABUS_CHARS,
  type HskDrill,
  type HskGuide,
  type HskLesson,
  type HskSentence,
  type HskWord,
} from './level1';
import { curriculumAlignment } from './curriculum';
import { ListeningPractice } from './ListeningPractice';
import { buildRoadmap } from './roadmap';
import {
  curriculumItemId,
  dueHskWords,
  lessonAttempt,
  lessonProgress,
  localDay,
  nextQueue,
  practiceItemId,
  AttemptBacklog,
  resumeLesson,
  vocabIdByHan,
} from './practice-progress';

/** Review cards of this account (existing M3 schedule); `reload` after practice writes. */
function useCards() {
  const { store } = useOffline();
  const [cards, setCards] = useState<ReviewCard[]>([]);
  // Every practice write triggers a reload; reads can resolve out of order, so only the newest
  // request may update state (a stale, earlier read must never overwrite the latest progress).
  const latest = useRef(0);
  const reload = useCallback(() => {
    if (!store) return;
    const mine = ++latest.current;
    // Curriculum cards of words not in the dictionary live in the same M3 card table.
    void store
      .listCards()
      .then((list) => {
        if (mine === latest.current) setCards(list);
      })
      .catch(() => undefined);
  }, [store]);
  useEffect(reload, [reload]);
  return { cards, reload };
}

const STATUS_LABEL = {
  new: 'Chưa học',
  learning: 'Đang học',
  complete: 'Hoàn thành',
} as const;

const ALL_WORDS = HSK1_LESSONS.flatMap((l) => l.words);
const lessonRef = (l: HskLesson) => `hsk1-${l.id}`;

/** Mixed Vietnamese/Hán text: Hán runs use the Hanzi font so they never render as tofu. */
function Mixed({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\p{Script=Han}+)/u)
        .map((part, i) =>
          /\p{Script=Han}/u.test(part) ? <HanziText key={i}>{part}</HanziText> : part,
        )}
    </>
  );
}

/** Conversational-style bubble: purely visual; sentences are independent (no speakers implied). */
function SentenceBubble({ x }: { x: HskSentence }) {
  return (
    <li
      data-testid="hsk1-sentence"
      className="rounded-card rounded-tl-sm border border-line bg-[var(--study-blue-bg)] px-4 py-3"
    >
      <HanziText className="block text-2xl leading-9">{x.zh}</HanziText>
      <Pinyin className="block text-sm text-fg-muted">{x.pinyin}</Pinyin>
      <span className="mt-1 block text-sm">{x.vi}</span>
      <SpeakButton text={x.zh} className="mt-2" />
    </li>
  );
}

/** One colour family per roadmap unit: header band, accent bar and lesson-card detail. */
const UNIT_STYLE = [
  {
    band: 'bg-[var(--study-blue-bg)] text-[var(--study-blue-icon)]',
    bar: 'bg-[var(--study-blue-icon)]',
    glyph: 'text-[var(--study-blue-icon)]',
  },
  {
    band: 'bg-[var(--study-lavender-bg)] text-[var(--study-lavender-icon)]',
    bar: 'bg-[var(--study-lavender-icon)]',
    glyph: 'text-[var(--study-lavender-icon)]',
  },
  {
    band: 'bg-[var(--study-mint-bg)] text-[var(--study-mint-icon)]',
    bar: 'bg-[var(--study-mint-icon)]',
    glyph: 'text-[var(--study-mint-icon)]',
  },
  {
    band: 'bg-accent-subtle text-accent-text',
    bar: 'bg-accent-base',
    glyph: 'text-accent-text',
  },
  {
    band: 'bg-surface-sunken text-fg-muted',
    bar: 'bg-border-strong',
    glyph: 'text-fg-muted',
  },
] as const;
const STATUS_DOT = {
  new: 'bg-border-strong',
  learning: 'bg-warning',
  complete: 'bg-success',
} as const;
const STATUS_PILL = {
  new: 'bg-surface-sunken text-fg-muted',
  learning: 'bg-warning-subtle text-warning-text',
  complete: 'bg-success-subtle text-success-text',
} as const;

/** The hero is always a dark navy/jade surface (also in the light theme), so its colours are fixed. */
function Metric({
  value,
  label,
  icon,
  testId,
}: {
  value: string;
  label: string;
  icon: React.ReactNode;
  testId?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 rounded-card border border-white/10 bg-white/[0.07] px-3 py-3"
      data-testid={testId}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4fd9b3]/20 text-[#7ae8c8]"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xl font-bold tabular-nums leading-6 text-white">{value}</span>
        <span className="block text-xs leading-4 text-[#c5d6ea]">{label}</span>
      </span>
    </div>
  );
}

/** Level overview: learning journey — progress, resume, due review, roadmap by curriculum unit. */
export function Hsk1Overview() {
  const { vocabulary } = useLearning();
  const cov = useMemo(() => level1Coverage(), []);
  const align = useMemo(() => curriculumAlignment(), []);
  const roadmap = useMemo(() => buildRoadmap(HSK1_LESSONS), []);
  const mine = new Set(vocabulary.map((v) => v.simplified));
  const { cards, reload } = useCards();
  const ids = useMemo(() => vocabIdByHan(vocabulary), [vocabulary]);
  const dueWords = dueHskWords(ALL_WORDS, ids, cards, localDay());
  const dueN = dueWords.length;
  const [reviewing, setReviewing] = useState(false);
  const resume = resumeLesson(HSK1_LESSONS, ids, cards);
  const progress = HSK1_LESSONS.map((l) => lessonProgress(l, ids, cards));
  const doneN = progress.filter((p) => p.status === 'complete').length;
  const learnedWords = progress.reduce((a, p) => a + p.learned, 0);
  const savedWords = ALL_WORDS.filter((w) => mine.has(w.zh)).length;
  const started = doneN > 0 || cards.length > 0;
  const orderOf = new Map(roadmap.flatMap((g) => g.lessons).map((l, i) => [l.id, i + 1]));
  return (
    <div className="flex flex-col gap-5" data-testid="hsk1-overview">
      <section
        aria-labelledby="hsk1-hero-h"
        data-testid="hsk1-hero"
        className="relative overflow-hidden rounded-panel border border-[#1d4a5c] bg-[linear-gradient(135deg,#0a1f37_0%,#0d3446_55%,#0f5a52_100%)] px-5 py-5 text-white md:px-7 md:py-6"
      >
        {/* Approved Mandarin AI mark (D-041): decorative watermark, intrinsic aspect, desktop only. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed approved asset, intrinsic size */}
        <img
          src="/brand/mark-dark.webp"
          alt=""
          aria-hidden="true"
          width={119}
          height={120}
          className="pointer-events-none absolute right-6 top-4 hidden h-auto w-[200px] select-none opacity-[0.12] md:block"
          data-testid="hsk1-hero-mark"
        />
        <div className="relative">
          <div className="flex min-w-0 flex-col gap-3.5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7ae8c8]">
                Hành trình học
              </p>
              <h2
                id="hsk1-hero-h"
                className="mt-1 text-[28px] font-bold leading-9 md:text-[34px] md:leading-[42px]"
              >
                Học từ vựng, ngữ pháp và luyện tập theo từng bài
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#d6e3f2]">
                {HSK1_LESSONS.length} bài học theo {align.units.length} chủ đề giáo trình, học kèm
                bảng {SYLLABUS_CHARS.length} chữ nhận mặt.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              <Metric
                value={`${doneN}/${HSK1_LESSONS.length}`}
                label="bài hoàn thành"
                icon={<CurriculumIcon width={20} height={20} />}
                testId="hsk1-metric-lessons"
              />
              <Metric
                value={String(learnedWords)}
                label="từ trả lời đúng gần nhất"
                icon={<PracticeIcon width={20} height={20} />}
              />
              <Metric
                value={String(savedWords)}
                label="từ đã lưu vào từ của tôi"
                icon={<DictionaryIcon width={20} height={20} />}
              />
              <Metric
                value={String(dueN)}
                label="từ đến hạn ôn"
                icon={<UndoIcon width={20} height={20} />}
              />
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
              <div data-testid="hsk1-progress" className="min-w-0 md:flex-1">
                <div className="mb-1 flex justify-between text-xs text-[#c5d6ea]">
                  <span>Tiến độ bài học</span>
                  <span className="tabular-nums">
                    {doneN}/{HSK1_LESSONS.length} bài
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Tiến độ hoàn thành bài học"
                  aria-valuemin={0}
                  aria-valuemax={HSK1_LESSONS.length}
                  aria-valuenow={doneN}
                  className="h-2 overflow-hidden rounded-full bg-white/15"
                >
                  <div
                    className="h-full rounded-full bg-[#4fd9b3]"
                    style={{ width: `${(doneN / HSK1_LESSONS.length) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                {resume ? (
                  <Link
                    href={`/library/hsk?lesson=${resume.id}`}
                    data-testid="hsk1-resume"
                    className="inline-flex min-h-11 items-center gap-2 rounded-control bg-[#4fd9b3] px-5 py-2.5 text-sm font-semibold text-[#062a22] hover:bg-[#7ae8c8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>
                      {started ? 'Tiếp tục' : 'Bắt đầu'}: {resume.title}
                    </span>
                    <ArrowRightIcon width={18} height={18} />
                  </Link>
                ) : (
                  <span className="text-sm">Bạn đã hoàn thành mọi bài hiện có.</span>
                )}
                {dueN > 0 && (
                  <button
                    type="button"
                    data-testid="hsk1-review-due"
                    onClick={() => setReviewing((v) => !v)}
                    className="inline-flex min-h-11 items-center rounded-control border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {reviewing ? 'Đóng ôn tập' : `Ôn ${dueN} từ đến hạn`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        {reviewing && dueN > 0 && (
          <div
            className="relative mt-4 rounded-card bg-surface p-4 text-fg"
            data-testid="hsk1-review"
          >
            <Practice
              key={dueN}
              lesson={{
                id: 'on-tap',
                title: 'Ôn tập',
                intro: '',
                words: dueWords.slice(0, 10),
                grammar: { title: '', body: '', examples: [] },
                sentences: [],
              }}
              onSaved={reload}
            />
          </div>
        )}
      </section>
      <div className="flex flex-col gap-6" data-testid="hsk1-alignment">
        {roadmap.map((g, gi) => {
          const unit = align.units.find((u) => u.id === g.id);
          const tone = UNIT_STYLE[Math.min(gi, UNIT_STYLE.length - 1)]!;
          return (
            <section
              key={g.id}
              aria-labelledby={`hsk1-unit-${g.id}`}
              className="flex flex-col gap-3"
            >
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-card px-4 py-3 ${tone.band}`}
              >
                <h3 id={`hsk1-unit-${g.id}`} className="text-lg font-bold leading-7 md:text-xl">
                  {g.title}
                </h3>
                {unit ? (
                  <span
                    className="rounded-full bg-surface/70 px-2.5 py-0.5 text-xs font-medium tabular-nums text-fg"
                    data-testid="hsk1-alignment-unit"
                  >
                    {unit.covered}/{unit.total} mục tiêu
                  </span>
                ) : (
                  <span className="text-xs font-medium">Ngoài bốn chủ đề giáo trình</span>
                )}
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {g.lessons.map((l) => {
                  const p = lessonProgress(l, ids, cards);
                  const done = l.words.filter((x) => mine.has(x.zh)).length;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/library/hsk?lesson=${l.id}`}
                        data-testid="hsk1-lesson-link"
                        className="group relative block h-full overflow-hidden rounded-card border border-line bg-surface p-4 pt-5 shadow-xs motion-safe:transition motion-safe:duration-200 hover:border-primary-base hover:bg-[var(--state-hover)] motion-safe:hover:-translate-y-0.5"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`}
                        />
                        <HanziText
                          aria-hidden="true"
                          className={`pointer-events-none absolute -bottom-3 -right-1 select-none text-[5.5rem] font-bold leading-none opacity-[0.07] ${tone.glyph}`}
                        >
                          {l.words[0]?.zh}
                        </HanziText>
                        <span className="relative flex items-center justify-between gap-2 text-xs text-fg-muted">
                          <span className="font-medium">Bài {orderOf.get(l.id)}</span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium ${STATUS_PILL[p.status]}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${STATUS_DOT[p.status]}`}
                            />
                            <span data-testid="hsk1-lesson-link-status">
                              {STATUS_LABEL[p.status]}
                            </span>
                          </span>
                        </span>
                        <span className="relative mt-2 block text-base font-bold leading-6">
                          <Mixed text={l.title} />
                        </span>
                        <HanziText
                          className={`relative mt-2 block truncate text-4xl leading-tight ${tone.glyph}`}
                        >
                          {l.words
                            .slice(0, 3)
                            .map((x) => x.zh)
                            .join(' ')}
                        </HanziText>
                        <span className="relative mt-1 block text-sm text-fg-muted line-clamp-2">
                          <Mixed text={l.intro} />
                        </span>
                        <span className="relative mt-3 block text-xs tabular-nums text-fg-muted">
                          Đã lưu {done}/{l.words.length} từ · Trả lời đúng {p.learned}/{p.total}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <Card title="Độ phủ chữ nhận mặt" headingLevel="h2">
        <div data-testid="hsk1-coverage">
          <ProgressBar
            value={cov.taughtChars}
            max={cov.officialChars}
            label="Số chữ đã có bài"
            valueText={`${cov.taughtChars}/${cov.officialChars} chữ`}
            showLabel
          />
          <p className="mt-2 text-xs text-fg-muted">
            Đây là độ phủ của giáo trình (chữ có trong bài), không phải số chữ bạn đã học. Hiện có{' '}
            {cov.lessons} bài, {cov.wordCount} từ, đang mở rộng dần. Chưa phải toàn bộ từ vựng của
            giáo trình.
          </p>
        </div>
      </Card>
      <p className="text-xs text-fg-muted">
        Một bài hoàn thành khi câu trả lời gần nhất của mọi từ đều đúng. Luyện tập từ vựng được tính
        và lên lịch ôn dù bạn chưa lưu từ; bài nghe-nói và tập viết chưa được theo dõi.
      </p>
      {align.pending.length > 0 && (
        <p className="text-xs text-fg-muted">Còn thiếu: {align.pending.join('; ')}.</p>
      )}
    </div>
  );
}

const newRound = (lessonId: string) =>
  `hsk1-${lessonId}-${
    typeof crypto?.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  }`;

/**
 * Lesson practice with feedback and one retry of each missed word. Answers about words that are in
 * are recorded through the existing M3 attempt pipeline (idempotent by attempt id), so they feed
 * the same review schedule as the Luyện tập quiz. Words not saved by the learner are recorded under
 * their curriculum id (never added to the visible dictionary; R2-D).
 */
function Practice({ lesson, onSaved }: { lesson: HskLesson; onSaved: () => void }) {
  const { store } = useOffline();
  const { vocabulary } = useLearning();
  const choices = useMemo(() => buildChoices(lesson, ALL_WORDS), [lesson]);
  const ids = useMemo(() => vocabIdByHan(vocabulary), [vocabulary]);
  const [roundId, setRoundId] = useState(() => newRound(lesson.id));
  const [queue, setQueue] = useState<number[]>(() => lesson.words.map((_, k) => k));
  const [answers, setAnswers] = useState<{ word: number; correct: boolean }[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [failed, setFailed] = useState<QuizAttemptPayload[]>([]);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [answers.length]);

  // Ordered backlog of answers not yet durably committed. Nothing is dropped: with no store yet
  // (IndexedDB still opening) or after a failed write, answers stay here, in order, until saved.
  const [backlog] = useState(() => new AttemptBacklog());
  useEffect(() => backlog.setStore(store), [backlog, store]);
  const [saving, setSaving] = useState(0);
  const drain = useCallback(() => {
    setSaving((n) => n + 1);
    void backlog
      .drain()
      .then((left) => {
        setFailed(left);
        onSaved();
      })
      .finally(() => setSaving((n) => n - 1));
  }, [backlog, onSaved]);
  const write = useCallback(
    (list: QuizAttemptPayload[]) => {
      backlog.push(list);
      drain();
    },
    [backlog, drain],
  );
  // answers given before the local store opened are written as soon as it is available
  useEffect(() => {
    if (!store || backlog.unsaved.length === 0) return;
    void backlog.drain().then((left) => {
      setFailed(left);
      onSaved();
    });
  }, [store, backlog, onSaved]);

  const pos = picked === null ? answers.length : answers.length - 1;
  const done = picked === null && answers.length >= queue.length;
  const firstTry = new Set<number>();
  const missed = new Set<number>();
  for (const a of answers) {
    if (firstTry.has(a.word) || missed.has(a.word)) continue;
    (a.correct ? firstTry : missed).add(a.word);
  }
  const unsavedWords = lesson.words.filter((x) => !ids.has(x.zh)).length;
  const notice = (
    <>
      {unsavedWords > 0 && (
        <p className="text-xs text-fg-muted" data-testid="hsk1-practice-unsaved-note">
          {unsavedWords} từ chưa nằm trong từ của tôi vẫn được tính vào tiến độ và lịch ôn; chúng
          chỉ hiện trong từ của tôi khi bạn chủ động thêm.
        </p>
      )}
      {failed.length > 0 && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-danger">
          <span data-testid="hsk1-practice-unsaved">
            {failed.length} câu trả lời chưa được lưu trên thiết bị.
          </span>
          <Button size="sm" variant="secondary" onClick={drain}>
            Thử lưu lại
          </Button>
        </div>
      )}
    </>
  );
  if (done)
    return (
      <div
        data-testid="hsk1-practice-done"
        className="flex flex-col gap-3 rounded-panel border border-line bg-surface-raised p-4 md:p-6"
      >
        <p className="text-2xl font-bold tabular-nums">
          Kết quả: {firstTry.size}/{lesson.words.length}
        </p>
        {missed.size > 0 && (
          <p className="text-sm text-fg-muted">
            Từ cần xem lại: {[...missed].map((k) => lesson.words[k]!.zh).join(' · ')}
          </p>
        )}
        {saving > 0 && (
          <p role="status" className="text-xs text-fg-muted" data-testid="hsk1-practice-saving">
            Đang lưu kết quả…
          </p>
        )}
        {notice}
        <Button
          variant="secondary"
          disabled={saving > 0}
          onClick={() => {
            setRoundId(newRound(lesson.id));
            setQueue(lesson.words.map((_, k) => k));
            setAnswers([]);
            setPicked(null);
          }}
        >
          Làm lại
        </Button>
      </div>
    );
  const wi = queue[pos]!;
  const q = choices[wi]!;
  return (
    <div
      className="flex flex-col gap-3 rounded-panel border border-line bg-surface-raised p-4 md:p-5"
      data-testid="hsk1-practice"
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm text-fg-muted tabular-nums">
          Câu {pos + 1}/{queue.length}
        </p>
        <div
          role="progressbar"
          aria-label="Tiến độ luyện tập"
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-valuenow={pos + 1}
          className="h-2 overflow-hidden rounded-full bg-surface-sunken"
        >
          <div
            className="h-full rounded-full bg-accent-base"
            style={{ width: `${((pos + 1) / queue.length) * 100}%` }}
          />
        </div>
      </div>
      <div
        data-testid="hsk1-question"
        className="flex flex-col items-center gap-1 rounded-card bg-[linear-gradient(135deg,#0a1f37_0%,#0d3446_55%,#0f5a52_100%)] px-4 py-4 text-center text-white"
      >
        <HanziText className="text-6xl leading-tight">{q.word.zh}</HanziText>
        <Pinyin className="text-lg text-[#c5d6ea]">{q.word.pinyin}</Pinyin>
      </div>
      <div role="group" aria-label="Chọn nghĩa đúng" className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, k) => {
          const reveal = picked !== null;
          const right = k === q.answer;
          const tone = !reveal
            ? ''
            : right
              ? '!border-success !bg-success-subtle !text-success-text'
              : k === picked
                ? '!border-error-base !text-error-text'
                : 'opacity-70';
          return (
            <Button
              key={o}
              variant={picked === null ? 'secondary' : right ? 'primary' : 'secondary'}
              className={`!h-auto min-h-12 !justify-start gap-3 !py-3 text-left ${tone}`}
              disabled={picked !== null || !store}
              data-testid="hsk1-option"
              data-correct={right ? 'true' : 'false'}
              onClick={() => {
                const correct = k === q.answer;
                setPicked(k);
                setAnswers((a) => [...a, { word: wi, correct }]);
                write([
                  lessonAttempt({
                    roundId,
                    index: pos,
                    vocabularyItemId: practiceItemId(q.word.zh, ids),
                    correct,
                    studyDate: localDay(),
                    responseMs: performance.now() - shownAt.current,
                  }),
                ]);
              }}
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold"
              >
                {String.fromCharCode(65 + k)}
              </span>
              <span className="min-w-0 whitespace-normal">{o}</span>
            </Button>
          );
        })}
      </div>
      {picked !== null && (
        <div
          className={`flex flex-wrap items-center gap-3 rounded-control px-3 py-2 ${
            picked === q.answer
              ? 'bg-success-subtle text-success-text'
              : 'bg-error-subtle text-error-text'
          }`}
          role="status"
        >
          <span className="font-medium">
            {picked === q.answer
              ? 'Chính xác!'
              : `Đáp án: ${q.options[q.answer]}. Từ này sẽ hỏi lại ở cuối.`}
          </span>
          <Button
            size="sm"
            onClick={() => {
              setQueue((cur) => nextQueue(cur, answers));
              setPicked(null);
            }}
            data-testid="hsk1-next"
          >
            Tiếp
          </Button>
        </div>
      )}
      {notice}
    </div>
  );
}

function Guide({ guide }: { guide: HskGuide }) {
  return (
    <section
      aria-labelledby="hsk1-guide-h"
      data-testid="hsk1-guide"
      className="flex flex-col gap-3"
    >
      <h3 id="hsk1-guide-h" className="font-semibold">
        Bài giảng
      </h3>
      {guide.topics.map((t) => (
        <Card key={t.title} title={t.title} headingLevel="h3">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {t.points.map((p) => (
              <li key={p}>
                <Mixed text={p} />
              </li>
            ))}
          </ul>
          {t.table && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {t.table.head.map((h) => (
                      <th key={h} scope="col" className="border-b border-line px-2 py-1">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.table.rows.map((r) => (
                    <tr key={r.join('|')}>
                      {r.map((c, i) => (
                        <td key={i} className="border-b border-line px-2 py-1">
                          <Mixed text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ))}
    </section>
  );
}

function Drills({ drills }: { drills: readonly HskDrill[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  if (i >= drills.length)
    return (
      <div data-testid="hsk1-drill-done" className="flex flex-col gap-3">
        <p className="font-semibold">
          Kết quả bài tập: {score}/{drills.length}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setI(0);
            setPicked(null);
            setScore(0);
          }}
        >
          Làm lại
        </Button>
      </div>
    );
  const q = drills[i]!;
  return (
    <div className="flex flex-col gap-3" data-testid="hsk1-drill">
      <p className="text-sm text-fg-muted tabular-nums">
        Bài tập {i + 1}/{drills.length}
      </p>
      <p className="font-medium">
        <Mixed text={q.q} />
      </p>
      <div role="group" aria-label="Chọn đáp án" className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, k) => (
          <Button
            key={o}
            variant={picked === null ? 'secondary' : k === q.answer ? 'primary' : 'secondary'}
            disabled={picked !== null}
            data-testid="hsk1-drill-option"
            data-correct={k === q.answer ? 'true' : 'false'}
            onClick={() => {
              setPicked(k);
              if (k === q.answer) setScore((s) => s + 1);
            }}
          >
            <Mixed text={o} />
          </Button>
        ))}
      </div>
      {picked !== null && (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <span>
            {picked === q.answer ? 'Chính xác! ' : 'Chưa đúng. '}
            <Mixed text={q.why} />
          </span>
          <Button
            size="sm"
            onClick={() => {
              setI(i + 1);
              setPicked(null);
            }}
            data-testid="hsk1-drill-next"
          >
            Tiếp
          </Button>
        </div>
      )}
    </div>
  );
}

const PREVIEW_MOBILE = 3;
const PREVIEW_DESKTOP = 6;

/** Compact vocabulary rows. Preview is CSS-only (same DOM on server and client): 3 words on mobile, 6 from md. */
function VocabularySection({ words, mine }: { words: readonly HskWord[]; mine: Set<string> }) {
  const [open, setOpen] = useState(false);
  const n = words.length;
  const listId = useId();
  const hiddenCls = (i: number) =>
    open ? '' : i >= PREVIEW_DESKTOP ? 'hidden' : i >= PREVIEW_MOBILE ? 'hidden md:block' : '';
  return (
    <section
      id="hsk1-sec-words"
      tabIndex={-1}
      aria-labelledby="hsk1-words-h"
      data-testid="hsk1-words-section"
      className="scroll-mt-20 focus:outline-none"
    >
      <h3 id="hsk1-words-h" className="mb-2 font-semibold">
        Từ mới
      </h3>
      <SpeechNotice />
      <ul id={listId} className="grid grid-cols-1 gap-2 md:grid-cols-2" data-testid="hsk1-words">
        {words.map((x, i) => (
          <li key={x.zh} className={hiddenCls(i)}>
            <div className="flex h-full flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-line bg-surface-raised px-3 py-2.5">
              <HanziText className="min-w-14 shrink-0 text-center text-[2.5rem] leading-none">
                {x.zh}
              </HanziText>
              <div className="min-w-0 flex-1 basis-28">
                <Pinyin className="block text-sm text-fg-muted">{x.pinyin}</Pinyin>
                <span className="block break-words text-sm font-medium leading-5">{x.vi}</span>
                {mine.has(x.zh) && (
                  <Badge variant="primary" className="mt-1">
                    Đã có
                  </Badge>
                )}
              </div>
              <SpeakButton text={x.zh} className="shrink-0" />
            </div>
          </li>
        ))}
      </ul>
      {n > PREVIEW_MOBILE && (
        <button
          type="button"
          data-testid="hsk1-words-toggle"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className={`mt-2 min-h-11 rounded-control border border-line bg-surface-raised px-4 text-sm font-medium text-[var(--study-blue-icon)] hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] ${
            n <= PREVIEW_DESKTOP ? 'md:hidden' : ''
          }`}
        >
          {open ? (
            'Thu gọn'
          ) : (
            <>
              <span className="md:hidden">Xem thêm {n - PREVIEW_MOBILE} từ</span>
              <span className="hidden md:inline">Xem thêm {n - PREVIEW_DESKTOP} từ</span>
            </>
          )}
        </button>
      )}
    </section>
  );
}

function jumpTo(e: React.MouseEvent, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}

const QUICK_NAV = [
  { id: 'hsk1-sec-words', label: 'Từ mới' },
  { id: 'hsk1-sec-grammar', label: 'Ngữ pháp' },
  { id: 'hsk1-sec-sent', label: 'Câu mẫu' },
  { id: 'hsk1-sec-practice', label: 'Luyện tập' },
] as const;

function QuickNav() {
  return (
    <nav
      aria-label="Các phần của bài"
      data-testid="hsk1-quicknav"
      className="flex gap-2 overflow-x-auto"
    >
      {QUICK_NAV.map((n) => (
        <a
          key={n.id}
          href={`#${n.id}`}
          onClick={(e) => jumpTo(e, n.id)}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line bg-surface-raised px-4 text-sm font-medium hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
        >
          {n.label}
        </a>
      ))}
    </nav>
  );
}

type PracticeTab = 'meaning' | 'listen';
const TABS: { id: PracticeTab; label: string }[] = [
  { id: 'meaning', label: 'Nhận diện nghĩa' },
  { id: 'listen', label: 'Luyện nghe' },
];

/**
 * One practice workspace. Both panels stay mounted (so each keeps its own round state); the inactive
 * one uses the `hidden` attribute, which removes it from layout, focus order and the a11y tree.
 */
function PracticeWorkspace({ lesson, onSaved }: { lesson: HskLesson; onSaved: () => void }) {
  const [tab, setTab] = useState<PracticeTab>('meaning');
  const uid = useId();
  const select = (t: PracticeTab) => {
    if (t === tab) return;
    getTts().stop();
    setTab(t);
  };
  return (
    <section
      id="hsk1-sec-practice-ws"
      aria-labelledby="hsk1-prac-h"
      data-testid="hsk1-workspace"
      className="flex flex-col gap-3"
    >
      <h3 id="hsk1-prac-h" className="font-semibold">
        Luyện tập
      </h3>
      <div role="tablist" aria-label="Kiểu luyện tập" className="flex gap-2">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            data-testid={`hsk1-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${uid}-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => select(t.id)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              e.preventDefault();
              const o = TABS[(i + 1) % TABS.length]!;
              select(o.id);
              document.getElementById(`${uid}-tab-${o.id}`)?.focus();
            }}
            className="min-h-11 flex-1 rounded-control border border-line bg-surface-raised px-4 text-sm font-semibold text-fg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] aria-selected:border-[#0f5a52] aria-selected:bg-[#0d3446] aria-selected:text-white sm:flex-none sm:px-6"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel-meaning`}
        aria-labelledby={`${uid}-tab-meaning`}
        hidden={tab !== 'meaning'}
      >
        <Practice lesson={lesson} onSaved={onSaved} />
      </div>
      <div
        role="tabpanel"
        id={`${uid}-panel-listen`}
        aria-labelledby={`${uid}-tab-listen`}
        data-testid="hsk1-listen-section"
        hidden={tab !== 'listen'}
      >
        <ListeningPractice lesson={lesson} />
      </div>
    </section>
  );
}

export function Hsk1Lesson({ lesson }: { lesson: HskLesson }) {
  const { vocabulary, addWord, storeReady } = useLearning();
  const { cards, reload } = useCards();
  const prog = lessonProgress(lesson, vocabIdByHan(vocabulary), cards);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const mine = new Set(vocabulary.map((v) => v.simplified));
  const missing = lesson.words.filter((x) => !mine.has(x.zh));
  // Same curriculum order as the overview roadmap.
  const order = useMemo(() => buildRoadmap(HSK1_LESSONS).flatMap((g) => g.lessons), []);
  const idx = order.findIndex((l) => l.id === lesson.id);
  const prev = order[idx - 1];
  const next = order[idx + 1];
  const savedN = lesson.words.length - missing.length;
  return (
    <div className="flex flex-col gap-4" data-testid="hsk1-lesson">
      <section
        aria-labelledby="hsk1-lesson-h"
        data-testid="hsk1-lesson-hero"
        className="relative overflow-hidden rounded-panel border border-[#1d4a5c] bg-[linear-gradient(135deg,#0a1f37_0%,#0d3446_55%,#0f5a52_100%)] p-5 text-white md:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#2fc9a1]/20 blur-3xl"
        />
        <div className="relative grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7ae8c8]">
                HSK 3.0 · Cấp 1 · Bài {idx + 1}/{order.length}
              </p>
              <h2
                id="hsk1-lesson-h"
                className="mt-1 text-[26px] font-bold leading-9 md:text-[32px] md:leading-10"
                data-testid="hsk1-lesson-title"
              >
                <Mixed text={lesson.title} />
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#d6e3f2]">
                <Mixed text={lesson.intro} />
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span
                className="rounded-full bg-white/15 px-3 py-1 font-medium text-white"
                data-testid="hsk1-lesson-status"
              >
                {STATUS_LABEL[prog.status]}
              </span>
              <span className="tabular-nums text-[#d6e3f2]" data-testid="hsk1-lesson-learned">
                {prog.learned}/{prog.total} từ trả lời đúng gần nhất
              </span>
              <span className="tabular-nums text-[#d6e3f2]" data-testid="lesson-saved">
                · {savedN}/{lesson.words.length} từ đã có
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Từ trả lời đúng gần nhất"
              aria-valuemin={0}
              aria-valuemax={prog.total}
              aria-valuenow={prog.learned}
              className="h-2 max-w-md overflow-hidden rounded-full bg-white/15"
            >
              <div
                className="h-full rounded-full bg-[#4fd9b3]"
                style={{ width: `${prog.total ? (prog.learned / prog.total) * 100 : 0}%` }}
              />
            </div>
            <div>
              <Button
                loading={busy}
                disabled={!storeReady || missing.length === 0}
                data-testid="hsk1-add-all"
                onClick={async () => {
                  setBusy(true);
                  let added = 0;
                  for (const x of missing) {
                    const r = await addWord({
                      id: curriculumItemId(x.zh),
                      lexemeId: null,
                      method: 'lesson',
                      lessonId: lessonRef(lesson),
                      courseId: 'hsk1',
                      fields: {
                        simplified: x.zh,
                        traditional: null,
                        pinyin: x.pinyin,
                        meaningVi: x.vi,
                        example: null,
                        notes: null,
                        tags: ['hsk3-l1'],
                      },
                    });
                    if (!r.duplicate) added += 1;
                  }
                  setBusy(false);
                  toast({ message: `Đã thêm ${added} từ vào từ của tôi.`, tone: 'success' });
                }}
              >
                {missing.length === 0 ? 'Đã thêm cả bài' : 'Thêm vào từ của tôi'}
              </Button>
            </div>
          </div>
          <HanziText
            aria-hidden="true"
            data-testid="hsk1-lesson-glyph"
            className="hidden select-none text-[120px] leading-none text-[#7ae8c8]/90 md:block"
          >
            {lesson.words[0]?.zh}
          </HanziText>
        </div>
      </section>
      <QuickNav />
      {lesson.guide && <Guide guide={lesson.guide} />}
      <VocabularySection key={lesson.id} words={lesson.words} mine={mine} />
      <section
        id="hsk1-sec-grammar"
        tabIndex={-1}
        aria-labelledby="hsk1-gram-h"
        data-testid="hsk1-grammar"
        className="scroll-mt-20 rounded-panel focus:outline-none border border-line bg-[var(--study-lavender-bg)] p-4 md:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--study-lavender-icon)]">
          Ngữ pháp
        </p>
        <h3 id="hsk1-gram-h" className="mt-1 text-lg font-bold">
          <Mixed text={lesson.grammar.title} />
        </h3>
        <p className="mt-2 text-sm leading-6">
          <Mixed text={lesson.grammar.body} />
        </p>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {lesson.grammar.examples.map((x) => (
            <li
              key={x.zh}
              className="rounded-control border border-line bg-surface-raised px-3 py-2"
            >
              <HanziText className="block text-xl">{x.zh}</HanziText>
              <Pinyin className="block text-sm text-fg-muted">{x.pinyin}</Pinyin>
              <span className="block text-sm">{x.vi}</span>
              <SpeakButton text={x.zh} className="mt-1" />
            </li>
          ))}
        </ul>
      </section>
      <section
        id="hsk1-sec-sent"
        tabIndex={-1}
        aria-labelledby="hsk1-sent-h"
        className="scroll-mt-20 focus:outline-none"
      >
        <h3 id="hsk1-sent-h" className="mb-2 font-semibold">
          Câu mẫu
        </h3>
        <ul className="grid gap-3 md:grid-cols-2">
          {lesson.sentences.map((x) => (
            <SentenceBubble key={x.zh} x={x} />
          ))}
        </ul>
      </section>
      <div
        id="hsk1-sec-practice"
        tabIndex={-1}
        className="flex scroll-mt-20 flex-col gap-4 focus:outline-none"
      >
        {lesson.guide && (
          <section aria-labelledby="hsk1-drill-h">
            <h3 id="hsk1-drill-h" className="mb-2 font-semibold">
              Bài tập thực hành
            </h3>
            <Drills key={lesson.id} drills={lesson.guide.drills} />
          </section>
        )}
        <PracticeWorkspace key={lesson.id} lesson={lesson} onSaved={reload} />
      </div>
      <nav aria-label="Điều hướng bài học" className="flex flex-wrap items-center gap-3">
        <ButtonLink href="/library/hsk" variant="secondary" data-testid="hsk1-back-list">
          Danh sách bài
        </ButtonLink>
        {prev && (
          <ButtonLink
            href={`/library/hsk?lesson=${prev.id}`}
            variant="secondary"
            data-testid="hsk1-prev-lesson"
          >
            <ArrowRightIcon aria-hidden="true" className="rotate-180" width={16} height={16} />
            Bài trước: {prev.title}
          </ButtonLink>
        )}
        {next && (
          <ButtonLink href={`/library/hsk?lesson=${next.id}`} data-testid="hsk1-next-lesson">
            Bài tiếp: {next.title}
          </ButtonLink>
        )}
      </nav>
    </div>
  );
}

export function Hsk1Screen() {
  const id = useSearchParams().get('lesson');
  if (!id) return <Hsk1Overview />;
  const lesson = HSK1_LESSONS.find((l) => l.id === id);
  if (!lesson)
    return (
      <EmptyState
        title="Không tìm thấy bài học"
        primaryAction={<ButtonLink href="/library/hsk">Về danh sách bài</ButtonLink>}
      />
    );
  return <Hsk1Lesson lesson={lesson} />;
}
