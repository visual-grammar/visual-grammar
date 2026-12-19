/* The release and its refresh notice (decision #25; design.md § The release
   and the refresh notice), on two builds the test makes and serves itself
   (releases.ts). In Chromium and Firefox the site's worker runs, and Refresh
   updates it; Playwright's WebKit runs no worker, so there Refresh's own
   fetch past the browser's cache is what brings the new release in. */
import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { TOPIC, gear, leftButton, open, settings, shell } from './fixtures.ts';
import { A, B, expect, test, workerReady } from './releases.ts';

const notice = (page: Page): Locator => shell(page).locator('.notice');
const status = (page: Page): Locator => settings(page).locator('.status');
const line = (page: Page): Locator => settings(page).locator('.rel');
const short = (r: typeof A): string => (r.commit ?? '').slice(0, 7);
const hasWorker = (browserName: string): boolean => browserName !== 'webkit';
/* the notice rises into place; where it sits is measured once it has */
const risen = async (page: Page): Promise<void> => {
  await notice(page).evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
};

async function violations(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return result.violations.flatMap(v => v.nodes.map(n => `${v.id}: ${n.target.join(' ')}`));
}

test.beforeEach(({ releases }) => {
  releases.serve('a');
  releases.asked.length = 0;
});

test('an open page learns of a new release within the hour, and Refresh brings it in', async ({ page, releases, browserName }) => {
  await page.clock.install();
  await open(page, 'index.html');
  await gear(page).click();
  await expect(line(page)).toHaveText(`0.4.0 · commit ${short(A)}`);
  await expect(status(page)).toHaveText('Up to date.');
  await page.keyboard.press('Escape');
  if (hasWorker(browserName)) await workerReady(page);

  releases.serve('b');
  await page.clock.fastForward('01:00:00');
  await expect(notice(page)).toBeVisible();
  await expect(notice(page).locator('p')).toHaveText('A new version is ready');

  const loaded = page.waitForEvent('load');
  await notice(page).getByRole('button', { name: 'Refresh' }).click();
  await loaded;
  await expect(shell(page).locator('.bar')).toBeVisible();
  await gear(page).click();
  await expect(line(page)).toHaveText(`0.4.0 · commit ${short(B)}`);
  await expect(status(page)).toHaveText('Up to date.');
  await expect(notice(page)).toBeHidden();

  /* the check went to the site alone, with no cookie, no referrer and nothing in its address */
  const checks = releases.asked.filter(a => a.path === '/release.json');
  expect(checks.length).toBeGreaterThanOrEqual(3);
  for (const c of checks) expect([c.headers.cookie, c.headers.referer]).toEqual([undefined, undefined]);
  /* and the worker kept no copy of it */
  if (hasWorker(browserName)) {
    const kept = await page.evaluate(async () => {
      const urls: string[] = [];
      for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) urls.push(new URL(r.url).pathname);
      return urls;
    });
    expect(kept).toContain('/assets/shell.js');
    expect(kept).not.toContain('/release.json');
  }
});

test('a page opened after a deploy runs the new shell, though the browser\'s cache still holds the old one (SEC-032)', async ({ page, context, releases, browserName }) => {
  test.skip(!hasWorker(browserName), 'Playwright\'s WebKit runs no worker; without one the browser\'s cache may answer for ten minutes, as #25 accepts');
  await open(page, 'index.html');
  await workerReady(page);
  /* the shell is now in the browser's cache, fresh for ten minutes */
  await open(page, 'english/index.html');
  releases.serve('b');
  const deployed = releases.asked.length;
  /* in a tab of its own: Chromium reuses a fresh script from its memory cache
     within one tab, past the worker; the page then offers Refresh (#25 step 5) */
  const later = await context.newPage();
  await open(later, 'arabic/index.html');
  await gear(later).click();
  await expect(line(later)).toHaveText(`0.4.0 · commit ${short(B)}`);
  await expect(status(later)).toHaveText('Up to date.');
  /* asked of the host again, which answered with the new file */
  expect(releases.asked.slice(deployed).some(a => a.path === '/assets/shell.js' && a.status === 200)).toBe(true);
  await later.close();
});

test('a host still behind: the page loads once, still old, and the notice comes back', async ({ page, releases }) => {
  releases.serve('a', 'b');
  await open(page, 'index.html');
  await expect(notice(page)).toBeVisible();
  let loads = 0;
  page.on('load', () => { loads++; });
  const loaded = page.waitForEvent('load');
  await notice(page).getByRole('button', { name: 'Refresh' }).click();
  await loaded;
  await expect(notice(page)).toBeVisible();
  await gear(page).click();
  await expect(line(page)).toHaveText(`0.4.0 · commit ${short(A)}`);
  await expect(status(page)).toHaveText('A new version is ready.');
  /* nothing reloads but a press */
  await page.waitForTimeout(1500);
  expect(loads).toBe(1);
});

