import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, signIn } from './helpers';

/** R3.2.1 listening practice. Web Speech is MOCKED with explicit end/error events (no sleeps). */
async function mockSpeech(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    const spoken: string[] = [];
    let cur: {
      onend: (() => void) | null;
      onerror: ((e: { error: string }) => void) | null;
    } | null = null;
    w.__spoken = spoken;
    w.__end = () => cur?.onend?.();
    w.__fail = () => cur?.onerror?.({ error: 'synthesis-failed' });
    const synth = {
      getVoices: () => [{ name: 'Ting-Ting', lang: 'zh-CN', localService: true }],
      speak(u: { text: string } & typeof cur) {
        spoken.push(u.text);
        cur = u;
      },
      cancel() {
        cur = null;
      },
    };
    class U {
      onstart = null;
      onend: (() => void) | null = null;
      onerror = null;
      voice: unknown = null;
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: U, configurable: true });
  });
}

async function listenAudio(page: Page) {
  const before = await page.evaluate(
    () => (window as unknown as { __spoken: string[] }).__spoken.length,
  );
  await page.getByTestId('listen').getByTestId('tts-play').click();
  await page.evaluate(() => (window as unknown as { __end: () => void }).__end());
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length))
    .toBe(before + 2);
  await page.evaluate(() => (window as unknown as { __end: () => void }).__end());
}

test.beforeEach(async ({ page }) => {
  await mockSpeech(page);
  await signIn(page);
  await page.goto('/library/hsk?lesson=chao-hoi');
  // R3.2.1.1: meaning and listening share one workspace; open the listening tab first.
  await page.getByTestId('hsk1-tab-listen').click();
  await expect(page.getByTestId('hsk1-listen-section')).toBeVisible();
});

