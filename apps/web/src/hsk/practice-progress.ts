import type { QuizAttemptPayload } from '@mandarin/contracts';
import type { Skill } from '@mandarin/contracts';
import { QUIZ_SKILL_MEANING, type ReviewCard } from '@mandarin/domain';
import type { HskLesson } from './level1';

/**
 * Learner progress for HSK 3.0 L1 lessons (R2-C). Nothing new is stored: progress is a projection of
 * the existing M3 review cards (which are themselves folds of synced `quiz_attempt` operations), so
 * it follows the account, syncs across devices and never leaks between accounts. A lesson counts as
 * complete when every word's latest answer was correct (saving to the dictionary is NOT required;
 * R2-D) — merely opening a lesson does not count. Pronunciation/writing are not tracked here.
 */
export type LessonStatus = 'new' | 'learning' | 'complete';

export interface LessonProgress {
  lessonId: string;
  total: number;
  /** Words of the lesson present in the learner's dictionary. */
  saved: number;
  /** Saved words whose most recent practice answer was correct. */
  learned: number;
  status: LessonStatus;
}

export interface VocabRef {
  id: string;
  simplified: string;
  deleted?: boolean;
}

export function vocabIdByHan(vocabulary: readonly VocabRef[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const v of vocabulary) if (!v.deleted && !m.has(v.simplified)) m.set(v.simplified, v.id);
  return m;
}

/**
 * Curriculum learning identity (R2-D). A curriculum word is practised under a deterministic id so
 * its review card exists WITHOUT the word being in the learner's visible dictionary (the cards are
 * ordinary M3 cards; the personal quiz ignores them because the word is not a dictionary entry).
 * When the learner later saves the word from the HSK module it is created with this SAME id, so the
 * existing card simply becomes a dictionary word's card: no duplicate, no lost attempt.
 */
export const curriculumItemId = (han: string): string =>
  `hsk3l1-${[...han].map((c) => c.codePointAt(0)!.toString(16)).join('-')}`;

/** Id to record an attempt under: the saved word if any (any origin), else the curriculum id. */
export const practiceItemId = (han: string, saved: ReadonlyMap<string, string>): string =>
  saved.get(han) ?? curriculumItemId(han);

/**
 * The word's current card across both identities (saved id and curriculum id — they differ only
 * when the word was saved elsewhere with a random id after being practised). The freshest answer
 * wins; on the same day a miss wins, so progress is never overstated.
 */
export function wordCard(
  han: string,
  saved: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
  skill: Skill = QUIZ_SKILL_MEANING,
): ReviewCard | undefined {
  const keys = new Set([curriculumItemId(han), saved.get(han)]);
  return cards
    .filter((c) => c.skill === skill && keys.has(c.vocabularyItemId))
    .sort(
      (a, b) =>
        b.lastStudyDate.localeCompare(a.lastStudyDate) ||
        Number(a.lastCorrect) - Number(b.lastCorrect),
    )[0];
}

/** Words of the curriculum whose card is due on/before `today` (the HSK review queue). */
export function dueHskWords<W extends { zh: string }>(
  words: readonly W[],
  saved: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
  today: string,
): W[] {
  return words.filter((w) => {
    const c = wordCard(w.zh, saved, cards);
    return !!c && c.due <= today;
  });
}

export function lessonProgress(
  lesson: HskLesson,
  ids: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
): LessonProgress {
  let saved = 0;
  let learned = 0;
  let touched = 0;
  for (const w of lesson.words) {
    if (ids.has(w.zh)) saved += 1;
    const c = wordCard(w.zh, ids, cards);
    if (c) touched += 1;
    if (c?.lastCorrect) learned += 1;
  }
  const total = lesson.words.length;
  const status: LessonStatus =
    learned === total ? 'complete' : saved > 0 || touched > 0 ? 'learning' : 'new';
  return { lessonId: lesson.id, total, saved, learned, status };
}

/** Where to resume: the first lesson that is not yet complete (null when all are). */
export function resumeLesson(
  lessons: readonly HskLesson[],
  ids: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
): HskLesson | null {
  return lessons.find((l) => lessonProgress(l, ids, cards).status !== 'complete') ?? null;
}

/** Due HSK review cards: cards of live words that came from this curriculum (tag `hsk3-l1`). */
export function dueHskCount(due: readonly ReviewCard[], hskItemIds: ReadonlySet<string>): number {
  return due.filter((c) => hskItemIds.has(c.vocabularyItemId)).length;
}