test('closed, it stays away for that release, in another tab and on the next page; settings still offers Refresh', async ({ page, context, releases }) => {
  releases.serve('a', 'b');
  await open(page, TOPIC);
  const other = await context.newPage();
  await open(other, 'english/index.html');
  await expect(notice(page)).toBeVisible();
  await expect(notice(other)).toBeVisible();

  await notice(page).getByRole('button', { name: 'Close the notice' }).click();
  await expect(notice(page)).toBeHidden();
  await expect(notice(other)).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['vg-release-closed']);
  expect(await page.evaluate(() => localStorage.getItem('vg-release-closed'))).toBe(B.commit);
  expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
  expect(await context.cookies()).toEqual([]);

  await page.reload();
  await expect(shell(page).locator('.bar')).toBeVisible();
  await gear(page).click();
  await expect(status(page)).toHaveText('A new version is ready.');
  await expect(settings(page).getByRole('button', { name: 'Refresh' })).toBeVisible();
  await expect(notice(page)).toBeHidden();
  await other.close();
});

test('the keyboard: after the panes, Refresh then Close; Escape inside closes it and hands focus to settings', async ({ page, releases }) => {
  releases.serve('a', 'b');
  await open(page, TOPIC);
  const go = notice(page).getByRole('button', { name: 'Refresh' });
  await expect(go).toBeVisible();
  await go.focus();
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => document.getElementById('vg-shell')?.shadowRoot?.activeElement?.closest('.right') !== null)).toBe(true);
  await page.keyboard.press('Tab');
  await expect(go).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(notice(page).getByRole('button', { name: 'Close the notice' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(notice(page)).toBeHidden();
  await expect(gear(page)).toBeFocused();
});

test('sits on the page column between the docked panes, clear of the bottom edge, with room under the page', async ({ page, releases }) => {
  releases.serve('a', 'b');
  await open(page, TOPIC);
  await expect(notice(page)).toBeVisible();
  await risen(page);
  const size = page.viewportSize()!;
  const box = (await notice(page).boundingBox())!;
  /* both panes open at 1700 px: 264 px on the left, 240 px on the right */
  expect(Math.abs(box.x + box.width / 2 - (264 + (size.width - 240)) / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(size.height - (box.y + box.height) - 16)).toBeLessThanOrEqual(1);
  const room = await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom));
  expect(Math.abs(room - (box.height + 32))).toBeLessThanOrEqual(1.5);
  /* closed, the room goes too */
  await notice(page).getByRole('button', { name: 'Close the notice' }).click();
  expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe('0px');
});

test('on a phone: inside the window, and out of reach under an open drawer', async ({ page, releases }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  releases.serve('a', 'b');
  await open(page, TOPIC);
  await expect(notice(page)).toBeVisible();
  const box = (await notice(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(10 - 0.5);
  expect(box.x + box.width).toBeLessThanOrEqual(390 - 10 + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await leftButton(page).click();
  await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', 'left');
  expect(await notice(page).evaluate(el => (el as HTMLElement).inert)).toBe(true);
  await page.keyboard.press('Escape');
  expect(await notice(page).evaluate(el => (el as HTMLElement).inert)).toBe(false);
});

test('is not printed, and leaves the page no room on paper', async ({ page, releases }) => {
  releases.serve('a', 'b');
  await open(page, TOPIC);
  await expect(notice(page)).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#vg-shell')).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe('0px');
});

test.describe('the accessibility rules', () => {
  test.describe.configure({ timeout: 60_000 });

  for (const scheme of ['light', 'dark'] as const) {
    test(`hold with the notice shown, in the ${scheme} theme`, async ({ page, releases }) => {
      await page.emulateMedia({ colorScheme: scheme });
      releases.serve('a', 'b');
      await open(page, TOPIC);
      await expect(notice(page)).toBeVisible();
      expect(await violations(page)).toEqual([]);
    });
  }

  test('hold with settings open on a new version', async ({ page, releases }) => {
    releases.serve('a', 'b');
    await open(page, 'index.html');
    await gear(page).click();
    await expect(status(page)).toHaveText('A new version is ready.');
    expect(await violations(page)).toEqual([]);
  });
});
