'use client';
import { useState } from 'react';
import { ContextScene } from './ContextScene';
import { ArtOverlay } from './ArtOverlay';
import { CountingDiagram } from './CountingDiagram';
import { VisualConcept } from './VisualConcept';
import { REPRESENTATION_LABEL, resolveLearningVisual } from './learning';

/**
 * Learner-facing card shared by the visual gallery and the Hanzi learning flow. Shows only the
 * accepted representation from the shared resolver; never an original that was not recommended,
 * and never audit verdicts, QC labels or technical rationale.
 */
export function LearningVisualCard({
  glyph,
  inline = false,
}: {
  glyph: string;
  /** Inside the Hanzi learning flow: adds the "modern memory aid" notice. */
  inline?: boolean;
}) {
  const v = resolveLearningVisual(glyph);
  const [broken, setBroken] = useState<string | null>(null);
  if (!v) return null;
  const { char, remediation: rem } = v;
  const card = rem?.card;
  const example = card ?? char.examples[0];
  const hasMore = !!(card?.noteVi || card?.more?.length || card?.contrast || v.captionVi);
  const artSrc = v.imageSrc ?? v.replacementSrc;
  const failed = artSrc !== null && broken === artSrc;
  // QC-passed r2 replacements show the image + deterministic overlay; the SVG/scene stays the fallback.
  const useFigure = v.replacementSrc === null || failed;
  const figure = !useFigure ? null : rem?.visual ? (
    <VisualConcept kind={rem.visual} hanzi={char.hanzi} />
  ) : rem?.diagram ? (
    <CountingDiagram spec={rem.diagram} hanzi={char.hanzi} />
  ) : v.representation === 'contextual' && example ? (
    <ContextScene hanzi={char.hanzi} zh={example.zh} pinyin={example.pinyin} vi={example.vi} />
  ) : null;

  return (
    <article
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-control border border-line bg-surface text-sm"
      data-testid={inline ? 'hanzi-mnemonic' : `learning-card-${char.hanzi}`}
      data-learning-card=""
      data-representation={v.representation}
      aria-label={`${char.hanzi} — ${char.pinyin}, ${char.meaningVi}`}
    >
      {artSrc && !failed && (
        <div
          className="relative aspect-[4/3] w-full bg-surface-muted"
          style={{ containerType: 'inline-size' }}
          data-testid="learning-art"
          data-replacement={v.replacementSrc ? 'r2' : undefined}
        >
          {
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={artSrc}
              alt={`Hình gợi nhớ cho chữ ${char.hanzi} (${char.meaningVi})`}
              width={1600}
              height={1200}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              onError={() => setBroken(artSrc)}
            />
          }
          {v.overlay && <ArtOverlay kind={v.overlay} hanzi={char.hanzi} zh={example?.zh} />}
        </div>
      )}
      {v.imageSrc && failed && (
        <p className="flex aspect-[4/3] items-center justify-center p-4 text-center text-fg-muted">
          Không tải được hình minh họa.
        </p>
      )}
      {figure && (
        <div
          className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-surface-muted p-2 [&>svg]:max-h-full [&>svg]:max-w-full"
          data-testid="learning-figure"
        >
          {figure}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3" data-testid="learning-content">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 break-words text-base leading-snug" data-testid="learning-head">
            <span className="text-3xl leading-none" lang="zh-Hans">
              {char.hanzi}
            </span>{' '}
            <span className="text-fg-muted">
              {char.pinyin} · {char.meaningVi}
            </span>
          </p>
          <span
            className="shrink-0 rounded-control border border-line px-2 py-0.5 text-xs font-semibold text-accent-text"
            data-testid="learning-kind"
          >
            {REPRESENTATION_LABEL[v.representation]}
          </span>
        </div>
        {example && (
          <div data-testid="learning-example">
            <p className="text-xl leading-snug" lang="zh-Hans">
              {example.zh}
            </p>
            <p className="text-base leading-snug">
              {example.pinyin} — {example.vi}
            </p>
          </div>
        )}
        {hasMore && (
          <details className="mt-auto border-t border-line pt-2" data-testid="learning-details">
            <summary className="min-h-[44px] cursor-pointer py-2 font-semibold text-accent-text">
              Xem thêm
            </summary>
            <div className="flex flex-col gap-2 pb-1">
              {card?.noteVi && <p className="text-fg-muted">{card.noteVi}</p>}
              {card?.more?.map((m) => (
                <p key={m.zh} data-testid="learning-more">
                  <span lang="zh-Hans">{m.zh}</span> · {m.pinyin} — {m.vi}
                </p>
              ))}
              {card?.contrast && (
                <div data-testid="learning-contrast">
                  <p className="text-lg" lang="zh-Hans">
                    {card.contrast.zh}
                  </p>
                  <p>
                    {card.contrast.pinyin} — {card.contrast.vi}
                  </p>
                  <p className="text-fg-muted">{card.contrast.label}</p>
                </div>
              )}
              {v.captionVi && (
                <p className="text-fg-muted" data-testid="learning-caption">
                  {v.captionVi}
                </p>
              )}
            </div>
          </details>
        )}
        {inline && (
          <p className="text-xs font-semibold text-accent-text" data-testid="mnemonic-notice">
            Gợi nhớ hiện đại — không phải bằng chứng lịch sử
          </p>
        )}
      </div>
    </article>
  );
}
