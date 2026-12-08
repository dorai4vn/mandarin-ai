import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, signIn } from './helpers';

/**
 * R3.1 native Mandarin TTS. The Web Speech API is MOCKED: these tests prove what text, locale, rate and
 * voice the app dispatches — NOT that audible, correct Mandarin comes out of a speaker (owner device test).
 */
type Mock = {
  calls: { text: string; lang: string; rate: number; voice: string | null }[];
  cancels: number;
  network: string[];
};

async function mockSpeech(
  page: Page,
  voices: { name: string; lang: string; localService: boolean }[],
  delayVoices = false,
) {
  await page.addInitScript(
    ({ voices, delayVoices }) => {
      const mock = { calls: [], cancels: 0, network: [] } as unknown as Mock;
      (window as unknown as { __tts: Mock }).__tts = mock;
      const target = new EventTarget();
      let list = delayVoices ? [] : voices;
      let current: { onend: (() => void) | null } | null = null;
      const synth = {
        getVoices: () => list,
        speak(u: {
          text: string;
          lang: string;
          rate: number;
          voice: { name: string } | null;
          onend: (() => void) | null;
        }) {
          mock.calls.push({
            text: u.text,
            lang: u.lang,
            rate: u.rate,
            voice: u.voice?.name ?? null,
          });
          current = u;
        },
        cancel() {
          mock.cancels++;
          current = null;
        },
        addEventListener: (t: string, f: EventListener) => target.addEventListener(t, f),
        removeEventListener: (t: string, f: EventListener) => target.removeEventListener(t, f),
      };
      (window as unknown as { __ttsFinish: () => void }).__ttsFinish = () => current?.onend?.();
      (window as unknown as { __ttsFail: () => void }).__ttsFail = () =>
        (
          current as unknown as { onerror: ((e: { error: string }) => void) | null } | null
        )?.onerror?.({
          error: 'synthesis-failed',
        });
      (window as unknown as { __ttsVoices: () => void }).__ttsVoices = () => {
        list = voices;
        target.dispatchEvent(new Event('voiceschanged'));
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
      const f = window.fetch.bind(window);
      window.fetch = (i, o) => {
        const u = typeof i === 'string' ? i : i instanceof Request ? i.url : String(i);
        if (/speech|tts|cognitiveservices/i.test(u)) mock.network.push(u);
        return f(i, o);
      };
    },
    { voices, delayVoices },
  );
}

const finish = (page: Page) =>
  page.evaluate(() => (window as unknown as { __ttsFinish: () => void }).__ttsFinish());

const calls = (page: Page) => page.evaluate(() => (window as unknown as { __tts: Mock }).__tts);

async function openLesson(page: Page) {
  await signIn(page);
  await page.goto('/library/hsk?lesson=chao-hoi');
  await expect(page.getByTestId('hsk1-words')).toContainText('你好');
}

const ZH = { name: 'Ting-Ting', lang: 'zh-CN', localService: true };
const EN = { name: 'Samantha', lang: 'en-US', localService: true };
const HK = { name: 'Sin-ji', lang: 'zh-HK', localService: true };

test('no autoplay; word, grammar example and sentence speak exact Chinese at 1 and 0.75', async ({
  page,
}) => {
  await mockSpeech(page, [EN, HK, ZH]);
  await openLesson(page);
  expect((await calls(page)).calls).toHaveLength(0);

  const wordCard = page.getByTestId('hsk1-words').locator('li').first();
  const zh = (await wordCard.locator('.hanzi').first().innerText()).trim();
  await expect(wordCard.getByTestId('tts-play')).toHaveText('Nghe');
  await expect(wordCard.getByTestId('tts-slow')).toHaveText('Nghe chậm');
  await wordCard.getByTestId('tts-play').click();
  await wordCard.getByTestId('tts-slow').click();
  await page.getByTestId('hsk1-grammar').getByTestId('tts-play').first().click();
  await page.getByTestId('hsk1-sentence').first().getByTestId('tts-play').click();
  const c = (await calls(page)).calls;
  expect(c).toHaveLength(4);
  expect(c[0]).toMatchObject({ text: zh, lang: 'zh-CN', rate: 1, voice: 'Ting-Ting' });
  expect(c[1]).toMatchObject({ text: zh, rate: 0.75, voice: 'Ting-Ting' });
  for (const x of c) expect(x.text).toMatch(/^[一-鿿，。？！、：—]+$/);
  expect((await calls(page)).network).toEqual([]);
});

test('one at a time, toggle stops, navigation stops, accessible labels', async ({ page }) => {
  await mockSpeech(page, [ZH]);
  await openLesson(page);
  const plays = page.getByTestId('tts-play');
  await plays.nth(0).click();
  await expect(plays.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await plays.nth(1).click();
  await expect(plays.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await expect(plays.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(plays.nth(1)).toHaveAttribute('aria-label', /^Dừng đọc: /);
  await plays.nth(1).click(); // toggle off
  await expect(plays.nth(1)).toHaveAttribute('aria-pressed', 'false');
  expect((await calls(page)).calls).toHaveLength(2);

  await plays.nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(plays.nth(2)).toHaveAttribute('aria-pressed', 'true');
  const before = (await calls(page)).cancels;
  await page.getByTestId('hsk1-next-lesson').click();
  await expect(page.getByTestId('hsk1-lesson-title')).not.toHaveText('Chào hỏi');
  // React effect cleanup may complete just after the new lesson title renders.
  await expect.poll(async () => (await calls(page)).cancels).toBeGreaterThan(before);
  await expect(page.getByTestId('tts-play').first()).toHaveAttribute('aria-pressed', 'false');
});

test('voices that arrive asynchronously enable playback', async ({ page }) => {
  await mockSpeech(page, [ZH], true);
  await openLesson(page);
  await page.evaluate(() => (window as unknown as { __ttsVoices: () => void }).__ttsVoices());
  await expect(page.getByTestId('tts-notice')).toHaveCount(0);
  await page.getByTestId('tts-play').first().click();
  expect((await calls(page)).calls).toHaveLength(1);
});

test('no Mandarin voice: Vietnamese message, controls disabled, nothing spoken (no default voice)', async ({
  page,
}) => {
  await mockSpeech(page, [EN, HK]);
  await openLesson(page);
  await expect(page.getByTestId('tts-notice')).toContainText('chưa có giọng đọc tiếng Trung');
  await expect(page.getByTestId('tts-play').first()).toBeDisabled();
  expect((await calls(page)).calls).toHaveLength(0);
});

test('network-only voice is disclosed before playback', async ({ page }) => {
  await mockSpeech(page, [{ name: 'Google 普通话', lang: 'zh-CN', localService: false }]);
  await openLesson(page);
  await expect(page.getByTestId('tts-notice')).toContainText('qua mạng');
});

test('unsupported browser: Vietnamese message, no controls, no crash', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
    delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance;
  });
  await openLesson(page);
  await expect(page.getByTestId('tts-play')).toHaveCount(0);
  await expect(page.getByTestId('hsk1-words')).toContainText('你好');
});

for (const size of [
  { width: 390, height: 800 },
  { width: 768, height: 900 },
  { width: 1440, height: 900 },
]) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`controls do not overflow ${size.width} ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize(size);
      await mockSpeech(page, [ZH]);
      await openLesson(page);
      await expectNoHorizontalScroll(page);
      const box = await page.getByTestId('hsk1-words').locator('li').first().boundingBox();
      const btn = await page.getByTestId('tts-slow').first().boundingBox();
      expect(btn!.x + btn!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
      await page.screenshot({ path: `test-results/r31-tts-${size.width}-${scheme}.png` });
    });
  }
}

test.describe('R3.1.2 each listen click reads the same text exactly twice', () => {
  for (const [testid, rate] of [
    ['tts-play', 1],
    ['tts-slow', 0.75],
  ] as const) {
    test(`${testid}: two utterances, same text/voice/rate, 800ms gap, no third`, async ({
      page,
    }) => {
      await mockSpeech(page, [ZH]);
      await openLesson(page);
      const b = page.getByTestId(testid).first();
      await b.click();
      expect((await calls(page)).calls).toHaveLength(1);
      const t0 = Date.now();
      await finish(page);
      await expect(b).toHaveAttribute('aria-pressed', 'true'); // pressed through the gap
      await page.waitForTimeout(400);
      expect((await calls(page)).calls).toHaveLength(1); // still in the gap
      await expect.poll(async () => (await calls(page)).calls.length).toBe(2);
      expect(Date.now() - t0).toBeGreaterThanOrEqual(780);
      await expect(b).toHaveAttribute('aria-pressed', 'true');
      await finish(page);
      await expect(b).toHaveAttribute('aria-pressed', 'false');
      await page.waitForTimeout(1200);
      const c = (await calls(page)).calls;
      expect(c).toHaveLength(2);
      expect(c[1]).toEqual(c[0]);
      expect(c[0]).toMatchObject({ rate, voice: 'Ting-Ting', lang: 'zh-CN' });
    });
  }

  test('stop during first read, gap and second read; no later read', async ({ page }) => {
    await mockSpeech(page, [ZH]);
    await openLesson(page);
    const b = page.getByTestId('tts-play').first();
    await b.click();
    await b.click(); // stop during first
    await finish(page);
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls).toHaveLength(1);

    await b.click();
    await finish(page);
    await b.click(); // stop during gap
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls).toHaveLength(2);
    await expect(b).toHaveAttribute('aria-pressed', 'false');

    await b.click();
    await finish(page);
    await expect.poll(async () => (await calls(page)).calls.length).toBe(4);
    await b.click(); // stop during second
    await finish(page);
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls).toHaveLength(4);
  });

  test('switch speed in gap and navigation cancel pending repeat; error stops repeat', async ({
    page,
  }) => {
    await mockSpeech(page, [ZH]);
    await openLesson(page);
    await page.getByTestId('tts-play').first().click();
    await finish(page);
    await page.getByTestId('tts-slow').first().click(); // switch during gap
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls.map((c) => c.rate)).toEqual([1, 0.75]);

    await finish(page);
    await page.getByTestId('hsk1-next-lesson').click();
    await expect(page.getByTestId('hsk1-lesson-title')).not.toHaveText('Chào hỏi');
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls).toHaveLength(2);

    await page.getByTestId('tts-play').first().click();
    await page.evaluate(() => (window as unknown as { __ttsFail: () => void }).__ttsFail());
    await page.waitForTimeout(1100);
    expect((await calls(page)).calls).toHaveLength(3);
    await expect(page.getByTestId('tts-notice')).toBeVisible();
  });
});
