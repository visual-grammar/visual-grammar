// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SITE, type Site } from '../../src/site-data.ts';
import { renderHome, renderLanguage, type PageTools } from '../../src/shell/pages.ts';

const tools: PageTools = {
  to: p => 'https://site.test/' + p,
  langHref: l => 'https://site.test/' + l.path + 'index.html',
  installButton: cls => Object.assign(document.createElement('button'), { className: cls, textContent: 'Install as an app' }),
};
const copy = (): Site => structuredClone(SITE);
let app: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  app = document.getElementById('app')!;
});
const texts = (sel: string): string[] => [...app.querySelectorAll(sel)].map(e => e.textContent.trim());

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
    expect(cards[0]!.querySelector('.meta')?.textContent).toBe('1 of 4 topics ready');
  });

  it('links a topic that exists and marks the others as planned', () => {
    renderHome(app, SITE, tools);
    const en = app.querySelector('.lang-card')!;
    const lines = [...en.querySelectorAll('.tlist li')];
    expect(lines).toHaveLength(4);
    expect(lines[0]!.querySelector('a')?.getAttribute('href')).toBe('https://site.test/english/tenses.html');
    expect(lines.slice(1).every(li => li.className === 'planned' && !li.querySelector('a') && li.querySelector('.tag')?.textContent === 'planned')).toBe(true);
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
    expect(texts('h2')).toEqual(['Topics · 1 of 4 topics ready']);
  });

  it('makes a ready topic one link and a planned topic no link', () => {
    renderLanguage(app, SITE.languages[0]!, tools);
    const cards = [...app.querySelectorAll('.card.topic')];
    expect(cards.map(c => c.tagName)).toEqual(['A', 'DIV', 'DIV', 'DIV']);
    expect(cards[0]!.getAttribute('href')).toBe('https://site.test/english/tenses.html');
    expect(cards[0]!.querySelector('.more')?.textContent).toBe('Open →');
    expect(cards[1]!.className).toBe('card topic planned');
    expect(cards[1]!.querySelector('.tag')?.textContent).toBe('Planned');
    expect(cards.every(c => c.querySelector('h3') && c.querySelector('p') && c.querySelector('.badge'))).toBe(true);
  });

  it('puts a topic\'s own-language title beside the English one', () => {
    renderLanguage(app, SITE.languages[1]!, tools);
    const h3 = app.querySelector('.card.topic h3')!;
    expect(h3.firstChild?.textContent).toBe('Tenses');
    expect(h3.querySelector('.native')?.textContent).toBe('أزمنة الفعل');
  });
});
