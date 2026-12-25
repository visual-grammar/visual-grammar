/* English tenses: the drawings, as SVG text.

   Pure functions: a tense and a width in, a string out. Nothing here
   reads or writes the page; page.ts measures the boxes and puts the
   drawings in them. The one <marker> the drawings point at, #arr, is
   in tenses.html. */
import type { BandMark, BarMark, Level, MarkKind, SpanMark, Tense } from './data.ts';

/* ---------- timeline drawing ---------- */
/** The order the marks are painted in: a later kind lies over an earlier one. */
export const Z: Readonly<Record<MarkKind, number>> = {band:0, bar:1, span:2, link:3, habit:4, point:5, ref:6};
/** Rounds to one decimal place. */
export const f1 = (n: number): number => Math.round(n*10)/10;

/** The pieces a fading end is made of, nearest first: each piece's width, and the gap
    before it. Each is shorter and further out than the one before, 24 px in all, and
    each is at its mark's full strength: the fade says "not stated" by its broken shape,
    never by faintness (design.md § Tenses → Contrast, 1.3). A bar, a thin bar and a span
    share them, each at its own height. */
const FADE: readonly (readonly [number, number])[] = [[6,3],[4,4],[2,5]];
/** The short fade, 10 px in all: for a fading end with less room before the now line than
    FADE's first two pieces need. One piece left alone would read as a second, short bar
    (design.md § Tenses → How the marks combine, 1.3). */
const SHORT: readonly (readonly [number, number])[] = [[3,2],[2,3]];
/** The room FADE's first two pieces need, their gaps counted: 17 px. */
const TWO_PIECES = FADE.slice(0, 2).reduce((n, [w,g]) => n + g + w, 0);
/** The thin bar's height, in both sizes; the span's hairline, and its fading pieces. */
const THIN = 4, HAIR = 1.5;
/** How far short of the now line a fading end stops: half the line's 1.5 px, rounded up. */
const NOW_CLEAR = 1;

/** The marks that can have a fading end. */
type FadingMark = BandMark | BarMark | SpanMark;
interface Label { x: number; text: string; lv: Level }

/** A tense's timeline, W pixels wide. Marks sit at 0–100 on the axis, NOW = 50.
    The compact one (the overview's rows) is a short strip with no words. */
