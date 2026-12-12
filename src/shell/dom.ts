/* Building elements. Text from the site map always goes in as text, never as
   markup: `html` is used only with the icon strings in this file. */

type Attr = string | boolean | null | undefined;
export type Child = Node | string | null | undefined | false | readonly Child[];

function flat(kids: readonly Child[], out: (Node | string)[]): (Node | string)[] {
  for (const k of kids) {
    if (k === null || k === undefined || k === false) continue;
    if (typeof k === 'string' || k instanceof Node) out.push(k);
    else flat(k, out);
  }
  return out;
}

/** An element. `class`, `text` and `html` set what they name; `true` sets an
    empty attribute; `null`, `undefined` and `false` set nothing. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K, attrs?: Readonly<Record<string, Attr>> | null, ...kids: Child[]
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = String(v);
    else if (k === 'text') n.textContent = String(v);
    else if (k === 'html') n.innerHTML = String(v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...flat(kids, []));
  return n;
}

export const ICONS = {
  tenses:       '<path d="M2 12h20"/><circle cx="6.5" cy="12" r="2.6" fill="currentColor" stroke="none"/><rect x="12" y="9.4" width="7.5" height="5.2" rx="2" fill="currentColor" stroke="none"/>',
  prepositions: '<rect x="4.5" y="11" width="15" height="9" rx="2"/><circle cx="12" cy="5.6" r="2.6" fill="currentColor" stroke="none"/>',
  quantity:     '<path d="M5.5 20v-4M12 20v-9M18.5 20V5" stroke-width="3.4"/>',
  conjunctions: '<circle cx="6" cy="12" r="3.6"/><circle cx="18" cy="12" r="3.6"/><path d="M9.6 12h4.8"/>',
  overview:     '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  panel:        '<rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><path d="M9.5 4.5v15"/>',
  list:         '<path d="M9 7h10M9 12h10M9 17h10"/><path d="M5 7h.01M5 12h.01M5 17h.01" stroke-width="2.6"/>',
  settings:     '<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/>',
  sun:          '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon:         '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>',
  system:       '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
  chevL:        '<path d="M14.5 6l-6 6 6 6"/>',
  chevR:        '<path d="M9.5 6l6 6-6 6"/>',
  install:      '<path d="M12 4v10M8 10.5l4 4 4-4M5 19h14"/>'
} as const;

export type IconId = keyof typeof ICONS;

export function hasIcon(id: string): id is IconId {
  return Object.hasOwn(ICONS, id);
}

export function icon(id: IconId, size = 18): HTMLSpanElement {
  return h('span', {
    class: 'ico', 'aria-hidden': 'true',
    html: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</svg>`,
  });
}

/** A topic's own icon, or its first letter when it has none. */
export function glyph(t: { id: string; title: string }, size?: number): HTMLSpanElement {
  return hasIcon(t.id) ? icon(t.id, size)
    : h('span', { class: 'ico letter', 'aria-hidden': 'true', text: t.title.slice(0, 1) });
}

/** Text in a language of its own, with its direction left to the browser. */
export function nativeSpan(text: string, code: string, cls?: string): HTMLSpanElement {
  return h('span', { class: cls, lang: code, dir: 'auto', text });
}
