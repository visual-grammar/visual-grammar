/* A release of the site, and how a page learns of a newer one (decision #25).

   This is the one module of the shell that asks the network for anything
   (security.md SEC-037): the check of release.json, and Refresh's second
   fetch of the page's own files. Nothing read from release.json reaches the
   page: an answer is used only when it matches the patterns below exactly,
   and then only compared, and its commit kept. */

/** A build of the site, as the build stamps it into the shell and into
    release.json: the number kept in package.json, and the commit it was built
    from, which is null in a local build. */
export interface Release {
  readonly version: string;
  readonly commit: string | null;
}

/** The file the build writes at the site's root, at a constant address. */
export const RELEASE_PATH = 'release.json';
/** A longer answer is refused before it is read as JSON. */
export const MAX_BYTES = 1024;
/** A page never asks twice within a minute, and asks every hour while in view. */
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
/** Refresh waits at most this long for the new worker, and as long for the files. */
export const REFRESH_WAIT = 10_000;
/** Refresh fetches again at most this many of the page's own files. */
export const REFETCH_MAX = 20;
/** How long the check itself may take before it counts as no answer. */
export const CHECK_WAIT = 10_000;

const VERSION = /^\d+\.\d+\.\d+$/;
const COMMIT = /^[0-9a-f]{40}$/;

/** The request for release.json: past the browser's cache, with no cookie, no
    referrer, and no redirect followed (#25, SEC-036). */
export const RELEASE_REQUEST: Readonly<RequestInit> = /* @__PURE__ */ Object.freeze({
  cache: 'no-store',
  credentials: 'omit',
  referrerPolicy: 'no-referrer',
  redirect: 'error',
});

/** Refresh's second fetch of a file: past the browser's cache, so that the cache
    holds the new file where no worker runs. */
export const REFETCH_REQUEST: Readonly<RequestInit> = /* @__PURE__ */ Object.freeze({
  cache: 'reload',
  referrerPolicy: 'no-referrer',
});

export type Fetcher = (url: string, init: RequestInit) => Promise<Response>;
const network: Fetcher = (url, init) => fetch(url, init);

/** A full commit, 40 lowercase hex digits: the only value kept on the device. */
export function isCommit(v: unknown): v is string {
  return typeof v === 'string' && COMMIT.test(v);
}

/** The release a release.json names, or null when it is not exactly of the
    shape the build writes. Unknown fields are ignored. */
export function parseRelease(text: string): Release | null {
  if (new TextEncoder().encode(text).length > MAX_BYTES) return null;
  let v: unknown;
  try { v = JSON.parse(text); } catch { return null; }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null;
  const version = Object.hasOwn(v, 'version') ? (v as { version: unknown }).version : undefined;
  const commit = Object.hasOwn(v, 'commit') ? (v as { commit: unknown }).commit : undefined;
  if (typeof version !== 'string' || version.length > 32 || !VERSION.test(version)) return null;
  if (commit !== null && !isCommit(commit)) return null;
  return { version, commit };
}

/** Whether `live` is another build than the one running. Another, not a later
    one: a published step back is offered too. A local build is never offered. */
export function isNewer(running: Release, live: Release): boolean {
  return running.commit !== null && live.commit !== null && live.commit !== running.commit;
}

/** The commit as git shortens it. */
export function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

/** The address of release.json under the site's root. */
export function releaseUrl(root: string): string {
  return new URL(RELEASE_PATH, root).href;
}

/** At most `max` bytes of a body as text, or null when it is longer; a longer
    body is not read to its end. */
export async function readCapped(res: Response, max: number): Promise<string | null> {
  if (!res.body) return null;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.byteLength; }
  return new TextDecoder().decode(all);
}

/** Asks the site which release it serves now. Null for any failure: no answer. */
export async function askRelease(root: string, ask: Fetcher = network): Promise<Release | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => { stop.abort(); }, CHECK_WAIT);
  try {
    const res = await ask(releaseUrl(root), { ...RELEASE_REQUEST, signal: stop.signal });
    if (!res.ok) return null;
    const text = await readCapped(res, MAX_BYTES);
    return text === null ? null : parseRelease(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The files Refresh fetches again: the page's own address, then the scripts and
    style sheets it loads, each only when it lies under the site's root; once
    each, at most REFETCH_MAX. */
export function pageFiles(page: string, assets: readonly string[], root: string): string[] {
  const out: string[] = [];
  for (const raw of [page, ...assets]) {
    let u: URL;
    try { u = new URL(raw); } catch { continue; }
    u.hash = '';
    if (u.href.startsWith(root) && !out.includes(u.href)) out.push(u.href);
  }
  return out.slice(0, REFETCH_MAX);
}

const sleep = (ms: number): Promise<void> => new Promise(r => setTimeout(r, ms));

/** Fetches each file again past the browser's cache, reading it whole so the
    cache keeps it; failures are ignored, and all of it stops after `wait`. */
export async function refetch(files: readonly string[], ask: Fetcher = network, wait = REFRESH_WAIT): Promise<void> {
  const stop = new AbortController();
  const all = Promise.allSettled(files.slice(0, REFETCH_MAX).map(async u => {
    const res = await ask(u, { ...REFETCH_REQUEST, signal: stop.signal });
    await res.arrayBuffer();
  }));
  await Promise.race([all, sleep(wait)]);
  stop.abort();
}

/** The parts of the site's worker registration that Refresh uses. */
export interface Registration {
  readonly scope: string;
  readonly installing: object | null;
  readonly waiting: object | null;
  update(): Promise<unknown>;
}

export interface RefreshDeps {
  /** The site's root, with its trailing slash: only a registration of that scope is updated. */
  root: string;
  registration(): Promise<Registration | undefined>;
  files: readonly string[];
  reload(): void;
  ask?: Fetcher;
}

/** Waits until the registration has no worker installing or waiting, at most `wait`. */
export async function settle(reg: Registration, wait = REFRESH_WAIT, step = 100): Promise<void> {
  for (let left = wait; (reg.installing !== null || reg.waiting !== null) && left > 0; left -= step) await sleep(step);
}

/** Refresh, step by step (#25): update the site's worker and wait for it, at most
    ten seconds; fetch the page's files again past the browser's cache, at most
    ten seconds; then load the page again. It always ends by loading the page, so
    a page still on the old release finds so and offers it again. */
export async function refresh(d: RefreshDeps): Promise<void> {
  try {
    const reg = await d.registration();
    if (reg && reg.scope === d.root) {
      await reg.update();
      await settle(reg);
    }
  } catch { /* no new worker: the files are fetched all the same */ }
  await refetch(d.files, d.ask);
  d.reload();
}
