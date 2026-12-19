/* The release in settings, and the notice that floats when a newer one is out
   (decision #25; design.md § The release and the refresh notice).

   Settings shows the running release and what the last check found. A page
   served by the site asks after it loads, when it is shown again and every
   hour while in view, never twice within a minute. When the site serves
   another build, a notice floats at the bottom of the page with Refresh and
   Close; closed, it stays away for that release, here, in other tabs and on
   later pages, while settings goes on offering Refresh. Nothing of the
   answer is put on the page. */
import { h } from './dom.ts';
import { HOUR, MINUTE, askRelease, isCommit, isNewer, pageFiles, refresh, shortCommit, type Registration, type Release } from './release.ts';
import { KEYS, type Store } from './store.ts';

/** What settings says under the release line. */
export type Status = 'waiting' | 'current' | 'ready' | 'local' | 'file' | 'offline' | 'failed';

export const STATUS_TEXT: Readonly<Record<Status, string>> = {
  waiting: '',
  current: 'Up to date.',
  ready: 'A new version is ready.',
  local: 'A local build, not a release: nothing to check.',
  file: 'Opened from a file: there is no site to check.',
  offline: 'Offline: could not check for a new version.',
  failed: 'Could not check for a new version.',
};
export const NOTICE_TEXT = 'A new version is ready';
export const HEARD_READY = 'A new version is ready. Refresh is at the bottom of the page and in Settings.';
export const HEARD_REFRESHING = 'Refreshing.';
export const REFRESH = 'Refresh';
export const REFRESHING = 'Refreshing…';

/** Where a page starts: a local build and a page opened from a file ask nothing. */
export function firstStatus(release: Release, served: boolean): Status {
  if (release.commit === null) return 'local';
  return served ? 'waiting' : 'file';
}

/** What an answer makes of the status. No answer never takes away a newer
    release already found: that page still runs the older one. */
export function nextStatus(prev: Status, running: Release, live: Release | null, online: boolean): Status {
  if (live === null) return prev === 'ready' ? 'ready' : online ? 'failed' : 'offline';
  return isNewer(running, live) ? 'ready' : 'current';
}

/** Whether a check may go out now, the last one having gone at `last`. */
export function due(last: number | null, now: number): boolean {
  return last === null || now - last >= MINUTE;
}

type On = (el: EventTarget, type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions) => void;

export interface VersionDeps {
  release: Release;
  /** The site's root, with its trailing slash. */
  root: string;
  /** Served over http or https; a page opened from a file asks nothing. */
  served: boolean;
  store: Store;
  on: On;
  /** Where focus goes when the notice is closed from the keyboard. */
  focusSettings(): void;
  registration(): Promise<Registration | undefined>;
  /** The addresses of the scripts and style sheets the page loads. */
  assets(): string[];
  reload(): void;
}

export interface Version {
  /** The heading, the release line and the status row, for settings. */
  readonly section: readonly HTMLElement[];
  readonly notice: HTMLElement;
  /** The one polite status, visually hidden. */
  readonly heard: HTMLElement;
  /** The notice can be neither reached nor pressed while a drawer lies over it. */
  setInert(inert: boolean): void;
  /** Escape, with focus inside the notice: closes it. True when it did. */
  escape(): boolean;
  /** Another tab wrote the device's key. */
  stored(key: string | null, value: string | null): void;
  stop(): void;
}

/** The release line: the number, a hidden dot, and the commit or "local build",
    number and commit each isolated left to right. */
export function releaseLine(r: Release): HTMLParagraphElement {
  return h('p', { class: 'rel' },
    h('span', { class: 'num', dir: 'ltr', text: r.version }),
    h('span', { 'aria-hidden': 'true', text: ' · ' }),
    r.commit === null ? 'local build' : ['commit ', h('span', { dir: 'ltr', text: shortCommit(r.commit) })]);
}

