import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { servePrivateGlyphs } from './helpers/privateHarness';
import { ACTIVATED_ASSETS_03 } from '../src/hanzi/discovery/chapter03';

/**
 * R1-A9: chapter 03 (山 水 火 木) glyphs are LOCAL public derived copies (no harness, no route fulfilment).
 * Rights of the zdic layer remain unresolved (release-blocking) — see public/hanzi-discovery/LICENSES.md.
 */
const OUT = join(process.cwd(), '../../docs/artifacts/r1a9-chapter03-qc');

test.describe('R1-A9 chapter 03 runtime (山 水 火 木)', () => {
  test('only the non-quarantined public SVGs are served with image/svg+xml; private paths are NOT served by the app', async ({
    page,
  }) => {
    for (const p of Object.values(ACTIVATED_ASSETS_03)) {
      if (p.includes('-private/')) {
        expect((await page.request.get(p)).status(), p).toBe(404);
        continue;
      }
      const r = await page.request.get(p);
      expect(r.status(), p).toBe(200);
      expect(r.headers()['content-type'], p).toContain('image/svg+xml');
    }
  });

  test('without the review harness quarantined stops show the honest pending state (no glyph, no placeholder PASS)', async ({
    page,
  }) => {
    await page.goto('/lab/hanzi-discovery?chapter=03');
    for (const [key, p] of Object.entries(ACTIVATED_ASSETS_03).filter(([, v]) =>
      v.includes('-private/'),
    )) {
      const g = key.split(':')[0]!;
      await page.getByTestId(`discovery-card-${g}`).click();
      await page.getByTestId(`discovery-stop-${key.split(':')[1]}`).click();
      await expect(
        page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph'),
        p,
      ).toHaveAttribute('data-kind', 'pending');
    }
  });

  test('REVIEW HARNESS: all 20 stops interact; each glyph loads and draws non-blank pixels; light/dark; no overflow', async ({
    page,
  }, info) => {
    await servePrivateGlyphs(page);
    mkdirSync(OUT, { recursive: true });
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/lab/hanzi-discovery?chapter=03');
      for (const [g, key] of [
        ['山', 'shan'],
        ['水', 'shui'],
        ['火', 'huo'],
        ['木', 'mu3'],
      ] as const) {
        await page.getByTestId(`discovery-card-${g}`).click();
        await expect(page.getByTestId('discovery-timeline')).toHaveAttribute('data-count', '5');
        for (let n = 1; n <= 5; n++) {
          await page.getByTestId(`discovery-stop-${n}`).click();
          const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
          if (n <= 4) {
            await expect(tile).toHaveAttribute('data-kind', 'image');
            const img = tile.locator('img');
            await expect
              .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
              .toBeGreaterThan(0);
            expect((await img.getAttribute('src')) ?? '').toBe(ACTIVATED_ASSETS_03[`${g}:${n}`]);
            expect((await img.getAttribute('src')) ?? '').toMatch(
              new RegExp(`/hanzi-discovery(-private)?/${key}-`),
            );
            const px = await img.evaluate((el: HTMLImageElement) => {
              const c = document.createElement('canvas');
              c.width = c.height = 128;
              const x = c.getContext('2d')!;
              x.drawImage(el, 0, 0, 128, 128);
              const d = x.getImageData(0, 0, 128, 128).data;
              let k = 0;
              for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 0) > 0) k++;
              return k;
            });
            expect(px, `${g}:${n} pixels`).toBeGreaterThan(100);
          } else {
            await expect(tile).toHaveAttribute('data-kind', 'font');
          }
        }
        await page.getByTestId('discovery-stop-1').click();
        await page.getByTestId('discovery-timeline').scrollIntoViewIfNeeded();
        await page.screenshot({
          path: join(OUT, `${info.project.name}-${scheme}-${key}.png`),
          fullPage: true,
        });
      }
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
    }
  });
});
