/* English conjunctions: the drawings, as SVG text.

   Pure functions: a scene in, a string out. Nothing here reads or writes
   the page, and nothing measures it: a scene is a box of 120 by 80 that
   the page's style scales. The numbers are those of
   .ai/drawings/english-conjunctions.md, § The parts to § Time.

   The classes are colours: ik and th fill with the ink and with our
   colour, fr and ax with the greys of now and of the line of time, and
   with -l they draw a line. conjunctions.html adds two: full fills a
   shape in the colour of its line, cut is the line in the surface's
   colour that sets a cross free of its part. The arrowhead, #arr-link, is
   a <marker> there. What a mark is stands in its data-mark, for the tests. */
import type { IconId } from './data.ts';
import type { Ends, Link, LinkMarks, Marks, Part, Row, Scene, State, TimeMarks, Word } from './scenes.ts';

export const WIDTH = 120, HEIGHT = 80;
/** The line of time: its height, and where it starts and ends. */
export const AXIS = 39, AXIS_FROM = 4, AXIS_TO = 116;
/** The top of the weather's bar and of ours, and how high both are. */
const ROW_TOP = { weather: 27, ours: 41 } as const, BAR = 10;
/** The middle of a ball, its radius, and the hairline of a span under it. */
const BALL_Y = 46, RADIUS = 5, SPAN_Y = 54, HAIR = 1.5;
/** The pieces of an end that is not stated, nearest first: each one's gap, then its length. */
export const BROKEN: readonly (readonly [number, number])[] = [[3, 6], [4, 4]];
/** The scale of a small part, and of a part in the legend. */
export const SMALL = 0.55;
const ICON = 0.62;
/** The room between a stem and the word beside it, and where a long word on the left starts. */
const BESIDE = 3, LEFT = 2, LONG = 6;

/** The order things are painted in: a later layer lies over an earlier one. */
const LAYERS = ['axis', 'house', 'link', 'part', 'bar', 'span', 'cross', 'stem', 'word'] as const;
type Layer = (typeof LAYERS)[number];
type Piece = readonly [Layer, string];
const painted = (all: readonly Piece[]): string => LAYERS.flatMap(layer => all.filter(p => p[0] === layer).map(p => p[1])).join('');

/** Rounds to two decimal places. */
const r2 = (n: number): number => Math.round(n * 100) / 100;

/* ---------- the shapes ---------- */
const path = (cls: string, d: string, width: number, more = ''): string => `<path class="${cls}" d="${d}" stroke-width="${r2(width)}"${more}/>`;
const rect = (cls: string, x: number, y: number, w: number, h: number, rx = 0, more = ''): string =>
  `<rect class="${cls}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"${rx ? ` rx="${rx}"` : ''}${more}/>`;
const disc = (cls: string, x: number, y: number, r: number, more = ''): string => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"${more}/>`;
const mark = (name: string): string => ` data-mark="${name}"`;
const HEAD = ' marker-end="url(#arr-link)"';
/** What is open: dashes 3 and 2 in a line taken as `long`, a multiple of 5, so that they close evenly. */
const dashed = (long: number): string => ` pathLength="${long}" stroke-dasharray="3 2"`;
/** A rectangle whose line lies inside its numbers, broken: a wall or a bar that is open. */
function openRect(cls: string, x: number, y: number, w: number, h: number, rx: number, more: string): string {
  const l = x + HAIR / 2, t = y + HAIR / 2, r = x + w - HAIR / 2, b = y + h - HAIR / 2;
  const turn = (to: string): string => rx ? `A${rx} ${rx} 0 0 1 ${to}` : '';
  const long = 5 * Math.round((2 * (r - l + b - t) - (8 - 2 * Math.PI) * rx) / 5);
  return path(cls, `M${l + rx} ${t}H${r - rx}${turn(`${r} ${t + rx}`)}V${b - rx}${turn(`${r - rx} ${b}`)}H${l + rx}${turn(`${l} ${b - rx}`)}V${t + rx}${turn(`${l + rx} ${t}`)}Z`, HAIR, dashed(long) + more);
}

