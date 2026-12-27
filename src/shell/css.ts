/* The shell's two style sheets. A comment inside one stands in an empty
   placeholder: in the text itself it would be sent to every reader. */
import { FLOAT_GAP, LEFT, LEFT_COMPACT, NOTICE_LAYER, RIGHT, RIGHT_COMPACT, RISE, SIDE_INSET, TOP, WIDE } from './panes.ts';

/** The notice's distance from the window's bottom edge. */
const GAP = `(${FLOAT_GAP}px + env(safe-area-inset-bottom, 0px))`;

/* Added to the document. The page only has to make room: a top margin for the
   bar, side margins for docked panes, and while the refresh notice shows, room
   under the page's last line for it to scroll clear (WCAG 2.4.11). */
export const PAGE_CSS = `
html.vg-shell{scroll-padding-top:${TOP + 4}px}
html.vg-shell body{margin-top:${TOP}px}
html.vg-shell [data-vg-standalone]{display:none !important}
@media screen{
  html.vg-shell[data-vg-notice]{scroll-padding-bottom:calc(var(--vg-notice-h, 0px) + 2 * ${GAP})}
  html.vg-shell[data-vg-notice] body{padding-bottom:calc(var(--vg-notice-h, 0px) + 2 * ${GAP})}
}
@media ${WIDE}{
  html[data-vg-left="open"] body{margin-left:${LEFT}px}
  html[data-vg-left="compact"] body{margin-left:${LEFT_COMPACT}px}
  html[data-vg-right="open"] body{margin-right:${RIGHT}px}
  html[data-vg-right="compact"] body{margin-right:${RIGHT_COMPACT}px}
}
@media print{
  html.vg-shell body{margin:0 !important}
  #vg-shell{display:none}
}`;

