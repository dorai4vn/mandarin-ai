'use client';
import {
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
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
import { ARTWORK, ART_BASE, type DiscoveryArt } from './artwork';
import {
  learnerArtCaption,
  learnerLead,
  learnerStopSource,
  learnerStorySource,
} from './learnerView';
import v from './variants.module.css';

/**
 * Browsers never start a mouse text-selection inside a native <button>, so cards and timeline stops
 * (which carry the Hanzi, pinyin, meaning and stop label) are focusable div widgets with the same ARIA
 * and keyboard behaviour. A press-drag-release (text selection) must not trigger the action.
 */
type Pt = { x: number; y: number };
/**
 * Per-widget press guard (no module-global state). A press-drag-release whose pointer travelled >4px is a
 * text selection, not a click. State is cleared on every click, cancel and leave so stale coordinates can
 * never suppress a later click, and clicks with `detail === 0` (keyboard / assistive tech / synthetic
 * `el.click()`) always activate.
 */
function usePressGuard(act: () => void) {
  const down = useRef<Pt | null>(null);
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      down.current = { x: e.clientX, y: e.clientY };
    },
    onPointerCancel: () => {
      down.current = null;
    },
    onClick: (e: MouseEvent<HTMLElement>) => {
      const d = down.current;
      down.current = null; // reset on every activation attempt
      const dragged = e.detail > 0 && !!d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4;
      if (!dragged) act();
    },
  };
}
/** Focusable div widget with its own press guard (hooks cannot run inside .map). */
function PressWidget({
  onAct,
  children,
  ...rest
}: { onAct: () => void; children: ReactNode } & Omit<
  HTMLAttributes<HTMLDivElement>,
  'onClick' | 'onPointerDown' | 'onPointerCancel'
> & { ref?: Ref<HTMLDivElement>; 'data-k'?: number; 'data-testid'?: string }) {
  const press = usePressGuard(onAct);
  return (
    <div {...rest} {...press}>
      {children}
    </div>
  );
}
/** Enter/Space activate, like a button. */
const activateKey = (e: KeyboardEvent<HTMLElement>, act: () => void) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    act();
  }
};

/** Unified review navigation across the three approved chapters (12 characters). */
export const CHAPTER_NAV = [
  { num: '01', title: 'Thiên địa', glyphs: '天 地 日 月' },
  { num: '02', title: 'Nhân sinh', glyphs: '人 父 母 子' },
  { num: '03', title: 'Tự nhiên', glyphs: '山 水 火 木' },
] as const;

/** Learner view: only stops that actually render (public SVG or font text); private/pending review stops are never shown. */
export const isRuntimeStop = (s: DiscoveryStop): boolean =>
  (!!s.asset && !s.private) || (!!s.text && !s.asset);

