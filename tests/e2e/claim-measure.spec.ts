/* A measurement for B.9, to be taken out before this branch is merged: the second page of a first visit is held until the worker
   claims, and the claim is made 0 to 40 ms after that, so that it falls while the page's document is being made. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { DIST } from '../../tools/build.ts';
import { LOCAL, createStaticServer, listenLocal } from '../../tools/serve.ts';
import { expect, test } from './fixtures.ts';

const lines = (worker: string, late: number): string => `{const say=s=>{fetch('/__step?'+encodeURIComponent(s),{cache:'no-store'}).catch(()=>{})};let ended;const claimed=new Promise(r=>{ended=r});
const add=self.addEventListener.bind(self);self.addEventListener=(type,run)=>add(type,e=>{if(type==='activate'){say('activate');const wait=e.waitUntil.bind(e);e.waitUntil=p=>wait(${worker === 'old' ? 'p.then(()=>claimed)' : 'p'})}run(e)});
const claim=self.clients.claim.bind(self.clients);self.clients.claim=async()=>{say('claim');await new Promise(r=>setTimeout(r,${late}));${worker === 'none' ? '' : 'await claim();'}say('claimed');ended()};}`;

for (const worker of ['old', 'new', 'none']) {
  for (const part of [0, 1, 2]) {
    test(`measured: the claim lined up with a page's arrival, worker ${worker}, part ${part}`, async ({ browser, browserName }) => {
      test.skip(browserName !== 'firefox', 'the hang was seen in Firefox alone');
      test.setTimeout(150_000);
      const built = await readFile(join(DIST, 'sw.js'), 'utf8'), files = createStaticServer(DIST);
      let late = 0, claims = false, log: string[] = [], began = 0;
      let held: (() => void) | null = null;
      const note = (what: string): void => { log.push(`${Date.now() - began} ${what}`); };
      const server = createServer((req, res) => {
        const at = new URL(req.url ?? '/', 'http://x');
        if (at.pathname === '/__step') {
          const step = decodeURIComponent(at.search.slice(1));
          note(`worker: ${step}`);
          res.writeHead(204).end();
          if (step !== 'claim') return;
          claims = true;
          held?.();
          held = null;
        } else if (at.pathname === '/sw.js') {
          res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }).end(lines(worker, late) + built);
        } else if (at.pathname === '/english/index.html' && req.headers['sec-fetch-dest'] === 'document' && !claims) {
          held = () => { note('server: sends page 2'); files.emit('request', req, res); };
        } else {
          files.emit('request', req, res);
        }
      });
      await new Promise<void>(r => { listenLocal(server, 0, r); });
      const root = `http://${LOCAL}:${(server.address() as AddressInfo).port}/`, until = Date.now() + 60_000, shown: string[] = [];
      let visits = 0, hung = 0, endless = 0;
      for (; Date.now() < until; visits++) {
        [late, held, claims, log, began] = [(visits * 3 + part) % 41, null, false, [], Date.now()];
        const context = await browser.newContext({ viewport: { width: 768, height: 800 } }), page = await context.newPage();
        let stuck = false;
        for (const path of ['index.html', 'english/index.html', 'english/tenses.html', 'english/quantity.html']) {
          note(`opens ${path}`);
          stuck = await page.goto(root + path, { timeout: 5000 }).then(() => false, () => true);
          if (stuck) break;
        }
        const ends = log.some(l => l.endsWith('claimed'));
        if (stuck) hung++;
        if (!ends) endless++;
        if ((stuck || !ends) && shown.length < 2) shown.push(`claim ${late} ms late\n    ${log.join('\n    ')}`);
        await context.close();
      }
      server.closeAllConnections();
      await new Promise<void>(r => { server.close(() => { r(); }); });
      console.log(`MEASURED ${worker} part ${part}: ${visits} visits, ${endless} claims never ended, ${hung} hung\n${shown.join('\n')}`);
      expect(visits).toBeGreaterThan(0);
    });
  }
}
