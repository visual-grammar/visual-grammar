/* The English prepositions page: what a reader does on it, and what only a real
   engine shows: sizes, colours, the words of a drawing in the engine's own fonts. */
import type { Page } from '@playwright/test';
import { expect, open, scrollsSideways, shell, test } from './fixtures.ts';

const PREPOSITIONS = 'english/prepositions.html';

/** A colour of the page's own style, as the engine writes it back. */
const token = (page: Page, name: string): Promise<string> => page.evaluate(n => {
  const probe = document.createElement('i');
  probe.style.color = `var(--${n})`;
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}, name);
/** The narrowest and the widest drawing of the page, in px, and how far any is from its shape, 3 to 2. */
const sizes = (page: Page): Promise<{ count: number; least: number; most: number; off: number }> => page.locator('.scene svg').evaluateAll(svgs => {
  const r = svgs.map(s => s.getBoundingClientRect());
  return { count: r.length, least: Math.min(...r.map(b => b.width)), most: Math.max(...r.map(b => b.width)), off: Math.max(...r.map(b => Math.abs(b.width / b.height - 1.5))) };
});

test('shows forty tiles, then forty cards in seven groups, every drawing at 120 px or more', async ({ page }) => {
  await open(page, PREPOSITIONS);
  await expect(page.locator('#tiles a.tile')).toHaveCount(40);
  await expect(page.locator('#cards section.group')).toHaveCount(7);
  await expect(page.locator('#cards article.card')).toHaveCount(40);
  const s = await sizes(page);
  expect(s.count).toBeGreaterThan(200);
  expect(s.least).toBeGreaterThanOrEqual(120);
  expect(s.most).toBeLessThanOrEqual(180.01);
  expect(s.off).toBeLessThan(0.02);
});

