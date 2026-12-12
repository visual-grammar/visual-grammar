/* A topic page's sub-topics, read from its headings. */

export interface TocEntry {
  id: string;
  /** What is scrolled to: the heading, or the section it opens. */
  target: Element;
  text: string;
  level: 2 | 3;
}

/** Every h2 and h3 inside <main> that has an id, or is the first heading of a
    section or article that has one. A page with fewer than two has no list. */
export function readToc(doc: Document): TocEntry[] {
  const scope: ParentNode = doc.querySelector('main') ?? doc.body;
  const out: TocEntry[] = [];
  scope.querySelectorAll('h2, h3').forEach(hd => {
    let id = hd.id;
    let target: Element = hd;
    if (!id) {
      const sec = hd.closest('section[id], article[id]');
      if (sec && sec.querySelector('h1, h2, h3, h4') === hd) { id = sec.id; target = sec; }
    }
    const text = hd.textContent.trim();
    if (id && text) out.push({ id, target, text, level: hd.tagName === 'H2' ? 2 : 3 });
  });
  return out.length > 1 ? out : [];
}

export interface Position {
  id: string;
  /** Distance of its top from the top of the window; null when the page hides it. */
  top: number | null;
}

/** The current sub-topic: the last one whose top has passed under `line`;
    of several side by side, the one the address names, else the first. */
export function pickCurrent(items: readonly Position[], hash: string, line: number): string | null {
  let cur: string | null = null;
  let curTop = -Infinity;
  for (const t of items) {
    if (t.top === null || t.top > line) continue;
    if (t.top > curTop + 1 || (Math.abs(t.top - curTop) <= 1 && hash === '#' + t.id)) {
      cur = t.id;
      curTop = Math.max(t.top, curTop);
    }
  }
  return cur;
}
