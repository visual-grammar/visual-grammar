// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SITE, type Site } from '../../src/site-data.ts';
import type { Release } from '../../src/shell/release.ts';
import { startShell, type PageTag, type Shell } from '../../src/shell/shell.ts';

/* happy-dom gives the test a window with no layout. Its size and address are set here. */
interface TestWindow { happyDOM: { setViewport(v: { width: number; height: number }): void; setURL(u: string): void } }
const env = (window as unknown as TestWindow).happyDOM;

const TOPIC_BODY = `
  <nav data-vg-standalone><button id="theme">theme</button></nav>
  <main>
    <h1>English tenses</h1>
    <section id="overview"><h2>All twelve at a glance</h2></section>
    <section id="detail"><h2>The twelve tenses in detail</h2>
      <article id="past-simple"><h3>Past simple</h3></article>
      <article id="past-perfect"><h3>Past perfect</h3></article>
    </section>
  </main>`;
const BASE = 'http://site.test/vg/';
const tags: Record<'home' | 'lang' | 'topic', PageTag> = {
  home: { src: BASE + 'assets/shell.js', lang: null, topic: null, page: 'home' },
  lang: { src: BASE + 'assets/shell.js', lang: 'ar', topic: null, page: null },
  topic: { src: BASE + 'assets/shell.js', lang: 'en', topic: 'tenses', page: null },
};

/* a published release, as CI stamps it; a local build's commit is null */
const RELEASE: Release = { version: '1.2.3', commit: '3f9c2ab'.padEnd(40, '0') };
/* the commit of another build, which the site serves once it is published */
const NEWER = '0123456789abcdef0123456789abcdef01234567';

let shell: Shell | null = null;
function open(kind: keyof typeof tags, opts: { width?: number; site?: Site; body?: string; url?: string; release?: Release } = {}): ShadowRoot {
  env.setViewport({ width: opts.width ?? 1700, height: 900 });
  env.setURL(opts.url ?? BASE + (kind === 'home' ? 'index.html' : kind === 'lang' ? 'arabic/index.html' : 'english/tenses.html'));
  document.body.innerHTML = opts.body ?? (kind === 'topic' ? TOPIC_BODY : '<main id="app"></main>');
  shell = startShell(opts.site ?? SITE, tags[kind], opts.release ?? RELEASE);
  return shell.host!.shadowRoot!;
}
const root = document.documentElement;
const tick = (): Promise<void> => new Promise(r => setTimeout(r, 0));
const q = (s: ParentNode, sel: string): HTMLElement => {
  const el = s.querySelector<HTMLElement>(sel);
  if (!el) throw new Error('nothing matches ' + sel);
  return el;
};
const all = (s: ParentNode, sel: string): HTMLElement[] => [...s.querySelectorAll<HTMLElement>(sel)];
const segButton = (s: ShadowRoot, group: string, text: string): HTMLElement => {
  const b = all(s, `.seg[aria-label="${group}"] button`).find(x => x.textContent === text);
  if (!b) throw new Error(`no "${text}" in "${group}"`);
  return b;
};
const key = (k: string): void => { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); };

/* The site's release.json, as the shell's one request reads it: by default the
   running release, so every page here is up to date unless a test says otherwise. */
