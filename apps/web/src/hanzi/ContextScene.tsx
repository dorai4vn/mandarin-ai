import { CONTEXT_SCENES, type PictName } from './contextScenes';

const FONT = 'system-ui, "Noto Sans SC", sans-serif';
const HL = 'var(--accent-text)';

/** Lightweight outline pictograms drawn in a 64x64 box with currentColor. */
function Pict({ name }: { name: PictName }) {
  const person = (t = '') => (
    <g transform={t}>
      <circle cx={32} cy={16} r={9} />
      <path d="M14 58 C14 38 50 38 50 58 Z" />
    </g>
  );
  const cup = (t = '') => (
    <g transform={t}>
      <path d="M14 24 H46 V40 a12 12 0 0 1 -12 12 H26 a12 12 0 0 1 -12 -12 Z" />
      <path d="M46 29 h5 a6 6 0 0 1 0 12 h-5" />
    </g>
  );
  switch (name) {
    case 'person':
      return person();
    case 'pair':
      return (
        <>
          {person('translate(-9 8) scale(.72)')}
          {person('translate(25 8) scale(.72)')}
        </>
      );
    case 'runner':
      return (
        <>
          {person('translate(10 0) scale(.9)')}
          <path d="M2 30 H12 M0 42 H10 M2 54 H12" />
        </>
      );
    case 'bubble':
      return (
        <>
          <rect x={6} y={8} width={52} height={34} rx={9} />
          <path d="M18 42 L14 56 L30 42" />
          <path d="M16 20 H48 M16 30 H36" />
        </>
      );
    case 'cup':
      return (
        <>
          {cup()}
          <path d="M24 8 q4 4 0 8 M34 8 q4 4 0 8" />
        </>
      );
    case 'cups':
      return (
        <>
          {cup('translate(-4 14) scale(.62)')}
          {cup('translate(26 14) scale(.62)')}
        </>
      );
    case 'doc':
      return (
        <>
          <rect x={14} y={6} width={36} height={50} rx={4} />
          <path d="M22 18 H42 M22 28 H42 M22 38 H34" />
        </>
      );
    case 'card':
      return (
        <>
          <rect x={8} y={10} width={48} height={44} rx={6} />
          <text
            x={32}
            y={43}
            textAnchor="middle"
            fontSize={30}
            fontFamily={FONT}
            fill="currentColor"
            stroke="none"
          >
            字
          </text>
        </>
      );
    case 'book':
      return (
        <>
          <path d="M8 12 H28 Q32 12 32 16 V54 Q32 50 28 50 H8 Z M56 12 H36 Q32 12 32 16 V54 Q32 50 36 50 H56 Z" />
          <path d="M14 22 H26 M38 22 H50" />
        </>
      );
    case 'cat':
      return (
        <>
          <path d="M14 28 L14 8 L28 20 M50 28 L50 8 L36 20" />
          <circle cx={32} cy={36} r={18} />
          <circle cx={25} cy={34} r={2} fill="currentColor" />
          <circle cx={39} cy={34} r={2} fill="currentColor" />
          <path d="M29 42 H35" />
        </>
      );
    case 'apples':
      return (
        <>
          {[14, 32, 50].map((x) => (
            <g key={x}>
              <circle cx={x} cy={40} r={10} />
              <path d={`M${x} 30 v-6`} />
            </g>
          ))}
        </>
      );
    case 'house':
      return (
        <>
          <path d="M8 32 L32 10 L56 32 M14 28 V54 H50 V28 M27 54 V40 H37 V54" />
        </>
      );
    case 'road':
      return <path d="M18 58 L27 6 M46 58 L37 6 M32 10 V20 M32 28 V38 M32 46 V56" />;
    case 'phone':
      return (
        <>
          <rect x={18} y={4} width={28} height={56} rx={6} />
          <rect x={23} y={10} width={18} height={34} rx={2} />
          <path d="M28 52 H36" />
        </>
      );
    case 'tv':
      return (
        <>
          <rect x={6} y={14} width={52} height={34} rx={5} />
          <path d="M24 4 L32 14 L40 4 M20 58 L26 48 M44 58 L38 48" />
        </>
      );
    case 'calendar':
      return (
        <>
          <rect x={8} y={12} width={48} height={44} rx={5} />
          <path d="M8 26 H56 M20 6 V16 M44 6 V16 M18 36 H24 M30 36 H36 M42 36 H48 M18 46 H24 M30 46 H36" />
        </>
      );
    case 'coin':
      return (
        <>
          <circle cx={32} cy={32} r={24} />
          <circle cx={32} cy={32} r={16} strokeDasharray="3 3" />
        </>
      );
    case 'coin-empty':
      return <circle cx={32} cy={32} r={24} strokeDasharray="5 5" />;
    case 'price-down':
      return (
        <>
          <circle cx={24} cy={30} r={18} />
          <circle cx={24} cy={30} r={11} strokeDasharray="3 3" />
          <path d="M54 14 V48 M46 40 L54 50 L62 40" />
        </>
      );
    case 'gauge':
      return (
        <>
          <path d="M8 46 A24 24 0 0 1 56 46" />
          <path d="M32 46 L46 24" />
          <circle cx={32} cy={46} r={3} fill="currentColor" />
        </>
      );
    case 'shirt':
      return <path d="M20 8 L6 20 L14 30 L20 26 V56 H44 V26 L50 30 L58 20 L44 8 Q32 18 20 8 Z" />;
    case 'question':
      return (
        <>
          <circle cx={32} cy={32} r={26} />
          <text
            x={32}
            y={45}
            textAnchor="middle"
            fontSize={36}
            fontFamily={FONT}
            fill="currentColor"
            stroke="none"
          >
            ?
          </text>
        </>
      );
    case 'check':
      return (
        <>
          <circle cx={32} cy={32} r={26} />
          <path d="M20 33 L29 42 L45 24" />
        </>
      );
    case 'moon':
      return <path d="M44 8 A26 26 0 1 0 56 44 A21 21 0 0 1 44 8 Z" />;
    case 'bulb':
      return (
        <>
          <circle cx={32} cy={26} r={16} />
          <path d="M26 44 V50 H38 V44 M28 56 H36 M32 2 V6 M10 12 L13 15 M54 12 L51 15" />
        </>
      );
    case 'repeat':
      return (
        <>
          <path d="M14 30 A18 18 0 0 1 48 20 M50 8 V22 H36" />
          <path d="M50 34 A18 18 0 0 1 16 44 M14 56 V42 H28" />
        </>
      );
    case 'ordinal':
      return (
        <>
          {[2, 23, 44].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y={18}
                width={18}
                height={28}
                rx={3}
                fill={i === 1 ? HL : 'none'}
                fillOpacity={i === 1 ? 0.28 : 0}
                strokeWidth={i === 1 ? 3.5 : 2.5}
              />
              <text
                x={x + 9}
                y={38}
                textAnchor="middle"
                fontSize={16}
                fontFamily={FONT}
                fill="currentColor"
                stroke="none"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </>
      );
  }
}

const W = 320;
const CHIP_H = 46;
const GAP = 6;
const CHIP_MAX = W - 24;
const chipWidth = (zh: string, role: string) =>
  Math.min(CHIP_MAX, Math.max(Array.from(zh).length * 22 + 18, Array.from(role).length * 7.4 + 14));
const mix = (pct: number, base = 'var(--surface-sunken)') =>
  `color-mix(in srgb, var(--accent-base) ${pct}%, ${base})`;

/** Flow chips into rows (max 2 rows) so that text never needs to shrink below 14 units. */
function layout(chips: [string, string][]) {
  const items = chips.map(([zh, role]) => ({ zh, role, w: chipWidth(zh, role) }));
  const rows: (typeof items)[] = [[]];
  let used = 0;
  for (const it of items) {
    const need = it.w + (rows.at(-1)!.length ? GAP : 0);
    if (used + need > CHIP_MAX && rows.at(-1)!.length) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)!.push(it);
    used += it.w + (rows.at(-1)!.length > 1 ? GAP : 0);
  }
  return rows;
}

