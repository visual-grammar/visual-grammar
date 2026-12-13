import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { build as esbuild } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cacheName, listFiles, offlineFiles, pageEntries, scriptOptions, staysInside } from '../../tools/build.ts';
import { LOCAL, TYPES, createStaticServer, hostAllowed, listenLocal, resolvePath } from '../../tools/serve.ts';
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

/* Links, in folders of their own (SEC-006): a file outside every root, and a root
   that holds a link to that file and a link to the folder it is in. A folder link
   is made as a junction, which Windows allows without any right; elsewhere the
   kind is ignored and it is a plain link. */
const outside = mkdtempSync(join(tmpdir(), 'vg-outside-'));
const linkRoot = (kind: 'file' | 'folder'): string => {
  const root = mkdtempSync(join(tmpdir(), `vg-link-${kind}-`));
  writeFileSync(join(root, 'index.html'), '<p>home</p>');
  if (kind === 'file') symlinkSync(join(outside, 'secret.txt'), join(root, 'leak.txt'), 'file');
  else symlinkSync(outside, join(root, 'out'), 'junction');
  return root;
};
let fileLinked = '', folderLinked = '';
beforeAll(() => {
  writeFileSync(join(outside, 'secret.txt'), 'secret');
  writeFileSync(join(outside, 'config'), 'token=secret');
  writeFileSync(join(outside, 'data.json'), '{ "secret": 1 }');
  fileLinked = linkRoot('file');
  folderLinked = linkRoot('folder');
});
afterAll(() => {
  for (const d of [fileLinked, folderLinked, outside]) rmSync(d, { recursive: true, force: true });
});

/* A script's imports (SEC-016), bundled with the build's own options: each source
   folder stands for src/, and `outside` for every other file the builder can read. */
const sources: string[] = [];
const sourceFolder = (): string => {
  const d = mkdtempSync(join(tmpdir(), 'vg-src-'));
  sources.push(d);
  return d;
};
afterAll(() => { for (const d of sources) rmSync(d, { recursive: true, force: true }); });
const posixRelative = (src: string, name: string): string => relative(src, join(outside, name)).split(sep).join('/');
async function bundle(src: string, code: string): Promise<string> {
  writeFileSync(join(src, 'entry.ts'), code);
  await esbuild({
    ...scriptOptions(src), absWorkingDir: src, logLevel: 'silent',
    entryPoints: { entry: join(src, 'entry.ts') }, outdir: join(src, 'built'),
  });
  return readFileSync(join(src, 'built', 'entry.js'), 'utf8');
}

