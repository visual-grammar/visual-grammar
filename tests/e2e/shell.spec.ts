/* The shell at desktop width, in three browsers: the bar, both panes in every
   state, settings, the look, the keyboard, print. */
import type { Locator, Page } from '@playwright/test';
import { TONES, TOPIC, bodyMargins, choose, expect, gear, leftButton, open, rightButton, scrollsSideways, settings, shell, test, toneLook } from './fixtures.ts';

/** Properties of an element's computed style, or of one of its pseudo-elements. */
const css = (el: Locator, props: readonly string[], pseudo: string | null = null): Promise<string[]> =>
  el.evaluate((n, [ps, p]) => { const cs = getComputedStyle(n, p); return ps.map(x => cs.getPropertyValue(x).trim()); }, [props, pseudo] as const);

/** A colour from the shell's tokens, '#rrggbb', as the browser computes colours. */
const rgbOf = (hex: string): string => `rgb(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/** WCAG's contrast ratio of two opaque colours, each as the browser computes it. */
function contrast(a: string, b: string): number {
  const lum = (c: string): number => {
    const [r = 0, g = 0, bl = 0] = (c.match(/[\d.]+/g) ?? []).map(Number)
      .map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi = 0, lo = 0] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Focuses an element as the keyboard would show it, and says that the browser shows it so. */
async function focusShown(el: Locator): Promise<void> {
  await el.focus();
  expect(await el.evaluate(n => n.matches(':focus-visible')), 'shown as focused').toBe(true);
}

/** Starts every page of the test with these choices on the device. */
async function startWith(page: Page, stored: Record<string, string>): Promise<void> {
  await page.addInitScript(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, stored);
}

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

test.describe('the current topic (0.23)', () => {
  /* the hovered row and the current one share the wash, and compact hides the bold label:
     the bar is what tells them apart */
  for (const state of ['open', 'compact'] as const) {
    test(`has a bar of the chrome's ink at its inline start, which a hovered topic has not, ${state}`, async ({ page }) => {
      await startWith(page, { 'vg-left': state });
      await open(page, TOPIC);
      const current = shell(page).locator('.left nav a.item[aria-current="page"]');
      const hovered = shell(page).locator('.left nav a.item:not([aria-current])').first();
      await hovered.hover();
      const [ink = ''] = await css(shell(page).locator('.left'), ['color']);
      expect(await css(current, ['width', 'left', 'background-color'], '::before')).toEqual(['3px', '0px', ink]);
      expect(await css(hovered, ['background-color'], '::before')).toEqual(['rgba(0, 0, 0, 0)']);
      expect(await css(hovered, ['background-color'])).toEqual(await css(current, ['background-color']));
    });
  }

  test('keeps its bar at the inline start when the pane runs right to left', async ({ page }) => {
    await open(page, TOPIC);
    const current = shell(page).locator('.left nav a.item[aria-current="page"]');
    await shell(page).locator('.left').evaluate(el => { el.setAttribute('dir', 'rtl'); });
    expect(await css(current, ['right', 'width'], '::before')).toEqual(['0px', '3px']);
  });
});

