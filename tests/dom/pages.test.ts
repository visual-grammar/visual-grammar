// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SITE, type Site } from '../../src/site-data.ts';
import { renderHome, renderLanguage, type PageTools } from '../../src/shell/pages.ts';

const tools: PageTools = {
  to: p => 'https://site.test/' + p,
  langHref: l => 'https://site.test/' + l.path + 'index.html',
  installButton: cls => Object.assign(document.createElement('button'), { className: cls, textContent: 'Install as an app' }),
};
const copy = (): Site => structuredClone(SITE);
/** The site before its English quantity page: a language with a topic planned among those that are ready. */
const before = (): Site => { const s = copy(); delete s.languages[0]!.topics[2]!.href; return s; };
let app: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  app = document.getElementById('app')!;
});
const texts = (sel: string): string[] => [...app.querySelectorAll(sel)].map(e => e.textContent.trim());

/** WCAG's contrast ratio of two colours written #rrggbb. */
function contrast(a: string, b: string): number {
  const lum = (h: string): number => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
      .map(s => s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  if (![a, b].every(c => /^#[0-9a-f]{6}$/i.test(c))) throw new Error(`not #rrggbb: ${a}, ${b}`);
  const [hi = 0, lo = 0] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('the home page', () => {
  it('states the aim before it lists anything', () => {
    renderHome(app, SITE, tools);
    expect(texts('h1')).toEqual(['Grammar you can see']);
    expect(app.querySelector('.lead')?.textContent).toBe(SITE.intro);
    expect(texts('.why h2')).toEqual(['Why pictures']);
    expect(texts('.why p')).toEqual(SITE.why.text);
    const order = [...app.children].map(c => c.className || c.getAttribute('aria-labelledby'));
    expect(order).toEqual(['hero', 'why', 'langs-h']);
  });

  it('has a card for each language, named in the language itself, linking to its page', () => {
    renderHome(app, SITE, tools);
    const cards = [...app.querySelectorAll('.lang-card')];
    expect(cards).toHaveLength(2);
    const ar = cards[1]!;
    const name = ar.querySelector('h3 a span')!;
    expect([name.textContent, name.getAttribute('lang'), name.getAttribute('dir')]).toEqual(['العربية', 'ar', 'auto']);
    expect(ar.querySelector('h3 a')?.getAttribute('href')).toBe('https://site.test/arabic/index.html');
    expect(ar.querySelector('.meta')?.textContent).toBe('Arabic · 4 topics planned');
    expect(cards[0]!.querySelector('.meta')?.textContent).toBe('4 of 4 topics ready');
  });

  it('links a topic that exists and marks the others as planned', () => {
    renderHome(app, before(), tools);
    const en = app.querySelector('.lang-card')!;
    const lines = [...en.querySelectorAll('.tlist li')];
    expect(lines).toHaveLength(4);
    const ready = lines.filter(li => li.querySelector('a')), planned = lines.filter(li => !li.querySelector('a'));
    expect(ready.map(li => li.querySelector('a')?.getAttribute('href'))).toEqual(['tenses', 'prepositions', 'conjunctions'].map(t => `https://site.test/english/${t}.html`));
    expect(ready.some(li => li.className === 'planned' || li.querySelector('.tag'))).toBe(false);
    /* Quantity, the third of the four */
    expect(planned.map(li => [lines.indexOf(li), li.className, li.querySelector('.tag')?.textContent])).toEqual([[2, 'planned', 'planned']]);
  });

  it('labels each section for a screen reader', () => {
    renderHome(app, SITE, tools);
    for (const sec of app.querySelectorAll('section')) {
      expect(app.querySelector('#' + sec.getAttribute('aria-labelledby')!)?.tagName).toBe('H2');
    }
  });

  it('carries the install button and no search while the list is short', () => {
    renderHome(app, SITE, tools);
    expect(app.querySelector('.hero button.install')?.textContent).toBe('Install as an app');
    expect(app.querySelector('.search')).toBeNull();
    expect(app.querySelector<HTMLElement>('.none')?.hidden).toBe(true);
  });

  it('shows "Contribute" only when the repository is set', () => {
    renderHome(app, SITE, tools);
    expect(app.querySelector('.add a')).toBeNull();
    const s = copy();
    s.repo = 'https://github.com/someone/visual-grammar';
    renderHome(app, s, tools);
    expect(app.querySelector('.add a')?.getAttribute('href')).toBe(s.repo);
  });

  describe('with a long list', () => {
    const type = (v: string): void => {
      const input = app.querySelector<HTMLInputElement>('.search')!;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const shown = (): string[] => [...app.querySelectorAll<HTMLElement>('.lang-card')].filter(c => !c.hidden).map(c => c.querySelector('h3')!.textContent);
    beforeEach(() => {
      const s = copy();
      s.searchFrom = 2;
      renderHome(app, s, tools);
    });

    it('has a labelled search box beside the heading', () => {
      const input = app.querySelector<HTMLInputElement>('.sec-head .search')!;
      expect([input.type, input.getAttribute('aria-label'), input.placeholder]).toEqual(['search', 'Find a language', 'Find a language']);
    });

    /* 1.3: its edge is the field's only sign, so a mark of 3:1 against the page. In --border it was
       1.18:1 in light and 1.49:1 in dark; in --ink-2 it is 5.45 and 7.17 (design.md, the home page) */
    it.each(['light', 'dark'])('edges its search box in secondary ink, 3:1 or more against the page, %s', theme => {
      const css = readFileSync(resolve(import.meta.dirname, '../../src/assets/site.css'), 'utf8');
      const style = document.createElement('style');
      style.textContent = css;
      document.head.append(style);
      document.documentElement.dataset.theme = theme;
      try {
        /* drawn again after the theme is set, so that nothing is read from before it */
        renderHome(app, Object.assign(copy(), { searchFrom: 2 }), tools);
        const input = app.querySelector<HTMLInputElement>('.search')!;
        const root = getComputedStyle(document.documentElement);
        const [edge, ink2, page] = [getComputedStyle(input).borderTopColor, root.getPropertyValue('--ink-2').trim(), root.getPropertyValue('--page').trim()];
        expect(edge).toBe(ink2);
        expect(getComputedStyle(input).borderTopStyle).toBe('solid');
        expect(contrast(ink2, page), `${ink2} on ${page}`).toBeGreaterThanOrEqual(3);
      } finally {
        style.remove();
        delete document.documentElement.dataset.theme;
      }
    });

    it('finds a language by its English or its own name', () => {
      type('arab');
      expect(shown()).toEqual(['العربية']);
      type('عرب');
      expect(shown()).toEqual(['العربية']);
      type('ENGL');
      expect(shown()).toEqual(['English']);
    });

    it('hides "Add a language" while searching and says when nothing matches', () => {
      const add = app.querySelector<HTMLElement>('.add')!;
      const none = app.querySelector<HTMLElement>('.none')!;
      type('zz');
      expect(shown()).toEqual([]);
      expect([add.hidden, none.hidden]).toEqual([true, false]);
      expect(none.textContent).toBe('No language matches.');
      type('  ');
      expect(shown()).toEqual(['English', 'العربية']);
      expect([add.hidden, none.hidden]).toEqual([false, true]);
    });
  });

  it('shows whatever the site map says as text, never as markup', () => {
    const evil = '<img src=x onerror="window.pwned=1"><script>window.pwned=1</script>';
    const s = copy();
    s.tagline = s.intro = s.why.title = evil;
    s.why.text = [evil];
    for (const l of s.languages) {
      l.name = l.native = l.blurb = evil;
      for (const t of l.topics) { t.title = t.desc = evil; t.native = evil; }
    }
    const spy = vi.fn();
    Object.defineProperty(window, 'pwned', { set: spy, configurable: true });
    renderHome(app, s, tools);
    renderLanguage(document.body.appendChild(document.createElement('div')), s.languages[0]!, tools);
    expect(document.querySelectorAll('img, script')).toHaveLength(0);
    expect(app.querySelector('h1')?.textContent).toBe(evil);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('a language page', () => {
  it('heads with the language, and its own name when that differs', () => {
    renderLanguage(app, SITE.languages[1]!, tools);
    expect(app.querySelector('h1')?.firstChild?.textContent).toBe('Arabic');
    const native = app.querySelector('h1 .native')!;
    expect([native.textContent, native.getAttribute('lang')]).toEqual(['العربية', 'ar']);
    expect(app.querySelector('.lead')?.textContent).toBe(SITE.languages[1]!.blurb);

    renderLanguage(app, SITE.languages[0]!, tools);
    expect(app.querySelector('h1')?.textContent).toBe('English');
    expect(app.querySelector('h1 .native')).toBeNull();
  });

  it('says how much is ready', () => {
    renderLanguage(app, SITE.languages[0]!, tools);
    expect(texts('h2')).toEqual(['Topics · 4 of 4 topics ready']);
  });

  it('makes a ready topic one link and a planned topic no link', () => {
    renderLanguage(app, before().languages[0]!, tools);
    const cards = [...app.querySelectorAll('.card.topic')];
    expect(cards.map(c => c.tagName)).toEqual(['A', 'A', 'DIV', 'A']);
    const ready = cards.filter(c => c.tagName === 'A'), planned = cards.filter(c => c.tagName === 'DIV');
    expect(ready.map(c => c.getAttribute('href'))).toEqual(['tenses', 'prepositions', 'conjunctions'].map(t => `https://site.test/english/${t}.html`));
    expect(ready.map(c => c.querySelector('.more')?.textContent)).toEqual(['Open →', 'Open →', 'Open →']);
    expect(planned.map(c => [c.className, c.querySelector('.tag')?.textContent])).toEqual([['card topic planned', 'Planned']]);
    expect(cards.every(c => c.querySelector('h3') && c.querySelector('p') && c.querySelector('.badge'))).toBe(true);
  });

  it('puts a topic\'s own-language title beside the English one', () => {
    renderLanguage(app, SITE.languages[1]!, tools);
    const h3 = app.querySelector('.card.topic h3')!;
    expect(h3.firstChild?.textContent).toBe('Tenses');
    expect(h3.querySelector('.native')?.textContent).toBe('أزمنة الفعل');
  });
});
