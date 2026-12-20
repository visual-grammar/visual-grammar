/* The rule the browser tests' watch keeps on console errors (tests/e2e/fixtures.ts):
   every error fails a test, except Firefox's words for a load the site's worker had
   begun to answer when the page gave it up by going to another page (0.55). */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { cutOff, unexplained } from '../e2e/fixtures.ts';

const ROOT = 'http://127.0.0.1:4173/';
const WORKER = `${ROOT}sw.js`;
const ICON = `${ROOT}assets/icons/apple-touch-icon.png`;
const FAVICON = `${ROOT}assets/icons/icon-192.png`;

/** Firefox's error as Playwright gives it, in the words seen on 2026-12-19 and 2026-12-20. */
const words = (url: string, file = WORKER, line = 1): string =>
  `[JavaScript Error: "Failed to load ‘${url}’. A ServiceWorker intercepted the request and encountered an unexpected error." {file: "${file}" line: ${line}}]`;

describe('the watch on console errors', () => {
  it('forgives Firefox\'s words for a load the page gave up, at that address', () => {
    expect(unexplained({ errors: [words(ICON)], abandoned: [ICON] }, WORKER)).toEqual([]);
    expect(unexplained({ errors: [words(ICON, WORKER, 27)], abandoned: [ICON] }, WORKER)).toEqual([]);
  });

  it('fails a test on the same words for an address the page did not give up', () => {
    expect(unexplained({ errors: [words(ICON)], abandoned: [] }, WORKER)).toEqual([words(ICON)]);
    expect(unexplained({ errors: [words(ICON)], abandoned: [FAVICON] }, WORKER)).toEqual([words(ICON)]);
    expect(unexplained({ errors: [words(`${ICON}?v=2`)], abandoned: [ICON] }, WORKER)).toEqual([words(`${ICON}?v=2`)]);
    expect(unexplained({ errors: [words(ICON)], abandoned: [`${ICON}?v=2`] }, WORKER)).toEqual([words(ICON)]);
  });

  it('forgives one error for each load given up, and no more', () => {
    expect(unexplained({ errors: [words(ICON), words(ICON)], abandoned: [ICON] }, WORKER)).toEqual([words(ICON)]);
    expect(unexplained({ errors: [words(ICON), words(ICON)], abandoned: [ICON, ICON] }, WORKER)).toEqual([]);
  });

  it('fails a test on any other console error, beside a forgiven one or not', () => {
    const others = [
      'Uncaught TypeError: x is undefined',
      'blocked by the content security policy: img-src https://example.org/a.png',
      `[JavaScript Error: "Failed to load ‘${ICON}’. A ServiceWorker passed a promise to FetchEvent.respondWith() that rejected with ‘TypeError: NetworkError when attempting to fetch resource.’." {file: "${WORKER}" line: 1}]`,
      `[JavaScript Error: "Failed to load ‘${ICON}’. A ServiceWorker passed an Error Response to FetchEvent.respondWith(). This typically means the ServiceWorker performed an invalid fetch() call." {file: "${WORKER}" line: 1}]`,
    ];
    expect(unexplained({ errors: [others[0]!, words(ICON), ...others.slice(1)], abandoned: [ICON] }, WORKER)).toEqual(others);
  });

  it('fails a test on the same words from another worker or another script', () => {
    for (const file of ['http://127.0.0.1:9999/sw.js', `${ROOT}assets/shell.js`, `${ROOT}english/sw.js`]) {
      expect(unexplained({ errors: [words(ICON, file)], abandoned: [ICON] }, WORKER)).toEqual([words(ICON, file)]);
    }
  });

  it('fails a test on the words with anything changed, added or left out', () => {
    const exact = words(ICON);
    const near = [
      exact.replace('unexpected error.', 'unexpected error'),
      exact.replace('‘', "'"),
      exact.replace('line: 1', 'line: one'),
      exact.replace('line: 1', 'line: '),
      exact + ' and more',
      ' ' + exact,
      exact.slice(0, -1),
      exact.replace('[JavaScript Error: ', '[JavaScript Warning: '),
      `Failed to load ‘${ICON}’. A ServiceWorker intercepted the request and encountered an unexpected error.`,
    ];
    for (const e of near) expect(cutOff(e, ICON, WORKER), e).toBe(false);
    expect(cutOff(exact, ICON, WORKER)).toBe(true);
  });

  /* Each error is drawn with what it is: Firefox's words for an address of a small pool,
     or any text. What is left must be the errors in order, less, for each load given up,
     the first of Firefox's words for its address still there. */
  it('for any errors and any loads given up, forgives only Firefox\'s words for those loads, once each (property)', () => {
    const pool = [ICON, FAVICON, `${ROOT}index.html`, `${ROOT}assets/icons/icon-192.png?x`];
    const address = fc.constantFrom(...pool);
    const error = fc.oneof(
      fc.record({ text: fc.string(), url: fc.constant(null) }),
      fc.tuple(address, fc.nat({ max: 5000 })).map(([url, line]) => ({ text: words(url, WORKER, line), url })),
      fc.tuple(address, fc.constantFrom(`${ROOT}assets/shell.js`, 'http://127.0.0.1:1/sw.js')).map(([url, file]) => ({ text: words(url, file), url: null })),
    );
    fc.assert(fc.property(fc.array(error, { maxLength: 8 }), fc.array(address, { maxLength: 6 }), (drawn, abandoned) => {
      const left = [...drawn];
      for (const url of abandoned) {
        const i = left.findIndex(e => e.url === url);
        if (i >= 0) left.splice(i, 1);
      }
      expect(unexplained({ errors: drawn.map(e => e.text), abandoned }, WORKER)).toEqual(left.map(e => e.text));
    }));
  });
});