/* The browser's own tooltip came for a mouse alone: the compact panes had no names on Tab or under a finger. */
test.describe('the names of the icons (1.4)', () => {
  const tip = (page: Page): Locator => shell(page).locator('.tip');
  /** Focuses an element as Tab does: the key first, since not every engine's Tab stops at a link. */
  async function tabTo(page: Page, el: Locator): Promise<void> {
    await page.keyboard.press('Tab');
    await el.focus();
  }

  test('show beside each icon of the compact panes that Tab reaches, whole and clear of it, and go with Escape', async ({ page }) => {
    await startWith(page, { 'vg-left': 'compact', 'vg-right': 'compact' });
    await open(page, TOPIC);
    for (const [el, name] of [
      [shell(page).locator('.left .langcode'), 'English — all languages'],
      [shell(page).locator('.left nav a.item').nth(1), 'Tenses'],
      [shell(page).locator('.left .fold'), 'Open the topics pane'],
      [shell(page).locator('.right .head button'), 'Open “On this page”'],
      [shell(page).locator('.right .toc a').first(), 'All twelve at a glance'],
    ] as const) {
      await tabTo(page, el);
      await expect(tip(page), name).toHaveText(name);
      await expect(tip(page), name).toBeInViewport({ ratio: 1 });
      const [t, c] = await Promise.all([tip(page).boundingBox(), el.boundingBox()]);
      expect(t!.x >= c!.x + c!.width || t!.x + t!.width <= c!.x, `${name}: beside its icon`).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(tip(page)).toBeHidden();
    await expect(shell(page).locator('.right .toc a').first()).toBeFocused();
  });

  test('show for a mouse that rests, in ink of their own; not beside words, nor over the settings they open', async ({ page }) => {
    await open(page, TOPIC);
    await gear(page).hover();
    await expect(tip(page)).toHaveText('Settings');
    const [ink = '', paper = ''] = await css(tip(page), ['color', 'background-color']);
    expect(contrast(ink, paper)).toBeGreaterThanOrEqual(4.5);
    await gear(page).click();
    await expect(settings(page)).toBeVisible();
    await expect(tip(page)).toBeHidden();
    await page.keyboard.press('Escape');
    await tabTo(page, shell(page).locator('.left nav a.item').nth(1));
    await expect(tip(page), 'an open pane has its words').toBeHidden();
  });
});

test.describe('the compact rail (0.23)', () => {
  test('keeps its chevron, with its ring inside the rail, and opens the pane again from the rail itself', async ({ page }) => {
    await startWith(page, { 'vg-right': 'compact' });
    await open(page, TOPIC);
    const fold = shell(page).locator('.right .head button');
    await expect(fold.locator('svg')).toBeVisible();
    await expect(shell(page).locator('.right .head .title')).toBeHidden();
    await expect(fold).toHaveAttribute('aria-label', 'Open “On this page”');
    await focusShown(fold);
    const [offset = '', width = ''] = await css(fold, ['outline-offset', 'outline-width']);
    const ring = Math.max(0, parseFloat(offset) + parseFloat(width));
    const [b, rail] = await Promise.all([fold.boundingBox(), shell(page).locator('.right').boundingBox()]);
    expect(b!.x - ring).toBeGreaterThanOrEqual(rail!.x);
    expect(b!.x + b!.width + ring).toBeLessThanOrEqual(rail!.x + rail!.width);
    await fold.click();
    expect((await bodyMargins(page))[1]).toBe('240px');
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`has a tick per entry, 24 px tall, in secondary ink of 3:1 on the page; ink when hovered, ink and thicker when current, ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await startWith(page, { 'vg-right': 'compact' });
      await open(page, TOPIC);
      const rail = shell(page).locator('.right');
      const [ink = '', ink2 = ''] = (await css(rail, ['--ink', '--ink-2'])).map(rgbOf);
      const ticks = shell(page).locator('.toc a');
      expect(new Set(await ticks.evaluateAll(els => els.map(e => e.getBoundingClientRect().height)))).toEqual(new Set([24]));
      await ticks.nth(3).click();
      await expect(ticks.nth(3)).toHaveAttribute('aria-current', 'location');
      await ticks.nth(6).hover();
      const tick = (i: number): Promise<string[]> => css(ticks.nth(i), ['background-color', 'height'], '::after');
      expect(await tick(0)).toEqual([ink2, '3px']);
      expect(await tick(6)).toEqual([ink, '3px']);
      expect(await tick(3)).toEqual([ink, '4px']);
      const ground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(contrast(ink2, ground)).toBeGreaterThanOrEqual(3);
    });
  }

  test('scrolls when the window is too short for every entry, with no bar to take its room', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 360 });
    await startWith(page, { 'vg-right': 'compact' });
    await open(page, TOPIC);
    const rail = shell(page).locator('.right');
    const m = await rail.evaluate((el: HTMLElement) => ({ overflow: getComputedStyle(el).overflowY, sh: el.scrollHeight, ch: el.clientHeight, cw: el.clientWidth, ow: el.offsetWidth }));
    expect(m.overflow).toBe('auto');
    expect(m.sh).toBeGreaterThan(m.ch);
    expect(m.cw).toBe(m.ow);
    const last = shell(page).locator('.toc a').last();
    await last.focus();
    await expect(last).toBeInViewport();
    expect(await rail.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  });
});

test.describe('the topics pane (1.3)', () => {
  /* half faded, a planned topic's icon was its only sign in the compact pane, at 2.07:1 on Plain light */
  for (const width of [1280, 1700]) {
    test(`draws no planned topic when compact, and lists each with its tag when open again, at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await startWith(page, { 'vg-left': 'compact' });
      await open(page, 'arabic/index.html');
      const planned = shell(page).locator('.left nav span.item');
      await expect(planned).toHaveCount(4);
      for (const p of await planned.all()) await expect(p).toBeHidden();
      /* the overview alone: every English topic is ready, and shell.test.ts holds a pane with both kinds */
      const topics = shell(page).locator('.left nav a.item');
      await expect(topics).toHaveCount(1);
      await expect(topics).toBeVisible();
      await shell(page).locator('.left .fold').click();
      expect((await bodyMargins(page))[2]).toBe('264px');
      for (const p of await planned.all()) {
        await expect(p).toBeVisible();
        await expect(p.locator('.tag')).toBeVisible();
        await expect(p.locator('.tag')).toHaveText('planned');
      }
    });
  }

  /* it kept its secondary ink on the hover's wash, 4.95:1 on Plain light, the lowest text measured */
  for (const look of [{ scheme: 'light', tone: null }, { scheme: 'dark', tone: null }, { scheme: 'light', tone: 'slate-teal' }] as const) {
    test(`writes "Compact" in secondary ink, and in the chrome's ink when hovered, ${look.scheme}${look.tone ? ' on ' + look.tone : ''}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: look.scheme });
      if (look.tone) await startWith(page, { 'vg-tone': look.tone });
      await open(page, TOPIC);
      /* the chrome's ink is the pane's own colour, its secondary ink the heading's over the topics */
      const [ink = ''] = await css(shell(page).locator('.left'), ['color']);
      const [ink2 = ''] = await css(shell(page).locator('.left .cap').first(), ['color']);
      expect(ink).not.toBe(ink2);
      const fold = shell(page).locator('.left .fold');
      await page.mouse.move(700, 600);
      expect(await css(fold, ['color'])).toEqual([ink2]);
      await fold.hover();
      await expect.poll(async () => (await css(fold, ['color']))[0]).toBe(ink);
    });
  }
});

test.describe('the focus ring (0.23)', () => {
  /* it was currentColor: on the current chip, the surface's colour, unseen on Plain light */
  for (const look of [{ scheme: 'light', tone: null }, { scheme: 'dark', tone: null }, { scheme: 'light', tone: 'slate-teal' }] as const) {
    test(`on the current language chip is the chrome's ink, not the chip's own colour, ${look.scheme}${look.tone ? ' on ' + look.tone : ''}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: look.scheme });
      if (look.tone) await startWith(page, { 'vg-tone': look.tone });
      await open(page, TOPIC);
      const chip = shell(page).locator('.langs a[aria-current]');
      await focusShown(chip);
      const [ring = '', own = ''] = await css(chip, ['outline-color', 'color']);
      expect(ring).toBe((await css(shell(page).locator('.bar'), ['color']))[0]);
      expect(ring).not.toBe(own);
    });
  }

  test('in the right pane and in settings is the page\'s ink, on a tone too', async ({ page }) => {
    await startWith(page, { 'vg-tone': 'ember' });
    await open(page, TOPIC);
    const link = shell(page).locator('.toc a').first();
    await focusShown(link);
    expect(await css(link, ['outline-color'])).toEqual(await css(shell(page).locator('.right'), ['color']));
    await gear(page).focus();
    await page.keyboard.press('Enter');
    await expect(settings(page)).toBeVisible();
    const light = settings(page).getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Light', exact: true });
    await focusShown(light);
    expect(await css(light, ['outline-color'])).toEqual(await css(settings(page), ['color']));
  });
});

