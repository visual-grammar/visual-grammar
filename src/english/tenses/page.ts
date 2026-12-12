/* English tenses: the page itself.

   init() fills the containers tenses.html leaves empty, draws each
   timeline and sketch at the width of its box, and wires the filter,
   the tooltip, the carousel and the page's own theme button. What is
   written comes from markup.ts and draw.ts; this file only touches the
   page. */
import { SHAPES, T, tenseById } from './data.ts';
import { sketchSvg, timelineSvg } from './draw.ts';
import {
  boardHtml, dotsHtml, overviewHtml, patternsHtml, shapeLegendHtml, tenseGroupsHtml, tipHtml,
} from './markup.ts';

/* ---------- the parts of the page ---------- */
function byId(doc: Document, id: string): HTMLElement {
  const el = doc.getElementById(id);
  if(!el) throw new Error(`tenses: the page has no #${id}`);
  return el;
}
/** The first element in root that matches and is of the kind asked for. */
function one<E extends Element>(root: Element, sel: string, kind: new () => E): E {
  const el = root.querySelector(sel);
  if(!(el instanceof kind)) throw new Error(`tenses: #${root.id} has no ${sel}`);
  return el;
}
function item<V>(list: readonly V[], i: number): V {
  const v = list[i];
  if(v === undefined) throw new RangeError(`tenses: nothing at ${i} of ${list.length}`);
  return v;
}
/** The nearest element at or above an event's target that matches. */
function closest(e: Event, sel: string): Element | null {
  return e.target instanceof Element ? e.target.closest(sel) : null;
}

