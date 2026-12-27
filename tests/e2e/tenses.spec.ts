/* The English tenses page: what a reader does on it. */
import { TOPIC, expect, open, test } from './fixtures.ts';

test.beforeEach(async ({ page }) => { await open(page, TOPIC); });

type Page = Parameters<Parameters<typeof test>[2]>[0]['page'];
/** Waits until every strip on the page is drawn at its box's width. The strips are drawn again for
    a new width by a ResizeObserver, a frame or more after the window changes; until then a strip
    drawn for the old width can stick out of the page, so a test that narrows the window measures
    the page only after this. */
const stripsFit = (page: Page): Promise<void> => expect.poll(() => page.locator('.tl').evaluateAll(els => els
  .filter(e => Math.abs((e.querySelector('svg')?.getBoundingClientRect().width ?? 0) - e.clientWidth) > 1).length)).toBe(0);

test('shows twelve tenses in three groups of four', async ({ page }) => {
  await expect(page.locator('#tense-root .group')).toHaveCount(3);
  for (const time of ['past', 'present', 'future']) {
    await expect(page.locator(`#tense-root .group.t-${time} article.card`)).toHaveCount(4);
  }
  await expect(page.locator('#tense-root article.card h3, #tense-root article.card h4').first()).toBeVisible();
});

test('gives every timeline a description for a reader who cannot see it', async ({ page }) => {
  const labels = await page.locator('#tense-root article.card .tl').evaluateAll(els => els.map(e => [e.getAttribute('role'), e.getAttribute('aria-label') ?? '']));
  expect(labels).toHaveLength(12);
  for (const [role, label] of labels) {
    expect(role).toBe('img');
    expect(label).toMatch(/^Timeline for the .+ Starts: .+ Ends: .+/);
  }
});

test('filters by time, and "All" brings everything back', async ({ page }) => {
  const shown = (): Promise<number> => page.locator('#tense-root article.card:visible').count();
  for (const time of ['past', 'present', 'future']) {
    await page.locator(`.filters button[data-f="${time}"]`).click();
    await expect(page.locator(`.filters button[data-f="${time}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(await shown()).toBe(4);
    await expect(page.locator(`#tense-root .group.t-${time}`)).toBeVisible();
  }
  await page.locator('.filters button[data-f="all"]').click();
  expect(await shown()).toBe(12);
});

/* Until 2026-12-19 the overview had three views in a carousel; "Arrow sketch" and
   "Patterns" followed another person's chart and were taken off, the carousel with them. */
test('has one overview, the timeline, on its own: no tabs, arrows, counter, dots or other views', async ({ page }) => {
  const overview = page.locator('#overview');
  await expect(overview.locator('.legend')).toBeVisible();
  await expect(overview.locator('#ov .ov-row')).toHaveCount(12);
  await expect(overview.locator('#ov .ov-row .tl svg')).toHaveCount(12);
  for (const row of await overview.locator('#ov .ov-row').all()) await expect(row).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.getByRole('tablist')).toHaveCount(0);
  await expect(page.getByRole('tabpanel')).toHaveCount(0);
  await expect(overview.getByRole('button')).toHaveCount(0);
  await expect(page.getByText(/Arrow sketch|Patterns|Swipe|Straight arrow/)).toHaveCount(0);
  await expect(page.locator('#car, .car-track, .slide, #slide-1, #slide-2, #dots, #board, .board, #pat, .sk, pattern, marker[id^="ah-"]')).toHaveCount(0);
});

test('gives the keyboard only the twelve rows of the overview to stop at', async ({ page }) => {
  /* what the engine itself counts as reachable in turn, read the same way in every engine */
  const stops = await page.locator('#overview').evaluate(el => [...el.querySelectorAll<HTMLElement | SVGElement>('*')]
    .filter(e => e.tabIndex >= 0 && !e.closest('[inert]'))
    .map(e => (e.getAttribute('class') ?? '').split(' ')[0]));
  expect(stops).toEqual(Array.from({ length: 12 }, () => 'ov-row'));
  /* and the first row takes the focus and shows its start and end */
  await page.locator('#ov .ov-row').first().focus();
  await expect(page.locator('#tip')).toHaveClass(/\bon\b/);
  /* and Escape hides it, with the focus left on the row (WCAG 1.4.13) */
  await page.keyboard.press('Escape');
  await expect(page.locator('#tip')).toBeHidden();
  await expect(page.locator('#ov .ov-row').first()).toBeFocused();
});

test('an overview row leads to its tense', async ({ page }) => {
  await page.locator('#ov .ov-row[data-id="present-perfect"]').click();
  await expect(page).toHaveURL(/#present-perfect$/);
  await expect(page.locator('#present-perfect')).toBeInViewport();
});

test('redraws its timelines when the window changes size', async ({ page }) => {
  const width = (): Promise<number> => page.locator('#past-simple .tl svg').evaluate(s => s.getBoundingClientRect().width);
  const before = await width();
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect.poll(width).not.toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
});

test('reads in both themes: the ink changes with the paper', async ({ page }) => {
  const colours = (): Promise<string[]> => page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    return [cs.backgroundColor, cs.color];
  });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  const light = await colours();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  const dark = await colours();
  expect(light[0]).not.toBe(dark[0]);
  expect(light[1]).not.toBe(dark[1]);
});