test('a tile goes to its card, and the address with it', async ({ page }) => {
  await open(page, PREPOSITIONS);
  await page.locator('#tiles a.tile', { hasText: 'The ball rolled towards the wall.' }).click();
  await expect(page).toHaveURL(/prepositions\.html#towards$/);
  await expect(page.locator('#towards h4')).toHaveText('towards');
  await expect(page.locator('#towards h4')).toBeInViewport();
  /* the card under the shell's bar, not behind it */
  await expect.poll(async () => (await page.locator('#towards').boundingBox())?.y ?? 0).toBeGreaterThanOrEqual(48);
});

test('a word of the map, a link in a sentence and "On this page" go where they say', async ({ page }) => {
  await open(page, PREPOSITIONS);
  await page.locator('#map-table a', { hasText: 'out of' }).click();
  await expect(page).toHaveURL(/#out-of$/);
  await expect(page.locator('#out-of h4')).toBeInViewport();
  await page.locator('#sets a[href="#breaks"]').first().click();
  await expect(page).toHaveURL(/#breaks$/);
  await expect(page.locator('#breaks h3').first()).toBeInViewport();
  await expect(shell(page).locator('.toc a')).toHaveCount(14);
  await shell(page).locator('.toc a', { hasText: /^British and American English$/ }).click();
  await expect(page).toHaveURL(/#varieties$/);
  await expect(page.locator('#varieties h2')).toBeInViewport();
});

test('an address with a card in it opens at that card, though the script writes the cards', async ({ page }) => {
  await open(page, `${PREPOSITIONS}#within`);
  await expect(page.locator('#within h4')).toBeInViewport();
});

test('a tile and a word of the map are reached with the keyboard and show a 2 px ring in ink', async ({ page }) => {
  await open(page, PREPOSITIONS);
  const ink = await token(page, 'ink');
  for (const sel of ['#tiles a.tile[href="#over"]', '#map-table a[href="#into"]']) {
    const link = page.locator(sel);
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate(el => {
      const cs = getComputedStyle(el);
      return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor];
    }), sel).toEqual(['solid', '2px', ink]);
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#into$/);
});

/* 768 and 1279 are where the panes are drawers and the page is at its widest beside none; 1280 is the
   narrowest with both panes docked, where the page has about 750 px; 450 and 470 are either side of
   the first drawing's third column. */
for (const width of [320, 390, 450, 470, 768, 1279, 1280]) {
  test(`keeps every drawing at 120 px or more and never scrolls sideways, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, PREPOSITIONS);
    expect(await scrollsSideways(page), 'the page').toBe(false);
    const s = await sizes(page);
    expect(s.least).toBeGreaterThanOrEqual(120);
    expect(s.off).toBeLessThan(0.02);
    /* no part of the page sticks out of it but what scrolls in a box of its own */
    const out = await page.locator('main *').evaluateAll(els => els.filter(e => !e.closest('.scroll, svg') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
      .map(e => `${e.tagName.toLowerCase()}.${e.getAttribute('class') ?? ''}`));
    expect(out).toEqual([]);
  });
}

for (const width of [320, 390]) {
  test(`scrolls the map sideways in its panel, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, PREPOSITIONS);
    expect(await page.locator('#map .scroll').evaluate(el => el.scrollWidth > el.clientWidth + 1)).toBe(true);
    await page.locator('#map-table tbody tr:first-child td:last-child a').scrollIntoViewIfNeeded();
    expect(await page.locator('#map .scroll').evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    expect(await scrollsSideways(page)).toBe(false);
  });
}

/* A browser scrolls to a focused word only when none of it shows, so most of it could stay cut off (1.4). */
for (const width of [320, 390]) {
  test(`shows a focused word of the map whole, with its ring, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, PREPOSITIONS);
    const words = page.locator('#map .mx td a');
    await expect(words).toHaveCount(17);
    const cut = await words.evaluateAll(els => els.flatMap(el => {
      (el as HTMLElement).focus();
      const word = el.getBoundingClientRect(), box = el.closest('.scroll')?.getBoundingClientRect();
      const out = box ? Math.max(box.left + 2 - word.left, word.right + 2 - box.right) : Infinity;
      return document.activeElement === el && out <= 0.5 ? [] : [`${el.getAttribute('href')}: ${out} px out`];
    }));
    expect(cut).toEqual([]);
  });
}

test('keeps the words in a drawing inside it, in the fonts this engine uses, on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, PREPOSITIONS);
  /* sideways the text's own box; up and down the ink of its letters, since the box of a text is as high as
     its line, which stands over letters as low as those of "now" */
  const words = await page.locator('.scene svg text, .time-line svg text').evaluateAll(els => {
    const pen = document.createElement('canvas').getContext('2d');
    if (!pen) throw new Error('no canvas to measure with');
    return els.map(e => {
      const svg = e.closest('svg'), cs = getComputedStyle(e), t = e.getBoundingClientRect(), box = svg?.getBoundingClientRect() ?? t;
      pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const ink = pen.measureText(e.textContent), y = Number(e.getAttribute('y')), high = Number(svg?.getAttribute('viewBox')?.split(' ')[3]);
      return { text: e.textContent, scene: e.closest('.scene')?.getAttribute('data-scene') ?? 'the line of time',
        out: Math.max(box.left - t.left, t.right - box.right, ink.actualBoundingBoxAscent - y, y + ink.actualBoundingBoxDescent - high) };
    });
  });
  expect(words.length).toBeGreaterThan(60);
  expect(words.filter(w => w.out > 0.5)).toEqual([]);
});

test('draws contact as contact and close as close, on the screen', async ({ page }) => {
  await open(page, PREPOSITIONS);
  /** In units of the drawing: how far the ball's edge is from the box, along the axis they meet on. */
  const gap = (id: string, side: 'foot' | 'left'): Promise<number> => page.locator(`#tiles .scene[data-scene="${id}"] svg`).evaluate((svg, s) => {
    const unit = svg.getBoundingClientRect().width / 120;
    const ball = svg.querySelector('circle.th')?.getBoundingClientRect(), box = svg.querySelector('rect.ik-l')?.getBoundingClientRect();
    if (!ball || !box) throw new Error('the drawing has no ball or no box');
    /* an engine may or may not count the box's line, 2 thick and inside its numbers, in its rectangle */
    const line = (box.width / unit) < 35.5 ? 1 : 0;
    return s === 'foot' ? (box.top - ball.bottom) / unit - line : (ball.left - box.right) / unit - line;
  }, side);
  expect(await gap('on.p', 'foot')).toBeCloseTo(0, 1);
  expect(await gap('against.p', 'left')).toBeCloseTo(0, 1);
  expect(await gap('by.p', 'left')).toBeCloseTo(3, 1);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`colours the thing and the landmark from the ${scheme} theme, by the system's choice and by the reader's`, async ({ page }) => {
    const other = scheme === 'light' ? 'dark' : 'light';
    const look = (): Promise<string[]> => page.locator('#tiles .scene[data-scene="on.p"] svg').evaluate(svg => {
      const css = (sel: string, p: 'fill' | 'stroke'): string => { const e = svg.querySelector(sel); return e ? getComputedStyle(e)[p] : ''; };
      return [css('circle.th', 'fill'), css('rect.ik-l', 'stroke'), getComputedStyle(document.body).backgroundColor];
    });
    const expected = { light: ['rgb(124, 58, 237)', 'rgb(25, 25, 25)', 'rgb(249, 249, 249)'], dark: ['rgb(150, 112, 245)', 'rgb(239, 239, 239)', 'rgb(11, 11, 11)'] };
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, PREPOSITIONS);
    expect(await look()).toEqual(expected[scheme]);
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, other);
    expect(await look()).toEqual(expected[other]);
  });
}