let live: () => Promise<Response>;
const asked = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() => live());
const serve = (r: Release): void => { live = () => Promise.resolve(new Response(JSON.stringify(r) + '\n')); };

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  delete root.dataset.tone;
  document.head.innerHTML = '';
  serve(RELEASE);
  asked.mockClear();
  vi.stubGlobal('fetch', asked);
});
afterEach(() => {
  shell?.dispose();
  shell = null;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('on every page', () => {
  it('draws one host with an open shadow root, first in <body>', () => {
    const s = open('home');
    expect(document.body.firstElementChild?.id).toBe('vg-shell');
    expect(document.querySelectorAll('#vg-shell')).toHaveLength(1);
    expect(s.mode).toBe('open');
    expect(root.classList.contains('vg-shell')).toBe(true);
  });

  it('keeps the release it was started as, a published one or a local build', () => {
    open('home');
    expect(shell?.release).toEqual(RELEASE);
    shell?.dispose();
    const local: Release = { version: '1.2.3', commit: null };
    open('home', { release: local });
    expect(shell?.release).toEqual(local);
  });

  it('has a top bar with the site\'s name linking home, the theme and settings', () => {
    const s = open('home');
    const brand = (q(s, '.bar .brand') as HTMLAnchorElement);
    expect([brand.textContent, brand.getAttribute('href')]).toEqual(['Visual Grammar', BASE + 'index.html']);
    expect(q(s, '.bar [aria-controls="settings"]').getAttribute('aria-label')).toBe('Settings');
    expect(all(s, '.bar button').map(b => b.getAttribute('aria-label'))).toEqual(['Theme: System', 'Settings']);
  });

  it('gives every button a name', () => {
    const s = open('topic');
    for (const b of all(s, 'button')) {
      expect(b.getAttribute('aria-label') ?? b.textContent, b.outerHTML).not.toBe('');
      expect(b.getAttribute('type')).toBe('button');
    }
  });

  it('adds the icons and the theme colour, and the manifest when the site is served', () => {
    open('home');
    expect(q(document.head, 'link[rel="icon"]').getAttribute('href')).toBe(BASE + 'assets/icons/icon-192.png');
    expect(q(document.head, 'link[rel="apple-touch-icon"]').getAttribute('href')).toBe(BASE + 'assets/icons/apple-touch-icon.png');
    expect(q(document.head, 'link[rel="manifest"]').getAttribute('href')).toBe(BASE + 'manifest.webmanifest');
    expect((q(document.head, 'meta[name="theme-color"]') as HTMLMetaElement).content).toMatch(/^#(f9f9f9|0b0b0b)$/);
  });

  it('adds no manifest when the page is opened from a folder', () => {
    open('home', { url: 'file:///C:/site/index.html' });
    expect(document.head.querySelector('link[rel="manifest"]')).toBeNull();
    expect(document.head.querySelector('link[rel="icon"]')).not.toBeNull();
  });

  it('makes room on the page with one small style', () => {
    open('home');
    const styles = all(document.head, 'style');
    expect(styles).toHaveLength(1);
    expect(styles[0]!.textContent).toContain('html.vg-shell body{margin-top:48px}');
  });

  it('waits for the page when it is loaded in <head>', () => {
    env.setURL(BASE + 'index.html');
    document.body.innerHTML = '<main id="app"></main>';
    const state = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    shell = startShell(SITE, tags.home, RELEASE);
    expect(shell.host).toBeNull();
    expect(root.classList.contains('vg-shell')).toBe(true);
    state.mockRestore();
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(shell.host?.id).toBe('vg-shell');
    expect(document.querySelectorAll('.lang-card')).toHaveLength(2);
  });

  it('takes itself away completely', () => {
    open('topic');
    shell?.dispose();
    expect(document.getElementById('vg-shell')).toBeNull();
    expect(document.head.children).toHaveLength(0);
    expect(root.classList.contains('vg-shell')).toBe(false);
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual([undefined, undefined]);
    expect(shell?.host).toBeNull();
    key('Escape');
  });
});

describe('the home page', () => {
  it('has no pane and fills itself from the site map', () => {
    const s = open('home');
    expect(s.querySelector('.left, .right, .crumbs')).toBeNull();
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual(['none', 'none']);
    expect(document.querySelectorAll('#app .lang-card')).toHaveLength(2);
    expect(s.querySelector('.seg[aria-label="Topics pane"], .seg[aria-label="On this page"]')).toBeNull();
  });

  it('does not fail on a page without the place to draw into', () => {
    expect(() => open('home', { body: '<p>bare</p>' })).not.toThrow();
  });
});

describe('a language page', () => {
  it('lists the language\'s topics in the left pane and draws its cards', () => {
    const s = open('lang');
    expect(q(s, '.left').getAttribute('aria-label')).toBe('Arabic topics');
    expect(all(s, '.left nav .label').map(e => e.textContent)).toEqual(['Overview', 'Tenses', 'Prepositions', 'Quantity', 'Conjunctions']);
    expect(q(s, '.left nav a.item').getAttribute('aria-current')).toBe('page');
    expect(all(s, '.left nav span.item')).toHaveLength(4);
    expect(all(s, '.left nav span.item .tag').every(t => t.textContent === 'planned')).toBe(true);
    expect(document.querySelectorAll('#app .card.topic')).toHaveLength(4);
    expect(s.querySelector('.right')).toBeNull();
  });

  it('offers every language, each in its own name, with the current one marked', () => {
    const s = open('lang');
    const chips = all(s, '.langs a');
    expect(chips.map(a => [a.textContent, a.getAttribute('lang'), a.getAttribute('aria-current')])).toEqual([['English', 'en', null], ['العربية', 'ar', 'true']]);
    expect(chips[0]!.getAttribute('href')).toBe(BASE + 'english/index.html');
  });

  it('shows the language in the bar\'s path', () => {
    const s = open('lang');
    expect(q(s, '.crumbs').className).toBe('crumbs solo');
    expect(q(s, '.crumbs a.lang').getAttribute('href')).toBe(BASE + 'arabic/index.html');
    expect(s.querySelector('.crumbs .here')).toBeNull();
  });

  it('warns about a language the site map does not have, and still draws the bar', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    env.setURL(BASE + 'x/index.html');
    document.body.innerHTML = '<main id="app"></main>';
    shell = startShell(SITE, { ...tags.lang, lang: 'xx' }, RELEASE);
    expect(warn).toHaveBeenCalledWith('shell: no language "xx" in the site map');
    expect(shell.host?.shadowRoot?.querySelector('.bar')).not.toBeNull();
    expect(shell.host?.shadowRoot?.querySelector('.left')).toBeNull();
  });
});

describe('a topic page, wide', () => {
  it('marks the topic as the current page and shows the path', () => {
    const s = open('topic');
    const current = all(s, '.left nav [aria-current="page"]');
    expect(current.map(a => a.textContent)).toEqual(['Tenses']);
    expect(current[0]!.getAttribute('href')).toBe(BASE + 'english/tenses.html');
    expect(q(s, '.crumbs').className).toBe('crumbs');
    expect(q(s, '.crumbs .here').textContent).toBe('Tenses');
  });

  it('lists the page\'s sub-topics on the right, parts under their section', () => {
    const s = open('topic');
    expect(all(s, '.toc a').map(a => [a.className, a.textContent, a.getAttribute('href')])).toEqual([
      ['l2', 'All twelve at a glance', '#overview'],
      ['l2', 'The twelve tenses in detail', '#detail'],
      ['l3', 'Past simple', '#past-simple'],
      ['l3', 'Past perfect', '#past-perfect']]);
    expect(q(s, '.right').getAttribute('aria-label')).toBe('On this page');
  });

  it('has no right pane on a page with fewer than two sub-topics', () => {
    const s = open('topic', { body: '<main><h2 id="only">Only</h2></main>' });
    expect(s.querySelector('.right')).toBeNull();
    expect(root.dataset.vgRight).toBe('none');
    expect(s.querySelector('[aria-controls="right"]')).toBeNull();
  });

  it('starts with both panes open where there is room, and the right one compact where there is less', () => {
    open('topic', { width: 1700 });
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual(['open', 'open']);
    shell?.dispose();
    open('topic', { width: 1400 });
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual(['open', 'compact']);
  });

  it('folds and opens the left pane from the bar and from the pane, and remembers', () => {
    const s = open('topic');
    const bar = q(s, '.bar [aria-controls="left"]');
    expect([bar.getAttribute('aria-label'), bar.getAttribute('aria-expanded')]).toEqual(['Compact the topics pane', 'true']);
    bar.click();
    expect([root.dataset.vgLeft, shell?.host?.dataset.left, localStorage.getItem('vg-left')]).toEqual(['compact', 'compact', 'compact']);
    expect([bar.getAttribute('aria-label'), bar.getAttribute('aria-expanded')]).toEqual(['Open the topics pane', 'false']);
    q(s, '.left .fold').click();
    expect([root.dataset.vgLeft, localStorage.getItem('vg-left')]).toEqual(['open', 'open']);
    expect(q(s, '.left .fold').getAttribute('aria-label')).toBe('Compact the topics pane');
  });

  it('hides the right pane completely and brings it back as it was', () => {
    const s = open('topic');
    const bar = q(s, '.bar [aria-controls="right"]');
    q(s, '.right .head button').click();
    expect(root.dataset.vgRight).toBe('compact');
    bar.click();
    expect([root.dataset.vgRight, localStorage.getItem('vg-right'), bar.getAttribute('aria-expanded')]).toEqual(['hidden', 'hidden', 'false']);
    expect(bar.getAttribute('aria-label')).toBe('Show “On this page”');
    bar.click();
    expect([root.dataset.vgRight, bar.getAttribute('aria-expanded')]).toEqual(['compact', 'true']);
    q(s, '.right .head button').click();
    expect(root.dataset.vgRight).toBe('open');
    expect(q(s, '.right .head button').getAttribute('aria-label')).toBe('Compact “On this page”');
  });

  /* 0.23: the rail's style once hid every span of the heading, the chevron's among them,
     and left an empty button in the tab order */
  it('keeps the chevron in the compact rail, where only the heading\'s words are put away, and opens again from it', () => {
    const s = open('topic');
    const fold = q(s, '.right .head button');
    fold.click();
    expect(root.dataset.vgRight).toBe('compact');
    const title = q(s, '.right .head .title');
    expect(title.textContent).toBe('On this page');
    expect(getComputedStyle(title).display).toBe('none');
    const ico = q(fold, '.ico');
    expect(ico.querySelector('svg')).not.toBeNull();
    expect(getComputedStyle(ico).display).toBe('inline-flex');
    expect(fold.getAttribute('aria-label')).toBe('Open “On this page”');
    fold.click();
    expect(root.dataset.vgRight).toBe('open');
    expect(getComputedStyle(q(s, '.right .head .title')).display).not.toBe('none');
  });

  /* 1.3: faded to half strength, a planned topic's icon was its only sign in the compact pane, and
     under 3:1 (design.md § The shell). The compact pane keeps what can be opened. */
  it('draws no planned topic in the compact pane, and lists each with its tag in the open pane and in a drawer', () => {
    /* happy-dom keeps an element's computed style once read, so each state is a shell of its own */
    const shown = (el: HTMLElement): boolean => getComputedStyle(el).display !== 'none';
    const planned = (s: ShadowRoot): HTMLElement[] => all(s, '.left nav span.item');
    /* the site before its English quantity page, so that one topic of the four is planned */
    const site = structuredClone(SITE);
    delete site.languages[0]!.topics[2]!.href;
    const fresh = (state: 'open' | 'compact', width: number): ShadowRoot => {
      shell?.dispose();
      localStorage.setItem('vg-left', state);
      const s = open('topic', { width, site });
      expect(shell?.host?.dataset.left).toBe(state);
      return s;
    };

    const opened = fresh('open', 1700);
    expect(planned(opened).map(p => [q(p, '.label').textContent, q(p, '.tag').textContent])).toEqual([['Quantity', 'planned']]);
    expect(planned(opened).flatMap(p => [shown(p), shown(q(p, '.label')), shown(q(p, '.tag'))]).every(Boolean), 'open').toBe(true);

    const compact = fresh('compact', 1700);
    /* still in the document, as the counts of the language page hold, but not drawn */
    expect(planned(compact)).toHaveLength(1);
    expect(planned(compact).map(shown), 'compact').toEqual([false]);
    /* what opens a page is drawn: the overview and the three topics that are ready, and the button that opens the pane again */
    expect(all(compact, '.left nav a.item').map(shown)).toEqual([true, true, true, true]);
    expect(shown(q(compact, '.left .fold'))).toBe(true);
    /* and nothing it hides could take the focus */
    expect(planned(compact).every(p => p.tabIndex < 0 && !p.querySelector('a, button, [tabindex]'))).toBe(true);

    /* a drawer, where the panes do not dock, lists them as the open pane does, whatever the stored state */
    const drawer = fresh('compact', 900);
    expect(planned(drawer).flatMap(p => [shown(p), shown(q(p, '.tag'))]).every(Boolean), 'in a drawer').toBe(true);
  });

  /* the hover's colour needs a real engine (tests/e2e/shell.spec.ts); its rule took the place of an
     !important here, so the colour at rest is held as well */
  it('writes "Compact" in secondary ink at rest, not in the ink of the topics above it', () => {
    const s = open('topic');
    expect([getComputedStyle(q(s, '.left .fold')).color, getComputedStyle(q(s, '.left .fold')).fontSize]).toEqual(['#666666', '13.5px']);
    expect(getComputedStyle(q(s, '.left nav a.item')).color).toBe('#191919');
  });

  it('starts as the reader left it', () => {
    localStorage.setItem('vg-left', 'compact');
    localStorage.setItem('vg-right', 'hidden');
    const s = open('topic');
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual(['compact', 'hidden']);
    q(s, '.bar [aria-controls="right"]').click();
    expect(root.dataset.vgRight).toBe('open');
  });

  it('never makes the panes inert while they are docked', () => {
    const s = open('topic');
    expect([q(s, '.left').inert, q(s, '.right').inert]).toEqual([false, false]);
  });

  it('tells the page before it moves to a sub-topic, then moves', () => {
    const s = open('topic');
    const heard: string[] = [];
    const listen = (e: Event): void => { heard.push((e as CustomEvent<{ id: string }>).detail.id); };
    document.addEventListener('vg:navigate', listen);
    const scrolled = vi.fn();
    document.getElementById('past-perfect')!.scrollIntoView = scrolled;
    const link = all(s, '.toc a')[3]!;
    link.click();
    expect(heard).toEqual(['past-perfect']);
    expect(location.hash).toBe('#past-perfect');
    expect(scrolled).not.toHaveBeenCalled();
    link.click();
    expect(heard).toEqual(['past-perfect', 'past-perfect']);
    expect(scrolled).toHaveBeenCalledOnce();
    document.removeEventListener('vg:navigate', listen);
  });

  it('marks the sub-topic the reader has scrolled to', async () => {
    const tops: Record<string, number> = { overview: -800, detail: -300, 'past-simple': 80, 'past-perfect': 80 };
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
      return (this.id in tops ? [{}] : []) as unknown as DOMRectList;
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return { top: tops[this.id] ?? 0 } as DOMRect;
    });
    const s = open('topic');
    const current = (): string[] => all(s, '.toc a[aria-current="location"]').map(a => a.textContent);
    expect(current()).toEqual(['Past simple']);
    Object.assign(tops, { 'past-simple': 900, 'past-perfect': 900 });
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('scroll'));
    await new Promise(r => requestAnimationFrame(r));
    await tick();
    expect(current()).toEqual(['The twelve tenses in detail']);
    Object.assign(tops, { detail: 500, overview: 500 });
    window.dispatchEvent(new Event('resize'));
    expect(current()).toEqual([]);
  });
});

