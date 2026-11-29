import approval from './learningApproval.json';
import { BEGINNER, activeChars, type BeginnerChar } from './beginner200';
import type { ArtOverlayKind } from './ArtOverlay';
import { REMEDIATION_BY_HANZI, type Remediation } from './artworkRemediation';

/**
 * Shared learner-facing resolver (M3.5 release fix). For each of the 246 active characters it
 * returns the ONE accepted representation recorded in learningApproval.json:
 *  - image / image-caption: the accepted original image (193 + 1 retained with caption);
 *  - contextual / counting / contrast: deterministic remediation (the 52 non-recommended original
 *    images are never resolved here, so they never reach the learning DOM).
 * Originals and the audit ledger stay untouched and are only reachable from the audit route.
 */
export type LearningRepresentation =
  'image' | 'image-caption' | 'contextual' | 'counting' | 'contrast';

interface ApprovalEntry {
  hanzi: string;
  representation: LearningRepresentation;
  image: string | null;
  /** Learner-facing caption (image-caption only). */
  captionVi?: string;
  /** M3.5 final r2 replacement candidate (text-free image; text is a deterministic overlay). */
  replacement?: {
    file: string;
    sha256: string;
    runId: string;
    overlay: ArtOverlayKind;
    qc: 'candidate-pass' | 'held';
    note?: string;
    /** r3 only: the held r2 asset this replaces (kept on disk for audit). */
    supersedes?: { file: string; sha256: string; runId: string; qc: string; note?: string };
  };
}

export interface LearningVisual {
  char: BeginnerChar;
  representation: LearningRepresentation;
  /** Present only for image / image-caption. */
  imageSrc: string | null;
  /** QC-passed r2 replacement image (never an original); null when held or not applicable. */
  replacementSrc: string | null;
  overlay: ArtOverlayKind | null;
  remediation: Remediation | null;
  captionVi: string | null;
}

const R3_HANZI = new Set(['租', '昨', '宜']);
const IMAGE_FILE = /^[a-z0-9-]+\.webp$/;

const ENTRIES = (approval as { entries: ApprovalEntry[] }).entries;
const BY_HANZI = new Map(ENTRIES.map((e) => [e.hanzi, e]));
const CHAR_BY_HANZI = new Map(activeChars(BEGINNER).map((c) => [c.hanzi, c]));

/** Clean educational labels (no audit verdicts, no technical rationale). */
export const REPRESENTATION_LABEL: Record<LearningRepresentation, string> = {
  image: 'Hình gợi nhớ',
  'image-caption': 'Hình gợi nhớ',
  contextual: 'Câu ví dụ',
  counting: 'Đếm số',
  contrast: 'So sánh',
};

export function resolveLearningVisual(hanzi: string): LearningVisual | null {
  const e = BY_HANZI.get(hanzi);
  const char = CHAR_BY_HANZI.get(hanzi);
  if (!e || !char) return null;
  const hasImage = e.representation === 'image' || e.representation === 'image-caption';
  if (hasImage && (!e.image || !IMAGE_FILE.test(e.image) || e.image !== char.artwork.file))
    return null;
  if (!hasImage && e.image !== null) return null;
  const r = e.replacement;
  if (r && (hasImage || !IMAGE_FILE.test(r.file) || !r.file.match(/-r[23]\.webp$/))) return null;
  // r3 is only valid for the three owner-approved held replacements.
  if (r && r.file.endsWith('-r3.webp') && !R3_HANZI.has(hanzi)) return null;
  const useR2 = !!r && r.qc === 'candidate-pass';
  const remediation = REMEDIATION_BY_HANZI.get(hanzi) ?? null;
  return {
    char,
    representation: e.representation,
    imageSrc: hasImage ? `/mnemonic-candidates/${e.image}` : null,
    replacementSrc: useR2 ? `/mnemonic-candidates/${r!.file}` : null,
    overlay: useR2 ? r!.overlay : null,
    remediation,
    captionVi: e.representation === 'image-caption' ? (e.captionVi ?? null) : null,
  };
}

export const hasLearningVisual = (hanzi: string): boolean => resolveLearningVisual(hanzi) !== null;

/** All active characters in syllabus source order. */
export function learningList(): LearningVisual[] {
  return [...activeChars(BEGINNER)]
    .sort((a, b) => (a.sourceOrder ?? 0) - (b.sourceOrder ?? 0))
    .map((c) => resolveLearningVisual(c.hanzi))
    .filter((v): v is LearningVisual => v !== null);
}

export function learningStats() {
  const list = learningList();
  const n = (r: LearningRepresentation) => list.filter((v) => v.representation === r).length;
  return {
    total: list.length,
    image: n('image'),
    imageCaption: n('image-caption'),
    contextual: n('contextual'),
    counting: n('counting'),
    contrast: n('contrast'),
    withOriginalImage: list.filter((v) => v.imageSrc).length,
    replacementImages: list.filter((v) => v.replacementSrc).length,
    remediation: list.length - n('image'),
  };
}