export function ContextScene({
  hanzi,
  zh,
  pinyin,
  vi,
}: {
  hanzi: string;
  zh: string;
  pinyin: string;
  vi: string;
}) {
  const scene = CONTEXT_SCENES[hanzi];
  if (!scene) return null;
  const label = `${hanzi} — ${zh} ${pinyin} ${vi}`;
  const parts = Array.from(zh);
  const size = Math.min(30, Math.floor(196 / parts.length));
  const rows = layout(scene.chips);
  const rowsY = rows.length === 1 ? 160 : 128;
  const uid = `cs-${Array.from(hanzi)
    .map((c) => c.codePointAt(0))
    .join('')}`;
  return (
    <svg
      viewBox={`0 0 ${W} 240`}
      role="img"
      aria-label={label}
      className="block h-full max-h-full w-full text-fg"
      data-testid="context-scene"
      data-scene={scene.pict}
    >
      <title>{label}</title>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: mix(34) }} />
          <stop offset="1" style={{ stopColor: mix(8) }} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" style={{ stopColor: mix(55, 'var(--surface-raised)') }} />
          <stop offset="1" style={{ stopColor: mix(12, 'var(--surface-raised)') }} />
        </radialGradient>
        <filter id={`${uid}-sh`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.28" />
        </filter>
      </defs>
      <rect width={W} height={240} fill={`url(#${uid}-bg)`} data-testid="scene-backdrop" />
      <circle cx={292} cy={20} r={46} fill="var(--accent-base)" opacity={0.16} />
      <circle cx={18} cy={236} r={58} fill="var(--accent-base)" opacity={0.12} />
      {/* medallion with the pictogram */}
      <g filter={`url(#${uid}-sh)`}>
        <circle
          cx={52}
          cy={58}
          r={40}
          fill={`url(#${uid}-glow)`}
          stroke="var(--border-default)"
          strokeWidth={1.5}
        />
      </g>
      <g
        transform="translate(24 24) scale(.875)"
        fill="var(--accent-base)"
        fillOpacity={0.22}
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        data-pict={scene.pict}
      >
        <Pict name={scene.pict} />
      </g>
      <g filter={`url(#${uid}-sh)`}>
        <rect
          x={10}
          y={102}
          width={84}
          height={22}
          rx={11}
          fill="var(--surface-raised)"
          stroke="var(--border-default)"
          strokeWidth={1}
        />
      </g>
      <text
        x={52}
        y={118}
        textAnchor="middle"
        fontSize={14}
        fontWeight={600}
        fill="currentColor"
        fontFamily={FONT}
        data-testid="scene-label"
      >
        {scene.label}
      </text>
      {/* speech bubble with the real example sentence */}
      <g filter={`url(#${uid}-sh)`}>
        <path d="M100 52 L90 62 L100 70 Z" fill="var(--surface-raised)" />
        <rect x={99} y={14} width={211} height={86} rx={16} fill="var(--surface-raised)" />
      </g>
      <rect
        x={99}
        y={14}
        width={211}
        height={86}
        rx={16}
        fill="none"
        stroke="var(--border-default)"
        strokeWidth={1.5}
      />
      <text
        x={204.5}
        y={68}
        textAnchor="middle"
        fontSize={size}
        fontFamily={FONT}
        fill="currentColor"
        data-testid="scene-sentence"
      >
        {parts.map((p, i) =>
          p === hanzi ? (
            <tspan key={i} fill={HL} fontWeight={800} data-hl="">
              {p}
            </tspan>
          ) : (
            p
          ),
        )}
      </text>
      {rows.map((row, ri) => {
        const total = row.reduce((t, c) => t + c.w, 0) + GAP * (row.length - 1);
        let x = (W - total) / 2;
        const y = rowsY + ri * (CHIP_H + GAP);
        return row.map((c, i) => {
          const x0 = x;
          x += c.w + GAP;
          const hl = c.zh.includes(hanzi);
          const fs = Math.min(20, (c.w - 12) / Array.from(c.zh).length);
          return (
            <g key={c.zh + ri + i} data-chip="" data-hl={hl ? 'true' : 'false'}>
              <g filter={`url(#${uid}-sh)`}>
                <rect
                  x={x0}
                  y={y}
                  width={c.w}
                  height={CHIP_H}
                  rx={10}
                  fill="var(--surface-raised)"
                />
              </g>
              <rect
                x={x0}
                y={y}
                width={c.w}
                height={CHIP_H}
                rx={10}
                fill={hl ? HL : 'none'}
                fillOpacity={hl ? 0.16 : 0}
                stroke={hl ? HL : 'var(--border-default)'}
                strokeWidth={hl ? 2.5 : 1.2}
              />
              <text
                x={x0 + c.w / 2}
                y={y + 22}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={hl ? 800 : 600}
                fontFamily={FONT}
                fill="currentColor"
              >
                {c.zh}
              </text>
              <text
                x={x0 + c.w / 2}
                y={y + 39}
                textAnchor="middle"
                fontSize={13}
                fontFamily={FONT}
                fill="currentColor"
                opacity={0.9}
              >
                {c.role}
              </text>
            </g>
          );
        });
      })}
    </svg>
  );
}
