/* Pictures of the site, compared with the ones kept beside this file. Chromium
   only, and one set per operating system, because text is drawn differently
   on each. After a change that is meant to be seen: npm run test:visual:update,
   then look at every picture that changed.

   Settings and the refresh notice are taken on a build the test makes itself,
   with a set number and commit (releases.ts), its status settled first, so a
   new version or commit changes no picture. No other picture shows them. */
import type { Page } from '@playwright/test';
import { TOPIC, choose, expect, gear, leftButton, open, settings, shell, test } from './fixtures.ts';
import { test as onTwoBuilds } from './releases.ts';

test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
onTwoBuilds.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

const noticeShown = async (page: Page): Promise<void> => {
  await expect(shell(page).locator('.notice')).toBeVisible();
};

for (const scheme of ['dark', 'light'] as const) {
  test(`home, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, 'index.html');
    await expect(page).toHaveScreenshot(`home-${scheme}.png`, { fullPage: true });
  });

  test(`a language page, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, 'arabic/index.html');
    await expect(page).toHaveScreenshot(`language-${scheme}.png`, { fullPage: true });
  });

  test(`the tenses page, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, TOPIC);
    await expect(page).toHaveScreenshot(`tenses-${scheme}.png`);
  });
}

test('a tense card', async ({ page }) => {
  await open(page, TOPIC);
  /* The card is taller than the window; scrolled for the picture, it passed under
     the shell's fixed bar, which was drawn across it. The shell has pictures of
     its own. */
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#present-perfect')).toHaveScreenshot('card-present-perfect.png');
});

/* The marks of 1.2 (design.md § Drawing vocabularies → Tenses): the thin bar where it is
   faintest, in light; the overview where it is narrowest, with its head on two lines; the
   grid with a strip in each cell. The shell is hidden, as for the card above. */
test('the present simple\'s card, light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, TOPIC);
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#present-simple')).toHaveScreenshot('card-present-simple-light.png');
});

test('the overview at 320 px, light', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, TOPIC);
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#ov')).toHaveScreenshot('overview-320-light.png');
});

test('the grid, light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, TOPIC);
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#grid .panel')).toHaveScreenshot('grid-light.png');
});

/* The filters' focus ring (1.3, design.md § Tenses → The filters): on the pressed "All 12", the first
   filter the keyboard reaches, where the browser's own ring had been the colour of the fill. The
   shell is hidden, as for the card above; the picture is the row of filters with room for the ring. */
for (const scheme of ['light', 'dark'] as const) {
  test(`the filters, "All 12" focused from the keyboard, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, TOPIC);
    await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
    const all = page.locator('.filters button[data-f="all"]');
    await all.evaluate((el: HTMLElement) => { el.scrollIntoView({ block: 'center', behavior: 'instant' }); el.focus({ preventScroll: true }); });
    expect(await all.evaluate(el => el.matches(':focus-visible')), 'shown as focused').toBe(true);
    const clip = await page.locator('.filters').evaluate(el => {
      const boxes = [...el.children].map(c => c.getBoundingClientRect());
      const left = Math.min(...boxes.map(b => b.left)), top = Math.min(...boxes.map(b => b.top));
      const right = Math.max(...boxes.map(b => b.right)), bottom = Math.max(...boxes.map(b => b.bottom));
      /* the ring lies 2 px out and is 2 px wide: 8 px all round holds it with room */
      return { x: Math.floor(left - 8), y: Math.floor(top - 8), width: Math.ceil(right - left + 16), height: Math.ceil(bottom - top + 16) };
    });
    await expect(page).toHaveScreenshot(`filters-focus-${scheme}.png`, { clip });
  });
}

/* The prepositions page (design.md § Prepositions → Pictures): its top; the seven groups, which hold
   every scene drawn at the glance; the one card with a place, a cover, a movement and a time; and the
   narrowest scenes, with labels. The shell is hidden, as for the tenses page's cards. */
const PREPOSITIONS = 'english/prepositions.html';
test('the prepositions page, light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, PREPOSITIONS);
  await expect(page).toHaveScreenshot('prepositions-light.png');
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the forty at a glance, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, PREPOSITIONS);
    await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
    await expect(page.locator('#tiles')).toHaveScreenshot(`forty-${scheme}.png`);
  });
}

test('the card of over, dark', async ({ page }) => {
  await open(page, PREPOSITIONS);
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#over')).toHaveScreenshot('card-over-dark.png');
});