function ChapterLink({
  href,
  onSelect,
  children,
  ...rest
}: {
  href: string;
  onSelect?: () => void;
  children: ReactNode;
  className: string;
  'aria-current'?: 'page';
  'data-testid': string;
}) {
  // Embedded (learner tab): stay inside the tab — a button, no navigation to the separate lab route.
  if (onSelect)
    return (
      <button type="button" onClick={onSelect} {...rest}>
        {children}
      </button>
    );
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

function ChapterNav({ num, onSelect }: { num: string; onSelect?: (n: string) => void }) {
  return (
    <nav
      aria-label="Chương"
      data-testid="discovery-chapter-nav"
      className="mb-5 flex gap-2 overflow-x-auto pb-1"
    >
      {CHAPTER_NAV.map((c) => (
        <ChapterLink
          key={c.num}
          href={`/lab/hanzi-discovery?chapter=${c.num}`}
          onSelect={onSelect ? () => onSelect(c.num) : undefined}
          data-testid={`discovery-chapter-${c.num}`}
          aria-current={c.num === num ? 'page' : undefined}
          className={`flex min-h-[44px] shrink-0 flex-col justify-center rounded-2xl border-2 px-4 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            c.num === num ? 'border-primary bg-primary-subtle' : 'border-line bg-surface'
          }`}
        >
          <span className="text-xs text-fg-subtle">Chương {c.num}</span>
          <span className="text-sm font-semibold text-fg">
            {c.title} · <HanziText>{c.glyphs}</HanziText>
          </span>
        </ChapterLink>
      ))}
    </nav>
  );
}

/** Dictionary variants outside the app font; drawn with the bundled, unicode-range-scoped variant font. */
const VARIANT_RE = /([\u3B6C\u57CA\u5754\u5172\u44B6])/u;

/** Wraps CJK runs in HanziText (zh-Hans font); the five dictionary variants use the local variant font. */
function Zh({ children }: { children: string }) {
  return (
    <>
      {children.split(VARIANT_RE).map((seg, k) =>
        k % 2 === 1 ? (
          <span
            key={k}
            lang="zh-Hant"
            className={`${v.variant} hanzi`}
            data-testid="discovery-variant"
          >
            {seg}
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

export interface DiscoveryChapter {
  id: string;
  title: string;
  lead: string;
  chars: DiscoveryChar[];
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

/** Historical-glyph layer only. Illustration art is a separate layer (see ArtFigure). */
function GlyphTile({ stop, size }: { stop: DiscoveryStop; size: 'sm' | 'lg' }) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const failed = failedSrc === stop.asset;
  const box = size === 'lg' ? 'h-48 md:h-56' : 'h-20';
  const big = size === 'lg' ? 'text-[120px]' : 'text-[44px]';
  let kind: 'image' | 'font' | 'pending' = 'pending';
  if (stop.asset && !failed) kind = 'image';
  else if (stop.text) kind = 'font';
  return (
    <div
      className={`flex ${box} w-full items-center justify-center overflow-hidden rounded-xl border ${
        kind === 'pending' ? 'border-dashed border-line-strong' : 'border-line'
      } bg-sunken`}
      data-testid="discovery-glyph"
      data-kind={kind}
    >
      {kind === 'image' && (
        // eslint-disable-next-line @next/next/no-img-element -- reviewed local SVG, intrinsic size unknown
        <img
          // A fresh element per source: a reused <img> whose src changes can miss the error event
          // (seen in Firefox), which left a missing file showing as an image instead of "pending".
          key={stop.asset}
          src={stop.asset}
          alt=""
          className="h-full w-full object-contain p-3 dark:invert"
          onError={() => setFailedSrc(stop.asset)}
          // A 404 can fire before hydration attaches onError (SSR <img>); catch an already-failed load,
          // and use decode() as an event-independent signal that the file is not a usable image.
          ref={(el) => {
            if (!el) return;
            const src = stop.asset;
            if (el.complete && el.naturalWidth === 0) setFailedSrc(src);
            else if (typeof el.decode === 'function')
              el.decode().catch(() => {
                if (el.isConnected && el.getAttribute('src') === src) setFailedSrc(src);
              });
          }}
        />
      )}
      {kind === 'font' && (
        <HanziText
          className={`${big} leading-none text-fg ${stop.codepoint ? v.variant : ''}`}
          aria-hidden="true"
          data-testid="discovery-glyph-text"
          data-codepoint={stop.codepoint}
        >
          {stop.text}
        </HanziText>
      )}
      {kind === 'pending' && (
        <p className="px-3 text-center text-xs text-fg-subtle">
          {stop.private ? 'Tệp riêng, không phục vụ công khai' : 'Chưa có tệp SVG'}
          {size === 'lg' && (
            <span className="mt-1 block">
              {stop.private
                ? 'Giấy phép chưa xác nhận nên tệp chỉ có trong kho duyệt riêng; ảnh chụp đối chiếu nằm trong docs/artifacts.'
                : 'Hình sẽ hiện sau khi tệp được cấp và duyệt (xem danh sách tệp cần ở đầu trang).'}
            </span>
          )}
        </p>
      )}
    </div>
  );
}

const LEARNER_TAGS: StopTag[] = ['redraw', 'dict', 'uncertain'];

function StopPanel({
  stop,
  n,
  total,
  learner,
}: {
  stop: DiscoveryStop;
  n: number;
  total: number;
  learner: boolean;
}) {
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
        {stop.codepoint && !learner && (
          <p className="text-xs text-fg-subtle">Mã Unicode {stop.codepoint} (siêu dữ liệu)</p>
        )}
        <p className="mt-1 text-fg-muted">
          <Zh>{stop.caption}</Zh>
        </p>
        {stop.tags.filter((t) => !learner || LEARNER_TAGS.includes(t)).length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {stop.tags
              .filter((t) => !learner || LEARNER_TAGS.includes(t))
              .map((t) => (
                <TagChip key={t} tag={t} />
              ))}
          </div>
        )}
        <details className="mt-3 text-sm" data-testid="discovery-source-details">
          <summary className="min-h-[44px] cursor-pointer py-2 font-medium text-fg-muted focus-visible:outline-2 focus-visible:outline-focus">
            Nguồn &amp; ghi chú{stop.reg ? ` (${stop.reg})` : ''}
          </summary>
          <p className="text-fg-subtle" data-testid="discovery-source">
            <Zh>{learner ? learnerStopSource(stop) : stop.source}</Zh>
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
function Timeline({ c, learner }: { c: DiscoveryChar; learner: boolean }) {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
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
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i + n - 1) % n,
      Home: 0,
      End: n - 1,
    };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key]!);
      return;
    }
    activateKey(e, () => go(Number(e.currentTarget.dataset.k)));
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
          <PressWidget
            onAct={() => go(k)}
            key={s.label}
            ref={(el) => {
              refs.current[k] = el;
            }}
            data-k={k}
            role="tab"
            aria-selected={k === i}
            aria-controls="discovery-panel"
            tabIndex={k === i ? 0 : -1}
            data-testid={`discovery-stop-${k + 1}`}
            aria-label={`${c.glyph}: điểm ${k + 1}/${n}, ${s.label}`}
            onKeyDown={onKey}
            className={`w-[8.5rem] shrink-0 snap-center cursor-pointer rounded-2xl border-2 bg-surface p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:w-auto ${
              k === i ? 'border-primary' : 'border-line'
            }`}
          >
            <GlyphTile stop={s} size="sm" />
            <span className="mt-2 block text-xs font-semibold leading-tight text-fg">
              <Zh>{s.label}</Zh>
            </span>
          </PressWidget>
        ))}
      </div>
      <StopPanel stop={c.stops[i]!} n={i + 1} total={n} learner={learner} />
    </>
  );
}

