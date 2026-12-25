/* The watch every browser test keeps (fixtures.ts), where it forgives one
   thing: in Firefox, a load the site's worker has begun to answer, given up by
   the page as it goes to another page, is logged as the worker's error (0.55).
   The site is served here by the test itself, from dist/, so that the rest of
   one file's answer can be held while the page moves on. No Playwright routing:
   a request the worker makes cannot be routed in Firefox. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { DIST } from '../../tools/build.ts';
import { LOCAL, TYPES, createStaticServer, listenLocal, resolvePath } from '../../tools/serve.ts';
import { expect, open, test as base } from './fixtures.ts';
import { workerReady } from './releases.ts';

/** The header the held answer carries, so that the test knows that answer from any other. */
const HELD = 'x-held';

interface Site {
  /** The site's root on this machine, with its trailing slash. */
  readonly url: string;
  /** From now on, answers this path with its headers and the start of its body,
      and holds the rest until release(). */
  hold(path: string): void;
  /** Sends the rest of every held answer, and holds no more. */
  release(): void;
}

const test = base.extend<{ site: Site }>({
  site: async ({ browserName }, use) => {
    test.skip(browserName !== 'firefox', 'Firefox alone gives the page the shell\'s icon loads through the worker (in Chromium none reached the page, 2026-12-20), and WebKit runs no worker here');
    const files = createStaticServer(DIST);
    let held: string | null = null;
    const rests: (() => void)[] = [];
    const server = createServer((req, res) => {
      const path = new URL(req.url ?? '/', 'http://x').pathname;
      const file = resolvePath(DIST, path);
      if (path !== held || !file) {
        files.emit('request', req, res);
        return;
      }
      void readFile(file).then(body => {
        res.writeHead(200, { 'content-type': TYPES['.png'] ?? '', 'content-length': body.length, 'cache-control': 'no-store', [HELD]: 'yes' });
        res.write(body.subarray(0, 64));
        rests.push(() => { res.end(body.subarray(64)); });
      });
    });
    await new Promise<void>(r => { listenLocal(server, 0, r); });
    await use({
      url: `http://${LOCAL}:${(server.address() as AddressInfo).port}/`,
      hold(path) { held = path; },
      release() { held = null; for (const rest of rests.splice(0)) rest(); },
    });
    server.closeAllConnections();
    await new Promise<void>(r => { server.close(() => { r(); }); });
  },
  /* the shared watch takes this site's origin as the only one allowed */
  baseURL: async ({ site }, use) => { await use(site.url); },
});

test('an icon the worker has begun to answer, given up as the page goes to another, fails no test', async ({ page, site, watch }) => {
  await open(page, 'index.html');
  await workerReady(page);
  const icon = new URL('assets/icons/apple-touch-icon.png', site.url).href;
  site.hold('/assets/icons/apple-touch-icon.png');
  const begun = page.waitForResponse(r => r.url() === icon && r.headers()[HELD] === 'yes');
  await open(page, 'english/index.html');
  /* the worker has given the page the icon's headers; the rest of its body is held */
  await begun;
  await open(page, 'arabic/index.html');
  site.release();
  /* what Firefox reported, as on 2026-12-19: the load given up, and the worker's error */
  await expect.poll(() => watch.abandoned).toEqual([icon]);
  await expect.poll(() => watch.errors).toHaveLength(1);
  expect(watch.errors[0]).toContain(`Failed to load ‘${icon}’. A ServiceWorker intercepted the request and encountered an unexpected error.`);
  expect(watch.errors[0]).toContain(`{file: "${site.url}sw.js" line: `);
});