/* ---------- overview, arrow sketches, cards ---------- */
function render(doc: Document): HTMLElement {
  const ov = byId(doc, 'ov');
  ov.innerHTML = overviewHtml(T);
  byId(doc, 'shape-legend').innerHTML = shapeLegendHtml(SHAPES);
  byId(doc, 'board').innerHTML = boardHtml(T);
  byId(doc, 'pat').innerHTML = patternsHtml(T, SHAPES);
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
    el.innerHTML = el.classList.contains('sk') ? sketchSvg(t, W) : timelineSvg(t, W, el.classList.contains('compact'));
  };
  const ro = new ResizeObserver(es => es.forEach(e => paint(e.target)));
  doc.querySelectorAll('.tl, .sk').forEach(el => { paint(el); ro.observe(el); });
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
function wireTip(doc: Document, ov: HTMLElement): HTMLElement {
  const tip = byId(doc, 'tip');
  function showTip(row: Element, x: number, y: number): void {
    const t = tenseById(row.getAttribute('data-id')); if(!t) return;
    tip.innerHTML = tipHtml(t);
    tip.classList.add('on');
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - r.width - 8))}px`;
    tip.style.top = `${y + 18 + r.height > innerHeight ? y - r.height - 12 : y + 18}px`;
  }
  ov.addEventListener('mousemove', e => {
    const row = closest(e, '.ov-row');
    if(row) showTip(row, e.clientX, e.clientY); else tip.classList.remove('on');
  });
  ov.addEventListener('mouseleave', () => tip.classList.remove('on'));
  ov.addEventListener('focusin', e => {
    const row = closest(e, '.ov-row'); if(!row) return;
    const r = row.getBoundingClientRect(); showTip(row, r.left + 40, r.bottom - 12);
  });
  ov.addEventListener('focusout', () => tip.classList.remove('on'));
  return tip;
}

/* ---------- carousel ---------- */
interface Drag { x: number; left: number; moved: boolean; id: number }

function wireCarousel(doc: Document, tip: HTMLElement): void {
  const car = byId(doc, 'car');
  const track = one(car, '.car-track', HTMLElement);
  const slides = [...track.querySelectorAll<HTMLElement>(':scope > .slide')];
  const tabs = [...car.querySelectorAll<HTMLElement>('[role="tab"]')];
  const prev = one(car, '.prev', HTMLButtonElement), next = one(car, '.next', HTMLButtonElement), count = one(car, '.count', HTMLElement);
  const dotsEl = byId(doc, 'dots');
  dotsEl.innerHTML = dotsHtml(slides.length);
  const dots = [...dotsEl.children];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0;

  const fit = (): void => { track.style.height = `${item(slides, cur).offsetHeight}px`; };
  function setActive(i: number): void {
    cur = i;
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    dots.forEach((d, j) => d.setAttribute('aria-current', String(j === i)));
    slides.forEach((s, j) => { s.inert = j !== i; });
    count.textContent = `${i+1} / ${slides.length}`;
    prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    fit();
  }
  /* the view a tab, an arrow, a dot or a key is scrolling the track to; a swipe has none */
  let aim: number | null = null;
  function go(i: number, smooth = true): void {
    i = Math.max(0, Math.min(slides.length - 1, i));
    aim = i;
    track.scrollTo({left: item(slides, i).offsetLeft, behavior: smooth && !reduce ? 'smooth' : 'auto'});
    setActive(i);
  }
  const nearest = (): number => {
    let best = 0, d = Infinity;
    slides.forEach((s, j) => { const dd = Math.abs(s.offsetLeft - track.scrollLeft); if(dd < d){ d = dd; best = j; } });
    return best;
  };

  tabs.forEach((b, i) => b.addEventListener('click', () => go(i)));
  dots.forEach((b, i) => b.addEventListener('click', () => go(i)));
  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  car.addEventListener('keydown', e => {
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    if(e.target instanceof Element && e.target.getAttribute('role') === 'tab') item(tabs, cur).focus();
  });

  let drag: Drag | null = null, swallowClick = false;

  /* touch & trackpad swipes scroll the track natively; settle on the nearest view */
  let st: number | undefined;
  track.addEventListener('scroll', () => {
    if(drag) return;
    window.clearTimeout(st);
    st = window.setTimeout(() => {
      if(aim !== null){
        /* still on its way there: a slow frame in the middle of the move is not its end */
        if(Math.abs(item(slides, aim).offsetLeft - track.scrollLeft) > 1) return;
        aim = null;
      }
      const i = nearest(); if(i !== cur) setActive(i);
    }, 90);
  }, {passive:true});
  /* a reader who takes hold of the track ends any move that was under way */
  const letGo = (): void => { aim = null; };
  track.addEventListener('wheel', letGo, {passive:true});
  track.addEventListener('touchstart', letGo, {passive:true});

  /* mouse: drag sideways to swipe */
  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    if(e.pointerType !== 'mouse' || e.button !== 0) return;
    aim = null;
    drag = {x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId};
  });
  window.addEventListener('pointermove', e => {
    if(!drag) return;
    const dx = e.clientX - drag.x;
    if(!drag.moved && Math.abs(dx) > 6){
      drag.moved = true;
      track.classList.add('dragging');
      try { track.setPointerCapture(drag.id); } catch { /* the pointer is gone: the drag goes on without it */ }
      tip.classList.remove('on');
    }
    if(drag.moved) track.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', e => {
    if(!drag) return;
    const dx = e.clientX - drag.x, moved = drag.moved;
    drag = null;
    if(!moved) return;
    track.classList.remove('dragging');
    const th = item(slides, 0).offsetWidth * 0.12;
    go(dx < -th ? cur + 1 : dx > th ? cur - 1 : cur);
    swallowClick = true;
    window.setTimeout(() => swallowClick = false, 60);
  });
  track.addEventListener('click', e => { if(swallowClick){ e.preventDefault(); e.stopPropagation(); } }, true);

  /* keep the height and position right when the page is resized */
  let lastW = 0;
  new ResizeObserver(() => {
    const w = track.clientWidth; if(w === lastW) return; lastW = w;
    track.scrollLeft = item(slides, cur).offsetLeft; fit();
  }).observe(track);
  slides.forEach(s => new ResizeObserver(() => { if(s === slides[cur]) fit(); }).observe(s));

  setActive(0);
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
  const tip = wireTip(doc, ov);
  wireCarousel(doc, tip);
  wireTheme(doc);
}
