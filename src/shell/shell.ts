/* The shell: the look (theme and tone), the top bar, the two panes, the app
   install, the release and its refresh notice, and the two generated pages
   (home, language).

   Everything the shell draws lives in one shadow root, so a topic page's own
   CSS cannot leak into it and it cannot leak into the page. */
import type { Language, Site } from '../site-data.ts';
import { PAGE_CSS, SHELL_CSS } from './css.ts';
import { glyph, h, icon, type IconId } from './dom.ts';
import { MODES, TONES, isDark, nextMode, readMode, themeColor, toneOf, type Mode } from './look.ts';
import { renderHome, renderLanguage, type PageTools } from './pages.ts';
import { ROOMY, TOP, WIDE, initialLeft, initialRight, type LeftState, type RightState } from './panes.ts';
import { findLanguage, findTopic } from './site.ts';
import { KEYS, createStore } from './store.ts';
import type { Release } from './release.ts';
import { createTip } from './tip.ts';
import { pickCurrent, readToc, type TocEntry } from './toc.ts';
import { createVersion, type Version } from './version.ts';

/** What a page says about itself on its shell tag. */
export interface PageTag {
  /** The address of assets/shell.js: the site's root is one level above it. */
  src: string;
  lang: string | null;
  topic: string | null;
  page: string | null;
}

export interface Shell {
  /** The element whose shadow root holds everything the shell draws; null until the page is ready. */
  readonly host: HTMLElement | null;
  /** The release this shell was built as (#25). */
  readonly release: Release;
  /** Takes the shell away again: its elements, its listeners, its marks on <html>. */
  dispose(): void;
}

/** Chrome's offer to install the site as an app. */
interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
  readonly userChoice: Promise<unknown>;
}

type Segment<T extends string> = readonly [value: T, text: string, icon?: IconId];

