import { describe, expect, it, vi } from 'vitest';
import { CACHE_PREFIX, activate, handles, install, keptAt, respond, revalidating, type SwDeps } from '../../src/sw-core.ts';

/* A cache store with the few methods the worker uses. */
function fakeCaches(initial: Record<string, Record<string, string>> = {}) {
  const stores = new Map<string, Map<string, Response>>();
  const added: Request[] = [];
  for (const [name, entries] of Object.entries(initial)) {
    stores.set(name, new Map(Object.entries(entries).map(([k, v]) => [k, new Response(v)])));
  }
  const urlOf = (r: RequestInfo | URL): string => {
    const u = typeof r === 'string' ? r : r instanceof URL ? r.href : r.url;
    return u.replace(/^https:\/\/site\.test\//, '').replace(/\?.*$/, '');
  };
  const open = (name: string): Promise<Cache> => {
    let m = stores.get(name);
    if (!m) { m = new Map(); stores.set(name, m); }
    const store = m;
    const cache = {
      addAll: (list: Request[]) => {
        for (const r of list) { added.push(r); store.set(urlOf(r), new Response('fetched ' + r.url)); }
        return Promise.resolve();
      },
      put: (r: RequestInfo | URL, res: Response) => { store.set(urlOf(r), res); return Promise.resolve(); },
      match: (r: RequestInfo | URL) => Promise.resolve(store.get(urlOf(r))?.clone()),
    };
    return Promise.resolve(cache as unknown as Cache);
  };
  const caches = {
    open,
    keys: () => Promise.resolve([...stores.keys()]),
    delete: (name: string) => Promise.resolve(stores.delete(name)),
  } as unknown as CacheStorage;
  return { caches, stores, added };
}

const deps = (c: CacheStorage, fetch: SwDeps['fetch'] = () => Promise.reject(new Error('offline'))): SwDeps =>
  ({ cacheName: 'vg-new', precache: ['index.html', 'assets/shell.js'], scope: 'https://site.test/', home: 'https://site.test/index.html', caches: c, fetch });
const get = (path: string, init: RequestInit = {}): Request => new Request('https://site.test/' + path, init);
const tick = (): Promise<void> => new Promise(r => setTimeout(r, 0));

describe('the service worker', () => {
  it('keeps the whole site at install, the root included', async () => {
    const { caches, stores } = fakeCaches();
    await install(deps(caches));
    expect([...(stores.get('vg-new')?.keys() ?? [])]).toEqual(['', 'index.html', 'assets/shell.js']);
  });

  it('asks for every file at install past the browser\'s cache, at its full address under the scope (SEC-032)', async () => {
    const { caches, added } = fakeCaches();
    await install({ ...deps(caches), scope: 'https://site.test/vg/', home: 'https://site.test/vg/index.html' });
    expect(added.map(r => [r.url, r.cache])).toEqual([
      ['https://site.test/vg/', 'reload'],
      ['https://site.test/vg/index.html', 'reload'],
      ['https://site.test/vg/assets/shell.js', 'reload'],
    ]);
  });

  it('fails the install when a file cannot be kept, so a half copy is never used', async () => {
    const caches = { open: () => Promise.resolve({ addAll: () => Promise.reject(new Error('404')) }) } as unknown as CacheStorage;
    await expect(install(deps(caches))).rejects.toThrow('404');
  });

  it('drops the copies of earlier builds and leaves other sites\' caches alone', async () => {
    const { caches, stores } = fakeCaches({ 'vg-old': {}, 'vg-older': {}, 'vg-new': {}, 'another-site': {} });
    await activate(deps(caches));
    expect([...stores.keys()].sort()).toEqual(['another-site', 'vg-new']);
    expect(CACHE_PREFIX).toBe('vg-');
  });

  it('answers only this site\'s own GET requests', () => {
    const scope = 'https://site.test/';
    expect(handles({ method: 'GET', url: 'https://site.test/english/tenses.html' }, scope)).toBe(true);
    expect(handles({ method: 'POST', url: 'https://site.test/x' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://elsewhere.test/x' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'http://site.test/x' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'not a url' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://site.test/x' }, 'not a scope')).toBe(false);
  });

  it('answers nothing outside its own scope, where another site of the origin lives (SEC-007)', () => {
    const scope = 'https://owner.test/visual-grammar/';
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar/index.html' }, scope)).toBe(true);
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar/' }, scope)).toBe(true);
    expect(handles({ method: 'GET', url: 'https://owner.test/other-site/index.html' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar-2/index.html' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://owner.test/index.html' }, scope)).toBe(false);
  });

  it('never answers release.json, with or without a query, so a page always asks the host (#25)', () => {
    const scope = 'https://owner.test/visual-grammar/';
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar/release.json' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar/release.json?x=1#y' }, scope)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://owner.test/visual-grammar/english/release.json' }, scope)).toBe(true);
  });

  it('asks the network for each answer revalidated with the host (SEC-032)', async () => {
    const { caches } = fakeCaches();
    const fetch = vi.fn((r: Request) => Promise.resolve(new Response(r.cache)));
    const res = await respond(get('index.html'), deps(caches, fetch));
    expect(await res.text()).toBe('no-cache');
    expect(revalidating(get('a.html', { cache: 'force-cache' })).cache).toBe('no-cache');
  });

  it('sends a request it cannot copy as it came, to the network and never to the kept copy (SEC-038)', async () => {
    const { caches } = fakeCaches({ 'vg-new': { 'index.html': 'kept' } });
    /* not a real Request: the engine's copy throws, as an engine that refused a navigation's copy would */
    const odd = { url: 'https://site.test/index.html', mode: 'navigate', method: 'GET' } as Request;
    expect(revalidating(odd)).toBe(odd);
    const fetch = vi.fn(() => Promise.resolve(new Response('fresh')));
    const res = await respond(odd, deps(caches, fetch));
    expect(await res.text()).toBe('fresh');
    expect(fetch).toHaveBeenCalledExactlyOnceWith(odd);
  });

  it('keeps a copy only of the root and the files of its list, without the query (SEC-012)', async () => {
    const d = deps(fakeCaches().caches);
    expect(keptAt('https://site.test/index.html?utm=x#top', d)).toBe('https://site.test/index.html');
    expect(keptAt('https://site.test/', d)).toBe('https://site.test/');
    expect(keptAt('https://site.test/english/unknown.html', d)).toBeNull();
    expect(keptAt('https://site.test/release.json', d)).toBeNull();
    expect(keptAt('not a url', d)).toBeNull();
    const { caches, stores } = fakeCaches();
    const fetch = vi.fn(() => Promise.resolve(new Response('page')));
    await respond(get('index.html?1'), deps(caches, fetch));
    await respond(get('index.html?2'), deps(caches, fetch));
    await respond(get('script.js?3'), deps(caches, fetch));
    await tick();
    expect([...(stores.get('vg-new')?.keys() ?? [])]).toEqual(['index.html']);
  });

  it('asks the network first and keeps what it got', async () => {
    const { caches, stores } = fakeCaches({ 'vg-new': { 'index.html': 'old' } });
    const fetch = vi.fn(() => Promise.resolve(new Response('new')));
    const res = await respond(get('index.html'), deps(caches, fetch));
    expect(await res.text()).toBe('new');
    expect(fetch).toHaveBeenCalledOnce();
    await tick();
    expect(await stores.get('vg-new')?.get('index.html')?.text()).toBe('new');
  });

  it('passes on an error page without keeping it', async () => {
    const { caches, stores } = fakeCaches({ 'vg-new': { 'a.html': 'good' } });
    const res = await respond(get('a.html'), deps(caches, () => Promise.resolve(new Response('gone', { status: 404 }))));
    expect(res.status).toBe(404);
    await tick();
    expect(await stores.get('vg-new')?.get('a.html')?.text()).toBe('good');
  });

  it('still answers when the copy cannot be written', async () => {
    const caches = { open: () => Promise.reject(new Error('full')) } as unknown as CacheStorage;
    const res = await respond(get('a.html'), deps(caches, () => Promise.resolve(new Response('fresh'))));
    expect(await res.text()).toBe('fresh');
    await tick();
  });

  it('still answers for a file of its list when the copy fails: the store will not open, or will not take it', async () => {
    /* a failure left unhandled would fail this run, so settling is enough to show it is handled */
    const fresh = (): Promise<Response> => Promise.resolve(new Response('fresh'));
    const put = vi.fn(() => Promise.reject(new Error('quota')));
    const shut = { open: () => Promise.reject(new Error('full')) } as unknown as CacheStorage;
    const refusing = { open: () => Promise.resolve({ put }) } as unknown as CacheStorage;
    for (const caches of [shut, refusing]) {
      const res = await respond(get('index.html'), deps(caches, fresh));
      expect(await res.text()).toBe('fresh');
      await tick();
    }
    expect(put).toHaveBeenCalledOnce();
  });

  it('serves the kept copy when the network fails, whatever the query string', async () => {
    const { caches } = fakeCaches({ 'vg-new': { 'english/tenses.html': 'kept' } });
    const res = await respond(get('english/tenses.html?from=app'), deps(caches));
    expect(await res.text()).toBe('kept');
  });

  it('never serves from another site\'s cache', async () => {
    const { caches } = fakeCaches({ 'another-site': { 'a.html': 'theirs' } });
    const res = await respond(get('a.html'), deps(caches));
    expect(res.type).toBe('error');
  });

  it('sends the reader to the home page, at its own address, for a page it never kept', async () => {
    const { caches } = fakeCaches({ 'vg-new': { 'index.html': 'home' } });
    const nav = { url: 'https://site.test/english/unknown.html', mode: 'navigate' } as Request;
    const res = await respond(nav, deps(caches));
    expect([res.status, res.headers.get('location')]).toEqual([302, 'https://site.test/index.html']);
  });

  it('does not send the home page to itself when even that was never kept', async () => {
    const nothing = fakeCaches();
    const nav = { url: 'https://site.test/index.html', mode: 'navigate' } as Request;
    expect((await respond(nav, deps(nothing.caches))).type).toBe('error');
    const kept = fakeCaches({ 'vg-new': { 'index.html': 'home' } });
    expect(await (await respond(nav, deps(kept.caches))).text()).toBe('home');
  });

  it('gives a network error for anything else it never kept', async () => {
    const { caches } = fakeCaches({ 'vg-new': { 'index.html': 'home' } });
    expect((await respond(get('missing.png'), deps(caches))).type).toBe('error');
    const nothing = fakeCaches();
    const nav = { url: 'https://site.test/unknown.html', mode: 'navigate' } as Request;
    expect((await respond(nav, deps(nothing.caches))).type).toBe('error');
  });
});
