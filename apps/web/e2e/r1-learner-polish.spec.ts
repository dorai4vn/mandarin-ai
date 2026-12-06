import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { deviceClass, expectNoHorizontalScroll } from './helpers';

const OUT = join(process.cwd(), '../../docs/artifacts/r1-learner-polish');
const CHAPTERS = [
  ['01', ['天', '地', '日', '月']],
  ['02', ['人', '父', '母', '子']],
  ['03', ['山', '水', '火', '木']],
] as const;
/** Visible release-review / owner-approval metadata that must never reach the learner. */
const REVIEW_RE =
  /Lớp tranh|Ghi chú tranh|ứng viên|đang được hoàn thiện|bản nháp|chờ chủ dự án|chủ dự án|điều phối viên|issue #|R1-A\d|chưa duyệt|chưa kiểm|chưa xác nhận|chưa liên hệ|SHA-?\d|quarantine|owner|draft|ngoại lệ|chặn phát hành|giữ riêng|Danh sách kiểm/i;

async function openViaNav(page: Page) {
  await page.goto('/');
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
  const cls = deviceClass(page);
  if (cls === 'phone') {
    await page.getByTestId('nav-more').click();
    await page
      .getByTestId('more-sheet')
      .getByRole('link', { name: 'Hán tự trực quan', exact: true })
      .click();
  } else {
    const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
    await nav.getByRole('link', { name: 'Hán tự trực quan', exact: true }).click();
  }
  await expect(page.getByTestId('learning-gallery')).toBeVisible();
  await page.getByTestId('hsk-tab-history').click();
  await expect(page.getByTestId('discovery-preview')).toBeVisible({ timeout: 15_000 });
}

const selectionText = (page: Page) => page.evaluate(() => window.getSelection()?.toString() ?? '');

