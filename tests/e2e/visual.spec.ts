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
