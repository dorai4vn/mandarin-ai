import type { CSSProperties, ReactNode } from 'react';

/**
 * Deterministic text overlays for the text-free r2 artwork (M3.5 final). The model never draws
 * numerals, dates, labels or dialogue; they are rendered here with fixed high-contrast chips so
 * they stay exact and readable in light and dark themes. Sizes use container units (cqw) so
 * the overlay scales with the 4:3 art frame on mobile and desktop.
 */
export type ArtOverlayKind =
  | 'dialogue-bubble'
  | 'numeral-badge'
  | 'banknote-denomination'
  | 'scoreboard-digit'
  | 'calendar-date'
  | 'contrast-pair'
  | 'example-caption';

/** Exact numerals for counting entries (never drawn by the image model). */
export const NUMERAL: Record<string, string> = {
  五: '5',
  六: '6',
  九: '9',
  十: '10',
  百: '100',
  千: '1000',
  零: '0',
};

const LIGHT = { background: 'rgba(255,255,255,0.95)', color: '#111827' } as const;
const DARK = { background: 'rgba(17,24,39,0.92)', color: '#ffffff' } as const;
const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });

function Chip({ style, children }: { style: CSSProperties; children: ReactNode }) {
  return (
    <span
      style={abs({
        borderRadius: '1.4cqw',
        padding: '0.8cqw 2.2cqw',
        fontWeight: 700,
        lineHeight: 1.15,
        boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
        ...style,
      })}
    >
      {children}
    </span>
  );
}

export function ArtOverlay({
  kind,
  hanzi,
  zh,
}: {
  kind: ArtOverlayKind;
  hanzi: string;
  /** Example sentence shown inside a dialogue bubble. */
  zh?: string;
}) {
  const n = NUMERAL[hanzi];
  let body: ReactNode = null;
  if (kind === 'dialogue-bubble' && zh) {
    body = (
      <Chip
        style={{
          ...LIGHT,
          left: '3%',
          bottom: '4%',
          maxWidth: '78%',
          fontSize: '6cqw',
          borderRadius: '3cqw',
          padding: '1.4cqw 3cqw',
        }}
      >
        <span lang="zh-Hans">{zh}</span>
      </Chip>
    );
  } else if (kind === 'numeral-badge' && n) {
    body = (
      <Chip style={{ ...DARK, right: '4%', top: '5%', fontSize: '11cqw', padding: '0.8cqw 3cqw' }}>
        {n}
      </Chip>
    );
  } else if (kind === 'banknote-denomination' && n) {
    body = (
      <Chip
        style={{
          ...LIGHT,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%,-50%)',
          fontSize: '11cqw',
          padding: '0.6cqw 3cqw',
        }}
      >
        {n}
      </Chip>
    );
  } else if (kind === 'scoreboard-digit') {
    const d: CSSProperties = { ...DARK, top: '17%', fontSize: '14cqw', padding: '0.5cqw 3cqw' };
    body = (
      <>
        <Chip style={{ ...d, left: '45%', transform: 'translateX(-50%)' }}>0</Chip>
        <Chip style={{ ...d, left: '78%', transform: 'translateX(-50%)' }}>0</Chip>
      </>
    );
  } else if (kind === 'calendar-date') {
    body = (
      <Chip
        style={{ ...LIGHT, left: '3%', top: '4%', fontSize: '5.4cqw', padding: '1.2cqw 2.6cqw' }}
      >
        <span lang="zh-Hans">昨天</span> 14 → <span lang="zh-Hans">今天</span> 15
      </Chip>
    );
  } else if (kind === 'contrast-pair') {
    body = (
      <Chip
        style={{ ...LIGHT, left: '3%', top: '4%', fontSize: '5.4cqw', padding: '1.2cqw 2.6cqw' }}
      >
        <span lang="zh-Hans">租</span> thuê ≠ <span lang="zh-Hans">买</span> mua
      </Chip>
    );
  }
  if (!body) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="art-overlay"
      data-overlay={kind}
      className="pointer-events-none absolute inset-0"
    >
      {body}
    </div>
  );
}