export function startShell(site: Site, tag: PageTag, release: Release): Shell {
  const root = document.documentElement;
  const listeners = new AbortController();
  const { signal } = listeners;
  const on = <T extends EventTarget>(el: T, type: string, fn: (e: Event) => void, opts: AddEventListenerOptions = {}): T => {
    el.addEventListener(type, fn, { ...opts, signal });
    return el;
  };
  const store = createStore(() => localStorage);
  const added: Element[] = [];
  const intoHead = (...els: Element[]): void => { document.head.append(...els); added.push(...els); };

  /* ---------- the look ---------- */
  {
    const t = store.get(KEYS.theme);
    if (t === 'light' || t === 'dark') root.dataset.theme = t;
    const tone = toneOf(store.get(KEYS.tone));
    if (tone) root.dataset.tone = tone.id;
  }
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const mode = (): Mode => readMode(root.dataset.theme);
  const setMode = (m: Mode): void => { if (m === 'system') delete root.dataset.theme; else root.dataset.theme = m; };
  const setTone = (id: string): void => { if (toneOf(id)) root.dataset.tone = id; else delete root.dataset.tone; };

  let host: HTMLElement | null = null;
  const refreshers: (() => void)[] = [];      // controls that show the current look or pane state
  const refresh = (): void => { for (const f of refreshers) f(); };
  const themeMeta = h('meta', { name: 'theme-color' });

  function syncLook(): void {
    const m = mode();
    const tone = toneOf(root.dataset.tone);
    store.set(KEYS.theme, m === 'system' ? null : m);
    store.set(KEYS.tone, tone ? tone.id : null);
    themeMeta.content = themeColor(tone, isDark(m, darkQuery.matches));
    if (host) {
      if (m === 'system') delete host.dataset.theme; else host.dataset.theme = m;
      if (tone?.image && tone.color) {
        host.dataset.tone = tone.id;
        host.style.setProperty('--c-image', tone.image);
        host.style.setProperty('--c-color', tone.color);
      } else {
        delete host.dataset.tone;
        host.style.removeProperty('--c-image');
        host.style.removeProperty('--c-color');
      }
    }
    refresh();
  }
  /* also catches a page's own theme button */
  const lookObserver = new MutationObserver(syncLook);
  lookObserver.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tone'] });
  on(darkQuery, 'change', syncLook);

  /* ---------- where am I ---------- */
  const base = new URL('..', tag.src);              // the site root: assets/ sits one level below it
  const to = (p: string): string => new URL(p, base).href;
  const home = to('index.html');
  const langHref = (l: Language): string => to(l.path + 'index.html');
  const lang = findLanguage(site, tag.lang);
  const topicId = tag.topic;
  const topic = findTopic(lang, topicId);
  const isHome = tag.page === 'home';
  if (!lang && !isHome) console.warn(`shell: no language "${tag.lang ?? ''}" in the site map`);

  /* ---------- the app: manifest, icons, offline copy, install ---------- */
  intoHead(
    themeMeta,
    h('link', { rel: 'icon', type: 'image/png', href: to('assets/icons/icon-192.png') }),
    h('link', { rel: 'apple-touch-icon', href: to('assets/icons/apple-touch-icon.png') }));
  const served = location.protocol === 'http:' || location.protocol === 'https:';
  if (served) intoHead(h('link', { rel: 'manifest', href: to('manifest.webmanifest') }));
  if (served && 'serviceWorker' in navigator) {
    /* 'none' says in the code what the default already does for sw.js: asked past the browser's cache (#25) */
    on(window, 'load', () => { navigator.serviceWorker.register(to('sw.js'), { updateViaCache: 'none' }).catch(() => undefined); });
  }
  let installEvent: InstallPrompt | null = null;
  const standalone = (): boolean => matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  on(window, 'beforeinstallprompt', e => { e.preventDefault(); installEvent = e as InstallPrompt; refresh(); });
  on(window, 'appinstalled', () => { installEvent = null; refresh(); });
  function installButton(cls: string): HTMLButtonElement {
    const b = h('button', { type: 'button', class: cls, hidden: true }, icon('install', 16), 'Install as an app');
    on(b, 'click', () => {
      const offer = installEvent;
      if (!offer) return;
      void (async () => {
        try { await offer.prompt(); await offer.userChoice; } catch { /* dismissed */ }
        installEvent = null;
        refresh();
      })();
    });
    refreshers.push(() => { b.hidden = !installEvent; });
    return b;
  }
  const tools: PageTools = { to, langHref, installButton };

  /* ---------- pane state ---------- */
  const wide = matchMedia(WIDE);
  let leftState: LeftState = initialLeft(store.get(KEYS.left));
  let rightState: RightState = initialRight(store.get(KEYS.right), matchMedia(ROOMY).matches);
  let rightShown: Exclude<RightState, 'hidden'> = rightState === 'hidden' ? 'open' : rightState;   // what "show" goes back to
  let hasToc = topicId !== null;                                                                   // corrected once the page is read
  function applyPanes(): void {
    const l = lang ? leftState : 'none';
    const r = hasToc ? rightState : 'none';
    root.dataset.vgLeft = l;
    root.dataset.vgRight = r;
    if (host) { host.dataset.left = l; host.dataset.right = r; }
    refresh();
  }
  const setLeft = (s: LeftState): void => { leftState = s; store.set(KEYS.left, s); applyPanes(); };
  const setRight = (s: RightState): void => {
    rightState = s;
    if (s !== 'hidden') rightShown = s;
    store.set(KEYS.right, s);
    applyPanes();
  };

  root.classList.add('vg-shell');
  intoHead(h('style', { text: PAGE_CSS }));
  applyPanes();
  let version: Version | null = null;

  function mountShell(): void {
    const el = h('div', { id: 'vg-shell' });
    host = el;
    const toc: TocEntry[] = topicId !== null ? readToc(document) : [];
    hasToc = toc.length > 0;
    const isOpen = (d: 'left' | 'right'): boolean => el.getAttribute('drawer') === d;
    let lastFocus: HTMLElement | null = null;

    /* ---- drawers (narrow screens) ---- */
    let leftEl: HTMLElement | null = null;
    let rightEl: HTMLElement | null = null;
    function applyInert(): void {
      if (leftEl) leftEl.inert = !wide.matches && !isOpen('left');
      if (rightEl) rightEl.inert = !wide.matches && !isOpen('right');
      /* under an open drawer's backdrop the notice is dimmed, and out of reach */
      version?.setInert(!wide.matches && el.hasAttribute('drawer'));
    }
    function setDrawer(which: 'left' | 'right' | null, from?: HTMLElement | null): void {
      if (which) { lastFocus = from ?? lastFocus; el.setAttribute('drawer', which); }
      else el.removeAttribute('drawer');
      applyInert();
      refresh();
      if (which) {
        const first = (which === 'left' ? leftEl : rightEl)?.querySelector<HTMLElement>('.langs a, .toc a');
        first?.focus();
      } else if (lastFocus) {
        lastFocus.focus();
        lastFocus = null;
      }
    }

    /* ---- top bar ---- */
    let leftBtn: HTMLButtonElement | null = null;
    if (lang) {
      const b = h('button', { class: 'ib', type: 'button', 'aria-controls': 'left' }, icon('panel'));
      on(b, 'click', () => {
        if (wide.matches) setLeft(leftState === 'open' ? 'compact' : 'open');
        else setDrawer(isOpen('left') ? null : 'left', b);
      });
      leftBtn = b;
    }
    let rightBtn: HTMLButtonElement | null = null;
    if (hasToc) {
      const b = h('button', { class: 'ib', type: 'button', 'aria-controls': 'right' }, icon('list'));
      on(b, 'click', () => {
        if (wide.matches) setRight(rightState === 'hidden' ? rightShown : 'hidden');
        else setDrawer(isOpen('right') ? null : 'right', b);
      });
      rightBtn = b;
    }
    const themeBtn = on(h('button', { class: 'ib', type: 'button' }), 'click', () => setMode(nextMode(mode())));
    const gear = h('button', {
      class: 'ib', type: 'button', 'aria-haspopup': 'dialog', 'aria-controls': 'settings',
      'aria-expanded': 'false', 'aria-label': 'Settings', 'data-tip': 'Settings',
    }, icon('settings'));
    const bar = h('header', { class: 'bar chrome' },
      leftBtn,
      h('a', { class: 'brand', href: home, text: site.name }),
      lang ? h('div', { class: topic ? 'crumbs' : 'crumbs solo' },
        h('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }),
        h('a', { class: 'lang', href: langHref(lang), text: lang.name }),
        topic ? h('span', { class: 'sep', 'aria-hidden': 'true', text: '/' }) : null,
        topic ? h('span', { class: 'here', text: topic.title }) : null) : null,
      h('span', { class: 'grow' }),
      rightBtn, themeBtn, gear);

    /* ---- left pane ---- */
    let fold: HTMLButtonElement | null = null;
    if (lang) {
      fold = on(h('button', { class: 'item fold', type: 'button' }), 'click',
        () => setLeft(leftState === 'open' ? 'compact' : 'open'));
      leftEl = h('aside', { class: 'left chrome', id: 'left', 'aria-label': lang.name + ' topics' },
        h('a', {
          class: 'langcode', href: home, text: lang.code.toUpperCase(),
          'aria-label': `${lang.code.toUpperCase()}: ${lang.name} — all languages`, 'data-tip': lang.name + ' — all languages',
        }),
        h('div', { class: 'cap', text: 'Language' }),
        h('div', { class: 'langs' }, site.languages.map(l =>
          h('a', { href: langHref(l), lang: l.code, title: l.name, 'aria-current': l === lang ? 'true' : null, text: l.native }))),
        h('div', { class: 'cap', text: lang.name }),
        h('nav', { 'aria-label': 'Topics' },
          h('a', { class: 'item', href: langHref(lang), 'aria-label': 'Overview', 'data-tip': 'Overview', 'aria-current': topicId !== null ? null : 'page' },
            icon('overview'), h('span', { class: 'label', text: 'Overview' })),
          lang.topics.map(t => t.href
            ? h('a', { class: 'item', href: to(t.href), 'aria-label': t.title, 'data-tip': t.title, 'aria-current': t.id === topicId ? 'page' : null },
              glyph(t), h('span', { class: 'label', text: t.title }))
            : h('span', { class: 'item' },
              glyph(t), h('span', { class: 'label', text: t.title }), h('span', { class: 'tag', text: 'planned' })))),
        h('div', { class: 'foot' }, fold));
    }

    /* ---- right pane ---- */
    let rightFold: HTMLButtonElement | null = null;
    const links = new Map<string, HTMLAnchorElement>();
    if (hasToc) {
      rightFold = on(h('button', { class: 'ib', type: 'button' }), 'click',
        () => setRight(rightState === 'open' ? 'compact' : 'open'));
      rightEl = h('aside', { class: 'right', id: 'right', 'aria-label': 'On this page' },
        h('div', { class: 'head' }, h('span', { class: 'title', text: 'On this page' }), rightFold),
        h('nav', { class: 'toc', 'aria-label': 'Sub-topics' }, toc.map(t => {
          const a = h('a', { class: `l${t.level}`, href: '#' + t.id, 'data-tip': t.text, text: t.text });
          links.set(t.id, a);
          return on(a, 'click', e => {
            e.preventDefault();
            /* a page that hides parts of itself can listen for this and show the target first */
            document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: t.id } }));
            if (location.hash === '#' + t.id) t.target.scrollIntoView();
            else location.hash = t.id;
            if (!wide.matches) setDrawer(null);
          });
        })));
      let queued = false;
      const spy = (): void => {
        queued = false;
        const cur = pickCurrent(toc.map(t => ({
          id: t.id,
          top: t.target.getClientRects().length ? t.target.getBoundingClientRect().top : null,
        })), location.hash, TOP + 90);
        links.forEach((a, id) => {
          if (id === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      };
      on(window, 'scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
      on(window, 'resize', spy);
      spy();
    }

    /* ---- settings ---- */
    const seg = <T extends string>(label: string, options: readonly Segment<T>[], current: () => T, choose: (v: T) => void): HTMLDivElement => {
      const btns = options.map(([value, text, ico]) => {
        const b = on(h('button', { type: 'button' }, ico ? icon(ico, 15) : null, text), 'click', () => choose(value));
        refreshers.push(() => b.setAttribute('aria-pressed', String(current() === value)));
        return b;
      });
      return h('div', { class: 'seg', role: 'group', 'aria-label': label }, btns);
    };
    const hint = h('p', { class: 'note', text: 'Your browser\'s menu has “Install” or “Add to Home Screen” for this site.' });
    const installed = h('p', { class: 'note', text: 'You are using the installed app.' });
    refreshers.push(() => {
      installed.hidden = !standalone();
      hint.hidden = standalone() || installEvent !== null || !served;
    });
    /* ---- the release, in settings and in the notice (#25) ---- */
    const v = createVersion({
      release, root: base.href, served, store, on, focusSettings: () => { gear.focus(); },
      registration: async () => 'serviceWorker' in navigator ? navigator.serviceWorker.getRegistration(base.href) : undefined,
      assets: () => [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src], link[rel~="stylesheet"][href]')]
        .map(x => x instanceof HTMLScriptElement ? x.src : x.href),
      reload: () => { location.reload(); },
    });
    version = v;
    on(window, 'storage', e => { const s = e as StorageEvent; v.stored(s.key, s.newValue); });

    const pop = h('div', { class: 'pop', id: 'settings', role: 'dialog', 'aria-label': 'Settings', hidden: true },
      h('h3', { text: 'Theme' }),
      seg<Mode>('Theme', MODES.map(m => [m.id, m.name, m.icon] as const), mode, setMode),
      h('h3', { text: 'Colour tone' }),
      h('div', { class: 'tones', role: 'group', 'aria-label': 'Colour tone' }, TONES.map(t => {
        const sw = h('i');
        if (t.sw) sw.style.background = `linear-gradient(135deg, ${t.sw[0]}, ${t.sw[1]})`;
        const b = on(h('button', { class: 'tone', type: 'button' }, sw, t.name), 'click', () => setTone(t.id));
        refreshers.push(() => b.setAttribute('aria-pressed', String((root.dataset.tone ?? '') === t.id)));
        return b;
      })),
      /* the panes' own choices: shown only where the panes are docked (css.ts) */
      lang ? h('div', { class: 'docked' }, h('h3', { text: 'Topics pane' }),
        seg<LeftState>('Topics pane', [['open', 'Open'], ['compact', 'Compact']], () => leftState, setLeft)) : null,
      hasToc ? h('div', { class: 'docked' }, h('h3', { text: 'On this page' }),
        seg<RightState>('On this page', [['open', 'Open'], ['compact', 'Compact'], ['hidden', 'Hidden']], () => rightState, setRight)) : null,
      h('h3', { text: 'App' }),
      h('div', { class: 'stack' }, installButton('btn'), hint, installed,
        site.repo ? h('a', { class: 'btn', href: site.repo, text: 'Contribute' }) : null),
      v.section);
    const setPop = (open: boolean): void => {
      pop.hidden = !open;
      gear.setAttribute('aria-expanded', String(open));
      if (open) pop.querySelector('button')?.focus();
    };
    on(gear, 'click', () => setPop(pop.hidden !== false));

    const backdrop = on(h('div', { class: 'backdrop' }), 'click', () => setDrawer(null));
    on(document, 'keydown', e => {
      if ((e as KeyboardEvent).key !== 'Escape') return;
      if (v.escape()) return;
      if (!pop.hidden) { setPop(false); gear.focus(); }
      else if (el.hasAttribute('drawer')) setDrawer(null);
    });
    on(document, 'pointerdown', e => {
      if (pop.hidden) return;
      const path = e.composedPath();
      if (!path.includes(pop) && !path.includes(gear)) setPop(false);
    });
    on(wide, 'change', () => setDrawer(null));

    /* ---- labels that follow the state ---- */
    const label = (b: HTMLElement, text: string, expanded?: boolean): void => {
      b.dataset.tip = text;
      b.setAttribute('aria-label', text);
      if (expanded !== undefined) b.setAttribute('aria-expanded', String(expanded));
    };
    refreshers.push(() => {
      const w = wide.matches;
      if (leftBtn) {
        label(leftBtn, w ? (leftState === 'open' ? 'Compact the topics pane' : 'Open the topics pane') : 'Topics',
          w ? leftState === 'open' : isOpen('left'));
      }
      if (rightBtn) {
        label(rightBtn, w ? (rightState === 'hidden' ? 'Show “On this page”' : 'Hide “On this page”') : 'On this page',
          w ? rightState !== 'hidden' : isOpen('right'));
      }
      const m = MODES.find(x => x.id === mode()) ?? MODES[0]!;
      label(themeBtn, 'Theme: ' + m.name);
      themeBtn.replaceChildren(icon(m.icon));
      if (fold) {
        const open = leftState === 'open';
        fold.replaceChildren(icon(open ? 'chevL' : 'chevR'), h('span', { class: 'label', text: 'Compact' }));
        label(fold, open ? 'Compact the topics pane' : 'Open the topics pane');
      }
      if (rightFold) {
        const open = rightState === 'open';
        rightFold.replaceChildren(icon(open ? 'chevR' : 'chevL', 16));
        label(rightFold, open ? 'Compact “On this page”' : 'Open “On this page”');
      }
    });

    const shadow = el.attachShadow({ mode: 'open' });
    /* a button of the bar or of a pane's head is only ever an icon; a pane's rows are, once it is compact */
    const tip = createTip(shadow, on, signal, x => x === gear ? pop.hidden !== false
      : x.classList.contains('ib') || (wide.matches && (leftEl?.contains(x) ? leftState : rightState) === 'compact'));
    shadow.append(h('style', { text: SHELL_CSS }), bar,
      ...[leftEl, rightEl].filter(x => x !== null), pop, v.notice, backdrop, v.heard, tip);
    document.body.prepend(el);
    applyPanes();
    syncLook();
    applyInert();
  }

  /* ---------- go ---------- */
  const start = (): void => {
    const app = document.getElementById('app');
    if (app && isHome) renderHome(app, site, tools);
    else if (app && lang && topicId === null) renderLanguage(app, lang, tools);
    mountShell();
  };
  if (document.readyState === 'loading') on(document, 'DOMContentLoaded', start, { once: true });
  else start();

  return {
    get host() { return host; },
    release,
    dispose() {
      listeners.abort();
      lookObserver.disconnect();
      version?.stop();
      host?.remove();
      host = null;
      for (const a of added) a.remove();
      root.classList.remove('vg-shell');
      delete root.dataset.vgLeft;
      delete root.dataset.vgRight;
    },
  };
}
