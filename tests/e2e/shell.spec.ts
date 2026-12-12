/* The shell at desktop width, in three browsers: the bar, both panes in every
   state, settings, the look, the keyboard, print. */
import { TONES, TOPIC, bodyMargins, choose, expect, gear, leftButton, open, rightButton, scrollsSideways, settings, shell, test, toneLook } from './fixtures.ts';

test.describe('the panes', () => {
  test('are docked and the page makes room for them', async ({ page }) => {
    await open(page, TOPIC);
    expect(await bodyMargins(page)).toEqual(['48px', '240px', '264px']);
    await expect(shell(page).locator('.left')).toBeVisible();
    await expect(shell(page).locator('.right')).toBeVisible();
    await expect(page.locator('nav[data-vg-standalone]')).toBeHidden();
    const [bar, left, right] = await Promise.all(['.bar', '.left', '.right'].map(s => shell(page).locator(s).boundingBox()));
    expect([bar!.height, left!.width, right!.width, left!.y]).toEqual([48, 264, 240, 48]);
  });

  test('compact to icons on the left and to a rail on the right', async ({ page }) => {
    await open(page, TOPIC);
    await leftButton(page).click();
    await shell(page).locator('.right .head button').click();
    expect(await bodyMargins(page)).toEqual(['48px', '30px', '56px']);
    await expect(shell(page).locator('.left .label').first()).toBeHidden();
    await expect(shell(page).locator('.left .langcode')).toHaveText('EN');
    await expect(shell(page).locator('.left nav .item svg').first()).toBeVisible();
    expect(await scrollsSideways(page)).toBe(false);
  });

  test('the right one can be hidden completely, and comes back', async ({ page }) => {
    await open(page, TOPIC);
    await rightButton(page).click();
    await expect(shell(page).locator('.right')).toBeHidden();
    expect((await bodyMargins(page))[1]).toBe('0px');
    await expect(rightButton(page)).toHaveAttribute('aria-expanded', 'false');
    await rightButton(page).click();
    await expect(shell(page).locator('.right')).toBeVisible();
    expect((await bodyMargins(page))[1]).toBe('240px');
  });

  test('stay as the reader left them, on the next page too', async ({ page }) => {
    await open(page, TOPIC);
    await choose(page, 'Topics pane', 'Compact');
    await choose(page, 'On this page', 'Hidden');
    await page.reload();
    expect(await bodyMargins(page)).toEqual(['48px', '0px', '56px']);
    await open(page, 'english/index.html');
    expect(await bodyMargins(page)).toEqual(['48px', '0px', '56px']);
  });

  test('are absent on the home page, which has only the bar', async ({ page }) => {
    await open(page, 'index.html');
    expect(await bodyMargins(page)).toEqual(['48px', '0px', '0px']);
    await expect(shell(page).locator('.left, .right')).toHaveCount(0);
  });

  test('the right one starts compact where the window is not roomy', async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await open(page, TOPIC);
    expect(await bodyMargins(page)).toEqual(['48px', '30px', '264px']);
  });
});

