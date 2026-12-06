import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, signIn } from './helpers';

/** R2: learner route for HSK 3.0 L1 — Library tab → lesson → words → practice → add to dictionary. */
async function open(page: Page, path: string) {
  await signIn(page);
  await page.goto(path);
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
}

test('library tab leads to a lesson, practice works and words reach the dictionary', async ({
  page,
}) => {
  await open(page, '/library');
  await page.getByRole('tab', { name: 'HSK 3.0 · Cấp 1' }).click();
  await expect(page.getByTestId('hsk1-coverage')).toContainText('/246 chữ');
  await expect(page.getByTestId('hsk1-coverage')).toContainText('Chưa phải toàn bộ');
  await page.getByTestId('hsk1-lesson-link').first().click();
  await expect(page.getByTestId('hsk1-lesson-title')).toHaveText('Chào hỏi');
  await expect(page.getByTestId('hsk1-words')).toContainText('你好');
  await expectNoHorizontalScroll(page);

  // practice: answer every question correctly via the data-correct marker
  for (;;) {
    if (await page.getByTestId('hsk1-practice-done').isVisible()) break;
    await page.locator('[data-testid="hsk1-option"][data-correct="true"]').click();
    await page.getByTestId('hsk1-next').click();
  }
  await expect(page.getByTestId('hsk1-practice-done')).toContainText('6/6');

  await page.getByTestId('hsk1-add-all').click();
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');
  await page.goto('/dictionary');
  await expect(page.getByTestId('dictionary-row').first()).toBeVisible();
  // learner UI shows no review metadata
  await page.goto('/library/hsk?lesson=chao-hoi');
  await expect(page.locator('main')).not.toContainText(/candidate|draft|pending|owner/i);
  await page.getByTestId('hsk1-next-lesson').click();
  await expect(page.getByTestId('hsk1-lesson-title')).toHaveText('Người và gia đình');
});

test('unknown lesson shows an empty state', async ({ page }) => {
  await open(page, '/library/hsk?lesson=nope');
  await expect(page.getByText('Không tìm thấy bài học')).toBeVisible();
});

test('screenshots: overview and lesson, light and dark', async ({ page }, info) => {
  await open(page, '/library/hsk');
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/library/hsk');
    await expect(page.getByTestId('hsk1-overview')).toBeVisible();
    await page.screenshot({
      path: `../../docs/artifacts/r2/${info.project.name}-overview-${scheme}.png`,
      fullPage: true,
    });
    await page.goto('/library/hsk?lesson=so-dem');
    await expect(page.getByTestId('hsk1-lesson')).toBeVisible();
    await page.screenshot({
      path: `../../docs/artifacts/r2/${info.project.name}-lesson-${scheme}.png`,
      fullPage: true,
    });
  }
});

test('last content stays reachable above the phone bottom bar', async ({ page }) => {
  await open(page, '/library/hsk?lesson=chao-hoi');
  const bar = page.getByTestId('nav-bottom');
  for (const url of ['/library/hsk?lesson=chao-hoi', '/library/hsk']) {
    await page.goto(url);
    await expect(page.locator('main')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const lastBottom = await page.evaluate(() => {
      const main = document.querySelector('main');
      let last: Element | null = main;
      while (last?.lastElementChild) last = last.lastElementChild;
      return last ? last.getBoundingClientRect().bottom : 0;
    });
    if (await bar.isVisible()) {
      const barTop = await bar.evaluate((el) => el.getBoundingClientRect().top);
      expect(lastBottom).toBeLessThanOrEqual(barTop);
    } else {
      expect(lastBottom).toBeLessThanOrEqual(await page.evaluate(() => window.innerHeight));
    }
  }
});
