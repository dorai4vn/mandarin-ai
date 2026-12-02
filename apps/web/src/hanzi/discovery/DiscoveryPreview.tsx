'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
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

/** Characters the app font (Noto Sans SC) does not cover → shown as code points, never as tofu. */
const NO_FONT: Record<string, string> = { 埊: 'U+57CA', 坔: 'U+5764', 兲: 'U+5170', 䒶: 'U+44B6' };
const NO_FONT_RE = new RegExp(`(${Object.keys(NO_FONT).join('|')})`, 'u');

/** Wraps CJK runs in HanziText so they use the zh-Hans font; uncovered variants become code points. */
function Zh({ children }: { children: string }) {
  return (
    <>
      {children.split(NO_FONT_RE).map((seg, k) =>
        k % 2 === 1 ? (
          <span key={k} className="font-mono text-[0.9em]" data-testid="discovery-codepoint">
            {NO_FONT[seg]}
          </span>
        ) : (
          seg
            .split(/([\u3400-\u9fff\u{20000}-\u{2fa1f}]+)/u)
            .map((part, i) => (i % 2 === 1 ? <HanziText key={i}>{part}</HanziText> : part))
        ),
      )}
    </>
  );
}

const MISSING = CHAPTER_01.chars.flatMap((ch) =>
  ch.stops
    .filter((s) => s.url?.includes('commons.wikimedia.org') && !s.asset)
    .map((s) => ({ glyph: ch.glyph, label: s.label, url: s.url! })),
);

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

/** Historical-glyph layer only. Illustration art is a separate layer (see ArtFigure). */
function GlyphTile({ stop, size }: { stop: DiscoveryStop; size: 'sm' | 'lg' }) {
  const [failed, setFailed] = useState(false);
  const box = size === 'lg' ? 'h-48 md:h-56' : 'h-20';
  const big = size === 'lg' ? 'text-[120px]' : 'text-[44px]';
  let kind: 'image' | 'font' | 'codepoint' | 'pending' = 'pending';
  if (stop.asset && !failed) kind = 'image';
  else if (stop.text) kind = 'font';
  else if (stop.codepoint) kind = 'codepoint';
  return (
    <div
      className={`flex ${box} w-full items-center justify-center overflow-hidden rounded-xl border ${
        kind === 'pending' || kind === 'codepoint'
          ? 'border-dashed border-line-strong'
          : 'border-line'
      } bg-sunken`}
      data-testid="discovery-glyph"
      data-kind={kind}
    >
      {kind === 'image' && (
        // eslint-disable-next-line @next/next/no-img-element -- reviewed local SVG, intrinsic size unknown
        <img
          src={stop.asset}
          alt=""
          className="h-full w-full object-contain p-3 dark:invert"
          onError={() => setFailed(true)}
        />
      )}
      {kind === 'font' && (
        <HanziText className={`${big} leading-none text-fg`} aria-hidden="true">
          {stop.text}
        </HanziText>
      )}
      {kind === 'codepoint' && (
        <p className="px-2 text-center">
          <span className={`block font-mono ${size === 'lg' ? 'text-3xl' : 'text-base'} text-fg`}>
            {stop.codepoint}
          </span>
          {size === 'lg' && (
            <span className="mt-1 block text-xs text-fg-subtle">
              Chưa có phông xác nhận hỗ trợ ký tự này — không hiển thị để tránh ô vuông lỗi.
            </span>
          )}
        </p>
      )}
      {kind === 'pending' && (
        <p className="px-3 text-center text-xs text-fg-subtle">
          Chưa có tệp SVG
          {size === 'lg' && (
            <span className="mt-1 block">
              Hình sẽ hiện sau khi tệp được cấp và duyệt (xem danh sách tệp cần ở đầu trang).
            </span>
          )}
        </p>
      )}
    </div>
  );
}

function StopPanel({ stop, n, total }: { stop: DiscoveryStop; n: number; total: number }) {
  return (
    <div
      role="tabpanel"
      id={`discovery-panel`}
      aria-label={`Điểm ${n}/${total}: ${stop.label}`}
      data-testid="discovery-stop-panel"
      className="mt-3 rounded-2xl border border-line bg-surface p-3 md:grid md:grid-cols-[18rem_1fr] md:gap-5 md:p-4"
    >
      <GlyphTile stop={stop} size="lg" />
      <div className="mt-3 md:mt-0">
        <p className="text-xs font-medium text-fg-subtle">
          {n}/{total}
        </p>
        <h4 className="text-lg font-semibold text-fg">
          <Zh>{stop.label}</Zh>
        </h4>
        <p className="mt-1 text-fg-muted">
          <Zh>{stop.caption}</Zh>
        </p>
        {stop.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {stop.tags.map((t) => (
              <TagChip key={t} tag={t} />
            ))}
          </div>
        )}
        <details className="mt-3 text-sm" data-testid="discovery-source-details">
          <summary className="min-h-[44px] cursor-pointer py-2 font-medium text-fg-muted focus-visible:outline-2 focus-visible:outline-focus">
            Nguồn &amp; ghi chú{stop.reg ? ` (${stop.reg})` : ''}
          </summary>
          <p className="text-fg-subtle" data-testid="discovery-source">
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
        </details>
      </div>
    </div>
  );
}

