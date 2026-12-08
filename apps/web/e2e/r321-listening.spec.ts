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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = options.filter({ hasText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = ) });
    await expect(correct).toHaveCount(1);
    if (i === 0) {
      missed = word;
      await options.filter({ hasNotText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = options.filter({ hasText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = ) });
    await expect(correct).toHaveCount(1);
    if (i === 0) {
      missed = word;
      await ) }).first().click();
      await expect(page.getByTestId('listen-feedback')).toContainText('Chưa đúng');
    } else {
      await correct.click();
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
  await options.filter({ hasText: new RegExp(`^${missed}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = options.filter({ hasText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = ) });
    await expect(correct).toHaveCount(1);
    if (i === 0) {
      missed = word;
      await options.filter({ hasNotText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = options.filter({ hasText: new RegExp(`^${word}import { expect, test, type Page } from '@playwright/test';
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
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toHaveAttribute('aria-label', 'Nghe từ');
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
  // Wait for the reducer to render either retry or result before branching.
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
    const correct = ) });
    await expect(correct).toHaveCount(1);
    if (i === 0) {
      missed = word;
      await ) }).first().click();
      await expect(page.getByTestId('listen-feedback')).toContainText('Chưa đúng');
    } else {
      await correct.click();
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
  await ) }).click();
  await page.getByTestId('listen-next').click();
  await expect(page.getByTestId('listen-score')).toContainText(
    `Lần đầu đúng ${total - 1}/${total} · làm lại đúng 1/1`,
  );
});
