import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('M3.5 learner visual gallery', () => {
  test('246 cards: 194 originals + 52 r2/r3 replacements, 52 rejected originals absent, no QC labels', async ({
    page,
  }) => {
    await page.goto('/lab/visual-mnemonic');
    const grid = page.getByTestId('learning-grid');
    await expect(grid.locator('li')).toHaveCount(246);
    await expect(grid.locator('img')).toHaveCount(246);
    await expect(grid.locator('[data-representation="image"]')).toHaveCount(193);
    await expect(grid.locator('[data-representation="contextual"]')).toHaveCount(42);
    await expect(grid.locator('[data-representation="counting"]')).toHaveCount(7);
    await expect(grid.locator('[data-representation="contrast"]')).toHaveCount(3);
    await expect(grid.locator('[data-representation="image-caption"]')).toHaveCount(1);
    for (const h of ['昨', '租', '宜'])
      await expect(page.getByTestId(`learning-card-${h}`).locator('img')).toHaveCount(1);
    await expect(page.getByTestId('learning-card-说').locator('img')).toHaveCount(1);
    await expect(grid.locator('[data-testid="context-scene"]')).toHaveCount(0);
    await expect(grid.locator('[data-testid="learning-figure"]')).toHaveCount(0);
    await expect(grid.locator('[data-replacement="r2"]')).toHaveCount(52);
    await expect(grid.locator('img[src*="-r2.webp"]')).toHaveCount(49);
    await expect(grid.locator('img[src*="-r3.webp"]')).toHaveCount(3);
    await expect(page.getByTestId('learning-card-吧').locator('img')).toHaveCount(1);
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/UNCERTAIN|FAIL|PASS|chưa duyệt|ứng viên|Ảnh gốc|sơ bộ/);
    await expect(
      page.getByTestId('learning-card-千').locator('[data-overlay="banknote-denomination"]'),
    ).toHaveText('1000');
    await expect(
      page.getByTestId('learning-card-百').locator('[data-overlay="banknote-denomination"]'),
    ).toHaveText('100');
  });

  test('keyboard filter and axe', async ({ page }) => {
    await page.goto('/lab/visual-mnemonic');
    await page.getByTestId('learning-filter-contextual').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('learning-grid').locator('li')).toHaveCount(42);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
      [],
    );
  });

  test('audit route keeps originals separate', async ({ page }) => {
    await page.goto('/lab/visual-mnemonic/audit');
    await expect(page.getByTestId('artwork-qc-grid').locator('li')).toHaveCount(246);
    await expect(page.getByTestId('artwork-qc-archive-grid').locator('li')).toHaveCount(4);
  });
});
