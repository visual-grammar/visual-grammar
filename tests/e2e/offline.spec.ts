/* The offline copy, in Chromium and Firefox, the engines where Playwright
   runs the site's worker. Only in Chromium can it switch the worker's network
   off, or hold a request the worker makes: the tests that need that are tagged,
   and Firefox leaves them out (playwright.config.ts). */
import { NETWORK_WAIT_MS } from '../../src/sw-core.ts';
import { PAGES, TOPIC, expect, open, shell, test } from './fixtures.ts';

const ready = (page: import('@playwright/test').Page): Promise<void> => page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    await new Promise<void>(r => navigator.serviceWorker.addEventListener('controllerchange', () => { r(); }, { once: true }));
  }
});

test('one visit keeps the whole site, in one cache named for the build', async ({ page, request }) => {
  await open(page, 'index.html');
  await ready(page);
  const kept = await page.evaluate(async () => {
    const names = await caches.keys();
    const paths = (await (await caches.open(names[0] ?? '')).keys()).map(r => new URL(r.url).pathname);
    return { names, paths };
  });
  expect(kept.names).toHaveLength(1);
  expect(kept.names[0]).toMatch(/^vg-[0-9a-f]{12}$/);
  for (const p of [...PAGES, 'assets/shell.js', 'assets/site.css', 'assets/topic.css', 'english/tenses.js', 'manifest.webmanifest', 'assets/icons/icon-192.png']) {
    expect(kept.paths, p).toContain('/' + p);
  }
  expect(kept.paths).not.toContain('/sw.js');
  const sw = await (await request.get('sw.js')).text();
  expect(sw).toContain(kept.names[0]!);
});

test('every page opens with no connection, drawn and working', { tag: '@network-off' }, async ({ page, context }) => {
  await open(page, 'index.html');
  await ready(page);
  await context.setOffline(true);
  for (const path of PAGES) {
    await open(page, path);
    await expect(page.locator('main h1')).toBeVisible();
  }
  await open(page, 'english/prepositions.html');
  await expect(page.locator('#cards article.card')).toHaveCount(40);
  await open(page, TOPIC);
  await expect(page.locator('#tense-root article.card')).toHaveCount(12);
  await shell(page).locator('.bar [aria-controls="settings"]').click();
  await expect(shell(page).locator('#settings')).toBeVisible();
  await context.setOffline(false);
});

test('a page it never kept falls back to the home page when offline', { tag: '@network-off' }, async ({ page, context, watch }) => {
  await open(page, 'index.html');
  await ready(page);
  await context.setOffline(true);
  await page.goto('english/nothing-here.html');
  await expect(page.locator('h1')).toHaveText('Grammar you can see');
  await context.setOffline(false);
  watch.errors.length = 0;
  watch.failed.length = 0;
});

test('online, a reader always gets the newest page, not the kept one', async ({ page }) => {
  await open(page, 'index.html');
  await ready(page);
  await page.evaluate(async () => {
    const c = await caches.open((await caches.keys())[0] ?? '');
    await c.put('english/index.html', new Response('<!DOCTYPE html><title>stale</title><h1>stale copy</h1>', { headers: { 'content-type': 'text/html' } }));
  });
  await open(page, 'english/index.html');
  await expect(page.locator('h1')).toHaveText('English');
});

/* A network that takes the worker's request and never answers, as a failing connection
   does (0.55). Only Chromium lets Playwright hold a request the worker itself makes, so
   this goes with the tests that switch the worker's network off. */
test('a page whose network never answers opens from the kept copy once the worker has waited', { tag: '@network-off' }, async ({ page, context }) => {
  await open(page, 'index.html');
  await ready(page);
  const held: string[] = [];
  await context.route('**/english/index.html', async route => {
    if (!route.request().serviceWorker()) { await route.fallback(); return; }
    held.push(route.request().url());
  });
  const start = Date.now();
  await page.goto('english/index.html', { timeout: 3 * NETWORK_WAIT_MS });
  await expect(page.locator('main h1')).toHaveText('English');
  await expect(shell(page).locator('.bar')).toBeVisible();
  expect(Date.now() - start).toBeGreaterThanOrEqual(NETWORK_WAIT_MS);
  expect(held).toHaveLength(1);
  expect(held[0]).toMatch(/\/english\/index\.html$/);
});