/** Illustration layer (separate from the historical-glyph layer). Missing art is a compact honest note, never a placeholder block. */
function ArtFigure({ art, learner }: { art: DiscoveryArt; learner: boolean }) {
  const cap = learner ? learnerArtCaption(art) : null;
  if (learner && !cap) return null;
  if (art.kind === 'none')
    return (
      <p
        className="rounded-xl border border-dashed border-line-strong px-3 py-2 text-xs text-fg-muted"
        data-testid="discovery-art-none"
      >
        <strong className="text-fg">Chưa có tranh minh hoạ.</strong> {art.note}
      </p>
    );
  return (
    <figure data-testid="discovery-art" data-kind={art.kind} className="min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element -- existing local candidate art */}
      <img
        src={art.src ?? `${ART_BASE}${art.file}`}
        alt={art.alt}
        width={512}
        height={512}
        className="aspect-square w-full max-w-[20rem] md:max-w-[16rem] rounded-2xl border border-line object-cover"
        loading="lazy"
      />
      <figcaption className="mt-1 max-w-[20rem] md:max-w-[16rem] text-xs text-fg-muted">
        {cap ? (
          <>
            <strong className="text-fg">
              <Zh>{cap.title}</Zh>
            </strong>
            <span className="block">{cap.note}</span>
          </>
        ) : (
          <>
            <strong className="text-fg">
              Lớp tranh minh hoạ{art.kind === 'related' ? ' · liên quan nghĩa' : ''}
            </strong>
            <details className="mt-0.5">
              <summary className="cursor-pointer py-1 text-fg-subtle">Ghi chú tranh</summary>
              {art.note}
            </details>
          </>
        )}
      </figcaption>
    </figure>
  );
}

