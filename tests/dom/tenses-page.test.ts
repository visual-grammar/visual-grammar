// @vitest-environment happy-dom
/* english/tenses.html with its script: what a reader sees and can do.

   happy-dom has no layout: every size is 0. The sizes the page reads
   (the width of a drawing's box, the size of the tooltip) are given
   here, and ResizeObserver is one that the test fires by hand. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { T, tenseById } from '../../src/english/tenses/data.ts';
import { timelineSvg } from '../../src/english/tenses/draw.ts';
import { init } from '../../src/english/tenses/page.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
const SCRIPT = '<script src="tenses.js"></script>';
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace(SCRIPT, '');
/** The page's own style sheet. */
const STYLE = /<style>([\s\S]*)<\/style>/.exec(PAGE)?.[1] ?? '';

/* The overview had three views until 2026-12-19: "Timeline", "Arrow sketch" and
   "Patterns", in a carousel. The last two followed another person's chart and
   were taken off, and the carousel with them. What they were made of: */
const GONE = {
  /* their parts, the carousel's, and the marks only they drew */
  parts: ['#car', '.car-bar', '.car-track', '.tabs', '[role="tab"]', '[role="tablist"]', '[role="tabpanel"]',
    '[aria-roledescription]', '.prev', '.next', '.count', '#dots', '.dots', '.slide', '#slide-0', '#slide-1', '#slide-2',
    '.slide-cap', '#shape-legend', '.paper', '.board', '#board', '.board-cell', '#pat', '.pat', '.pat-cell', '.sk', '.ico',
    'pattern', '.hatch', '[id^="hatch-"]', '[id^="ah-"]'],
  /* the classes their style sheet named */
  classes: ['car', 'car-bar', 'car-nav', 'car-track', 'tabs', 'slide', 'slide-cap', 'dots', 'sk', 'sk-axis', 'sk-head',
    'sk-tick', 'sk-lbl', 'sk-m', 'wedge', 'wedge-bg', 'ico', 'hatch', 'paper', 'board', 'board-side', 'board-cell', 'gs',
    'g0', 'mk', 'say', 'pat', 'pat-h', 'pat-row', 'pat-lbl', 'pat-cell', 'pat-f',
    'f-past', 'f-present', 'f-future', 'f-ink', 'h-past', 'h-present', 'h-future', 'h-ink'],
  /* what a reader read on them, written in the page */
  words: ['Arrow sketch', 'Patterns', 'Three ways', 'Swipe', 'tabs and arrows', 'Previous view', 'Next view', 'Click a box',
    'Learn four shapes'],
  /* and what their script wrote in */
  drawn: ['Straight arrow', 'Wedge', 'Slope', 'I wrote a letter', 'Show view'],
};
/** Those of the words that are in a text: a short list to read when a test fails, not the whole text. */
const foundIn = (text: string, words: readonly string[]): string[] => words.filter(w => text.includes(w));
/** What the keyboard can stop at. */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]';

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
const layout = { compact: 0, tl: 0 };
let system = { dark: false };

/** Every listener a test's page put on the document or the window, taken off again after the test. */
let listened: { target: EventTarget; args: Parameters<EventTarget['addEventListener']> }[] = [];

