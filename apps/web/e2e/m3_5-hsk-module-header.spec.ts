import { expect, test } from '@playwright/test';
import { expectNoHorizontalScroll, screenshot } from './helpers';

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
      await screenshot(page, info, `hsk-header-page-${scheme}`);
    });
  }
});
