import { expect, test, type Page } from '@playwright/test';
import { deviceClass, expectNoHorizontalScroll, signIn } from './helpers';

/**
 * UI-3 shell (COMPONENT_SPEC_V2 §6–8, RESPONSIVE_V2): sidebar collapse + memory, phone bottom
 * navigation with the "Thêm" sheet, keyboard behaviour, landscape and 320 px.
 * Runs on every project, including the UI-3 extra viewports (small / landscape / laptop).
 */
async function hydrated(page: Page, path = '/') {
  await page.goto(path);
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
}
const width = (page: Page) => page.viewportSize()?.width ?? 1440;

test('exactly one navigation variant is visible for the width; no horizontal scroll', async ({
  page,
}) => {
  await hydrated(page);
  const cls = deviceClass(page);
  await expect(page.getByTestId('nav-bottom')).toBeVisible({ visible: cls === 'phone' });
  await expect(page.getByTestId('nav-rail')).toBeVisible({ visible: cls === 'tablet' });
  await expect(page.getByTestId('nav-sidebar')).toBeVisible({ visible: cls === 'desktop' });
  await expectNoHorizontalScroll(page);
});

test('desktop sidebar: collapsed below 1280, expanded from 1280; toggle is remembered', async ({
  page,
}) => {
  test.skip(deviceClass(page) !== 'desktop', 'desktop sidebar only');
  await hydrated(page);
  const sidebar = page.getByTestId('nav-sidebar');
  const toggle = page.getByTestId('sidebar-toggle');
  const wide = width(page) >= 1280;
  const sideWidth = async () => Math.round((await sidebar.boundingBox())!.width);

  // Default (no stored choice): auto.
  expect(await sideWidth()).toBe(wide ? 248 : 72);
  await expect(toggle).toHaveAttribute('aria-expanded', String(wide));
  await expect(toggle).toHaveAttribute('aria-controls', 'sidebar');
  // Labels stay accessible in both states.
  await expect(sidebar.getByRole('link', { name: 'Từ điển cá nhân', exact: true })).toBeVisible();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', String(!wide));
  await expect.poll(sideWidth).toBe(wide ? 72 : 248);

  // Remembered after reload (localStorage convenience).
  await page.reload();
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__react')),
  );
  await expect.poll(sideWidth).toBe(wide ? 72 : 248);
  await expect(page.getByTestId('sidebar-toggle')).toHaveAttribute('aria-expanded', String(!wide));
  // No flash: the server HTML + inline script already lay the remembered width out before React.
  // JavaScript blocked (CSS still loads): what the user sees before hydration.
  await page.route(/\/_next\/static\/chunks\/.*\.js/, (r) => r.abort());
  await page.reload();
  expect(await sideWidth()).toBe(wide ? 72 : 248);
  await expect(page.getByTestId('sidebar-toggle')).toContainText(
    wide ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên',
  );
  await page.unroute(/\/_next\/static\/chunks\/.*\.js/);
  await expectNoHorizontalScroll(page);
});

test('collapsed sidebar shows the label as a tooltip on keyboard focus', async ({ page }) => {
  const cls = deviceClass(page);
  test.skip(cls === 'phone', 'no sidebar on phones');
  await hydrated(page);
  if (cls === 'desktop' && width(page) >= 1280) {
    await page.getByTestId('sidebar-toggle').click(); // collapse
  }
  const bar = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  const link = bar.getByRole('link', { name: 'Thư viện', exact: true });
  await link.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  const tip = page.locator(`[id="${(await link.getAttribute('aria-describedby'))!}"]`);
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText('Thư viện');
  // Fully visible beside the bar — not clipped by the sidebar's scroll container.
  const l = (await link.boundingBox())!;
  const b = (await tip.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(l.x + l.width - 1);
  expect(b.width).toBeGreaterThan(40);
  const visibleWidth = await tip.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width - 6, r.top + r.height / 2);
    return el.contains(hit);
  });
  expect(visibleWidth).toBe(true);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
});

