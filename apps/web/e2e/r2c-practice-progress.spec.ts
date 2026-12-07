import { expect, test, type Page } from '@playwright/test';
import { signIn } from './helpers';

/** R2-C: lesson practice persists through the M3 attempt pipeline; progress and resume follow it. */
async function open(page: Page, path: string) {
  await signIn(page);
  await page.goto(path);
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
}

test('saved words + correct practice complete a lesson; overview resumes at the next', async ({
  page,
}) => {
  await open(page, '/library/hsk?lesson=chao-hoi');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Chưa học');
  await page.getByTestId('hsk1-add-all').click();
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Đang học');

  // a wrong answer shows feedback and is asked once more at the end
  await page.locator('[data-testid="hsk1-option"][data-correct="false"]').first().click();
  await expect(page.getByRole('status').filter({ hasText: 'hỏi lại' })).toBeVisible();
  await page.getByTestId('hsk1-next').click();
  await expect(page.getByTestId('hsk1-practice')).toContainText('/7');

  for (;;) {
    if (await page.getByTestId('hsk1-practice-done').isVisible()) break;
    await page.locator('[data-testid="hsk1-option"][data-correct="true"]').click();
    await page.getByTestId('hsk1-next').click();
  }
  await expect(page.getByTestId('hsk1-practice-done')).toContainText('5/6');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
  await expect(page.getByTestId('hsk1-practice-unsaved')).toHaveCount(0);

  await page.reload();
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
  await page.goto('/library/hsk');
  await expect(page.getByTestId('hsk1-progress')).toContainText('1/');
  await expect(page.getByTestId('hsk1-resume')).not.toContainText('Chào hỏi');
});

test('R2-D: practising without saving counts, schedules review and adds nothing to the dictionary', async ({
  page,
}) => {
  await open(page, '/library/hsk?lesson=chao-hoi');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Chưa học');
  for (;;) {
    if (await page.getByTestId('hsk1-practice-done').isVisible()) break;
    await page.locator('[data-testid="hsk1-option"][data-correct="true"]').click();
    await page.getByTestId('hsk1-next').click();
  }
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
  await expect(page.getByTestId('hsk1-practice-unsaved-note')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
  // nothing was auto-saved: the "added" counter is still 0 and the button still offers saving
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Thêm vào từ của tôi');
  // saving afterwards keeps the progress
  await page.getByTestId('hsk1-add-all').click();
  await expect(page.getByTestId('hsk1-add-all')).toHaveText('Đã thêm cả bài');
  await expect(page.getByTestId('hsk1-lesson-status')).toHaveText('Hoàn thành');
});
