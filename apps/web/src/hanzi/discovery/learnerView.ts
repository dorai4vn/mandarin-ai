/**
 * Learner presentation helpers for Hanzi Discovery.
 *
 * The data modules carry full review/audit metadata (rights notes, hashes, issue references, owner-approval
 * wording). The learner tab must show only concise factual attribution, so every learner-visible string goes
 * through this module. The complete metadata stays in the data files, the lab route and docs/artifacts.
 * Honest uncertainty (redraw, dictionary variant, disputed dating) is kept; review-process wording is dropped.
 */
import type { DiscoveryArt } from './artwork';
import type { DiscoveryChar, DiscoveryStop } from './chapter01';

/** Sentences that only describe the review process, never the glyph or its source. */
const REVIEW_SENTENCE =
  /R1-[A-B]\d*|issue #|chủ dự án|điều phối viên|chưa duyệt|chưa kiểm|chưa xác (nhận|minh)|chưa liên hệ|ngoại lệ|chặn phát hành|giữ riêng|Thay cho dạng|Giấy phép phông|SHA-?[0-9]|ứng viên|bản nháp|Mở lại|cần xác nhận độc lập|danh sách kiểm|CHƯA/;

/** Parenthetical review remarks, e.g. "(chưa liên hệ chủ dữ liệu gốc)". */
const REVIEW_PAREN = /\s*\([^()]*(chưa|chủ dự án|issue #|R1-)[^()]*\)/gi;

const JGW_RE = /^JGW glyph \d+/;
const FONT_RE = /^Phông app/;

function clean(text: string): string {
  const sentences = text
    .replace(REVIEW_PAREN, '')
    .split(/(?<=[.;])\s+/)
    .map((s) => s.trim())
    .filter((s) => s && !REVIEW_SENTENCE.test(s));
  return sentences
    .join(' ')
    .replace(/\s*·\s*(·\s*)+/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Compact factual source line for a stop (no review/approval metadata). */
export function learnerStopSource(stop: DiscoveryStop): string {
  const s = stop.source;
  if (FONT_RE.test(s)) return 'Chữ chuẩn trong phông của ứng dụng (Noto Sans SC).';
  if (JGW_RE.test(s)) {
    return 'Bộ dữ liệu giáp cốt JGW (Li Qing-sheng & Bian Yu-lin, 2026, CC BY 4.0, doi:10.5281/zenodo.22467946). Dạng chuẩn hoá của bộ dữ liệu, không phải ảnh dập một mảnh xương cụ thể.';
  }
  const stele = /〈([^〉]+)〉/.exec(s);
  if (s.startsWith('漢隸字源') && stele) {
    return `漢隸字源 (婁機, Nam Tống), chữ chép từ 〈${stele[1]}〉; vector hoá bởi PacmanD trên Wikimedia Commons (public domain). Là bản chép trong sách, không phải ảnh bia gốc.`;
  }
  return clean(s);
}

/** "CUHK, mục 天" — the CUHK entry is rebuilt from the character; never shows coordinator/issue wording. */
export function learnerStorySource(c: DiscoveryChar): string {
  const m = /^CUHK[^,]*,\s*mục\s*(\S+?)(;|$)/.exec(c.storySource);
  const extra = /;\s*(.+)$/.exec(c.storySource)?.[1];
  const base = `CUHK, mục ${m?.[1] ?? c.glyph}`;
  return extra && !REVIEW_SENTENCE.test(extra) ? `${base}; ${extra}` : base;
}

/** Learner caption for the illustration layer; no pipeline/approval wording. */
export function learnerArtCaption(art: DiscoveryArt): { title: string; note: string } | null {
  if (art.kind === 'none') return null;
  const rel = /^Tranh của từ (\S+ \([^)]+\))/.exec(art.note);
  if (art.kind === 'related' && rel) {
    return {
      title: `Tranh minh hoạ từ ${rel[1]}`,
      note: 'Liên quan về nghĩa, không phải chính chữ này.',
    };
  }
  return {
    title: 'Tranh minh hoạ',
    note: 'Minh hoạ nghĩa, không phải chữ cổ hay bằng chứng lịch sử.',
  };
}

/** Chapter lead without review wording. */
export function learnerLead(lead: string): string {
  return lead.replace(/\s*\(ứng viên\)/gi, '');
}
