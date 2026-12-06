import type { QuizAttemptPayload } from '@mandarin/contracts';
import { QUIZ_SKILL_MEANING, type ReviewCard } from '@mandarin/domain';
import type { HskLesson } from './level1';

/**
 * Learner progress for HSK 3.0 L1 lessons (R2-C). Nothing new is stored: progress is a projection of
 * the existing M3 review cards (which are themselves folds of synced `quiz_attempt` operations), so
 * it follows the account, syncs across devices and never leaks between accounts. A lesson counts as
 * complete only when every word of it is in the learner's dictionary AND its card's latest answer
 * was correct — merely opening a lesson or answering questions about words not saved does not count.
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

export function lessonProgress(
  lesson: HskLesson,
  ids: ReadonlyMap<string, string>,
  cards: readonly ReviewCard[],
): LessonProgress {
  const good = new Set(
    cards
      .filter((c) => c.skill === QUIZ_SKILL_MEANING && c.lastCorrect)
      .map((c) => c.vocabularyItemId),
  );
  const seen = new Set(
    cards.filter((c) => c.skill === QUIZ_SKILL_MEANING).map((c) => c.vocabularyItemId),
  );
  let saved = 0;
  let learned = 0;
  let touched = 0;
  for (const w of lesson.words) {
    const id = ids.get(w.zh);
    if (!id) continue;
    saved += 1;
    if (good.has(id)) learned += 1;
    if (seen.has(id)) touched += 1;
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