/* ---------- the marks and the grid's drawings (1.2, design.md § Drawing vocabularies → Tenses) ---------- */

/** The outline a focused element shows, and the ink it should be in. */
const ring = (page: import('@playwright/test').Page, sel: string): Promise<{ style: string; width: string; colour: string; ink: string }> =>
  page.locator(sel).evaluate(el => {
    const cs = getComputedStyle(el);
    return { style: cs.outlineStyle, width: cs.outlineWidth, colour: cs.outlineColor, ink: getComputedStyle(document.body).color };
  });

test('a row of the overview that takes the focus shows a solid 2 px ring in ink', async ({ page }) => {
  const row = '#ov .ov-row[data-id="past-perfect"]';
  await page.locator(row).focus();
  await expect(page.locator(row)).toBeFocused();
  const r = await ring(page, row);
  expect([r.style, r.width, r.colour]).toEqual(['solid', '2px', r.ink]);
});

test('a cell of the grid that takes the focus shows a solid 2 px ring in ink', async ({ page }) => {
  const cell = '.mx a[href="#present-perfect"]';
  await page.locator(cell).focus();
  await expect(page.locator(cell)).toBeFocused();
  const r = await ring(page, cell);
  expect([r.style, r.width, r.colour]).toEqual(['solid', '2px', r.ink]);
});

test('moves smoothly and fades its tooltip, unless the reader asks for less motion', async ({ page }) => {
  const motion = (): Promise<[string, string]> => page.evaluate(() => {
    const tip = document.getElementById('tip');
    return [getComputedStyle(document.documentElement).scrollBehavior, tip ? getComputedStyle(tip).transitionDuration : ''];
  });
  const [scroll, fade] = await motion();
  expect(scroll).toBe('smooth');
  expect(fade).not.toBe('0s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await motion()).toEqual(['auto', '0s']);
  await page.locator('#ov .ov-row').first().focus();
  await expect(page.locator('#tip')).toHaveClass(/\bon\b/);
  expect(await page.locator('#tip').evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
});

test('keeps the overview\'s NOW clear of PAST and FUTURE on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await stripsFit(page);
  const boxes = await page.locator('#ov .ov-head .ticks > span').evaluateAll(els => els.map(e => {
    const r = e.getBoundingClientRect();
    return { text: e.textContent, x: r.x, y: r.y, w: r.width, h: r.height };
  }));
  expect(boxes.map(b => b.text)).toEqual(['PAST', 'NOW', 'FUTURE']);
  for (const b of boxes) expect(b.w * b.h, b.text).toBeGreaterThan(0);
  const [past, now, future] = boxes;
  const meet = (a: typeof now, b: typeof now): boolean =>
    !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  expect(meet(now, future), 'NOW and FUTURE').toBe(false);
  expect(meet(now, past), 'NOW and PAST').toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
});

/* Up to 900 px the head had a 12 px margin at its end that the strips under it did not take: NOW stood
   6 px before the line it names and FUTURE ended 12 px short of the axis (1.3, design.md § The overview). */
for (const width of [320, 390, 800]) {
  test(`sets the overview's head over its strips, NOW on the now line and FUTURE at the axis's end, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await stripsFit(page);
    const at = await page.locator('#ov').evaluate(ov => {
      const box = (sel: string): DOMRect => {
        const el = ov.querySelector(sel);
        if (!el) throw new Error(`no ${sel}`);
        return el.getBoundingClientRect();
      };
      const middle = (r: DOMRect): number => r.x + r.width / 2;
      return {
        now: middle(box('.ov-head .ticks > span:nth-child(2)')), line: middle(box('.ov-row .tl .now')),
        future: box('.ov-head .ticks > span:nth-child(3)').right, axisEnd: box('.ov-row .tl .axis').right,
      };
    });
    expect({ now: Math.abs(at.now - at.line) <= 1, future: Math.abs(at.future - at.axisEnd) <= 1.5 },
      `NOW at ${at.now}, its line at ${at.line}; FUTURE ends at ${at.future}, the axis at ${at.axisEnd}`).toEqual({ now: true, future: true });
  });
}

for (const width of [320, 390]) {
  test(`scrolls the grid sideways in its panel, never the page, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('.mx td a .tl svg')).toHaveCount(12);
    await stripsFit(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), 'the page').toBe(false);
    const panel = page.locator('#grid .panel.scroll');
    expect(await panel.evaluate(el => el.scrollWidth > el.clientWidth + 1), 'the grid\'s panel').toBe(true);
    /* and every strip is drawn at its cell's width, none wider */
    const misfits = await page.locator('.mx td a .tl').evaluateAll(els => els
      .map(e => [e.getAttribute('data-id'), Math.abs((e.querySelector('svg')?.getBoundingClientRect().width ?? 0) - e.clientWidth)] as const)
      .filter(([, d]) => d > 1));
    expect(misfits).toEqual([]);
  });
}

