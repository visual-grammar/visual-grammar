/* Pictures of the site, compared with the ones kept beside this file. Chromium
   only, and one set per operating system, because text is drawn differently
   on each. After a change that is meant to be seen: npm run test:visual:update,
   then look at every picture that changed. */
import { TOPIC, choose, expect, gear, leftButton, open, settings, test } from './fixtures.ts';

test.use({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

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

test('both panes compact, on a tone', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page, TOPIC);
  await choose(page, 'Colour tone', 'Slate teal');
  await choose(page, 'Topics pane', 'Compact');
  await choose(page, 'On this page', 'Compact');
  await page.keyboard.press('Escape');
  await expect(page).toHaveScreenshot('tenses-compact-slate-teal.png');
});

test('settings', async ({ page }) => {
  await open(page, TOPIC);
  await gear(page).click();
  await expect(settings(page)).toHaveScreenshot('settings.png');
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
