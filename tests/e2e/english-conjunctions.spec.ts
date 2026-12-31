/* The English conjunctions page: what a reader does on it, and what only a real
   engine shows: sizes, colours, the words of a drawing in the engine's own fonts. */
import type { Page } from '@playwright/test';
import { expect, open, scrollsSideways, shell, test } from './fixtures.ts';

const CONJUNCTIONS = 'english/conjunctions.html';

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
/** How many columns the pairs of the first drawing stand in. */
const columns = (page: Page): Promise<number> => page.locator('#first-pairs > li').evaluateAll(els => new Set(els.map(e => Math.round(e.getBoundingClientRect().left))).size);

test('shows thirty tiles, then thirty cards in five groups, every drawing at 120 px or more', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  await expect(page.locator('#tiles a.tile')).toHaveCount(30);
  await expect(page.locator('#cards section.group')).toHaveCount(5);
  await expect(page.locator('#cards article.card')).toHaveCount(30);
  const s = await sizes(page);
  expect(s.count).toBeGreaterThan(90);
  expect(s.least).toBeGreaterThanOrEqual(120);
  expect(s.most).toBeLessThanOrEqual(220.01);
  expect(s.off).toBeLessThan(0.02);
});

test('a tile goes to its card, and the address with it', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  await page.locator('#tiles a.tile[href="#so-that"]').click();
  await expect(page).toHaveURL(/conjunctions\.html#so-that$/);
  await expect(page.locator('#so-that h4')).toHaveText('so that');
  await expect(page.locator('#so-that h4')).toBeInViewport();
  /* the card under the shell's bar, not behind it */
  await expect.poll(async () => (await page.locator('#so-that').boundingBox())?.y ?? 0).toBeGreaterThanOrEqual(48);
});

test('a word of the map, a link in a sentence and "On this page" go where they say', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  await page.locator('#map-table a[href="#unless"]').first().click();
  await expect(page).toHaveURL(/#unless$/);
  await expect(page.locator('#unless h4')).toBeInViewport();
  await page.locator('#each > .sub a[href="#breaks"]').click();
  await expect(page).toHaveURL(/#breaks$/);
  await expect(page.locator('#breaks h2')).toBeInViewport();
  await expect(shell(page).locator('.toc a')).toHaveCount(14);
  await shell(page).locator('.toc a', { hasText: /^British and American English$/ }).click();
  await expect(page).toHaveURL(/#varieties$/);
  await expect(page.locator('#varieties h2')).toBeInViewport();
});

test('the two links to other topics open them at the right place', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  await page.locator('main a[href="prepositions.html#before"]').click();
  await expect(page).toHaveURL(/english\/prepositions\.html#before$/);
  await expect(page.locator('#before h4')).toBeInViewport();
  await open(page, CONJUNCTIONS);
  await page.locator('main a[href="tenses.html"]').click();
  await expect(page).toHaveURL(/english\/tenses\.html$/);
});

test('an address with a card in it opens at that card, though the script writes the cards', async ({ page }) => {
  await open(page, `${CONJUNCTIONS}#in-case`);
  await expect(page.locator('#in-case h4')).toBeInViewport();
});

test('a tile and a word of the map are reached with the keyboard and show a 2 px ring in ink', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  const ink = await token(page, 'ink');
  for (const link of [page.locator('#tiles a.tile[href="#because"]'), page.locator('#map-table td:not(.too) a[href="#until"]').first()]) {
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate(el => {
      const cs = getComputedStyle(el);
      return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor];
    })).toEqual(['solid', '2px', ink]);
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#until$/);
});

/* 768 and 1279 are where the panes are drawers and the page is at its widest beside none; from 1280 they
   dock, the right one folded unless the reader opens it, which leaves the page about 734 px; 600 and 660
   are either side of the first drawing's second column. */
for (const [width, pairs, right] of [[320, 1], [390, 1], [600, 1], [660, 2], [768, 2], [1279, 3], [1280, 3], [1280, 2, 'open']] as const) {
  test(`keeps every drawing at 120 px or more and never scrolls sideways, at ${width} px${right ? ' with both panes open' : ''}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    if (right) await page.addInitScript(state => { localStorage.setItem('vg-right', state); }, right);
    await open(page, CONJUNCTIONS);
    expect(await scrollsSideways(page), 'the page').toBe(false);
    const s = await sizes(page);
    expect(s.least).toBeGreaterThanOrEqual(120);
    expect(s.off).toBeLessThan(0.02);
    expect(await columns(page), 'the columns of the first drawing').toBe(pairs);
    /* no part of the page sticks out of it but what scrolls in a box of its own */
    const out = await page.locator('main *').evaluateAll(els => els.filter(e => !e.closest('.scroll, svg') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
      .map(e => `${e.tagName.toLowerCase()}.${e.getAttribute('class') ?? ''}`));
    expect(out).toEqual([]);
  });
}

/* The mark of a wish stands beside its words where the column has room, and over them where it has not;
   never some rows one way and some the other. In between, at 700, an engine shares the table's width in
   its own way and either is right, but all rows alike. */
for (const [width, place] of [[320, 'over'], [390, 'over'], [700, null], [1280, 'beside'], [1440, 'beside']] as const) {
  test(`puts every mark of the map ${place ?? 'over or beside'} its words, in one column, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, CONJUNCTIONS);
    const rows = await page.locator('#map-table .wish').evaluateAll(els => els.map(e => {
      const mark = e.querySelector('svg')?.getBoundingClientRect(), words = e.querySelector('span')?.getBoundingClientRect(), cell = e.closest('th')?.getBoundingClientRect();
      if (!mark || !words || !cell) throw new Error('a wish has no mark or no words');
      return { place: words.top >= mark.bottom ? 'over' : words.left >= mark.right ? 'beside' : 'neither', at: Math.round(words.left - cell.left), out: Math.max(mark.right, words.right) - cell.right, wide: mark.width };
    }));
    expect(rows).toHaveLength(19);
    expect(rows[0]?.place).toMatch(place ?? /^(over|beside)$/);
    expect(rows.map(r => r.place), 'all alike').toEqual(rows.map(() => rows[0]?.place));
    expect(new Set(rows.map(r => r.at)).size, 'the words start in one column').toBe(1);
    expect(Math.max(...rows.map(r => r.out))).toBeLessThanOrEqual(0);
    expect(rows.map(r => r.wide), 'the last nine a line of time, at the size of a scene').toEqual([...Array<number>(10).fill(46), ...Array<number>(9).fill(114)]);
  });
}