describe('settings', () => {
  it('opens under its button with focus inside, and closes on Escape with focus back', () => {
    const s = open('topic');
    const gear = q(s, '[aria-controls="settings"]');
    const pop = q(s, '#settings');
    expect([pop.hidden, pop.getAttribute('role'), gear.getAttribute('aria-expanded')]).toEqual([true, 'dialog', 'false']);
    gear.click();
    expect([pop.hidden, gear.getAttribute('aria-expanded')]).toEqual([false, 'true']);
    expect(s.activeElement?.textContent).toBe('System');
    key('Escape');
    expect([pop.hidden, gear.getAttribute('aria-expanded')]).toEqual([true, 'false']);
    expect(s.activeElement).toBe(gear);
    gear.click();
    gear.click();
    expect(pop.hidden).toBe(true);
  });

  it('closes when the reader presses anywhere else, and not when they press inside', () => {
    const s = open('topic');
    const pop = q(s, '#settings');
    q(s, '[aria-controls="settings"]').click();
    pop.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect(pop.hidden).toBe(false);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect(pop.hidden).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    key('Enter');
    expect(pop.hidden).toBe(true);
  });

  it('has the groups a topic page needs, and fewer on the home page', () => {
    const groups = (s: ShadowRoot): string[] => all(s, '#settings h3').map(h => h.textContent);
    expect(groups(open('topic'))).toEqual(['Theme', 'Colour tone', 'Topics pane', 'On this page', 'App', 'Version']);
    shell?.dispose();
    expect(groups(open('home'))).toEqual(['Theme', 'Colour tone', 'App', 'Version']);
  });

  /* the style hides these where the panes are drawers (a browser test holds that); they stay in the document */
  it('keeps each pane\'s choice in a group of its own, its heading with it, at every width', () => {
    const docked = (s: ShadowRoot): string[][] => all(s, '#settings .docked').map(d =>
      [q(d, 'h3').textContent, q(d, '.seg').getAttribute('aria-label') ?? '']);
    expect(docked(open('topic'))).toEqual([['Topics pane', 'Topics pane'], ['On this page', 'On this page']]);
    shell?.dispose();
    expect(docked(open('topic', { width: 390 }))).toEqual([['Topics pane', 'Topics pane'], ['On this page', 'On this page']]);
    shell?.dispose();
    expect(docked(open('lang'))).toEqual([['Topics pane', 'Topics pane']]);
    shell?.dispose();
    expect(docked(open('home'))).toEqual([]);
  });

  it('sets the theme, on <html>, on the shell and in storage', async () => {
    const s = open('topic');
    segButton(s, 'Theme', 'Dark').click();
    await tick();
    expect([root.dataset.theme, shell?.host?.dataset.theme, localStorage.getItem('vg-theme')]).toEqual(['dark', 'dark', 'dark']);
    expect(segButton(s, 'Theme', 'Dark').getAttribute('aria-pressed')).toBe('true');
    expect(segButton(s, 'Theme', 'Light').getAttribute('aria-pressed')).toBe('false');
    expect((q(document.head, 'meta[name="theme-color"]') as HTMLMetaElement).content).toBe('#0b0b0b');
    segButton(s, 'Theme', 'System').click();
    await tick();
    expect([root.dataset.theme, shell?.host?.dataset.theme, localStorage.getItem('vg-theme')]).toEqual([undefined, undefined, null]);
  });

  it('steps the theme from the bar', async () => {
    const s = open('home');
    const b = all(s, '.bar button')[0]!;
    const seen: (string | null)[] = [];
    for (let i = 0; i < 3; i++) { b.click(); await tick(); seen.push(b.getAttribute('aria-label')); }
    expect(seen).toEqual(['Theme: Light', 'Theme: Dark', 'Theme: System']);
    expect(b.querySelector('svg')).not.toBeNull();
  });

  it('follows a page\'s own theme button', async () => {
    const s = open('topic');
    root.dataset.theme = 'light';
    await tick();
    expect([shell?.host?.dataset.theme, localStorage.getItem('vg-theme')]).toEqual(['light', 'light']);
    expect(segButton(s, 'Theme', 'Light').getAttribute('aria-pressed')).toBe('true');
    expect((q(document.head, 'meta[name="theme-color"]') as HTMLMetaElement).content).toBe('#f9f9f9');
  });

  it('offers seven tones and paints the chosen one on the chrome only', async () => {
    const s = open('topic');
    const tones = all(s, '.tones .tone');
    expect(tones.map(b => b.textContent)).toEqual(['Plain', 'Aurora', 'Slate teal', 'Nordic night', 'Ember', 'Forest', 'Graphite']);
    expect(tones[0]!.getAttribute('aria-pressed')).toBe('true');
    tones[4]!.click();
    await tick();
    const host = shell!.host!;
    expect([root.dataset.tone, host.dataset.tone, localStorage.getItem('vg-tone')]).toEqual(['ember', 'ember', 'ember']);
    expect(host.style.getPropertyValue('--c-color')).toBe('#2a1730');
    expect(host.style.getPropertyValue('--c-image')).toContain('gradient');
    expect((q(document.head, 'meta[name="theme-color"]') as HTMLMetaElement).content).toBe('#2a1730');
    expect(tones.map(b => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'false', 'true', 'false', 'false']);
    expect([q(s, '.bar').classList.contains('chrome'), q(s, '.left').classList.contains('chrome'), q(s, '.right').classList.contains('chrome')]).toEqual([true, true, false]);
    tones[0]!.click();
    await tick();
    expect([root.dataset.tone, host.dataset.tone, localStorage.getItem('vg-tone')]).toEqual([undefined, undefined, null]);
    expect(host.style.getPropertyValue('--c-color')).toBe('');
  });

  it('starts with the look the reader chose, and ignores a tone it does not know', () => {
    localStorage.setItem('vg-theme', 'dark');
    localStorage.setItem('vg-tone', 'forest');
    open('home');
    expect([root.dataset.theme, root.dataset.tone, shell?.host?.dataset.tone]).toEqual(['dark', 'forest', 'forest']);
    shell?.dispose();
    delete root.dataset.theme;
    delete root.dataset.tone;
    localStorage.setItem('vg-theme', 'purple');
    localStorage.setItem('vg-tone', 'url(https://elsewhere.test/x.png)');
    open('home');
    expect([root.dataset.theme, root.dataset.tone]).toEqual([undefined, undefined]);
    expect(shell?.host?.style.getPropertyValue('--c-image')).toBe('');
  });

  it('drops a tone set on <html> that is not one of its own', async () => {
    open('home');
    root.dataset.tone = 'neon';
    await tick();
    expect([shell?.host?.dataset.tone, localStorage.getItem('vg-tone')]).toEqual([undefined, null]);
  });

  it('sets each pane from settings too', () => {
    const s = open('topic');
    segButton(s, 'Topics pane', 'Compact').click();
    segButton(s, 'On this page', 'Hidden').click();
    expect([root.dataset.vgLeft, root.dataset.vgRight]).toEqual(['compact', 'hidden']);
    expect(segButton(s, 'On this page', 'Hidden').getAttribute('aria-pressed')).toBe('true');
    segButton(s, 'On this page', 'Compact').click();
    expect([root.dataset.vgRight, localStorage.getItem('vg-right')]).toEqual(['compact', 'compact']);
  });

  it('keeps nothing on the device but the four display choices, and the release whose notice was closed', async () => {
    serve({ version: '1.2.4', commit: NEWER });
    const s = open('topic');
    segButton(s, 'Theme', 'Dark').click();
    all(s, '.tones .tone')[1]!.click();
    segButton(s, 'Topics pane', 'Compact').click();
    segButton(s, 'On this page', 'Hidden').click();
    await tick();
    q(s, '.notice .x').click();
    expect(Object.keys(localStorage).sort()).toEqual(['vg-left', 'vg-release-closed', 'vg-right', 'vg-theme', 'vg-tone']);
    expect(localStorage.getItem('vg-release-closed')).toMatch(/^[0-9a-f]{40}$/);
    expect(document.cookie).toBe('');
  });

  it('shows "Contribute" when the repository is set', () => {
    expect(open('home').querySelector('#settings a.btn')).toBeNull();
    shell?.dispose();
    const site = structuredClone(SITE);
    site.repo = 'https://github.com/someone/visual-grammar';
    expect(q(open('home', { site }), '#settings a.btn').getAttribute('href')).toBe(site.repo);
  });
});

