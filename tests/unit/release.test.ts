/* The release check, as functions (decision #25, security.md SEC-036, SEC-037):
   reading release.json, comparing releases, the requests and their cache
   modes, and Refresh's steps. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';
import {
  CHECK_WAIT, HOUR, MAX_BYTES, MINUTE, REFETCH_MAX, REFETCH_REQUEST, RELEASE_PATH, RELEASE_REQUEST, REFRESH_WAIT,
  askRelease, isCommit, isNewer, pageFiles, parseRelease, readCapped, refetch, refresh, releaseUrl, settle, shortCommit,
  type Fetcher, type Registration, type Release,
} from '../../src/shell/release.ts';
import { due, firstStatus, nextStatus } from '../../src/shell/version.ts';

const A = 'a'.repeat(40);
const B = '0123456789abcdef0123456789abcdef01234567';
const ROOT = 'https://owner.test/visual-grammar/';
const running: Release = { version: '0.4.0', commit: A };

afterEach(() => {
  vi.useRealTimers();
});

describe('reading release.json', () => {
  it('takes the file the build writes, published or local', () => {
    expect(parseRelease(`{"version":"0.1.0","commit":"${B}"}\n`)).toStrictEqual({ version: '0.1.0', commit: B });
    expect(parseRelease('{"version":"12.0.345","commit":null}')).toStrictEqual({ version: '12.0.345', commit: null });
  });

  it('ignores fields it does not know, and keeps none of them', () => {
    const r = parseRelease(`{"version":"0.1.0","commit":"${B}","date":"2026-12-19","notes":"<b>new</b>"}`);
    expect(r).toStrictEqual({ version: '0.1.0', commit: B });
  });

  it.each([
    ['an HTML page, as a 404 of the host', '<!DOCTYPE html><title>404</title><h1>File not found</h1>'],
    ['an array', `[{"version":"0.1.0","commit":"${B}"}]`],
    ['null', 'null'],
    ['a string', '"0.1.0"'],
    ['a number', '1'],
    ['nothing', ''],
    ['no version', `{"commit":"${B}"}`],
    ['no commit', '{"version":"0.1.0"}'],
    ['a version with a "v"', `{"version":"v0.1.0","commit":"${B}"}`],
    ['a version of two numbers', `{"version":"0.1","commit":"${B}"}`],
    ['a version that is a number', `{"version":1,"commit":"${B}"}`],
    ['a version past 32 characters', `{"version":"${'1'.repeat(15)}.${'2'.repeat(15)}.333","commit":"${B}"}`],
    ['a version with a line break', `{"version":"0.1.0\\n","commit":"${B}"}`],
    ['an upper-case commit', `{"version":"0.1.0","commit":"${B.toUpperCase()}"}`],
    ['a commit of 41 digits', `{"version":"0.1.0","commit":"${B}0"}`],
    ['a commit of 39 digits', `{"version":"0.1.0","commit":"${B.slice(1)}"}`],
    ['a short commit', '{"version":"0.1.0","commit":"3f9c2ab"}'],
    ['a commit that is a number', '{"version":"0.1.0","commit":1}'],
    ['the fields only on its prototype', `{"__proto__":{"version":"0.1.0","commit":"${B}"}}`],
    ['a megabyte', `{"version":"0.1.0","commit":"${B}","pad":"${'x'.repeat(1_000_000)}"}`],
  ])('refuses %s', (_why, text) => {
    expect(parseRelease(text)).toBeNull();
  });

  it('refuses anything over 1 KB before it is parsed, counted in bytes', () => {
    const parse = vi.spyOn(JSON, 'parse');
    const pad = (n: number): string => `{"version":"0.1.0","commit":null,"p":"${'é'.repeat(n)}"}`;
    const fits = pad(Math.floor((MAX_BYTES - 40) / 2));
    expect(new TextEncoder().encode(fits).length).toBeLessThanOrEqual(MAX_BYTES);
    expect(parseRelease(fits)).not.toBeNull();
    parse.mockClear();
    /* fewer than 1024 characters, more than 1024 bytes */
    const over = pad(600);
    expect(over.length).toBeLessThan(MAX_BYTES);
    expect(parseRelease(over)).toBeNull();
    expect(parse).not.toHaveBeenCalled();
    parse.mockRestore();
  });

  it('gives back a release that matches the patterns, or nothing, whatever the text', () => {
    fc.assert(fc.property(fc.oneof(fc.string(), fc.json(), fc.record({ version: fc.string(), commit: fc.oneof(fc.string(), fc.constant(null)) }).map(o => JSON.stringify(o))), text => {
      const r = parseRelease(text);
      if (r === null) return;
      expect(Object.keys(r).sort()).toEqual(['commit', 'version']);
      expect(r.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(r.commit === null || /^[0-9a-f]{40}$/.test(r.commit)).toBe(true);
    }));
  });

  it('reads back every release the build can write', () => {
    const hex = fc.integer({ min: 0, max: 15 }).map(n => n.toString(16));
    const release = fc.record({
      version: fc.tuple(fc.nat(9999), fc.nat(9999), fc.nat(9999)).map(n => n.join('.')),
      commit: fc.oneof(fc.constant(null), fc.array(hex, { minLength: 40, maxLength: 40 }).map(a => a.join(''))),
    });
    fc.assert(fc.property(release, r => { expect(parseRelease(JSON.stringify(r) + '\n')).toStrictEqual({ version: r.version, commit: r.commit }); }));
  });
});

