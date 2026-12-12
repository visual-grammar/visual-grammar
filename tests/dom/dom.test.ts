// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { ICONS, glyph, h, hasIcon, icon, nativeSpan } from '../../src/shell/dom.ts';
import { readToc } from '../../src/shell/toc.ts';

describe('h, the element builder', () => {
  it('sets class, text and attributes', () => {
    const a = h('a', { class: 'item big', href: 'x.html', title: 'T', text: 'Go' });
    expect(a.tagName).toBe('A');
    expect(a.className).toBe('item big');
    expect(a.getAttribute('href')).toBe('x.html');
    expect(a.textContent).toBe('Go');
  });

  it('sets an empty attribute for true and nothing for null, undefined and false', () => {
    const b = h('button', { hidden: true, disabled: false, title: null, lang: undefined });
    expect(b.getAttribute('hidden')).toBe('');
    expect(b.getAttributeNames()).toEqual(['hidden']);
  });

  it('takes children nested to any depth and leaves out the empty ones', () => {
    const ul = h('ul', null, h('li', { text: 'a' }), [h('li', { text: 'b' }), [h('li', { text: 'c' }), null]], false, undefined, 'tail');
    expect([...ul.children].map(c => c.textContent)).toEqual(['a', 'b', 'c']);
    expect(ul.lastChild?.textContent).toBe('tail');
  });

  it('puts text in as text, never as markup', () => {
    const evil = '<img src=x onerror="alert(1)"><script>alert(2)</script>';
    const p = h('p', { text: evil, title: evil }, evil);
    expect(p.children).toHaveLength(0);
    expect(p.querySelector('img, script')).toBeNull();
    expect(p.title).toBe(evil);
    expect(p.textContent).toBe(evil + evil);
  });

  it('takes markup only through html', () => {
    expect(h('span', { html: '<b>x</b>' }).firstElementChild?.tagName).toBe('B');
  });
});

describe('icons', () => {
  it('draw every icon as one svg that is hidden from screen readers', () => {
    for (const id of Object.keys(ICONS)) {
      expect(hasIcon(id)).toBe(true);
      if (!hasIcon(id)) continue;
      const el = icon(id, 20);
      expect(el.getAttribute('aria-hidden')).toBe('true');
      const svg = el.querySelector('svg');
      expect(svg?.getAttribute('width')).toBe('20');
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
      expect(svg?.children.length).toBeGreaterThan(0);
    }
    expect(icon('sun').querySelector('svg')?.getAttribute('width')).toBe('18');
  });

  it('are plain shapes: no script, no link, no handler', () => {
    for (const body of Object.values(ICONS)) {
      expect(body).not.toMatch(/<script|href|\son\w+=|url\(/i);
      expect(body).toMatch(/^(<(path|circle|rect) [^<>]*\/>)+$/);
    }
  });

  it('do not take an inherited name for an icon', () => {
    for (const id of ['constructor', 'toString', '__proto__', 'hasOwnProperty', '']) expect(hasIcon(id)).toBe(false);
  });

  it('give a topic its icon, or its first letter when it has none', () => {
    expect(glyph({ id: 'tenses', title: 'Tenses' }).querySelector('svg')).not.toBeNull();
    const letter = glyph({ id: 'articles', title: 'Articles' });
    expect(letter.className).toBe('ico letter');
    expect(letter.textContent).toBe('A');
    expect(glyph({ id: 'constructor', title: 'Odd' }).textContent).toBe('O');
  });

  it('mark text in another language with its tag and let the browser find its direction', () => {
    const s = nativeSpan('العربية', 'ar', 'native');
    expect([s.lang, s.dir, s.className, s.textContent]).toEqual(['ar', 'auto', 'native', 'العربية']);
    expect(nativeSpan('x', 'en').hasAttribute('class')).toBe(false);
  });
});

describe('a page\'s sub-topics', () => {
  const page = (html: string): Document => {
    document.body.innerHTML = html;
    return document;
  };

  it('are its h2 and h3 with an id, in order, with their level', () => {
    const toc = readToc(page(`<main>
      <h1 id="top">Title</h1>
      <h2 id="a"> First </h2><h3 id="a1">Part</h3><h4 id="deep">Deep</h4>
      <h2 id="b">Second</h2></main>`));
    expect(toc.map(t => [t.id, t.text, t.level])).toEqual([['a', 'First', 2], ['a1', 'Part', 3], ['b', 'Second', 2]]);
    expect(toc[0]?.target.tagName).toBe('H2');
  });

  it('take the id of a section or article whose first heading it is, and scroll to that', () => {
    const toc = readToc(page(`<main>
      <section id="s1"><h2>One</h2><h3>not first</h3></section>
      <article id="past-simple"><h3>Past simple</h3></article>
      <section><h2>no id anywhere</h2></section></main>`));
    expect(toc.map(t => t.id)).toEqual(['s1', 'past-simple']);
    expect(toc.map(t => t.target.tagName)).toEqual(['SECTION', 'ARTICLE']);
  });

  it('leave out headings outside <main> and headings with no text', () => {
    const toc = readToc(page(`<header><h2 id="x">Outside</h2></header>
      <main><h2 id="a">A</h2><h2 id="empty">  </h2><h2 id="b">B</h2></main>`));
    expect(toc.map(t => t.id)).toEqual(['a', 'b']);
  });

  it('are read from the whole body when there is no <main>', () => {
    expect(readToc(page('<h2 id="a">A</h2><h2 id="b">B</h2>'))).toHaveLength(2);
  });

  it('are no list at all when there are fewer than two', () => {
    expect(readToc(page('<main><h2 id="only">Only</h2></main>'))).toEqual([]);
    expect(readToc(page('<main><p>nothing</p></main>'))).toEqual([]);
  });
});