/* A browser scrolls to a focused word only when none of it shows, so most of it could stay cut off (1.4). */
for (const width of [320, 390]) {
  test(`scrolls the map sideways in its panel, and shows a focused word whole, with its ring, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, CONJUNCTIONS);
    expect(await page.locator('#map .scroll').evaluate(el => el.scrollWidth > el.clientWidth + 1)).toBe(true);
    const words = page.locator('#map .mx td a');
    expect(await words.count()).toBeGreaterThan(30);
    const cut = await words.evaluateAll(els => els.flatMap(el => {
      (el as HTMLElement).focus();
      const word = el.getBoundingClientRect(), box = el.closest('.scroll')?.getBoundingClientRect();
      const out = box ? Math.max(box.left + 2 - word.left, word.right + 2 - box.right) : Infinity;
      return document.activeElement === el && out <= 0.5 ? [] : [`${el.getAttribute('href') ?? ''}: ${out} px out`];
    }));
    expect(cut).toEqual([]);
    expect(await scrollsSideways(page)).toBe(false);
  });
}

test('keeps the words in a drawing inside it and apart, in the fonts this engine uses, on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, CONJUNCTIONS);
  const seen = await page.locator('.scene svg').evaluateAll(svgs => svgs.map(svg => {
    const box = svg.getBoundingClientRect(), words = [...svg.querySelectorAll('text')].map(t => t.getBoundingClientRect());
    const [a, b] = words;
    return { scene: svg.closest('.scene')?.getAttribute('data-scene') ?? '', words: words.length,
      out: Math.max(...words.map(t => Math.max(box.left - t.left, t.right - box.right))),
      /* two words on one line of the drawing do not touch */
      meet: !!a && !!b && Math.abs(a.top - b.top) < 1 && a.right > b.left && b.right > a.left };
  }));
  expect(seen.every(s => s.words > 0), 'each has its word').toBe(true);
  expect(seen.filter(s => s.out > 0.5 || s.meet)).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`colours us, the weather, an open part and a cut from the ${scheme} theme, by the system's choice and by the reader's`, async ({ page }) => {
    const other = scheme === 'light' ? 'dark' : 'light';
    const look = (): Promise<string[]> => page.evaluate(() => {
      const css = (id: string, sel: string, p: 'fill' | 'stroke'): string => { const e = document.querySelector(`#tiles .scene[data-scene="${id}"] ${sel}`); return e ? getComputedStyle(e)[p] : ''; };
      return [css('because', '[data-mark="in stated"] .full', 'fill'), css('because', '[data-mark="rain stated"] .full', 'fill'), css('if', '[data-mark="in open"] path', 'fill'), css('if', '[data-mark="in open"] path', 'stroke'), css('nor', '.cut', 'stroke')];
    });
    const expected = { light: ['rgb(124, 58, 237)', 'rgb(25, 25, 25)', 'none', 'rgb(124, 58, 237)', 'rgb(255, 255, 255)'], dark: ['rgb(150, 112, 245)', 'rgb(239, 239, 239)', 'none', 'rgb(150, 112, 245)', 'rgb(25, 25, 25)'] };
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, CONJUNCTIONS);
    expect(await look()).toEqual(expected[scheme]);
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, other);
    expect(await look()).toEqual(expected[other]);
  });
}

test('prints in the light theme\'s colours from the dark one, without the shell, the whole map and the cards two to a row', async ({ page }) => {
  /* A4 at 96 px to the inch is 794 px wide; 1 cm of margin at each side leaves 718 */
  await page.setViewportSize({ width: 718, height: 1000 });
  await open(page, CONJUNCTIONS);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  expect(await token(page, 'thing')).toBe('rgb(150, 112, 245)');
  await page.emulateMedia({ media: 'print' });
  expect(await Promise.all(['thing', 'ink', 'surface'].map(n => token(page, n)))).toEqual(['rgb(124, 58, 237)', 'rgb(25, 25, 25)', 'rgb(255, 255, 255)']);
  await expect(shell(page).locator('.bar')).toBeHidden();
  expect(await page.locator('#map .scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  const tops = await page.locator('#cards .card').evaluateAll(els => els.slice(0, 2).map(e => e.getBoundingClientRect().top));
  expect(tops[0]).toBe(tops[1]);
});

test('without scripts says why the drawings are missing, and still has its notes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL ?? ''}${CONJUNCTIONS}`);
  /* the paragraph itself: the text search of the tool passes over what stands in a noscript */
  const why = page.locator('main noscript p');
  await expect(why).toBeVisible();
  expect(await why.innerText()).toContain('This page draws its pictures and fills its cards with JavaScript.');
  await expect(page.locator('#breaks h3').first()).toBeVisible();
  await context.close();
});

test('moves smoothly to a card, unless the reader asks for less motion', async ({ page }) => {
  await open(page, CONJUNCTIONS);
  const scroll = (): Promise<string> => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(await scroll()).toBe('smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await scroll()).toBe('auto');
});
