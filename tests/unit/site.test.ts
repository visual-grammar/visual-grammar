import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { SITE, type Site } from '../../src/site-data.ts';
import { findKey, findLanguage, findTopic, isLocalPath, matches, pagesOf, progress, validateSite, wantsSearch } from '../../src/shell/site.ts';
import { SRC, read } from '../helpers/repo.ts';

const copy = (): Site => structuredClone(SITE);
const en = (s: Site) => s.languages[0]!;

describe('the site map as written', () => {
  it('keeps every rule', () => {
    expect(validateSite(SITE)).toEqual([]);
  });

  it('has English and Arabic, each with the four topics of the first request', () => {
    expect(SITE.languages.map(l => l.code)).toEqual(['en', 'ar']);
    for (const l of SITE.languages) {
      expect(l.topics.map(t => t.id)).toEqual(['tenses', 'prepositions', 'quantity', 'conjunctions']);
    }
  });

  it('names only pages that exist, each with its language page', () => {
    for (const p of pagesOf(SITE)) expect(existsSync(join(SRC, p)), p).toBe(true);
  });

  it('has a script beside every topic page', () => {
    for (const l of SITE.languages) {
      for (const t of l.topics) {
        if (t.href) expect(existsSync(join(SRC, t.href.replace(/\.html$/, '.ts'))), t.href).toBe(true);
      }
    }
  });

  it('is what each page says it is on its shell tag', () => {
    const tag = (p: string): string => /<script src="[^"]*assets\/shell\.js"([^>]*)><\/script>/.exec(read('src', p))?.[1] ?? 'no tag';
    expect(tag('index.html').trim()).toBe('data-page="home"');
    for (const l of SITE.languages) {
      expect(tag(l.path + 'index.html').trim()).toBe(`data-lang="${l.code}"`);
      for (const t of l.topics) {
        if (t.href) expect(tag(t.href).trim()).toBe(`data-lang="${l.code}" data-topic="${t.id}"`);
      }
    }
  });

  it('says it is a reference and not a course', () => {
    expect(SITE.why.text.join(' ')).toContain('It is a reference, not a course.');
  });

  it('keeps Arabic script out of English sentences, where it would wrap in a confusing order', () => {
    for (const l of SITE.languages) {
      for (const t of l.topics) expect(t.desc, `${l.code}/${t.id}`).not.toMatch(/[\u0600-\u06FF]/);
    }
  });
});

describe('the rules of a site map', () => {
  const broken: [string, (s: Site) => void, RegExp][] = [
    ['an empty name', s => { s.name = ' '; }, /name is empty/],
    ['no reason given', s => { s.why.text = []; }, /no paragraph/],
    ['a repository on another host', s => { s.repo = 'https://example.com/a/b'; }, /repo/],
    ['a repository over plain http', s => { s.repo = 'http://github.com/a/b'; }, /repo/],
    ['a search threshold of zero', s => { s.searchFrom = 0; }, /searchFrom/],
    ['no language', s => { s.languages = []; }, /no language/],
    ['a code that is no language tag', s => { en(s).code = 'English'; }, /not a language tag/],
    ['a code used twice', s => { s.languages[1]!.code = 'en'; }, /code is used twice/],
    ['a path without its slash', s => { en(s).path = 'english'; }, /not a folder name/],
    ['a path that climbs out', s => { en(s).path = '../english/'; }, /not a folder name/],
    ['a path used twice', s => { s.languages[1]!.path = 'english/'; }, /path is used twice/],
    ['a language without topics', s => { en(s).topics = []; }, /no topic/],
    ['a topic id with a space', s => { en(s).topics[0]!.id = 'the tenses'; }, /id is not/],
    ['a topic id used twice', s => { en(s).topics[1]!.id = 'tenses'; }, /id is used twice/],
    ['an empty description', s => { en(s).topics[0]!.desc = ''; }, /desc is empty/],
    ['an empty native title', s => { en(s).topics[0]!.native = ''; }, /native is empty/],
    ['an href on another host', s => { en(s).topics[0]!.href = 'https://example.com/tenses.html'; }, /leaves the site/],
    ['an href with a script scheme', s => { en(s).topics[0]!.href = 'javascript:alert(1)'; }, /leaves the site/],
    ['an href from the root of the host', s => { en(s).topics[0]!.href = '/english/tenses.html'; }, /leaves the site/],
    ['an href in another folder', s => { en(s).topics[0]!.href = 'arabic/tenses.html'; }, /href should be/],
    ['an href with another name', s => { en(s).topics[0]!.href = 'english/english-tenses.html'; }, /href should be/],
  ];
  it.each(broken)('refuses %s', (_name, breakIt, message) => {
    const s = copy();
    breakIt(s);
    expect(validateSite(s).join('\n')).toMatch(message);
  });

  it('accepts a GitHub repository address', () => {
    const s = copy();
    s.repo = 'https://github.com/someone/visual-grammar';
    expect(validateSite(s)).toEqual([]);
  });

  it('knows a path inside the site from one that leaves it', () => {
    for (const p of ['english/tenses.html', 'a/b/c.html', 'index.html']) expect(isLocalPath(p), p).toBe(true);
    for (const p of ['', '/a.html', '//host/a.html', 'https://host/a', 'data:text/html,x', 'a/../../b', '..', 'a\\b', 'a.html?x=1', 'a.html#x']) {
      expect(isLocalPath(p), p).toBe(false);
    }
  });
});

