import { createDefaultQuizTypeRegistry } from '@mandarin/domain';
import type { ListenQuestion } from './listening';

const registry = createDefaultQuizTypeRegistry();
const grader = registry.get('audio_recognition')!;

/** Grades through the shared choice registry (skill: listening). */
export function gradeListening(q: ListenQuestion, optionId: string): boolean {
  const answer = grader.parseAnswer({ optionId });
  return grader.grade({ correctOptionId: q.correctOptionId }, answer).correct;
}

export interface SessionState {
  questions: ListenQuestion[];
  /** Queue of question indexes still to show: first pass, then one retry of misses. */
  queue: number[];
  pos: number;
  phase: 'first' | 'retry' | 'done';
  /** Option picked for the current question; null = unanswered. */
  picked: string | null;
  /** Audio finished playing successfully for the current question. */
  audioReady: boolean;
  firstCorrect: number;
  firstTotal: number;
  /** Indexes missed on the first attempt. */
  missed: number[];
  retryCorrect: number;
}

export type SessionAction =
  { type: 'audio-done' } | { type: 'answer'; optionId: string } | { type: 'next' };

export function startSession(questions: ListenQuestion[]): SessionState {
  return {
    questions,
    queue: questions.map((_, i) => i),
    pos: 0,
    phase: questions.length ? 'first' : 'done',
    picked: null,
    audioReady: false,
    firstCorrect: 0,
    firstTotal: 0,
    missed: [],
    retryCorrect: 0,
  };
}

export function reduce(s: SessionState, a: SessionAction): SessionState {
  if (s.phase === 'done') return s;
  const cur = s.questions[s.queue[s.pos]!]!;
  switch (a.type) {
    case 'audio-done':
      return s.audioReady || s.picked ? s : { ...s, audioReady: true };
    case 'answer': {
      // Synchronous duplicate guard + no grading before audio finished successfully.
      if (s.picked !== null || !s.audioReady) return s;
      if (!cur.options.some((o) => o.id === a.optionId)) return s;
      const ok = gradeListening(cur, a.optionId);
      const idx = s.queue[s.pos]!;
      if (s.phase === 'first') {
        return {
          ...s,
          picked: a.optionId,
          firstTotal: s.firstTotal + 1,
          firstCorrect: s.firstCorrect + (ok ? 1 : 0),
          missed: ok ? s.missed : [...s.missed, idx],
        };
      }
      return { ...s, picked: a.optionId, retryCorrect: s.retryCorrect + (ok ? 1 : 0) };
    }
    case 'next': {
      if (s.picked === null) return s;
      const base = { ...s, picked: null, audioReady: false };
      if (s.pos + 1 < s.queue.length) return { ...base, pos: s.pos + 1 };
      if (s.phase === 'first' && s.missed.length > 0) {
        return { ...base, phase: 'retry', queue: s.missed, pos: 0 };
      }
      return { ...base, phase: 'done' };
    }
  }
}
