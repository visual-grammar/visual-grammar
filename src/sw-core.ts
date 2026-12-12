/* What the service worker does, apart from the worker itself, so that it can
   be tested: network first, a kept copy only when the network fails, and only
   for this site's own GET requests. */

export interface SwDeps {
  /** This build's cache. Its name changes whenever a published file changes. */
  cacheName: string;
  /** Every file of the site, from its root: kept at install for reading offline. */
  precache: readonly string[];
  /** The address of the home page. */
  home: string;
  caches: CacheStorage;
  fetch(req: Request): Promise<Response>;
}

/** The prefix of every cache this site makes. Other sites can share the origin. */
export const CACHE_PREFIX = 'vg-';

export async function install(d: SwDeps): Promise<void> {
  const c = await d.caches.open(d.cacheName);
  await c.addAll(['./', ...d.precache]);
}

/** Drops the copies kept by earlier builds, and nothing that is not this site's. */
export async function activate(d: SwDeps): Promise<void> {
  const keys = await d.caches.keys();
  await Promise.all(keys
    .filter(k => k.startsWith(CACHE_PREFIX) && k !== d.cacheName)
    .map(k => d.caches.delete(k)));
}

/** Whether the worker answers a request at all. */
export function handles(req: { method: string; url: string }, origin: string): boolean {
  if (req.method !== 'GET') return false;
  try { return new URL(req.url).origin === origin; } catch { return false; }
}

export async function respond(req: Request, d: SwDeps): Promise<Response> {
  try {
    const res = await d.fetch(req);
    if (res.ok) {
      const copy = res.clone();
      void d.caches.open(d.cacheName).then(c => c.put(req, copy)).catch(() => undefined);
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
