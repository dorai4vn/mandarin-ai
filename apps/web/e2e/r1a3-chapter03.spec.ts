import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { sanitizeStagedSvg } from '../src/hanzi/discovery/chapter02';
import { PRIVATE3_FILE as PRIVATE_FILE } from '../src/hanzi/discovery/chapter03';

/**
 * R1-A3 review harness: chapter 03 (山 水) glyph files are PRIVATE (licence unconfirmed) and are
 * NOT in public/. This test serves the staged bytes at the private URL via route fulfilment so the
 * reviewer can see them; the running app itself never serves them.
 */
const STAGING = join(process.cwd(), '../../docs/artifacts/r1a3-staging');
const FILES: Record<string, string> = Object.fromEntries(
  Object.entries(PRIVATE_FILE).map(([commons, local]) => [local, commons]),
);
const OUT = join(process.cwd(), '../../docs/artifacts/r1a3-chapter03-qc');

test.describe('R1-A3 chapter 03 preview (山 水 火 木), private assets', () => {
  test('without the harness the private files are not served (honest tile, not blank)', async ({
    page,
  }) => {
    const r = await page.request.get('/hanzi-discovery-private/shan-oracle.svg');
    expect(r.status()).toBe(404);
    await page.goto('/lab/hanzi-discovery?chapter=03');
    await expect(page.getByTestId('discovery-card-山')).toBeVisible();
    const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
    await expect(tile).toHaveAttribute('data-kind', 'pending');
    await expect(tile).toContainText('không phục vụ công khai');
  });

  test('all 20 stops interact; the 16 mapped glyphs render real pixels; screenshots', async ({
    page,
  }, info) => {
    await page.route('**/hanzi-discovery-private/*.svg', async (route) => {
      const name = new URL(route.request().url()).pathname.split('/').pop()!;
      const f = FILES[name];
      if (!f) return route.fulfill({ status: 404 });
      return route.fulfill({
        status: 200,
        contentType: 'image/svg+xml',
        body: sanitizeStagedSvg(readFileSync(join(STAGING, f), 'utf8')),
      });
    });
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
            const src = (await img.getAttribute('src')) ?? '';
            expect(src).toMatch(new RegExp(`/hanzi-discovery-private/${key}-`));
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
        await page.getByTestId('discovery-stop-2').click();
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
