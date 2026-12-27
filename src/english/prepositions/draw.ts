/* English prepositions: the drawings, as SVG text.

   Pure functions: a scene in, a string out. Nothing here reads or writes
   the page, and nothing measures it: a scene is a box of 120 by 80 that
   the page's style scales. The numbers of a scene are outer edges, so a
   line round a shape is drawn inside them, by half its width
   (.ai/design.md § Prepositions → Sizes and coordinates).

   The classes are colours, each named in prepositions.html: th, ik and fr
   fill with the thing's colour, the landmark's ink and the frame's grey;
   th-l, ik-l and fr-l draw a line in them; tn and sf fill with the tone
   and the surface. The three arrowheads, #arr-go, #arr-lm-go and
   #arr-way, are <marker>s in prepositions.html. */
import type { IconId } from './data.ts';
import type { BarMark, Box, Mark, PathMark, Scene, Side, SpanMark, TimeLine } from './scenes.ts';

export const WIDTH = 120, HEIGHT = 80;
/** The radius of a ball, and of a ring's outer edge. */
export const RADIUS = 7;
/** The line of time: its height, and where it starts and ends. */
export const AXIS = 44, AXIS_FROM = 4, AXIS_TO = 116;
/** The radius of the area and of the limit, to the middle of the line. */
export const ROUND = 37;
/** The pieces of an end that is not stated, nearest first: each one's gap, then its length. */
export const BROKEN: readonly (readonly [number, number])[] = [[3, 6], [4, 4]];
/** The heights of a bar, and of a span's hairline. */
const BAR = 10, HAIR = 1.5;
/** Where a span lies over the line of time, and where its closed end stops: the top of a tick. */
const SPAN_Y = 25, SPAN_FOOT = 31;

/** The order things are painted in: a later layer lies over an earlier one. */
const LAYERS = ['tone', 'frame', 'behind', 'landmark', 'way', 'ring', 'thing', 'measure', 'label'] as const;
type Layer = (typeof LAYERS)[number];
type Piece = readonly [Layer, string];

/** Rounds to two decimal places. */
const r2 = (n: number): number => Math.round(n * 100) / 100;

/* ---------- the parts ---------- */
const rect = (cls: string, x: number, y: number, w: number, h: number, rx = 0): string =>
  `<rect class="${cls}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
const path = (cls: string, d: string, width: number, more = ''): string => `<path class="${cls}" d="${d}" stroke-width="${width}"${more}/>`;
const circle = (cls: string, x: number, y: number, r: number, more = ''): string => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"${more}/>`;
const label = (x: number, y: number, text: string, cls = 'lb'): string => `<text class="${cls}" x="${r2(x)}" y="${y}">${text}</text>`;
/** A rectangle whose line, `width` thick, lies inside its numbers. */
const lined = (cls: string, b: Box, width: number): string =>
  `<rect class="${cls}" x="${b.x + width / 2}" y="${b.y + width / 2}" width="${b.w - width}" height="${b.h - width}" stroke-width="${width}"/>`;

/** A step outside a side: 4 by 14, centred on it. */
function step(b: Box, side: Side, cls: string): string {
  return lined(cls, { x: side === 'l' ? b.x - 4 : b.x + b.w, y: b.y + b.h / 2 - 7, w: 4, h: 14 }, 1.5);
}
/** A door on the side we see, and its knob. */
const door = (b: Box): string => lined('ik-l sf', { x: b.x + 12, y: b.y + b.h - 20, w: 12, h: 20 }, 1.5) + circle('ik', b.x + 21, b.y + b.h - 10, 1);
/** Two ropes from the top of the frame to the top of a box. They hold it up and mean nothing. */
const ropes = (b: Box, at: readonly [number, number]): Piece => ['frame', at.map(x => path('fr-l', `M${x} 0V${b.y}`, 1.5)).join('')];

/** The pieces of an end that is not stated, outwards from x (dir), h high and centred on y. */
function broken(cls: string, x: number, dir: 1 | -1, y: number, h: number): string {
  let out = '', from = x;
  for(const [gap, long] of BROKEN){
    const near = from + dir * gap, far = near + dir * long;
    out += rect(cls, Math.min(near, far), y - h / 2, long, h, Math.min(2, h / 4));
    from = far;
  }
  return out;
}
/** A bar on a line at y: from a to b, and beyond an end that is not stated its pieces. */
function bar(m: Pick<BarMark, 'a' | 'b' | 'fl' | 'fr'>, y: number): string {
  return rect('th', m.a, y - BAR / 2, m.b - m.a, BAR, 4) + (m.fl ? broken('th', m.a, -1, y, BAR) : '') + (m.fr ? broken('th', m.b, 1, y, BAR) : '');
}
/** A hairline over the line of time: a stated end ticks down, the other breaks up. */
function span(m: SpanMark): string {
  const from = m.fl ? `M${m.a} ${SPAN_Y}` : `M${m.a} ${SPAN_FOOT}V${SPAN_Y}`;
  return path('fr-l', `${from}H${m.b}${m.fr ? '' : `V${SPAN_FOOT}`}`, HAIR)
    + (m.fl ? broken('fr', m.a, -1, SPAN_Y, HAIR) : '') + (m.fr ? broken('fr', m.b, 1, SPAN_Y, HAIR) : '');
}
/** A line of time from x a to b at y, its arrowhead 8 long. */
const axis = (a: number, b: number, y: number): string => path('ax-l', `M${a} ${y}H${b - 7}`, 1.5) + `<path class="ax" d="M${b} ${y}l-8 -4.5v9z"/>`;
const nowLine = (x: number, top: number, foot: number): string => path('fr-l', `M${x} ${top}V${foot}`, 1.5, ' stroke-dasharray="2 3"');

