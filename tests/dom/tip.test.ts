// @vitest-environment happy-dom
/* The names the shell draws for its icons (src/shell/tip.ts): when they come, when they go, and where. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GRACE, REST, createTip } from '../../src/shell/tip.ts';

let stop: AbortController;
let root: ShadowRoot;
let tip: HTMLElement;
let bare: Set<HTMLElement>;   // the controls that show only an icon now
const get = (id: string): HTMLElement => {
  const el = root.querySelector<HTMLElement>(`#${id}`);
  if (!el) throw new Error(`no #${id}`);
  return el;
};
const pointer = (el: Element, type: string, init: PointerEventInit = {}): void => {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerType: 'mouse', ...init }));
};
const key = (k: string): void => { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); };
const focus = (el: Element, type = 'focusin'): void => { el.dispatchEvent(new FocusEvent(type, { bubbles: true, composed: true })); };
const said = (): string | null => tip.hidden ? null : tip.textContent;
const boxed = (el: Element, x: number, y: number, w: number, h: number): void => { vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, y, w, h)); };

beforeEach(() => {
  vi.useFakeTimers();
  (window as unknown as { happyDOM: { setViewport(v: { width: number; height: number }): void } }).happyDOM.setViewport({ width: 1000, height: 700 });
  document.body.innerHTML = '<div id="host"></div><p id="page">page</p>';
  root = document.getElementById('host')!.attachShadow({ mode: 'open' });
  root.innerHTML = `<div class="bar"><button id="gear" data-tip="Settings"><i id="cog"></i></button></div>
    <div class="left"><a id="one" data-tip="Tenses">t</a><a id="two" data-tip="Prepositions">p</a><span id="plain">x</span></div>`;
  bare = new Set(['gear', 'one', 'two'].map(get));
  stop = new AbortController();
  tip = createTip(root, (el, type, fn, opts = {}) => { el.addEventListener(type, fn, { ...opts, signal: stop.signal }); return el; }, stop.signal, el => bare.has(el));
  root.append(tip);
});
afterEach(() => { stop.abort(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('for a mouse', () => {
  it('names an icon once the mouse has rested on it, and not one it only crosses', () => {
    pointer(get('one'), 'pointerover');
    vi.advanceTimersByTime(REST - 1);
    expect(said()).toBeNull();
    pointer(get('plain'), 'pointerover');
    vi.advanceTimersByTime(REST);
    expect(said(), 'only crossed').toBeNull();
    pointer(get('cog'), 'pointerover');
    vi.advanceTimersByTime(REST);
    expect(said(), 'from inside the control').toBe('Settings');
  });

  it('goes from name to name at once, and away when the mouse has left', () => {
    pointer(get('one'), 'pointerover');
    vi.advanceTimersByTime(REST);
    pointer(get('two'), 'pointerover');
    vi.advanceTimersByTime(0);
    expect(said()).toBe('Prepositions');
    pointer(get('two'), 'pointerout', { relatedTarget: document.getElementById('page') });
    expect(said()).toBe('Prepositions');
    vi.advanceTimersByTime(GRACE);
    expect(said()).toBeNull();
  });

  it('stays while the mouse is on the name itself', () => {
    pointer(get('one'), 'pointerover');
    vi.advanceTimersByTime(REST);
    pointer(get('plain'), 'pointerover');
    vi.advanceTimersByTime(GRACE - 1);
    pointer(tip, 'pointerover');
    vi.advanceTimersByTime(10 * GRACE);
    expect(said()).toBe('Tenses');
  });

  it('goes with a click or Escape, and stays away until the mouse has been elsewhere', () => {
    for (const away of [() => { get('gear').click(); }, () => { key('Escape'); }]) {
      pointer(get('gear'), 'pointerover');
      vi.advanceTimersByTime(REST);
      expect(said()).toBe('Settings');
      away();
      expect(said()).toBeNull();
      pointer(get('cog'), 'pointerover');
      vi.advanceTimersByTime(REST);
      expect(said()).toBeNull();
      pointer(get('gear'), 'pointerout', { relatedTarget: document.getElementById('page') });
    }
    pointer(get('gear'), 'pointerover');
    vi.advanceTimersByTime(REST);
    expect(said()).toBe('Settings');
  });

  it('names nothing whose words show', () => {
    bare.delete(get('one'));
    pointer(get('one'), 'pointerover');
    vi.advanceTimersByTime(REST);
    expect(said()).toBeNull();
  });
});

describe('for the keyboard', () => {
  it('names at once what Tab reaches, and goes with the focus', () => {
    key('Tab');
    focus(get('one'));
    expect(said()).toBe('Tenses');
    focus(get('one'), 'focusout');
    expect(said()).toBeNull();
    focus(get('two'));
    expect(said()).toBe('Prepositions');
  });

  it('says nothing for a focus that Tab did not bring: a click, or settings giving it back', () => {
    key('Tab');
    pointer(get('gear'), 'pointerdown');
    focus(get('gear'));
    expect(said()).toBeNull();
    focus(get('gear'), 'focusout');
    key('Escape');
    focus(get('gear'));
    expect(said()).toBeNull();
  });

  it('goes with Escape; and a mouse that passes leaves the focused one its name', () => {
    key('Tab');
    focus(get('one'));
    pointer(get('two'), 'pointerover');
    vi.advanceTimersByTime(0);
    expect(said()).toBe('Prepositions');
    pointer(get('two'), 'pointerout', { relatedTarget: document.getElementById('page') });
    vi.advanceTimersByTime(GRACE);
    expect(said()).toBe('Tenses');
    key('Escape');
    expect(said()).toBeNull();
  });

  it('names nothing without a name of its own', () => {
    key('Tab');
    focus(get('plain'));
    expect(said()).toBeNull();
  });
});

describe('for a finger', () => {
  it('names what it holds, and lets go with it', () => {
    pointer(get('one'), 'pointerover', { pointerType: 'touch' });
    vi.advanceTimersByTime(REST);
    expect(said(), 'passing over').toBeNull();
    for (const end of ['pointerup', 'pointercancel']) {
      pointer(get('one'), 'pointerdown', { pointerType: 'touch' });
      expect(said()).toBe('Tenses');
      pointer(get('one'), 'pointerout', { pointerType: 'touch' });
      pointer(get('one'), end, { pointerType: 'touch' });
      expect(said(), end).toBeNull();
    }
    pointer(get('plain'), 'pointerdown', { pointerType: 'touch' });
    expect(said()).toBeNull();
  });
});

describe('its place', () => {
  const at = (): [string, string] => [tip.style.left, tip.style.top];
  beforeEach(() => { boxed(tip, 0, 0, 100, 30); key('Tab'); });

  it('is under a control of the bar, inside the window', () => {
    boxed(get('gear'), 500, 7, 34, 34);
    focus(get('gear'));
    expect(at()).toEqual(['467px', '49px']);   /* 517 − 50; 41 + 8 */
    boxed(get('gear'), 960, 7, 34, 34);
    focus(get('gear'));
    expect(at()[0]).toBe('892px');             /* 1000 − 100 − 8 */
  });

  it('is beside a control of a pane, on the side with room', () => {
    boxed(get('one'), 8, 100, 40, 34);
    focus(get('one'));
    expect(at()).toEqual(['56px', '102px']);   /* 48 + 8; 117 − 15 */
    boxed(get('one'), 970, 690, 22, 24);
    focus(get('one'));
    expect(at()).toEqual(['862px', '662px']);  /* 970 − 8 − 100; 700 − 30 − 8 */
  });

  it('follows its control when a pane scrolls or the window changes', () => {
    boxed(get('one'), 8, 100, 40, 34);
    focus(get('one'));
    boxed(get('one'), 8, 60, 40, 34);
    get('one').parentElement?.dispatchEvent(new Event('scroll'));
    expect(at()[1]).toBe('62px');
    boxed(get('one'), 8, 200, 40, 34);
    window.dispatchEvent(new Event('resize'));
    expect(at()[1]).toBe('202px');
    focus(get('one'), 'focusout');
    boxed(get('one'), 8, 300, 40, 34);
    window.dispatchEvent(new Event('resize'));
    expect(at()[1], 'nothing to follow').toBe('202px');
  });
});

it('is not read out, the control having the name itself, and stops with the shell', () => {
  expect(tip.getAttribute('aria-hidden')).toBe('true');
  pointer(get('one'), 'pointerover');
  stop.abort();
  vi.advanceTimersByTime(REST);
  expect(said()).toBeNull();
});
