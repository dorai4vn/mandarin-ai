import { expect, test } from '@playwright/test';

const CASES = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

for (const vp of CASES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`r3 overlays on-image: ${vp.name} ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('mandarin.theme', t), theme);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/lab/visual-mnemonic');
      const grid = page.getByTestId('learning-grid');
      for (const [src, kind, shot] of [
        ['zu-rent-r3', 'rent-sign', 'zu'],
        ['zuo-yesterday-r3', 'calendar-pair', 'zuo'],
      ] as const) {
        const art = grid.locator(`[data-testid="learning-art"]:has(img[src*="${src}"])`);
        await art.evaluate((e) => e.scrollIntoView({ block: 'center' }));
        const ov = art.locator(`[data-overlay="${kind}"]`);
        await expect(ov).toHaveCount(1);
        const a = (await art.boundingBox())!;
        for (const chip of await ov.locator('> span').all()) {
          const b = (await chip.boundingBox())!;
          expect(b.x).toBeGreaterThanOrEqual(a.x);
          expect(b.x + b.width).toBeLessThanOrEqual(a.x + a.width);
          expect(b.y + b.height).toBeLessThanOrEqual(a.y + a.height);
        }
        await art.screenshot({
          path: `../../docs/artifacts/m3_5-r3-${shot}-${vp.name}-${theme}.png`,
        });
      }
    });
  }
}