/* A browser scrolls to a focused word only when none of it shows, so most of it could stay cut off (1.4). */
for (const width of [320, 390]) {
  test(`shows a focused word of the grid whole, with its ring, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const words = page.locator('#grid .mx td a');
    await expect(words).toHaveCount(12);
    const cut = await words.evaluateAll(els => els.flatMap(el => {
      (el as HTMLElement).focus();
      const word = el.getBoundingClientRect(), box = el.closest('.scroll')?.getBoundingClientRect();
      const out = box ? Math.max(box.left + 2 - word.left, word.right + 2 - box.right) : Infinity;
      return document.activeElement === el && out <= 0.5 ? [] : [`${el.getAttribute('href')}: ${out} px out`];
    }));
    expect(cut).toEqual([]);
  });
}

/* The names had a column of 200 px between 521 and 900, and the longest ran 5 px over its axis. In 230 px,
   as in a wide window, it still ran 21 px over in the wider fonts of Linux (1.4). So the test widens the
   page's letters itself, by more than that: the column grows, and the drawings keep one left edge. The
   whole page's, as a reader's font would: WebKit tells no ResizeObserver when the names alone change. */
for (const width of [521, 700, 900, 1700]) {
  test(`keeps every name of the overview off its axis, whatever the font, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const rows = page.locator('#ov .ov-row');
    for (const spacing of ['normal', '2.5px']) {
      await page.evaluate(s => { document.documentElement.style.letterSpacing = s; }, spacing);
      await stripsFit(page);
      const over = await rows.evaluateAll(all => all.flatMap(row => {
        const name = row.querySelector('.ov-name'), axis = row.querySelector('.tl .axis');
        if (!name || !axis) return ['a row without its name or its axis'];
        const text = document.createRange();
        text.selectNodeContents(name);
        const gap = axis.getBoundingClientRect().left - text.getBoundingClientRect().right;
        return gap >= 8 ? [] : [`${name.textContent}: ${gap} px`];
      }));
      expect(over, `letter spacing ${spacing}`).toEqual([]);
      const edges = await rows.locator('.tl').evaluateAll(all => [...new Set(all.map(tl => Math.round(tl.getBoundingClientRect().left)))]);
      expect(edges, `letter spacing ${spacing}`).toHaveLength(1);
    }
  });
}

/* The row's words once took all the room that a wide window gives, in the wider fonts of Linux: every
   drawing stood at its least, 168 px (1.8). */
test('gives the room of a wide window to the grid\'s drawings, not to its words', async ({ page }) => {
  await stripsFit(page);
  const least = await page.locator('.mx td a .tl').evaluateAll(els => Math.min(...els.map(e => e.clientWidth)));
  expect(least).toBeGreaterThanOrEqual(190);
});

test('draws the grid\'s strips again, narrower, when the window narrows', async ({ page }) => {
  const strip = page.locator('.mx a[href="#past-perfect"] .tl');
  const width = (): Promise<number> => strip.evaluate(e => e.querySelector('svg')?.getBoundingClientRect().width ?? 0);
  await expect.poll(width).toBeGreaterThan(0);
  const cell = (): Promise<number> => strip.evaluate(e => e.clientWidth);
  const before = await width();
  expect(Math.abs(before - await cell())).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 800, height: 900 });
  /* How much the cell gives depends on the fonts (the table stops at its least width sooner on
     Linux), so the test holds what matters: the cell narrowed, and the strip was drawn again to
     its new width rather than kept at the old one. */
  await expect.poll(cell).toBeLessThan(before - 1);
  await expect.poll(async () => Math.abs(await width() - await cell())).toBeLessThanOrEqual(1);
  expect(await width()).toBeLessThan(before - 1);
});

