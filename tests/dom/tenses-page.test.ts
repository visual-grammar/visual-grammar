// @vitest-environment happy-dom
/* english/tenses.html with its script: what a reader sees and can do.

   happy-dom has no layout: every size is 0 and nothing scrolls by
   itself. The sizes the page reads (the width of a drawing's box, the
   place and height of a carousel view, the size of the tooltip) are
   given here, and ResizeObserver is one that the test fires by hand. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { T, tenseById } from '../../src/english/tenses/data.ts';
import { sketchSvg, timelineSvg } from '../../src/english/tenses/draw.ts';
import { init } from '../../src/english/tenses/page.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
const SCRIPT = '<script src="tenses.js"></script>';
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace(SCRIPT, '');

/* ---------- what happy-dom does not have ---------- */
class FakeResizeObserver implements ResizeObserver {
  static all: FakeResizeObserver[] = [];
  readonly seen: Element[] = [];
  private readonly callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback){
    this.callback = callback;
    FakeResizeObserver.all.push(this);
  }
  observe(el: Element): void { this.seen.push(el); }
  unobserve(): void { /* never asked for */ }
  disconnect(): void { /* never asked for */ }
  fire(): void {
    this.callback(this.seen.map(target => ({
      target, contentRect: target.getBoundingClientRect(), borderBoxSize: [], contentBoxSize: [], devicePixelContentBoxSize: [],
    })), this);
  }
}
/** Tells the page its boxes have changed size. */
const resize = (): void => FakeResizeObserver.all.forEach(o => { if(o.seen.length) o.fire(); });

/** The sizes the page finds. A test changes them and calls resize(). */
const layout = { compact: 0, tl: 0, sk: 0, track: 0, slideHeights: [300, 420, 360] };
let system = { dark: false, reducedMotion: false };

const slideIndex = (el: Element): number => [...document.querySelectorAll('.car-track > .slide')].indexOf(el);

/** Every listener a test's page put on the document or the window, taken off again after the test. */
let listened: { target: EventTarget; args: Parameters<EventTarget['addEventListener']> }[] = [];

function must(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector<HTMLElement>(sel);
  if(!el) throw new Error(`the page has no ${sel}`);
  return el;
}
function button(sel: string): HTMLButtonElement {
  const el = must(sel);
  if(!(el instanceof HTMLButtonElement)) throw new Error(`${sel} is not a button`);
  return el;
}
const list = (sel: string, root: ParentNode = document): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(sel)];
const click = (el: Element): boolean => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const press = (f: string): boolean => click(must(`.filters button[data-f="${f}"]`));
/** The times whose cards can be seen. */
const shown = (): (string | undefined)[] => list('.group').filter(g => !g.hidden).map(g => g.dataset['time']);
const pressed = (): (string | undefined)[] => list('.filters button').filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset['f']);
/** HTML text as the document writes it back: <line/> comes back as <line></line>. */
const written = (html: string): string => { const d = document.createElement('div'); d.innerHTML = html; return d.innerHTML; };

beforeEach(() => {
  document.body.innerHTML = BODY;
  document.documentElement.removeAttribute('data-theme');
  Object.assign(layout, { compact: 0, tl: 0, sk: 0, track: 0 });
  system = { dark: false, reducedMotion: false };
  FakeResizeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' ? system.dark : query === '(prefers-reduced-motion: reduce)' ? system.reducedMotion : false,
  }));
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('innerHeight', 700);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function(this: HTMLElement){
    if(this.classList.contains('sk')) return layout.sk;
    if(this.classList.contains('compact')) return layout.compact;
    if(this.classList.contains('tl')) return layout.tl;
    if(this.classList.contains('car-track')) return layout.track;
    return 0;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function(this: HTMLElement){
    return Math.max(0, slideIndex(this)) * layout.track;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function(this: HTMLElement){
    return slideIndex(this) < 0 ? 0 : layout.track;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function(this: HTMLElement){
    return layout.slideHeights[slideIndex(this)] ?? 0;
  });
  listened = [];
  const targets: EventTarget[] = [document, window];
  for(const target of targets){
    const add = target.addEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((...args: Parameters<EventTarget['addEventListener']>) => {
      listened.push({ target, args });
      add(...args);
    });
  }
});

