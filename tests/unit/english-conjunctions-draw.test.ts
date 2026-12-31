/* The drawings of english/conjunctions.html, as functions, and the geometry of every scene
   (.ai/drawings/english-conjunctions.md § What a test can hold). The tests read the finished SVG,
   not the numbers it was made from: each path is followed, its line's width counted, and moved
   and scaled as its group says, so that what is held is what is drawn. */
import { describe, expect, it } from 'vitest';
import { CONJUNCTIONS, FIRST_KEYS, LEGEND, MAP } from '../../src/english/conjunctions/data.ts';
import type { IconId } from '../../src/english/conjunctions/data.ts';
import { AXIS, AXIS_FROM, AXIS_TO, BROKEN, HEIGHT, SMALL, WIDTH, iconSvg, sceneSvg } from '../../src/english/conjunctions/draw.ts';
import { mapHtml } from '../../src/english/conjunctions/markup.ts';
import { SCENE_IDS, sameAs, scene } from '../../src/english/conjunctions/scenes.ts';
import type { Link, LinkMarks, SceneId, TimeMarks } from '../../src/english/conjunctions/scenes.ts';
import { contrast, hex, over, rgba, type Rgb } from '../helpers/colour.ts';
import { TOKENS, ownStyle, styleOf, type Tokens } from '../helpers/topic.ts';

/* ---------- reading a drawing ---------- */
type Pt = readonly [number, number];
interface Box { l: number; r: number; t: number; b: number }
interface El {
  tag: string;
  at: Readonly<Record<string, string>>;
  text: string;
  /** What it is, by its own data-mark or its group's. */
  mark: string;
  /** The way it is drawn along, in the drawing's units, and half the width of its line there. */
  points: readonly Pt[];
  half: number;
  /** Its outer edge: both sides of its line, which ends square. */
  edge: readonly Pt[];
}
const attributes = (s: string): Record<string, string> => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1] ?? '', a[2] ?? '']));

