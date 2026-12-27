/* English tenses: the page itself.

   init() fills the containers tenses.html leaves empty, draws each
   timeline at the width of its box, and wires the filter, the tooltip,
   the grid's panel and the page's own theme button. What is written comes from
   markup.ts and draw.ts; this file only touches the page. */
import { T, tenseById } from './data.ts';
import { timelineSvg } from './draw.ts';
import { overviewHtml, tenseGroupsHtml, tipHtml } from './markup.ts';

/* ---------- the parts of the page ---------- */
function byId(doc: Document, id: string): HTMLElement {
  const el = doc.getElementById(id);
  if(!el) throw new Error(`tenses: the page has no #${id}`);
  return el;
}
/** The nearest element at or above an event's target that matches. */
function closest(e: Event, sel: string): Element | null {
  return e.target instanceof Element ? e.target.closest(sel) : null;
}

/* ---------- overview, cards ---------- */
function render(doc: Document): HTMLElement {
  const ov = byId(doc, 'ov');
  ov.innerHTML = overviewHtml(T);
  byId(doc, 'tense-root').innerHTML = tenseGroupsHtml(T);
  return ov;
}

/* ---------- render + resize ---------- */
function drawAll(doc: Document): void {
  /* the width each box was last drawn at */
  const drawn = new WeakMap<Element, number>();
  const paint = (el: Element): void => {
    const t = tenseById(el.getAttribute('data-id')); if(!t) return;
    const W = Math.round(el.clientWidth);
    if(!W || drawn.get(el) === W) return;
    drawn.set(el, W);
    el.innerHTML = timelineSvg(t, W, el.classList.contains('compact'));
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  doc.querySelectorAll('.tl').forEach(el => { paint(el); ro.observe(el); });
}

/* ---------- filter ---------- */
function wireFilter(doc: Document): void {
  const fbtns = [...doc.querySelectorAll<HTMLElement>('.filters button')];
  function setFilter(f: string | undefined): void {
    fbtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
    doc.querySelectorAll<HTMLElement>('.group').forEach(g => { g.hidden = !(f === 'all' || g.dataset.time === f); });
  }
  fbtns.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.f)));
  doc.addEventListener('click', e => {
    const a = closest(e, 'a[href^="#"]');
    if(a && tenseById(a.getAttribute('href')?.slice(1))) setFilter('all');
  });
  /* the site shell's "On this page" list says where it is about to go */
  doc.addEventListener('vg:navigate', e => { if(tenseById(navigateId(e))) setFilter('all'); });
}
/** The id a vg:navigate event carries in its detail, if it carries one. */
function navigateId(e: Event): string | undefined {
  const detail: unknown = 'detail' in e ? e.detail : undefined;
  if(typeof detail !== 'object' || detail === null || !('id' in detail)) return undefined;
  return typeof detail.id === 'string' ? detail.id : undefined;
}

/* ---------- tooltip ---------- */
function wireTip(doc: Document, ov: HTMLElement): void {
  const tip = byId(doc, 'tip');
  let shown: Element | null = null;   /* the row the tooltip speaks of */
  let sent: Element | null = null;    /* the row whose tooltip Escape sent away */
  function hideTip(): void {
    tip.classList.remove('on');
    shown = sent = null;
  }
  function showTip(row: Element, x: number, y: number): void {
    if(row === sent) return;
    const t = tenseById(row.getAttribute('data-id')); if(!t) return;
    shown = row; sent = null;
    tip.innerHTML = tipHtml(t);
    tip.classList.add('on');
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - r.width - 8))}px`;
    tip.style.top = `${y + 18 + r.height > innerHeight ? y - r.height - 12 : y + 18}px`;
  }
  ov.addEventListener('mousemove', e => {
    const row = closest(e, '.ov-row');
    if(row) showTip(row, e.clientX, e.clientY); else hideTip();
  });
  ov.addEventListener('mouseleave', hideTip);
  ov.addEventListener('focusin', e => {
    const row = closest(e, '.ov-row'); if(!row) return;
    const r = row.getBoundingClientRect(); showTip(row, r.left + 40, r.bottom - 12);
  });
  ov.addEventListener('focusout', hideTip);
  /* Escape sends it away without moving the mouse or the focus; it stays
     away until one of them leaves the row (WCAG 1.4.13) */
  doc.addEventListener('keydown', e => {
    if(e.key !== 'Escape' || !shown) return;
    const row = shown;
    hideTip();
    sent = row;
  });
}

/* ---------- a panel that scrolls sideways ---------- */
/** The room left beside a focused word for its ring, which lies outside it. */
const RING_ROOM = 4;
/** Brings the word the keyboard reaches wholly into its panel: a browser
    lets it be once any part of it shows. A mouse's focus moves nothing,
    so that no word slides away under a click. */
function wirePanels(doc: Document): void {
  doc.querySelectorAll('.scroll').forEach(panel => panel.addEventListener('focusin', e => {
    if(!(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
    const word = e.target.getBoundingClientRect(), box = panel.getBoundingClientRect();
    const before = box.left + RING_ROOM - word.left, after = word.right - (box.right - RING_ROOM);
    if(before > 0) panel.scrollLeft -= before; else if(after > 0) panel.scrollLeft += after;
  }));
}

/* ---------- theme ---------- */
function wireTheme(doc: Document): void {
  byId(doc, 'theme').addEventListener('click', () => {
    const root = doc.documentElement;
    const cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = cur === 'dark' ? 'light' : 'dark';
  });
}

/** Starts the page: fills it, draws it and wires it, in that order.
    Throws if the document is not tenses.html: a part it needs is missing. */
export function init(doc: Document = document): void {
  const ov = render(doc);
  drawAll(doc);
  wireFilter(doc);
  wireTip(doc, ov);
  wirePanels(doc);
  wireTheme(doc);
}
