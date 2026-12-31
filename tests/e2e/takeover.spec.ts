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
  /** What the worker told the server, and which pages were asked for, in order, each with its time in ms. */
  readonly steps: string[];
  /** Forgets the steps, and counts the time from now. */
  restart(): void;
}

/** Tells the server a step, by a request the worker sends itself. */
const SAY = "const say=s=>{fetch('/__step?'+encodeURIComponent(s),{cache:'no-store'}).catch(()=>{})};";

const test = base.extend<{ site: Site }>({
  site: async ({ browserName }, use) => {
    test.skip(browserName === 'webkit', 'Playwright\'s WebKit runs no worker here');
    const files = createStaticServer(DIST), built = await readFile(join(DIST, 'sw.js'), 'utf8'), steps: string[] = [];
    let lines = '', began = Date.now();
    const note = (what: string): void => { steps.push(`${Date.now() - began} ${what}`); };
    const server = createServer((req, res) => {
      const at = new URL(req.url ?? '/', 'http://x');
      if (at.pathname === '/__step') {
        note(decodeURIComponent(at.search.slice(1)));
        res.writeHead(204).end();
      } else if (at.pathname === '/sw.js') {
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }).end(`{${SAY}${lines}}${built}`);
      } else {
        if (at.pathname.endsWith('.html')) note(`the server is asked for ${at.pathname}`);
        files.emit('request', req, res);
      }
    });
    await new Promise<void>(r => { listenLocal(server, 0, r); });
    await use({
      url: `http://${LOCAL}:${(server.address() as AddressInfo).port}/`,
      before(l) { lines = l; },
      steps,
      restart() { steps.length = 0; began = Date.now(); },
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
  await expect.poll(() => site.steps.some(s => s.endsWith(' claims'))).toBe(true);
  await page.goto('english/index.html', { timeout: 10_000 });
  await page.goto('english/tenses.html', { timeout: 10_000 });
  /* and not because the worker was passed over: it is active */
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated');
});

/* ---------- the measurement: to be taken out before this branch is merged ---------- */
const REPORTER = `const add=self.addEventListener.bind(self);let ended;const claimed=new Promise(r=>{ended=r});
self.addEventListener=(type,run)=>add(type,e=>{if(type!=='fetch'){say(type+' begins');const wait=e.waitUntil.bind(e);
e.waitUntil=p=>wait((OLD&&type==='activate'?p.then(()=>claimed):p).then(()=>say(type+' ends')))}run(e)});
const claim=self.clients.claim.bind(self.clients);self.clients.claim=()=>{say('claim begins');return claim().then(()=>{say('claim ends');ended()})};`;
for (const old of [true, false]) {
  for (const part of [1, 2, 3, 4]) {
    test(`measured: first visits, the worker ${old ? 'waits' : 'does not wait'} for its claim, part ${part}`, async ({ browser, browserName, site }) => {
      test.skip(browserName !== 'firefox', 'the hang was seen in Firefox alone');
      test.setTimeout(300_000);
      site.before(`const OLD=${old};${REPORTER}`);
      const hangs: string[] = [], endless: string[] = [];
      for (let i = 0; i < 60; i++) {
        site.restart();
        const context = await browser.newContext({ viewport: { width: 768, height: 800 } });
        const page = await context.newPage();
        try {
          for (const path of ['index.html', 'english/index.html', 'english/tenses.html', 'english/quantity.html', 'arabic/index.html']) await page.goto(site.url + path, { timeout: 8000 });
        } catch {
          hangs.push([`round ${i + 1}`, ...site.steps].join('\n    '));
        }
        if (site.steps.some(s => s.endsWith('claim begins')) && !site.steps.some(s => s.endsWith('claim ends'))) endless.push([`round ${i + 1}`, ...site.steps].join('\n    '));
        await context.close();
      }
      console.log(`MEASURED old=${old} part ${part}: ${hangs.length} of 60 hung; ${endless.length} claims never ended\n${endless.join('\n')}`);
      expect(old ? 0 : hangs.length).toBe(0);
    });
  }
}