describe('narrow screens', () => {
  it('turns both panes into drawers that cannot be reached until opened', () => {
    const s = open('topic', { width: 820 });
    expect([q(s, '.left').inert, q(s, '.right').inert]).toEqual([true, true]);
    expect(q(s, '[aria-controls="left"]').getAttribute('aria-label')).toBe('Topics');
    expect(q(s, '[aria-controls="right"]').getAttribute('aria-label')).toBe('On this page');
    expect(q(s, '[aria-controls="left"]').getAttribute('aria-expanded')).toBe('false');
  });

  it('opens the left drawer with focus on its first link, and closes on Escape with focus back', () => {
    const s = open('topic', { width: 820 });
    const btn = q(s, '[aria-controls="left"]');
    btn.click();
    expect([shell?.host?.getAttribute('drawer'), q(s, '.left').inert, q(s, '.right').inert]).toEqual(['left', false, true]);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(s.activeElement?.textContent).toBe('English');
    key('Escape');
    expect([shell?.host?.hasAttribute('drawer'), q(s, '.left').inert]).toEqual([false, true]);
    expect(s.activeElement).toBe(btn);
    expect(localStorage.getItem('vg-left')).toBeNull();
  });

  it('opens one drawer at a time, and its button closes it again', () => {
    const s = open('topic', { width: 820 });
    q(s, '[aria-controls="left"]').click();
    q(s, '[aria-controls="right"]').click();
    expect([shell?.host?.getAttribute('drawer'), q(s, '.left').inert, q(s, '.right').inert]).toEqual(['right', true, false]);
    expect(s.activeElement?.textContent).toBe('All twelve at a glance');
    q(s, '[aria-controls="right"]').click();
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
    q(s, '[aria-controls="left"]').click();
    q(s, '[aria-controls="left"]').click();
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
  });

  it('closes a drawer when the dimmed page is pressed, or a sub-topic is chosen', () => {
    const s = open('topic', { width: 820 });
    q(s, '[aria-controls="left"]').click();
    q(s, '.backdrop').click();
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
    q(s, '[aria-controls="right"]').click();
    all(s, '.toc a')[0]!.click();
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
    expect(location.hash).toBe('#overview');
  });

  it('closes an open drawer when the window grows wide', () => {
    const s = open('topic', { width: 820 });
    q(s, '[aria-controls="left"]').click();
    env.setViewport({ width: 1700, height: 900 });
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
    expect(q(s, '.left').inert).toBe(false);
  });

  it('does nothing on Escape when nothing is open', () => {
    const s = open('topic', { width: 820 });
    key('Escape');
    expect(shell?.host?.hasAttribute('drawer')).toBe(false);
    expect(q(s, '#settings').hidden).toBe(true);
  });
});

