/* What the service worker does, apart from the worker itself, so that it can
   be tested: network first, a kept copy only when the network fails, and only
   for this site's own GET requests, under its own scope.

   It asks the network past the browser's cache (#25, security.md SEC-032):
   each file of the list with `reload` at install, and each answer with
   `no-cache`, revalidated with the host every time. It never keeps or answers
   release.json, which a page asks the host for itself. */
import { RELEASE_PATH } from './shell/release.ts';

export interface SwDeps {
  /** This build's cache. Its name changes whenever a published file changes. */
  cacheName: string;
  /** Every file of the site, from its root: kept at install for reading offline. */
  precache: readonly string[];
  /** The worker's scope, the site's root, with its trailing slash. */
  scope: string;
  /** The address of the home page. */
  home: string;
  caches: CacheStorage;
  fetch(req: Request): Promise<Response>;
}

/** The prefix of every cache this site makes. Other sites can share the origin. */
export const CACHE_PREFIX = 'vg-';

/** The addresses the worker keeps: the site's root and every file of the list. */
function listed(d: SwDeps): Set<string> {
  return new Set(['./', ...d.precache].map(p => new URL(p, d.scope).href));
}

export async function install(d: SwDeps): Promise<void> {
  const c = await d.caches.open(d.cacheName);
  await c.addAll([...listed(d)].map(u => new Request(u, { cache: 'reload' })));
}

/** Drops the copies kept by earlier builds, and nothing that is not this site's. */
export async function activate(d: SwDeps): Promise<void> {
  const keys = await d.caches.keys();
  await Promise.all(keys
    .filter(k => k.startsWith(CACHE_PREFIX) && k !== d.cacheName)
    .map(k => d.caches.delete(k)));
}

/** Whether the worker answers a request at all: a GET under its own scope, on
    its own origin, and not release.json (security.md SEC-007). */
export function handles(req: { method: string; url: string }, scope: string): boolean {
  if (req.method !== 'GET') return false;
  try {
    const u = new URL(req.url);
    const s = new URL(scope);
    return u.origin === s.origin && u.pathname.startsWith(s.pathname) && u.pathname !== s.pathname + RELEASE_PATH;
  } catch {
    return false;
  }
}

/** The request as sent to the network: revalidated with the host. A request
    the engine will not copy so goes as it came, never to the kept copy (SEC-038). */
export function revalidating(req: Request): Request {
  try { return new Request(req, { cache: 'no-cache' }); } catch { return req; }
}

/** Where a copy of an answer is kept: its address with no query, and only for
    the site's root and the files of the list (security.md SEC-012). */
export function keptAt(url: string, d: SwDeps): string | null {
  try {
    const u = new URL(url);
    u.search = '';
    u.hash = '';
    return listed(d).has(u.href) ? u.href : null;
  } catch {
    return null;
  }
}

export async function respond(req: Request, d: SwDeps): Promise<Response> {
  const ask = revalidating(req);
  try {
    const res = await d.fetch(ask);
    const at = keptAt(req.url, d);
    if (res.ok && at !== null) {
      const copy = res.clone();
      void d.caches.open(d.cacheName).then(c => c.put(at, copy)).catch(() => undefined);
    }
    return res;
  } catch {
    const c = await d.caches.open(d.cacheName);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    /* A page that was never kept: send the reader to the home page, at its own
       address, so that its links and files resolve. */
    if (req.mode === 'navigate' && req.url !== d.home && await c.match(d.home)) return Response.redirect(d.home, 302);
    return Response.error();
  }
}
