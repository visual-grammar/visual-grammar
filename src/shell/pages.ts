/* The two generated pages, home and language (styled by assets/site.css). */
import type { Language, Site, Topic } from '../site-data.ts';
import { glyph, h, nativeSpan } from './dom.ts';
import { findKey, matches, progress, wantsSearch } from './site.ts';

export interface PageTools {
  /** The address of a path given from the site's root. */
  to(path: string): string;
  langHref(l: Language): string;
  /** A new "Install as an app" button; it shows itself when the browser offers the install. */
  installButton(cls: string): HTMLElement;
}

function topicLine(t: Topic, tools: PageTools): HTMLLIElement {
  const inner = [glyph(t), h('span', { text: t.title })];
  return t.href
    ? h('li', null, h('a', { href: tools.to(t.href) }, inner))
    : h('li', { class: 'planned' }, inner, h('span', { class: 'tag', text: 'planned' }));
}

export function renderHome(app: Element, site: Site, tools: PageTools): void {
  const cards = site.languages.map(l => {
    const card = h('article', { class: 'card lang-card' },
      h('h3', null, h('a', { class: 'stretch', href: tools.langHref(l) }, nativeSpan(l.native, l.code))),
      h('p', { class: 'meta', text: (l.native === l.name ? '' : l.name + ' · ') + progress(l) }),
      h('ul', { class: 'tlist' }, l.topics.map(t => topicLine(t, tools))),
      h('span', { class: 'more', 'aria-hidden': 'true', text: 'Open ' + l.name + ' →' }));
    card.dataset.find = findKey(l);
    return card;
  });
  const add = h('div', { class: 'card add' },
    h('h3', { text: 'Add a language' }),
    h('p', { text: 'Each topic is one page and its script, plus one line in the site map. If you know a language well, draw it.' }),
    site.repo ? h('a', { class: 'more', href: site.repo, text: 'Contribute on GitHub →' }) : null);

  /* the search appears once the list is long enough to need it */
  const none = h('p', { class: 'none', hidden: true, text: 'No language matches.' });
  let search: HTMLInputElement | null = null;
  if (wantsSearch(site)) {
    const input = h('input', {
      class: 'search', type: 'search', placeholder: 'Find a language',
      'aria-label': 'Find a language', autocomplete: 'off',
    });
    input.addEventListener('input', () => {
      let shown = 0;
      for (const c of cards) {
        c.hidden = !matches(c.dataset.find ?? '', input.value);
        if (!c.hidden) shown++;
      }
      add.hidden = input.value.trim() !== '';
      none.hidden = shown > 0;
    });
    search = input;
  }

  app.replaceChildren(
    h('header', { class: 'hero' },
      h('h1', { text: site.tagline }),
      h('p', { class: 'lead', text: site.intro }),
      tools.installButton('btn install')),
    h('section', { class: 'why', 'aria-labelledby': 'why-h' },
      h('h2', { id: 'why-h', text: site.why.title }),
      site.why.text.map(p => h('p', { text: p }))),
    h('section', { 'aria-labelledby': 'langs-h' },
      h('div', { class: 'sec-head' }, h('h2', { id: 'langs-h', text: 'Languages' }), search),
      h('div', { class: 'grid' }, cards, add),
      none));
}

export function renderLanguage(app: Element, lang: Language, tools: PageTools): void {
  const cards = lang.topics.map(t => {
    const body = [
      h('span', { class: 'badge' }, glyph(t, 22)),
      h('h3', null, t.title, t.native ? nativeSpan(t.native, lang.code, 'native') : null),
      h('p', { text: t.desc }),
      t.href ? h('span', { class: 'more', text: 'Open →' }) : h('span', { class: 'tag', text: 'Planned' }),
    ];
    return t.href
      ? h('a', { class: 'card topic', href: tools.to(t.href) }, body)
      : h('div', { class: 'card topic planned' }, body);
  });

  app.replaceChildren(
    h('header', { class: 'hero' },
      h('h1', null, lang.name, lang.native !== lang.name ? nativeSpan(lang.native, lang.code, 'native') : null),
      h('p', { class: 'lead', text: lang.blurb })),
    h('section', { 'aria-labelledby': 'topics-h' },
      h('h2', { id: 'topics-h', text: 'Topics · ' + progress(lang) }),
      h('div', { class: 'grid' }, cards)));
}
