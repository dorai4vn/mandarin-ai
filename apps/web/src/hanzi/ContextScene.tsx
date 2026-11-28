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

/** Width estimate for a chip so that Chinese + Vietnamese labels never overflow. */
const chipWidth = (zh: string, role: string) => Math.max(zh.length * 18 + 14, role.length * 6 + 12);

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
  const size = Math.min(26, Math.floor(190 / Array.from(zh).length));
  const parts = Array.from(zh);
  const gap = 6;
  const widths = scene.chips.map(([a, b]) => chipWidth(a, b));
  const total = widths.reduce((s, w) => s + w, 0) + gap * (widths.length - 1);
  const k = Math.min(1, 300 / total);
  const start = (320 - total * k) / 2;
  const xs = widths.map((_, i) => widths.slice(0, i).reduce((s, w) => s + (w + gap) * k, start));
  return (
    <svg
      viewBox="0 0 320 240"
      role="img"
      aria-label={label}
      className="block h-full max-h-full w-full text-fg"
      data-testid="context-scene"
      data-scene={scene.pict}
    >
      <title>{label}</title>
      <g
        transform="translate(20 20)"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        data-pict={scene.pict}
      >
        <Pict name={scene.pict} />
      </g>
      <text
        x={52}
        y={108}
        textAnchor="middle"
        fontSize={11}
        fill="currentColor"
        fontFamily={FONT}
        opacity={0.85}
      >
        {scene.label}
      </text>
      <path
        d="M104 38 L92 50 L104 60 Z"
        fill="var(--surface-raised)"
        stroke="var(--border-default)"
        strokeWidth={1.5}
      />
      <rect
        x={103}
        y={14}
        width={206}
        height={92}
        rx={14}
        fill="var(--surface-raised)"
        stroke="var(--border-default)"
        strokeWidth={1.5}
      />
      <rect x={104} y={38} width={3} height={22} fill="var(--surface-raised)" />
      <text
        x={206}
        y={52}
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
      <text
        x={206}
        y={74}
        textAnchor="middle"
        fontSize={11}
        fontFamily={FONT}
        fill="currentColor"
        opacity={0.85}
      >
        {pinyin}
      </text>
      <text
        x={206}
        y={94}
        textAnchor="middle"
        fontSize={11}
        fontFamily={FONT}
        fill="currentColor"
        opacity={0.85}
      >
        {vi}
      </text>
      <text x={14} y={138} fontSize={10.5} fontFamily={FONT} fill="currentColor" opacity={0.85}>
        Cấu trúc câu
      </text>
      {scene.chips.map(([c, role], i) => {
        const w = widths[i]! * k;
        const x0 = xs[i]!;
        const hl = c.includes(hanzi);
        return (
          <g key={c + i} data-chip="" data-hl={hl ? 'true' : 'false'}>
            <rect
              x={x0}
              y={148}
              width={w}
              height={62}
              rx={9}
              fill={hl ? HL : 'var(--surface-sunken)'}
              fillOpacity={hl ? 0.2 : 1}
              stroke={hl ? HL : 'var(--border-default)'}
              strokeWidth={hl ? 2.5 : 1.2}
            />
            <text
              x={x0 + w / 2}
              y={176}
              textAnchor="middle"
              fontSize={18 * Math.min(1, k + 0.1)}
              fontWeight={hl ? 700 : 500}
              fontFamily={FONT}
              fill="currentColor"
            >
              {c}
            </text>
            <text
              x={x0 + w / 2}
              y={197}
              textAnchor="middle"
              fontSize={10.5 * Math.min(1, k + 0.1)}
              fontFamily={FONT}
              fill="currentColor"
              opacity={0.85}
            >
              {role}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