describe('the app', () => {
  const offer = (choice: Promise<unknown> = Promise.resolve({ outcome: 'accepted' })): Event & { prompt: ReturnType<typeof vi.fn> } => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    return Object.assign(e, { prompt: vi.fn(() => Promise.resolve()), userChoice: choice });
  };

  it('shows "Install as an app" only once the browser offers it, and asks the browser on a click', async () => {
    const s = open('home');
    const onPage = (q(document, '#app .install') as HTMLButtonElement);
    const inSettings = (q(s, '#settings .stack button') as HTMLButtonElement);
    expect([onPage.hidden, inSettings.hidden, q(s, '#settings .note').hidden]).toEqual([true, true, false]);
    onPage.click();
    const e = offer();
    window.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
    expect([onPage.hidden, inSettings.hidden, q(s, '#settings .note').hidden]).toEqual([false, false, true]);
    onPage.click();
    await tick();
    expect(e.prompt).toHaveBeenCalledOnce();
    expect([onPage.hidden, inSettings.hidden]).toEqual([true, true]);
  });

  it('puts the button away when the reader dismisses the offer or the app is installed', async () => {
    const s = open('home');
    const b = (q(s, '#settings .stack button') as HTMLButtonElement);
    window.dispatchEvent(offer(Promise.reject(new Error('dismissed'))));
    b.click();
    await tick();
    expect(b.hidden).toBe(true);
    window.dispatchEvent(offer());
    expect(b.hidden).toBe(false);
    window.dispatchEvent(new Event('appinstalled'));
    expect(b.hidden).toBe(true);
  });

  it('says so inside the installed app', () => {
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, 'matchMedia').mockImplementation(query =>
      query.includes('display-mode') ? Object.defineProperty(real(query), 'matches', { value: true }) : real(query));
    const s = open('home');
    const notes = all(s, '#settings .note:not(.status)');
    expect(notes.map(n => n.hidden)).toEqual([true, false]);
    expect(notes[1]!.textContent).toBe('You are using the installed app.');
  });

  it('registers the site\'s own service worker, from the site\'s root, once the page has loaded', () => {
    const register = vi.fn(() => Promise.reject(new Error('refused')));
    Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true });
    try {
      open('topic');
      expect(register).not.toHaveBeenCalled();
      window.dispatchEvent(new Event('load'));
      expect(register).toHaveBeenCalledExactlyOnceWith(BASE + 'sw.js', { updateViaCache: 'none' });
    } finally {
      Reflect.deleteProperty(navigator, 'serviceWorker');
    }
  });

  it('registers no worker for a page opened from a folder', () => {
    const register = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true });
    try {
      open('home', { url: 'file:///C:/site/index.html' });
      window.dispatchEvent(new Event('load'));
      expect(register).not.toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(navigator, 'serviceWorker');
    }
  });
});

