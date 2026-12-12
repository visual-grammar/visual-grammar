import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cacheName, listFiles, offlineFiles, pageEntries } from '../../tools/build.ts';
import { LOCAL, TYPES, createStaticServer, listenLocal, resolvePath } from '../../tools/serve.ts';
import { ROOT } from '../helpers/repo.ts';

const dir = mkdtempSync(join(tmpdir(), 'vg-tools-'));
beforeAll(() => {
  mkdirSync(join(dir, 'sub', 'topics-research'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), '<p>home</p>');
  writeFileSync(join(dir, 'sub', 'index.html'), '<p>sub</p>');
  writeFileSync(join(dir, 'sub', 'page.js'), '1');
  writeFileSync(join(dir, 'sub', 'data.bin'), 'x');
  writeFileSync(join(dir, 'sub', 'topics-research', 'chart.png'), 'x');
});
afterAll(() => { rmSync(dir, { recursive: true, force: true }); });

describe('the build\'s rules', () => {
  it('lists files sorted, with forward slashes, without what is never published', async () => {
    expect(await listFiles(dir)).toEqual(['index.html', 'sub/data.bin', 'sub/index.html', 'sub/page.js']);
  });

  it('takes a .ts beside an .html of the same name for that page\'s script', () => {
    const files = ['english/tenses.html', 'english/tenses.ts', 'english/tenses/data.ts', 'shell/main.ts', 'sw.ts', 'index.html'];
    expect(pageEntries(files)).toEqual(['english/tenses.ts']);
  });

  it('keeps offline everything a browser can ask for, and nothing else', () => {
    const files = ['.nojekyll', 'index.html', 'sw.js', 'sw.js.map', 'assets/shell.js', 'assets/shell.js.map', 'a/.hidden/x.html'];
    expect(offlineFiles(files)).toEqual(['index.html', 'assets/shell.js']);
  });

  it('names the cache from the files, so any change renames it', () => {
    const a = cacheName(['index.html', 'aaa']);
    expect(a).toMatch(/^vg-[0-9a-f]{12}$/);
    expect(cacheName(['index.html', 'aaa'])).toBe(a);
    expect(cacheName(['index.html', 'aab'])).not.toBe(a);
    expect(cacheName(['index2.html', 'aaa'])).not.toBe(a);
  });
});

describe('the preview server', () => {
  it('maps a request to a file inside its folder', () => {
    expect(resolvePath(dir, '/')).toBe(join(dir, 'index.html'));
    expect(resolvePath(dir, '/sub/')).toBe(join(dir, 'sub', 'index.html'));
    expect(resolvePath(dir, '/sub/page.js?v=2')).toBe(join(dir, 'sub', 'page.js'));
    expect(resolvePath(dir, '/a%20b.html')).toBe(join(dir, 'a b.html'));
  });

  it('refuses a path that leaves its folder or cannot be read', () => {
    for (const p of ['/../secret.txt', '/sub/../../secret.txt', '/%2e%2e/%2e%2e/secret', '/..%5c..%5csecret', '/a%00b', '/%E0%A4%A']) {
      const file = resolvePath(dir, p);
      expect(file === null || file.startsWith(resolve(dir)), p).toBe(true);
      if (p.includes('secret')) expect(file, p).toBeNull();
    }
    expect(resolvePath(dir, '/a%00b')).toBeNull();
    expect(resolvePath(dir, '/%E0%A4%A')).toBeNull();
  });

  describe('over HTTP', () => {
    const server = createStaticServer(dir);
    let base = '';
    beforeAll(async () => {
      await new Promise<void>(r => { listenLocal(server, 0, r); });
      base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });
    afterAll(() => new Promise<void>(r => server.close(() => { r(); })));

    it('serves a file with its type and without caching', async () => {
      const res = await fetch(base + '/sub/page.js');
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe(TYPES['.js']);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.text()).toBe('1');
    });

    it('serves index.html for a folder', async () => {
      expect(await (await fetch(base + '/')).text()).toBe('<p>home</p>');
      expect(await (await fetch(base + '/sub/')).text()).toBe('<p>sub</p>');
    });

    it('gives an unknown type as plain bytes', async () => {
      expect((await fetch(base + '/sub/data.bin')).headers.get('content-type')).toBe('application/octet-stream');
    });

    it('answers HEAD without a body', async () => {
      const res = await fetch(base + '/index.html', { method: 'HEAD' });
      expect(res.status).toBe(200);
      expect(await res.text()).toBe('');
    });

    it('says 404 for what is not there, for a folder without a slash, and for anything but GET', async () => {
      expect((await fetch(base + '/nothing.html')).status).toBe(404);
      expect((await fetch(base + '/sub')).status).toBe(404);
      expect((await fetch(base + '/index.html', { method: 'POST' })).status).toBe(404);
    });

    it('listens on this machine only', () => {
      expect(LOCAL).toBe('127.0.0.1');
      expect((server.address() as AddressInfo).address).toBe(LOCAL);
    });

    it('is the only way a tool starts a server', () => {
      const tools = join(ROOT, 'tools');
      const calls = readdirSync(tools).filter(n => n.endsWith('.ts'))
        .flatMap(n => [...readFileSync(join(tools, n), 'utf8').matchAll(/\.listen\(/g)].map(() => n));
      /* one call, inside listenLocal itself */
      expect(calls).toEqual(['serve.ts']);
    });
  });
});
