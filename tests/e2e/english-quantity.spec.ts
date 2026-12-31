/* The English quantity page: what a reader does on it, and what only a real engine
   shows: sizes, lines that meet from one drawing to the next, colours, the words of a
   drawing in the engine's own fonts. */
import type { Page } from '@playwright/test';
import { expect, open, scrollsSideways, shell, test } from './fixtures.ts';

const QUANTITY = 'english/quantity.html';

/** A colour of the page's own style, as the engine writes it back. */
const token = (page: Page, name: string): Promise<string> => page.evaluate(n => {
  const probe = document.createElement('i');
  probe.style.color = `var(--${n})`;
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}, name);
/** How many px one unit of a drawing has, the least and the most, how many drawings there are,
    and those whose shape is not their viewBox's. */
const units = (page: Page): Promise<{ count: number; least: number; most: number; bent: string[] }> => page.locator('.scene svg').evaluateAll(svgs => {
  const all = svgs.map(s => {
    const [, , w = NaN, h = NaN] = (s.getAttribute('viewBox') ?? '').split(' ').map(Number), b = s.getBoundingClientRect();
    return { id: s.closest('.scene')?.getAttribute('data-scene') ?? '', unit: b.width / w, off: Math.abs(b.width / w - b.height / h) };
  });
  return { count: all.length, least: Math.min(...all.map(a => a.unit)), most: Math.max(...all.map(a => a.unit)), bent: all.filter(a => !(a.off < 0.02)).map(a => a.id) };
});
/** The elements under main that stick out of the page's right edge, but for those in a box that scrolls. */
const sticksOut = (page: Page): Promise<string[]> => page.locator('main *').evaluateAll(els => els.filter(e => !e.closest('.scroll, svg') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
  .map(e => `${e.tagName.toLowerCase()}.${e.getAttribute('class') ?? ''}`));

test('shows twenty-eight tiles, then twenty-eight cards in six groups, every drawing at a pixel to the unit or more', async ({ page }) => {
  await open(page, QUANTITY);
  await expect(page.locator('#tiles a.tile')).toHaveCount(28);
  await expect(page.locator('#cards section.group')).toHaveCount(6);
  await expect(page.locator('#cards article.card')).toHaveCount(28);
  const u = await units(page);
  expect(u.count).toBeGreaterThan(150);
  expect(u.least).toBeGreaterThanOrEqual(0.999);
  expect(u.most).toBeLessThanOrEqual(1.88);
  expect(u.bent).toEqual([]);
});

test('a tile goes to its card, and the address with it', async ({ page }) => {
  await open(page, QUANTITY);
  await page.locator('#tiles a.tile', { hasText: 'There are too many eggs for the box.' }).click();
  await expect(page).toHaveURL(/quantity\.html#too-many$/);
  await expect(page.locator('#too-many h4')).toHaveText('too many, too much');
  await expect(page.locator('#too-many h4')).toBeInViewport();
  /* the card under the shell's bar, not behind it */
  await expect.poll(async () => (await page.locator('#too-many').boundingBox())?.y ?? 0).toBeGreaterThanOrEqual(48);
});

test('a phrase of the map, a link in a sentence and "On this page" go where they say', async ({ page }) => {
  await open(page, QUANTITY);
  await page.locator('#map-table a', { hasText: /^several eggs$/ }).click();
  await expect(page).toHaveURL(/#several$/);
  await expect(page.locator('#several h4')).toBeInViewport();
  await page.locator('#varieties a[href="#agreement"]').click();
  await expect(page).toHaveURL(/#agreement$/);
  await expect(page.locator('#agreement h3')).toBeInViewport();
  await expect(shell(page).locator('.toc a')).toHaveCount(15);
  await shell(page).locator('.toc a', { hasText: /^Beside a number$/ }).click();
  await expect(page).toHaveURL(/#numbers$/);
  await expect(page.locator('#numbers h2')).toBeInViewport();
});

test('an address with a card in it opens at that card, though the script writes the cards', async ({ page }) => {
  await open(page, `${QUANTITY}#plenty-of`);
  await expect(page.locator('#plenty-of h4')).toBeInViewport();
});

test('the prepositions page sends its numbers to the part of this page on words beside a number', async ({ page }) => {
  await open(page, 'english/prepositions.html');
  await page.locator('#note a', { hasText: /^the Quantity page$/ }).click();
  await expect(page).toHaveURL(/english\/quantity\.html#numbers$/);
  await expect(page.locator('#numbers h2')).toBeInViewport();
});

test('a tile, a phrase of the map and the table of forms are reached with the keyboard and show a 2 px ring in ink', async ({ page }) => {
  await open(page, QUANTITY);
  const ink = await token(page, 'ink');
  for (const sel of ['#form .scroll', '#tiles a.tile[href="#few"]', '#map-table a[href="#either"]']) {
    const stop = page.locator(sel);
    await stop.focus();
    await expect(stop).toBeFocused();
    expect(await stop.evaluate(el => {
      const cs = getComputedStyle(el);
      return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor];
    }), sel).toEqual(['solid', '2px', ink]);
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#either$/);
});

/* 768 and 1279 are where the panes are drawers and the page is at its widest beside none; 1280 is the
   narrowest with both panes docked, where the page has about 750 px; 610 and 640 are either side of
   the first drawing in columns. */
for (const width of [320, 390, 610, 640, 768, 1279, 1280]) {
  test(`keeps every drawing at a pixel to the unit or more and never scrolls sideways, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, QUANTITY);
    expect(await scrollsSideways(page), 'the page').toBe(false);
    const u = await units(page);
    expect(u.least).toBeGreaterThanOrEqual(0.999);
    expect(u.bent).toEqual([]);
    expect(await sticksOut(page)).toEqual([]);
    /* a box that scrolls has something in it, or is itself something, the keyboard can stop at */
    expect(await page.locator('main .scroll').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth + 1 && !e.matches('[tabindex]') && !e.querySelector('a[href]'))
      .map(e => e.querySelector('table')?.id ?? ''))).toEqual([]);
  });
}

/* What the eggs and the milk are measured against is one line, though it is two drawings. */
for (const width of [320, 700, 1280]) {
  test(`draws eggs and the jug beside them at one scale, their line at one height, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, QUANTITY);
    const uneven = await page.locator('#first-steps .pics, #tiles .pics, #cards .scenes, #counted').evaluateAll(rows => rows.flatMap(row => {
      const svgs = [...row.querySelectorAll('.scene svg')].slice(0, 2), out: string[] = [];
      const [eggs, jug] = svgs, name = svgs.map(s => s.closest('.scene')?.getAttribute('data-scene')).join(' and ');
      if (!eggs || !jug) return [];
      const box = (s: Element): DOMRect => s.getBoundingClientRect(), unit = (s: Element): number => box(s).height / 64;
      if (Math.abs(unit(eggs) - unit(jug)) > 0.02) out.push(`${name}: ${unit(eggs)} and ${unit(jug)} px to the unit`);
      /* the yardstick is the first thing each of the two is painted with, if they have one */
      const line = (s: Element): DOMRect | undefined => {
        const e = s.querySelector('path[stroke-dasharray][d^="M0 "], rect[x="0"][height="2"]');
        return e?.getBoundingClientRect();
      };
      const a = line(eggs), b = line(jug);
      if (!a !== !b) out.push(`${name}: one has a line and one has none`);
      if (a && b && box(eggs).right <= box(jug).left && Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) > 0.6) out.push(`${name}: their lines are ${a.top} and ${b.top} down`);
      return out;
    }));
    expect(uneven).toEqual([]);
  });
}

for (const width of [320, 390]) {
  test(`shows a focused phrase of the map whole, clear of the column that stays, with its ring, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, QUANTITY);
    const phrases = page.locator('#map .mx td a');
    expect(await phrases.count()).toBeGreaterThan(40);
    /* there and back, since a phrase is cut on the right going on and lies under the column coming back */
    const cut = await phrases.evaluateAll(els => [...els, ...[...els].reverse()].flatMap(el => {
      (el as HTMLElement).focus();
      const word = el.getBoundingClientRect(), box = el.closest('.scroll')?.getBoundingClientRect(), head = el.closest('tr')?.querySelector('th')?.getBoundingClientRect();
      const out = box && head ? Math.max(head.right + 2 - word.left, word.right + 2 - box.right) : Infinity;
      return document.activeElement === el && out <= 0.5 ? [] : [`${el.textContent}: ${out} px out`];
    }));
    expect(cut).toEqual([]);
    expect(await scrollsSideways(page)).toBe(false);
  });
}

test('keeps the meaning of a row of the map in sight while its phrases scroll, and lets the arrow keys scroll the forms', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, QUANTITY);
  const map = page.locator('#map .scroll');
  const heads = (): Promise<number[]> => map.evaluate(el => [...el.querySelectorAll('tbody th')].map(h => Math.round(h.getBoundingClientRect().left - el.getBoundingClientRect().left)));
  const before = await heads();
  await map.evaluate(el => { el.scrollLeft = 80; });
  expect(await map.evaluate(el => el.scrollLeft)).toBeGreaterThan(20);
  expect(await heads()).toEqual(before);
  /* and on a ground of its own, that of the panel, or the phrases would show through it */
  const grounds = await map.evaluate(el => [...el.querySelectorAll('tbody th')].map(h => getComputedStyle(h).backgroundColor));
  const panel = await page.locator('#map .panel').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(panel).toMatch(/^rgb\(/);
  expect(new Set(grounds)).toEqual(new Set([panel]));
  const forms = page.getByRole('region', { name: 'The twenty-eight words, with a noun and without one' });
  await forms.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => forms.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});

test('stacks the tables of three columns on a phone, and each is still a table to a screen reader', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, QUANTITY);
  const kinds = page.locator('#kinds');
  expect(await kinds.locator('tbody tr').first().evaluate(r => { const [h, a, b] = [...r.children].map(c => c.getBoundingClientRect()); return !!h && !!a && !!b && a.top >= h.bottom - 1 && Math.abs(a.top - b.top) < 1; })).toBe(true);
  await expect(kinds).toMatchAriaSnapshot(`
    - table:
      - rowgroup:
        - row:
          - cell
          - columnheader "Countable"
          - columnheader "Uncountable"
      - rowgroup:
        - row:
          - rowheader "One"
          - cell "an egg"
          - cell "–; with a unit, a glass of milk"
  `);
});

/* Verdana, and DejaVu Sans where there is none, are the widest a reader is likely to have */
const FONTS = ['', 'Verdana, "DejaVu Sans"'];

test('keeps the words in a drawing inside it, in the fonts this engine uses, on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, QUANTITY);
  for (const font of FONTS) {
    /* In the drawing's own units: sideways where its first letter starts and its last one ends, and not the box
       round them, which Firefox makes a pixel larger on each side; up and down the ink of the letters, since the
       box of a text is as high as its line. */
    const words = await page.locator('.scene svg text').evaluateAll((els, wide) => {
      document.body.style.fontFamily = wide;
      const pen = document.createElement('canvas').getContext('2d');
      if (!pen) throw new Error('no canvas to measure with');
      return els.filter((e): e is SVGTextElement => e instanceof SVGTextElement).map(e => {
        const cs = getComputedStyle(e), [left = NaN, top = NaN, across = NaN, high = NaN] = (e.closest('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number);
        pen.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const ink = pen.measureText(e.textContent), y = Number(e.getAttribute('y'));
        const starts = e.getStartPositionOfChar(0).x, ends = e.getEndPositionOfChar(e.getNumberOfChars() - 1).x;
        return { text: e.textContent, scene: e.closest('.scene')?.getAttribute('data-scene'),
          out: Math.max(left - starts, ends - left - across, top - y + ink.actualBoundingBoxAscent, y + ink.actualBoundingBoxDescent - top - high) };
      });
    }, font);
    expect(words.length).toBeGreaterThan(30);
    expect(words.filter(w => !(w.out <= 0.5)), font).toEqual([]);
  }
});

test('keeps the 0 beside a jug clear of its wall, in the fonts this engine uses', async ({ page }) => {
  await open(page, QUANTITY);
  const zero = await page.locator('#cards .scene[data-scene="a-little.milk"] svg').evaluate(svg => {
    const box = svg.getBoundingClientRect(), t = svg.querySelector('text')?.getBoundingClientRect();
    /* the wall's outer edge is at x 10 */
    return t ? 10 - (t.right - box.left) / (box.width / 48) : NaN;
  });
  expect(zero).toBeGreaterThan(0);
});

for (const width of [320, 390]) {
  test(`sets "some" level in the break of its bracket, clear of the trays and of the panel's edge, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, QUANTITY);
    for (const font of FONTS) {
      const at = await page.locator('.some b').evaluate((word: HTMLElement, wide) => {
        word.style.fontFamily = wide;
        const letters = document.createRange();
        letters.selectNodeContents(word);
        const w = letters.getBoundingClientRect(), line = word.parentElement?.getBoundingClientRect() ?? w, panel = word.closest('.first')?.getBoundingClientRect() ?? w;
        const trays = [...document.querySelectorAll('#first-steps .scene[data-scene$=".eggs"] rect.tn')].map(t => t.getBoundingClientRect().left);
        return { rows: letters.getClientRects().length, wide: w.width > w.height, left: w.left - panel.left, right: Math.min(...trays) - w.right,
          off: Math.abs((w.top + w.bottom - line.top - line.bottom) / 2), over: Math.min(line.left - w.left, w.right - line.left) };
      }, font);
      expect({ rows: at.rows, wide: at.wide }, 'one word on one line').toEqual({ rows: 1, wide: true });
      expect(at.left, 'from the panel\'s edge').toBeGreaterThan(1.5);
      expect(at.right, 'from the trays').toBeGreaterThan(1.5);
      expect(at.off, 'half way down the bracket').toBeLessThan(1);
      expect(at.over, 'the bracket\'s line runs into the word\'s place').toBeGreaterThan(10);
    }
  });
}

for (const width of [320, 390, 1280]) {
  test(`cuts away the empty top of a drawing and nothing drawn, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, QUANTITY);
    const room = await page.locator('#same-eggs .scene, #counted > li:first-child .scene').evaluateAll(scenes => scenes.map(s => {
      const drawn = [...s.querySelectorAll('svg :is(path, rect, circle, text)')].map(e => e.getBoundingClientRect()), box = s.getBoundingClientRect();
      return { scene: s.getAttribute('data-scene'), over: Math.min(...drawn.map(d => d.top)) - box.top, under: box.bottom - Math.max(...drawn.map(d => d.bottom)) };
    }));
    expect(room.map(r => r.scene)).toEqual(['a-few.eggs', 'few.eggs', 'x.counted.eggs']);
    for (const r of room) {
      expect(r.over, `${r.scene ?? ''}, over it`).toBeGreaterThanOrEqual(-0.5);
      expect(r.under, `${r.scene ?? ''}, under it`).toBeGreaterThanOrEqual(-0.5);
    }
    expect(room.find(r => r.scene === 'few.eggs')?.over, 'the line hoped for stands near the top').toBeLessThan(12);
  });
}

test('starts a phrase of the map that has no drawing under the head of its column', async ({ page }) => {
  await open(page, QUANTITY);
  const off = await page.locator('#map table').evaluate(table => {
    const heads = [...table.querySelectorAll('thead th')].map(h => h.getBoundingClientRect().left + parseFloat(getComputedStyle(h).paddingLeft));
    return [...table.querySelectorAll('tbody td a')].filter(a => !a.querySelector('.scene')).map(a => {
      /* its letters: the box round them has room for the ring */
      const text = document.createRange(), cell = a.closest('td');
      text.selectNodeContents(a.querySelector('b') ?? a);
      return { phrase: a.textContent.trim(), off: text.getBoundingClientRect().left - (heads[cell?.cellIndex ?? 0] ?? NaN) };
    });
  });
  expect(off.length).toBeGreaterThan(10);
  expect(off.filter(o => !(Math.abs(o.off) < 1))).toEqual([]);
});

test('stands each drawing of "more" over its own sentence, and gives the words of a jug the room beside it', async ({ page }) => {
  await open(page, QUANTITY);
  const lefts = (sel: string): Promise<number[]> => page.locator(sel).evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().left)));
  const pictures = await lefts('#tiles li.two .pics > *');
  expect(pictures).toHaveLength(2);
  expect(await lefts('#tiles li.two .words > :not(b)')).toEqual(pictures);
  for (const font of FONTS) {
    const tall = await page.locator('#cards .scenes.eggs-jug > li:has(> .scene.jug)').evaluateAll((jugs, wide) => {
      document.body.style.fontFamily = wide;
      return jugs.map(jug => {
        /* its lines of text: the boxes of the letters alone, those level with one another counted once */
        const lines: number[] = [], texts = document.createTreeWalker(jug, NodeFilter.SHOW_TEXT);
        let say = '';
        while (texts.nextNode()) {
          const text = texts.currentNode, letters = document.createRange();
          if (text.parentElement?.closest('svg')) continue;
          say += text.textContent ?? '';
          letters.selectNodeContents(text);
          for (const r of letters.getClientRects()) if (!lines.some(at => Math.abs(at - r.bottom) < r.height / 2)) lines.push(r.bottom);
        }
        return { say, lines: lines.length };
      });
    }, font);
    expect(tall.length).toBeGreaterThan(8);
    expect(tall.filter(t => t.lines < 2 || t.lines > 3), font).toEqual([]);
  }
});

test('draws what stands on a line as standing on it, and what falls short as short, on the screen', async ({ page }) => {
  await open(page, QUANTITY);
  /** In units of the drawing, from the line it is measured against to the nearest egg: under it, over it. */
  const gaps = (id: string): Promise<[number, number]> => page.locator(`#tiles .scene[data-scene="${id}"] svg`).first().evaluate(svg => {
    const unit = svg.getBoundingClientRect().width / 96, line = svg.querySelector('rect[x="0"][height="2"], path[stroke-dasharray][d^="M0 "]')?.getBoundingClientRect();
    if (!line) throw new Error('the drawing has no line');
    /* an engine may or may not count a line's thickness in its rectangle, so from its middle; and the
       rectangle of a turned egg is larger than the egg, so along the egg's own edge */
    const middle = (line.top + line.bottom) / 2, eggs = [...svg.querySelectorAll<SVGPathElement>('path.th')].map(e => {
      const m = e.getScreenCTM(), long = e.getTotalLength();
      if (!m) throw new Error('an egg is not on the screen');
      const y = Array.from({ length: 80 }, (_, i) => { const p = e.getPointAtLength(long * i / 80); return m.b * p.x + m.d * p.y + m.f; });
      return { top: Math.min(...y), bottom: Math.max(...y) };
    });
    const under = eggs.filter(e => e.top > middle), over = eggs.filter(e => e.bottom <= middle);
    if (under.length + over.length !== eggs.length) throw new Error('an egg lies on the line');
    return [Math.min(...under.map(e => e.top - middle)) / unit, Math.min(...over.map(e => middle - e.bottom)) / unit];
  });
  const [, standing] = await gaps('a-few.eggs');
  expect(Math.abs(standing - 1), 'a few stands on its zero, whose line is 2 thick').toBeLessThan(0.3);
  const [short, none] = await gaps('few.eggs');
  expect([short > 13, none], 'few is an egg\'s height under what was hoped for, and nothing is over it').toEqual([true, Infinity]);
  const [below, above] = await gaps('enough.eggs');
  expect([below > 2.5, above > 2.5], 'the line of a need runs clear between the eggs').toEqual([true, true]);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`colours the amount, the outline and the line from the ${scheme} theme, by the system's choice and by the reader's`, async ({ page }) => {
    const other = scheme === 'light' ? 'dark' : 'light';
    const look = (): Promise<string[]> => page.evaluate(() => {
      const css = (sel: string, p: 'fill' | 'stroke'): string => { const e = document.querySelector(`#tiles ${sel}`); return e ? getComputedStyle(e)[p] : ''; };
      return [css('[data-scene="enough.eggs"] path.th', 'fill'), css('[data-scene="neither.eggs"] path.fr-l', 'stroke'), css('[data-scene="enough.eggs"] rect.ik', 'fill'), css('[data-scene="every.eggs"] circle.ik', 'fill')];
    });
    const expected = { light: ['rgb(124, 58, 237)', 'rgb(102, 102, 102)', 'rgb(25, 25, 25)'], dark: ['rgb(150, 112, 245)', 'rgb(156, 156, 156)', 'rgb(239, 239, 239)'] };
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, QUANTITY);
    expect(await look()).toEqual([...expected[scheme], await token(page, 'ink')]);
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, other);
    expect(await look()).toEqual([...expected[other], await token(page, 'ink')]);
  });
}