test('answers are locked until audio completes; no answer leaks; round completes session-only', async ({
  page,
}) => {
  const root = page.getByTestId('listen');
  await expect(root).toContainText('chưa được lưu');
  await page.getByTestId('listen-start').click();
  const opts = page.getByTestId('listen-option');
  await expect(opts.first()).toBeDisabled();
  await expect(root.getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
  expect(await root.locator('[data-correct]').count()).toBe(0);

  const total = Number((await page.getByTestId('listen-progress').innerText()).split('/')[1]);
  for (let i = 0; i < total; i++) {
    await listenAudio(page);
    await expect(opts.first()).toBeEnabled();
    await opts.first().click();
    await expect(page.getByTestId('listen-feedback')).toBeVisible();
    await expect(opts.first()).toBeDisabled();
    await page.getByTestId('listen-next').click();
  }
  const progress = page.getByTestId('listen-progress');
  const result = page.getByTestId('listen-result');
  await expect(progress.or(result)).toBeVisible();
  if (await progress.isVisible()) {
    await expect(progress).toContainText('Làm lại');
    const retries = Number((await progress.innerText()).split('/')[1]);
    expect(retries).toBeLessThanOrEqual(total);
    for (let i = 0; i < retries; i++) {
      await listenAudio(page);
      await opts.first().click();
      await page.getByTestId('listen-next').click();
    }
    await expect(page.getByTestId('listen-score')).toContainText('làm lại đúng');
  }
  await expect(page.getByTestId('listen-result')).toBeVisible();
  await expect(page.getByTestId('listen-score')).toContainText('Lần đầu đúng');
  await expectNoHorizontalScroll(page);
});

test('audio error does not unlock answers; replay works', async ({ page }) => {
  await page.getByTestId('listen-start').click();
  await page.getByTestId('listen').getByTestId('tts-play').click();
  await page.evaluate(() => (window as unknown as { __fail: () => void }).__fail());
  await expect(page.getByTestId('listen-option').first()).toBeDisabled();
  await listenAudio(page);
  await expect(page.getByTestId('listen-option').first()).toBeEnabled();
});

test('each mode starts; leaving stops playback', async ({ page }) => {
  for (const m of ['hanzi', 'meaning', 'pinyin']) {
    await page.getByTestId(`listen-mode-${m}`).click();
    await page.getByTestId('listen-start').click();
    await expect(page.getByTestId('listen-prompt')).toBeVisible();
    await page.getByTestId('listen').getByTestId('tts-play').click();
    await page.getByTestId('listen-close').click();
    await expect(page.getByTestId('listen-start')).toBeVisible();
  }
});

test('a missed Hanzi word returns once; retry score is separate', async ({ page }) => {
  await page.getByTestId('listen-mode-hanzi').click();
  await page.getByTestId('listen-start').click();
  const progress = page.getByTestId('listen-progress');
  const options = page.getByTestId('listen-option');
  const total = Number((await progress.innerText()).split('/')[1]);
  let missed = '';
  for (let i = 0; i < total; i++) {
    await listenAudio(page);
    const word = await page.evaluate(() => {
      const spoken = (window as unknown as { __spoken: string[] }).__spoken;
      return spoken[spoken.length - 1]!;
    });
    const labels = await options.allTextContents();
    const correctIndex = labels.findIndex((label) => label.trim() === word);
    expect(correctIndex).toBeGreaterThanOrEqual(0);
    if (i === 0) {
      missed = word;
      await options.nth(correctIndex === 0 ? 1 : 0).click();
      await expect(page.getByTestId('listen-feedback')).toContainText('Chưa đúng');
    } else {
      await options.nth(correctIndex).click();
      await expect(page.getByTestId('listen-feedback')).toContainText('Chính xác');
    }
    await page.getByTestId('listen-next').click();
  }
  await expect(progress).toHaveText('Làm lại 1/1');
  await expect(options.first()).toBeDisabled();
  await listenAudio(page);
  const retry = await page.evaluate(() => {
    const spoken = (window as unknown as { __spoken: string[] }).__spoken;
    return spoken[spoken.length - 1]!;
  });
  expect(retry).toBe(missed);
  const labels = await options.allTextContents();
  const correctIndex = labels.findIndex((label) => label.trim() === missed);
  expect(correctIndex).toBeGreaterThanOrEqual(0);
  await options.nth(correctIndex).click();
  await page.getByTestId('listen-next').click();
  await expect(page.getByTestId('listen-score')).toContainText(
    'Lần đầu đúng ' + (total - 1) + '/' + total + ' · làm lại đúng 1/1',
  );
});

test('R3.2.2: a graded answer is saved to the listening schedule and survives reload', async ({
  page,
}) => {
  await expect(page.getByTestId('listen-due')).toHaveCount(0);
  await page.getByTestId('listen-mode-hanzi').click();
  await page.getByTestId('listen-start').click();
  await listenAudio(page);
  const word = await page.evaluate(() => {
    const spoken = (window as unknown as { __spoken: string[] }).__spoken;
    return spoken[spoken.length - 1]!;
  });
  const options = page.getByTestId('listen-option');
  const labels = await options.allTextContents();
  const correctIndex = labels.findIndex((l) => l.trim() === word);
  await options.nth(correctIndex === 0 ? 1 : 0).click(); // a miss is due again the same day
  await expect(page.getByTestId('listen-feedback')).toContainText('Chưa đúng');
  await page.getByTestId('listen-close').click();
  await expect(page.getByTestId('listen-due')).toContainText('1 từ');
  await page.reload();
  await page.getByTestId('hsk1-tab-listen').click();
  await expect(page.getByTestId('listen-due')).toContainText('1 từ');
});

test('R3.2.3 due listening review: CTA, due-only round, save/reload and count refresh', async ({
  page,
}) => {
  const root = page.getByTestId('listen');
  await expect(page.getByTestId('listen-start-due')).toHaveCount(0);
  const today = new Date();
  // Seed a known missed word on a past day, then restore the real date.
  await page.clock.setFixedTime(new Date(today.getTime() - 10 * 86_400_000));
  await page.getByTestId('listen-mode-hanzi').click();
  await page.getByTestId('listen-start').click();
  await listenAudio(page);
  const first = await page.evaluate(() => {
    const spoken = (window as unknown as { __spoken: string[] }).__spoken;
    return spoken[spoken.length - 1]!;
  });
  const options = page.getByTestId('listen-option');
  const labels = await options.allTextContents();
  const correctIndex = labels.findIndex((label) => label.trim() === first);
  expect(correctIndex).toBeGreaterThanOrEqual(0);
  await options.nth(correctIndex === 0 ? 1 : 0).click();
  await expect(page.getByTestId('listen-feedback')).toContainText('Chưa đúng');
  await page.getByTestId('listen-close').click();

  await expect(page.getByTestId('listen-saving')).toHaveCount(0);
  await expect(page.getByTestId('listen-unsaved')).toHaveCount(0);
  await page.clock.setFixedTime(today);
  await page.reload();
  await page.getByTestId('hsk1-tab-listen').click();
  const due = page.getByTestId('listen-start-due');
  await expect(due).toBeVisible();
  await expect(root.getByTestId('listen-due')).toContainText('1 từ');
  // normal practice is still offered
  await expect(page.getByTestId('listen-start')).toBeVisible();

  await page.getByTestId('listen-mode-hanzi').click();
  await due.click();
  await expect(page.getByTestId('listen-progress')).toContainText('1/1');
  await listenAudio(page);
  const spoken = await page.evaluate(() => {
    const s = (window as unknown as { __spoken: string[] }).__spoken;
    return s[s.length - 1]!;
  });
  expect(spoken).toBe(first); // only the due word is a target
  const dueLabels = await options.allTextContents();
  const dueCorrectIndex = dueLabels.findIndex((label) => label.trim() === spoken);
  expect(dueCorrectIndex).toBeGreaterThanOrEqual(0);
  await options.nth(dueCorrectIndex).click();
  await expect(page.getByTestId('listen-feedback')).toContainText('Chính xác');
  await page.getByTestId('listen-next').click();
  await expect(page.getByTestId('listen-result')).toBeVisible();
  await expect(page.getByTestId('listen-score')).toContainText('Lần đầu đúng 1/1');
  await expect(page.getByTestId('listen-saved-note')).toBeVisible();
  await page.getByTestId('listen-close').click();
  // counts refresh after the round: the word is no longer due
  await expect(page.getByTestId('listen-start-due')).toHaveCount(0);
  await expect(page.getByTestId('listen-start')).toBeVisible();
});
