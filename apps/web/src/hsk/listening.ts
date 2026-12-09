import type { HskLesson, HskWord } from './level1';

/**
 * R3.2.1 — lesson-local listening practice: pure question generation. Session-only (nothing persisted).
 * Not an official exam format. Questions are graded by the shared `audio_recognition` choice grader.
 */
export type ListenMode = 'hanzi' | 'meaning' | 'pinyin';
export const LISTEN_MODES: readonly ListenMode[] = ['hanzi', 'meaning', 'pinyin'];
export const MAX_ROUND = 10;

export interface ListenOption {
  /** Opaque, position-based id: carries no information about correctness. */
  id: string;
  label: string;
  /** Present for pinyin/hanzi/meaning display: the label is the visible text. */
}
export interface ListenQuestion {
  key: string;
  mode: ListenMode;
  word: HskWord;
  options: ListenOption[];
  correctOptionId: string;
}

const TONE: Record<string, [string, number]> = {};
for (const [base, marks] of Object.entries({
  a: 'āáǎà',
  e: 'ēéěè',
  i: 'īíǐì',
  o: 'ōóǒò',
  u: 'ūúǔù',
  ü: 'ǖǘǚǜ',
})) {
  [...marks].forEach((m, i) => (TONE[m] = [base, i + 1]));
}

/** Key keeping the tone of every syllable (marks stay in place), spaces/case removed. */
export function normPinyin(p: string): string {
  return pinyinKey(p);
}
function pinyinKey(p: string): string {
  return p
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s'’\-·]/g, '')
    .replace(/v/g, 'ü');
}

const THIRD = /[ǎěǐǒǔǚ]/g;
const AMBIGUOUS_ZH = /[不一]|[…～~/／]|[\p{P}]/u;

/** Conservative: words whose spoken form may differ from the written pinyin or have several readings. */
export function isAmbiguousWord(w: HskWord): boolean {
  if (!w.zh || !w.pinyin || !w.vi) return true;
  if (AMBIGUOUS_ZH.test(w.zh)) return true;
  if (/[/／,;，；…()（）]/.test(w.pinyin)) return true;
  if (/[?？]/.test(w.zh)) return true;
  // two adjacent third tones (e.g. nǐ hǎo): third-tone sandhi → spoken form differs from the written one
  const sylls = w.pinyin.trim().split(/\s+/);
  for (let i = 0; i + 1 < sylls.length; i++) {
    if (sylls[i]!.match(THIRD) && sylls[i + 1]!.match(THIRD)) return true;
  }
  // multi-syllable word written as one token with two third tones
  if ((w.pinyin.match(THIRD) ?? []).length > 1 && sylls.length === 1) return true;
  // polyphonic characters with several common readings
  if (/[了的得地着行重长还都为发]/.test(w.zh)) return true;
  return false;
}

const normVi = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s.,;:!?'"()–—-]+/g, ' ')
    .trim();

/** Meaning parts split on ';' / ',' so "mời; xin" overlaps "xin". */
function viParts(s: string): string[] {
  return s.split(/[;,/]/).map(normVi).filter(Boolean);
}
const viOverlap = (a: string, b: string) => {
  const pa = viParts(a);
  const pb = viParts(b);
  return pa.some((x) => pb.includes(x));
};

export function eligibleWords(words: readonly HskWord[]): HskWord[] {
  const seen = new Set<string>();
  const out: HskWord[] = [];
  for (const w of words) {
    if (seen.has(w.zh) || isAmbiguousWord(w)) continue;
    seen.add(w.zh);
    out.push(w);
  }
  return out;
}

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(arr: readonly T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const label = (w: HskWord, m: ListenMode) =>
  m === 'hanzi' ? w.zh : m === 'meaning' ? w.vi : w.pinyin;

/** True when `d` must not appear next to `w`: same sound, same label, or overlapping meaning. */
function conflicts(w: HskWord, d: HskWord, mode: ListenMode): boolean {
  if (d.zh === w.zh) return true;
  if (pinyinKey(d.pinyin) === pinyinKey(w.pinyin)) return true; // homophone (tones included)
  // toneless-identical sounds are also hard to tell apart by ear in hanzi/meaning modes
  if (mode !== 'pinyin' && stripTones(d.pinyin) === stripTones(w.pinyin)) return true;
  if (viOverlap(d.vi, w.vi)) return true;
  return false;
}
function stripTones(p: string): string {
  return pinyinKey(p)
    .replace(/[āáǎà]/g, 'a')
    .replace(/[ēéěè]/g, 'e')
    .replace(/[īíǐì]/g, 'i')
    .replace(/[ōóǒò]/g, 'o')
    .replace(/[ūúǔù]/g, 'u')
    .replace(/[ǖǘǚǜ]/g, 'ü');
}

export interface BuildOptions {
  seed: string;
  /** Modes in use; questions rotate through them deterministically. */
  modes?: readonly ListenMode[];
  max?: number;
  /**
   * R3.2.3 due mode: ONLY these (lesson) words may be targets, kept in the given order (no shuffle).
   * Not-due lesson words and the wider pool can still serve as distractors.
   */
  targets?: readonly HskWord[];
}
export interface BuildResult {
  questions: ListenQuestion[];
  /** Eligible words that could not get ≥2 valid options. */
  skipped: number;
  eligible: number;
}

/** Builds one round. Distractors: lesson pool first, then the wider HSK pool. No invented options. */
export function buildListeningRound(
  lesson: HskLesson,
  hskPool: readonly HskWord[],
  opts: BuildOptions,
): BuildResult {
  const modes = opts.modes && opts.modes.length ? opts.modes : LISTEN_MODES;
  const rand = rng(hashSeed(`${opts.seed}|${lesson.id}`));
  const own = eligibleWords(lesson.words);
  const lessonPool = own;
  const widePool = eligibleWords(hskPool).filter((x) => !own.some((o) => o.zh === x.zh));
  const ownKeys = new Set(own.map((o) => o.zh));
  const targets = opts.targets
    ? eligibleWords(opts.targets).filter((t) => ownKeys.has(t.zh))
    : shuffle(own, rand);
  const max = opts.max ?? MAX_ROUND;
  const questions: ListenQuestion[] = [];
  let skipped = 0;
  for (const word of targets) {
    // Targets without a valid distractor are skipped; later eligible ones backfill up to the cap.
    if (questions.length >= max) break;
    const mode = modes[questions.length % modes.length]!;
    const chosen: HskWord[] = [];
    const labels = new Set([normVi(label(word, mode))]);
    for (const pool of [lessonPool, widePool]) {
      for (const d of shuffle(pool, rand)) {
        if (chosen.length >= 3) break;
        if (conflicts(word, d, mode) || chosen.some((c) => conflicts(c, d, mode))) continue;
        const l = normVi(label(d, mode));
        if (labels.has(l)) continue;
        labels.add(l);
        chosen.push(d);
      }
    }
    if (chosen.length < 1) {
      skipped += 1;
      continue;
    }
    const opts2 = shuffle([word, ...chosen], rand);
    const options = opts2.map((x, k) => ({ id: `o${k}`, label: label(x, mode) }));
    questions.push({
      key: `${lesson.id}:${word.zh}:${mode}`,
      mode,
      word,
      options,
      correctOptionId: options[opts2.indexOf(word)]!.id,
    });
  }
  return { questions, skipped, eligible: own.length };
}