test.describe('the path in the bar (0.23)', () => {
  test('rings the language with a rounded ring clear of the slashes, which are 80% ink, and moves nothing', async ({ page }) => {
    await open(page, TOPIC);
    const link = shell(page).locator('.crumbs a.lang');
    await focusShown(link);
    const m = await link.evaluate(el => {
      const cs = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      const before = el.previousElementSibling?.getBoundingClientRect();
      const after = el.nextElementSibling?.getBoundingClientRect();
      const ring = parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth);
      return {
        radius: cs.borderTopLeftRadius,
        gap: parseFloat(getComputedStyle(el.parentElement ?? el).columnGap),
        /* where the words sit: as far from each slash as the gap, as before the padding */
        textFromBefore: box.left + parseFloat(cs.paddingLeft) - (before?.right ?? NaN),
        textToAfter: (after?.left ?? NaN) - (box.right - parseFloat(cs.paddingRight)),
        clearBefore: box.left - ring - (before?.right ?? NaN),
        clearAfter: (after?.left ?? NaN) - (box.right + ring),
        opacity: el.previousElementSibling ? getComputedStyle(el.previousElementSibling).opacity : '',
      };
    });
    expect(m.radius).toBe('6px');
    expect(m.textFromBefore).toBeCloseTo(m.gap, 1);
    expect(m.textToAfter).toBeCloseTo(m.gap, 1);
    expect(m.clearBefore).toBeGreaterThanOrEqual(2);
    expect(m.clearAfter).toBeGreaterThanOrEqual(2);
    expect(m.opacity).toBe('0.8');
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

  /* the panes are drawers under 1280 px, where these choices would do nothing (0.23) */
  test('offer the panes\' choices only where the panes are docked, from 1280 px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, TOPIC);
    await gear(page).click();
    for (const [width, shown] of [[1440, true], [1280, true], [1279, false], [390, false]] as const) {
      await page.setViewportSize({ width, height: 900 });
      for (const name of ['Topics pane', 'On this page']) {
        for (const el of [settings(page).getByRole('group', { name, exact: true, includeHidden: true }), settings(page).getByRole('heading', { name, exact: true, includeHidden: true })]) {
          await expect(el, `${name} at ${width} px`).toHaveCount(1);
          if (shown) await expect(el, `${name} at ${width} px`).toBeVisible();
          else await expect(el, `${name} at ${width} px`).toBeHidden();
        }
      }
    }
  });

  test('mark the pressed choice in bold, as the shell marks what is current (0.23)', async ({ page }) => {
    await open(page, TOPIC);
    await gear(page).click();
    const theme = settings(page).getByRole('group', { name: 'Theme' });
    const weight = async (name: string): Promise<string | undefined> => (await css(theme.getByRole('button', { name, exact: true }), ['font-weight']))[0];
    expect([await weight('System'), await weight('Light')]).toEqual(['650', '400']);
    await theme.getByRole('button', { name: 'Light', exact: true }).click();
    await expect(theme.getByRole('button', { name: 'Light', exact: true })).toHaveAttribute('aria-pressed', 'true');
    expect([await weight('System'), await weight('Light')]).toEqual(['400', '650']);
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