test('active destination is marked with aria-current', async ({ page }) => {
  await hydrated(page, '/dictionary');
  const cls = deviceClass(page);
  const nav = page.getByTestId(
    cls === 'phone' ? 'nav-bottom' : cls === 'tablet' ? 'nav-rail' : 'nav-sidebar',
  );
  await expect(nav.getByRole('link', { name: 'Từ điển cá nhân', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
});

test('Hán tự trực quan: direct entry, most specific route wins over /lab', async ({ page }) => {
  await hydrated(page, '/lab/visual-mnemonic');
  const cls = deviceClass(page);
  if (cls === 'phone') {
    const more = page.getByTestId('nav-more');
    await more.click();
    const sheet = page.getByTestId('more-sheet');
    const link = sheet.getByRole('link', { name: 'Hán tự trực quan', exact: true });
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(
      sheet.getByRole('link', { name: 'Phòng thử M0', exact: true }),
    ).not.toHaveAttribute('aria-current', 'page');
    await expect(sheet.locator('[aria-current="page"]')).toHaveCount(1);
    return;
  }
  const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  await expect(nav.getByRole('link', { name: 'Hán tự trực quan', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('link', { name: 'Phòng thử M0', exact: true })).not.toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  // Order: home · HSK · practice · visual Hanzi · dictionary · library · profile.
  const labels = await nav
    .getByRole('navigation')
    .getByRole('link')
    .evaluateAll((els) => els.map((e) => e.textContent?.trim()));
  expect(labels.slice(0, 7)).toEqual([
    'Trang chủ',
    'Giáo trình HSK 3.0',
    'Luyện tập',
    'Hán tự trực quan',
    'Từ điển cá nhân',
    'Thư viện',
    'Hồ sơ',
  ]);
  // /lab itself marks only Phòng thử M0.
  await hydrated(page, '/lab');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Phòng thử M0', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('Giáo trình HSK 3.0: direct entry to /library/hsk, Thư viện is not also active', async ({
  page,
}) => {
  await hydrated(page, '/library/hsk');
  const cls = deviceClass(page);
  if (cls === 'phone') {
    const bottom = page.getByTestId('nav-bottom');
    await expect(bottom.getByRole('link', { name: 'Thư viện', exact: true })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByTestId('nav-more')).toBeVisible();
    await page.getByTestId('nav-more').click();
    const sheet = page.getByTestId('more-sheet');
    const link = sheet.getByRole('link', { name: 'Giáo trình HSK 3.0', exact: true });
    await expect(link).toHaveAttribute('href', '/library/hsk');
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(sheet.locator('[aria-current="page"]')).toHaveCount(1);
    return;
  }
  const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  await expect(nav.getByRole('link', { name: 'Giáo trình HSK 3.0', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('link', { name: 'Thư viện', exact: true })).not.toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  // Parent /library still marks only Thư viện.
  await hydrated(page, '/library');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Thư viện', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('old course-lesson deep link marks only Giáo trình HSK 3.0 active', async ({ page }) => {
  await hydrated(page, '/library/lesson?id=ls-3-1');
  const cls = deviceClass(page);
  if (cls === 'phone') {
    await page.getByTestId('nav-more').click();
    const sheet = page.getByTestId('more-sheet');
    await expect(sheet.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(
      sheet.getByRole('link', { name: 'Giáo trình HSK 3.0', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    return;
  }
  const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Giáo trình HSK 3.0', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('sidebar icons are all distinct', async ({ page }) => {
  const cls = deviceClass(page);
  test.skip(cls === 'phone', 'sidebar / rail only');
  await hydrated(page);
  const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  const icons = await nav
    .getByRole('navigation')
    .getByRole('link')
    .evaluateAll((els) => els.map((e) => e.querySelector('svg')?.innerHTML ?? ''));
  // Six primary items + Hồ sơ + Phòng thử M0: exactly 8 links, one per route.
  expect(icons.length).toBe(8);
  const hrefs = await nav
    .getByRole('navigation')
    .getByRole('link')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(hrefs.length);
  expect(new Set(icons).size).toBe(icons.length);
});

test('phone: 5 bottom items; "Thêm" sheet opens, focuses, and closes by Esc, backdrop and Back', async ({
  page,
}) => {
  test.skip(deviceClass(page) !== 'phone', 'phone navigation only');
  await hydrated(page);
  const bottom = page.getByTestId('nav-bottom');
  await expect(bottom.locator('a, button')).toHaveCount(5);
  for (const name of ['Trang chủ', 'Luyện tập', 'Từ điển cá nhân', 'Thư viện'])
    await expect(bottom.getByRole('link', { name, exact: true })).toBeVisible();
  // Full names, never cut: every visible label fits its cell (wrapping allowed, no overflow).
  const labels = bottom.getByTestId('nav-bottom-label');
  // On very low screens (landscape) labels are visually hidden by design (icons + accessible names).
  if (!(await page.evaluate(() => matchMedia('(max-height: 499px)').matches))) {
    await expect(labels).toHaveText([
      'Trang chủ',
      'Luyện tập',
      'Từ điển cá nhân',
      'Thư viện',
      'Thêm',
    ]);
    const fits = await labels.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const cell = el.parentElement!.getBoundingClientRect();
        return (
          el.scrollWidth <= el.clientWidth + 1 &&
          el.scrollHeight <= el.clientHeight + 1 &&
          r.left >= cell.left - 0.5 &&
          r.right <= cell.right + 0.5 &&
          r.bottom <= cell.bottom + 0.5
        );
      }),
    );
    expect(fits).toEqual([true, true, true, true, true]);
  }
  const more = page.getByTestId('nav-more');
  await expect(more).toHaveAccessibleName('Thêm');
  await expect(more).toHaveAttribute('aria-haspopup', 'dialog');

  const sheet = page.getByTestId('more-sheet');
  // Esc
  await more.click();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading', { name: 'Thêm' })).toBeVisible();
  await expect(sheet.getByRole('link', { name: 'Hồ sơ', exact: true })).toBeFocused();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(more).toBeFocused(); // focus returns to the opener
  // The sheet's history entry was dropped.
  await expect.poll(() => page.evaluate(() => history.state?.sheet ?? null)).toBeNull();
  const url = page.url();
  // Backdrop click (top of the screen, outside the sheet)
  await more.click();
  await expect(sheet).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(sheet).toBeHidden();
  expect(page.url()).toBe(url);
  // Browser / Android Back closes the sheet and stays on the page
  await more.click();
  await expect(sheet).toBeVisible();
  await page.goBack();
  await expect(sheet).toBeHidden();
  expect(page.url()).toBe(url);
  // Navigating from the sheet
  await more.click();
  const historyLength = await page.evaluate(() => history.length);
  await sheet.getByRole('link', { name: 'Phòng thử M0', exact: true }).click();
  await expect(page).toHaveURL(/\/lab$/);
  // The navigation replaced the sheet's own entry: no dead entry, Back returns to the page.
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.goBack();
  await expect(page).toHaveURL(url);
  await page.goForward();
  await expect(page).toHaveURL(/\/lab$/);
  await expect(sheet).toBeHidden();
  await expect(page.getByTestId('nav-more')).toHaveAttribute('aria-expanded', 'false');
  await expectNoHorizontalScroll(page);
});

test('phone: bottom navigation hides while typing (virtual keyboard)', async ({ page }) => {
  test.skip(deviceClass(page) !== 'phone', 'phone navigation only');
  await signIn(page); // the note field is personal data (D-042)
  await hydrated(page, '/lab/offline');
  const bottom = page.getByTestId('nav-bottom');
  await expect(bottom).toBeVisible();
  await expect(page.getByTestId('note-input')).toBeEnabled();
  await page.getByTestId('note-input').focus();
  await expect(bottom).toBeHidden();
  await page.getByTestId('note-input').blur();
  await expect(bottom).toBeVisible();
});

test('phone landscape / low height: navigation still fully reachable', async ({ page }) => {
  const h = page.viewportSize()?.height ?? 900;
  test.skip(h >= 500, 'low-height layouts only');
  await hydrated(page);
  const cls = deviceClass(page);
  const nav = page.getByTestId(cls === 'phone' ? 'nav-bottom' : 'nav-rail');
  await expect(nav).toBeVisible();
  // Every destination can be scrolled into view and is not covered.
  const links = nav.getByRole('link');
  const n = await links.count();
  expect(n).toBeGreaterThanOrEqual(4);
  for (let i = 0; i < n; i++) {
    await links.nth(i).scrollIntoViewIfNeeded();
    await expect(links.nth(i)).toBeInViewport();
  }
  await expectNoHorizontalScroll(page);
});

test('collapsed bars show the sync status as a dot only (fits 72 px), text stays accessible', async ({
  page,
  context,
}) => {
  const cls = deviceClass(page);
  test.skip(cls === 'phone', 'no sidebar on phones');
  await hydrated(page);
  if (cls === 'desktop' && width(page) >= 1280) await page.getByTestId('sidebar-toggle').click();
  const bar = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  await context.setOffline(true);
  const c = bar.getByTestId('sync-chip').filter({ visible: true });
  await expect(c).toContainText('Offline'); // screen-reader text
  const b = (await c.boundingBox())!;
  const barBox = (await bar.boundingBox())!;
  expect(b.width).toBeLessThanOrEqual(32);
  expect(b.x + b.width).toBeLessThanOrEqual(barBox.x + barBox.width);
  await context.setOffline(false);
});

test('Hán tự trực quan: real click navigation from homepage and phone "Thêm" sheet', async ({
  page,
}, info) => {
  await hydrated(page, '/');
  const home = page.getByTestId('home-visual-mnemonic');
  // Learner feature: outside the "Phòng thử M0" (not-a-lesson) section.
  await expect(page.locator('#lab').locator('xpath=..')).not.toContainText('Hán tự trực quan');
  await expect(home).toBeVisible();
  await info.attach(`${info.project.name}-home`, {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
  await home.getByRole('link').click();
  await expect(page).toHaveURL(/\/lab\/visual-mnemonic$/);

  if (deviceClass(page) === 'phone') {
    await hydrated(page, '/');
    await page.getByTestId('nav-more').click();
    const sheet = page.getByTestId('more-sheet');
    await expect(sheet).toBeVisible();
    await info.attach(`${info.project.name}-more-sheet`, {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
    await sheet.getByRole('link', { name: 'Hán tự trực quan', exact: true }).click();
    await expect(page).toHaveURL(/\/lab\/visual-mnemonic$/);
  }
});

test('sidebar footer: theme toggle aligns with collapse row; cycles system/light/dark', async ({
  page,
}, info) => {
  const cls = deviceClass(page);
  test.skip(cls === 'phone', 'sidebar / rail only');
  await hydrated(page, '/');
  const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
  const theme = nav.getByTestId('shell-theme-toggle');
  const toggle = page.getByTestId('sidebar-toggle');
  const box = async (l: ReturnType<Page['locator']>) => (await l.boundingBox())!;
  const shot = async (name: string) =>
    info.attach(`${info.project.name}-${name}`, {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

  // Five bottom-of-sidebar controls keep their accessible names (sync + theme + collapse).
  await expect(theme).toHaveAccessibleName(/^Giao diện: .+\. Nhấn để chuyển sang .+/);

  // aria-expanded is omitted until hydration and follows React state one commit behind the CSS
  // (media query / data-sidebar), so wait for it to settle before reading geometry.
  await expect(toggle).toHaveAttribute('aria-expanded', /^(true|false)$/);
  const settledNav = await box(nav);
  await expect
    .poll(
      async () =>
        ((await toggle.getAttribute('aria-expanded')) === 'true') === settledNav.width > 150,
    )
    .toBe(true);

  const expectedNames = [/Theo hệ thống.*Sáng/, /Sáng.*Tối/, /Tối.*Theo hệ thống/];
  for (let i = 0; i < 3; i++) {
    await expect(theme).toHaveAccessibleName(expectedNames[i]!);
    if (cls === 'desktop') {
      const expanded = (await toggle.getAttribute('aria-expanded')) === 'true';
      const tIcon = await box(theme.locator('svg'));
      const cIcon = await box(toggle.locator('svg'));
      expect(Math.abs(tIcon.x - cIcon.x), 'icon left edge').toBeLessThanOrEqual(1);
      if (expanded) {
        const tText = await box(theme.locator('.nav-label'));
        const cText = await box(toggle.locator('.toggle-collapse'));
        expect(Math.abs(tText.x - cText.x), 'text left edge').toBeLessThanOrEqual(1);
      } else {
        const side = await box(nav);
        const mid = side.x + side.width / 2;
        expect(Math.abs(tIcon.x + tIcon.width / 2 - mid), 'icon centered').toBeLessThanOrEqual(2);
      }
    } else {
      const side = await box(nav);
      const tIcon = await box(theme.locator('svg'));
      expect(
        Math.abs(tIcon.x + tIcon.width / 2 - (side.x + side.width / 2)),
        'rail icon centered',
      ).toBeLessThanOrEqual(2);
    }
    await shot(`sidebar-theme-${['system', 'light', 'dark'][i]}`);
    await theme.click();
  }

  if (cls === 'desktop') {
    // Also verify the opposite collapse state (expanded ↔ collapsed) once.
    const before = await toggle.getAttribute('aria-expanded');
    await toggle.click();
    await expect(toggle).not.toHaveAttribute('aria-expanded', before ?? '');
    const expanded = (await toggle.getAttribute('aria-expanded')) === 'true';
    const tIcon = await box(theme.locator('svg'));
    const cIcon = await box(toggle.locator('svg'));
    expect(Math.abs(tIcon.x - cIcon.x)).toBeLessThanOrEqual(1);
    if (expanded) {
      const tText = await box(theme.locator('.nav-label'));
      const cText = await box(toggle.locator('.toggle-collapse'));
      expect(Math.abs(tText.x - cText.x)).toBeLessThanOrEqual(1);
    } else {
      const side = await box(nav);
      expect(Math.abs(tIcon.x + tIcon.width / 2 - (side.x + side.width / 2))).toBeLessThanOrEqual(
        2,
      );
    }
    await shot(expanded ? 'sidebar-expanded' : 'sidebar-collapsed');
  }
});

test('phone: bottom bar keeps exactly five items', async ({ page }) => {
  test.skip(deviceClass(page) !== 'phone', 'phone only');
  await hydrated(page, '/');
  await expect(page.getByTestId('nav-bottom').getByRole('link')).toHaveCount(4);
  await expect(page.getByTestId('nav-more')).toBeVisible();
});

/** Relative luminance contrast of two computed `rgb(...)` colours (WCAG 2.x). */
function contrast(a: string, b: string) {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [
      number,
      number,
      number,
    ];
    const f = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

for (const scheme of ['light', 'dark'] as const) {
  test(`active destination is visibly selected (${scheme}): tinted bg, strong text, indicator`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await hydrated(page, '/dictionary');
    const cls = deviceClass(page);
    test.skip(cls === 'phone', 'phone uses the bottom bar (covered by aria-current test)');
    const nav = page.getByTestId(cls === 'tablet' ? 'nav-rail' : 'nav-sidebar');
    const on = nav.locator('a[aria-current="page"]');
    await expect(on).toHaveCount(1);
    const idle = nav.getByRole('link', { name: 'Thư viện', exact: true });
    const st = await on.evaluate((el) => {
      const c = getComputedStyle(el);
      const b = getComputedStyle(el, '::before');
      return {
        bg: c.backgroundColor,
        fg: c.color,
        weight: c.fontWeight,
        bar: b.width,
        barBg: b.backgroundColor,
      };
    });
    const idleBg = await idle.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(st.bg).not.toBe(idleBg);
    expect(Number(st.weight)).toBeGreaterThanOrEqual(600);
    expect(st.bar).toBe('4px');
    expect(st.barBg).not.toBe('rgba(0, 0, 0, 0)');
    expect(contrast(st.fg, st.bg)).toBeGreaterThanOrEqual(4.5);
    // A non-selected item has no indicator.
    expect(await idle.evaluate((el) => getComputedStyle(el, '::before').width)).not.toBe('4px');
  });
}

test('/login highlights no destination', async ({ page }) => {
  await hydrated(page, '/login');
  await expect(page.locator('nav [aria-current="page"], aside [aria-current="page"]')).toHaveCount(
    0,
  );
});
