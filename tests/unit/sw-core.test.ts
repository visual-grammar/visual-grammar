import { describe, expect, it, vi } from 'vitest';
import { CACHE_PREFIX, activate, handles, install, respond, type SwDeps } from '../../src/sw-core.ts';

/* A cache store with the few methods the worker uses. */
function fakeCaches(initial: Record<string, Record<string, string>> = {}) {
  const stores = new Map<string, Map<string, Response>>();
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
      addAll: (list: string[]) => { for (const u of list) store.set(u, new Response('fetched ' + u)); return Promise.resolve(); },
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
  return { caches, stores };
}

const deps = (c: CacheStorage, fetch: SwDeps['fetch'] = () => Promise.reject(new Error('offline'))): SwDeps =>
  ({ cacheName: 'vg-new', precache: ['index.html', 'assets/shell.js'], home: 'https://site.test/index.html', caches: c, fetch });
const get = (path: string, init: RequestInit = {}): Request => new Request('https://site.test/' + path, init);
const tick = (): Promise<void> => new Promise(r => setTimeout(r, 0));

describe('the service worker', () => {
  it('keeps the whole site at install, the root included', async () => {
    const { caches, stores } = fakeCaches();
    await install(deps(caches));
    expect([...(stores.get('vg-new')?.keys() ?? [])]).toEqual(['./', 'index.html', 'assets/shell.js']);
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
    const origin = 'https://site.test';
    expect(handles({ method: 'GET', url: 'https://site.test/english/tenses.html' }, origin)).toBe(true);
    expect(handles({ method: 'POST', url: 'https://site.test/x' }, origin)).toBe(false);
    expect(handles({ method: 'GET', url: 'https://elsewhere.test/x' }, origin)).toBe(false);
    expect(handles({ method: 'GET', url: 'http://site.test/x' }, origin)).toBe(false);
    expect(handles({ method: 'GET', url: 'not a url' }, origin)).toBe(false);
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
