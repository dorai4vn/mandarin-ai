'use client';
import { useRef, useState } from 'react';
import { HanziText, Pinyin } from '@/components/Hanzi';
import { PageHeader } from '@/components/ui';
import {
  CHAPTER_01,
  RELEASE_CHECKLIST,
  TAG_LABEL,
  type DiscoveryChar,
  type DiscoveryStop,
  type StopTag,
} from './chapter01';

/** Wraps CJK runs in HanziText so they use the zh-Hans font (otherwise they render as tofu). */
function Zh({ children }: { children: string }) {
  return (
    <>
      {children
        .split(/([\u3400-\u9fff\u{20000}-\u{2fa1f}]+)/u)
        .map((part, i) => (i % 2 === 1 ? <HanziText key={i}>{part}</HanziText> : part))}
    </>
  );
}

const TONES = ['bg-study-blue', 'bg-study-lavender', 'bg-study-mint', 'bg-study-blue'] as const;

function TagChip({ tag }: { tag: StopTag }) {
  const warn = tag === 'uncertain' || tag === 'font-pending';
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
        warn ? 'bg-warning-subtle text-warning-text' : 'bg-subtle text-fg-muted'
      }`}
    >
      {TAG_LABEL[tag]}
    </span>
  );
}

/** Historical-glyph layer only. Illustration art (R1-A4) is a separate layer and is not rendered here. */
function GlyphTile({ stop }: { stop: DiscoveryStop }) {
  const hasText = Boolean(stop.text);
  return (
    <div
      className={`flex h-24 w-full items-center justify-center rounded-xl border ${
        hasText ? 'border-line bg-sunken' : 'border-dashed border-line-strong bg-sunken'
      }`}
      data-testid="discovery-glyph"
      data-kind={hasText ? 'font' : 'image-not-loaded'}
    >
      {hasText ? (
        <HanziText className="text-[56px] leading-none text-fg" aria-hidden="true">
          {stop.text}
        </HanziText>
      ) : (
        <p className="px-3 text-center text-xs text-fg-subtle">
          Hình SVG chưa nạp ·<span className="text-fg-muted">chờ duyệt</span>
        </p>
      )}
    </div>
  );
}

function StopCard({
  stop,
  n,
  total,
  glyph,
}: {
  stop: DiscoveryStop;
  n: number;
  total: number;
  glyph: string;
}) {
  return (
    <li
      className="w-[15.5rem] shrink-0 snap-center rounded-2xl border border-line bg-surface p-3 md:w-auto"
      data-testid={`discovery-stop-${n}`}
      aria-label={`${glyph}: điểm ${n}/${total}, ${stop.label}`}
    >
      <GlyphTile stop={stop} />
      <p className="mt-3 text-xs font-medium text-fg-subtle">
        {n}/{total}
      </p>
      <h4 className="text-base font-semibold text-fg">
        <Zh>{stop.label}</Zh>
      </h4>
      <p className="mt-1 text-sm text-fg-muted">
        <Zh>{stop.caption}</Zh>
      </p>
      {stop.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {stop.tags.map((t) => (
            <TagChip key={t} tag={t} />
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-fg-subtle" data-testid="discovery-source">
        <span className="font-medium text-fg-muted">Nguồn{stop.reg ? ` ${stop.reg}` : ''}: </span>
        <Zh>{stop.source}</Zh>
        {stop.url && (
          <>
            {' '}
            <a
              href={stop.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link underline underline-offset-2"
            >
              Mở nguồn<span className="sr-only"> ({stop.label}, tab mới)</span>
            </a>
          </>
        )}
      </p>
    </li>
  );
}

function CharDetail({ c }: { c: DiscoveryChar }) {
  return (
    <section
      aria-labelledby={`discovery-h-${c.glyph}`}
      data-testid="discovery-detail"
      data-glyph={c.glyph}
      className="min-w-0"
    >
      <div className="flex items-center gap-4">
        <HanziText
          className="text-[88px] leading-none text-fg md:text-[112px]"
          data-testid="discovery-big-glyph"
          aria-hidden="true"
        >
          {c.glyph}
        </HanziText>
        <div className="min-w-0">
          <h2 id={`discovery-h-${c.glyph}`} className="text-2xl font-bold text-fg">
            <HanziText>{c.glyph}</HanziText> · <Pinyin>{c.pinyin}</Pinyin>
          </h2>
          <p className="text-fg-muted">{c.meaning}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-primary-subtle p-4" data-testid="discovery-story">
        <h3 className="text-sm font-semibold text-primary-strong">Câu chuyện</h3>
        <p className="mt-1 max-w-prose text-fg">
          <Zh>{c.story}</Zh>
        </p>
        <p className="mt-2 text-xs text-fg-muted">
          Nguồn: <Zh>{c.storySource}</Zh> · bản nháp, chờ chủ dự án duyệt.
        </p>
      </div>

      <h3 className="mt-6 text-lg font-semibold text-fg">5 điểm dừng lịch sử</h3>
      <p className="text-sm text-fg-muted">
        Các dạng có thể chồng lấn thời gian; không phải chuỗi sinh ra nhau.
      </p>
      <ol
        data-testid="discovery-timeline"
        aria-label={`Dòng thời gian của ${c.glyph}`}
        tabIndex={0}
        className="relative -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 motion-safe:scroll-smooth md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0"
      >
        {c.stops.map((s, i) => (
          <StopCard key={s.label} stop={s} n={i + 1} total={c.stops.length} glyph={c.glyph} />
        ))}
      </ol>
      {c.caution && (
        <p className="mt-2 text-sm text-fg-muted">
          <Zh>{c.caution}</Zh>
        </p>
      )}
    </section>
  );
}

export function DiscoveryPreview() {
  const [sel, setSel] = useState(0);
  const detail = useRef<HTMLDivElement>(null);
  const chars = CHAPTER_01.chars;
  const c = chars[sel]!;
  return (
    <div data-testid="discovery-preview" className="min-w-0 max-w-full">
      <PageHeader
        eyebrow="Khám phá lịch sử Hán tự · Chương 01"
        title={CHAPTER_01.title}
        lead={CHAPTER_01.lead}
      />
      <p
        className="mb-5 rounded-xl border border-line-strong bg-warning-subtle p-3 text-sm text-warning-text"
        data-testid="discovery-preview-banner"
      >
        <strong>Bản xem trước để duyệt (R1-B).</strong> Mọi điểm dừng là ứng viên; chưa tải hay
        duyệt hình SVG nào. Không có tranh minh hoạ ở đây — lớp tranh là việc riêng (R1-A4).
      </p>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Bốn chữ của chương">
        {chars.map((ch, i) => (
          <li key={ch.glyph}>
            <button
              type="button"
              data-testid={`discovery-card-${ch.glyph}`}
              aria-pressed={i === sel}
              aria-label={`${ch.glyph}, ${ch.pinyin}, ${ch.meaning}`}
              onClick={() => {
                setSel(i);
                detail.current?.scrollIntoView({
                  block: 'start',
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'auto'
                    : 'smooth',
                });
              }}
              className={`${TONES[i]} flex min-h-[44px] w-full flex-col items-center rounded-2xl border-2 px-3 py-4 text-center motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                i === sel ? 'border-primary' : 'border-transparent'
              }`}
            >
              <HanziText className="text-[56px] leading-none text-fg" aria-hidden="true">
                {ch.glyph}
              </HanziText>
              <span className="mt-2 text-sm font-semibold text-fg">
                <Pinyin>{ch.pinyin}</Pinyin>
              </span>
              <span className="text-xs text-fg-muted">{ch.meaning}</span>
            </button>
          </li>
        ))}
      </ul>

      <div ref={detail} className="mt-8 min-w-0 scroll-mt-4">
        <CharDetail key={c.glyph} c={c} />
      </div>

      <section
        className="mt-10 rounded-2xl border border-line p-4"
        data-testid="discovery-checklist"
      >
        <h3 className="text-base font-semibold text-fg">
          Danh sách kiểm phát hành (chưa chặn bản xem trước)
        </h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-fg-muted">
          {RELEASE_CHECKLIST.map((x) => (
            <li key={x}>
              <Zh>{x}</Zh>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
