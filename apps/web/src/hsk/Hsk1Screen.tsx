'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { QuizAttemptPayload } from '@mandarin/contracts';
import type { ReviewCard } from '@mandarin/domain';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOffline } from '@/components/OfflineProvider';
import { HanziText, Pinyin } from '@/components/Hanzi';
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
import {
  buildChoices,
  HSK1_LESSONS,
  level1Coverage,
  type HskDrill,
  type HskGuide,
  type HskLesson,
  type HskSentence,
} from './level1';
import { curriculumAlignment } from './curriculum';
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

function Sentence({ x }: { x: HskSentence }) {
  return (
    <li className="rounded-control border border-line px-3 py-2">
      <HanziText className="block text-xl">{x.zh}</HanziText>
      <Pinyin className="block text-sm text-fg-muted">{x.pinyin}</Pinyin>
      <span className="block text-sm">{x.vi}</span>
    </li>
  );
}

const UNIT_TONE = [
  'bg-[var(--study-blue-bg)] text-[var(--study-blue-icon)]',
  'bg-[var(--study-lavender-bg)] text-[var(--study-lavender-icon)]',
  'bg-[var(--study-mint-bg)] text-[var(--study-mint-icon)]',
  'bg-accent-subtle text-accent-text',
  'bg-surface-sunken text-fg-muted',
] as const;
const STATUS_DOT = {
  new: 'bg-border-strong',
  learning: 'bg-warning',
  complete: 'bg-success',
} as const;