/** Roving-tabindex tablist: ←/→/Home/End move selection; scroll-snap on mobile; smooth only if motion allowed. */
function Timeline({ c }: { c: DiscoveryChar }) {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = c.stops.length;
  const go = (k: number) => {
    setI(k);
    const el = refs.current[k];
    el?.focus();
    el?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, number> = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i + n - 1) % n,
      Home: 0,
      End: n - 1,
    };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key]!);
    }
  };
  return (
    <>
      <div
        role="tablist"
        aria-label={`Dòng thời gian của ${c.glyph}`}
        data-testid="discovery-timeline"
        data-count={n}
        className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 motion-safe:scroll-smooth md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0"
      >
        {c.stops.map((s, k) => (
          <button
            key={s.label}
            ref={(el) => {
              refs.current[k] = el;
            }}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-controls="discovery-panel"
            tabIndex={k === i ? 0 : -1}
            data-testid={`discovery-stop-${k + 1}`}
            aria-label={`${c.glyph}: điểm ${k + 1}/${n}, ${s.label}`}
            onClick={() => go(k)}
            onKeyDown={onKey}
            className={`w-[8.5rem] shrink-0 snap-center rounded-2xl border-2 bg-surface p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:w-auto ${
              k === i ? 'border-primary' : 'border-line'
            }`}
          >
            <GlyphTile stop={s} size="sm" />
            <span className="mt-2 block text-xs font-semibold leading-tight text-fg">
              <Zh>{s.label}</Zh>
            </span>
          </button>
        ))}
      </div>
      <StopPanel stop={c.stops[i]!} n={i + 1} total={n} />
    </>
  );
}

function ArtFigure({ art }: { art: NonNullable<DiscoveryChar['art']> }) {
  return (
    <figure
      className="mt-4 flex items-center gap-3 rounded-2xl border border-line p-3"
      data-testid="discovery-art"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- existing local candidate art */}
      <img
        src={art.src}
        alt={art.alt}
        width={96}
        height={96}
        className="h-24 w-24 rounded-xl object-cover"
        loading="lazy"
      />
      <figcaption className="text-xs text-fg-muted">
        <strong className="block text-fg">Lớp tranh minh hoạ</strong>
        {art.note}
      </figcaption>
    </figure>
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
      {c.art && <ArtFigure art={c.art} />}

      <h3 className="mt-6 text-lg font-semibold text-fg">5 điểm dừng lịch sử</h3>
      <p className="text-sm text-fg-muted">
        Các dạng có thể chồng lấn thời gian; không phải chuỗi sinh ra nhau.
      </p>
      <Timeline c={c} />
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
      <p className="mb-4 text-xs text-fg-subtle" data-testid="discovery-preview-banner">
        Bản xem trước để duyệt (R1-B) · mọi điểm dừng là ứng viên · chi tiết ở mục “Dành cho người
        duyệt” cuối trang.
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

      <details
        className="mt-10 rounded-2xl border border-line p-4"
        data-testid="discovery-checklist"
      >
        <summary className="min-h-[44px] cursor-pointer py-2 text-base font-semibold text-fg focus-visible:outline-2 focus-visible:outline-focus">
          Dành cho người duyệt (không chặn bản xem trước)
        </summary>
        <h4 className="mt-2 text-sm font-semibold text-fg">Tệp SVG còn thiếu ({MISSING.length})</h4>
        <ul className="mt-1 space-y-1 text-xs text-fg-muted" data-testid="discovery-missing">
          {MISSING.map((m) => (
            <li key={m.url}>
              {m.glyph} · {m.label} ·{' '}
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link underline"
              >
                {m.url.replace('https://commons.wikimedia.org/wiki/', '')}
              </a>
            </li>
          ))}
        </ul>
        <h4 className="mt-3 text-sm font-semibold text-fg">Danh sách kiểm phát hành</h4>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-fg-muted">
          {RELEASE_CHECKLIST.map((x) => (
            <li key={x}>
              <Zh>{x}</Zh>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