/* ---------- the parts ---------- */
/** The house, its middle at x: always whole. */
const house = (x: number): string => `M${x - 12.75} 52.75V30.6L${x} 16.2L${x + 12.75} 30.6V52.75Z`;
/** A head on shoulders, its foot at (x, b). */
function figure(x: number, b: number): string {
  const at = (dx: number, dy: number): string => `${r2(x + dx)} ${r2(b + dy)}`;
  return `M${at(-7, 0)}V${r2(b - 4)}C${at(-7, -9)} ${at(-4.6, -11.6)} ${at(-2.6, -13.2)}A4.5 4.5 0 1 1 ${at(2.6, -13.2)}C${at(4.6, -11.6)} ${at(7, -9)} ${at(7, -4)}V${b}Z`;
}
/** Eight rays round (0, 32), from 12 to 17 of it. */
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const c = Math.cos(i * Math.PI / 4), s = Math.sin(i * Math.PI / 4);
  return `M${r2(12 * c)} ${r2(32 + 12 * s)}L${r2(17 * c)} ${r2(32 + 17 * s)}`;
});

/** A part in its own numbers, centred on x 0: its shape, which its state fills, and the lines with it. */
interface Shape {
  cls: 'ik' | 'th';
  d: string;
  /** What the length of its line is taken as, so that its dashes close evenly: at full size, then small. */
  long: readonly [number, number];
  lines?: readonly string[];
  /** Which of the lines the cross misses. */
  clear?: number;
  /** The middle of the house, for us. */
  house?: number;
}
const SHAPES: Readonly<Record<Part, Shape>> = {
  rain: { cls: 'ik', d: 'M-11 35A7 7 0 0 1 -11 21A10 10 0 0 1 8.6 20.2A7.5 7.5 0 1 1 10.5 35Z', long: [95, 55],
    lines: ['M-8 39.5L-11 49', 'M1 39.5L-2 49', 'M10 39.5L7 49'], clear: 1 },
  dry: { cls: 'ik', d: 'M8 32A8 8 0 1 1 0 24A8 8 0 0 1 8 32Z', long: [50, 30], lines: RAYS },
  cold: { cls: 'ik', d: 'M-4.5 39V16.5A4.5 4.5 0 0 1 4.5 16.5V39A7.5 7.5 0 1 1 -4.5 39Z', long: [90, 50] },
  in: { cls: 'th', d: figure(0, 50.6), long: [65, 45], house: 0 },
  out: { cls: 'th', d: figure(-16, 53.1), long: [65, 45], house: 10 },
  umbrella: { cls: 'th', d: 'M-17 33A17 17 0 0 1 17 33Q11.3 28 5.7 33Q0 28 -5.7 33Q-11.3 28 -17 33Z', long: [90, 50],
    lines: ['M0 16V12', 'M0 30V46A4 4 0 0 1 -8 46'] },
};
/** The cross over a denied part, cut out of it: low enough to leave the tube of the thermometer soon
    and to pass over its bulb. Of the lines with a part only those it misses are drawn: a cut end says nothing. */
const CROSS = 'M-16 21L16 45M16 21L-16 45', CUT = 6;

/** What the thermometer has besides its shape: its scale, and a low column, or the empty glass over a full one. */
const inThermometer = (state: State): string => path('ik-l', state === 'denied' ? 'M8 18H12M8 32H12' : 'M8 18H12M8 25H12M8 32H12', 2)
  + (state === 'stated' ? rect('sf', -1.5, 16.5, 3, 17.5, 1.5) : path('ik-l', 'M0 45V36', 3) + disc('ik', 0, 45, 4));