test('prints in the light theme\'s colours from the dark one, without the shell', async ({ page }) => {
  await open(page, PREPOSITIONS);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  expect(await token(page, 'thing')).toBe('rgb(150, 112, 245)');
  await page.emulateMedia({ media: 'print' });
  expect(await Promise.all(['thing', 'ink', 'ink-2', 'surface', 'grid'].map(n => token(page, n))))
    .toEqual(['rgb(124, 58, 237)', 'rgb(25, 25, 25)', 'rgb(102, 102, 102)', 'rgb(255, 255, 255)', 'rgb(231, 231, 231)']);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
  await expect(shell(page).locator('.bar')).toBeHidden();
});

test('prints the whole map, and the cards two to a row, on a sheet of A4', async ({ page }) => {
  /* A4 at 96 px to the inch is 794 px wide; 1 cm of margin at each side leaves 718 */
  await page.setViewportSize({ width: 718, height: 1000 });
  await open(page, PREPOSITIONS);
  await page.emulateMedia({ media: 'print' });
  expect(await page.locator('#map .scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  const cut = await page.locator('#map-table td').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth + 1).length);
  expect(cut, 'cells whose drawing or word is cut').toBe(0);
  const tops = await page.locator('#cards .card').evaluateAll(els => els.slice(0, 2).map(e => e.getBoundingClientRect().top));
  expect(tops[0]).toBe(tops[1]);
});

test('without scripts says why the drawings are missing', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL ?? ''}${PREPOSITIONS}`);
  /* the paragraph itself: the text search of the tool passes over what stands in a noscript */
  const why = page.locator('main noscript p');
  await expect(why).toBeVisible();
  expect(await why.innerText()).toContain('This page draws its pictures and fills its cards with JavaScript.');
  await context.close();
});

test('moves smoothly to a card, unless the reader asks for less motion', async ({ page }) => {
  await open(page, PREPOSITIONS);
  const scroll = (): Promise<string> => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(await scroll()).toBe('smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await scroll()).toBe('auto');
});