describe('the release (#25)', () => {
  const status = (s: ShadowRoot): string => q(s, '#settings .status').textContent;
  const notice = (s: ShadowRoot): HTMLElement => q(s, '.notice');
  const heard = (s: ShadowRoot): string => q(s, '[role="status"]').textContent;
  const setGo = (s: ShadowRoot): HTMLButtonElement => q(s, '#settings .stack:last-child button') as HTMLButtonElement;
  /* a click as a pointer makes it (detail 1), or as Enter or Space do (detail 0) */
  const press = (b: HTMLElement, detail = 1): void => { b.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail })); };
  const newer: Release = { version: '1.2.3', commit: NEWER };
  const withNav = (value: object): void => { Object.defineProperty(navigator, 'serviceWorker', { value, configurable: true }); };

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'serviceWorker');
    Reflect.deleteProperty(document, 'visibilityState');
    Reflect.deleteProperty(document, 'readyState');
  });

  it('shows the running release last in settings: the number, a hidden dot, the short commit', async () => {
    const s = open('topic');
    await tick();
    const line = q(s, '#settings .rel');
    expect(line.textContent).toBe('1.2.3 · commit 3f9c2ab');
    expect(all(line, '[dir="ltr"]').map(x => x.textContent)).toEqual(['1.2.3', '3f9c2ab']);
    expect(all(line, '[aria-hidden="true"]').map(x => x.textContent)).toEqual([' · ']);
    expect(line.previousElementSibling?.textContent).toBe('Version');
    expect(status(s)).toBe('Up to date.');
    expect(notice(s).hidden).toBe(true);
    /* Refresh is the last stop in settings, and hidden when there is nothing to fetch */
    expect(all(s, '#settings button').at(-1)).toBe(setGo(s));
    expect(setGo(s).hidden).toBe(true);
  });

  it('asks once, as the page is ready, for release.json under the site\'s root, past every cache, with no cookie or referrer', async () => {
    open('topic');
    await tick();
    expect(asked).toHaveBeenCalledOnce();
    const [url, init] = asked.mock.calls[0]!;
    expect(url).toBe(BASE + 'release.json');
    expect([init.cache, init.credentials, init.referrerPolicy, init.redirect]).toEqual(['no-store', 'omit', 'no-referrer', 'error']);
  });

  it('asks after the page\'s load when it starts before that', async () => {
    Object.defineProperty(document, 'readyState', { value: 'interactive', configurable: true });
    const s = open('home');
    await tick();
    expect(asked).not.toHaveBeenCalled();
    expect(status(s)).toBe('');
    window.dispatchEvent(new Event('load'));
    await tick();
    expect(asked).toHaveBeenCalledOnce();
    expect(status(s)).toBe('Up to date.');
  });

  it('keeps the status line empty until the first answer comes', async () => {
    live = () => new Promise(() => undefined);
    const s = open('home');
    await tick();
    expect(status(s)).toBe('');
    expect(q(s, '#settings .status').isConnected).toBe(true);
  });

  it('asks nothing in a local build, and says so', async () => {
    const s = open('topic', { release: { version: '1.2.3', commit: null } });
    window.dispatchEvent(new Event('load'));
    await tick();
    expect(q(s, '#settings .rel').textContent).toBe('1.2.3 · local build');
    expect(status(s)).toBe('A local build, not a release: nothing to check.');
    expect(asked).not.toHaveBeenCalled();
  });

  it('asks nothing from a page opened from a file, and says so', async () => {
    const s = open('home', { url: 'file:///C:/site/index.html' });
    await tick();
    expect(status(s)).toBe('Opened from a file: there is no site to check.');
    expect(asked).not.toHaveBeenCalled();
  });

  it('says it could not check, online or offline, and asks nothing while offline', async () => {
    live = () => Promise.resolve(new Response('<h1>File not found</h1>', { status: 404 }));
    let s = open('home');
    await tick();
    expect(status(s)).toBe('Could not check for a new version.');
    shell?.dispose();
    asked.mockClear();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    s = open('home');
    await tick();
    expect(status(s)).toBe('Offline: could not check for a new version.');
    expect(asked).not.toHaveBeenCalled();
  });

  it('counts a hostile release.json as no answer, and shows nothing of it', async () => {
    for (const body of ['[1]', `{"version":"9.9.9","commit":"${NEWER.toUpperCase()}"}`, `{"version":"<img src=x>","commit":"${NEWER}"}`, 'x'.repeat(2048)]) {
      live = () => Promise.resolve(new Response(body));
      const s = open('home');
      await tick();
      expect(status(s), body.slice(0, 20)).toBe('Could not check for a new version.');
      expect(notice(s).hidden).toBe(true);
      expect(s.querySelectorAll('img')).toHaveLength(0);
      shell?.dispose();
    }
    /* a good file: still nothing of it on the page, not even its number */
    serve({ version: '9.9.9', commit: NEWER });
    const s = open('home');
    await tick();
    expect(notice(s).hidden).toBe(false);
    const text = [...s.children].map(x => x.textContent).join(' ');
    expect(text).not.toContain('9.9.9');
    expect(text).not.toContain(NEWER.slice(0, 7));
  });

  it('floats the notice for another build, offers Refresh in settings, and says so once', async () => {
    serve(newer);
    const s = open('topic');
    await tick();
    const n = notice(s);
    expect(n.hidden).toBe(false);
    expect(n.getAttribute('aria-label')).toBe('New version');
    expect(n.tagName).toBe('SECTION');
    expect(q(n, 'p').textContent).toBe('A new version is ready');
    const [go, x] = all(n, 'button');
    expect([go!.textContent, go!.getAttribute('aria-describedby'), q(s, '#' + go!.getAttribute('aria-describedby')!).textContent])
      .toEqual(['Refresh', 'notice-msg', 'A new version is ready']);
    expect([x!.textContent, x!.getAttribute('aria-label')]).toEqual(['Close', 'Close the notice']);
    expect(n.hasAttribute('aria-live') || n.getAttribute('role') === 'status').toBe(false);
    expect(status(s)).toBe('A new version is ready.');
    expect(setGo(s).hidden).toBe(false);
    expect(heard(s)).toBe('A new version is ready. Refresh is at the bottom of the page and in Settings.');
    /* the status sits in the shadow root from the start, after the notice in the order of the root */
    const kids = [...s.children];
    expect(kids.indexOf(q(s, '[role="status"]'))).toBeGreaterThan(kids.indexOf(n));
    expect(kids.indexOf(n)).toBeGreaterThan(kids.indexOf(q(s, '#settings')));
    expect(kids.indexOf(n)).toBeGreaterThan(kids.indexOf(q(s, '.right')));
    /* the page makes room under its last line */
    expect(root.dataset.vgNotice).toBe('');
  });

  it('asks again when shown, never twice within a minute, hourly while in view, and not while hidden', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    const s = open('home');
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(2);
    /* hourly, from the last time it was shown */
    serve(newer);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(asked).toHaveBeenCalledTimes(3);
    expect(notice(s).hidden).toBe(false);
    /* hidden: the hourly timer stops */
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(3 * 3_600_000);
    expect(asked).toHaveBeenCalledTimes(3);
    /* back from the back-forward cache */
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    const pageshow = (persisted: boolean): Event => Object.assign(new Event('pageshow'), { persisted });
    window.dispatchEvent(pageshow(false));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(3);
    window.dispatchEvent(pageshow(true));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(4);
  });

  it('never asks twice at once', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    live = () => new Promise(() => undefined);
    open('home');
    await vi.advanceTimersByTimeAsync(2 * 60_000);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveBeenCalledTimes(1);
  });

  it('keeps a release already found when a later check gets no answer', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    serve(newer);
    const s = open('home');
    await vi.advanceTimersByTimeAsync(0);
    live = () => Promise.reject(new TypeError('offline'));
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(asked).toHaveBeenCalledTimes(2);
    expect([status(s), notice(s).hidden]).toEqual(['A new version is ready.', false]);
    /* the site serves this page's own release again: up to date */
    serve(RELEASE);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect([status(s), notice(s).hidden, setGo(s).hidden]).toEqual(['Up to date.', true, true]);
  });

  it('closes with a pointer for that release: kept on the device, focus left alone, Refresh still in settings', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    serve(newer);
    const s = open('topic');
    await vi.advanceTimersByTimeAsync(0);
    const x = all(notice(s), 'button')[1]!;
    x.focus();
    press(x);
    expect(notice(s).hidden).toBe(true);
    expect(localStorage.getItem('vg-release-closed')).toBe(NEWER);
    expect(s.activeElement).not.toBe(q(s, '[aria-controls="settings"]'));
    expect([status(s), setGo(s).hidden]).toEqual(['A new version is ready.', false]);
    expect(root.dataset.vgNotice).toBeUndefined();
    /* the same release found again: it stays away, and nothing more is said */
    const said = heard(s);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(asked).toHaveBeenCalledTimes(2);
    expect([notice(s).hidden, heard(s)]).toEqual([true, said]);
    /* a later release brings it back, and says so */
    q(s, '[role="status"]').textContent = '';
    serve({ version: '1.3.0', commit: 'f'.repeat(40) });
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(notice(s).hidden).toBe(false);
    expect(heard(s)).toBe('A new version is ready. Refresh is at the bottom of the page and in Settings.');
  });

  it('closes from the keyboard with focus sent to settings, where Refresh is still offered', async () => {
    serve(newer);
    const s = open('topic');
    await tick();
    press(all(notice(s), 'button')[1]!, 0);
    expect(notice(s).hidden).toBe(true);
    expect(s.activeElement).toBe(q(s, '[aria-controls="settings"]'));
  });

  it('closes on Escape only with focus inside it, and Escape elsewhere leaves it', async () => {
    serve(newer);
    const s = open('topic');
    await tick();
    const gear = q(s, '[aria-controls="settings"]');
    gear.click();
    key('Escape');
    expect([q(s, '#settings').hidden, notice(s).hidden]).toEqual([true, false]);
    key('Escape');
    expect(notice(s).hidden).toBe(false);
    all(notice(s), 'button')[0]!.focus();
    key('Escape');
    expect(notice(s).hidden).toBe(true);
    expect(s.activeElement).toBe(gear);
    expect(localStorage.getItem('vg-release-closed')).toBe(NEWER);
  });

  it('goes when another tab closes it, and only for a full commit of the release it shows', async () => {
    serve(newer);
    const s = open('home');
    await tick();
    const from = (k: string | null, v: string | null): void => { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: v })); };
    from('vg-release-closed', NEWER.toUpperCase());
    from('vg-release-closed', 'f'.repeat(40));
    from('vg-theme', NEWER);
    from(null, null);
    expect(notice(s).hidden).toBe(false);
    from('vg-release-closed', NEWER);
    expect(notice(s).hidden).toBe(true);
    /* the other tab later removes the key: closed stays closed here */
    from('vg-release-closed', null);
    expect(notice(s).hidden).toBe(true);
  });

  it('stays away on a page opened later, saying nothing; a key that is not a full commit is not used', async () => {
    serve(newer);
    localStorage.setItem('vg-release-closed', NEWER);
    let s = open('home');
    await tick();
    expect([notice(s).hidden, heard(s), status(s), setGo(s).hidden]).toEqual([true, '', 'A new version is ready.', false]);
    shell?.dispose();
    localStorage.setItem('vg-release-closed', NEWER + '0');
    s = open('home');
    await tick();
    expect(notice(s).hidden).toBe(false);
  });

  it('removes the key at the first check that finds the running release live', async () => {
    localStorage.setItem('vg-release-closed', NEWER);
    open('home');
    await tick();
    expect(localStorage.getItem('vg-release-closed')).toBeNull();
  });

  it('closes for the page where the browser refuses storage', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
    serve(newer);
    const refuse = vi.fn(() => { throw new Error('denied'); });
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse });
    const s = open('home');
    await vi.advanceTimersByTimeAsync(0);
    expect(notice(s).hidden).toBe(false);
    refuse.mockClear();
    press(all(notice(s), 'button')[1]!);
    expect(refuse).toHaveBeenCalled();
    expect(notice(s).hidden).toBe(true);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(asked).toHaveBeenCalledTimes(2);
    expect(notice(s).hidden).toBe(true);
  });

  it('refreshes once on a press: busy in both places, said once, the site\'s worker updated, then the page loaded', async () => {
    serve(newer);
    const update = vi.fn(() => Promise.resolve());
    const getRegistration = vi.fn(() => Promise.resolve({ scope: BASE, installing: null, waiting: null, update }));
    withNav({ register: () => Promise.resolve(), getRegistration });
    const reload = vi.spyOn(location, 'reload').mockImplementation(() => undefined);
    const s = open('topic');
    await tick();
    asked.mockClear();
    const go = all(notice(s), 'button')[0]!;
    go.click();
    for (const b of [go, setGo(s)]) expect([b.textContent, b.getAttribute('aria-disabled')]).toEqual(['Refreshing…', 'true']);
    expect(heard(s)).toBe('Refreshing.');
    go.click();
    setGo(s).click();
    await vi.waitFor(() => { expect(reload).toHaveBeenCalledOnce(); });
    expect(getRegistration).toHaveBeenCalledExactlyOnceWith(BASE);
    expect(update).toHaveBeenCalledOnce();
    /* the page's own address, fetched again past the browser's cache */
    expect(asked.mock.calls.map(([u, init]) => [u, init.cache])).toEqual([[BASE + 'english/tenses.html', 'reload']]);
    await tick();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('refreshes from settings after the notice was closed, with no worker to update', async () => {
    serve(newer);
    const reload = vi.spyOn(location, 'reload').mockImplementation(() => undefined);
    const s = open('home');
    await tick();
    press(all(notice(s), 'button')[1]!);
    setGo(s).click();
    expect(setGo(s).textContent).toBe('Refreshing…');
    await vi.waitFor(() => { expect(reload).toHaveBeenCalledOnce(); });
  });

  it('lies out of reach under an open drawer, and comes back when it closes', async () => {
    serve(newer);
    const s = open('topic', { width: 820 });
    await tick();
    expect(notice(s).inert).toBe(false);
    q(s, '[aria-controls="left"]').click();
    expect(notice(s).inert).toBe(true);
    key('Escape');
    expect(notice(s).inert).toBe(false);
  });

  it('measures its room again when the window changes, and takes it all away with the shell', async () => {
    serve(newer);
    open('topic');
    await tick();
    expect(root.style.getPropertyValue('--vg-notice-h')).toBe('0px');
    window.dispatchEvent(new Event('resize'));
    expect(root.dataset.vgNotice).toBe('');
    shell?.dispose();
    shell = null;
    expect(root.dataset.vgNotice).toBeUndefined();
    expect(root.style.getPropertyValue('--vg-notice-h')).toBe('');
  });

  it('asks nothing more, and draws nothing, once the shell is taken away', async () => {
    let answer: (r: Response) => void = () => undefined;
    live = () => new Promise(r => { answer = r; });
    open('home');
    shell?.dispose();
    shell = null;
    answer(new Response(JSON.stringify(newer)));
    await tick();
    expect(root.dataset.vgNotice).toBeUndefined();
  });
});

describe('what comes from the site map', () => {
  it('is shown as text in the bar and the panes, never as markup', () => {
    const evil = '<img src=x onerror="window.pwned=1">';
    const site = structuredClone(SITE);
    site.name = evil;
    for (const l of site.languages) {
      l.name = l.native = evil;
      for (const t of l.topics) t.title = evil;
    }
    const s = open('topic', { site });
    expect(s.querySelectorAll('img')).toHaveLength(0);
    expect(q(s, '.brand').textContent).toBe(evil);
    const here = q(s, '.left nav a.item[aria-current]');
    expect([here.getAttribute('aria-label'), here.dataset['tip']]).toEqual([evil, evil]);
    /* and in the name the shell draws beside its icon */
    key('Tab');
    q(s, '.bar .ib').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(q(s, '.tip').hidden).toBe(false);
    expect(q(s, '.tip').children).toHaveLength(0);
  });
});