afterEach(() => {
  for(const { target, args } of listened) target.removeEventListener(...args);
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the page as it is written', () => {
  it('loads its script as one classic script at the end of the body, and has no script of its own', () => {
    expect(PAGE.match(/<script\b[^>]*>/g)).toEqual([
      '<script src="../assets/shell.js" data-lang="en" data-topic="tenses">', '<script src="tenses.js">']);
    expect(PAGE).toMatch(/<script src="tenses\.js"><\/script>\s*<\/body>\s*<\/html>\s*$/);
    expect(PAGE.indexOf('<script src="../assets/shell.js"')).toBeLessThan(PAGE.indexOf('</head>'));
    expect(BODY).not.toContain('<script');
  });

  it('leaves empty the places its script fills', () => {
    for(const id of ['ov', 'shape-legend', 'board', 'pat', 'tense-root', 'dots', 'tip']){
      expect(must(`#${id}`).innerHTML, id).toBe('');
    }
  });

  it('links its grid only to tenses, and each tense once', () => {
    expect(list('.mx a').map(a => a.getAttribute('href')).sort()).toEqual(T.map(t => `#${t.id}`).sort());
  });

  it('asks only for timelines of tenses there are', () => {
    const boxes = list('.tl[data-id]');
    expect(boxes.length).toBeGreaterThan(0);
    for(const box of boxes) expect(tenseById(box.dataset['id']), box.dataset['id']).toBeDefined();
  });
});

describe('the twelve cards', () => {
  beforeEach(() => init(document));

  it('are twelve, in three groups of four: past, present, future', () => {
    expect(list('#tense-root article.card')).toHaveLength(12);
    expect(list('#tense-root .group').map(g => [g.dataset['time'], list('article.card', g).length])).toEqual([
      ['past', 4], ['present', 4], ['future', 4]]);
    expect(list('#tense-root article.card').map(c => c.id)).toEqual(T.map(t => t.id));
  });

  it('are all shown to begin with', () => {
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
  });

  it('say what the data says', () => {
    const text = (html: string): string => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
    for(const t of T){
      const card = must(`#${t.id}`);
      expect(must('h3', card).textContent).toBe(t.name);
      expect(must('.formula', card).textContent).toBe(t.formula);
      expect(must('.sum', card).textContent).toBe(t.sum);
      expect(list('.se dd', card).map(d => d.textContent)).toEqual([t.start, t.end]);
      expect(list('.uses li', card)).toHaveLength(t.uses.length);
      expect(list('.ex li', card).map(li => li.textContent)).toEqual([`+${text(t.ex[0])}`, `−${text(t.ex[1])}`, `?${text(t.ex[2])}`]);
      expect(list('.chip', card).map(c => c.textContent)).toEqual([...t.signals]);
      expect(list('.watch li', card).map(li => li.textContent)).toEqual(t.watch.map(text));
      expect(must('.tl', card).getAttribute('aria-label')).toBe(`Timeline for the ${t.name}. Starts: ${t.start} Ends: ${t.end}`);
    }
  });

  it('are where every link to a tense on the page leads', () => {
    const targets = list('a[href^="#"]').map(a => (a.getAttribute('href') ?? '').slice(1));
    for(const id of targets) expect(document.getElementById(id), `#${id}`).not.toBeNull();
    for(const t of T) expect(targets.filter(id => id === t.id).length, t.id).toBeGreaterThanOrEqual(4);
    expect(new Set(list('[id]').map(e => e.id)).size, 'no id is used twice').toBe(list('[id]').length);
  });
});

