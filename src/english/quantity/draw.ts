/* English quantity: the drawings, as SVG text.

   Pure functions: a scene in, a string out. Nothing here reads or writes
   the page, and nothing measures it: a scene is a box that the page's
   style scales by its width alone. The numbers are outer edges, so a line
   round a shape is drawn inside them, by half its width
   (.ai/drawings/english-quantity.md § Sizes and coordinates).

   The classes are colours, named in assets/topic.css: th fills with the
   amount's, ik with the ink of what holds or measures it, fr with the grey
   of what is not picked out; ik-l and fr-l draw a line in the last two; tn
   and sf fill with the tone and the surface. Nothing is drawn on an egg. The two arrowheads, #arr-hop
   and #arr-way, are <marker>s in quantity.html. The parts of the number
   line are those of the line of time in ../prepositions/draw.ts, and a test
   holds them alike. */
import type { IconId } from './data.ts';
import { EXPECTED, TRAY, eggsOf } from './scenes.ts';
import type { Egg, Mark, Scene, Size, SpanMark } from './scenes.ts';

/** The box of each size of scene: where it starts, and its width and height. */
export const BOXES: Readonly<Record<Size, readonly [number, number, number, number]>> = {
  wide: [0, 0, 96, 64], jug: [0, 0, 48, 64], line: [0, 18, 120, 60],
};
/** The one egg, about its centre: filled, and in outline, drawn in by half its line. */
export const EGG = 'M0 -6.5C2.9 -6.5 5 -1.6 5 1.5C5 4.3 2.8 6.5 0 6.5C-2.8 6.5 -5 4.3 -5 1.5C-5 -1.6 -2.9 -6.5 0 -6.5Z';
export const SHELL = 'M0 -5.75C2.46 -5.75 4.25 -1.42 4.25 1.33C4.25 3.8 2.38 5.75 0 5.75C-2.38 5.75 -4.25 3.8 -4.25 1.33C-4.25 -1.42 -2.46 -5.75 0 -5.75Z';
/** The one jug, its lip at the left and its handle at the right. */
export const JUG = 'M7 7L11 14V54a5 5 0 0 0 5 5H30a5 5 0 0 0 5-5V6M35 12H38a5 5 0 0 1 5 5V22a5 5 0 0 1-5 5H35';
/** The yardsticks, across the scene: the upper edge of each, and how thick it is. */
export const ZERO = [60, 2] as const, NEED = [43, 2] as const, USUAL = [EXPECTED, 1.5] as const;
/** The dot under an egg: its radius, and how far under the egg's middle its own is. On the egg it would look like an eye. */
export const DOT = 1.75, DOT_DOWN = 9.5;
/** The number line: its height, where it ends, and from one step to the next. */
export const AXIS = 44, AXIS_FROM = 4, AXIS_TO = 116, STEP = 8, LAST_STEP = 104;
/** The pieces of an end that is not stated, nearest first: each one's gap, then its length. */
export const BROKEN: readonly (readonly [number, number])[] = [[3, 6], [4, 4]];
const SPAN_Y = 25, SPAN_FOOT = 31, HAIR = 1.5, BALL = 7;

/** The order things are painted in: a later layer lies over an earlier one. */
const LAYERS = ['tone', 'yardstick', 'outline', 'milk', 'wall', 'egg', 'dot', 'round', 'way', 'stream', 'sign'] as const;
type Layer = (typeof LAYERS)[number];
type Piece = readonly [Layer, string];

/** Rounds to two decimal places. */
const r2 = (n: number): number => Math.round(n * 100) / 100;