/** The three kinds of way: the class of its line, its width, and the dashes of the one nobody goes. */
const WAYS: Readonly<Record<PathMark['k'], readonly [string, number, string]>> = {
  go: ['th-l', 2.5, ''], 'lm-go': ['ik-l', 2.5, ''], way: ['fr-l', 2, ' stroke-dasharray="4 3"'],
};

/* ---------- a mark ---------- */
/** What a mark is made of, each part with the layer it is painted in. time: whether it stands on a line of time. */
function pieces(m: Mark, time: boolean): Piece[] {
  switch(m.k){
    case 'ground': return [['frame', rect('fr', 4, 66, 112, 1.5)]];
    case 'floor': return [['tone', rect('tn', 0, 42, WIDTH, HEIGHT - 42)], ['frame', rect('fr', 0, 42, WIDTH, 1.5)]];
    case 'band': {
      const { x, y, w, h } = m;
      const edges = m.edges === 'tb' ? rect('ik', x, y, w, 2) + rect('ik', x, y + h - 2, w, 2)
        : (m.edges === 'lr' ? rect('ik', x, y, 2, h) : '') + rect('ik', x + w - 2, y, 2, h);
      return [['tone', rect('tn', x, y, w, h)], ['landmark', edges]];
    }
    case 'surface': return [['landmark', rect('ik', m.x, m.y, m.w, m.h)]];
    case 'block': return [
      ...(m.hung ? [ropes(m, m.hung)] : []),
      ['landmark', lined('ik-l tn', m, 2) + (m.face ? door(m) : '') + (m.front ? step(m, m.front, 'ik-l sf') : '')]];
    case 'open': {
      /* three sides, their line inside the numbers: the open one is the top, or the right */
      const l = m.x + 1.25, r = m.x + m.w - 1.25, t = m.y + 1.25, b = m.y + m.h - 1.25;
      return [...(m.hung ? [ropes(m, m.hung)] : []),
        ['landmark', path('ik-l', m.right ? `M${m.x + m.w} ${t}H${l}V${b}H${m.x + m.w}` : `M${l} ${m.y}V${b}H${r}V${m.y}`, 2.5)]];
    }
    case 'walls': {
      const l = m.x + 1.25, r = m.x + m.w - 1.25, t = m.y + 1.25, b = m.y + m.h - 1.25;
      return [['landmark', (m.door ? path('ik-l', `M${l} ${m.y + 10}V${t}H${r}V${b}H${m.x}`, 2.5) : lined('ik-l', m, 2.5))
        + (m.front ? step(m, m.front, 'ik-l sf') : '')]];
    }
    case 'tube': {
      const end = (x: number): string => `<ellipse class="ik-l" cx="${x}" cy="44" rx="3.75" ry="10.75" stroke-width="2.5"/>`;
      return [['landmark', path('ik-l', `M${m.a} 33.25H${m.b}M${m.a} 54.75H${m.b}`, 2.5) + end(m.a) + end(m.b)]];
    }
    case 'ramp': return [['landmark', path('ik-l tn', 'M12 65H108V22Z', 2)]];
    case 'line': case 'level': return [['frame', path('fr-l', `M${m.a} ${m.y}H${m.b}`, 1.5)]];
    case 'tick': return [
      ['landmark', rect('ik', m.x - 1.25, m.y - m.h / 2, 2.5, m.h)],
      ...(m.name === undefined ? [] : [['label', label(m.x, 73, m.name)] as const])];
    case 'length': return [
      ['measure', path('ik-l', `M${m.a} ${m.y}H${m.b}M${m.a} ${m.y - 3}V${m.y + 3}M${m.b} ${m.y - 3}V${m.y + 3}`, 1.5)],
      ...(m.amount === undefined ? [] : [['label', label((m.a + m.b) / 2, time ? 73 : m.y - 6, m.amount)] as const])];
    case 'near': return [['landmark', circle('fr-l', m.x, m.y, ROUND, ' stroke-width="1.5" stroke-dasharray="4 3"')]];
    case 'limit': return [['landmark', circle('ik-l', m.x, m.y, ROUND, ' stroke-width="1.5"')]];
    case 'ball': return [[m.behind ? 'behind' : 'thing', circle('th', m.x, m.y, RADIUS)]];
    case 'ring': return [[m.behind ? 'behind' : 'ring', circle('th-l', m.x, m.y, RADIUS - 1, ' stroke-width="2"')]];
    case 'go': case 'lm-go': case 'way': {
      const [cls, width, dashes] = WAYS[m.k];
      return [['way', path(cls, m.d, width, `${dashes} marker-end="url(#arr-${m.k})"`)]];
    }
    case 'cover': return [['thing', path('th-l', m.d, 4, ' stroke-linecap="round" stroke-linejoin="round"')]];
    case 'thing-block': return [['landmark', rect('th', m.x, m.y, m.w, m.h) + step(m, m.front, 'th-l sf')]];
    case 'now': return [['frame', nowLine(m.x, 18, 60)], ['label', label(m.x, 13, m.name, 'lb lb-2')]];
    case 'stretch': return [
      ['landmark', lined('ik-l', { x: m.a, y: 32, w: m.b - m.a, h: 24 }, 2.5)], ['label', label((m.a + m.b) / 2, 73, m.name)]];
    case 'day': return [['landmark', rect('ik', m.a, 42.5, m.b - m.a, 3)], ['label', label((m.a + m.b) / 2, 73, m.name)]];
    case 'bar': return [['thing', bar(m, AXIS)]];
    case 'span': return [['measure', span(m)]];
  }
}

