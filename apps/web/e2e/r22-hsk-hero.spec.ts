import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, screenshot, signIn } from './helpers';

/**
 * R2.2 HSK overview polish: dark navy/jade hero with the approved dark mark (intrinsic aspect,
 * decorative), one page heading, four metrics, all 42 lesson links, readable contrast, no tofu.
 */
async function open(page: Page) {
  await signIn(page);
  await page.goto('/library/hsk');
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
}

for (const scheme of ['light', 'dark'] as const) {
  test(`hero, mark, metrics and 42 lesson links (${scheme})`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    const hero = page.getByTestId('hsk1-hero');
    await expect(hero).toBeVisible();
    await expect(hero.getByRole('heading', { level: 2 })).toHaveCount(1);
    await expect(page.getByTestId('hsk1-progress')).toContainText('bài');
    await expect(page.getByTestId('hsk1-metric-lessons')).toBeVisible();
    await expect(hero.getByTestId('hsk1-resume')).toBeVisible();

    const links = await page
      .getByTestId('hsk1-lesson-link')
      .evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(links).toHaveLength(42);
    expect(new Set(links).size).toBe(42);

    // Brand mark: original dark file, decorative, intrinsic aspect (desktop only).
    const mark = page.getByTestId('hsk1-hero-mark');
    if (await mark.isVisible()) {
      await expect(mark).toHaveAttribute('src', '/brand/mark-dark.webp');
      await expect(mark).toHaveAttribute('alt', '');
      const m = await mark.evaluate((el: HTMLImageElement) => ({
        nw: el.naturalWidth,
        nh: el.naturalHeight,
        w: el.getBoundingClientRect().width,
        h: el.getBoundingClientRect().height,
      }));
      expect(m.nw).toBeGreaterThan(0);
      expect(Math.abs(m.w / m.h - m.nw / m.nh)).toBeLessThan(0.02);
      // R2.3.2: decorative watermark — 180–220px, 10–15% opacity, absolute, non-interactive.
      expect(m.w).toBeGreaterThanOrEqual(180);
      expect(m.w).toBeLessThanOrEqual(220);
      const w = await mark.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { o: Number(cs.opacity), pos: cs.position, pe: cs.pointerEvents };
      });
      expect(w.o).toBeGreaterThanOrEqual(0.1);
      expect(w.o).toBeLessThanOrEqual(0.15);
      expect(w.pos).toBe('absolute');
      expect(w.pe).toBe('none');
      const box = await hero.boundingBox();
      if (box && box.width > 900) expect(box.height).toBeLessThan(340);
    }

    // Contrast of hero text over its dark gradient (measured against the darkest/lightest stops).
    const ratio = await hero.evaluate(() => {
      const lum = (c: number[]) => {
        const f = c.map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * f[0]! + 0.7152 * f[1]! + 0.0722 * f[2]!;
      };
      const bg = [0x0f, 0x5a, 0x52]; // lightest gradient stop
      const out: number[] = [];
      document
        .querySelectorAll('[data-testid="hsk1-hero"] p, [data-testid="hsk1-hero"] h2')
        .forEach((el) => {
          const m = getComputedStyle(el)
            .color.match(/\d+(\.\d+)?/g)!
            .map(Number);
          const l1 = lum(m.slice(0, 3));
          const l2 = lum(bg);
          out.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
        });
      return Math.min(...out);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);

    await expectNoHorizontalScroll(page);
    await screenshot(page, info, `hsk-overview-${scheme}`);
  });
}