/* Inside the shadow root. */
export const SHELL_CSS = `
:host{color-scheme:light;
  --page:#f9f9f9;--surface:#ffffff;--ink:#191919;--ink-2:#666666;--axis:#c2c2c2;--border:rgba(11,11,11,.10);--wash:rgba(11,11,11,.045)}
@media (prefers-color-scheme: dark){
  :host(:not([data-theme="light"])){color-scheme:dark;
    --page:#0b0b0b;--surface:#191919;--ink:#efefef;--ink-2:#9c9c9c;--axis:#474747;--border:rgba(255,255,255,.10);--wash:rgba(255,255,255,.06)}
}
:host([data-theme="dark"]){color-scheme:dark;
  --page:#0b0b0b;--surface:#191919;--ink:#efefef;--ink-2:#9c9c9c;--axis:#474747;--border:rgba(255,255,255,.10);--wash:rgba(255,255,255,.06)}

${''/* the chrome (top bar and left pane) takes the tone; without one it is the page's own colour */}
:host{--c-image:none;--c-color:var(--page);--c-ink:var(--ink);--c-ink-2:var(--ink-2);--c-wash:var(--wash);--c-border:var(--border);--c-on-ink:var(--surface)}
:host([data-tone]){--c-ink:#ffffff;--c-ink-2:rgba(255,255,255,.72);--c-wash:rgba(255,255,255,.12);--c-border:rgba(255,255,255,.14);--c-on-ink:#14161a}

*{box-sizing:border-box}
[hidden]{display:none !important}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit}
${''/* the ring takes the ink under it, not the control's text (a current chip's is the surface's) */}
:focus-visible{outline:2px solid var(--c-ink);outline-offset:2px}
:is(.right,.pop) :focus-visible{outline-color:var(--ink)}
.ico{display:inline-flex;flex:none}
.letter{width:18px;height:18px;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:1.5px solid currentColor;border-radius:5px}
.chrome{background-color:var(--c-color);background-image:var(--c-image);background-attachment:fixed;color:var(--c-ink)}
.bar,.left,.right,.pop,.notice{font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:start}

${''/* ---- top bar ---- */}
.bar{position:fixed;z-index:60;top:0;left:0;right:0;height:${TOP}px;display:flex;align-items:center;gap:2px;padding:0 10px;
  border-bottom:1px solid var(--c-border)}
.ib{width:34px;height:34px;flex:none;display:grid;place-items:center;padding:0;border:0;border-radius:8px;background:none;color:var(--c-ink-2);cursor:pointer}
.ib:hover,.ib[aria-expanded="true"]{background:var(--c-wash);color:var(--c-ink)}
.brand{flex:none;font-weight:700;font-size:15px;letter-spacing:-.01em;padding:5px 8px;border-radius:8px;white-space:nowrap}
.crumbs{display:flex;align-items:center;gap:7px;min-width:0;white-space:nowrap;color:var(--c-ink-2)}
${''/* the margin takes back the padding, so nothing moves; the ring sits on it, clear of the slashes */}
.crumbs a{padding:2px;margin-inline:-2px;border-radius:6px}
.crumbs a:focus-visible{outline-offset:0}
.crumbs a:hover{color:var(--c-ink)}
.crumbs .sep{opacity:.8}
.crumbs .here{color:var(--c-ink);overflow:hidden;text-overflow:ellipsis}
.grow{flex:1;min-width:8px}
@media (max-width:520px){.crumbs.solo,.crumbs .lang,.crumbs .lang + .sep{display:none}}

${''/* ---- left pane: the topics ---- */}
.left{position:fixed;z-index:40;top:${TOP}px;bottom:0;left:0;width:${LEFT}px;display:flex;flex-direction:column;
  padding:6px 10px 10px;overflow-x:hidden;overflow-y:auto;border-right:1px solid var(--c-border);font-size:14.5px}
.cap{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:650;color:var(--c-ink-2);padding:14px 10px 7px;white-space:nowrap}
.langs{display:flex;flex-wrap:wrap;gap:6px;padding:0 8px}
.langs a{font-size:13.5px;padding:3px 12px;border-radius:999px;border:1px solid var(--c-border);color:var(--c-ink-2)}
.langs a:hover{color:var(--c-ink)}
.langs a[aria-current]{background:var(--c-ink);border-color:var(--c-ink);color:var(--c-on-ink)}
.langcode{display:none}
nav{display:flex;flex-direction:column;gap:2px}
.item{display:flex;align-items:center;gap:10px;min-height:34px;padding:7px 10px;border:0;border-radius:8px;background:none;color:var(--c-ink-2);text-align:start;white-space:nowrap}
a.item,button.item{color:var(--c-ink);cursor:pointer}
a.item{position:relative}
a.item:hover,button.item:hover{background:var(--c-wash)}
a.item[aria-current]{background:var(--c-wash);font-weight:650}
${''/* the current page's bar: tells it from a hovered row, compact too */}
a.item[aria-current]::before{content:"";position:absolute;inset-block:8px;inset-inline-start:0;width:3px;border-radius:2px;background:var(--c-ink)}
.tag{margin-inline-start:auto;font-size:11px;line-height:1.5;padding:0 7px;border-radius:999px;border:1px solid var(--c-border)}
.foot{margin-top:auto;padding-top:14px;display:flex;flex-direction:column}
${''/* .item.fold outranks button.item: no !important needed */}
.item.fold{color:var(--c-ink-2);font-size:13.5px}
.item.fold:hover{color:var(--c-ink)}

${''/* ---- right pane: this page's sub-topics ---- */}
.right{position:fixed;z-index:38;top:${TOP}px;bottom:0;right:0;width:${RIGHT}px;padding:6px 10px 16px;overflow-x:hidden;overflow-y:auto;
  background:var(--page);color:var(--ink);border-left:1px solid var(--border);font-size:13.5px;line-height:1.35}
.right .head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 0 4px 10px}
.right .head .title{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:650;color:var(--ink-2);white-space:nowrap}
.right .ib{width:28px;height:28px;color:var(--ink-2)}
.right .ib:hover{background:var(--wash);color:var(--ink)}
.toc{display:flex;flex-direction:column;gap:1px}
.toc a{display:block;padding:5px 10px;border-radius:7px;color:var(--ink-2)}
.toc a.l3{padding-left:22px;font-size:13px}
.toc a:hover{background:var(--wash);color:var(--ink)}
.toc a[aria-current]{color:var(--ink);font-weight:650}

${''/* ---- settings ---- */}
.pop{position:fixed;z-index:90;top:${TOP + 6}px;right:10px;width:min(330px,calc(100vw - 20px));max-height:calc(100vh - ${TOP + 20}px);overflow:auto;
  padding:6px 14px 14px;background:var(--surface);color:var(--ink);border:1px solid var(--border);border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.24)}
.pop h3{margin:12px 0 8px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:650;color:var(--ink-2)}
.seg{display:flex;gap:2px;padding:3px;border-radius:10px;background:var(--wash)}
.seg button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:13px;padding:6px 8px;border:0;border-radius:8px;background:none;color:var(--ink-2);cursor:pointer}
.seg button:hover{color:var(--ink)}
.seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.16);font-weight:650}
.tones{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.tone{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11.5px;line-height:1.2;padding:8px 2px 6px;border:0;border-radius:10px;background:none;color:var(--ink-2);cursor:pointer;text-align:center}
.tone i{width:30px;height:30px;border-radius:50%;border:1px solid var(--border);background:var(--page)}
.tone:hover{color:var(--ink)}
.tone[aria-pressed="true"]{color:var(--ink);background:var(--wash)}
.tone[aria-pressed="true"] i{outline:2px solid var(--ink);outline-offset:2px}
.note{margin:0;font-size:13px;color:var(--ink-2)}
.btn{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;padding:7px 12px;border-radius:9px;cursor:pointer;
  color:var(--ink);background:var(--surface);border:1px solid var(--border)}
.btn:hover{background:var(--wash)}
.stack{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn[aria-disabled="true"]{cursor:default}
.rel{margin:0 0 6px;font-size:13px;color:var(--ink-2);font-variant-numeric:tabular-nums}
.rel .num{font-size:13.5px;color:var(--ink)}
.status{min-height:1.4em}

${''/* ---- the name of a control that shows only its icon (tip.ts) ---- */}
.tip{position:fixed;z-index:100;width:max-content;max-width:min(260px,calc(100vw - 16px));padding:5px 10px;border-radius:8px;
  background:var(--ink);color:var(--surface);font:13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}

${''/* ---- the refresh notice: centred on the page column, between the docked panes ---- */}
.notice{--nl:0px;--nr:0px;position:fixed;z-index:${NOTICE_LAYER};bottom:calc${GAP};
  left:calc(var(--nl) + ${SIDE_INSET}px);right:calc(var(--nr) + ${SIDE_INSET}px);width:fit-content;margin-inline:auto;
  display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-block:8px;padding-inline:14px 8px;
  background:var(--surface);color:var(--ink);border:1px solid var(--border);border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.24);
  animation:vg-rise .2s ease}
.notice p{flex:1 1 10ch;min-width:10ch;margin:0}
.notice .acts{display:flex;gap:8px;margin-inline-start:auto}
.notice button{font-size:13.5px;padding:7px 12px;border-radius:9px;cursor:pointer;border:1px solid transparent}
.notice .go{min-width:calc(11ch + 26px);background:var(--ink);color:var(--surface)}
.notice .go:hover{text-decoration:underline}
.notice .x{background:none;color:var(--ink-2)}
.notice .x:hover{background:var(--wash);color:var(--ink)}
.notice button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.notice button[aria-disabled="true"]{cursor:default;text-decoration:none}
@keyframes vg-rise{from{opacity:0;transform:translateY(${RISE}px)}}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.backdrop{display:none}

@media ${WIDE}{
  ${''/* compact left pane: icons only */}
  :host([data-left="compact"]) .left{width:${LEFT_COMPACT}px;padding:6px 8px 10px}
  :host([data-left="compact"]) .left :is(.label,.tag,.cap,.langs){display:none}
  :host([data-left="compact"]) .item{justify-content:center;padding:7px 0}
  ${''/* planned topics are not drawn here: an icon would be their only sign */}
  :host([data-left="compact"]) span.item{display:none}
  :host([data-left="compact"]) .langcode{display:grid;place-items:center;height:30px;margin:8px 0 10px;border-radius:8px;border:1px solid var(--c-border);
    font-size:11.5px;font-weight:700;letter-spacing:.04em}
  :host([data-left="compact"]) .langcode:hover{background:var(--c-wash)}
  ${''/* compact right pane: a rail of ticks; hidden: nothing at all */}
  :host([data-right="hidden"]) .right{display:none}
  ${''/* the rail scrolls, so no entry is lost, with no scroll bar to fill its 30 px */}
  :host([data-right="compact"]) .right{width:${RIGHT_COMPACT}px;padding:6px 0;background:none;border-left:0;overflow-x:hidden;overflow-y:auto;scrollbar-width:none}
  :host([data-right="compact"]) .right .head{padding:8px 0 4px;justify-content:center}
  :host([data-right="compact"]) .right .head .title{display:none}
  ${''/* the rail would cut off a ring drawn outside */}
  :host([data-right="compact"]) .right .head .ib:focus-visible{outline-offset:-2px}
  :host([data-right="compact"]) .toc{align-items:center;gap:0}
  :host([data-right="compact"]) .toc a{width:22px;height:24px;padding:0;font-size:0;border-radius:3px;position:relative;background:none}
  :host([data-right="compact"]) .toc a::after{content:"";position:absolute;inset-block:0;margin-block:auto;right:4px;width:14px;height:3px;border-radius:2px;background:var(--ink-2)}
  :host([data-right="compact"]) .toc a.l3::after{width:8px}
  :host([data-right="compact"]) .toc a:hover::after{background:var(--ink)}
  :host([data-right="compact"]) .toc a[aria-current]::after{background:var(--ink);height:4px}
  ${''/* the page column, for the notice */}
  :host([data-left="open"]) .notice{--nl:${LEFT}px}
  :host([data-left="compact"]) .notice{--nl:${LEFT_COMPACT}px}
  :host([data-right="open"]) .notice{--nr:${RIGHT}px}
  :host([data-right="compact"]) .notice{--nr:${RIGHT_COMPACT}px}
}
@media not all and ${WIDE}{
  ${''/* both panes become drawers */}
  .left,.right{z-index:70;width:min(86vw,300px);transition:transform .2s ease}
  .left{transform:translateX(-102%)}
  .right{transform:translateX(102%)}
  :host([drawer="left"]) .left,:host([drawer="right"]) .right{transform:none;box-shadow:0 0 44px rgba(0,0,0,.28)}
  ${''/* the shadow on the page side only, not on the bar */}
  :host([drawer="left"]) .left{clip-path:inset(0 -60px 0 0)}
  :host([drawer="right"]) .right{clip-path:inset(0 0 0 -60px)}
  .right .head .ib,.fold{display:none}
  ${''/* the panes' choices act only where the panes dock */}
  .pop .docked{display:none}
  .backdrop{display:block;position:fixed;inset:${TOP}px 0 0 0;z-index:65;background:rgba(0,0,0,.38);opacity:0;pointer-events:none;transition:opacity .2s ease}
  :host([drawer]) .backdrop{opacity:1;pointer-events:auto}
}
@media (prefers-reduced-motion: reduce){.left,.right,.backdrop{transition:none}.notice{animation:none}}
`;
