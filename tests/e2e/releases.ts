/* Two releases of the site, built by the test itself and served on this
   machine the way GitHub Pages serves a site: `Cache-Control: max-age=600` and
   an `ETag`, so that the browser's own cache is in play and the cache modes of
   #25 are what bring a new release in. No Playwright routing is used: it may
   turn the browser's cache off (to verify), which would prove nothing. */
import { createHash } from 'node:crypto';
import { createServer, type IncomingHttpHeaders } from 'node:http';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import type { Page } from '@playwright/test';
import type { Release } from '../../src/shell/release.ts';
import { RELEASE_FILE, build } from '../../tools/build.ts';
import { LOCAL, TYPES, listenLocal, resolvePath } from '../../tools/serve.ts';
import { test as base } from './fixtures.ts';

/* the same number, as most builds keep it; another commit */
export const A: Release = { version: '0.4.0', commit: '3f9c2ab' + 'a'.repeat(33) };
export const B: Release = { version: '0.4.0', commit: '8e1d04c' + 'b'.repeat(33) };

export interface Asked { path: string; headers: IncomingHttpHeaders; status: number }

export interface Releases {
  /** The site's root on this machine, with its trailing slash. */
  readonly url: string;
  /** Which build's files the site serves, and which build's release.json:
      they differ while the host is behind. */
  serve(files: 'a' | 'b', release?: 'a' | 'b'): void;
  /** Every request the site was asked, in order. */
  readonly asked: Asked[];
}

export const test = base.extend<object, { releases: Releases }>({
  releases: [async ({ browserName }, use) => {
    const root = await mkdtemp(join(tmpdir(), `vg-releases-${browserName}-`));
    const dirs = { a: join(root, 'a'), b: join(root, 'b') };
    await build(dirs.a, A);
    await build(dirs.b, B);
    let files: 'a' | 'b' = 'a';
    let release: 'a' | 'b' = 'a';
    const asked: Asked[] = [];
    const server = createServer((req, res) => {
      void (async () => {
        const path = new URL(req.url ?? '/', 'http://x').pathname;
        const dir = dirs[path === '/' + RELEASE_FILE ? release : files];
        const file = resolvePath(dir, req.url ?? '/');
        let status = 404;
        try {
          if (!file || !(await stat(file)).isFile()) throw new Error('not a file');
          const body = await readFile(file);
          const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
          status = req.headers['if-none-match'] === etag ? 304 : 200;
          res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600', etag });
          res.end(status === 200 ? body : undefined);
        } catch {
          res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
          res.end('Not found');
        }
        asked.push({ path, headers: req.headers, status });
      })();
    });
    await new Promise<void>(r => { listenLocal(server, 0, r); });
    const url = `http://${LOCAL}:${(server.address() as AddressInfo).port}/`;
    await use({
      url,
      serve(f, r = f) { files = f; release = r; },
      asked,
    });
    server.closeAllConnections();
    await new Promise<void>(r => { server.close(() => { r(); }); });
    await rm(root, { recursive: true, force: true });
  }, { scope: 'worker' }],
  /* the shared fixture watches this site's origin as the only one allowed */
  baseURL: async ({ releases }, use) => { await use(releases.url); },
});

export { expect } from './fixtures.ts';

/** Waits until the site's worker controls the page, where a worker runs. */
export const workerReady = (page: Page): Promise<void> => page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    await new Promise<void>(r => navigator.serviceWorker.addEventListener('controllerchange', () => { r(); }, { once: true }));
  }
});
