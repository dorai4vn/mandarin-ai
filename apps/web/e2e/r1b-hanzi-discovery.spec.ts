import { expect, test } from '@playwright/test';
import { servePrivateGlyphs } from './helpers/privateHarness';

test('R1-A13 home entry links to the discovery lab', async ({ page }) => {
  await page.goto('/');
  const entry = page.getByTestId('home-hanzi-discovery').getByRole('link');
  await expect(entry).toHaveAttribute('href', '/lab/hanzi-discovery');
  await entry.click();
  await expect(page.getByTestId('discovery-chapter-nav')).toBeVisible();
});

test.describe('R1-B Hanzi Discovery preview — chương 01', () => {
  test('4 cards, 5 selectable stops, source collapsed, real variant glyphs', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/lab/hanzi-discovery');
    for (const g of ['天', '地', '日', '月']) {
      await page.getByTestId(`discovery-card-${g}`).click();
      await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', g);
      await expect(page.getByTestId('discovery-timeline')).toHaveAttribute('data-count', '5');
      await expect(page.getByTestId('discovery-story')).toBeVisible();
    }
    await page.getByTestId('discovery-card-地').click();
    await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', '地');
    // 埊/坔 render as real characters with the bundled local variant font (code point = metadata only).
    for (const [stop, ch, cp] of [
      ['discovery-stop-3', '埊', 'U+57CA'],
      ['discovery-stop-4', '坔', 'U+5754'],
    ] as const) {
      await page.getByTestId(stop).click();
      await expect(page.getByTestId(stop)).toHaveAttribute('aria-selected', 'true');
      const glyph = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph-text');
      await expect(glyph).toHaveText(ch);
      await expect(glyph).toHaveAttribute('data-codepoint', cp);
      await expect(page.getByTestId(stop).getByTestId('discovery-glyph-text')).toHaveText(ch);
    }
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('16px "Discovery Variants TC"', '\u57CA\u5754');
    });
    expect(loaded).toBe(true);
    // Proof the glyphs have real outlines (not .notdef): pixels with the local font differ from the
    // fallback-font render (tofu) for every variant character.
    const distinct = await page.evaluate(async () => {
      await document.fonts.load('48px "Discovery Variants TC"', '\u3B6C\u57CA\u5754\u5172\u44B6');
      const draw = (ch: string, fam: string) => {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const x = c.getContext('2d')!;
        x.font = `48px ${fam}`;
        x.fillText(ch, 4, 50);
        return c.toDataURL();
      };
      return ['\u3B6C', '\u57CA', '\u5754', '\u5172', '\u44B6'].map(
        (ch) => draw(ch, '"Discovery Variants TC"') !== draw(ch, 'sans-serif'),
      );
    });
    expect(distinct).toEqual([true, true, true, true, true]);
    const fontReq = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((r) => r.name)
        .filter((n) => /\.woff2/.test(n)),
    );
    expect(fontReq.every((n) => new URL(n).origin === new URL(page.url()).origin)).toBe(true);
    // Source note is collapsed by default.
    await expect(page.getByTestId('discovery-source-details')).not.toHaveAttribute('open', '');
  });

  test('keyboard: arrows/Home/End move the selected stop', async ({ page }) => {
    await page.goto('/lab/hanzi-discovery');
    const first = page.getByTestId('discovery-stop-1');
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('discovery-stop-2')).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(page.getByTestId('discovery-stop-5')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('discovery-stop-panel')).toContainText('Hiện đại');
    await page.keyboard.press('ArrowRight');
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('no horizontal page overflow; art layer only where relevant art exists', async ({
    page,
  }) => {
    await page.goto('/lab/hanzi-discovery');
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over).toBeLessThanOrEqual(0);
    await expect(page.getByTestId('discovery-art')).toHaveCount(1); // 天
    await page.getByTestId('discovery-card-地').click();
    await expect(page.getByTestId('discovery-art')).toHaveCount(1); // 地: project-original vector art
    await expect(page.getByTestId('discovery-art-none')).toHaveCount(0);
  });

  test('all 20 stops interact; each mapped private SVG loads with real, non-blank pixels', async ({
    page,
  }) => {
    // Exact expected mapping: "<glyph>:<stop>" -> local file. Stops not listed must render text, not an image.
    const EXPECTED: Record<string, string> = {
      '天:1': 'tian-oracle.svg',
      '天:2': 'tian-bronze-shang.svg',
      '天:4': 'tian-clerical-han.svg',
      '地:1': 'di-bronze.svg',
      '地:2': 'di-silk.svg',
      '日:1': 'ri-oracle.svg',
      '日:2': 'ri-lishu-1.svg',
      '日:3': 'ri-lishu-3.svg',
      '日:4': 'ri-lishu-4.svg',
      '月:1': 'yue-oracle.svg',
      '月:2': 'yue-oracle-2.svg',
      '月:3': 'yue-lishu-2.svg',
      '月:4': 'yue-lishu-5.svg',
    };
    await servePrivateGlyphs(page);
    await page.goto('/lab/hanzi-discovery');
    const seen: Record<string, string> = {};
    for (const g of ['天', '地', '日', '月']) {
      await page.getByTestId(`discovery-card-${g}`).click();
      for (let n = 1; n <= 5; n++) {
        await page.getByTestId(`discovery-stop-${n}`).click();
        await expect(page.getByTestId(`discovery-stop-${n}`)).toHaveAttribute(
          'aria-selected',
          'true',
        );
        const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
        const key = `${g}:${n}`;
        if ((await tile.getAttribute('data-kind')) === 'image') {
          const img = tile.locator('img');
          await expect
            .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
            .toBeGreaterThan(0);
          seen[key] = ((await img.getAttribute('src')) ?? '').split('/').pop() ?? '';
          // Separate check: decoded pixels are not blank (rasterise the same-origin image on a canvas).
          const nonBlank = await img.evaluate((el: HTMLImageElement) => {
            const c = document.createElement('canvas');
            c.width = c.height = 128;
            const x = c.getContext('2d')!;
            x.drawImage(el, 0, 0, 128, 128);
            const d = x.getImageData(0, 0, 128, 128).data;
            let n = 0;
            for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 0) > 0) n++;
            return n;
          });
          expect(nonBlank, `${key} rendered pixels`).toBeGreaterThan(100);
        }
      }
    }
    expect(seen).toEqual(EXPECTED);
  });

  test('R1-A5: activated glyphs load WITHOUT the private harness; 兲/埊/坔 render with the local variant font', async ({
    page,
  }) => {
    const PUBLIC: Record<string, string> = {
      '天:1': 'tian-oracle.svg',
      '天:2': 'tian-bronze-shang.svg',
      '天:4': 'tian-clerical-han.svg',
      '地:1': 'di-bronze.svg',
      '地:2': 'di-silk.svg',
      '日:1': 'ri-oracle.svg',
      '日:2': 'ri-lishu-1.svg',
      '日:3': 'ri-lishu-3.svg',
      '日:4': 'ri-lishu-4.svg',
      '月:1': 'yue-oracle.svg',
      '月:2': 'yue-oracle-2.svg',
      '月:3': 'yue-lishu-2.svg',
      '月:4': 'yue-lishu-5.svg',
    };
    await page.goto('/lab/hanzi-discovery');
    const seen: Record<string, string> = {};
    for (const g of ['天', '地', '日', '月']) {
      await page.getByTestId(`discovery-card-${g}`).click();
      for (let n = 1; n <= 5; n++) {
        await page.getByTestId(`discovery-stop-${n}`).click();
        const tile = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph');
        if ((await tile.getAttribute('data-kind')) !== 'image') continue;
        const img = tile.locator('img');
        // Private (unresolved-licence) stops are not served without the harness: skip them here.
        if (((await img.getAttribute('src')) ?? '').includes('hanzi-discovery-private')) continue;
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
          .toBeGreaterThan(0);
        seen[`${g}:${n}`] = ((await img.getAttribute('src')) ?? '').split('/').pop() ?? '';
        const px = await img.evaluate((el: HTMLImageElement) => {
          const c = document.createElement('canvas');
          c.width = c.height = 128;
          const x = c.getContext('2d')!;
          x.drawImage(el, 0, 0, 128, 128);
          const d = x.getImageData(0, 0, 128, 128).data;
          let k = 0;
          for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 0) > 0) k++;
          return k;
        });
        expect(px, `${g}:${n} pixels`).toBeGreaterThan(100);
      }
    }
    expect(seen).toEqual(PUBLIC);
    // 天 stop 3 = 兲 (U+5172) in the local variant font.
    await page.getByTestId('discovery-card-天').click();
    await page.getByTestId('discovery-stop-3').click();
    const t = page.getByTestId('discovery-stop-panel').getByTestId('discovery-glyph-text');
    await expect(t).toHaveText('兲');
    await expect(t).toHaveAttribute('data-codepoint', 'U+5172');
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.fonts.check('40px "Discovery Variants TC"', '兲')),
    ).toBe(true);
  });
});
