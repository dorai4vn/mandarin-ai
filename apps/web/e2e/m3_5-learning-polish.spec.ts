import { expect, test } from '@playwright/test';

const SIZES = [
  { name: 'mobile', width: 390, height: 844, cols: 1 },
  { name: 'tablet', width: 820, height: 1180, cols: 2 },
  { name: 'desktop', width: 1440, height: 900, cols: 3 },
] as const;

const lum = (rgb: number[]) => {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(rgb[0]!) + 0.7152 * f(rgb[1]!) + 0.0722 * f(rgb[2]!);
};

for (const vp of SIZES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`equal card heights, readable scenes: ${vp.name} ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('mandarin.theme', t), theme);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/lab/visual-mnemonic');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const grid = page.getByTestId('learning-grid');
      await expect(grid.locator('li')).toHaveCount(246);
      const m = await page.evaluate(() => {
        const cards = Array.from(
          document.querySelectorAll<HTMLElement>('[data-testid="learning-grid"] > li'),
        );
        const heights = cards.map((c) => Math.round(c.getBoundingClientRect().height * 10) / 10);
        const frames = cards.map((c) => {
          const f = c
            .querySelector<HTMLElement>(
              '[data-testid="learning-art"], [data-testid="learning-figure"]',
            )!
            .getBoundingClientRect();
          return Math.round((f.width / f.height) * 100) / 100;
        });
        const sizes: number[] = [];
        document.querySelectorAll<SVGSVGElement>('[data-testid="context-scene"]').forEach((svg) => {
          const k = svg.getBoundingClientRect().width / 320;
          svg.querySelectorAll('text').forEach((t) => {
            sizes.push(parseFloat(getComputedStyle(t).fontSize) * k);
          });
        });
        const ov = Array.from(
          document.querySelectorAll<HTMLElement>('[data-testid="art-overlay"] > span'),
        ).map((el) => {
          const cs = getComputedStyle(el);
          const num = (c: string) =>
            c
              .match(/[\d.]+/g)!
              .slice(0, 3)
              .map(Number);
          return {
            size: parseFloat(cs.fontSize),
            fg: num(cs.color),
            bg: num(cs.backgroundColor),
          };
        });
        const probe = (v: string) => {
          const d = document.createElement('span');
          d.style.color = `var(${v})`;
          document.body.append(d);
          const c = getComputedStyle(d).color;
          d.remove();
          return c
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map(Number);
        };
        const overflow = cards.filter((c) => c.scrollWidth > c.clientWidth + 1).length;
        return {
          heights,
          frames,
          minText: Math.min(...sizes),
          nText: sizes.length,
          fg: probe('--fg-default'),
          raised: probe('--surface-raised'),
          accent: probe('--accent-text'),
          overflow,
          ov,
        };
      });
      expect(new Set(m.heights).size, `heights ${[...new Set(m.heights)]}`).toBe(1);
      expect(new Set(m.frames).size).toBe(1);
      expect(m.frames[0]).toBeCloseTo(4 / 3, 1);
      expect(m.overflow).toBe(0);
      // All 52 temporary visuals (49 r2 + 3 r3) are now images: no SVG fallback scene remains.
      expect(m.nText).toBe(0);
      expect(await page.locator('[data-testid="learning-art"] img').count()).toBe(246);
      // Overlay chips: 10 dialogue + 2 banknote + 32 example-caption + 1 calendar-date + 4 numeral
      // + 2 scoreboard + 1 rent-sign + 2 calendar-pair.
      expect(m.ov.length).toBe(54);
      await expect(page.locator('[data-overlay="rent-sign"] > span')).toContainText('FOR RENT');
      await expect(page.locator('[data-overlay="calendar-pair"] > span')).toHaveCount(2);
      console.log(
        `${vp.name}/${theme}: card h=${m.heights[0]} minSvgText=${m.minText.toFixed(1)}px`,
      );
      if (m.nText > 0) expect(m.minText).toBeGreaterThanOrEqual(vp.name === 'mobile' ? 11 : 12);
      const ratio = (a: number[], b: number[]) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x! + 0.05) / (y! + 0.05);
      };
      // Deterministic overlay chips (r2 images): measured rendered size + contrast.
      for (const o of m.ov) {
        expect(o.size).toBeGreaterThanOrEqual(vp.name === 'mobile' ? 14 : 16);
        expect(ratio(o.fg, o.bg)).toBeGreaterThanOrEqual(4.5);
      }
      expect(ratio(m.fg, m.raised)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(m.accent, m.raised)).toBeGreaterThanOrEqual(4.5);

      await page.getByTestId('learning-filter-contextual').click();
      await page.getByTestId('learning-grid').scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `../../docs/artifacts/m3_5-polish-${theme}-${vp.name}.png`,
        clip: { x: 0, y: 0, width: vp.width, height: Math.min(vp.height, 1200) },
        fullPage: true,
      });
    });
  }
}
