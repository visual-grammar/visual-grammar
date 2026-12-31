/* A reader's first visit, page after page, while the site's worker installs and
   takes over (B.9): in CI a Firefox load at that moment sometimes never finished.
   The site is served here by the test itself, from dist/, with a worker that
   tells the server each step it takes, so that a load that hangs says where. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { DIST } from '../../tools/build.ts';
import { LOCAL, createStaticServer, listenLocal } from '../../tools/serve.ts';
import { expect, test } from './fixtures.ts';

/** What the worker does once it is active, by variant: as the site has it, and two to weigh against it. */
const VARIANTS = {
  'waits for its claim': (event: string, work: string) => `${event}.waitUntil(${work}.then(()=>self.clients.claim()))`,
  'claims, and does not wait': (_event: string, work: string) => `${work}.then(()=>self.clients.claim()).catch(()=>{})`,
  'claims nothing': (event: string, work: string) => `${event}.waitUntil(${work})`,
} as const;

/** Tells the server each step, by a request the worker sends itself. */
const REPORTER = `{const say=s=>{fetch('/__step?'+encodeURIComponent(s),{cache:'no-store'}).catch(()=>{})};
const add=self.addEventListener.bind(self);self.addEventListener=(type,run)=>add(type,e=>{
if(type==='fetch'){if(e.request.mode==='navigate')say('asked for '+new URL(e.request.url).pathname)}
else{say(type+' begins');const wait=e.waitUntil.bind(e);e.waitUntil=p=>wait(p.then(()=>say(type+' ends')))}
run(e)});
const claim=self.clients.claim.bind(self.clients);self.clients.claim=()=>{say('claim begins');return claim().then(()=>say('claim ends'))};}`;

const ROUNDS = 35;
const PATHS = ['index.html', 'english/index.html', 'english/tenses.html'];

for (const [name, active] of Object.entries(VARIANTS)) {
  for (const part of [1, 2, 3]) {
    test(`three pages opened in turn on a first visit, the worker ${name}, part ${part}`, async ({ browser, browserName }) => {
      test.skip(browserName !== 'firefox', 'the hang was seen in Firefox alone');
      test.setTimeout(240_000);
      const built = await readFile(join(DIST, 'sw.js'), 'utf8');
      const found = /(\w+)\.waitUntil\((\w+\(\w+\))\.then\(\(\)=>self\.clients\.claim\(\)\)\)/.exec(built);
      if (!found) throw new Error('the built worker has no such activation');
      const worker = REPORTER + built.replace(found[0], active(found[1] ?? '', found[2] ?? ''));
      let steps: string[] = [], began = 0;
      const note = (what: string): void => { steps.push(`${Date.now() - began} ${what}`); };
      const files = createStaticServer(DIST);
      const server = createServer((req, res) => {
        const at = new URL(req.url ?? '/', 'http://x');
        if (at.pathname === '/__step') {
          note(`worker: ${decodeURIComponent(at.search.slice(1))}`);
          res.writeHead(204).end();
        } else if (at.pathname === '/sw.js') {
          note('server: sw.js');
          res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }).end(worker);
        } else {
          if (at.pathname.endsWith('.html')) note(`server: ${at.pathname}`);
          files.emit('request', req, res);
        }
      });
      await new Promise<void>(r => { listenLocal(server, 0, r); });
      const root = `http://${LOCAL}:${(server.address() as AddressInfo).port}/`;
      const hangs: string[] = [];
      for (let i = 0; i < ROUNDS; i++) {
        steps = [];
        began = Date.now();
        const context = await browser.newContext({ viewport: { width: 768, height: 800 } });
        const page = await context.newPage();
        for (const path of PATHS) {
          note(`test: opens ${path}`);
          try {
            await page.goto(root + path, { timeout: 8000 });
            await page.evaluate(() => document.documentElement.scrollWidth);
          } catch (e) {
            note(`test: gave up, ${String(e).split('\n')[0] ?? ''}`);
            const again = await page.goto(root + path, { timeout: 8000 }).then(() => 'loads', () => 'hangs too');
            note(`test: opened once more, it ${again}`);
            hangs.push([`round ${i + 1}, ${path}`, ...steps].join('\n    '));
            break;
          }
        }
        await context.close();
      }
      server.closeAllConnections();
      await new Promise<void>(r => { server.close(() => { r(); }); });
      expect(hangs, `${hangs.length} of ${ROUNDS} hung\n${hangs.join('\n')}`).toEqual([]);
    });
  }
}