test('the card of in at 320 px, light', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, PREPOSITIONS);
  await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
  await expect(page.locator('#in')).toHaveScreenshot('card-in-320-light.png');
});

/* The quantity and conjunctions pages (their files in .ai/drawings/ → Pictures): the top of each, its words
   at a glance, which hold every word's scene, and the parts whose marks stand closest. */
for (const [name, path] of [['quantity', 'english/quantity.html'], ['conjunctions', 'english/conjunctions.html']] as const) {
  test(`the ${name} page, light`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, path);
    await expect(page).toHaveScreenshot(`${name}-light.png`);
  });
}
for (const [what, path, part, scheme, width, picture] of [
  ['the twenty-eight at a glance', 'english/quantity.html', '#tiles', 'light', 0, 'twenty-eight-light.png'],
  ['the twenty-eight at a glance', 'english/quantity.html', '#tiles', 'dark', 0, 'twenty-eight-dark.png'],
  ['the lines beside a number', 'english/quantity.html', '#number-lines', 'light', 0, 'quantity-numbers-light.png'],
  ['the card of each', 'english/quantity.html', '#each', 'dark', 0, 'card-each-dark.png'],
  ['the card of any', 'english/quantity.html', '#any', 'light', 320, 'card-any-320-light.png'],
  ['the thirty at a glance', 'english/conjunctions.html', '#tiles', 'light', 0, 'thirty-light.png'],
  ['the thirty at a glance', 'english/conjunctions.html', '#tiles', 'dark', 0, 'thirty-dark.png'],
  ['the card of while', 'english/conjunctions.html', '#while', 'dark', 0, 'card-while-dark.png'],
  ['the card of in case', 'english/conjunctions.html', '#in-case', 'light', 320, 'card-in-case-320-light.png'],
] as const) {
  test(`${what}, ${scheme}${width ? `, at ${width} px` : ''}`, async ({ page }) => {
    if (width) await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, path);
    await page.locator('#vg-shell').evaluate(el => { el.style.visibility = 'hidden'; });
    await expect(page.locator(part)).toHaveScreenshot(picture);
  });
}

test('both panes compact, on a tone', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, TOPIC);
  await choose(page, 'Colour tone', 'Slate teal');
  await choose(page, 'Topics pane', 'Compact');
  await choose(page, 'On this page', 'Compact');
  await page.keyboard.press('Escape');
  await expect(page).toHaveScreenshot('tenses-compact-slate-teal.png');
});

onTwoBuilds('settings', async ({ page, releases }) => {
  releases.serve('a');
  await open(page, TOPIC);
  await gear(page).click();
  await expect(settings(page).locator('.status')).toHaveText('Up to date.');
  await expect(settings(page)).toHaveScreenshot('settings.png');
});

onTwoBuilds('settings, a new version ready', async ({ page, releases }) => {
  releases.serve('a', 'b');
  await open(page, TOPIC);
  await gear(page).click();
  await expect(settings(page).locator('.status')).toHaveText('A new version is ready.');
  await expect(settings(page)).toHaveScreenshot('settings-ready.png');
});

for (const scheme of ['light', 'dark'] as const) {
  onTwoBuilds(`the refresh notice on the tenses page, ${scheme}`, async ({ page, releases }) => {
    await page.emulateMedia({ colorScheme: scheme });
    releases.serve('a', 'b');
    await open(page, TOPIC);
    await noticeShown(page);
    await expect(page).toHaveScreenshot(`notice-${scheme}.png`);
  });
}

onTwoBuilds('the refresh notice on a phone, and under its drawer', async ({ page, releases }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  releases.serve('a', 'b');
  await open(page, TOPIC);
  await noticeShown(page);
  await expect(page).toHaveScreenshot('notice-phone.png');
  await leftButton(page).click();
  await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', 'left');
  await expect(page).toHaveScreenshot('notice-phone-drawer.png');
});

for (const tone of ['aurora', 'slate-teal', 'nordic-night', 'ember', 'forest', 'graphite']) {
  test(`the chrome on ${tone}`, async ({ page }) => {
    await page.addInitScript(t => { localStorage.setItem('vg-tone', t); }, tone);
    await open(page, 'english/index.html');
    await expect(page).toHaveScreenshot(`tone-${tone}.png`, { clip: { x: 0, y: 0, width: 700, height: 420 } });
  });
}

test('a phone, with the topics drawer open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, TOPIC);
  await leftButton(page).click();
  await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', 'left');
  await expect(page).toHaveScreenshot('phone-drawer.png');
});