/* ---------- the parts ---------- */
const rect = (cls: string, x: number, y: number, w: number, h: number, rx = 0): string =>
  `<rect class="${cls}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
const path = (cls: string, d: string, width = 0, more = ''): string => `<path class="${cls}" d="${d}"${width ? ` stroke-width="${width}"` : ''}${more}/>`;
const circle = (cls: string, x: number, y: number, r: number): string => `<circle class="${cls}" cx="${r2(x)}" cy="${r2(y)}" r="${r}"/>`;
const label = (x: number, y: number, text: string, cls = 'lb'): string => `<text class="${cls}" x="${r2(x)}" y="${y}">${text}</text>`;
/** A rectangle whose line, `width` thick, lies inside its numbers; r: its outer corners. */
const lined = (cls: string, x: number, y: number, w: number, h: number, width: number, r = 0): string =>
  `<rect class="${cls}" x="${x + width / 2}" y="${y + width / 2}" width="${w - width}" height="${h - width}"${r ? ` rx="${r - width / 2}"` : ''} stroke-width="${width}"/>`;
/** Three sides, open at the top, their line inside the numbers. */
const walls = (x: number, y: number, w: number, h: number, width: number): string =>
  path('ik-l', `M${x + width / 2} ${y}V${y + h - width / 2}H${x + w - width / 2}V${y}`, width);
/** A shape moved to the jug its scene puts at x. */
const moved = (x: number): string => x ? ` transform="translate(${x} 0)"` : '';

const eggSvg = (e: Egg, scale = 1): string => {
  const place = ` transform="translate(${e.x} ${e.y})${e.turn ? ` rotate(${e.turn})` : ''}${scale === 1 ? '' : ` scale(${scale})`}"`;
  return e.filled ? path('th', EGG, 0, place) : path('fr-l', SHELL, 1.5, place);
};
const dot = (e: { x: number; y: number }): string => circle('ik', e.x, e.y + DOT_DOWN, DOT);
const whole = (x: number, y: number, scale = 1): string => eggSvg({ x, y, turn: 0, filled: true }, scale);
const shell = (x: number, y: number): string => eggSvg({ x, y, turn: 0, filled: false });

/** Milk in the jug at x, from wall to wall, its top at y. */
const milkSvg = (y: number, x: number): string => path('th', `M12 ${y}V54a4 4 0 0 0 4 4H30a4 4 0 0 0 4-4V${y}Z`, 0, moved(x));
/** The outline of a level, 2 inside the walls: 18 wide, its lower corners round. */
const wasSvg = (y: number, x: number): string => path('fr-l', `M14.75 ${y + 0.75}H31.25V53a2.25 2.25 0 0 1-2.25 2.25H17a2.25 2.25 0 0 1-2.25-2.25Z`, 1.5, moved(x));
const jugSvg = (x: number): string => path('ik-l', JUG, 2, ` stroke-linecap="round"${moved(x)}`);
/** The cake: a disc in eight, cut by thin strips of the surface, so that no line has a colour of its own. */
const cakeSvg = (x: number, y: number, r: number, cut: number): string => circle('th', x, y, r)
  + [22.5, 67.5, 112.5, 157.5].map(a => `<rect class="sf" x="${x - r}" y="${y - cut / 2}" width="${2 * r}" height="${cut}" transform="rotate(${a} ${x} ${y})"/>`).join('');
/** A 1 or a question mark, larger than a numeral. */
const one = (x: number, y: number): string => label(x, y, '1', 'lb lb-w one');
const ask = (x: number, y: number): string => label(x, y, '?', 'lb lb-w ask');
const way = (d: string): string => path('fr-l', d, 1.5, ' stroke-dasharray="3 2" marker-end="url(#arr-way)"');

/** The pieces of an end that is not stated, outwards from x (dir), centred on y. */
function broken(x: number, dir: 1 | -1, y: number): string {
  let out = '', from = x;
  for(const [gap, long] of BROKEN){
    const near = from + dir * gap, far = near + dir * long;
    out += rect('fr', Math.min(near, far), y - HAIR / 2, long, HAIR, Math.min(2, HAIR / 4));
    from = far;
  }
  return out;
}
/** A hairline over the number line: a stated end ticks down, the other breaks up. */
function spanSvg(m: Omit<SpanMark, 'k'>, y = SPAN_Y, foot = SPAN_FOOT): string {
  const from = m.fl ? `M${m.a} ${y}` : `M${m.a} ${foot}V${y}`;
  return path('fr-l', `${from}H${m.b}${m.fr ? '' : `V${foot}`}`, HAIR) + (m.fl ? broken(m.a, -1, y) : '') + (m.fr ? broken(m.b, 1, y) : '');
}
/** The axis and its steps. Nothing is counted under zero: where zero is in the frame, both begin there. */
function lineSvg(x: number, first: number): string {
  const from = first === 0 ? x : AXIS_FROM;
  let out = path('ax-l', `M${from} ${AXIS}H${AXIS_TO - 7}`, 1.5) + `<path class="ax" d="M${AXIS_TO} ${AXIS}l-8 -4.5v9z"/>`;
  for(let at = x; at <= LAST_STEP; at += STEP) out += rect('ax', at - 0.5, AXIS - 2.5, 1, 5);
  return out;
}

/* ---------- a mark ---------- */
/** What a mark is made of, each part with the layer it is painted in. width: that of its scene. */
function pieces(m: Mark, width: number): Piece[] {
  const across = (cls: string, [y, thick]: readonly [number, number]): string => rect(cls, 0, y, width, thick);
  const eggs = (): Piece[] => eggsOf(m).map(e => [e.filled ? 'egg' : 'outline', eggSvg(e)]);
  switch(m.k){
    case 'egg': case 'rest': case 'loose': case 'heap': return eggs();
    case 'tray': return [['tone', rect('tn', 3, 8, 90, 48, 8)], ...eggs()];
    case 'two': return [['tone', rect('tn', 38, 8, 20, 48, 8)], ...eggs()];
    case 'open': return [['wall', walls(m.x, 30, 44, 30, 2.5)]];
    case 'box': return [['wall', walls(m.x, 30, 44, 30, 2.5)], ...eggs()];
    case 'closed': return [['wall', lined('ik-l tn', 26, 30, 44, 30, 2) + lined('ik-l tn', 23, 25, 50, 7, 2)], ['sign', ask(48, 52)]];
    case 'ring': return [['round', lined('ik-l', m.x, m.y, m.w, m.h, 2, m.r)]];
    case 'stamps': return [['dot', TRAY.map(dot).join('')]];
    case 'hops': return [['round', path('ik-l', `M13 12.5${'q7 -6 14 0'.repeat(5)}C94 12.5 94 33.5 83 33.5${'q-7 -6 -14 0'.repeat(5)}`, 1.5, ' marker-end="url(#arr-hop)"')]];
    case 'pick': return [['way', m.ways.map(way).join('')], ['sign', one(48, 57)]];
    case 'cake': return [['egg', cakeSvg(48, 32, 27, 2)]];
    case 'half-cake': return [['egg', path('th', 'M46 5A27 27 0 0 0 46 59Z')], ['outline', path('fr-l', 'M50.75 5.75A26.25 26.25 0 0 1 50.75 58.25Z', 1.5)]];
    case 'jug': return [['wall', jugSvg(m.x)]];
    case 'milk': return [['milk', milkSvg(m.y, m.x)]];
    case 'was': return [['outline', wasSvg(m.y, m.x)]];
    case 'spill': return [['milk', path('th', 'M34 54a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V14L8 6.5C12 1.5 30 1.5 34 6Z')],
      ['stream', path('th-l', 'M10 5C5 3 3.5 7 3.5 12V58', 3) + rect('th', 0, 57, 10, 3, 1.5)]];
    case 'closed-jug': return [['tone', path('tn', 'M34 54a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V14L8 6.5H34Z')],
      ['wall', jugSvg(0) + lined('ik-l tn', 5, 3, 34, 5, 2)], ['sign', ask(23, 42)]];
    case 'glass': return [['milk', rect('th', m.x + 2, m.y + 8, 11, 12)], ['wall', walls(m.x, m.y, 15, 22, 2)]];
    case 'zero': return [['yardstick', across('ik', ZERO)], ['sign', label(4, 58, '0', 'lb lb-w')]];
    case 'need': return [['yardstick', across('ik', NEED)]];
    case 'expected': return [['yardstick', path('ik-l', `M0 ${USUAL[0] + USUAL[1] / 2}H${width}`, USUAL[1], ' stroke-dasharray="3 2"')]];
    case 'count': return [['sign', [20.5, 48.5, 76.5].map((x, i) => label(x, 59, String(i + 1), 'lb lb-w')).join('')]];
    case 'line': return [['yardstick', lineSvg(m.x, m.first)]];
    case 'tick': return [['wall', rect('ik', m.x - 1.25, AXIS - 13, 2.5, 26)], ['sign', label(m.x, 73, m.name)]];
    case 'span': return [['round', spanSvg(m)]];
    case 'ball': return [['egg', circle('th', m.x, AXIS, BALL)]];
  }
}

/* ---------- a scene ---------- */
/** A scene as SVG. It takes the width its box gives it; what it says is on the box, not in it. */
export function sceneSvg(s: Pick<Scene, 'size' | 'marks'>): string {
  const box = BOXES[s.size], all = s.marks.flatMap(m => pieces(m, box[2]));
  return `<svg viewBox="${box.join(' ')}" aria-hidden="true">`
    + LAYERS.flatMap(layer => all.filter(p => p[0] === layer).map(p => p[1])).join('') + '</svg>';
}

/* ---------- the icons of the legend and the keys ---------- */
const THREE = [14, 23, 32];
const tickIcon = (x: number): string => rect('ik', x - 1.25, 6, 2.5, 12);
const ICONS: Readonly<Record<IconId, string>> = {
  egg: whole(23, 9),
  milk: rect('th', 15, 8, 16, 6) + walls(13, 2, 20, 14, 2),
  cake: cakeSvg(23, 9, 8, 1),
  outline: shell(23, 9),
  tray: rect('tn', 3, 1, 40, 16, 4) + [11, 23, 35].map(x => shell(x, 9)).join(''),
  open: walls(13, 2, 20, 14, 2),
  closed: lined('ik-l tn', 13, 2, 20, 14, 2) + label(23, 13, '?', 'lb lb-w'),
  zero: rect('ik', 2, 15, 42, 2) + label(7, 13, '0', 'lb lb-w'),
  broken: path('ik-l', 'M2 9H44', 1.5, ' stroke-dasharray="3 2"'),
  firm: rect('ik', 2, 8, 42, 2),
  rim: rect('th', 15, 2, 16, 13) + walls(13, 6, 20, 11, 2),
  round: THREE.map(x => whole(x, 9, 0.7)).join('') + lined('ik-l', 6, 1, 34, 16, 2, 8),
  dot: THREE.map(x => whole(x, 6.75, 0.7) + circle('ik', x, 14.25, 1.5)).join(''),
  hops: path('ik-l', `M4 12${'q6 -8 12 0'.repeat(3)}`, 1.5, ' marker-end="url(#arr-hop)"'),
  one: way('M13 9H29') + shell(39, 9) + one(6, 14),
  bracket: path('fr-l', 'M4 14V6H42V14', HAIR),
  ball: circle('th', 23, 9, 6.5),
  span: spanSvg({ a: 6, b: 40 }, 6, 12),
  'closed-at': tickIcon(12) + spanSvg({ a: 12, b: 40 }, 2, 6),
  gap: tickIcon(12) + spanSvg({ a: 20, b: 40 }, 2, 6),
  'broken-end': spanSvg({ a: 4, b: 24, fr: true }, 6, 12),
};
/** A mark as the legend shows it, 46 by 18, its words beside it. */
export const iconSvg = (id: IconId): string => `<svg width="46" height="18" viewBox="0 0 46 18" aria-hidden="true">${ICONS[id]}</svg>`;