describe('the overview', () => {
  beforeEach(() => init(document));

  it('has a row for each tense under its time', () => {
    expect(list('#ov .ov-group').map(g => g.textContent)).toEqual(['Past', 'Present', 'Future']);
    expect(list('#ov .ov-row').map(r => [r.getAttribute('href'), must('.ov-name', r).textContent])).toEqual(T.map(t => [`#${t.id}`, t.name]));
  });

  it('has the board: three times, twelve tenses, each with its "write" example', () => {
    expect(list('#board .board-side').map(s => s.textContent)).toEqual(['PAST', 'PRESENT', 'FUTURE']);
    expect(list('#board .board-cell')).toHaveLength(12);
    expect(list('#board .board-cell u').map(u => u.textContent).sort()).toEqual(T.map(t => t.vf).sort());
  });

  it('has the patterns: four shapes by three times', () => {
    expect(list('#pat .pat-row')).toHaveLength(4);
    for(const row of list('#pat .pat-row')) expect(list('.pat-cell', row)).toHaveLength(3);
    expect(list('#shape-legend > div')).toHaveLength(4);
  });
});

describe('the drawings', () => {
  it('are not drawn in a box that has no width', () => {
    init(document);
    expect(list('.tl, .sk').length).toBe(12 + 12 + 2 + 12 + 12);
    for(const box of list('.tl, .sk')) expect(box.innerHTML).toBe('');
  });

  it('are drawn at the width of their box: the full timeline, the compact one and the sketch', () => {
    Object.assign(layout, { compact: 240, tl: 560.4, sk: 150 });
    init(document);
    for(const t of T){
      expect(must(`#${t.id} .tl`).innerHTML).toBe(written(timelineSvg(t, 560, false)));
      expect(must(`#ov .tl[data-id="${t.id}"]`).innerHTML).toBe(written(timelineSvg(t, 240, true)));
      expect(must(`#board .sk[data-id="${t.id}"]`).innerHTML).toBe(written(sketchSvg(t, 150)));
      expect(must(`#pat .sk[data-id="${t.id}"]`).innerHTML).toBe(written(sketchSvg(t, 150)));
    }
    /* and the two the page itself asks for, in "Present perfect or past simple?" */
    expect(list('#exceptions .tl').map(b => must('svg', b).getAttribute('width'))).toEqual(['560', '560']);
    expect(list('.tl svg, .sk svg')).toHaveLength(50);
  });

  it('are drawn again when their box changes width, and left alone when it does not', () => {
    Object.assign(layout, { compact: 240, tl: 560, sk: 150 });
    init(document);
    const box = must('#past-perfect .tl'), sketch = must('#board .sk');
    const first = box.firstElementChild, firstSketch = sketch.firstElementChild;
    resize();
    expect(box.firstElementChild).toBe(first);
    expect(sketch.firstElementChild).toBe(firstSketch);
    Object.assign(layout, { tl: 320, sk: 200 });
    resize();
    expect(box.firstElementChild).not.toBe(first);
    expect(must('svg', box).getAttribute('width')).toBe('320');
    expect(must('svg', sketch).getAttribute('width')).toBe('200');
    expect(must('#ov .tl svg').getAttribute('width')).toBe('240');
  });

  it('stay as they are while their box has no width', () => {
    Object.assign(layout, { compact: 240, tl: 560, sk: 150 });
    init(document);
    Object.assign(layout, { compact: 0, tl: 0, sk: 0 });
    resize();
    expect(must('#past-perfect .tl svg').getAttribute('width')).toBe('560');
    expect(list('.tl svg, .sk svg')).toHaveLength(50);
  });

  it('are watched for every box, and only a box that names a tense is drawn in', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="tl" id="stray" data-id="no-such-tense">kept</div><div class="sk" id="bare">kept</div>');
    Object.assign(layout, { compact: 240, tl: 560, sk: 150 });
    init(document);
    expect(must('#stray').innerHTML).toBe('kept');
    expect(must('#bare').innerHTML).toBe('kept');
    const watched = FakeResizeObserver.all.flatMap(o => o.seen).filter(el => el.matches('.tl, .sk'));
    expect(watched).toHaveLength(52);
  });
});