function must(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector<HTMLElement>(sel);
  if(!el) throw new Error(`the page has no ${sel}`);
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
  Object.assign(layout, { compact: 0, tl: 0 });
  system = { dark: false };
  FakeResizeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' ? system.dark : false,
  }));
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('innerHeight', 700);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function(this: HTMLElement){
    if(this.classList.contains('compact')) return layout.compact;
    if(this.classList.contains('tl')) return layout.tl;
    return 0;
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
    for(const id of ['ov', 'tense-root', 'tip']){
      expect(must(`#${id}`).innerHTML, id).toBe('');
    }
  });

  it('has one overview: a heading, the timeline\'s sentence, its legend and the box for its rows, with no carousel', () => {
    const overview = must('#overview');
    expect([...overview.children].map(e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${e.className.replace(' ', '.')}`)).toEqual([
      'h2.', 'p.sub', 'div.panel', 'div#ov.panel.ov']);
    expect(must('h2', overview).textContent).toBe('All twelve at a glance');
    expect(must('.sub', overview).textContent).toBe(
      'Every row uses the same axis, with now in the middle. Hover a row for its start and end; click it to jump to the details.');
    expect(list('.legend > div', overview).map(d => must('b', d).textContent)).toEqual(['Dot', 'Bar', 'Fading end', 'Ring', 'Small dots', 'Dashed link']);
  });

  it('has none of the views taken off, nor their carousel, nor their marks, nor their words', () => {
    expect(GONE.parts.filter(sel => list(sel).length > 0)).toEqual([]);
    expect(foundIn(PAGE, GONE.words)).toEqual([]);
  });

  it('keeps no style for them', () => {
    const styled = (c: string): boolean => new RegExp(`\\.${c}(?![\\w-])`).test(STYLE);
    expect(GONE.classes.filter(styled)).toEqual([]);
    /* and what the timeline's own style needs is still there */
    const KEPT = ['legend', 'keys', 'ov', 'ov-row', 'tl', 'axis', 'link', 'arr', 'ring', 'ref'];
    expect(KEPT.filter(styled)).toEqual(KEPT);
  });

  it('keeps one marker for its drawings, the arrowhead of a timeline\'s link, and nothing else to point at', () => {
    expect(list('svg defs > *').map(e => `${e.tagName.toLowerCase()}#${e.id}`)).toEqual(['marker#arr']);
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
    /* each tense is linked twice: by its row of the overview and by its place in the grid */
    for(const t of T){
      expect(targets.filter(id => id === t.id), t.id).toHaveLength(2);
      expect(list(`#ov .ov-row[href="#${t.id}"]`), t.id).toHaveLength(1);
      expect(list(`.mx a[href="#${t.id}"]`), t.id).toHaveLength(1);
    }
    expect(new Set(list('[id]').map(e => e.id)).size, 'no id is used twice').toBe(list('[id]').length);
  });
});

describe('the overview', () => {
  beforeEach(() => init(document));

  it('has a row for each tense under its time', () => {
    expect(list('#ov .ov-group').map(g => g.textContent)).toEqual(['Past', 'Present', 'Future']);
    expect(list('#ov .ov-row').map(r => [r.getAttribute('href'), must('.ov-name', r).textContent])).toEqual(T.map(t => [`#${t.id}`, t.name]));
  });

  it('stands alone once drawn: no tab, arrow, counter, dot or other view is added', () => {
    expect(GONE.parts.filter(sel => list(sel).length > 0)).toEqual([]);
    expect(list('#overview button')).toHaveLength(0);
    const words = [...GONE.words, ...GONE.drawn];
    expect(foundIn(document.body.textContent, words)).toEqual([]);
    expect(foundIn(document.body.innerHTML, words)).toEqual([]);
  });

  it('gives the keyboard its twelve rows and nothing else to stop at', () => {
    const stops = list(FOCUSABLE, must('#overview'));
    expect(stops.map(e => e.getAttribute('href'))).toEqual(T.map(t => `#${t.id}`));
    expect(stops.every(e => e.matches('a.ov-row'))).toBe(true);
    expect(list('#overview [inert], #overview [tabindex]')).toHaveLength(0);
  });

  it('leaves a row\'s keys, a drag and a click to the browser: nothing takes them over any more', () => {
    const row = must('#ov .ov-row[data-id="past-perfect"]');
    for(const k of ['ArrowRight', 'ArrowLeft']){
      const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
      row.dispatchEvent(e);
      expect(e.defaultPrevented, k).toBe(false);
    }
    const drag = new Event('dragstart', { bubbles: true, cancelable: true });
    row.dispatchEvent(drag);
    expect(drag.defaultPrevented).toBe(false);
    row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse', button: 0, clientX: 500 }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 300 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse', clientX: 300 }));
    const followed = new MouseEvent('click', { bubbles: true, cancelable: true });
    row.dispatchEvent(followed);
    expect(followed.defaultPrevented).toBe(false);
  });
});