export function timelineSvg(t: Pick<Tense, 'time' | 'marks'>, W: number, compact: boolean): string {
  const H = compact ? 34 : 134, ax = compact ? 15 : 62, pad = compact ? 10 : 26;
  const bh = compact ? 10 : 14, rP = compact ? 5.5 : 7, rH = compact ? 4.5 : 5.5;
  const X = (v: number): number => f1(pad + v/100*(W - 2*pad));
  const c = 'm-' + t.time;
  const labels: Label[] = [];
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  s += `<line class="axis" x1="${X(0)}" y1="${ax}" x2="${X(100)}" y2="${ax}"/>`;
  if(!compact) s += `<path class="axis-head" d="M${X(100)+7} ${ax}l-8 -4.5v9z"/>`;
  s += `<line class="now" x1="${X(50)}" y1="${compact?0:8}" x2="${X(50)}" y2="${compact?H:H-26}"/>`;

  /* Where a fading end must stop: a fade says the edge is not stated, and past the now
     line it would say the action may reach the present. So a mark wholly before now has
     its later fade stopped short of the line, one wholly after now its earlier fade; a
     mark that reaches now has no stop. */
  const stop = (m: FadingMark, dir: 1 | -1): number =>
    dir > 0 ? (m.b < 50 ? X(50) - NOW_CLEAR : Infinity) : (m.a > 50 ? X(50) + NOW_CLEAR : -Infinity);
  /* Where it starts: at its mark's end, or, for a bar or a thin bar that ends under a ring,
     at the ring's outer edge; from its middle, the ring would hide the first gap and the
     bar seem to run on past its moment. A span lies above its ring. */
  const start = (m: FadingMark, dir: 1 | -1): number => {
    const end = dir > 0 ? m.b : m.a;
    const ringed = m.k !== 'span' && t.marks.some(r => r.k === 'ref' && r.x === end);
    return X(end) + (ringed ? dir*rP : 0);
  };
  /* the pieces of a mark's fading end, outwards (dir), each after its gap, h high, centred
     on y, each with the class "fade" and no opacity: the whole fade or the short one, as
     the room up to the stop allows; a piece that does not fit is left out, none is cut */
  const fade = (m: FadingMark, dir: 1 | -1, h: number, cls: string, y: number = ax): string => {
    const from = start(m, dir), room = f1(dir*(stop(m, dir) - from));
    let out = '', used = 0;
    (room >= TWO_PIECES ? FADE : SHORT).forEach(([w,g]) => {
      const near = used + g;
      used = near + w;
      if(used <= room)
        out += `<rect class="${cls} fade" x="${f1(from + (dir > 0 ? near : -used))}" y="${f1(y-h/2)}" width="${w}" height="${h}" rx="${f1(Math.min(2, h/4))}"/>`;
    });
    return out;
  };

  [...t.marks].sort((a,b) => Z[a.k]-Z[b.k]).forEach(m => {
    switch(m.k){
      case 'band':
        s += `<rect class="${c}" x="${X(m.a)}" y="${ax-THIN/2}" width="${f1(X(m.b)-X(m.a))}" height="${THIN}" rx="${THIN/2}"/>`
           + fade(m, -1, THIN, c) + fade(m, 1, THIN, c);
        if(m.label) labels.push({x:(m.a+m.b)/2, text:m.label, lv:m.lv ?? 0});
        break;
      case 'bar':
        s += `<rect class="${c}" x="${X(m.a)}" y="${ax-bh/2}" width="${f1(X(m.b)-X(m.a))}" height="${bh}" rx="4"/>`;
        if(m.fl) s += fade(m, -1, bh, c);
        if(m.fr) s += fade(m, 1, bh, c);
        if(m.label) labels.push({x:(m.a+m.b)/2, text:m.label, lv:m.lv ?? 'b'});
        break;
      case 'span': {
        /* the hairline above the axis; its later end a tick down, clear of the ring there.
           Compact, it keeps 2 px under the focus ring of an overview row, as the link keeps 2 px over it */
        const y = ax - (compact ? 10 : 12), yt = f1(ax - rP - 1);
        s += `<path class="span" d="M${X(m.a)} ${m.fl ? '' : `${yt}V`}${y}H${X(m.b)}V${yt}"/>`;
        if(m.fl) s += fade(m, -1, HAIR, 'span-f', y);
        break;
      }
      case 'link': {
        const y0 = ax + (compact ? 8 : 11), yc = ax + (compact ? 20 : 42);
        s += `<path class="link" d="M${X(m.a)} ${y0}Q${f1((X(m.a)+X(m.b))/2)} ${yc} ${X(m.b)} ${y0}"${compact?'':' marker-end="url(#arr)"'}/>`;
        break;
      }
      case 'habit':
        m.xs.forEach(x => s += `<circle class="${c} ring" cx="${X(x)}" cy="${ax}" r="${rH}"/>`);
        break;
      case 'point':
        s += `<circle class="${c} ring" cx="${X(m.x)}" cy="${ax}" r="${rP}"/>`;
        if(m.label) labels.push({x:m.x, text:m.label, lv:m.lv ?? 0});
        break;
      case 'ref':
        s += `<circle class="ref" cx="${X(m.x)}" cy="${ax}" r="${rP-1}"/>`;
        if(m.label) labels.push({x:m.x, text:m.label, lv:m.lv ?? 0});
        break;
    }
  });

  if(!compact){
    labels.forEach(L => {
      const y = L.lv === 'b' ? ax+29 : (L.lv === 1 ? 22 : 40);
      const half = L.text.length*3.3 + 4;
      const cx = Math.min(Math.max(X(L.x), half), W - half);
      s += `<text class="lbl" x="${f1(cx)}" y="${y}" text-anchor="middle">${L.text}</text>`;
    });
    s += `<text class="cap" x="${X(0)}" y="${H-8}">PAST</text>`
       + `<text class="cap" x="${X(50)}" y="${H-8}" text-anchor="middle">NOW</text>`
       + `<text class="cap" x="${X(100)+6}" y="${H-8}" text-anchor="end">FUTURE</text>`;
  }
  return s + '</svg>';
}
