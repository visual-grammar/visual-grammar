/* A reader's first visit, page after page, while the site's worker installs and
   takes over (B.9). In CI a Firefox load at that moment sometimes never
   finished, nor did the next: the worker's claim() never ended, the worker
   waited for it, and every page waits until the worker is active. The site is
   served here by the test itself, from dist/, with a few lines before its worker. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { DIST } from '../../tools/build.ts';
import { LOCAL, createStaticServer, listenLocal } from '../../tools/serve.ts';
import { expect, test as base } from './fixtures.ts';

interface Site {
  /** The site's root on this machine, with its trailing slash. */
  readonly url: string;
  /** Puts these lines before the site's own worker. */
  before(lines: string): void;
  /** What those lines said to the server, in order. */
  readonly said: string[];
}

/** What the lines say to the server goes by a request the worker sends itself. */
const SAY = "const say=s=>{fetch('/__said?'+encodeURIComponent(s),{cache:'no-store'}).catch(()=>{})};";

const test = base.extend<{ site: Site }>({
  site: async ({ browserName }, use) => {
    test.skip(browserName === 'webkit', 'Playwright\'s WebKit runs no worker here');
    const files = createStaticServer(DIST), built = await readFile(join(DIST, 'sw.js'), 'utf8'), said: string[] = [];
    let lines = '';
    const server = createServer((req, res) => {
      const at = new URL(req.url ?? '/', 'http://x');
      if (at.pathname === '/__said') {
        said.push(decodeURIComponent(at.search.slice(1)));
        res.writeHead(204).end();
      } else if (at.pathname === '/sw.js') {
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }).end(`{${SAY}${lines}}${built}`);
      } else {
        files.emit('request', req, res);
      }
    });
    await new Promise<void>(r => { listenLocal(server, 0, r); });
    await use({
      url: `http://${LOCAL}:${(server.address() as AddressInfo).port}/`,
      before(l) { lines = l; },
      said,
    });
    server.closeAllConnections();
    await new Promise<void>(r => { server.close(() => { r(); }); });
  },
  /* the shared watch takes this site's origin as the only one allowed */
  baseURL: async ({ site }, use) => { await use(site.url); },
});

test('a page opens though the worker\'s claim on the open pages never ends', async ({ page, site }) => {
  site.before("self.clients.claim=()=>{say('claims');return new Promise(()=>{})};");
  await page.goto('index.html');
  await expect.poll(() => site.said).toEqual(['claims']);
  await page.goto('english/index.html', { timeout: 10_000 });
  await page.goto('english/tenses.html', { timeout: 10_000 });
  /* and not because the worker was passed over: it is active */
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated');
});
