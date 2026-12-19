/* Below 1280 px both panes are drawers. Runs at 820 px in the desktop
   browsers and at the real size of two phones. */
import { TOPIC, bodyMargins, expect, leftButton, open, rightButton, scrollsSideways, shell, test } from './fixtures.ts';

test.beforeEach(async ({ page }) => {
  const size = page.viewportSize();
  if (size && size.width >= 1280) await page.setViewportSize({ width: 820, height: 900 });
});

const onScreen = async (page: import('@playwright/test').Page, sel: string): Promise<boolean> => {
  const box = await shell(page).locator(sel).boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  return !!box && box.x + box.width > 1 && box.x < width - 1;
};

test('the page has the whole width and only the bar above it', async ({ page }) => {
  await open(page, TOPIC);
  expect(await bodyMargins(page)).toEqual(['48px', '0px', '0px']);
  expect(await onScreen(page, '.left')).toBe(false);
  expect(await onScreen(page, '.right')).toBe(false);
  expect(await scrollsSideways(page)).toBe(false);
  await expect(leftButton(page)).toHaveAttribute('aria-label', 'Topics');
});

test('the topics open as a drawer over a dimmed page and close on Escape', async ({ page }) => {
  await open(page, TOPIC);
  await leftButton(page).click();
  await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', 'left');
  await expect.poll(() => onScreen(page, '.left')).toBe(true);
  await expect(shell(page).locator('.left .label').first()).toBeVisible();
  await expect(shell(page).locator('.backdrop')).toBeVisible();
  await expect(shell(page).locator('.langs a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#vg-shell')).not.toHaveAttribute('drawer', /.*/);
  await expect.poll(() => onScreen(page, '.left')).toBe(false);
  await expect(leftButton(page)).toBeFocused();
});

/* The strip of the bar between its buttons and its bottom border (y 42 to 47): an open
   drawer's shadow once fell on it (0.23). Each side on a fresh page, since Escape gives
   the bar's button back its focus ring, which reaches into the strip. */
for (const side of ['left', 'right'] as const) {
  test(`the ${side} drawer casts its shadow on the page only, never on the bar`, async ({ page }) => {
    await open(page, TOPIC);
    const width = page.viewportSize()?.width ?? 0;
    const strip = (): Promise<Buffer> => page.screenshot({ clip: { x: 0, y: 42, width, height: 5 }, animations: 'disabled' });
    const before = await strip();
    await shell(page).locator(`.bar [aria-controls="${side}"]`).click();
    await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', side);
    await expect.poll(() => onScreen(page, '.' + side)).toBe(true);
    expect((await strip()).equals(before), 'the bar, unchanged by the drawer').toBe(true);
  });
}

test('a closed drawer cannot be reached with the keyboard', async ({ page }) => {
  await open(page, TOPIC);
  expect(await shell(page).locator('.left').evaluate(el => (el as HTMLElement).inert)).toBe(true);
  expect(await shell(page).locator('.right').evaluate(el => (el as HTMLElement).inert)).toBe(true);
});

test('the sub-topics open as a drawer, and choosing one closes it and goes there', async ({ page }) => {
  await open(page, TOPIC);
  await rightButton(page).click();
  await expect.poll(() => onScreen(page, '.right')).toBe(true);
  await shell(page).locator('.toc a', { hasText: /^Exceptions and traps$/ }).click();
  await expect(page.locator('#vg-shell')).not.toHaveAttribute('drawer', /.*/);
  await expect(page).toHaveURL(/#exceptions$/);
  await expect(page.locator('#exceptions h2')).toBeInViewport();
});

test('pressing the dimmed page closes the drawer', async ({ page }) => {
  await open(page, TOPIC);
  await leftButton(page).click();
  await expect(shell(page).locator('.backdrop')).toBeVisible();
  const size = page.viewportSize()!;
  await page.mouse.click(size.width - 10, size.height - 10);
  await expect(page.locator('#vg-shell')).not.toHaveAttribute('drawer', /.*/);
});

test('a topic in the drawer leads to its page', async ({ page }) => {
  await open(page, 'english/index.html');
  await leftButton(page).click();
  await shell(page).locator('.left nav a.item', { hasText: 'Tenses' }).click();
  await expect(page).toHaveURL(/english\/tenses\.html$/);
});

test('settings fit on the screen', async ({ page }) => {
  await open(page, TOPIC);
  await shell(page).locator('.bar [aria-controls="settings"]').click();
  const box = await shell(page).locator('#settings').boundingBox();
  const size = page.viewportSize()!;
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(size.width);
  expect(await scrollsSideways(page)).toBe(false);
});

/* Spaces every letter by .15 em, in the page and in the shell. DejaVu Sans, the system
   font of GitHub's Linux, is about .065 em a letter wider than Segoe UI on Windows, and
   there the tenses page once scrolled sideways at 320 px while it fit on Windows. So on
   Windows this goes well past DejaVu Sans, and on Linux it widens DejaVu Sans as far
   again; the pages were seen to hold up to about .3 em past Segoe UI. */
const widenText = (page: import('@playwright/test').Page): Promise<void> =>
  page.evaluate(() => {
    const css = '*{letter-spacing:.15em !important}';
    for (const root of [document.head, document.querySelector('#vg-shell')?.shadowRoot]) {
      const style = document.createElement('style');
      style.textContent = css;
      root?.append(style);
    }
  });

test('no page scrolls sideways at 320 px with every letter wider, as in a wider font', async ({ page }, info) => {
  test.skip(info.project.name === 'phone' || info.project.name === 'iphone', 'a phone has one width');
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of ['index.html', 'english/index.html', 'arabic/index.html', TOPIC]) {
    await open(page, path);
    await widenText(page);
    expect(await scrollsSideways(page), path).toBe(false);
  }
});

for (const width of [320, 390, 600, 768, 1024, 1279]) {
  test(`no page scrolls sideways at ${width} px`, async ({ page }, info) => {
    test.skip(info.project.name === 'phone' || info.project.name === 'iphone', 'a phone has one width');
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['index.html', 'english/index.html', 'arabic/index.html', TOPIC]) {
      await open(page, path);
      expect(await scrollsSideways(page), `${path} at ${width}`).toBe(false);
    }
  });
}