/** A part at x and at a scale; `top` is where its own y 0 comes. A line is as thick as it is to be seen, whatever the scale. */
function part(name: Part, state: State, x: number, top: number, scale: number): Piece[] {
  const s = SHAPES[name], small = scale !== 1, open = state === 'open', line = `${s.cls}-l`;
  const wide = (large: number, less: number): number => (small ? less : large) / scale;
  const group = (what: string, inside: string): string => `<g transform="translate(${r2(x)} ${r2(top)})${small ? ` scale(${scale})` : ''}"${mark(what)}>${inside}</g>`;
  /* a line breaks where it is longer than a dash, and is whole at both its ends; the rays of a small sun are not */
  const breaks = (d: string): string => !open || (small && name === 'dry') ? '' : dashed(d.includes('A') ? 18 : 8);
  const lines = (s.lines ?? []).filter((_, i) => state !== 'denied' || i === s.clear).map(d => path(line, d, wide(2.5, 1.75), breaks(d))).join('');
  const shape = path(state === 'stated' ? `${line} full` : line, s.d, wide(1.75, 1.5), open ? dashed(s.long[small ? 1 : 0]) : '');
  const all: Piece[] = [['part', group(`${name} ${state}`, lines + shape + (name === 'cold' ? inThermometer(state) : ''))]];
  if(s.house !== undefined) all.push(['house', group('house', path('ik-l', house(s.house), wide(2.5, 1.5)))]);
  if(state === 'denied') all.push(['cross', group('cross', path('cut', CROSS, CUT) + path('ik-l', CROSS, 3))]);
  return all;
}

/* ---------- the links ---------- */
/** Where a part stands, by its side of a link scene; `stops` alone moves its left one. */
const LEFT_AT: Readonly<Record<Part, number>> = { rain: 24, dry: 24, cold: 24, in: 18, out: 24, umbrella: 24 };
const RIGHT_AT: Readonly<Record<Part, number>> = { rain: 94, dry: 93, cold: 94, in: 102, out: 92, umbrella: 96 };
const STOPS_AT = 36;
/** Where y 12 of a small part comes: over the weather's row, and under ours. */
const HIGH = 2, LOW = 56;
const small = (at: number): number => at - 12 * SMALL;
/** How much higher the second part stands on its step. */
const STEP = 8;

/** The arrow of `leads`, by the part it leads to: its tip, 3 past the end, is 4 clear of it. */
const LEADS_TO: Readonly<Partial<Record<Part, string>>> = { in: 'M46 42H81', out: 'M46 42H61', umbrella: 'M46 28H71' };
const FORK = 'M50 54V50Q50 42 38 42M50 50Q50 42 62 42';
const arrow = (d: string): string => path('ik-l', d, 2.5, HEAD + mark('arrow'));
const wall = (x: number, y: number, h: number): string => rect('ik', x, y, 3.5, h, 0, mark('wall'));
const brokenWall = (x: number, y: number, h: number): string => openRect('ik-l', x, y, 7, h, 0, mark('broken-wall'));
/** The top and the height of a wall in a scene: over the figure, and far enough over the fork's arms not to go on from its stem. */
const WALL_TOP = 8, WALL = 20;
const NOT_EQUAL = 'M50 29H70M50 37H70M56 44L64 22';

const line = (d: string): string => path('ik-l', d, 2.5, mark('line'));
/** The mark of a link, between its two parts. */
function linkSvg(link: Link, to: Part): string {
  switch(link){
    case 'together': return line('M40 36H70');
    case 'on-top': return line('M40 44H55V28H70');
    case 'choice': return line(FORK);
    case 'one': return line(FORK) + wall(48.25, WALL_TOP, WALL);
    case 'leads': return arrow(LEADS_TO[to] ?? '');
    case 'degree': return `<path class="ik" d="M46 54H59V26Z"${mark('wedge')}/>` + rect('ik', 59, 20, 2.5, 36, 0, mark('upright')) + arrow('M61.5 42H81');
    case 'against': return arrow('M46 18H77') + wall(80, WALL_TOP, WALL);
    case 'stops': return brokenWall(32.5, 27, 27) + arrow('M4 42H61');
    case 'differs': return line(NOT_EQUAL);
  }
}
function linkPieces(m: LinkMarks): Piece[] {
  const [l, was] = m.l, [r, is] = m.r;
  return [
    ...(m.link === 'stops' ? part(l, was, STOPS_AT, small(HIGH), SMALL) : part(l, was, LEFT_AT[l], 0, 1)),
    ...part(r, is, RIGHT_AT[r], m.link === 'on-top' ? -STEP : 0, 1),
    ['link', linkSvg(m.link, r)],
  ];
}

