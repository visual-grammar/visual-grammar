/* The service worker: lets the installed app open with no connection.
   The logic is in sw-core.ts. The build gives it the cache's name and the
   list of files (tools/build.ts). */
import { activate, handles, install, respond, type SwDeps } from './sw-core.ts';

declare const self: ServiceWorkerGlobalScope;
declare const __CACHE__: string;
declare const __PRECACHE__: string[];

const deps: SwDeps = {
  cacheName: __CACHE__,
  precache: __PRECACHE__,
  scope: self.registration.scope,
  home: new URL('index.html', self.registration.scope).href,
  caches: self.caches,
  fetch: req => self.fetch(req),
};

self.addEventListener('install', e => {
  e.waitUntil(install(deps).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const cleaned = activate(deps);
  e.waitUntil(cleaned);
  /* Not waited for (B.9): every page the reader opens waits until the worker is
     active, and in Firefox a claim made while a page loads sometimes never ends. */
  void cleaned.then(() => self.clients.claim()).catch(() => undefined);
});
self.addEventListener('fetch', e => {
  if (handles(e.request, deps.scope)) e.respondWith(respond(e.request, deps));
});