describe('the build\'s rules', () => {
  it('lists files sorted, with forward slashes, without what is never published', async () => {
    expect(await listFiles(dir)).toEqual(['index.html', 'sub/data.bin', 'sub/index.html', 'sub/page.js']);
  });

  it('stops at a link to a file or to a folder, which would publish what it points at', async () => {
    await expect(listFiles(fileLinked)).rejects.toThrow(/^leak\.txt is not a plain file or folder/);
    await expect(listFiles(folderLinked)).rejects.toThrow(/^out is not a plain file or folder/);
  });

  it('bundles what a script imports from inside its folder', async () => {
    const src = sourceFolder();
    writeFileSync(join(src, 'note.txt'), 'inside words');
    writeFileSync(join(src, 'part.ts'), 'export const part = "a part";');
    const js = await bundle(src, 'import note from "./note.txt"; import { part } from "./part.ts"; console.log(note, part);');
    expect(js).toContain('inside words');
    expect(js).toContain('a part');
  });

  it.each([
    ['a text file, by a relative path', (src: string) => `import t from "${posixRelative(src, 'secret.txt')}"; console.log(t);`, /secret\.txt is outside src\//],
    ['any file read as text', (src: string) => `import t from "${posixRelative(src, 'config')}" with { type: "text" }; console.log(t);`, /config is outside src\//],
    ['a JSON file', (src: string) => `import d from "${posixRelative(src, 'data.json')}"; console.log(d);`, /data\.json is outside src\//],
    ['a file by its full path', () => `import t from "${join(outside, 'secret.txt').split(sep).join('/')}"; console.log(t);`, /secret\.txt is outside src\//],
  ])('refuses to read %s from outside its folder, and writes nothing', async (_, code, message) => {
    const src = sourceFolder();
    await expect(bundle(src, code(src))).rejects.toThrow(message);
    expect(existsSync(join(src, 'built'))).toBe(false);
  });

  it('refuses a package, which lies outside its folder too', async () => {
    const root = sourceFolder();
    const src = join(root, 'src');
    mkdirSync(join(root, 'node_modules', 'pkg'), { recursive: true });
    mkdirSync(src);
    writeFileSync(join(root, 'node_modules', 'pkg', 'index.js'), 'export default "from a package";');
    await expect(bundle(src, 'import p from "pkg"; console.log(p);')).rejects.toThrow(/node_modules\/pkg\/index\.js is outside src\//);
  });

  it('refuses a file in a folder that is never published', async () => {
    const src = sourceFolder();
    mkdirSync(join(src, 'topics-research'));
    writeFileSync(join(src, 'topics-research', 'chart.json'), '{ "theirs": 1 }');
    await expect(bundle(src, 'import c from "./topics-research/chart.json"; console.log(c);'))
      .rejects.toThrow(/topics-research\/chart\.json is in a folder that is never published/);
  });

  it('refuses a file that names a source map, which the bundler would read from anywhere', async () => {
    const src = sourceFolder();
    writeFileSync(join(outside, 'their.js.map'), JSON.stringify({ version: 3, sources: ['secret.ts'], names: ['secret'], mappings: 'AAAA' }));
    writeFileSync(join(src, 'part.js'), `export const part = 1;\n//# sourceMappingURL=${posixRelative(src, 'their.js.map')}\n`);
    await expect(bundle(src, 'import { part } from "./part.js"; console.log(part);')).rejects.toThrow(/part\.js names a source map/);
    expect(existsSync(join(src, 'built'))).toBe(false);
  });

  it('reads no TypeScript settings but the project\'s own, so a tsconfig.json in its folder leads nowhere', async () => {
    const src = sourceFolder();
    writeFileSync(join(src, 'tsconfig.json'), JSON.stringify({ extends: join(outside, 'config').split(sep).join('/') }));
    const js = await bundle(src, 'console.log("plain");');
    expect(js).toContain('plain');
    expect(js).not.toContain('secret');
  });

  it('refuses a file that a junction inside its folder leads out to', async () => {
    await expect(bundle(folderLinked, 'import t from "./out/secret.txt"; console.log(t);')).rejects.toThrow(/secret\.txt is outside src\//);
    expect(existsSync(join(folderLinked, 'built'))).toBe(false);
  });

  it('bundles every script with those options, and no tool changes their plugins', () => {
    const tools = join(ROOT, 'tools');
    const text = readdirSync(tools).filter(n => n.endsWith('.ts')).map(n => readFileSync(join(tools, n), 'utf8')).join('\n');
    const calls = text.match(/\besbuild\(/g) ?? [];
    expect(calls.length).toBeGreaterThan(0);
    expect(text.match(/\besbuild\(\{\s*\.\.\.common,/g) ?? []).toHaveLength(calls.length);
    expect(text).toContain('const common = scriptOptions(SRC);');
    expect(text.match(/\bplugins\s*:/g)).toHaveLength(1);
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

  it('refuses a backslash on every system, where Windows and Linux would read it apart', () => {
    expect(resolvePath(dir, '/sub%5cpage.js')).toBeNull();
    expect(resolvePath(dir, '/sub%5C..%5Cindex.html')).toBeNull();
    expect(resolvePath(dir, '/sub/page.js')).toBe(join(dir, 'sub', 'page.js'));
  });

  it('tells a path that stays inside its folder from one a link takes out', async () => {
    expect(await staysInside(dir, join(dir, 'sub', 'page.js'))).toBe(true);
    expect(await staysInside(dir, dir)).toBe(true);
    expect(await staysInside(fileLinked, join(fileLinked, 'leak.txt'))).toBe(false);
    expect(await staysInside(folderLinked, join(folderLinked, 'out', 'secret.txt'))).toBe(false);
  });

  it('answers only a request that names this server itself', () => {
    expect(hostAllowed('127.0.0.1:8765', 8765)).toBe(true);
    expect(hostAllowed('localhost:8765', 8765)).toBe(true);
    for (const host of ['evil.example:8765', 'evil.example', '127.0.0.1', '127.0.0.1:8766', 'localhost', '127.0.0.1:8765.evil.example', '', undefined]) {
      expect(hostAllowed(host, 8765), String(host)).toBe(false);
    }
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

    it('refuses a request for another host, as a page that points its own name here sends (SEC-013)', async () => {
      const port = (server.address() as AddressInfo).port;
      /* fetch will not send a Host of its choosing; a plain request will */
      const status = (host: string): Promise<number> => new Promise((done, fail) => {
        request({ host: LOCAL, port, path: '/index.html', headers: { host } }, res => {
          res.resume();
          done(res.statusCode ?? 0);
        }).on('error', fail).end();
      });
      expect(await status(`evil.example:${port}`)).toBe(403);
      expect(await status('evil.example')).toBe(403);
      expect(await status(`127.0.0.1:${port}`)).toBe(200);
      expect(await status(`localhost:${port}`)).toBe(200);
    });

    it('serves nothing a link takes out of its folder (SEC-006)', async () => {
      for (const [root, path] of [[fileLinked, '/leak.txt'], [folderLinked, '/out/secret.txt']] as const) {
        const other = createStaticServer(root);
        await new Promise<void>(r => { listenLocal(other, 0, r); });
        const at = `http://127.0.0.1:${(other.address() as AddressInfo).port}`;
        try {
          expect((await fetch(at + '/index.html')).status, root).toBe(200);
          const res = await fetch(at + path);
          expect(res.status, path).toBe(404);
          expect(await res.text(), path).not.toContain('secret');
        } finally {
          await new Promise<void>(r => other.close(() => { r(); }));
        }
      }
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