function Metric({ value, label, testId }: { value: string; label: string; testId?: string }) {
  return (
    <div className="rounded-control bg-surface-sunken px-3 py-2" data-testid={testId}>
      <p className="text-xl font-semibold tabular-nums leading-7">{value}</p>
      <p className="text-xs text-fg-muted">{label}</p>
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
        className="relative overflow-hidden rounded-panel border border-line bg-gradient-to-br from-[var(--study-blue-bg)] via-surface to-[var(--study-lavender-bg)] p-5 md:p-7"
      >
        <HanziText
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-4 select-none text-[8rem] font-bold leading-none text-[var(--study-blue-icon)] opacity-10 md:text-[11rem]"
        >
          学
        </HanziText>
        <div className="relative flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
              Hành trình học
            </p>
            <h2 id="hsk1-hero-h" className="text-[26px] font-bold leading-9">
              HSK 3.0 · Cấp 1
            </h2>
            <p className="mt-1 max-w-xl text-sm text-fg-muted">
              Bài học gốc của Mandarin AI theo bốn chủ đề giáo trình, học kèm bảng 246 chữ nhận mặt.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Metric
              value={`${doneN}/${HSK1_LESSONS.length}`}
              label="bài hoàn thành"
              testId="hsk1-metric-lessons"
            />
            <Metric value={String(learnedWords)} label="từ trả lời đúng gần nhất" />
            <Metric value={String(savedWords)} label="từ đã lưu vào từ của tôi" />
            <Metric value={String(dueN)} label="từ đến hạn ôn" />
          </div>
          <p className="text-sm" data-testid="hsk1-progress">
            {doneN}/{HSK1_LESSONS.length} bài hoàn thành · {dueN} từ HSK đến hạn ôn
          </p>
          <div className="flex flex-wrap gap-3">
            {resume ? (
              <ButtonLink href={`/library/hsk?lesson=${resume.id}`} data-testid="hsk1-resume">
                {started ? 'Tiếp tục' : 'Bắt đầu'}: {resume.title}
              </ButtonLink>
            ) : (
              <span className="text-sm">Bạn đã hoàn thành mọi bài hiện có.</span>
            )}
            {dueN > 0 && (
              <Button
                variant="secondary"
                data-testid="hsk1-review-due"
                onClick={() => setReviewing((v) => !v)}
              >
                {reviewing ? 'Đóng ôn tập' : `Ôn ${dueN} từ đến hạn`}
              </Button>
            )}
          </div>
          <p className="text-xs text-fg-muted">
            Một bài hoàn thành khi câu trả lời gần nhất của mọi từ đều đúng. Luyện tập từ vựng được
            tính và lên lịch ôn dù bạn chưa lưu từ; bài nghe-nói và tập viết chưa được theo dõi.
          </p>
        </div>
        {reviewing && dueN > 0 && (
          <div className="relative mt-4 rounded-card bg-surface p-4" data-testid="hsk1-review">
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
      <div className="flex flex-col gap-6" data-testid="hsk1-alignment">
        {roadmap.map((g, gi) => {
          const unit = align.units.find((u) => u.id === g.id);
          const tone = UNIT_TONE[Math.min(gi, UNIT_TONE.length - 1)];
          return (
            <section
              key={g.id}
              aria-labelledby={`hsk1-unit-${g.id}`}
              className="flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  id={`hsk1-unit-${g.id}`}
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${tone}`}
                >
                  {g.title}
                </h3>
                {unit ? (
                  <span
                    className="text-xs tabular-nums text-fg-muted"
                    data-testid="hsk1-alignment-unit"
                  >
                    {unit.covered}/{unit.total} mục tiêu
                  </span>
                ) : (
                  <span className="text-xs text-fg-muted">Ngoài bốn chủ đề giáo trình</span>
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
                        className="group block h-full rounded-card border border-line bg-surface p-4 shadow-xs motion-safe:transition motion-safe:duration-200 hover:border-primary-base hover:bg-[var(--state-hover)] motion-safe:hover:-translate-y-0.5"
                      >
                        <span className="flex items-center justify-between text-xs text-fg-muted">
                          <span>Bài {orderOf.get(l.id)}</span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${STATUS_DOT[p.status]}`}
                            />
                            <span data-testid="hsk1-lesson-link-status">
                              {STATUS_LABEL[p.status]}
                            </span>
                          </span>
                        </span>
                        <span className="block font-semibold">
                          <Mixed text={l.title} />
                        </span>
                        <HanziText className="mt-2 block truncate text-2xl">
                          {l.words
                            .slice(0, 4)
                            .map((x) => x.zh)
                            .join(' ')}
                        </HanziText>
                        <span className="mt-1 block text-sm text-fg-muted line-clamp-2">
                          <Mixed text={l.intro} />
                        </span>
                        <span className="mt-3 block text-xs tabular-nums text-fg-muted">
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
      <div data-testid="hsk1-practice-done" className="flex flex-col gap-3">
        <p className="font-semibold">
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
    <div className="flex flex-col gap-3" data-testid="hsk1-practice">
      <p className="text-sm text-fg-muted tabular-nums">
        Câu {pos + 1}/{queue.length}
      </p>
      <HanziText className="text-4xl">{q.word.zh}</HanziText>
      <Pinyin className="text-sm text-fg-muted">{q.word.pinyin}</Pinyin>
      <div role="group" aria-label="Chọn nghĩa đúng" className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, k) => (
          <Button
            key={o}
            variant={picked === null ? 'secondary' : k === q.answer ? 'primary' : 'secondary'}
            disabled={picked !== null || !store}
            data-testid="hsk1-option"
            data-correct={k === q.answer ? 'true' : 'false'}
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
            {o}
          </Button>
        ))}
      </div>
      {picked !== null && (
        <div className="flex items-center gap-3" role="status">
          <span>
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

export function Hsk1Lesson({ lesson }: { lesson: HskLesson }) {
  const { vocabulary, addWord, storeReady } = useLearning();
  const { cards, reload } = useCards();
  const prog = lessonProgress(lesson, vocabIdByHan(vocabulary), cards);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const mine = new Set(vocabulary.map((v) => v.simplified));
  const missing = lesson.words.filter((x) => !mine.has(x.zh));
  const idx = HSK1_LESSONS.findIndex((l) => l.id === lesson.id);
  const next = HSK1_LESSONS[idx + 1];
  return (
    <div className="flex flex-col gap-4" data-testid="hsk1-lesson">
      <div>
        <p className="text-sm text-fg-muted">
          HSK 3.0 · Cấp 1 · Bài {idx + 1}/{HSK1_LESSONS.length}
        </p>
        <h2 className="text-[22px] font-semibold leading-[30px]" data-testid="hsk1-lesson-title">
          <Mixed text={lesson.title} />
        </h2>
        <p className="text-sm text-fg-muted">
          <Mixed text={lesson.intro} />
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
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
        <span className="text-sm text-fg-muted tabular-nums">
          {lesson.words.length - missing.length}/{lesson.words.length} từ đã có
        </span>
        <Badge variant={prog.status === 'complete' ? 'primary' : 'neutral'}>
          <span data-testid="hsk1-lesson-status">{STATUS_LABEL[prog.status]}</span>
        </Badge>
        <span className="text-sm text-fg-muted tabular-nums" data-testid="hsk1-lesson-learned">
          {prog.learned}/{prog.total} từ trả lời đúng gần nhất
        </span>
      </div>
      {lesson.guide && <Guide guide={lesson.guide} />}
      <section aria-labelledby="hsk1-words-h">
        <h3 id="hsk1-words-h" className="mb-2 font-semibold">
          Từ mới
        </h3>
        <ul className="grid gap-2 md:grid-cols-2" data-testid="hsk1-words">
          {lesson.words.map((x) => (
            <li key={x.zh}>
              <Card className="flex items-center gap-3 !p-4">
                <HanziText className="shrink-0 text-3xl">{x.zh}</HanziText>
                <span className="min-w-0 flex-1">
                  <Pinyin className="block text-sm text-fg-muted">{x.pinyin}</Pinyin>
                  <span className="block">{x.vi}</span>
                </span>
                {mine.has(x.zh) && <Badge variant="primary">Đã có</Badge>}
              </Card>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="hsk1-gram-h">
        <h3 id="hsk1-gram-h" className="mb-1 font-semibold">
          Ngữ pháp: <Mixed text={lesson.grammar.title} />
        </h3>
        <p className="mb-2 text-sm">
          <Mixed text={lesson.grammar.body} />
        </p>
        <ul className="grid gap-2 md:grid-cols-2">
          {lesson.grammar.examples.map((x) => (
            <Sentence key={x.zh} x={x} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="hsk1-sent-h">
        <h3 id="hsk1-sent-h" className="mb-2 font-semibold">
          Câu mẫu
        </h3>
        <ul className="grid gap-2 md:grid-cols-2">
          {lesson.sentences.map((x) => (
            <Sentence key={x.zh} x={x} />
          ))}
        </ul>
      </section>
      {lesson.guide && (
        <section aria-labelledby="hsk1-drill-h">
          <h3 id="hsk1-drill-h" className="mb-2 font-semibold">
            Bài tập thực hành
          </h3>
          <Drills key={lesson.id} drills={lesson.guide.drills} />
        </section>
      )}
      <section aria-labelledby="hsk1-prac-h">
        <h3 id="hsk1-prac-h" className="mb-2 font-semibold">
          Luyện tập
        </h3>
        <Practice key={lesson.id} lesson={lesson} onSaved={reload} />
      </section>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/library/hsk" variant="secondary">
          Danh sách bài
        </ButtonLink>
        {next && (
          <ButtonLink href={`/library/hsk?lesson=${next.id}`} data-testid="hsk1-next-lesson">
            Bài tiếp: {next.title}
          </ButtonLink>
        )}
      </div>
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