test.describe('Learner polish: no review notes, native text selection', () => {
  test('all 12 characters: no review metadata in the learner tab', async ({ page }, info) => {
    mkdirSync(OUT, { recursive: true });
    await openViaNav(page);
    for (const [num, glyphs] of CHAPTERS) {
      await page.getByTestId(`discovery-chapter-${num}`).click();
      for (const g of glyphs) {
        await page.getByTestId(`discovery-card-${g}`).click();
        const n = Number(await page.getByTestId('discovery-timeline').getAttribute('data-count'));
        for (let k = 1; k <= n; k++) {
          await page.getByTestId(`discovery-stop-${k}`).click();
          // Source notes are collapsed by default; open to assert their text too.
          const d = page.getByTestId('discovery-source-details');
          await d.evaluate((el: HTMLDetailsElement) => (el.open = true));
          const text = await page.getByTestId('discovery-preview').innerText();
          expect(text, `${g} stop ${k}`).not.toMatch(REVIEW_RE);
        }
        await expect(page.getByTestId('discovery-art')).toBeVisible();
        if (g === '父' || g === '天') {
          for (const scheme of ['light', 'dark'] as const) {
            await page.emulateMedia({ colorScheme: scheme });
            await page.getByTestId('discovery-detail').screenshot({
              path: join(OUT, `${info.project.name}-${scheme}-${g}.png`),
            });
          }
          await page.emulateMedia({ colorScheme: 'light' });
        }
        // Source attribution stays (compact, factual).
        await expect(page.getByTestId('discovery-story-source')).toContainText('Nguồn: CUHK');
      }
    }
  });

  test('desktop: mouse drag selects and exposes story / Hanzi / pinyin / meaning / caption / source text', async ({
    page,
  }, info) => {
    test.skip(deviceClass(page) !== 'desktop', 'mouse drag is a desktop interaction');
    await openViaNav(page);
    await page.getByTestId('discovery-card-天').click();
    const drag = async (selector: string) => {
      const box = await page.locator(selector).first().boundingBox();
      expect(box, selector).not.toBeNull();
      await page.locator(selector).first().scrollIntoViewIfNeeded();
      const b = (await page.locator(selector).first().boundingBox())!;
      await page.mouse.move(b.x + 2, b.y + 3);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width - 2, b.y + b.height - 3, { steps: 8 });
      await page.mouse.up();
      return selectionText(page);
    };
    expect(await drag('[data-testid="discovery-story"] p')).toContain('CUHK');
    expect((await drag('[data-testid="discovery-detail"] h2')).length).toBeGreaterThan(2);
    expect((await drag('[data-testid="discovery-stop-panel"] h4')).length).toBeGreaterThan(1);
    expect(
      (
        await drag(
          '[data-testid="discovery-stop-panel"] h4 + p, [data-testid="discovery-stop-panel"] p.mt-1',
        )
      ).length,
    ).toBeGreaterThan(5);
    expect((await drag('[data-testid="discovery-story-source"]')).length).toBeGreaterThan(5);
    await page.getByTestId('discovery-source-details').locator('summary').click();
    expect((await drag('[data-testid="discovery-source"]')).length).toBeGreaterThan(5);
    // Card / timeline text lives in focusable widgets: drag from inside the glyph down to the meaning.
    for (const [id, expectText, fy] of [
      ['discovery-card-天', 'trời', 0.35],
      ['discovery-stop-1', 'Giáp', 0.8],
    ] as const) {
      const el = page.getByTestId(id);
      await el.scrollIntoViewIfNeeded();
      const b = (await el.boundingBox())!;
      await page.mouse.click(5, 5);
      await page.mouse.move(b.x + (fy === 0.8 ? 12 : b.width / 2 - 20), b.y + b.height * fy);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width - 4, b.y + b.height - 3, { steps: 8 });
      await page.mouse.up();
      expect(await selectionText(page), id).toContain(expectText);
    }
    // A drag-selection must not trigger the card/stop action; a plain click still does.
    await expect(page.getByTestId('discovery-stop-1')).toHaveAttribute('aria-selected', 'true');
    await page.getByTestId('discovery-card-地').click();
    await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', '地');
    await page.getByTestId('discovery-card-天').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('discovery-detail')).toHaveAttribute('data-glyph', '天');
    // Native copy of the big Hanzi (aria-hidden is a11y-only; text must stay selectable).
    const glyph = page.getByTestId('discovery-big-glyph');
    await expect(glyph).toHaveCSS('user-select', /auto|text/);
    await glyph.dblclick();
    expect(await selectionText(page)).toContain('天');
    // Native keyboard copy → clipboard (Chromium desktop only; other engines gate clipboard-read permission).
    if (info.project.name.startsWith('chromium')) {
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      await glyph.dblclick();
      await page.keyboard.press('ControlOrMeta+c');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('天');
    } else {
      // Documented gap: WebKit/Firefox do not support granting clipboard-read in Playwright; selection asserted above.
      test.info().annotations.push({ type: 'note', description: 'clipboard read unsupported' });
    }
    // Controls keep working after selecting.
    await page.getByTestId('discovery-stop-2').click();
    await expect(page.getByTestId('discovery-stop-2')).toHaveAttribute('aria-selected', 'true');
  });

  test('press guard: stale drag state never suppresses later activation', async ({ page }) => {
    test.skip(deviceClass(page) !== 'desktop', 'mouse drag is a desktop interaction');
    await openViaNav(page);
    const card = page.getByTestId('discovery-card-天');
    const b = (await card.boundingBox())!;
    // Drag inside the card (selection) → no activation of a different card.
    await page.mouse.move(b.x + 10, b.y + 10);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width - 4, b.y + b.height - 4, { steps: 6 });
    await page.mouse.up();
    // Synthetic/assistive click right after the drag must still activate (detail === 0).
    const stop2 = page.getByTestId('discovery-stop-2');
    await stop2.evaluate((el: HTMLElement) => el.click());
    await expect(stop2).toHaveAttribute('aria-selected', 'true');
    // Cancelled press (pointercancel) then synthetic click on another widget.
    const stop3 = page.getByTestId('discovery-stop-3');
    await stop3.evaluate((el: HTMLElement) => {
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0 }));
      el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));
      el.dispatchEvent(
        new MouseEvent('click', { bubbles: true, clientX: 500, clientY: 500, detail: 1 }),
      );
    });
    await expect(stop3).toHaveAttribute('aria-selected', 'true');
    // Keyboard still works.
    await page.getByTestId('discovery-stop-4').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('discovery-stop-4')).toHaveAttribute('aria-selected', 'true');
    // Real click after a drag on the same widget works (state was reset).
    await page.getByTestId('discovery-stop-1').click();
    await expect(page.getByTestId('discovery-stop-1')).toHaveAttribute('aria-selected', 'true');
  });

  test('touch/mobile: layout usable, controls tappable, no overflow', async ({ page }, info) => {
    test.skip(deviceClass(page) === 'desktop', 'touch layouts only');
    mkdirSync(OUT, { recursive: true });
    await openViaNav(page);
    await page.getByTestId('discovery-card-月').click();
    await page.getByTestId('discovery-stop-3').tap();
    await page.getByTestId('discovery-stop-2').evaluate((el: HTMLElement) => el.click());
    await expect(page.getByTestId('discovery-stop-2')).toHaveAttribute('aria-selected', 'true');
    await page.getByTestId('discovery-stop-3').tap();
    await expect(page.getByTestId('discovery-stop-3')).toHaveAttribute('aria-selected', 'true');
    for (const sel of ['discovery-story', 'discovery-stop-panel']) {
      await expect(page.getByTestId(sel)).toHaveCSS('user-select', /auto|text/);
    }
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: join(OUT, `${info.project.name}-clean.png`), fullPage: true });
  });
});