test.describe('the page\'s sub-topics', () => {
  test('are listed from its headings', async ({ page }) => {
    await open(page, TOPIC);
    const toc = shell(page).locator('.toc a');
    await expect(toc).toHaveCount(16);
    await expect(toc.first()).toHaveText('All twelve at a glance');
    await expect(shell(page).locator('.toc a.l3')).toHaveCount(12);
  });

  test('lead to their place, clear of the bar, and are marked as current', async ({ page }) => {
    await open(page, TOPIC);
    for (const name of ['Future perfect', 'Past simple', 'Exceptions and traps']) {
      await shell(page).locator('.toc a', { hasText: new RegExp(`^${name}$`) }).click();
      const current = shell(page).locator('.toc a[aria-current="location"]');
      await expect(current).toHaveText(name);
    }
    await expect(page).toHaveURL(/#exceptions$/);
    const top = await page.locator('#exceptions').evaluate(el => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(48);
    expect(top).toBeLessThan(160);
  });

  test('show a part the page\'s own filter had hidden', async ({ page }) => {
    await open(page, TOPIC);
    await page.locator('.filters button[data-f="past"]').click();
    await expect(page.locator('#future-perfect')).toBeHidden();
    await shell(page).locator('.toc a', { hasText: /^Future perfect$/ }).click();
    await expect(page.locator('#future-perfect')).toBeVisible();
    await expect(page.locator('.filters button[data-f="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#future-perfect')).toBeInViewport();
  });
});

test.describe('settings', () => {
  test('open under the gear and close on Escape and on a press elsewhere', async ({ page }) => {
    await open(page, TOPIC);
    await gear(page).click();
    await expect(settings(page)).toBeVisible();
    await expect(gear(page)).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(settings(page)).toBeHidden();
    await expect(gear(page)).toBeFocused();
    await gear(page).click();
    await page.locator('main h1').click();
    await expect(settings(page)).toBeHidden();
  });

  test('set the theme for the page and the shell, and it is remembered', async ({ page }) => {
    await open(page, TOPIC);
    await choose(page, 'Theme', 'Light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await choose(page, 'Theme', 'Dark');
    const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(light).not.toBe(dark);
    await open(page, 'index.html');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(dark);
  });

  test('follow the system\'s theme until the reader chooses', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, 'index.html');
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(light);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0b0b0b');
  });

  test('the bar\'s theme button and the page\'s own are one switch', async ({ page }) => {
    await open(page, TOPIC);
    const themeButton = shell(page).locator('.bar button[aria-label^="Theme"]');
    await themeButton.click();
    await expect(themeButton).toHaveAttribute('aria-label', 'Theme: Light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => { document.getElementById('theme')?.click(); });
    await expect(themeButton).toHaveAttribute('aria-label', 'Theme: Dark');
    expect(await page.evaluate(() => localStorage.getItem('vg-theme'))).toBe('dark');
  });

  /* One test per tone, and what a tone may and may not change read in one call:
     the six tones in one test made some fifty calls in a row, which in WebKit
     under the full suite's load ran past the time limit (0.35). */
  for (const tone of TONES) {
    test(`paint the ${tone} tone on the bar and the left pane, and leave the page alone`, async ({ page }) => {
      await open(page, TOPIC);
      const before = await toneLook(page);
      expect(before.bar).toBe('none');
      await choose(page, 'Colour tone', tone);
      await expect.poll(async () => (await toneLook(page)).bar).toContain('gradient');
      const after = await toneLook(page);
      expect(after.left).toContain('gradient');
      expect(after.right).toBe('none');
      expect(after.page).toBe(before.page);
      expect(after.brand).toBe('rgb(255, 255, 255)');
    });
  }

  test('keep the tone across a reload, and Plain takes it away', async ({ page }) => {
    await open(page, TOPIC);
    await choose(page, 'Colour tone', 'Graphite');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-tone', 'graphite');
    expect((await toneLook(page)).bar).toContain('gradient');
    await choose(page, 'Colour tone', 'Plain');
    await expect.poll(async () => (await toneLook(page)).bar).toBe('none');
    expect(await page.evaluate(() => localStorage.getItem('vg-tone'))).toBeNull();
  });

  test('keep only the four display choices on the device', async ({ page, context }) => {
    await open(page, TOPIC);
    await choose(page, 'Theme', 'Dark');
    await choose(page, 'Colour tone', 'Ember');
    await choose(page, 'Topics pane', 'Compact');
    await choose(page, 'On this page', 'Compact');
    expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(['vg-left', 'vg-right', 'vg-theme', 'vg-tone']);
    expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe('the keyboard', () => {
  test('reaches the bar first, then the topics, before the page', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari tabs to links only when the reader turns that on');
    await open(page, TOPIC);
    const seen: string[] = [];
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => {
        const a = document.activeElement?.shadowRoot?.activeElement;
        return a ? (a.getAttribute('aria-label') ?? a.textContent).trim() : 'outside the shell';
      }));
    }
    /* the bar: its pane button, the name, the path, then the three on the right; then the language chips */
    expect(seen).toEqual(['Compact the topics pane', 'Visual Grammar', 'English', 'Hide “On this page”', 'Theme: System', 'Settings', 'English']);
  });

  test('shows where the focus is', async ({ page }) => {
    await open(page, 'index.html');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const a = document.activeElement?.shadowRoot?.activeElement;
      return a ? getComputedStyle(a).outlineStyle : 'none';
    });
    expect(outline).not.toBe('none');
  });

  test('works every control of settings', async ({ page }) => {
    await open(page, TOPIC);
    await gear(page).focus();
    await page.keyboard.press('Enter');
    await expect(settings(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.keyboard.press('Escape');
    await expect(settings(page)).toBeHidden();
  });
});

test.describe('print', () => {
  test('leaves the shell out and gives the page the whole sheet', async ({ page }) => {
    await open(page, TOPIC);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#vg-shell')).toBeHidden();
    expect(await bodyMargins(page)).toEqual(['0px', '0px', '0px']);
    await expect(page.locator('main h1')).toBeVisible();
  });
});

test.describe('the app', () => {
  test('is offered through a manifest and icons that the shell adds', async ({ page, request, baseURL }) => {
    await open(page, TOPIC);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', `${baseURL ?? ''}manifest.webmanifest`);
    const manifest = await (await request.get('manifest.webmanifest')).json() as { name: string; icons: { src: string }[] };
    expect(manifest.name).toBe('Visual Grammar');
    for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
    expect((await request.get(await page.locator('link[rel="icon"]').getAttribute('href') ?? '')).status()).toBe(200);
  });

  test('registers its service worker for the whole site', async ({ page, baseURL, browserName }) => {
    test.skip(browserName === 'webkit', 'Playwright\'s WebKit does not run service workers');
    await open(page, TOPIC);
    const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    expect(scope).toBe(baseURL);
  });
});
