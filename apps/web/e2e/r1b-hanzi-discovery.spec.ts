import { expect, test } from '@playwright/test';

test.describe('R1-B Hanzi Discovery preview — chương 01', () => {
  test('4 cards, 5 selectable stops, source collapsed, no tofu codepoint tiles', async ({
    page,
  }) => {
    await page.goto('/lab/hanzi-discovery');
    for (const g of ['天', '地', '日', '月']) {
      await page.getByTestId(`discovery-card-${g}`).click();
      await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', g);
      await expect(page.getByTestId('discovery-timeline')).toHaveAttribute('data-count', '5');
      await expect(page.getByTestId('discovery-story')).toBeVisible();
    }
    await page.getByTestId('discovery-card-地').click();
    // 埊/坔 never rendered as text (no confirmed font coverage) → code point tile.
    await page.getByTestId('discovery-stop-3').click();
    await expect(page.getByTestId('discovery-glyph').last()).toHaveAttribute(
      'data-kind',
      'codepoint',
    );
    await expect(page.getByTestId('discovery-stop-panel')).toContainText('U+57CA');
    // Source note is collapsed by default.
    await expect(page.getByTestId('discovery-source-details')).not.toHaveAttribute('open', '');
  });

  test('keyboard: arrows/Home/End move the selected stop', async ({ page }) => {
    await page.goto('/lab/hanzi-discovery');
    const first = page.getByTestId('discovery-stop-1');
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('discovery-stop-2')).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(page.getByTestId('discovery-stop-5')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('discovery-stop-panel')).toContainText('Hiện đại');
    await page.keyboard.press('ArrowRight');
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('no horizontal page overflow; art layer only where relevant art exists', async ({
    page,
  }) => {
    await page.goto('/lab/hanzi-discovery');
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over).toBeLessThanOrEqual(0);
    await expect(page.getByTestId('discovery-art')).toHaveCount(1); // 天
    await page.getByTestId('discovery-card-地').click();
    await expect(page.getByTestId('discovery-art')).toHaveCount(0);
  });
});