export function localDay(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** A retry-safe attempt: the id is deterministic per (round, position), so a replay never duplicates. */
export function lessonAttempt(i: {
  roundId: string;
  index: number;
  vocabularyItemId: string;
  correct: boolean;
  studyDate: string;
  responseMs: number;
}): QuizAttemptPayload {
  return {
    id: `att-${i.roundId}-${i.index}`,
    sessionId: i.roundId,
    vocabularyItemId: i.vocabularyItemId,
    skill: QUIZ_SKILL_MEANING,
    quizType: 'meaning_recognition',
    quizTypeVersion: 1,
    correct: i.correct,
    reason: i.correct ? 'match' : 'wrong_option',
    studyDate: i.studyDate,
    responseMs: Math.min(Math.max(0, Math.round(i.responseMs)), 3_600_000),
  };
}

/**
 * R3.2.2 — a retry-safe LISTENING attempt (skill `listening`, quiz type `audio_recognition`). It is
 * stored and synced through the same attempt pipeline as meaning answers but folds into the word's
 * separate listening card (D-007); it never touches the meaning card or lesson progress.
 */
export function listeningAttempt(i: {
  sessionId: string;
  index: number;
  vocabularyItemId: string;
  correct: boolean;
  studyDate: string;
  responseMs: number;
}): QuizAttemptPayload {
  return {
    id: `att-${i.sessionId}-${i.index}`,
    sessionId: i.sessionId,
    vocabularyItemId: i.vocabularyItemId,
    skill: 'listening',
    quizType: 'audio_recognition',
    quizTypeVersion: 1,
    correct: i.correct,
    reason: i.correct ? 'match' : 'wrong_option',
    studyDate: i.studyDate,
    responseMs: Math.min(Math.max(0, Math.round(i.responseMs)), 3_600_000),
  };
}

/** Words of `words` whose LISTENING card is due on/before `today` (never meaning cards). */
export function dueListeningWords<W extends { zh: string }>(
  words: readonly W[],
  saved: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
  today: string,
): W[] {
  return words.filter((w) => {
    const c = wordCard(w.zh, saved, cards, 'listening');
    return !!c && c.due <= today;
  });
}

/**
 * R3.2.3 — due listening targets in priority order: earliest due date first (most overdue), then
 * words last answered wrongly, then lesson order (deterministic). Only words whose LISTENING card
 * is due; meaning cards and not-due words never qualify.
 */
export function prioritizeDueListening<W extends { zh: string }>(
  words: readonly W[],
  saved: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
  today: string,
): W[] {
  const rows = words.flatMap((w, order) => {
    const c = wordCard(w.zh, saved, cards, 'listening');
    return c && c.due <= today ? [{ w, order, due: c.due, ok: c.lastCorrect }] : [];
  });
  rows.sort(
    (a, b) => a.due.localeCompare(b.due) || Number(a.ok) - Number(b.ok) || a.order - b.order,
  );
  return rows.map((r) => r.w);
}

/**
 * Practice queue: the lesson's words in order; a word answered wrongly is queued ONCE more at the
 * end (feedback + retry). Pure, so the session can be rebuilt from its answers.
 */
export function nextQueue(
  queue: readonly number[],
  answered: readonly { word: number; correct: boolean }[],
): number[] {
  const out = [...queue];
  const last = answered[answered.length - 1];
  if (last && !last.correct && out.filter((w) => w === last.word).length === 1) out.push(last.word);
  return out;
}

export type SaveStatus = 'saved' | 'saving' | 'failed';

/** Truthful local-save state: only `saved` when nothing is waiting and no write is in flight. */
export function saveStatus(unsaved: number, writes: number): SaveStatus {
  if (unsaved === 0 && writes === 0) return 'saved';
  return writes > 0 ? 'saving' : 'failed';
}

/**
 * Ordered, loss-free write-behind for lesson answers. Answers wait here until `recordAttempt`
 * has durably resolved for them: with no store yet (still opening), or after a failed write, they
 * stay queued in order and a later `drain()` resumes. Drains are serialised, so a late success
 * can never overtake or erase an earlier unsaved answer. `recordAttempt` is idempotent by id.
 */
export class AttemptBacklog {
  private items: QuizAttemptPayload[] = [];
  private tail: Promise<unknown> = Promise.resolve();
  private store: { recordAttempt(a: QuizAttemptPayload): Promise<unknown> } | null = null;
  private bound: object | null = null;
  setStore(store: { recordAttempt(a: QuizAttemptPayload): Promise<unknown> } | null) {
    // Account switch on a still-mounted screen: unsaved answers belong to the account whose store
    // they were first bound to and must never be written into another account's store.
    if (store && this.bound && store !== this.bound) this.items = [];
    if (store) this.bound = store;
    this.store = store;
  }
  get unsaved(): QuizAttemptPayload[] {
    return [...this.items];
  }
  push(list: readonly QuizAttemptPayload[]) {
    for (const a of list) if (!this.items.some((b) => b.id === a.id)) this.items.push(a);
  }
  /** Resolves with the answers still unsaved once everything queued before it has been tried. */
  drain(): Promise<QuizAttemptPayload[]> {
    const run = this.tail.then(async () => {
      const store = this.store;
      while (store && this.items.length > 0) {
        const head = this.items[0]!;
        try {
          await store.recordAttempt(head);
        } catch {
          break;
        }
        // The account may have changed while the write was in flight (backlog cleared/rebound):
        // only drop the answer this write was for, never an unrelated one.
        if (this.store !== store || this.items[0] !== head) break;
        this.items.shift();
      }
      return this.unsaved;
    });
    this.tail = run;
    return run;
  }
}