describe('the filter', () => {
  beforeEach(() => init(document));

  it('shows the cards of one time and hides the others', () => {
    for(const time of ['past', 'present', 'future']){
      press(time);
      expect(shown()).toEqual([time]);
      expect(pressed()).toEqual([time]);
      expect(list('.group').filter(g => g.hidden)).toHaveLength(2);
    }
  });

  it('shows all twelve again with "All 12"', () => {
    press('future');
    press('all');
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
    expect(list('.filters button').map(b => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
  });

  it('goes back to all when a link to a tense is clicked, so the card it leads to can be seen', () => {
    press('future');
    click(must('#ov .ov-row[href="#past-simple"] .ov-name'));
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
    press('present');
    click(must('.mx a[href="#future-perfect"] code'));
    expect(shown()).toEqual(['past', 'present', 'future']);
    press('past');
    click(must('#board .board-cell[href="#present-simple"]'));
    expect(pressed()).toEqual(['all']);
  });

  it('stays as it is when a link to another part of the page is clicked, or something that is no link', () => {
    press('past');
    click(must('nav a[href="#overview"]'));
    click(must('h1'));
    click(must('#past-simple h3'));
    document.dispatchEvent(new MouseEvent('click'));
    expect(shown()).toEqual(['past']);
    expect(pressed()).toEqual(['past']);
  });

  it('goes back to all when the site shell says it is about to go to a tense', () => {
    press('past');
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'future-continuous' } }));
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
  });

  it('stays as it is when the shell goes to another part of the page', () => {
    press('past');
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'exceptions' } }));
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'grid' } }));
    expect(shown()).toEqual(['past']);
  });

  it('stays as it is, and does not fail, when the event says nothing it can use', () => {
    press('present');
    const send = (e: Event): boolean => document.dispatchEvent(e);
    expect(() => {
      send(new Event('vg:navigate'));
      send(new CustomEvent('vg:navigate'));
      send(new CustomEvent('vg:navigate', { detail: 'past-simple' }));
      send(new CustomEvent('vg:navigate', { detail: {} }));
      send(new CustomEvent('vg:navigate', { detail: { id: 7 } }));
      send(new CustomEvent('vg:navigate', { detail: { id: null } }));
    }).not.toThrow();
    expect(shown()).toEqual(['present']);
  });
});

describe('the tooltip of the overview', () => {
  let tip: HTMLElement;
  const over = (el: Element, x: number, y: number): boolean => el.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }));

  beforeEach(() => {
    init(document);
    tip = must('#tip');
    vi.spyOn(tip, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 60));
  });

  it('says when a tense starts and ends while the mouse is over its row', () => {
    over(must('#ov .ov-row[data-id="past-perfect"] .ov-ex'), 300, 200);
    expect(tip.classList.contains('on')).toBe(true);
    expect(tip.textContent).toBe('Past perfectStarts Before another moment in the past.Ends Finished before that moment.');
    expect([tip.style.left, tip.style.top]).toEqual(['314px', '218px']);
  });

  it('follows the mouse from row to row', () => {
    over(must('#ov .ov-row[data-id="past-perfect"]'), 300, 200);
    over(must('#ov .ov-row[data-id="future-simple"]'), 310, 420);
    expect(must('b', tip).textContent).toBe('Future simple');
    expect([tip.style.left, tip.style.top]).toEqual(['324px', '438px']);
  });

  it('stays inside the window: left of its right edge, above the mouse near the bottom, never off the left', () => {
    over(must('#ov .ov-row[data-id="future-simple"]'), 990, 690);
    expect([tip.style.left, tip.style.top]).toEqual(['792px', '618px']);   /* 1000 − 200 − 8; 690 − 60 − 12 */
    over(must('#ov .ov-row[data-id="future-simple"]'), -40, 10);
    expect([tip.style.left, tip.style.top]).toEqual(['8px', '28px']);
  });

  it('goes when the mouse is over the overview but not over a row, or leaves it', () => {
    const row = must('#ov .ov-row');
    over(row, 300, 200);
    over(must('#ov .ov-head'), 300, 100);
    expect(tip.classList.contains('on')).toBe(false);
    over(row, 300, 200);
    expect(tip.classList.contains('on')).toBe(true);
    must('#ov').dispatchEvent(new MouseEvent('mouseleave'));
    expect(tip.classList.contains('on')).toBe(false);
  });

  it('shows by a row that takes the keyboard focus, and goes when the focus leaves', () => {
    const row = must('#ov .ov-row[data-id="present-continuous"]');
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 400, 600, 40));
    row.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(true);
    expect(must('b', tip).textContent).toBe('Present continuous');
    expect([tip.style.left, tip.style.top]).toEqual(['154px', '446px']);   /* 100 + 40 + 14; 440 − 12 + 18 */
    row.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(false);
  });

  it('does not show for focus on something that is not a row', () => {
    must('#ov .ov-head').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(false);
    expect(tip.innerHTML).toBe('');
  });

  it('does not show for a row that names no tense', () => {
    must('#ov').insertAdjacentHTML('beforeend', '<a class="ov-row" id="stray" data-id="no-such-tense">x</a>');
    over(must('#stray'), 300, 200);
    expect(tip.classList.contains('on')).toBe(false);
    expect(tip.innerHTML).toBe('');
  });
});