/* ---------- a scene ---------- */
/** A scene as SVG. It takes the width its box gives it; what it says is on the box, not in it. */
export function sceneSvg(s: Pick<Scene, 'use' | 'marks'>): string {
  const time = s.use === 'time';
  const all: Piece[] = [...(time ? [['frame', axis(AXIS_FROM, AXIS_TO, AXIS)] as const] : []), ...s.marks.flatMap(m => pieces(m, time))];
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">`
    + LAYERS.flatMap(layer => all.filter(p => p[0] === layer).map(p => p[1])).join('') + '</svg>';
}

/** The line of time under the first drawing: 260 by 98. */
export function timeLineSvg(t: TimeLine): string {
  const y = 46, bars = 67;
  return '<svg viewBox="0 0 260 98" aria-hidden="true">'
    + axis(4, 256, y) + nowLine(t.now.x, 16, 82) + rect('ik', t.tick.x - 1.25, 33, 2.5, 44)
    + t.bars.map(b => bar(b, bars)).join('') + t.balls.map(b => circle('th', b.x, y, RADIUS)).join('')
    + t.balls.map(b => label(b.x, 29, b.name, 'lb lb-w')).join('') + t.bars.map(b => label(b.x, 90, b.name, 'lb lb-w')).join('')
    + label(t.tick.x, 90, t.tick.name, 'lb lb-2') + label(t.now.x, 12, t.now.name, 'lb lb-2') + '</svg>';
}

/* ---------- the legend's icons ---------- */
const box = (w: number): Box => ({ x: 13, y: 2, w, h: 14 });
const ICONS: Readonly<Record<IconId, string>> = {
  ball: circle('th', 23, 9, 6.5),
  arrow: path('th-l', 'M6 9H37', 2.5, ' marker-end="url(#arr-go)"'),
  ring: circle('th-l', 23, 9, 5.5, ' stroke-width="2"'),
  bar: bar({ a: 2, b: 28, fr: true }, 9),
  span: broken('fr', 18, -1, 4, HAIR) + path('fr-l', 'M18 4H41V10', HAIR) + circle('th', 29.5, 12, 4.5),
  tick: path('fr-l', 'M4 9H42', 1.5) + rect('ik', 21.75, 1, 2.5, 16),
  slab: rect('ik', 4, 7.5, 38, 3),
  strip: rect('tn', 2, 2, 42, 14) + rect('ik', 2, 2, 42, 2) + rect('ik', 2, 14, 42, 2),
  solid: lined('ik-l tn', box(20), 2),
  'see-through': lined('ik-l', box(20), 2.5),
  door: lined('ik-l tn', box(20), 2) + lined('ik-l sf', { x: 19.5, y: 6, w: 7, h: 10 }, 1.5),
  measure: path('ik-l', 'M5.75 9H40.25M5.75 5V13M40.25 5V13', 1.5),
  thin: path('fr-l', 'M2 9H44', 1.5),
  'dashed-way': path('fr-l', 'M6 9H37', 2, ' stroke-dasharray="4 3" marker-end="url(#arr-way)"'),
  circle: circle('ik-l', 23, 9, 7, ' stroke-width="1.5"'),
  'dashed-circle': circle('fr-l', 23, 9, 7, ' stroke-width="1.5" stroke-dasharray="4 3"'),
  now: nowLine(23, 1, 17),
};
/** A mark as the legend shows it, 46 by 18, its words beside it. */
export const iconSvg = (id: IconId): string => `<svg width="46" height="18" viewBox="0 0 46 18" aria-hidden="true">${ICONS[id]}</svg>`;