/** Points along a path, close together. Knows the commands the drawings use. */
function follow(d: string): Pt[] {
  const out: Pt[] = [];
  let at: Pt = [0, 0], start: Pt = [0, 0];
  const curve = (f: (t: number) => Pt, n: number): void => { for(let i = 0; i <= n; i++) out.push(f(i / n)); };
  const lineTo = (p: Pt): void => { const a = at; curve(t => [a[0] + t * (p[0] - a[0]), a[1] + t * (p[1] - a[1])], 24); at = p; };
  for(const [, c, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)){
    const n = [...(rest ?? '').matchAll(/-?[\d.]+/g)].map(m => Number(m[0])), v = (i: number): number => n[i] ?? NaN, a = at;
    switch(c){
      case 'M': at = start = [v(0), v(1)]; out.push(at); break;
      case 'L': for(let i = 0; i < n.length; i += 2) lineTo([v(i), v(i + 1)]); break;
      case 'l': lineTo([a[0] + v(0), a[1] + v(1)]); break;
      case 'H': lineTo([v(0), a[1]]); break;
      case 'V': lineTo([a[0], v(0)]); break;
      case 'v': lineTo([a[0], a[1] + v(0)]); break;
      case 'Z': case 'z': lineTo(start); break;
      case 'Q': for(let i = 0; i < n.length; i += 4){
        const s = at, k: Pt = [v(i), v(i + 1)], e: Pt = [v(i + 2), v(i + 3)];
        curve(t => [(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * k[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * k[1] + t * t * e[1]], 24);
        at = e;
      } break;
      case 'C': {
        const k: Pt = [v(0), v(1)], j: Pt = [v(2), v(3)], e: Pt = [v(4), v(5)];
        const mix = (t: number, i: 0 | 1): number => (1 - t) ** 3 * a[i] + 3 * t * (1 - t) ** 2 * k[i] + 3 * t * t * (1 - t) * j[i] + t ** 3 * e[i];
        curve(t => [mix(t, 0), mix(t, 1)], 24);
        at = e;
      } break;
      case 'A': {
        /* a circle's arc, from its ends to its middle (SVG 1.1, F.6.5) */
        const e: Pt = [v(5), v(6)], dx = (a[0] - e[0]) / 2, dy = (a[1] - e[1]) / 2, half = Math.hypot(dx, dy), r = Math.max(v(0), half);
        const k = (v(3) === v(4) ? -1 : 1) * Math.sqrt(Math.max(0, r * r - half * half)) / half;
        const cx = k * dy + (a[0] + e[0]) / 2, cy = -k * dx + (a[1] + e[1]) / 2;
        const from = Math.atan2(a[1] - cy, a[0] - cx), to = Math.atan2(e[1] - cy, e[0] - cx), turn = 2 * Math.PI;
        const sweep = v(4) === 1 ? (to - from + turn) % turn : -((from - to + turn) % turn);
        curve(t => [cx + r * Math.cos(from + t * sweep), cy + r * Math.sin(from + t * sweep)], 48);
        at = e;
      } break;
      default: throw new Error(`the drawings use no ${c ?? ''}: ${d}`);
    }
  }
  return out;
}
/** Both sides of a line this wide along a path; the path itself where it has no line. */
const sides = (points: readonly Pt[], half: number): readonly Pt[] => !half ? points : points.slice(1).flatMap((p, i) => {
  const q = points[i] ?? p, long = Math.hypot(p[0] - q[0], p[1] - q[1]);
  if(long < 1e-6) return [];
  const nx = -half * (p[1] - q[1]) / long, ny = half * (p[0] - q[0]) / long;
  return [q, p].flatMap(([x, y]): Pt[] => [[x + nx, y + ny], [x - nx, y - ny]]);
});
/** Every element of a drawing in the order it is painted, where it stands in the drawing. */
function elements(svg: string): El[] {
  const out: El[] = [];
  let group = { x: 0, y: 0, k: 1, mark: '' };
  for(const [, open, tag, rest, text] of svg.matchAll(/<(\/?)(g|path|rect|circle|text)\b([^>]*?)\/?>([^<]*)/g)){
    const at = attributes(rest ?? '');
    if(tag === 'g'){
      const m = /translate\((-?[\d.]+) (-?[\d.]+)\)(?: scale\(([\d.]+)\))?/.exec(at['transform'] ?? '');
      group = open ? { x: 0, y: 0, k: 1, mark: '' } : { x: Number(m?.[1]), y: Number(m?.[2]), k: Number(m?.[3] ?? 1), mark: at['data-mark'] ?? '' };
      continue;
    }
    if(open) continue;
    const n = (name: string): number => Number(at[name] ?? 0);
    const drawn: Pt[] = tag === 'path' ? follow(at['d'] ?? '')
      : tag === 'rect' ? follow(`M${n('x')} ${n('y')}H${n('x') + n('width')}V${n('y') + n('height')}H${n('x')}Z`)
        : tag === 'circle' ? Array.from({ length: 73 }, (_, i): Pt => [n('cx') + n('r') * Math.cos(i * Math.PI / 36), n('cy') + n('r') * Math.sin(i * Math.PI / 36)]) : [[n('x'), n('y')]];
    const points = drawn.map(([x, y]): Pt => [group.x + group.k * x, group.y + group.k * y]);
    const half = /-l\b|\bcut\b/.test(at['class'] ?? '') ? group.k * n('stroke-width') / 2 : 0;
    /* a way of several pieces (M … M …) has no line between them */
    const pieces = tag === 'path' ? (at['d'] ?? '').split(/(?=M)/).map(d => follow(d).length) : [points.length];
    let from = 0;
    const edge = pieces.flatMap(long => sides(points.slice(from, from += long), half));
    out.push({ tag: tag ?? '', at, text: text ?? '', mark: at['data-mark'] ?? group.mark, points, half, edge });
  }
  return out;
}
const boxOf = (es: readonly El[]): Box => {
  const xs = es.flatMap(e => e.edge.map(p => p[0])), ys = es.flatMap(e => e.edge.map(p => p[1]));
  return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
};
/** How far two outlines are from each other at their nearest, their lines' widths counted. */
function apart(a: readonly El[], b: readonly El[]): number {
  let least = Infinity;
  for(const e of a) for(const f of b) for(const p of e.edge) for(const q of f.edge) least = Math.min(least, Math.hypot(p[0] - q[0], p[1] - q[1]));
  return least;
}

const drawnScene = (id: SceneId): El[] => elements(sceneSvg(scene(id)));
const DRAWN = new Map(SCENE_IDS.map(id => [id, drawnScene(id)] as const));
const drawing = (id: SceneId): readonly El[] => DRAWN.get(id) ?? [];
const marked = (id: SceneId, ...names: string[]): El[] => drawing(id).filter(e => names.includes(e.mark));
/** The one element of a mark in a scene; the test fails if there is not exactly one. */
function only(id: SceneId, name: string): El {
  const [e, ...more] = marked(id, name);
  if(!e || more.length) throw new Error(`${id} has not one ${name}`);
  return e;
}
/** An arrowhead's tip: 3 past the end of its line, which runs level in every link. */
const tip = (e: El): Pt => { const [x, y] = e.points.at(-1) ?? [NaN, NaN]; return [x + 3, y]; };
/** An arrow with its head, 8 by 8, as something that takes room. */
const withHead = (e: El): El[] => {
  const [x, y] = tip(e);
  const head = follow(`M${x - 8} ${y - 4}L${x} ${y}L${x - 8} ${y + 4}Z`);
  return [e, { ...e, half: 0, points: head, edge: head }];
};

const LINKS = SCENE_IDS.filter(id => scene(id).marks.k === 'link'), TIMES = SCENE_IDS.filter(id => scene(id).marks.k === 'time');
const linkOf = (id: SceneId): LinkMarks => { const m = scene(id).marks; if(m.k !== 'link') throw new Error(`${id} is a line of time`); return m; };
const timeOf = (id: SceneId): TimeMarks => { const m = scene(id).marks; if(m.k !== 'time') throw new Error(`${id} is a link`); return m; };
const withLink = (...links: Link[]): SceneId[] => LINKS.filter(id => links.includes(linkOf(id).link));
/** The parts of a scene as its data names them: left and right, or the weather's and ours. */
const partsOf = (id: SceneId): readonly (readonly [string, string])[] => { const m = scene(id).marks; return m.k === 'link' ? [m.l, m.r] : [m.weather, m.ours].map(r => [r.part, r.state]); };
const isUs = (part: string): boolean => ['in', 'out', 'umbrella'].includes(part);
const partMark = ([part, state]: readonly [string, string]): string => `${part} ${state}`;

/* ---------- a word's room, in a font as wide as Linux's ---------- */
/** How wide each letter of DejaVu Sans Bold is, of a letter 1 high: the widest font a reader's system is known to use here. */
const WIDE: Readonly<Record<string, number>> = { a: .675, b: .716, c: .593, d: .716, e: .678, f: .435, g: .716, h: .712, i: .343, j: .343, k: .665, l: .343, m: 1.042, n: .712,
  o: .687, p: .716, q: .716, r: .493, s: .595, t: .478, u: .712, v: .652, w: .924, x: .645, y: .652, z: .582, ' ': .348 };
function room(e: El): Box {
  const wide = 11 * Array.from(e.text.matchAll(/./g), m => WIDE[m[0]] ?? NaN).reduce((sum, w) => sum + w, 0), [x, y] = e.points[0] ?? [NaN, NaN], cls = e.at['class'] ?? '';
  const l = cls.includes('lb-s') ? x : cls.includes('lb-e') ? x - wide : x - wide / 2;
  return { l, r: l + wide, t: y - 8.4, b: y + 2.6 };
}
const overlap = (a: Box, b: Box): boolean => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

/* ---------- the drawing code ---------- */
describe('a scene as SVG', () => {
  it('is a box of 120 by 80 with no size of its own, hidden from a screen reader', () => {
    for(const id of SCENE_IDS){
      const svg = sceneSvg(scene(id));
      expect(svg, id).toMatch(/^<svg viewBox="0 0 120 80" aria-hidden="true">.+<\/svg>$/);
      expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
      for(const e of drawing(id)) for(const p of e.points) expect(Number.isFinite(p[0] + p[1]), `${id}: ${e.mark}`).toBe(true);
    }
  });

  it('has no opacity, no colour but by its classes, and none of the three time colours', () => {
    const style = ownStyle('english/conjunctions.html');
    for(const id of SCENE_IDS){
      expect(sceneSvg(scene(id)), id).not.toMatch(/opacity|style=|fill=|stroke="/);
      for(const e of drawing(id)) expect(e.at['class'], id).toMatch(/^(ik|ik-l|ik-l full|th|th-l|th-l full|fr|fr-l|ax|ax-l|sf|cut|lb lb-2|lb lb-w(?: lb-[se])?)$/);
    }
    expect(style).not.toMatch(/--(past|present|future)\b|opacity/);
    for(const rule of ['.ik-l.full{fill:var(--ink)}', '.th-l.full{fill:var(--thing)}', '.cut{fill:none;stroke:var(--surface)}', '.lb-s{text-anchor:start}', '.lb-e{text-anchor:end}']) expect(style).toContain(rule);
    expect(styleOf('english/conjunctions.html').indexOf('.ik-l{fill:none'), 'a full shape comes after the rule it goes against').toBeLessThan(styleOf('english/conjunctions.html').indexOf('.ik-l.full'));
  });

  it('gives the weather, the house and the link the ink, and us our colour', () => {
    for(const id of SCENE_IDS) for(const e of drawing(id)){
      const cls = e.at['class'] ?? '', [name] = e.mark.split(' ');
      if(isUs(name ?? '')) expect(cls, `${id}: ${e.mark}`).toMatch(/^th-l/);
      if(['rain', 'dry', 'cold'].includes(name ?? '')) expect(cls, `${id}: ${e.mark}`).toMatch(/^(ik|sf)/);
      if(['house', 'line', 'arrow', 'wall', 'broken-wall', 'wedge', 'upright', 'stem', 'stop'].includes(e.mark)) expect(cls, `${id}: ${e.mark}`).toMatch(/^ik/);
      if(e.mark === 'bar' || e.mark === 'ball') expect(cls.startsWith(boxOf([e]).b < AXIS ? 'ik' : 'th'), `${id}: ${e.mark}`).toBe(true);
    }
  });

  it('paints in the design\'s order: the axis and now, houses, links, parts, bars and balls, spans, the cross, stems, words', () => {
    const LAYER: Record<string, number> = { axis: 0, now: 0, house: 1, line: 2, arrow: 2, wall: 2, 'broken-wall': 2, wedge: 2, upright: 2, bar: 4, ball: 4, span: 5, cross: 6, stem: 7, stop: 8 };
    for(const id of SCENE_IDS){
      const layers = drawing(id).filter(e => e.mark !== 'piece' && e.at['class'] !== 'ax').map(e => e.tag === 'text' ? 8 : e.mark.includes(' ') ? 3 : LAYER[e.mark] ?? NaN);
      expect(layers, id).toEqual([...layers].sort((a, b) => a - b));
    }
  });

  it('keeps each part to its outer edges, at full size', () => {
    /* the design's table, § The parts: left, right, top, bottom, from the part's centre */
    const EDGES: Record<string, [number, number, number, number]> = { rain: [-18.9, 18.9, 11.7, 50.3], cold: [-8.4, 12, 11.1, 53.4], umbrella: [-17.9, 17.9, 12, 51.3], in: [-14, 14, 15, 54], out: [-23.9, 24, 15, 54], dry: [-17, 17, 15, 49] };
    const seen = new Set<string>();
    for(const [id, side, x] of [['because', 0, 24], ['and', 0, 24], ['so-that', 0, 24], ['because', 1, 102], ['but', 1, 92], ['whereas', 1, 93]] as const){
      const [part, state] = partsOf(id)[side] ?? ['', ''];
      const b = boxOf(marked(id, `${part} ${state}`, ...(part === 'in' || part === 'out' ? ['house'] : []))), [l, r, t, foot] = EDGES[part] ?? [NaN, NaN, NaN, NaN];
      seen.add(part);
      /* how far each edge lies inside the design's: never beyond it (its figures are rounded to 0.1),
         and at most 1 short, since the design counts a slanted line's whole half-width past its end */
      for(const [name, inside] of [['left', b.l - x - l], ['right', r - (b.r - x)], ['top', b.t - t], ['bottom', foot - b.b]] as const){
        expect(inside, `${part}, ${name}`).toBeGreaterThanOrEqual(-0.1);
        expect(inside, `${part}, ${name}`).toBeLessThan(1);
      }
    }
    expect(seen.size).toBe(6);
  });

  it('stands us on the floor of the house when in, clear of its walls, and outside it on the weather\'s side when out', () => {
    for(const id of SCENE_IDS) for(const p of partsOf(id).filter(q => q[0] === 'in' || q[0] === 'out')){
      const us = boxOf(marked(id, partMark(p))), all = marked(id, 'house').filter(h => Math.abs(boxOf([h]).b - us.b) < 3);
      const house = boxOf(all.length > 1 ? all.filter(h => boxOf([h]).l > us.l - 30 && boxOf([h]).r < us.r + 40) : all);
      if(p[0] === 'in') expect(us.l > house.l + 2 && us.r < house.r - 2 && us.b < house.b, id).toBe(true);
      else expect(house.l - us.r, id).toBeGreaterThan(1);
    }
  });
});

/* ---------- the three states ---------- */
describe('the state of a part', () => {
  it('is told by its shape: full and whole; empty and broken; empty, whole and crossed', () => {
    let seen = 0;
    for(const id of SCENE_IDS) for(const p of partsOf(id)){
      const [part, state] = p, all = marked(id, partMark(p)), shape = all.find(e => e.tag === 'path' && e.points.length > 60 && (e.at['d'] ?? '').endsWith('Z'));
      if(!shape) throw new Error(`${id} has no ${part}`);
      const what = `${id}: ${part}`;
      seen++;
      expect((shape.at['class'] ?? '').endsWith(' full'), `${what}, filled`).toBe(state === 'stated');
      expect(shape.at['stroke-dasharray'], `${what}, its line`).toBe(state === 'open' ? '3 2' : undefined);
      expect(all.some(e => e.at['stroke-dasharray']), `${what}, any line`).toBe(state === 'open');
      expect(marked(id, 'cross').length, `${what}, crossed`).toBe(state === 'denied' ? 4 : 0);
      if(state === 'open') expect(Number(shape.at['pathLength']) % 5, 'its dashes close evenly').toBe(0);
      /* no state has a thinner line than another at one size */
      expect(2 * shape.half, `${what}, line`).toBeCloseTo(boxOf([shape]).b - boxOf([shape]).t > 15 ? 1.75 : 1.5, 1);
    }
    expect(seen).toBe(2 * SCENE_IDS.length);
  });

  it('is crossed over both parts of nor and neither … nor, ink over a cut in the surface\'s colour, and nowhere else', () => {
    expect(SCENE_IDS.filter(id => marked(id, 'cross').length)).toEqual(['nor', 'neither-nor']);
    const [cut, ink, cut2, ink2] = marked('nor', 'cross');
    expect([cut, ink, cut2, ink2].map(e => [e?.at['class'], e?.half])).toEqual([['cut', 3], ['ik-l', 1.5], ['cut', 3], ['ik-l', 1.5]]);
    expect(cut?.at['d']).toBe(ink?.at['d']);
  });

  it('leaves no sliver by the cross: each line drawn with a denied part is whole', () => {
    const [cold, , rain] = marked('nor', 'cross');
    const lines = [...marked('nor', 'cold denied'), ...marked('nor', 'rain denied')].filter(e => !(e.at['d'] ?? '').endsWith('Z') && e.tag === 'path' && e.at['d'] !== 'M0 45V36');
    /* two ticks of the scale, in one path, and the middle line of the rain */
    expect(lines.map(l => l.at['d'])).toEqual(['M8 18H12M8 32H12', 'M1 39.5L-2 49']);
    if(!cold || !rain) throw new Error('nor has no two crosses');
    for(const l of lines) expect(apart([l], [cold, rain]), l.at['d']).toBeGreaterThan(0.05);
  });

  it('is crossed over the bulb of the thermometer, not through it, so that the bulb can be seen', () => {
    for(const id of ['nor', 'neither-nor'] as const){
      const bulb = marked(id, 'cold denied').filter(e => e.tag === 'circle'), [cut] = marked(id, 'cross');
      if(!cut) throw new Error(`${id} has no cross`);
      expect(bulb, id).toHaveLength(1);
      expect(apart([cut], bulb), id).toBeGreaterThanOrEqual(2);
    }
  });

  it('keeps the house whole and the link whole, whatever the parts are', () => {
    for(const id of SCENE_IDS) for(const e of marked(id, 'house', 'line', 'arrow', 'wall')) expect([e.at['stroke-dasharray'], (e.at['class'] ?? '').endsWith('full')], `${id}: ${e.mark}`).toEqual([undefined, false]);
  });
});

/* ---------- the links ---------- */
describe('the links', () => {
  it('have a head only where something leads: leads, degree, against and stops; and no scene of time has one', () => {
    expect(SCENE_IDS.filter(id => sceneSvg(scene(id)).includes('marker-end'))).toEqual(withLink('leads', 'degree', 'against', 'stops'));
    for(const id of LINKS) expect(marked(id, 'arrow').length, id).toBe(['leads', 'degree', 'against', 'stops'].includes(linkOf(id).link) ? 1 : 0);
    for(const id of TIMES) expect(drawing(id).filter(e => e.at['class'] === 'ax'), `${id}: the line's own`).toHaveLength(1);
  });

  it('have a whole wall for one and against alone, and a broken one for stops alone', () => {
    expect(SCENE_IDS.filter(id => marked(id, 'wall').length)).toEqual(withLink('one', 'against'));
    expect(SCENE_IDS.filter(id => marked(id, 'broken-wall').length)).toEqual(['unless']);
    expect(only('unless', 'broken-wall').at['stroke-dasharray']).toBe('3 2');
  });

  it('set the weather wholly left of us, in every link that has both', () => {
    let seen = 0;
    for(const id of LINKS){
      const { l, r } = linkOf(id);
      expect(isUs(l[0]) && !isUs(r[0]), id).toBe(false);
      if(isUs(l[0]) || !isUs(r[0])) continue;
      seen++;
      expect(boxOf(marked(id, partMark(l))).r, id).toBeLessThan(boxOf(marked(id, partMark(r), 'house')).l);
    }
    expect(seen).toBe(15);
  });

  it('stand 3 or more clear of each part, an arrow\'s tip too', () => {
    for(const id of LINKS){
      const link = drawing(id).flatMap(e => e.mark === 'arrow' ? withHead(e) : ['line', 'wall', 'broken-wall', 'wedge', 'upright'].includes(e.mark) ? [e] : []);
      const { l, r } = linkOf(id);
      for(const p of [l, r]) expect(apart(link, marked(id, partMark(p))), `${id}: ${partMark(p)}`).toBeGreaterThanOrEqual(3);
      if(marked(id, 'house').length) expect(apart(link, marked(id, 'house')), `${id}: the house`).toBeGreaterThanOrEqual(3);
    }
  });

  it('point the arrow of leads at the part it leads to, 4 clear, after the first', () => {
    for(const id of withLink('leads', 'degree')){
      const { l, r } = linkOf(id), a = only(id, 'arrow'), to = boxOf([...marked(id, partMark(r)), ...marked(id, 'house')]);
      expect(to.l - tip(a)[0], id).toBeGreaterThanOrEqual(3.9);
      expect(to.l - tip(a)[0], id).toBeLessThan(4.6);
      expect(boxOf([a]).l, id).toBeGreaterThan(boxOf(marked(id, partMark(l))).r);
    }
  });

  it('stop the arrow of against at a wall before the empty house, over us', () => {
    for(const id of withLink('against')){
      const a = only(id, 'arrow'), w = boxOf([only(id, 'wall')]), us = boxOf(marked(id, 'out stated')), house = boxOf(marked(id, 'house'));
      expect(tip(a)[0], `${id}: on its edge`).toBe(w.l);
      expect(house.l - w.r, id).toBeCloseTo(4.5, 1);
      expect(us.t - boxOf(withHead(a)).b, `${id}: over the figure`).toBeGreaterThanOrEqual(8);
      expect(w.t < tip(a)[1] && w.b > tip(a)[1], id).toBe(true);
    }
  });

  it('let the arrow of stops through its broken wall, whole, from no part: 20 or more left of the rain', () => {
    const a = only('unless', 'arrow'), wall = boxOf([only('unless', 'broken-wall')]), rain = boxOf(marked('unless', 'rain open')), us = boxOf(marked('unless', 'out open'));
    expect(rain.l - boxOf([a]).l).toBeGreaterThanOrEqual(20);
    expect(boxOf([a]).l).toBeLessThan(wall.l);
    expect(tip(a)[0]).toBeGreaterThan(wall.r + 20);
    expect(us.l - tip(a)[0]).toBeGreaterThanOrEqual(3.9);
    expect(wall.t < tip(a)[1] && wall.b > tip(a)[1]).toBe(true);
    expect((wall.l + wall.r) / 2, 'centred under the rain').toBeCloseTo((rain.l + rain.r) / 2, 0);
    expect(wall.t - rain.b).toBeGreaterThanOrEqual(3);
    expect([wall.r - wall.l, wall.b - wall.t]).toEqual([7, 27]);
    expect(only('unless', 'stem').points[0]?.[0], 'the word in the same column').toBe((wall.l + wall.r) / 2);
  });

  it('reach as far to each side with the fork, whose wall stands over its stem, clear of it', () => {
    const fork = only('either-or', 'line'), wall = boxOf([only('either-or', 'wall')]), b = boxOf([fork]);
    expect(fork.at['d']).toBe(only('or', 'line').at['d']);
    expect((b.l + b.r) / 2).toBeCloseTo(50, 5);
    expect((wall.l + wall.r) / 2).toBe(50);
    /* far enough over the arms, at y 42, not to continue the stem: a fork under a wall that nearly meets it is a Ψ */
    expect(42 - wall.b).toBeGreaterThanOrEqual(14);
    const other = boxOf([only('but', 'wall')]);
    expect([wall.t, wall.b], 'the wall of against, at its height').toEqual([other.t, other.b]);
    expect(apart([fork], marked('or', 'in open', 'out open', 'house'))).toBeGreaterThanOrEqual(5);
  });

  it('raise the second part of not only a step, and join the two of and level', () => {
    const [cold, rain] = [boxOf(marked('not-only', 'cold stated')), boxOf(marked('not-only', 'rain stated'))];
    expect(boxOf(marked('and', 'rain stated')).t - rain.t).toBe(8);
    expect(cold).toEqual(boxOf(marked('and', 'cold stated')));
    expect(only('not-only', 'line').points.at(-1)?.[1]).toBeLessThan(only('not-only', 'line').points[0]?.[1] ?? 0);
    const level = only('and', 'line');
    expect(new Set(level.points.map(p => p[1])).size).toBe(1);
  });

  it('are the same marks where a scene is as another: only words and stems differ', () => {
    const rest = (id: SceneId): unknown[] => drawing(id).filter(e => e.tag !== 'text' && e.mark !== 'stem' && e.mark !== 'stop').map(e => [e.tag, e.at, e.points]);
    for(const id of SCENE_IDS){
      const other = sameAs(id);
      if(other) expect(rest(id), id).toEqual(rest(other));
    }
    /* it closes the first part: nearer to it than to the word, whose bullet it is not */
    const stop = boxOf([only('x.however', 'stop')]), [word] = drawing('x.however').filter(e => e.tag === 'text');
    if(!word) throw new Error('x.however has no word');
    expect(room(word).l - stop.r).toBeGreaterThanOrEqual(10);
    expect(stop.l - boxOf(marked('x.however', 'rain stated')).r).toBeLessThan(room(word).l - stop.r);
    expect(SCENE_IDS.filter(id => marked(id, 'stop').length)).toEqual(['x.however']);
  });
});

/* ---------- time ---------- */
/** What our row and the weather's do, read from the drawing: the ends of a bar, a ball's box, the ends of a span. */
const barOf = (id: SceneId, us: boolean): Box => boxOf(marked(id, 'bar').filter(e => (boxOf([e]).t > AXIS) === us));
const ballOf = (id: SceneId): Box & { x: number } => { const b = boxOf([only(id, 'ball')]); return { ...b, x: (b.l + b.r) / 2 }; };
const spanOf = (id: SceneId): { l: number; r: number; closed: 'l' | 'r' } => {
  const { points } = only(id, 'span'), xs = points.map(p => p[0]), [l, r] = [Math.min(...xs), Math.max(...xs)];
  const up = points.filter(p => p[1] < 50).map(p => p[0]);
  if(!up.length || new Set(up).size !== 1) throw new Error(`${id}: its span is closed at no end, or at both`);
  return { l, r, closed: up[0] === l ? 'l' : 'r' };
};

describe('a line of time', () => {
  it('has the weather over it and us under it, in every scene of time', () => {
    for(const id of TIMES){
      const { weather, ours } = timeOf(id);
      expect([isUs(weather.part), isUs(ours.part)], id).toEqual([false, true]);
      expect(drawing(id).find(e => e.at['class'] === 'ax-l')?.at['d'], id).toBe(`M${AXIS_FROM} ${AXIS}H${AXIS_TO - 7}`);
      expect(boxOf(marked(id, `${weather.part} ${weather.state}`)).b, id).toBeLessThan(27);
      expect([barOf(id, false).t, barOf(id, false).b], id).toEqual([27, 37]);
      const mine = marked(id, 'bar', 'ball').filter(e => boxOf([e]).t > AXIS);
      expect(mine, id).toHaveLength(1);
      expect([Math.round(boxOf(mine).t), Math.round(boxOf(mine).b)], id).toEqual([41, 51]);
      expect(boxOf(marked(id, `${ours.part} ${ours.state}`, 'house')).t, id).toBeGreaterThan(54.7);
    }
  });

  it.each(TIMES.map(id => [id] as const))('%s: every row ends before the arrowhead, which nothing covers or touches', id => {
    const head = boxOf(drawing(id).filter(e => e.at['class'] === 'ax')), near = { ...head, l: head.l - 0.99 };
    for(const e of drawing(id)) if(e.mark !== 'axis' && e.at['class'] !== 'ax') expect(overlap(e.tag === 'text' ? room(e) : boxOf([e]), near), e.mark || e.text).toBe(false);
    /* a bar and its pieces; the ends of a span, a hairline under the rows, may go on under the head */
    for(const e of marked(id, 'bar', 'piece')) if(e.at['class'] !== 'fr') expect(boxOf([e]).r, e.mark).toBeLessThanOrEqual(107);
  });

  it('puts as soon as edge to edge, after far past the rain, before far short of it, and when on its start', () => {
    expect(ballOf('as-soon-as').l).toBeCloseTo(barOf('as-soon-as', false).r, 5);
    expect(ballOf('after').l - barOf('after', false).r).toBeGreaterThanOrEqual(20);
    for(const id of ['before', 'before.2', 'after.2'] as const) expect(barOf(id, false).l - ballOf(id).r, id).toBeGreaterThanOrEqual(20);
    expect(ballOf('when').x).toBeCloseTo(barOf('when', false).l, 5);
    expect(ballOf('in-case').r).toBeLessThan(barOf('in-case', false).l - 20);
    /* the rain stops at one moment in the four that are compared */
    for(const id of ['after', 'as-soon-as', 'once', 'until'] as const) expect(barOf(id, false).r, id).toBe(50);
  });

  it('ends or starts two bars together where the word says so', () => {
    const [w, u] = [(id: SceneId) => barOf(id, false), (id: SceneId) => barOf(id, true)];
    expect(u('until').r, 'until').toBe(w('until').r);
    expect([u('as-long-as').l, u('as-long-as').r], 'as long as').toEqual([w('as-long-as').l, w('as-long-as').r]);
    expect([u('as').l, u('as').r], 'as').toEqual([w('as').l, w('as').r]);
    const mine = boxOf(marked('while', 'bar', 'piece').filter(e => boxOf([e]).t > AXIS));
    expect(mine.l >= w('while').l && mine.r <= w('while').r, 'while: ours, with its broken ends, under the whole part of the rain').toBe(true);
    expect(w('when.2').l > u('when.2').l && w('when.2').l < u('when.2').r, 'when: the rain starts while we are out').toBe(true);
    const now = only('since', 'now').points[0]?.[0];
    expect([u('since').l, u('since').r], 'since: from the rain\'s start to now').toEqual([w('since').l, now]);
    expect(SCENE_IDS.filter(id => marked(id, 'now').length)).toEqual(['since']);
  });

  it('has a span where the word does not say when, closed at one end, its whole ball in it', () => {
    const WITH: SceneId[] = ['before', 'before.2', 'after', 'after.2', 'once', 'x.by-the-time'];
    expect(SCENE_IDS.filter(id => marked(id, 'span').length)).toEqual(WITH);
    for(const id of WITH){
      const s = spanOf(id), b = ballOf(id);
      expect(b.l > s.l && b.r < s.r, id).toBe(true);
      const far = marked(id, 'piece').filter(e => e.at['class'] === 'fr').map(e => boxOf([e]));
      expect(far.length, `${id}: the other end breaks up`).toBe(2);
      expect(far.every(p => s.closed === 'l' ? p.l > s.r : p.r < s.l), id).toBe(true);
    }
    expect([spanOf('once').closed, spanOf('once').l], 'once: from the moment itself').toEqual(['l', barOf('once', false).r]);
    expect([spanOf('x.by-the-time').closed, spanOf('x.by-the-time').r], 'by the time: up to it').toEqual(['r', barOf('x.by-the-time', false).r]);
    expect([spanOf('after').closed, spanOf('after').l - barOf('after', false).r], 'after: 8 past it').toEqual(['l', 8]);
    for(const id of ['before', 'before.2', 'after.2'] as const) expect([spanOf(id).closed, barOf(id, false).l - spanOf(id).r], `${id}: 8 short of it`).toEqual(['r', 8]);
  });

  it('stands us, house and all, under our ball, but 12 left of it before the rain starts', () => {
    const BALLS = TIMES.filter(id => marked(id, 'ball').length);
    const LEFT: SceneId[] = ['before', 'before.2', 'after.2'];
    expect(BALLS).toHaveLength(9);
    for(const id of BALLS){
      const { ours } = timeOf(id), b = boxOf(marked(id, partMark([ours.part, ours.state]), 'house'));
      expect(Math.abs(ballOf(id).x - (b.l + b.r) / 2 - (LEFT.includes(id) ? 12 : 0)), id).toBeLessThan(0.1);
    }
  });

  it('names now, once, over its own line, and in no other scene', () => {
    const named = (id: SceneId): El[] => drawing(id).filter(e => e.tag === 'text' && e.text === 'now');
    expect(SCENE_IDS.filter(id => named(id).length)).toEqual(['since']);
    expect(named('since')).toHaveLength(1);
    const line = boxOf([only('since', 'now')]), word = boxOf(named('since')), wide = named('since').map(room)[0];
    expect(word.l, 'at the line').toBeCloseTo((line.l + line.r) / 2, 5);
    expect(((wide?.l ?? NaN) + (wide?.r ?? NaN)) / 2, 'in the middle over it').toBeCloseTo(90, 5);
    expect(line.t - (wide?.b ?? NaN), 'clear of it').toBeGreaterThan(1);
  });

  it('breaks an end that is not stated into two pieces, 6 and 4 long after gaps of 3 and 4, at the bar\'s height', () => {
    expect(BROKEN).toEqual([[3, 6], [4, 4]]);
    const ends = (id: SceneId): string => [timeOf(id).weather, timeOf(id).ours].map(r => { const e = 'bar' in r ? r.bar : undefined; return e ? `${e.fl ? '<' : ''}${e.fr ? '>' : ''}` : 'o'; }).join(' ');
    expect(Object.fromEntries(TIMES.map(id => [id, ends(id)]))).toEqual({ when: '> o', 'when.2': '> <>', while: '<> <>', as: '<> <>', before: '> o', 'before.2': ' o', after: '< o', 'after.2': '> o',
      until: '< <', since: '> >', 'as-soon-as': '< o', once: '< o', 'as-long-as': ' ', 'in-case': ' o', 'x.by-the-time': '< o' });
    for(const id of TIMES) for(const us of [false, true]){
      const row = us ? timeOf(id).ours : timeOf(id).weather;
      if(!('bar' in row)) continue;
      const { a, b, fl, fr } = row.bar, pieces = marked(id, 'piece').filter(e => e.at['class'] === (us ? 'th' : 'ik')).map(e => boxOf([e]));
      expect(pieces.map(p => [p.l, p.r]), id).toEqual([...(fl ? [[a - 9, a - 3], [a - 17, a - 13]] : []), ...(fr ? [[b + 3, b + 9], [b + 13, b + 17]] : [])]);
      for(const p of pieces) expect([p.t, p.b], id).toEqual([barOf(id, us).t, barOf(id, us).b]);
    }
  });

  it('draws rain that may never come as an open bar under an open cloud', () => {
    for(const id of ['before.2', 'in-case', 'as-long-as'] as const){
      const bar = marked(id, 'bar').find(e => boxOf([e]).b < AXIS);
      expect([bar?.at['class'], bar?.at['stroke-dasharray']], id).toEqual(['ik-l', '3 2']);
      expect(Number(bar?.at['pathLength']) % 5, id).toBe(0);
      expect(timeOf(id).weather.state, id).toBe('open');
    }
    expect(marked('before', 'bar').map(e => e.at['class'])).toEqual(['ik']);
  });

  it('draws its parts small, their lines as thick as at every small size', () => {
    expect(SMALL).toBe(0.55);
    for(const id of TIMES){
      expect(marked(id, 'house').map(e => 2 * e.half).every(w => Math.abs(w - 1.5) < 0.01), id).toBe(true);
      const { weather } = timeOf(id), b = boxOf(marked(id, `${weather.part} ${weather.state}`));
      expect((b.l + b.r) / 2, id).toBeCloseTo(weather.at, 0);
    }
  });
});

/* ---------- a word at its part ---------- */
describe('a word in a drawing', () => {
  it('has a stem each, and stands with the part its data names', () => {
    for(const id of SCENE_IDS){
      const { words, marks } = scene(id);
      expect(drawing(id).filter(e => (e.at['class'] ?? '').includes('lb-w')).map(e => e.text), id).toEqual(words.map(w => w.text));
      const stems = marked(id, 'stem');
      expect(stems, id).toHaveLength(words.length);
      words.forEach((w, i) => {
        const x = stems[i]?.points[0]?.[0] ?? NaN, y = boxOf(stems.slice(i, i + 1));
        if('end' in w){
          const p = partsOf(id)[w.end === 'l' ? 0 : 1] ?? ['', ''], b = boxOf(marked(id, partMark(p), ...(isUs(p[0]) && linkOf(id).link !== 'choice' && linkOf(id).link !== 'one' ? ['house'] : [])));
          expect(x > b.l - 1 && x < b.r + 12, `${id}: ${w.text} under its part`).toBe(true);
          expect(y.t - b.b, `${id}: ${w.text}, its stem under the part`).toBeGreaterThan(0.5);
        } else if(marks.k === 'time'){
          const row = w.row === 'weather' ? marks.weather : marks.ours, at = 'bar' in row ? [row.bar.a, row.bar.b, (row.bar.a + row.bar.b) / 2] : [row.ball];
          /* the moment the word names: an end of the bar, or a ball; while, as and as long as name the whole of theirs */
          if(!['while', 'as', 'as-long-as'].includes(id)) expect(at, `${id}: ${w.text}`).toContain(x);
          else expect(x > (at[0] ?? NaN) && x < (at[1] ?? NaN), id).toBe(true);
          expect([y.t, y.b], id).toEqual(w.row === 'weather' ? [3, 27] : [51, 77]);
        }
      });
    }
  });

  it('is the same picture for because and so, with the word at the other end', () => {
    const at = (id: SceneId): number => only(id, 'stem').points[0]?.[0] ?? NaN;
    for(const [l, r] of [['because', 'so'], ['although', 'but']] as const) expect(at(l), l).toBeLessThan(at(r) - 50);
    expect([at('before'), at('after.2')]).toEqual([76, 46]);
  });

  it('stays inside the drawing with every other mark, in a font as wide as Linux\'s', () => {
    for(const id of SCENE_IDS){
      const b = boxOf(drawing(id).filter(e => e.tag !== 'text').flatMap(e => e.mark === 'arrow' ? withHead(e) : [e]));
      expect(b.l >= 0 && b.t >= 0 && b.r <= WIDTH && b.b <= HEIGHT, `${id}: ${JSON.stringify(b)}`).toBe(true);
      for(const w of drawing(id).filter(e => e.tag === 'text')){
        const r = room(w);
        expect(r.l, `${id}: ${w.text}`).toBeGreaterThanOrEqual(0);
        expect(r.r, `${id}: ${w.text}`).toBeLessThanOrEqual(WIDTH);
      }
    }
  });

  it('overlaps no part, no stem and no other word, in the same font, and no small part meets a stem or now', () => {
    for(const id of SCENE_IDS){
      const texts = drawing(id).filter(e => e.tag === 'text').map(room), stems = marked(id, 'stem', 'now').map(e => boxOf([e])), stop = marked(id, 'stop').map(e => boxOf([e]));
      const parts = [...partsOf(id).map(p => boxOf(marked(id, partMark(p)))), ...marked(id, 'house').map(e => boxOf([e]))];
      for(const [i, t] of texts.entries()){
        for(const o of [...parts, ...stems, ...stop, ...texts.slice(i + 1)]) expect(overlap(t, o), `${id}: ${JSON.stringify([t, o])}`).toBe(false);
      }
      if(scene(id).marks.k === 'time') for(const p of parts) for(const s of stems) expect(overlap(p, s), `${id}: a small part and a stem or now`).toBe(false);
    }
  });
});

/* ---------- the marks of the map ---------- */
describe('the map\'s marks', () => {
  /** The picture beside each wish, as the map writes it, by the row's first word. */
  const pictures = mapHtml(MAP, CONJUNCTIONS).split('<th scope="row">').slice(1).map((row, i) => [MAP[i]?.words[0] ?? 'and', /<svg[\s\S]*?<\/svg>/.exec(row)?.[0] ?? ''] as const);
  const NINE: SceneId[] = ['as-long-as', 'in-case', 'when', 'while', 'before', 'after', 'as-soon-as', 'until', 'since'];
  const picture = (id: SceneId): string => pictures.find(p => p[0] === id)?.[1] ?? '';
  /** The weather's bar and what we do, told by their colours and by their side of the line, not by what they are called. */
  const rows = (id: SceneId): { weather: Box; ours: Box; open: boolean; now: number | undefined } => {
    const es = elements(picture(id)).filter(e => e.mark !== 'piece'), line = es.find(e => e.at['class'] === 'ax-l')?.points[0]?.[1] ?? NaN;
    const of = (cls: string): El[] => es.filter(e => (e.at['class'] ?? '').startsWith(cls) && (boxOf([e]).b < line) === (cls === 'ik'));
    return { weather: boxOf(of('ik')), ours: boxOf(of('th')), open: of('ik').some(e => !!e.at['stroke-dasharray']), now: es.find(e => e.mark === 'now')?.points[0]?.[0] };
  };

  it('are nineteen, the last nine a line of time each', () => {
    expect(pictures).toHaveLength(19);
    expect(pictures.slice(10).map(p => p[0])).toEqual(NINE);
    for(const id of NINE) expect(picture(id), id).toMatch(/^<svg width="114" height="30" viewBox="3 26 114 30" aria-hidden="true">.+<\/svg>$/);
    for(const [id, svg] of pictures.slice(0, 10)) expect(svg, id).toMatch(/^<svg width="46" height="30" viewBox="0 0 46 30" aria-hidden="true">/);
  });

  /* what each word says of us and the weather, held in its own row: one picture for all nine was false of most */
  const SAYS: Record<string, (r: ReturnType<typeof rows>) => boolean> = {
    before: r => r.ours.r < r.weather.l, after: r => r.ours.l > r.weather.r, 'as-soon-as': r => r.ours.l === r.weather.r, when: r => (r.ours.l + r.ours.r) / 2 === r.weather.l,
    while: r => r.ours.l > r.weather.l && r.ours.r < r.weather.r, until: r => r.ours.r === r.weather.r && r.ours.r - r.ours.l > 10, since: r => r.ours.l === r.weather.l && r.ours.r === r.now,
    'as-long-as': r => r.open && r.ours.l === r.weather.l && r.ours.r === r.weather.r, 'in-case': r => r.open && r.ours.r < r.weather.l,
  };
  it.each(NINE.map(id => [id] as const))('%s: the row has us and the weather in the order of its own word', id => {
    const r = rows(id);
    expect(SAYS[id]?.(r), JSON.stringify(r)).toBe(true);
  });

  it('are the bars, ball, span and now of the word\'s scene, where they stand there, and nothing else', () => {
    const plain = (es: readonly El[]): unknown[] => es.map(e => [e.tag, e.at['class'], e.mark, e.mark === 'now' ? [e.points[0]?.[0], boxOf([e]).b] : e.points]);
    for(const id of NINE){
      const all = elements(picture(id));
      expect(plain(all), id).toEqual(plain(drawing(id).filter(e => ['axis', 'bar', 'piece', 'ball', 'span', 'now'].includes(e.mark) || e.at['class'] === 'ax')));
      const b = boxOf(all);
      expect(b.l >= 3 && b.r <= 117 && b.t >= 26 && b.b <= 56, `${id}, inside: ${JSON.stringify(b)}`).toBe(true);
    }
  });

  it('are one picture for no two of the nine, and one arrow for reason, result, aim and one case', () => {
    expect(new Set(NINE.map(picture)).size).toBe(9);
    expect(new Set(pictures.slice(5, 9).map(p => p[1])).size).toBe(1);
  });
});

/* ---------- the legend's icons ---------- */
describe('the icons', () => {
  const icons = [...new Set<IconId>(LEGEND.flatMap(c => c.keys.map(k => k.icon)))];

  it('are 46 by 30, hidden from screen readers, with no opacity, each its own but the full cloud, which is a cloud', () => {
    expect(icons).toHaveLength(24);
    for(const i of icons) expect(iconSvg(i), i).toMatch(/^<svg width="46" height="30" viewBox="0 0 46 30" aria-hidden="true">.+<\/svg>$/);
    expect(iconSvg('stated')).toBe(iconSvg('rain'));
    expect(new Set(icons.map(iconSvg)).size).toBe(23);
    expect(icons.map(iconSvg).join('')).not.toMatch(/opacity|NaN|undefined/);
  });

  it('stay inside their box', () => {
    for(const i of icons){
      const b = boxOf(elements(iconSvg(i)).filter(e => e.tag !== 'text').flatMap(e => e.mark === 'arrow' ? withHead(e) : [e]));
      expect(b.l >= 0 && b.t >= 0 && b.r <= 46 && b.b <= 30, `${i}: ${JSON.stringify(b)}`).toBe(true);
    }
  });

  it('are each its own under the first drawing, where no two keys may be one picture', () => {
    expect(FIRST_KEYS).toHaveLength(5);
    expect(new Set(FIRST_KEYS.map(k => iconSvg(k.icon))).size).toBe(5);
  });

  it('keep the arrowhead of the line of time clear, as a scene does', () => {
    const es = elements(iconSvg('time')), head = boxOf(es.filter(e => e.at['class'] === 'ax'));
    for(const e of es.filter(e => /^(ik|th)/.test(e.at['class'] ?? ''))) expect(head.l - boxOf([e]).r).toBeGreaterThanOrEqual(1);
  });

  it('are in the colour their cluster names: us in ours, the weather in ink', () => {
    const classes = (i: number): string[] => (LEGEND[i]?.keys ?? []).map(k => elements(iconSvg(k.icon)).filter(e => e.mark !== 'house').map(e => (e.at['class'] ?? '').split(' ')[0] ?? '').join());
    for(const c of classes(0)) expect(c).toMatch(/^(th-l,?)+$/);
    for(const c of [...classes(1), ...classes(2), ...classes(3)]) expect(c).not.toMatch(/th/);
  });
});

/* ---------- the colours ---------- */
describe.each([['light', TOKENS.light], ['dark', TOKENS.chosen]] as const)('%s: a mark held to 3:1', (_name, t) => {
  const colour = (name: string, from: Tokens = t): Rgb => hex(from[name]);
  const w = rgba(t['wash']), washed = over(w.colour, w.alpha, colour('surface'));
  it.each(['thing', 'ink', 'ink-2'])('--%s on the surface and on the wash of a hovered tile', name => {
    for(const on of [colour('surface'), washed]) expect(contrast(colour(name), on)).toBeGreaterThanOrEqual(3);
  });
});

it('every one of the thirty has its scene drawn at the glance', () => {
  for(const c of CONJUNCTIONS) expect(drawing(c.id).length, c.word).toBeGreaterThan(4);
});