/* ---------- the filters (1.3, design.md § Tenses → The filters, and → Contrast) ---------- */

/* The filters had no focus style of their own and took the browser's ring, which on the pressed
   button is the colour of its ink fill: 1.00:1, unseen. "All 12" is pressed when the page opens,
   and it is the first filter the keyboard reaches. */
for (const scheme of ['light', 'dark'] as const) {
  test(`rings a focused filter, pressed or not, with 2 px of ink 2 px out from its pill, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [f, pressed] of [['all', 'true'], ['past', 'false']] as const) {
      const button = page.locator(`.filters button[data-f="${f}"]`);
      await button.focus();
      expect(await button.evaluate(el => el.matches(':focus-visible')), `${f}: shown as focused`).toBe(true);
      const r = await button.evaluate(el => {
        const cs = getComputedStyle(el);
        return { pressed: el.getAttribute('aria-pressed'), style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, colour: cs.outlineColor, ink: getComputedStyle(document.body).color };
      });
      expect(r, f).toEqual({ pressed, style: 'solid', width: '2px', offset: '2px', colour: r.ink, ink: r.ink });
    }
  });

  /* in dark a time's swatch met the pale ink of the pressed fill at 2.63 to 2.99:1 */
  test(`rings the swatch of a pressed time in the surface, and no other swatch, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.locator('.filters button[data-f="past"]').click();
    await expect(page.locator('.filters button[data-f="past"]')).toHaveAttribute('aria-pressed', 'true');
    const rings = await page.locator('.filters button[data-f]:not([data-f="all"])').evaluateAll(els => els.map(b => ({
      f: b.getAttribute('data-f'),
      /* the pressed button's label is in the surface's colour, as its ring is */
      label: getComputedStyle(b).color,
      shadow: getComputedStyle(b.querySelector('.sw') ?? b).boxShadow,
    })));
    const [past, present, future] = rings;
    expect(past?.shadow).toBe(`${past?.label ?? ''} 0px 0px 0px 2px`);
    expect([present?.shadow, future?.shadow]).toEqual(['none', 'none']);
    const surface = await page.evaluate(() => {
      const probe = document.createElement('i');
      probe.style.color = 'var(--surface)';
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(past?.label).toBe(surface);
  });
}

/* ---------- on paper (1.4) ---------- */

/* The grid was 829 px wide on a sheet that has 676, and from the dark theme the cards came out black. */
test('prints the whole grid, its drawings with it, on a sheet of A4', async ({ page }) => {
  /* drawn for a wide window first, as when a reader prints: nothing is drawn again for the sheet */
  await stripsFit(page);
  await page.emulateMedia({ media: 'print' });
  /* A4 at 96 px to the inch is 794 px wide; 1 cm of margin at each side leaves 718 */
  await page.setViewportSize({ width: 718, height: 1000 });
  expect(await page.locator('#grid .scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  const cut = await page.locator('.tl svg').evaluateAll(els => els.filter(e =>
    e.getBoundingClientRect().right > (e.parentElement?.getBoundingClientRect().right ?? 0) + 1).length);
  expect(cut, 'drawings wider than their place').toBe(0);
  const least = await page.locator('.mx td a .tl').evaluateAll(els => Math.min(...els.map(e => e.clientWidth)));
  expect(least, 'the least drawing').toBeGreaterThanOrEqual(110);
});

test('prints neither the page\'s own bar nor what only a screen can use', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  for (const sel of ['nav[data-vg-standalone]', '.filters', '#tip']) await expect(page.locator(sel), sel).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
});

test('prints in the light theme\'s colours from the dark one', async ({ page }) => {
  const colours = (): Promise<string[]> => page.locator('#present-perfect').evaluate(card => {
    const dot = card.querySelector('.tl svg circle');
    return [getComputedStyle(card).backgroundColor, getComputedStyle(card).color, dot ? getComputedStyle(dot).fill : 'no dot'];
  });
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await colours();
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await colours()).not.toEqual(light);
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  expect(await colours(), 'the system\'s choice').toEqual(light);
  await page.evaluate(() => { document.documentElement.dataset['theme'] = 'dark'; });
  expect(await colours(), 'the reader\'s choice').toEqual(light);
});
