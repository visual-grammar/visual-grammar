/* What the service worker does, apart from the worker itself, so that it can
   be tested: network first, a kept copy only when the network fails or has not
   begun to answer within NETWORK_WAIT_MS, and only for this site's own GET
   requests, under its own scope. The kept copy is what this worker's cache
   holds: its own build's files, kept at install; since a deploy, until the
   reader's worker is replaced, maybe files of the later build, kept from fresh
   answers; and whatever a script of the origin wrote there (SEC-007, SEC-039).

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

/** The request as sent to the network: revalidated with the host, and stopped by
    `stop`, which the page's own giving up stops too, before or after the worker
    reads the request (SEC-039). A request the engine will not copy so goes as it
    came, never to the kept copy (SEC-038). */
export function revalidating(req: Request, stop?: AbortController): Request {
  try {
    if (!stop) return new Request(req, { cache: 'no-cache' });
    req.signal.addEventListener('abort', () => { stop.abort(); }, { once: true });
    if (req.signal.aborted) stop.abort();
    return new Request(req, { cache: 'no-cache', signal: stop.signal });
  } catch {
    return req;
  }
}

/** How long the worker waits for the network to begin its answer before it
    gives the kept copy instead, and stops asking (0.55): past what a slow phone
    takes to begin a page, short of what a reader waits for. Within a build the
    copy is that build's own file. After a deploy, until the reader's worker is
    replaced, it can be the build before's, and the same cache can hold files of
    the later build, kept from fresh answers (SEC-039). A request with no kept
    copy waits as long as the network takes. */
export const NETWORK_WAIT_MS = 4000;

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

/** The copy kept of a request, if any; a store that will not open or be read has none. */
async function keptCopy(req: Request, d: SwDeps): Promise<Response | undefined> {
  try {
    return await (await d.caches.open(d.cacheName)).match(req, { ignoreSearch: true });
  } catch {
    return undefined;
  }
}

/** Past the wait: a kept copy found, or the network's answer (null when it failed). */
type Got = { hit: Response } | { net: Response | null };

export async function respond(req: Request, d: SwDeps): Promise<Response> {
  const stop = new AbortController();
  const ask = revalidating(req, stop);
  const asked = (async (): Promise<Response | null> => {
    try { return await d.fetch(ask); } catch { return null; }
  })();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const waited = new Promise<'waited'>(r => { timer = setTimeout(() => { r('waited'); }, NETWORK_WAIT_MS); });
  let res = await Promise.race([asked, waited]);
  clearTimeout(timer);
  if (res === 'waited') {
    /* Past the wait, whichever comes first: a kept copy, or the network's answer.
       A store slow to look in holds nothing up; with no copy, the network alone. */
    const net = asked.then((r): Got => ({ net: r }));
    const got = await Promise.race([net, keptCopy(req, d).then<Got>(hit => (hit ? { hit } : net))]);
    if ('hit' in got) {
      stop.abort();
      return got.hit;
    }
    res = got.net;
  }
  if (res) {
    const at = keptAt(req.url, d);
    if (res.ok && at !== null) {
      const copy = res.clone();
      void d.caches.open(d.cacheName).then(c => c.put(at, copy)).catch(() => undefined);
    }
    return res;
  }
  const c = await d.caches.open(d.cacheName);
  const hit = await c.match(req, { ignoreSearch: true });
  if (hit) return hit;
  /* A page that was never kept: send the reader to the home page, at its own
     address, so that its links and files resolve. */
  if (req.mode === 'navigate' && req.url !== d.home && await c.match(d.home)) return Response.redirect(d.home, 302);
  return Response.error();
}