function CharDetail({ c, learner }: { c: DiscoveryChar; learner: boolean }) {
  return (
    <section
      aria-labelledby={`discovery-h-${c.glyph}`}
      data-testid="discovery-detail"
      data-glyph={c.glyph}
      className="min-w-0 select-text"
    >
      <div className="grid gap-4 md:grid-cols-[1fr_16rem] md:items-start">
        <div className="flex items-center gap-4 rounded-3xl bg-sunken p-4 md:p-6">
          <HanziText
            className="text-[96px] leading-none text-fg md:text-[140px]"
            data-testid="discovery-big-glyph"
            aria-hidden="true"
          >
            {c.glyph}
          </HanziText>
          <div className="min-w-0">
            <h2 id={`discovery-h-${c.glyph}`} className="text-2xl font-bold text-fg md:text-3xl">
              <HanziText>{c.glyph}</HanziText> · <Pinyin>{c.pinyin}</Pinyin>
            </h2>
            <p className="text-fg-muted">{c.meaning}</p>
          </div>
        </div>
        <ArtFigure
          art={ARTWORK[c.glyph] ?? { kind: 'none', note: 'Chưa đăng ký tranh.' }}
          learner={learner}
        />
      </div>

      <div className="mt-4 rounded-2xl bg-primary-subtle p-4" data-testid="discovery-story">
        <h3 className="text-sm font-semibold text-primary-strong">Câu chuyện</h3>
        <p className="mt-1 max-w-prose text-fg">
          <Zh>{c.story}</Zh>
        </p>
        <p className="mt-2 text-xs text-fg-muted" data-testid="discovery-story-source">
          Nguồn:{' '}
          <Zh>
            {learner
              ? learnerStorySource(c)
              : c.storySource.replace(/\s*\([^)]*issue #\d+[^)]*\)/g, ' (diễn giải lại)')}
          </Zh>
          {learner ? '.' : ' · bản nháp, chờ chủ dự án duyệt.'}
        </p>
      </div>

      <h3 className="mt-6 text-lg font-semibold text-fg">{c.stops.length} điểm dừng lịch sử</h3>
      <p className="text-sm text-fg-muted">
        Các dạng có thể chồng lấn thời gian; không phải chuỗi sinh ra nhau.
      </p>
      <Timeline c={c} learner={learner} />
      {c.caution && !learner && (
        <p className="mt-2 text-sm text-fg-muted">
          <Zh>{c.caution}</Zh>
        </p>
      )}
    </section>
  );
}

export function DiscoveryPreview({
  chapter = CHAPTER_01,
  num = '01',
  onChapter,
}: {
  chapter?: DiscoveryChapter;
  num?: string;
  /** Embedded learner mode (Hán tự trực quan tab): in-tab chapter navigation, runtime stops only, no owner-review metadata. */
  onChapter?: (num: string) => void;
}) {
  const learner = !!onChapter;
  const [sel, setSel] = useState(0);
  const detail = useRef<HTMLDivElement>(null);
  const chars = learner
    ? chapter.chars.map(
        (ch) => ({ ...ch, stops: ch.stops.filter(isRuntimeStop) }) as unknown as DiscoveryChar,
      )
    : chapter.chars;
  const missing = chars.flatMap((ch) =>
    ch.stops
      .filter((s) => s.url?.includes('commons.wikimedia.org') && !s.asset)
      .map((s) => ({ glyph: ch.glyph, label: s.label, url: s.url! })),
  );
  const c = chars[sel]!;
  const pick = (i: number) => {
    setSel(i);
    detail.current?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  return (
    <div data-testid="discovery-preview" className="min-w-0 max-w-full">
      <ChapterNav num={num} onSelect={onChapter} />
      {learner ? (
        <div className="mb-4" data-testid="discovery-chapter-head">
          <p className="text-xs font-medium text-fg-subtle">Chương {num}</p>
          <h2 className="text-xl font-bold text-fg">{chapter.title}</h2>
          <p className="text-sm text-fg-muted">{learnerLead(chapter.lead)}</p>
        </div>
      ) : (
        <>
          <PageHeader
            eyebrow={`Khám phá lịch sử Hán tự · Chương ${num}`}
            title={chapter.title}
            lead={chapter.lead}
          />
          <p className="mb-4 text-xs text-fg-subtle" data-testid="discovery-preview-banner">
            Bản xem trước để duyệt (R1-B) · mọi điểm dừng là ứng viên · chi tiết ở mục “Dành cho
            người duyệt” cuối trang.
          </p>
        </>
      )}

      <ul
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
        aria-label={`${chars.length} chữ của chương`}
      >
        {chars.map((ch, i) => (
          <li key={ch.glyph}>
            <PressWidget
              onAct={() => pick(i)}
              role="button"
              tabIndex={0}
              data-testid={`discovery-card-${ch.glyph}`}
              aria-pressed={i === sel}
              aria-label={`${ch.glyph}, ${ch.pinyin}, ${ch.meaning}`}
              onKeyDown={(e) => activateKey(e, () => pick(i))}
              className={`${TONES[i % TONES.length]} flex min-h-[44px] cursor-pointer w-full flex-col items-center rounded-2xl border-2 px-3 py-4 text-center motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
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
            </PressWidget>
          </li>
        ))}
      </ul>

      <div ref={detail} className="mt-8 min-w-0 scroll-mt-4">
        <CharDetail key={c.glyph} c={c} learner={learner} />
      </div>

      {!learner && (
        <details
          className="mt-10 rounded-2xl border border-line p-4"
          data-testid="discovery-checklist"
        >
          <summary className="min-h-[44px] cursor-pointer py-2 text-base font-semibold text-fg focus-visible:outline-2 focus-visible:outline-focus">
            Dành cho người duyệt (không chặn bản xem trước)
          </summary>
          <h4 className="mt-2 text-sm font-semibold text-fg">
            Tệp SVG còn thiếu ({missing.length})
          </h4>
          <ul className="mt-1 space-y-1 text-xs text-fg-muted" data-testid="discovery-missing">
            {missing.map((m) => (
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
      )}
    </div>
  );
}
