import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const OUT = join(process.cwd(), '../../docs/artifacts/r1a5-activation');

/** R1-A5: chapter 01 WITHOUT the private harness — screenshots of what normal runtime actually shows. */
test('R1-A5 chapter 01 normal runtime screenshots (light/dark), no private harness', async ({
  page,
}, info) => {
  mkdirSync(OUT, { recursive: true });
  const size = page.viewportSize()!.width >= 1000 ? 'desktop' : 'mobile';
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/lab/hanzi-discovery');
    for (const g of ['天', '地', '日', '月']) {
      await page.getByTestId(`discovery-card-${g}`).click();
      await page.getByTestId('discovery-stop-1').click();
      const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
      if ((await tile.getAttribute('data-kind')) === 'image')
        await expect
          .poll(() =>
            tile.locator('img').evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth),
          )
          .toBeGreaterThan(0);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
      await page
        .getByTestId('discovery-detail')
        .screenshot({ path: join(OUT, `${info.project.name}-${scheme}-${g}.png`) });
    }
  }
});