describe('the carousel of overviews', () => {
  let track: HTMLElement;
  let scrollTo: ReturnType<typeof vi.fn<(options: ScrollToOptions) => void>>;
  const tabs = (): HTMLElement[] => list('#car [role="tab"]');
  const dots = (): HTMLElement[] => list('#dots button');
  const slides = (): HTMLElement[] => list('.car-track > .slide');
  /** The view that is showing: where every sign of it agrees, else −1. */
  const view = (): number => {
    const signs = [
      tabs().map(b => b.getAttribute('aria-selected')).indexOf('true'),
      tabs().map(b => b.tabIndex).indexOf(0),
      dots().map(d => d.getAttribute('aria-current')).indexOf('true'),
      slides().map(s => s.inert).indexOf(false),
      Number(must('#car .count').textContent.split(' / ')[0]) - 1,
    ];
    return signs.every(s => s === signs[0]) ? signs[0] ?? -1 : -1;
  };
  const key = (el: Element, k: string): KeyboardEvent => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    el.dispatchEvent(e);
    return e;
  };
  const pointer = (target: EventTarget, type: string, init: PointerEventInit): boolean =>
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse', button: 0, pointerId: 7, ...init }));

  function start(): void {
    layout.track = 900;
    track = must('.car-track');
    scrollTo = vi.fn<(options: ScrollToOptions) => void>();
    vi.spyOn(track, 'scrollTo').mockImplementation((...args: unknown[]) => { scrollTo(args[0] as ScrollToOptions); });
    init(document);
  }

  it('starts on the first of three views', () => {
    start();
    expect(view()).toBe(0);
    expect(tabs().map(b => b.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(tabs().map(b => b.tabIndex)).toEqual([0, -1, -1]);
    expect(dots()).toHaveLength(3);
    expect(dots().map(d => d.getAttribute('aria-label'))).toEqual(['Show view 1', 'Show view 2', 'Show view 3']);
    expect(slides().map(s => s.inert)).toEqual([false, true, true]);
    expect(must('#car .count').textContent).toBe('1 / 3');
    expect(button('#car .prev').disabled).toBe(true);
    expect(button('#car .next').disabled).toBe(false);
    expect(track.style.height).toBe('300px');
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('switches view with the tabs', () => {
    start();
    click(tabs()[2] ?? track);
    expect(view()).toBe(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 1800, behavior: 'smooth' });
    expect(track.style.height).toBe('360px');
    click(tabs()[1] ?? track);
    expect(view()).toBe(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 900, behavior: 'smooth' });
    expect(track.style.height).toBe('420px');
  });

  it('switches view with the arrows, which stop at the first and the last', () => {
    start();
    const prev = button('#car .prev'), next = button('#car .next');
    click(next);
    expect(view()).toBe(1);
    expect([prev.disabled, next.disabled]).toEqual([false, false]);
    click(next);
    expect(view()).toBe(2);
    expect([prev.disabled, next.disabled]).toEqual([false, true]);
    click(prev);
    click(prev);
    expect(view()).toBe(0);
    expect([prev.disabled, next.disabled]).toEqual([true, false]);
    expect(must('#car .count').textContent).toBe('1 / 3');
  });

  it('switches view with the dots', () => {
    start();
    click(dots()[2] ?? track);
    expect(view()).toBe(2);
    click(dots()[0] ?? track);
    expect(view()).toBe(0);
  });

  it('switches view with the left and right arrow keys, and stops at the ends', () => {
    start();
    const e = key(track, 'ArrowRight');
    expect(e.defaultPrevented).toBe(true);
    expect(view()).toBe(1);
    key(track, 'ArrowRight');
    key(track, 'ArrowRight');
    expect(view()).toBe(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 1800, behavior: 'smooth' });
    key(track, 'ArrowLeft');
    key(track, 'ArrowLeft');
    key(track, 'ArrowLeft');
    expect(view()).toBe(0);
  });

  it('moves the focus to the new tab when the key is pressed on a tab, and not otherwise', () => {
    start();
    tabs()[0]?.focus();
    key(tabs()[0] ?? track, 'ArrowRight');
    expect(document.activeElement).toBe(tabs()[1]);
    key(track, 'ArrowRight');
    expect(view()).toBe(2);
    expect(document.activeElement).toBe(tabs()[1]);     /* the key was not pressed on a tab: the focus stays */
    key(tabs()[1] ?? track, 'ArrowLeft');
    expect(view()).toBe(1);
    expect(document.activeElement).toBe(tabs()[1]);
    key(tabs()[1] ?? track, 'ArrowLeft');
    expect(document.activeElement).toBe(tabs()[0]);
  });

  it('leaves other keys alone', () => {
    start();
    for(const k of ['Enter', 'Tab', 'ArrowDown', ' ']){
      expect(key(tabs()[0] ?? track, k).defaultPrevented, k).toBe(false);
    }
    expect(view()).toBe(0);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('moves at once for a reader who asked for less motion', () => {
    system.reducedMotion = true;
    start();
    click(must('#car .next'));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 900, behavior: 'auto' });
  });

  it('settles on the nearest view a little after a swipe has scrolled the track', () => {
    vi.useFakeTimers();
    start();
    track.scrollLeft = 900 + 120;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(80);
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(80);
    expect(view()).toBe(0);            /* still scrolling: each scroll starts the wait again */
    vi.advanceTimersByTime(10);
    expect(view()).toBe(1);
    expect(track.style.height).toBe('420px');
    track.scrollLeft = 1800 - 440;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(2);
    track.scrollLeft = 1800 + 30;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(2);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('keeps the view an arrow asked for while the track is still moving there, however slowly', () => {
    vi.useFakeTimers();
    start();
    button('#car .next').click();
    expect(view()).toBe(1);
    /* the move stalls a third of the way: longer than the wait, and nearer to the view it left */
    track.scrollLeft = 300;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(200);
    expect(view()).toBe(1);
    /* so the next press counts from the view that was asked for, not from the one in passing */
    button('#car .next').click();
    expect(view()).toBe(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 1800, behavior: 'smooth' });
    track.scrollLeft = 1800;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(2);
    /* arrived: a swipe is followed again */
    track.scrollLeft = 900 + 10;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(1);
  });

  it.each(['wheel', 'touchstart'])('lets a reader take the track back with a %s while it is moving', type => {
    vi.useFakeTimers();
    start();
    button('#car .next').click();
    track.dispatchEvent(new Event(type));
    track.scrollLeft = 1800 - 100;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(2);
  });

  it('lets a reader take the track back with the mouse while it is moving', () => {
    vi.useFakeTimers();
    start();
    button('#car .next').click();
    pointer(track, 'pointerdown', { clientX: 400 });
    pointer(window, 'pointerup', { clientX: 400 });
    track.scrollLeft = 20;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(90);
    expect(view()).toBe(0);
  });

  it('goes to the next or the previous view when the mouse drags the track far enough', () => {
    start();
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 496 });
    expect(track.classList.contains('dragging')).toBe(false);
    pointer(window, 'pointermove', { clientX: 300 });
    expect(track.classList.contains('dragging')).toBe(true);
    expect(track.scrollLeft).toBe(200);
    pointer(window, 'pointermove', { clientX: 250 });
    expect(track.scrollLeft).toBe(250);
    pointer(window, 'pointerup', { clientX: 250 });
    expect(track.classList.contains('dragging')).toBe(false);
    expect(view()).toBe(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 900, behavior: 'smooth' });

    pointer(track, 'pointerdown', { clientX: 300 });
    pointer(window, 'pointermove', { clientX: 700 });
    pointer(window, 'pointerup', { clientX: 700 });
    expect(view()).toBe(0);
  });

  it('comes back to the same view after a short drag: under 12% of the width', () => {
    start();
    click(must('#car .next'));
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 400 });
    pointer(window, 'pointerup', { clientX: 400 });       /* 100 px of 900: under 108 */
    expect(view()).toBe(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 900, behavior: 'smooth' });
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 600 });
    pointer(window, 'pointerup', { clientX: 600 });
    expect(view()).toBe(1);
    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('hides the tooltip when a drag begins', () => {
    start();
    const tip = must('#tip');
    must('#ov .ov-row').dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 300, clientY: 200 }));
    expect(tip.classList.contains('on')).toBe(true);
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 480 });
    expect(tip.classList.contains('on')).toBe(false);
    pointer(window, 'pointerup', { clientX: 480 });
  });

  it('does not follow a link under the mouse at the end of a drag, and follows it again a moment later', () => {
    vi.useFakeTimers();
    start();
    const row = must('#ov .ov-row');
    const seen = vi.fn();
    row.addEventListener('click', seen);
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 480 });
    pointer(window, 'pointerup', { clientX: 480 });
    const swallowed = new MouseEvent('click', { bubbles: true, cancelable: true });
    row.dispatchEvent(swallowed);
    expect(swallowed.defaultPrevented).toBe(true);
    expect(seen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60);
    const followed = new MouseEvent('click', { bubbles: true, cancelable: true });
    row.dispatchEvent(followed);
    expect(followed.defaultPrevented).toBe(false);
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('takes a press that does not move as a click, not a drag', () => {
    start();
    pointer(track, 'pointerdown', { clientX: 500 });
    pointer(window, 'pointermove', { clientX: 503 });
    pointer(window, 'pointerup', { clientX: 503 });
    expect(scrollTo).not.toHaveBeenCalled();
    expect(track.scrollLeft).toBe(0);
    const e = new MouseEvent('click', { bubbles: true, cancelable: true });
    must('#ov .ov-row').dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
  });

  it('drags with the main mouse button only: a finger scrolls the track by itself', () => {
    start();
    pointer(track, 'pointerdown', { clientX: 500, pointerType: 'touch' });
    pointer(window, 'pointermove', { clientX: 200 });
    pointer(window, 'pointerup', { clientX: 200 });
    pointer(track, 'pointerdown', { clientX: 500, pointerType: 'pen' });
    pointer(window, 'pointermove', { clientX: 200 });
    pointer(track, 'pointerdown', { clientX: 500, button: 2 });
    pointer(window, 'pointermove', { clientX: 200 });
    pointer(window, 'pointerup', { clientX: 200 });
    expect(track.classList.contains('dragging')).toBe(false);
    expect(track.scrollLeft).toBe(0);
    expect(view()).toBe(0);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('keeps the pointer for the drag, and drags on if the browser will not give it', () => {
    start();
    const capture = vi.spyOn(track, 'setPointerCapture').mockImplementation(() => { throw new DOMException('no such pointer', 'NotFoundError'); });
    pointer(track, 'pointerdown', { clientX: 500, pointerId: 31 });
    expect(() => pointer(window, 'pointermove', { clientX: 300 })).not.toThrow();
    expect(capture).toHaveBeenCalledExactlyOnceWith(31);
    expect(track.scrollLeft).toBe(200);
    pointer(window, 'pointerup', { clientX: 300 });
    expect(view()).toBe(1);
  });

  it('does not settle by itself while the mouse is dragging', () => {
    vi.useFakeTimers();
    start();
    pointer(track, 'pointerdown', { clientX: 500 });
    track.scrollLeft = 950;
    track.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(200);
    expect(view()).toBe(0);
    pointer(window, 'pointerup', { clientX: 500 });
  });

  it('does not let the browser drag a picture or a link out of the track', () => {
    start();
    const e = new Event('dragstart', { bubbles: true, cancelable: true });
    must('#ov .ov-row').dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('keeps its place and its height when the page changes width', () => {
    start();
    click(must('#car .next'));
    layout.track = 600;
    layout.slideHeights = [300, 510, 360];
    track.scrollLeft = 0;
    resize();
    expect(track.scrollLeft).toBe(600);
    expect(track.style.height).toBe('510px');
    /* the same width again: nothing is moved */
    track.scrollLeft = 5;
    resize();
    expect(track.scrollLeft).toBe(5);
    layout.slideHeights = [300, 420, 360];
  });

  it('is as high as the view that is showing, also when that view changes height', () => {
    start();
    const observerOf = (el: Element): FakeResizeObserver => {
      const o = FakeResizeObserver.all.find(x => x.seen.length === 1 && x.seen[0] === el);
      if(!o) throw new Error('nothing watches this element');
      return o;
    };
    const [first, second] = slides();
    if(!first || !second) throw new Error('the page has no views');
    layout.slideHeights = [333, 999, 360];
    observerOf(second).fire();                 /* a view that is not showing: no change */
    expect(track.style.height).toBe('300px');
    observerOf(first).fire();
    expect(track.style.height).toBe('333px');
    layout.slideHeights = [300, 420, 360];
  });
});

describe('the page\'s own theme button', () => {
  beforeEach(() => init(document));
  const root = document.documentElement;

  it('turns a light page dark, and dark light again', () => {
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('light');
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
  });

  it('turns the page light first when the system is dark', () => {
    system.dark = true;
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('light');
  });

  it('goes by the theme already chosen, not by the system', () => {
    system.dark = true;
    root.dataset['theme'] = 'light';
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
  });
});

describe('a page that is not tenses.html', () => {
  it.each(['ov', 'shape-legend', 'board', 'pat', 'tense-root', 'tip', 'car', 'dots', 'theme'])('is refused when it has no #%s', id => {
    must(`#${id}`).removeAttribute('id');
    expect(() => init(document)).toThrow(`the page has no #${id}`);
  });

  it.each(['.car-track', '.prev', '.next', '.count'])('is refused when its carousel has no %s', sel => {
    must(`#car ${sel}`).classList.remove(sel.slice(1));
    expect(() => init(document)).toThrow(`#car has no ${sel}`);
  });

  it('is refused when its carousel has no views', () => {
    for(const s of list('.car-track > .slide')) s.classList.remove('slide');
    expect(() => init(document)).toThrow(RangeError);
    expect(list('#dots button')).toHaveLength(0);
  });

  it('is refused when its carousel has fewer tabs than views and a key asks for the missing one', () => {
    layout.track = 900;
    list('#car [role="tab"]').slice(1).forEach(b => b.remove());
    init(document);
    const thrown: unknown[] = [];
    const tab = must('#car [role="tab"]');
    /* happy-dom reports what a listener throws to the window, as a browser does */
    window.addEventListener('error', e => { thrown.push(e.error); e.preventDefault(); });
    try {
      tab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    } catch(e) { thrown.push(e); }
    expect(thrown.map(e => e instanceof RangeError)).toEqual([true]);
  });
});

describe('the script the page loads', () => {
  it('starts the page by itself', async () => {
    expect(list('article.card')).toHaveLength(0);
    await import('../../src/english/tenses.ts');
    expect(list('article.card')).toHaveLength(12);
    expect(list('#ov .ov-row')).toHaveLength(12);
    expect(list('#dots button')).toHaveLength(3);
  });
});
