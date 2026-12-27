/* The name of a control that shows only its icon, drawn by the shell (1.4).
   A browser's own tooltip (`title`) comes for a mouse alone. This one comes
   for a mouse that rests, for Tab, and under a finger that holds; Escape
   sends it away, and the mouse may move onto it (WCAG 1.4.13).

   A control carries its name in `data-tip`. It has the same name for a screen
   reader in `aria-label` or in its text, so the tip itself is not read. */
import { h } from './dom.ts';

/** How long a mouse rests before the name shows, and how long the name waits
    for a mouse on its way to it, in ms. */
export const REST = 350;
export const GRACE = 250;
/** Between the control and its name, and between the name and the window's edge, in px. */
const GAP = 8;

type Listen = <T extends EventTarget>(el: T, type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions) => T;

/** Draws the names of the controls in `root`, those that `wants` says show
    only an icon now. The element it returns is for the shell to place. */
export function createTip(root: ShadowRoot, on: Listen, signal: AbortSignal, wants: (el: HTMLElement) => boolean): HTMLDivElement {
  const tip = h('div', { class: 'tip', 'aria-hidden': 'true', hidden: true });
  let named: HTMLElement | null = null;     // the control whose name shows
  let focused: HTMLElement | null = null;   // the one Tab stands on
  let sent: HTMLElement | null = null;      // the one whose name was sent away
  let byTab = false;
  let timer = 0;
  const wait = (fn: () => void, ms: number): void => { clearTimeout(timer); timer = window.setTimeout(fn, ms); };
  signal.addEventListener('abort', () => { clearTimeout(timer); });

  const at = (e: Event): HTMLElement | null => e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tip]') : null;
  const isMouse = (e: Event): boolean => (e as PointerEvent).pointerType !== 'touch';

  /** Under a control of the bar; beside one of a pane, on the side with room. */
  function place(el: HTMLElement): void {
    const c = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const inBar = el.closest('.bar') !== null, middle = c.left + c.width / 2;
    const left = inBar ? middle - t.width / 2 : middle < innerWidth / 2 ? c.right + GAP : c.left - GAP - t.width;
    const top = inBar ? c.bottom + GAP : c.top + c.height / 2 - t.height / 2;
    const within = (v: number, size: number, room: number): number => Math.max(GAP, Math.min(v, room - size - GAP));
    tip.style.left = `${within(left, t.width, innerWidth)}px`;
    tip.style.top = `${within(top, t.height, innerHeight)}px`;
  }
  function hide(): void {
    clearTimeout(timer);
    tip.hidden = true;
    named = null;
  }
  function show(el: HTMLElement): void {
    clearTimeout(timer);
    if (!wants(el)) { hide(); return; }
    named = el;
    tip.textContent = el.dataset.tip ?? '';
    tip.hidden = false;
    place(el);
  }
  /** Back to the name of the control Tab stands on, or to none. */
  const settle = (): void => { if (focused && focused !== sent) show(focused); else hide(); };
  const sendAway = (): void => { sent = named ?? sent; hide(); };

  on(root, 'pointerover', e => {
    if (!isMouse(e)) return;
    if (e.target === tip) { clearTimeout(timer); return; }
    const el = at(e);
    if (el !== sent) sent = null;
    if (el && el === named) clearTimeout(timer);
    else if (el && !sent && wants(el)) wait(() => { show(el); }, named ? 0 : REST);
    else if (named) wait(settle, GRACE);
    else clearTimeout(timer);
  });
  on(root, 'pointerout', e => {
    const to = (e as PointerEvent).relatedTarget;
    if (!isMouse(e) || (to instanceof Node && root.contains(to))) return;
    sent = null;
    if (named) wait(settle, GRACE); else clearTimeout(timer);
  });
  /* a finger that holds sees the name; one that only taps goes where it meant to */
  on(root, 'pointerdown', e => { const el = at(e); if (!isMouse(e) && el) show(el); });
  for (const end of ['pointerup', 'pointercancel']) on(root, end, e => { if (!isMouse(e)) hide(); });
  on(root, 'click', sendAway);

  /* only Tab: a focus the shell gives back, as when settings close, says nothing new */
  on(document, 'keydown', e => {
    const { key } = e as KeyboardEvent;
    byTab = key === 'Tab';
    if (key === 'Escape') sendAway();
  }, { capture: true });
  on(document, 'pointerdown', () => { byTab = false; }, { capture: true });
  on(root, 'focusin', e => { focused = byTab ? at(e) : null; sent = null; if (focused) show(focused); });
  on(root, 'focusout', () => { focused = null; hide(); });

  const follow = (): void => { if (named) place(named); };
  on(root, 'scroll', follow, { capture: true, passive: true });
  on(window, 'resize', follow);
  return tip;
}