export function createVersion(d: VersionDeps): Version {
  const page = document.documentElement;
  const { release } = d;
  let status = firstStatus(release, d.served);
  const asks = status === 'waiting';
  let live: string | null = null;            // the commit of the newer release found
  let closedHere: string | null = null;      // closed in this page, even where storage is refused
  let heardFor: string | null = null;
  let busy = false;
  let stopped = false;

  /* ---- settings ---- */
  const statusLine = h('p', { class: 'note status' });
  const setGo = h('button', { type: 'button', class: 'btn', hidden: true }, REFRESH);
  const section = [
    h('h3', { text: 'Version' }),
    releaseLine(release),
    h('div', { class: 'stack' }, statusLine, setGo),
  ];

  /* ---- the notice, and what is heard ---- */
  const go = h('button', { type: 'button', class: 'go', 'aria-describedby': 'notice-msg' }, REFRESH);
  const close = h('button', { type: 'button', class: 'x', 'aria-label': 'Close the notice' }, 'Close');
  const notice = h('section', { class: 'notice', 'aria-label': 'New version', hidden: true },
    h('p', { id: 'notice-msg', text: NOTICE_TEXT }),
    h('div', { class: 'acts' }, go, close));
  const heard = h('div', { class: 'sr', role: 'status' });

  const closedFor = (commit: string): boolean => {
    const kept = d.store.get(KEYS.closed);
    return commit === closedHere || (isCommit(kept) && commit === kept);
  };
  const room = (): void => {
    if (notice.hidden) {
      delete page.dataset.vgNotice;
      page.style.removeProperty('--vg-notice-h');
    } else {
      page.dataset.vgNotice = '';
      page.style.setProperty('--vg-notice-h', `${Math.ceil(notice.getBoundingClientRect().height)}px`);
    }
  };
  function render(): void {
    statusLine.textContent = STATUS_TEXT[status];
    setGo.hidden = live === null || status !== 'ready';
    notice.hidden = live === null || status !== 'ready' || closedFor(live);
    for (const b of [go, setGo]) {
      b.textContent = busy ? REFRESHING : REFRESH;
      if (busy) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    }
    if (!notice.hidden && live !== heardFor) {
      heardFor = live;
      heard.textContent = HEARD_READY;
    }
    room();
  }

  function answer(found: Release | null): void {
    if (stopped) return;
    status = nextStatus(status, release, found, navigator.onLine);
    if (found && found.commit === release.commit) d.store.set(KEYS.closed, null);
    if (found && status === 'ready') live = found.commit;
    else if (status !== 'ready') live = null;
    render();
  }

  let last: number | null = null;
  let asking = false;
  function check(): void {
    if (!asks || asking || stopped || !due(last, Date.now())) return;
    if (!navigator.onLine) { answer(null); return; }
    last = Date.now();
    asking = true;
    void askRelease(d.root).then(found => { asking = false; answer(found); });
  }

  let hourly: ReturnType<typeof setInterval> | undefined;
  const visible = (): boolean => document.visibilityState === 'visible';
  const shown = (): void => {
    clearInterval(hourly);
    hourly = undefined;
    if (!visible() || !asks) return;
    check();
    hourly = setInterval(check, HOUR);
  };
  if (asks) {
    if (document.readyState === 'complete') shown();
    else d.on(window, 'load', shown, { once: true });
    d.on(document, 'visibilitychange', shown);
    d.on(window, 'pageshow', e => { if ((e as PageTransitionEvent).persisted) shown(); });
    d.on(window, 'resize', () => { if (!notice.hidden) room(); });
  }

  function shut(fromKeys: boolean): void {
    if (live === null) return;
    closedHere = live;
    d.store.set(KEYS.closed, live);
    render();
    if (fromKeys) d.focusSettings();
  }
  function press(): void {
    if (busy || status !== 'ready') return;
    busy = true;
    heard.textContent = HEARD_REFRESHING;
    render();
    void refresh({
      root: d.root,
      registration: () => d.registration(),
      files: pageFiles(location.href, d.assets(), d.root),
      reload: () => { d.reload(); },
    });
  }
  /* a click from Enter or Space has no pointer behind it, and says so with detail 0 */
  d.on(close, 'click', e => { shut((e as MouseEvent).detail === 0); });
  d.on(go, 'click', press);
  d.on(setGo, 'click', press);

  render();
  return {
    section,
    notice,
    heard,
    setInert(inert) { notice.inert = inert; },
    escape() {
      const r = notice.getRootNode();
      if (notice.hidden || !(r instanceof ShadowRoot) || !notice.contains(r.activeElement)) return false;
      shut(true);
      return true;
    },
    stored(key, value) {
      if (key !== KEYS.closed || !isCommit(value) || value !== live) return;
      closedHere = value;
      render();
    },
    stop() {
      stopped = true;
      clearInterval(hourly);
      delete page.dataset.vgNotice;
      page.style.removeProperty('--vg-notice-h');
    },
  };
}
