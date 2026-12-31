/* The content security policy, as each engine enforces it (security.md SEC-002,
   decision #24). The built-site tests hold its words; these hold that a browser
   obeys them: a script written into a page does not run, and a script, an
   image and a request for another host are refused; and a page can start no
   worker but the site's own, since a worker obeys no page's policy (SEC-019).
   What it does not reach (a navigation) is in security.md SEC-021. What the policy allows is held by every other
   browser test, which fails on anything it blocks (fixtures.ts).

   These tests break the policy on purpose, so they do not use the shared
   fixture, which would fail them for it. */
import { test } from '@playwright/test';
import { PAGES, TOPIC, expect, open } from './fixtures.ts';

/* a name that never resolves (RFC 6761), should a blocked request get out after all */
const AWAY = 'https://example.invalid';

interface Probe { blocked: string[]; inlineRan: boolean }

for (const path of PAGES) {
  test(`${path}: the browser blocks inline script and every other host`, async ({ page }) => {
    /* Chromium reports a request the policy stops, then its failure; the others
       report nothing. Either way, none may get an answer or fail for another reason. */
    const asked: string[] = [];
    const ended: string[] = [];
    page.on('request', r => { if (r.url().startsWith(AWAY)) asked.push(r.url()); });
    page.on('requestfailed', r => { if (r.url().startsWith(AWAY)) ended.push(`${r.url()} ${r.failure()?.errorText ?? ''}`); });
    page.on('requestfinished', r => { if (r.url().startsWith(AWAY)) ended.push(`${r.url()} answered`); });
    await open(page, path);

    await page.evaluate(async away => {
      const w = window as Window & { vgProbe?: Probe };
      const probe: Probe = { blocked: [], inlineRan: false };
      w.vgProbe = probe;
      document.addEventListener('securitypolicyviolation', e => {
        probe.blocked.push(e.effectiveDirective.replace(/-(elem|attr)$/, ''));
      });
      const inline = document.createElement('script');
      inline.textContent = 'window.vgProbe.inlineRan = true';
      document.head.append(inline);
      const script = document.createElement('script');
      script.src = `${away}/x.js`;
      document.head.append(script);
      new Image().src = `${away}/x.png`;
      await fetch(`${away}/x.json`).catch(() => undefined);
    }, AWAY);

    const probe = (): Promise<Probe> => page.evaluate(() => {
      const p = (window as Window & { vgProbe?: Probe }).vgProbe;
      if (!p) throw new Error('the probe is gone: the page was replaced');
      return p;
    });
    await expect.poll(async () => (await probe()).blocked.sort()).toEqual(['connect-src', 'img-src', 'script-src', 'script-src']);
    expect((await probe()).inlineRan).toBe(false);
    await expect.poll(() => ended.length).toBe(asked.length);
    expect(ended.filter(e => !e.endsWith(' csp')), 'requests that were not stopped by the policy').toEqual([]);
  });
}

test('a page can start no worker but the site\'s own', async ({ page }) => {
  await open(page, TOPIC);
  const seen = await page.evaluate(async () => {
    const own = await navigator.serviceWorker.ready.then(r => new URL(r.active?.scriptURL ?? '', location.href).pathname);
    const refused: string[] = [];
    document.addEventListener('securitypolicyviolation', e => { refused.push(`${e.effectiveDirective} ${new URL(e.blockedURI).pathname}`); });
    /* a script of the site is what a page has at hand: it runs in a worker as well as in a page */
    const tried = (name: string, start: () => unknown): string => { try { start(); return `${name} started`; } catch (e) { return `${name} ${(e as Error).name}`; } };
    const starts = [tried('Worker', () => new Worker('tenses.js')), tried('SharedWorker', () => new SharedWorker('tenses.js'))];
    const other = await navigator.serviceWorker.register('tenses.js').then(() => 'registered', (e: unknown) => (e as Error).name);
    await new Promise(r => setTimeout(r, 300));
    const all = await navigator.serviceWorker.getRegistrations();
    return { own, refused: refused.sort(), starts, other, registrations: all.length };
  });
  expect(seen.own).toBe('/sw.js');
  expect(seen.other).toBe('SecurityError');
  expect(seen.registrations).toBe(1);
  expect(seen.refused, seen.starts.join(', ')).toEqual(Array(3).fill('worker-src /english/tenses.js'));
});
