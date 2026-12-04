import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { servePrivateGlyphs } from './helpers/privateHarness';

const OUT = join(process.cwd(), '../../docs/artifacts/r1a4-unified-qc');
const CHAPTERS = [
  ['01', ['天', '地', '日', '月']],
  ['02', ['人', '父', '母', '子']],
  ['03', ['山', '水', '火', '木']],
] as const;
const ART_NONE = new Set<string>();
const ART_RELATED = new Set(['父', '母']);

test.describe('R1-A4 unified review: 3 chapters × 12 characters, artwork layer', () => {
  test('chapter navigation reaches all three chapters; unresolved assets are not public', async ({
    page,
  }) => {
    // Activated (verified PD/CC0) file is public; unresolved / private ones are not served.
    expect((await page.request.get('/hanzi-discovery/tian-oracle.svg')).status()).toBe(200);
    // 月-oracle-2: since A10 the public copy derives from the Commons file (not the removed Zdic one).
    expect((await page.request.get('/hanzi-discovery/yue-oracle-2.svg')).status()).toBe(200);
    for (const p of [
      '/hanzi-discovery/tian-seal.svg',
      '/hanzi-discovery/yue-silk.svg',
      '/hanzi-discovery/ri-seal.svg',
      '/hanzi-discovery-private/tian-oracle.svg',
    ]) {
      expect((await page.request.get(p)).status(), p).toBe(404);
    }
    await page.goto('/lab/hanzi-discovery');
    for (const [num, glyphs] of CHAPTERS) {
      await page.getByTestId(`discovery-chapter-${num}`).click();
      await expect(page).toHaveURL(new RegExp(`chapter=${num}|hanzi-discovery$`));
      await expect(page.getByTestId(`discovery-chapter-${num}`)).toHaveAttribute(
        'aria-current',
        'page',
      );
      for (const g of glyphs) await expect(page.getByTestId(`discovery-card-${g}`)).toBeVisible();
    }
  });

  test('art layer: correct kind per character, loaded non-zero, separate from glyph tiles; screenshots', async ({
    page,
  }, info) => {
    await servePrivateGlyphs(page);
    mkdirSync(OUT, { recursive: true });
    const size = page.viewportSize()!.width >= 1000 ? 'desktop' : 'mobile';
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const [num, glyphs] of CHAPTERS) {
        await page.goto(`/lab/hanzi-discovery?chapter=${num}`);
        for (const g of glyphs) {
          await page.getByTestId(`discovery-card-${g}`).click();
          await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', g);
          if (ART_NONE.has(g)) {
            await expect(page.getByTestId('discovery-art')).toHaveCount(0);
            await expect(page.getByTestId('discovery-art-none')).toBeVisible();
          } else {
            const fig = page.getByTestId('discovery-art');
            await expect(fig).toHaveAttribute(
              'data-kind',
              ART_RELATED.has(g) ? 'related' : 'exact',
            );
            const img = fig.locator('img');
            await expect
              .poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth))
              .toBeGreaterThan(0);
            // Art is never inside a glyph tile (layers separate).
            await expect(
              page.getByTestId('discovery-glyph').locator('img[src*="mnemonic-candidates"]'),
            ).toHaveCount(0);
          }
          // first stop shows a rendered glyph (private SVG via harness)
          await page.getByTestId('discovery-stop-1').click();
          const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
          await expect(tile).toHaveAttribute('data-kind', 'image');
          const over = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(over).toBeLessThanOrEqual(0);
          await page.getByTestId('discovery-detail').screenshot({
            path: join(OUT, `${info.project.name}-${scheme}-${g}-${size}.png`),
          });
        }
      }
    }
  });
});
