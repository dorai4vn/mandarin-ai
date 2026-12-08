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

test('curriculum module leads to a lesson, practice works and words reach the dictionary', async ({
  page,
}) => {
  await open(page, '/library/hsk');
  await expect(
    page.getByRole('link', { name: /Thư viện/ }).and(page.locator('main a')),
  ).toHaveCount(0);
  await expect(page.getByTestId('hsk1-coverage')).toContainText('/246 chữ');
  await expect(page.getByTestId('hsk1-coverage')).toContainText('Chưa phải toàn bộ');
  await expect(page.getByTestId('hsk1-alignment-unit')).toHaveCount(4);
  await expect(page.getByTestId('hsk1-alignment')).toContainText('mục tiêu');
  await expect(page.locator('main')).not.toContainText(/đề cương|kỳ thi|exam/i);
  await page.getByTestId('hsk1-lesson-link').first().click();
  await expect(page.getByTestId('hsk1-lesson-title')).toHaveText('Chào hỏi');
  await expect(page.getByTestId('hsk1-words')).toContainText('你好');
  await expectNoHorizontalScroll(page);

  // practice: answer every question correctly via the data-correct marker
  for (let n = 1; n <= 6; n++) {
    await expect(page.getByTestId('hsk1-practice')).toContainText(`Câu ${n}/6`);
    const option = page.locator('[data-testid="hsk1-option"][data-correct="true"]');
    await expect(option).toBeEnabled();
    await option.click();
    await expect(page.getByTestId('hsk1-next')).toBeVisible();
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
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');
  await expect(page.getByTestId('hsk1-next-lesson')).toHaveAttribute(
    'href',
    '/library/hsk?lesson=nguoi-gia-dinh',
  );
  await page.getByTestId('hsk1-next-lesson').click();
  await expect(page).toHaveURL(/lesson=nguoi-gia-dinh/);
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
  const targets = [
    { url: '/library/hsk?lesson=chao-hoi', ready: 'hsk1-lesson' },
    { url: '/library/hsk', ready: 'hsk1-overview' },
  ];
  for (const { url, ready } of targets) {
    await page.goto(url);
    await expect(page.getByTestId(ready)).toBeVisible();
    // Condition-based: scroll to the end and measure in one step, retried until
    // layout (lazy content, fonts, bottom-bar padding) has settled and the last
    // element sits fully above the bar / viewport bottom.
    await expect
      .poll(
        async () => {
          const limit = (await bar.isVisible())
            ? await bar.evaluate((el) => el.getBoundingClientRect().top)
            : await page.evaluate(() => window.innerHeight);
          const m = await page.evaluate(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            const main = document.querySelector('main');
            let last: Element | null = main;
            while (last?.lastElementChild) last = last.lastElementChild;
            const maxY = document.documentElement.scrollHeight - window.innerHeight;
            return {
              bottom: last ? last.getBoundingClientRect().bottom : 0,
              atEnd: Math.abs(window.scrollY - maxY) <= 1,
            };
          });
          return m.atEnd && m.bottom <= limit;
        },
        { message: `last content of ${url} reachable above bottom bar` },
      )
      .toBe(true);
  }
});

for (const id of ['phien-am', 'net-chu', 'bien-dieu']) {
  test(`foundation lesson ${id} shows teaching and a working drill`, async ({ page }) => {
    await open(page, `/library/hsk?lesson=${id}`);
    await expect(page.getByTestId('hsk1-guide')).toBeVisible();
    await expect(page.getByTestId('hsk1-guide').locator('h3').first()).toBeVisible();
    await expectNoHorizontalScroll(page);
    for (let n = 0; n < 12; n++) {
      if (await page.getByTestId('hsk1-drill-done').isVisible()) break;
      await page.locator('[data-testid="hsk1-drill-option"][data-correct="true"]').click();
      await page.getByTestId('hsk1-drill-next').click();
    }
    await expect(page.getByTestId('hsk1-drill-done')).toContainText(/\d+\/\d+/);
  });
}