describe('comparing releases', () => {
  it('offers another published build, a later one or a step back', () => {
    expect(isNewer(running, { version: '0.4.0', commit: B })).toBe(true);
    expect(isNewer(running, { version: '0.3.9', commit: B })).toBe(true);
  });

  it('offers nothing for the same build, a live local build, or to a local build', () => {
    expect(isNewer(running, { version: '0.5.0', commit: A })).toBe(false);
    expect(isNewer(running, { version: '0.5.0', commit: null })).toBe(false);
    expect(isNewer({ version: '0.4.0', commit: null }, { version: '0.4.0', commit: B })).toBe(false);
  });

  it('keeps on the device only a full commit', () => {
    expect([isCommit(A), isCommit(B), isCommit(B.toUpperCase()), isCommit(B + '0'), isCommit(null), isCommit(7)]).toEqual([true, true, false, false, false, false]);
    expect(shortCommit(B)).toBe('0123456');
  });
});

describe('the request for release.json', () => {
  it('goes past the browser\'s cache, with no cookie, no referrer, no redirect, to a constant address (SEC-036)', () => {
    expect(RELEASE_REQUEST).toStrictEqual({ cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
    expect(Object.isFrozen(RELEASE_REQUEST)).toBe(true);
    expect(RELEASE_PATH).toBe('release.json');
    expect(releaseUrl(ROOT)).toBe(ROOT + 'release.json');
    expect(new URL(releaseUrl(ROOT)).search).toBe('');
  });

  it('is asked with those options and an end, and answers the release', async () => {
    const ask = vi.fn<Fetcher>(() => Promise.resolve(new Response(`{"version":"0.4.0","commit":"${B}"}`)));
    expect(await askRelease(ROOT, ask)).toStrictEqual({ version: '0.4.0', commit: B });
    const [url, init] = ask.mock.calls[0]!;
    expect(url).toBe(ROOT + 'release.json');
    expect({ ...init, signal: undefined }).toStrictEqual({ ...RELEASE_REQUEST, signal: undefined });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('counts a failure of any kind as no answer', async () => {
    const answers: (() => Promise<Response>)[] = [
      () => Promise.resolve(new Response('<h1>File not found</h1>', { status: 404 })),
      () => Promise.resolve(new Response('not json')),
      () => Promise.resolve(new Response(null)),
      () => Promise.resolve(new Response('x'.repeat(MAX_BYTES + 1))),
      () => Promise.reject(new TypeError('offline')),
    ];
    for (const a of answers) expect(await askRelease(ROOT, a)).toBeNull();
  });

  it('gives up after its time, as no answer', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const ask: Fetcher = (_u, init) => new Promise((_r, reject) => {
      signal = init.signal ?? undefined;
      signal?.addEventListener('abort', () => { reject(new Error('aborted')); });
    });
    const answer = askRelease(ROOT, ask);
    await vi.advanceTimersByTimeAsync(CHECK_WAIT);
    expect(await answer).toBeNull();
    expect(signal?.aborted).toBe(true);
  });

  it('reads at most the cap of a body, and stops reading a longer one', async () => {
    expect(await readCapped(new Response('{"a":1}'), MAX_BYTES)).toBe('{"a":1}');
    expect(await readCapped(new Response(null), MAX_BYTES)).toBeNull();
    let pulled = 0;
    const endless = new ReadableStream<Uint8Array>({
      pull(c) { pulled++; c.enqueue(new Uint8Array(512)); },
    });
    expect(await readCapped(new Response(endless), MAX_BYTES)).toBeNull();
    expect(pulled).toBeLessThan(6);
  });

  it('gives a longer body up as no answer even when its stream will not be cancelled', async () => {
    let cancelled = 0;
    const stubborn = new ReadableStream<Uint8Array>({
      pull(c) { c.enqueue(new Uint8Array(MAX_BYTES + 1)); },
      cancel() { cancelled++; throw new Error('will not stop'); },
    });
    expect(await readCapped(new Response(stubborn), MAX_BYTES)).toBeNull();
    expect(cancelled).toBe(1);
  });

  it('is asked at most once a minute, and hourly', () => {
    expect([MINUTE, HOUR]).toEqual([60_000, 3_600_000]);
    expect(due(null, 0)).toBe(true);
    expect(due(1_000, 1_000 + MINUTE - 1)).toBe(false);
    expect(due(1_000, 1_000 + MINUTE)).toBe(true);
  });
});

describe('what settings says', () => {
  it('starts with nothing asked for a local build or a page from a file', () => {
    expect(firstStatus({ version: '0.4.0', commit: null }, true)).toBe('local');
    expect(firstStatus({ version: '0.4.0', commit: null }, false)).toBe('local');
    expect(firstStatus(running, false)).toBe('file');
    expect(firstStatus(running, true)).toBe('waiting');
  });

  it('follows each answer, and no answer never takes away a release already found', () => {
    const newer: Release = { version: '0.4.0', commit: B };
    expect(nextStatus('waiting', running, running, true)).toBe('current');
    expect(nextStatus('waiting', running, newer, true)).toBe('ready');
    expect(nextStatus('ready', running, running, true)).toBe('current');
    expect(nextStatus('waiting', running, null, true)).toBe('failed');
    expect(nextStatus('current', running, null, false)).toBe('offline');
    expect(nextStatus('ready', running, null, false)).toBe('ready');
    expect(nextStatus('ready', running, null, true)).toBe('ready');
  });
});

describe('Refresh', () => {
  const PAGE = ROOT + 'english/tenses.html';

  it('fetches again the page and its own scripts and sheets, once each, none from elsewhere, at most twenty', () => {
    expect(pageFiles(PAGE + '#past-simple', [ROOT + 'assets/shell.js', ROOT + 'english/tenses.js', ROOT + 'assets/site.css', ROOT + 'assets/shell.js',
      'https://owner.test/other-site/x.js', 'https://elsewhere.test/visual-grammar/x.js', 'not a url'], ROOT))
      .toEqual([PAGE, ROOT + 'assets/shell.js', ROOT + 'english/tenses.js', ROOT + 'assets/site.css']);
    const many = Array.from({ length: 30 }, (_, i) => `${ROOT}s${i}.js`);
    expect(pageFiles(PAGE, many, ROOT)).toHaveLength(REFETCH_MAX);
    expect(REFETCH_MAX).toBe(20);
  });

  it('asks for each file past the browser\'s cache and reads it whole, ignoring failures', async () => {
    expect(REFETCH_REQUEST).toStrictEqual({ cache: 'reload', referrerPolicy: 'no-referrer' });
    const read: string[] = [];
    const ask = vi.fn<Fetcher>((u, init) => {
      expect(init.cache).toBe('reload');
      if (u.endsWith('bad.js')) return Promise.reject(new Error('gone'));
      return Promise.resolve(new Response(new ReadableStream({ start(c) { c.enqueue(new Uint8Array([1])); c.close(); read.push(u); } })));
    });
    await refetch([PAGE, ROOT + 'bad.js', ROOT + 'assets/shell.js'], ask);
    expect(ask).toHaveBeenCalledTimes(3);
    expect(read).toEqual([PAGE, ROOT + 'assets/shell.js']);
  });

  it('stops waiting for the files after ten seconds', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const ask: Fetcher = (_u, init) => { signal = init.signal ?? undefined; return new Promise(() => undefined); };
    let done = false;
    void refetch([PAGE], ask).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(REFRESH_WAIT - 1);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
    expect(signal?.aborted).toBe(true);
  });

  it('waits until no worker is installing or waiting, at most ten seconds', async () => {
    vi.useFakeTimers();
    const reg = { scope: ROOT, installing: {} as object | null, waiting: null as object | null, update: () => Promise.resolve() };
    let done = false;
    void settle(reg).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(300);
    expect(done).toBe(false);
    reg.installing = null;
    reg.waiting = {};
    await vi.advanceTimersByTimeAsync(300);
    expect(done).toBe(false);
    reg.waiting = null;
    await vi.advanceTimersByTimeAsync(100);
    expect(done).toBe(true);
    const stuck = { ...reg, installing: {} };
    let gaveUp = false;
    void settle(stuck).then(() => { gaveUp = true; });
    await vi.advanceTimersByTimeAsync(REFRESH_WAIT);
    expect(gaveUp).toBe(true);
  });

  it('updates the site\'s worker, fetches the files again, then loads the page, in that order', async () => {
    const steps: string[] = [];
    const reg: Registration = { scope: ROOT, installing: null, waiting: null, update: () => { steps.push('update'); return Promise.resolve(); } };
    await refresh({
      root: ROOT,
      registration: () => Promise.resolve(reg),
      files: [PAGE],
      ask: u => { steps.push('fetch ' + u); return Promise.resolve(new Response('')); },
      reload: () => steps.push('reload'),
    });
    expect(steps).toEqual(['update', 'fetch ' + PAGE, 'reload']);
  });

  it('updates no worker of another scope, and loads the page whatever fails', async () => {
    const update = vi.fn(() => Promise.resolve());
    const reload = vi.fn();
    const ask: Fetcher = () => Promise.reject(new Error('offline'));
    await refresh({ root: ROOT, registration: () => Promise.resolve({ scope: 'https://owner.test/', installing: null, waiting: null, update }), files: [PAGE], ask, reload });
    expect(update).not.toHaveBeenCalled();
    await refresh({ root: ROOT, registration: () => Promise.reject(new Error('no worker here')), files: [PAGE], ask, reload });
    await refresh({ root: ROOT, registration: () => Promise.resolve(undefined), files: [], ask, reload });
    const failing: Registration = { scope: ROOT, installing: null, waiting: null, update: () => Promise.reject(new Error('404')) };
    await refresh({ root: ROOT, registration: () => Promise.resolve(failing), files: [PAGE], ask, reload });
    expect(reload).toHaveBeenCalledTimes(4);
  });
});
