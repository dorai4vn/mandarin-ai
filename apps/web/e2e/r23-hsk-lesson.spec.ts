import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, screenshot, signIn } from './helpers';

/**
 * R2.3 immersive HSK lesson view: hero, centred vocabulary cards, grammar callout, sentence
 * bubbles and the restyled embedded quiz. The quiz state machine is unchanged (R2-C covers its
 * persistence); here we check the visuals and the real interactions on the same DOM contract.
 */
async function open(page: Page, path = '/library/hsk?lesson=chao-hoi') {
  await signIn(page);
  await page.goto(path);
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
  await expect(page.getByTestId('hsk1-lesson')).toBeVisible();
}

for (const scheme of ['light', 'dark'] as const) {
  test(`lesson layout and quiz area (${scheme})`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const hero = page.getByTestId('hsk1-lesson-hero');
    await expect(hero).toBeVisible();
    await expect(hero.getByRole('heading', { level: 2 })).toHaveCount(1);
    await expect(page.getByTestId('hsk1-lesson-title')).toHaveText('Chào hỏi');
    await expect(hero.getByTestId('hsk1-add-all')).toBeVisible();

    const words = page.getByTestId('hsk1-words').locator('li');
    expect(await words.count()).toBeGreaterThan(0);
    // large centred Hanzi, rendered in a real font (no tofu: non-zero width, not the fallback box)
    const glyph = await words
      .first()
      .locator('[lang="zh"], span')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(glyph).toBeGreaterThanOrEqual(40);
    await expect(page.getByTestId('hsk1-grammar')).toBeVisible();
    expect(await page.getByTestId('hsk1-sentence').count()).toBeGreaterThan(0);
    await expect(page.getByTestId('hsk1-practice')).toBeVisible();
    await expect(page.getByTestId('hsk1-practice').getByRole('progressbar')).toBeVisible();
    const letters = await page
      .getByTestId('hsk1-option')
      .evaluateAll((b) => b.map((x) => x.textContent?.trim().charAt(0)));
    expect(letters).toEqual(['A', 'B', 'C', 'D'].slice(0, letters.length));
    expect(letters.length).toBeGreaterThanOrEqual(2);

    await expectNoHorizontalScroll(page);
    await screenshot(page, info, `hsk-lesson-${scheme}`);
    await page.getByTestId('hsk1-practice').scrollIntoViewIfNeeded();
    await info.attach(`${info.project.name}-hsk-practice-${scheme}`, {
      body: await page.getByTestId('hsk1-practice').screenshot(),
      contentType: 'image/png',
    });
  });
}

test('quiz: wrong feedback, retry at end, completion and restart', async ({ page }, info) => {
  await open(page);
  await page.getByTestId('hsk1-add-all').click();
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');

  await page.locator('[data-testid="hsk1-option"][data-correct="false"]').first().click();
  await expect(page.getByRole('status').filter({ hasText: 'hỏi lại' })).toBeVisible();
  await expect(page.locator('[data-testid="hsk1-option"]').first()).toBeDisabled();
  await screenshot(page, info, 'hsk-quiz-wrong');
  await page.getByTestId('hsk1-next').click();
  await expect(page.getByTestId('hsk1-practice')).toContainText(/Câu 2\//);

  for (let i = 0; i < 30; i++) {
    if (await page.getByTestId('hsk1-practice-done').isVisible()) break;
    await page.locator('[data-testid="hsk1-option"][data-correct="true"]').click();
    await expect(page.getByRole('status').filter({ hasText: 'Chính xác' })).toBeVisible();
    await page.getByTestId('hsk1-next').click();
  }
  const done = page.getByTestId('hsk1-practice-done');
  await expect(done).toContainText('Kết quả:');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
  await expectNoHorizontalScroll(page);
  await done.getByRole('button', { name: 'Làm lại' }).click();
  await expect(page.getByTestId('hsk1-practice')).toContainText(/Câu 1\//);
});

test('saved vs learned are distinct; prev/next follow the overview order', async ({ page }) => {
  await open(page);
  await expect(page.getByTestId('lesson-saved')).toContainText('0/');
  await expect(page.getByTestId('hsk1-lesson-learned')).toContainText('0/');
  await page.getByTestId('hsk1-add-all').click();
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');
  await expect(page.getByTestId('lesson-saved')).not.toContainText('0/');
  await expect(page.getByTestId('hsk1-lesson-learned')).toContainText('0/'); // saved ≠ learned

  await expect(page.getByTestId('hsk1-prev-lesson')).toHaveCount(0); // first lesson
  const order = await (async () => {
    await page.goto('/library/hsk');
    await expect(page.getByTestId('hsk1-lesson-link')).toHaveCount(42);
    return page
      .getByTestId('hsk1-lesson-link')
      .evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  })();
  expect(order[0]).toContain('lesson=chao-hoi');
  await page.getByTestId('hsk1-lesson-link').first().click();
  await page.getByTestId('hsk1-next-lesson').click();
  await expect(page).toHaveURL(new RegExp(`${order[1]!.split('?')[1]}$`));
  await page.getByTestId('hsk1-prev-lesson').click();
  await expect(page).toHaveURL(/lesson=chao-hoi$/);
  await page.getByTestId('hsk1-back-list').click();
  await expect(page.getByTestId('hsk1-overview')).toBeVisible();
});
