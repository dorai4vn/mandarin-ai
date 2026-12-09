import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, signIn } from './helpers';

/** R3.2.1.1 compact vocabulary, quick navigation and the single practice workspace. Web Speech is mocked. */
async function mockSpeech(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    const spoken: string[] = [];
    let cur: { onend: (() => void) | null } | null = null;
    w.__spoken = spoken;
    w.__cancels = 0;
    w.__end = () => cur?.onend?.();
    const synth = {
      getVoices: () => [{ name: 'Ting-Ting', lang: 'zh-CN', localService: true }],
      speak(u: { text: string } & typeof cur) {
        spoken.push(u.text);
        cur = u;
      },
      cancel() {
        (w.__cancels as number)++;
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

test.beforeEach(async ({ page }) => {
  await mockSpeech(page);
  await signIn(page);
  await page.goto('/library/hsk?lesson=chao-hoi');
  await expect(page.getByTestId('hsk1-lesson')).toBeVisible();
});

test('vocabulary preview, expand and collapse keep every word and control', async ({ page }) => {
  const items = page.getByTestId('hsk1-words').locator('> li');
  const total = await items.count();
  expect(total).toBeGreaterThan(3);
  const width = page.viewportSize()!.width;
  const preview = width >= 768 ? 6 : 3;
  const toggle = page.getByTestId('hsk1-words-toggle');
  const visibleCount = () =>
    items.evaluateAll((l) => l.filter((e) => (e as HTMLElement).offsetParent !== null).length);
  if (total <= preview) {
    expect(await visibleCount()).toBe(total);
    await expect(toggle).toBeHidden();
    return;
  }
  expect(await visibleCount()).toBe(preview);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveText(`Xem thêm ${total - preview} từ`, { useInnerText: true });
  // hidden rows are not focusable: only visible rows expose Nghe / Nghe chậm
  const visibleButtons = await page
    .getByTestId('hsk1-words')
    .getByTestId('tts-play')
    .evaluateAll((b) => b.filter((e) => (e as HTMLElement).offsetParent !== null).length);
  expect(visibleButtons).toBe(preview);
  const first = items.first();
  await expect(first.getByTestId('tts-play')).toHaveText('Nghe');
  await expect(first.getByTestId('tts-slow')).toHaveText('Nghe chậm');
  await expectNoHorizontalScroll(page);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveText('Thu gọn');
  expect(await visibleCount()).toBe(total);
  await toggle.click();
  expect(await visibleCount()).toBe(preview);

  // reset on lesson navigation
  await toggle.click();
  await page.getByTestId('hsk1-next-lesson').click();
  await expect(page.getByTestId('hsk1-lesson-title')).not.toHaveText('Chào hỏi');
  await expect(page.getByTestId('hsk1-words-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expectNoHorizontalScroll(page);
});

test('quick navigation jumps to the named sections and moves focus', async ({ page }) => {
  const nav = page.getByTestId('hsk1-quicknav');
  for (const [label, id] of [
    ['Ngữ pháp', 'hsk1-sec-grammar'],
    ['Câu mẫu', 'hsk1-sec-sent'],
    ['Luyện tập', 'hsk1-sec-practice'],
    ['Từ mới', 'hsk1-sec-words'],
  ] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page.locator(`#${id}`)).toBeFocused();
    // A section near the end cannot reach the top once the document is fully scrolled.
    // Check the actual clamped scroll destination, not an arbitrary viewport coordinate.
    await expect
      .poll(() =>
        page.locator(`#${id}`).evaluate((e) => {
          const root = document.scrollingElement!;
          const top = e.getBoundingClientRect().top;
          const margin = parseFloat(getComputedStyle(e).scrollMarginTop) || 0;
          const max = Math.max(0, root.scrollHeight - root.clientHeight);
          const expected = Math.min(max, Math.max(0, root.scrollTop + top - margin));
          return Math.abs(root.scrollTop - expected);
        }),
      )
      .toBeLessThanOrEqual(2);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await expectNoHorizontalScroll(page);
});

test('workspace: tabs keep both sessions, stop audio, never leak answers', async ({ page }) => {
  const meaningTab = page.getByTestId('hsk1-tab-meaning');
  const listenTab = page.getByTestId('hsk1-tab-listen');
  await expect(meaningTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('hsk1-practice')).toBeVisible();
  await expect(page.getByTestId('listen')).toBeHidden();
  expect(
    await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken.length),
  ).toBe(0);

  // answer one meaning question
  await page.getByTestId('hsk1-option').first().click();
  await page.getByTestId('hsk1-next').click();
  await expect(page.getByTestId('hsk1-practice')).toContainText(/Câu 2\//);

  await listenTab.click();
  await expect(page.getByTestId('hsk1-practice')).toBeHidden();
  await page.getByTestId('listen-start').click();
  expect(await page.locator('[data-testid="listen"] [data-correct]').count()).toBe(0);
  const first = await page.getByTestId('listen-progress').innerText();
  await page.getByTestId('listen').getByTestId('tts-play').click();
  const cancelsBefore = await page.evaluate(
    () => (window as unknown as { __cancels: number }).__cancels,
  );

  await meaningTab.click();
  const cancelsAfter = await page.evaluate(
    () => (window as unknown as { __cancels: number }).__cancels,
  );
  expect(cancelsAfter).toBeGreaterThan(cancelsBefore);
  await expect(page.getByTestId('hsk1-practice')).toContainText(/Câu 2\//);
  await expect(page.getByTestId('listen')).toBeHidden();
  // hidden listening controls are not focusable / locatable as visible
  await expect(page.getByTestId('listen').getByTestId('tts-play')).toBeHidden();

  await listenTab.click();
  await expect(page.getByTestId('listen-progress')).toHaveText(first);
  await expect(page.getByTestId('listen-option').first()).toBeDisabled();
  await expectNoHorizontalScroll(page);
});