describe('the drawings', () => {
  it('are not drawn in a box that has no width', () => {
    init(document);
    expect(list('.tl').length).toBe(12 + 12 + 2);
    for(const box of list('.tl')) expect(box.innerHTML).toBe('');
  });

  it('are drawn at the width of their box: the full timeline and the compact one', () => {
    Object.assign(layout, { compact: 240, tl: 560.4 });
    init(document);
    for(const t of T){
      expect(must(`#${t.id} .tl`).innerHTML).toBe(written(timelineSvg(t, 560, false)));
      expect(must(`#ov .tl[data-id="${t.id}"]`).innerHTML).toBe(written(timelineSvg(t, 240, true)));
    }
    /* and the two the page itself asks for, in "Present perfect or past simple?" */
    expect(list('#exceptions .tl').map(b => must('svg', b).getAttribute('width'))).toEqual(['560', '560']);
    expect(list('.tl svg')).toHaveLength(26);
    expect(list('svg')).toHaveLength(26 + 1 + 6);       /* and the page's own: its marker's, and the legend's six */
  });

  it('are drawn again when their box changes width, and left alone when it does not', () => {
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    const box = must('#past-perfect .tl'), row = must('#ov .tl');
    const first = box.firstElementChild, firstRow = row.firstElementChild;
    resize();
    expect(box.firstElementChild).toBe(first);
    expect(row.firstElementChild).toBe(firstRow);
    Object.assign(layout, { tl: 320, compact: 200 });
    resize();
    expect(box.firstElementChild).not.toBe(first);
    expect(must('svg', box).getAttribute('width')).toBe('320');
    expect(must('svg', row).getAttribute('width')).toBe('200');
  });

  it('stay as they are while their box has no width', () => {
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    Object.assign(layout, { compact: 0, tl: 0 });
    resize();
    expect(must('#past-perfect .tl svg').getAttribute('width')).toBe('560');
    expect(list('.tl svg')).toHaveLength(26);
  });

  it('are watched for every timeline box, and only a box that names a tense is drawn in', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="tl" id="stray" data-id="no-such-tense">kept</div><div class="tl" id="bare">kept</div>');
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    expect(must('#stray').innerHTML).toBe('kept');
    expect(must('#bare').innerHTML).toBe('kept');
    const watched = FakeResizeObserver.all.flatMap(o => o.seen);
    expect(watched).toHaveLength(26 + 2);
    expect(watched.every(el => el.matches('.tl'))).toBe(true);
  });

  it('are no longer drawn in a box of the arrow sketch\'s kind', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="sk" id="old" data-id="past-simple">kept</div>');
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150);     /* every box has a width */
    init(document);
    expect(must('#old').innerHTML).toBe('kept');
    expect(FakeResizeObserver.all.flatMap(o => o.seen)).not.toContain(must('#old'));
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
    click(must('.mx a[href="#present-simple"]'));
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
  it.each(['ov', 'tense-root', 'tip', 'theme'])('is refused when it has no #%s', id => {
    must(`#${id}`).removeAttribute('id');
    expect(() => init(document)).toThrow(`the page has no #${id}`);
  });
});

describe('the script the page loads', () => {
  it('starts the page by itself', async () => {
    expect(list('article.card')).toHaveLength(0);
    await import('../../src/english/tenses.ts');
    expect(list('article.card')).toHaveLength(12);
    expect(list('#ov .ov-row')).toHaveLength(12);
    expect(list('[role="tab"], #overview button')).toHaveLength(0);
  });

  it('is built without the views taken off: no sketch, shape, board, pattern or carousel in it', () => {
    /* dist/ is built before every Vitest run (tests/setup/build.ts) */
    const js = readFileSync(resolve(import.meta.dirname, '../../dist/english/tenses.js'), 'utf8');
    const map: unknown = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../dist/english/tenses.js.map'), 'utf8'));
    const names: readonly unknown[] | null = typeof map === 'object' && map !== null && 'names' in map && Array.isArray(map.names) ? map.names : null;
    expect(names, 'the source map lists the names it kept').not.toBeNull();
    /* the minified script keeps its strings; the map keeps the names of its functions */
    expect(foundIn(js, ['url(#ah-', 'url(#hatch-', 'board-cell', 'board-side', 'pat-cell', 'pat-row', 'class="sk"', 'sk-m', 'sk-lbl',
      'class="ico"', 'car-track', 'Show view', 'Straight arrow', 'wedge', '<u>'])).toEqual([]);
    expect(['sketchSvg', 'iconSvg', 'SKPOS', 'REF', 'shapeLegendHtml', 'boardHtml', 'BOARD_ORDER', 'patternsHtml', 'dotsHtml',
      'SHAPES', 'EXTRA', 'tenseAt', 'wireCarousel'].filter(n => names?.includes(n))).toEqual([]);
    /* and what the page does draw is there */
    expect(js).toContain('ov-row');
    expect(names).toEqual(expect.arrayContaining(['timelineSvg', 'overviewHtml', 'tenseGroupsHtml', 'tipHtml', 'init']));
  });
});