test('prints in the light theme\'s colours from the dark one, without the shell', async ({ page }) => {
  await open(page, QUANTITY);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  expect(await token(page, 'thing')).toBe('rgb(150, 112, 245)');
  await page.emulateMedia({ media: 'print' });
  expect(await Promise.all(['thing', 'ink', 'ink-2', 'surface', 'grid'].map(n => token(page, n))))
    .toEqual(['rgb(124, 58, 237)', 'rgb(25, 25, 25)', 'rgb(102, 102, 102)', 'rgb(255, 255, 255)', 'rgb(231, 231, 231)']);
  await expect(shell(page).locator('.bar')).toBeHidden();
});

test('prints the whole map and the whole table of forms, and the cards two to a row, on a sheet of A4', async ({ page }) => {
  /* A4 at 96 px to the inch is 794 px wide; 1 cm of margin at each side leaves 718 */
  await page.setViewportSize({ width: 718, height: 1000 });
  await open(page, QUANTITY);
  await page.emulateMedia({ media: 'print' });
  for (const part of ['#map', '#form']) expect(await page.locator(`${part} .scroll`).evaluate(el => el.scrollWidth - el.clientWidth), part).toBeLessThanOrEqual(0);
  expect(await page.locator('main td').evaluateAll(els => els.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)), 'cells whose drawing or words are cut').toEqual([]);
  const tops = await page.locator('#cards .card').evaluateAll(els => els.slice(0, 2).map(e => e.getBoundingClientRect().top));
  expect(tops[0]).toBe(tops[1]);
  expect((await units(page)).least).toBeGreaterThanOrEqual(0.999);
});

test('without scripts says why the drawings are missing', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL ?? ''}${QUANTITY}`);
  /* the paragraph itself: the text search of the tool passes over what stands in a noscript */
  const why = page.locator('main noscript p');
  await expect(why).toBeVisible();
  expect(await why.innerText()).toContain('This page draws its pictures and fills its cards with JavaScript.');
  await context.close();
});

test('moves smoothly to a card, unless the reader asks for less motion', async ({ page }) => {
  await open(page, QUANTITY);
  const scroll = (): Promise<string> => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(await scroll()).toBe('smooth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await scroll()).toBe('auto');
});
