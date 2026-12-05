import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { deviceClass, expectNoHorizontalScroll } from './helpers';

const OUT = join(process.cwd(), '../../docs/artifacts/r1-hotfix-history-tab');
const CHAPTERS = [
  ['01', ['天', '地', '日', '月']],
  ['02', ['人', '父', '母', '子']],
  ['03', ['山', '水', '火', '木']],
] as const;

/** Real navigation: sidebar / more-sheet link "Hán tự trực quan", then tab "Lịch sử Hán tự". */
async function openViaNav(page: Page) {
  await page.goto('/');
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
  const cls = deviceClass(page);
  if (cls === 'phone') {
    await page.getByTestId('nav-more').click();
    await page
      .getByTestId('more-sheet')
      .getByRole('link', { name: 'Hán tự trực quan', exact: true })
      .click();
  } else {
    const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
    await nav.getByRole('link', { name: 'Hán tự trực quan', exact: true }).click();
  }
  await expect(page.getByTestId('learning-gallery')).toBeVisible();
  await page.getByTestId('hsk-tab-history').click();
  await expect(page.getByTestId('discovery-preview')).toBeVisible({ timeout: 15_000 });
}

test.describe('Hotfix: integrated Lịch sử Hán tự tab shows Hanzi Discovery', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`sidebar click → 3 chapters, 12 chars, art, 59 runtime stops (${scheme})`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ colorScheme: scheme });
      mkdirSync(OUT, { recursive: true });
      await openViaNav(page);
      await expect(page).not.toHaveURL(/lab\/hanzi-discovery/);
      // Old 山 pilot is gone from this tab; HSK header + 246 gallery intact.
      await expect(page.getByTestId('hanzi-history')).toHaveCount(0);
      await expect(page.getByTestId('hsk-module-header')).toBeVisible();
      // Learner presentation: no owner-review metadata.
      await expect(page.getByTestId('discovery-preview-banner')).toHaveCount(0);
      await expect(page.getByTestId('discovery-checklist')).toHaveCount(0);
      await expect(
        page.getByTestId('discovery-glyph').and(page.locator('[data-kind="pending"]')),
      ).toHaveCount(0);

      let total = 0;
      for (const [num, glyphs] of CHAPTERS) {
        await page.getByTestId(`discovery-chapter-${num}`).click();
        await expect(page).not.toHaveURL(/lab\/hanzi-discovery/);
        await expect(page.getByTestId(`discovery-chapter-${num}`)).toHaveAttribute(
          'aria-current',
          'page',
        );
        for (const g of glyphs) {
          await page.getByTestId(`discovery-card-${g}`).click();
          await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', g);
          await expect(page.getByTestId('discovery-story')).toBeVisible();
          const n = Number(await page.getByTestId('discovery-timeline').getAttribute('data-count'));
          expect(n).toBeGreaterThanOrEqual(3);
          total += n;
          // Actual art (separate layer) is loaded, not a blank/empty frame.
          const art = page.getByTestId('discovery-art').locator('img');
          if (await art.count()) {
            await art.scrollIntoViewIfNeeded();
            await expect
              .poll(() => art.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
              .toBe(true);
          }
          // Every shown stop renders an image or text glyph — never a private/pending tile.
          for (let k = 1; k <= n; k++) {
            await page.getByTestId(`discovery-stop-${k}`).click();
            await expect(page.getByTestId('discovery-stop-panel')).toBeVisible();
            await expect(
              page.getByTestId('discovery-stop-panel').locator('[data-kind="pending"]'),
            ).toHaveCount(0);
          }
        }
        await expectNoHorizontalScroll(page);
        await page.screenshot({
          path: join(OUT, `${info.project.name}-${scheme}-chapter${num}.png`),
          fullPage: true,
        });
      }
      expect(total).toBe(59);
    });
  }

  test('deep link ?tab=history opens the integrated tab; keyboard tabs work', async ({ page }) => {
    await page.goto('/lab/visual-mnemonic?tab=history');
    await expect(page.getByTestId('hsk-tab-history')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('discovery-preview')).toBeVisible({ timeout: 15_000 });
    await page.getByTestId('discovery-card-天').focus();
    await page.getByTestId('discovery-stop-1').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('discovery-stop-2')).toHaveAttribute('aria-selected', 'true');
    // Separate lab route is unchanged.
    await page.goto('/lab/hanzi-discovery');
    await expect(page.getByTestId('discovery-preview-banner')).toBeVisible();
  });
});
