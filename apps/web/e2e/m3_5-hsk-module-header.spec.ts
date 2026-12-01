import { expect, test } from '@playwright/test';
import { expectNoHorizontalScroll } from './helpers';

test.describe('HSK 3.0 module header (Visual Hanzi)', () => {
  test('counts, level pills, disclaimer, gallery preserved', async ({ page }) => {
    await page.goto('/lab/visual-mnemonic');
    await expect(page.getByTestId('hsk-module-title')).toHaveText('HSK 3.0 · Cấp 1');
    await expect(page.getByTestId('hsk-stat-characters')).toContainText('246 chữ Hán');
    await expect(page.getByTestId('hsk-stat-images')).toContainText('194 hình gợi nhớ');
    await expect(page.getByTestId('hsk-stat-supplementary')).toContainText('52 thẻ bổ trợ');
    await expect(page.getByTestId('hsk-stat-supplementary')).toContainText(
      '42 câu ví dụ + 7 đếm số + 3 so sánh',
    );
    await expect(page.getByTestId('hsk-level-1')).toHaveAttribute('aria-pressed', 'true');
    for (const id of [2, 3]) {
      const b = page.getByTestId(`hsk-level-${id}`);
      await expect(b).toBeDisabled();
      await expect(b).toContainText('Sắp ra mắt');
    }
    await expect(page.getByTestId('learning-summary')).toHaveCount(0);
    await expect(page.getByTestId('learning-notice')).toHaveText(
      'Gợi nhớ hiện đại — không phải bằng chứng lịch sử.',
    );
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(246);
    await page.getByTestId('learning-filter-contextual').click();
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(42);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`layout + screenshot (${scheme})`, async ({ page }, info) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/lab/visual-mnemonic');
      const header = page.getByTestId('hsk-module-header');
      await expect(header).toBeVisible();
      await expectNoHorizontalScroll(page);
      const box = await header.boundingBox();
      expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
      await info.attach(`${info.project.name}-hsk-header-${scheme}`, {
        body: await header.screenshot(),
        contentType: 'image/png',
      });
      // Bounded captures (viewport-sized): the 246-card gallery makes a fullPage PNG exceed the
      // 32767px limit. Top-of-page + scrolled-to-grid cover the whole screen styling.
      await info.attach(`${info.project.name}-hsk-screen-top-${scheme}`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
      await page.getByTestId('learning-grid').scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -80));
      await info.attach(`${info.project.name}-hsk-screen-grid-${scheme}`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    });
  }

  test('tabs: mnemonic / history under shared header, keyboard accessible', async ({ page }) => {
    await page.goto('/lab/visual-mnemonic');
    const mn = page.getByTestId('hsk-tab-mnemonic');
    const hi = page.getByTestId('hsk-tab-history');
    await expect(mn).toHaveAttribute('aria-selected', 'true');
    await mn.focus();
    await page.keyboard.press('ArrowRight');
    await expect(hi).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('hsk-module-header')).toBeVisible();
    await expect(page.getByTestId('hsk-panel-history')).toBeVisible();
    await expect(page.getByTestId('hsk-panel-mnemonic')).toBeHidden();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(246);
  });

  test('history tab renders real 山 history (mouse/touch), retains filter', async ({
    page,
  }, info) => {
    await page.goto('/lab/visual-mnemonic');
    await page.getByTestId('learning-filter-contextual').click();
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(42);
    await page.getByTestId('hsk-tab-history').click();
    const h = page.getByTestId('hanzi-history');
    await expect(h).toBeVisible({ timeout: 10_000 });
    await expect(h).toHaveAttribute('data-glyph', '山');
    await expect(page.getByTestId('hanzi-history-loading')).toHaveCount(0);
    await expect(page.getByTestId('hanzi-history-stage')).toBeVisible();
    await expect(page.getByTestId('hanzi-review-status')).toHaveText('Chưa được chủ dự án duyệt');
    await page.getByTestId('hanzi-play').click();
    await expect(page.getByTestId('hanzi-history-controls')).toBeVisible();
    // Inactive gallery is unmounted (no hidden 246-card DOM) but filter state survives.
    await expect(page.getByTestId('learning-grid')).toHaveCount(0);
    await info.attach(`${info.project.name}-hsk-history`, {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
    await page.getByTestId('hsk-tab-mnemonic').click();
    await expect(page.getByTestId('learning-filter-contextual')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(42);
  });

  test('history chunk failure shows error, retry recovers', async ({ page }) => {
    let fail = true;
    await page.route('**/_next/static/chunks/*.js', async (route) => {
      const res = await route.fetch();
      const body = await res.text();
      if (fail && body.includes('hanzi-history-stage')) return route.abort('failed');
      return route.fulfill({ response: res, body });
    });
    await page.goto('/lab/visual-mnemonic');
    await page.getByTestId('hsk-tab-history').click();
    await expect(page.getByTestId('hanzi-history-offline')).toBeVisible({ timeout: 15_000 });
    fail = false;
    await page.getByRole('button', { name: 'Thử lại' }).click();
    await expect(page.getByTestId('hanzi-history')).toHaveAttribute('data-glyph', '山');
    await expect(page.getByTestId('hanzi-history-loading')).toHaveCount(0);
  });
});