/* ---------- time ---------- */
/** The pieces of an end that is not stated, outwards from x (dir), h high from y. */
function broken(cls: string, x: number, dir: 1 | -1, y: number, h: number): string {
  let out = '', from = x;
  for(const [gap, long] of BROKEN){
    const near = from + dir * gap, far = near + dir * long;
    out += rect(cls, Math.min(near, far), y, long, h, h > 2 ? 2 : 0, mark('piece'));
    from = far;
  }
  return out;
}
const bothBroken = (cls: string, e: Ends, y: number, h: number): string => (e.fl ? broken(cls, e.a, -1, y, h) : '') + (e.fr ? broken(cls, e.b, 1, y, h) : '');
function bar(cls: 'ik' | 'th', e: Ends, y: number, state: State): string {
  const whole = state === 'open' ? openRect(`${cls}-l`, e.a, y, e.b - e.a, BAR, 1.25, mark('bar')) : rect(cls, e.a, y, e.b - e.a, BAR, 2, mark('bar'));
  return whole + bothBroken(cls, e, y, BAR);
}
/** A hairline under a ball: a stated end goes up to the top of our row, the other breaks up. */
const span = (e: Ends): string =>
  path('fr-l', `M${e.a} ${e.fl ? SPAN_Y : ROW_TOP.ours}${e.fl ? '' : `V${SPAN_Y}`}H${e.b}${e.fr ? '' : `V${ROW_TOP.ours}`}`, HAIR, mark('span')) + bothBroken('fr', e, SPAN_Y - HAIR / 2, HAIR);
const label = (x: number, y: number, text: string, cls: string): string => `<text class="${cls}" x="${r2(x)}" y="${y}">${text}</text>`;

/** What a row says of time, without the small part that says whose it is. */
function row(r: Row, which: 'weather' | 'ours'): Piece[] {
  const cls = which === 'weather' ? 'ik' : 'th', y = ROW_TOP[which];
  return [
    ['bar', 'bar' in r ? bar(cls, r.bar, y, r.state) : disc(cls, r.ball, BALL_Y, RADIUS, mark('ball'))],
    ...('span' in r ? [['span', span(r.span)] as const] : []),
  ];
}
const nowLine = (x: number, top: number, foot: number): string => path('fr-l', `M${x} ${top}V${foot}`, HAIR, ' stroke-dasharray="2 3"' + mark('now'));
/** A line of time from x a to b at y, its arrowhead 8 long. */
const axis = (a: number, b: number, y: number): string => path('ax-l', `M${a} ${y}H${b - 7}`, HAIR, mark('axis')) + `<path class="ax" d="M${b} ${y}l-8 -4.5v9z"/>`;
/** The line, its two rows and now, which starts at `top`. */
const linePieces = (m: TimeMarks, top: number): Piece[] => [
  ['axis', axis(AXIS_FROM, AXIS_TO, AXIS) + (m.now === undefined ? '' : nowLine(m.now, top, 55))],
  ...row(m.weather, 'weather'), ...row(m.ours, 'ours'),
];
const timePieces = (m: TimeMarks): Piece[] => [
  ...linePieces(m, 15),
  ...(m.now === undefined ? [] : [['word', label(m.now, 11, 'now', 'lb lb-2')] as const]),
  ...part(m.weather.part, m.weather.state, m.weather.at, small(HIGH), SMALL), ...part(m.ours.part, m.ours.state, m.ours.at, small(LOW), SMALL),
];