describe('reading the site map', () => {
  it('finds a language by its code and a topic by its id', () => {
    expect(findLanguage(SITE, 'ar')?.name).toBe('Arabic');
    for (const v of [null, undefined, '', 'EN', 'xx']) expect(findLanguage(SITE, v)).toBeNull();
    expect(findTopic(en(SITE), 'tenses')?.title).toBe('Tenses');
    expect(findTopic(en(SITE), 'nothing')).toBeNull();
    expect(findTopic(en(SITE), null)).toBeNull();
    expect(findTopic(null, 'tenses')).toBeNull();
  });

  it('counts what is ready', () => {
    const s = copy();
    expect(progress(en(s))).toBe('4 of 4 topics ready');
    delete en(s).topics[2]!.href;
    expect(progress(en(s))).toBe('3 of 4 topics ready');
    expect(progress(s.languages[1]!)).toBe('4 topics planned');
  });

  it('lists every page once, home first', () => {
    const pages = pagesOf(SITE);
    expect(pages[0]).toBe('index.html');
    expect(pages).toEqual(['index.html', 'english/index.html', 'english/tenses.html', 'english/prepositions.html', 'english/quantity.html', 'english/conjunctions.html', 'arabic/index.html']);
    expect(new Set(pages).size).toBe(pages.length);
  });

  it('wants a search only from the threshold up', () => {
    const s = copy();
    expect(wantsSearch(s)).toBe(false);
    s.searchFrom = 2;
    expect(wantsSearch(s)).toBe(true);
    s.searchFrom = 3;
    expect(wantsSearch(s)).toBe(false);
  });
});

describe('the language search', () => {
  const key = findKey(SITE.languages[1]!);

  it('looks in the English name, the native name and the code, whatever the case', () => {
    expect(key).toBe('arabic العربية ar');
    for (const q of ['arab', 'ARAB', ' Arabic ', 'عرب', 'ar']) expect(matches(key, q), q).toBe(true);
    expect(matches(key, 'zz')).toBe(false);
  });

  it('shows everything when nothing is typed (property)', () => {
    fc.assert(fc.property(fc.string(), fc.stringMatching(/^\s*$/), (k, blank) => matches(k, blank)));
  });

  it('finds any part of a key, in any case (property)', () => {
    fc.assert(fc.property(fc.string({ minLength: 1 }), fc.nat(), fc.nat(), (raw, a, b) => {
      const k = raw.toLowerCase();
      const i = a % k.length;
      const part = k.slice(i, i + 1 + (b % (k.length - i)));
      return matches(k, part) && matches(k, part.toUpperCase().toLowerCase());
    }));
  });
});