/* ---------- a word at its part ---------- */
const stem = (x: number, top: number, foot: number): Piece => ['stem', path('ik-l', `M${x} ${top}V${foot}`, HAIR, mark('stem'))];
function wordPieces(w: Word, m: Marks): Piece[] {
  if('row' in w){
    const [y, top, foot] = w.row === 'weather' ? [11, 3, ROW_TOP.weather] : [75, ROW_TOP.ours + BAR, 77];
    const clear = HAIR / 2 + BESIDE;
    return [stem(w.x, top, foot), ['word', w.side === 'l' ? label(w.x - clear, y, w.text, 'lb lb-w lb-e') : label(w.x + clear, y, w.text, 'lb lb-w lb-s')]];
  }
  if(m.k !== 'link') throw new Error(`conjunctions: “${w.text}” stands at an end, and its scene has rows`);
  const left = w.end === 'l', inward = m.link === 'stops', x = left ? inward ? STOPS_AT : LEFT_AT[m.l[0]] : RIGHT_AT[m.r[0]];
  return [stem(x, m.link === 'on-top' && !left ? 56 - STEP : 56, 64),
    ['word', left && !inward && w.text.length >= LONG ? label(LEFT, 75, w.text, 'lb lb-w lb-s') : label(x, 75, w.text, 'lb lb-w')]];
}

/* ---------- a scene ---------- */
/** A scene as SVG. It takes the width its box gives it; what it says is on the box, not in it. */
export function sceneSvg(s: Pick<Scene, 'words' | 'marks' | 'stop'>): string {
  const all: Piece[] = [
    ...(s.marks.k === 'link' ? linkPieces(s.marks) : timePieces(s.marks)),
    ...s.words.flatMap(w => wordPieces(w, s.marks)),
    ...(s.stop ? [['word', disc('ik', 48, 72, 3, mark('stop'))] as const] : []),
  ];
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">${painted(all)}</svg>`;
}

/** The line of time of a scene alone, for the map: its rows as they stand there, at the size they have
    there, with no parts, no word and no name for now. */
export function lineOfTimeSvg(m: Marks): string {
  if(m.k !== 'time') throw new Error('conjunctions: a scene with a link has no line of time');
  return `<svg width="114" height="30" viewBox="3 26 114 30" aria-hidden="true">${painted(linePieces(m, ROW_TOP.weather))}</svg>`;
}

/* ---------- the legend's icons ---------- */
/** A part in the legend: centred, its y 33 at 15. */
const inLegend = (name: Part, state: State = 'stated'): string => painted(part(name, state, 23, 15 - 33 * ICON, ICON));
const ICONS: Readonly<Record<IconId, string>> = {
  in: inLegend('in'), out: inLegend('out'), umbrella: inLegend('umbrella'),
  rain: inLegend('rain'), dry: inLegend('dry'), cold: inLegend('cold'),
  stated: inLegend('rain'), open: inLegend('rain', 'open'), denied: inLegend('rain', 'denied'),
  stem: path('ik-l', 'M23 3V14', HAIR) + label(23, 26, 'so', 'lb lb-w'),
  line: line('M6 15H40'), step: line('M8 22H23V8H38'),
  fork: line('M23 27V23Q23 15 11 15M23 23Q23 15 35 15'),
  wall: wall(21.25, 4, 22),
  arrow: arrow('M6 15H37'),
  'arrow-wall': arrow('M4 15H33') + wall(36, 5, 20),
  'broken-wall': brokenWall(15, 3, 24) + arrow('M2 15H37'),
  wedge: `<path class="ik" d="M10 26H28V8Z"/>` + rect('ik', 28, 3, 2.5, 25),
  differs: line('M13 11H33M13 19H33M19 26L27 4'),
  time: axis(2, 44, 15) + rect('ik', 6, 3, 16, BAR, 2) + rect('th', 16, 17, 16, BAR, 2),
  ball: disc('th', 23, 15, RADIUS),
  bar: bar('ik', { a: 4, b: 29, fr: true }, 10, 'stated'),
  span: path('fr-l', 'M14 8V24H42', HAIR) + disc('th', 30, 14, RADIUS),
  now: nowLine(23, 3, 27),
};
/** A mark as the legend and the map show it, 46 by 30, its words beside it. */
export const iconSvg = (id: IconId): string => `<svg width="46" height="30" viewBox="0 0 46 30" aria-hidden="true">${ICONS[id]}</svg>`;
