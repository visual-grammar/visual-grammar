/* The drawings of english/prepositions.html, as functions, and the geometry of every
   scene: what touches, what is close, what stands apart, where an arrow stops
   (.ai/design.md § Prepositions). A scene's numbers are outer edges, so contact is
   arithmetic; the first tests hold that the drawing code keeps them so. */
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEGEND, PREPOSITIONS } from '../../src/english/prepositions/data.ts';
import { AXIS, AXIS_FROM, AXIS_TO, BROKEN, HEIGHT, RADIUS, ROUND, WIDTH, iconSvg, sceneSvg, timeLineSvg } from '../../src/english/prepositions/draw.ts';
import { SCENE_IDS, TIME_LINE, scene } from '../../src/english/prepositions/scenes.ts';
import type { Box, Mark, MarkKind, SceneId } from '../../src/english/prepositions/scenes.ts';

/* ---------- reading a scene ---------- */
type Pt = readonly [number, number];
/** The marks of a kind. A path's three kinds share one type, so the kind is matched within each type. */
type Of<K extends MarkKind, M = Mark> = M extends { k: infer J } ? K extends J ? M : never : never;
const marks = <K extends MarkKind>(id: SceneId, k: K): Of<K>[] => scene(id).marks.filter((m): m is Mark & Of<K> => m.k === k);
/** The one mark of a kind in a scene; the test fails if there is not exactly one. */
function only<K extends MarkKind>(id: SceneId, k: K): Of<K> {
  const [m, ...more] = marks(id, k);
  if(!m || more.length) throw new Error(`${id} has not one ${k}`);
  return m;
}
const boxOf = (m: Box): Box => ({ x: m.x, y: m.y, w: m.w, h: m.h });
/** How far a ball's or a ring's edge is from a box: 0 touches, less overlaps. */
function gap(b: { x: number; y: number }, box: Box): number {
  const dx = Math.max(box.x - b.x, 0, b.x - box.x - box.w), dy = Math.max(box.y - b.y, 0, b.y - box.y - box.h);
  return Math.hypot(dx, dy) - RADIUS;
}

/** A path's points, sampled, and the direction it ends in. Knows the commands the scenes use. */
function trace(d: string): { points: Pt[]; end: Pt; dir: Pt } {
  const points: Pt[] = [];
  let at: Pt = [0, 0], dir: Pt = [1, 0];
  const to = (p: Pt, curve: (t: number) => Pt, from: Pt): void => {
    for(let i = 0; i <= 200; i++) points.push(curve(i / 200));
    const n = Math.hypot(p[0] - from[0], p[1] - from[1]);
    dir = [(p[0] - from[0]) / n, (p[1] - from[1]) / n];
    at = p;
  };
  for(const [, c, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)){
    const n = (rest ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number), a = at;
    const v = (i: number): number => n[i] ?? NaN;
    const line = (p: Pt): void => to(p, t => [a[0] + t * (p[0] - a[0]), a[1] + t * (p[1] - a[1])], a);
    switch(c){
      case 'M': at = [v(0), v(1)]; points.push(at); break;
      case 'L': line([v(0), v(1)]); break;
      case 'H': line([v(0), a[1]]); break;
      case 'V': line([a[0], v(0)]); break;
      case 'Q': to([v(2), v(3)], t => [0, 1].map(i => (1 - t) ** 2 * (a[i] ?? 0) + 2 * t * (1 - t) * v(i) + t * t * v(i + 2)) as unknown as Pt, [v(0), v(1)]); break;
      case 'C': to([v(4), v(5)], t => [0, 1].map(i => (1 - t) ** 3 * (a[i] ?? 0) + 3 * t * (1 - t) ** 2 * v(i) + 3 * t * t * (1 - t) * v(i + 2) + t ** 3 * v(i + 4)) as unknown as Pt, [v(2), v(3)]); break;
      case 'A': {
        /* the one arc: clockwise the long way round (60, 40) */
        const r = v(0), from = Math.atan2(a[1] - 40, a[0] - 60), end = Math.atan2(v(6) - 40, v(5) - 60), sweep = (end - from + 2 * Math.PI) % (2 * Math.PI);
        const p: Pt = [v(5), v(6)];
        to(p, t => [60 + r * Math.cos(from + t * sweep), 40 + r * Math.sin(from + t * sweep)], a);
        dir = [-Math.sin(end), Math.cos(end)];
        break;
      }
      default: throw new Error(`the scenes use no ${c ?? ''}: ${d}`);
    }
  }
  return { points, end: at, dir };
}
/** Where an arrowhead's tip is: 3 past the path's end. */
const tip = (d: string): Pt => { const { end, dir } = trace(d); return [end[0] + 3 * dir[0], end[1] + 3 * dir[1]]; };

/** The attributes of each element of a drawing, in the order it is painted. */
const elements = (svg: string): { tag: string; at: Record<string, string>; text: string }[] =>
  [...svg.matchAll(/<(rect|path|circle|ellipse|text)\s([^>]*?)\/?>([^<]*)/g)].map(m => ({
    tag: m[1] ?? '', text: m[3] ?? '',
    at: Object.fromEntries([...(m[2] ?? '').matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1] ?? '', a[2] ?? ''])),
  }));
/** The outer box of a drawn rectangle or circle, its line counted. */
function outer(at: Record<string, string>): Box {
  const s = Number(at['stroke-width'] ?? 0) / 2;
  if('r' in at){ const r = Number(at['r']) + s; return { x: Number(at['cx']) - r, y: Number(at['cy']) - r, w: 2 * r, h: 2 * r }; }
  return { x: Number(at['x']) - s, y: Number(at['y']) - s, w: Number(at['width']) + 2 * s, h: Number(at['height']) + 2 * s };
}
const draw = (use: 'place' | 'time', ...m: Mark[]): ReturnType<typeof elements> => elements(sceneSvg({ use, marks: m }));

/* ---------- the drawing code ---------- */
describe('a scene as SVG', () => {
  it('is a box of 120 by 80 with no size of its own, hidden from a screen reader', () => {
    for(const id of SCENE_IDS){
      const svg = sceneSvg(scene(id));
      expect(svg, id).toMatch(/^<svg viewBox="0 0 120 80" aria-hidden="true">.+<\/svg>$/);
      expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('has no halo and no opacity, and no colour but by its classes', () => {
    for(const id of SCENE_IDS) expect(sceneSvg(scene(id)), id).not.toMatch(/opacity|paint-order|style=|fill=|stroke="/);
  });

  it('draws a ball as a full disc and a ring as large, its line inside', () => {
    const [ball] = draw('place', { k: 'ball', x: 60, y: 40 }), [ring] = draw('place', { k: 'ring', x: 60, y: 40 });
    expect(ball?.at).toEqual({ class: 'th', cx: '60', cy: '40', r: '7' });
    expect(ring?.at['class']).toBe('th-l');
    expect(outer(ring?.at ?? {})).toEqual({ x: 53, y: 33, w: 14, h: 14 });
  });

  it('draws the line of every box inside its numbers, at any place and size', () => {
    const n = fc.integer({ min: 0, max: 60 }), size = fc.integer({ min: 26, max: 60 });
    fc.assert(fc.property(n, n, size, size, (x, y, w, h) => {
      const b = { x, y, w, h };
      expect(outer(draw('place', { k: 'block', ...b })[0]?.at ?? {})).toEqual(b);
      expect(outer(draw('place', { k: 'walls', ...b })[0]?.at ?? {})).toEqual(b);
      expect(outer(draw('place', { k: 'surface', ...b })[0]?.at ?? {})).toEqual(b);
      expect(outer(draw('place', { k: 'thing-block', ...b, front: 'l' })[0]?.at ?? {})).toEqual(b);
    }));
  });

  it('draws the open box as three sides, their line inside the numbers, and leaves the top or the right open', () => {
    const b = { x: 42, y: 36, w: 36, h: 30 };
    expect(draw('place', { k: 'open', ...b })[0]?.at).toMatchObject({ d: 'M43.25 36V64.75H76.75V36', 'stroke-width': '2.5' });
    expect(draw('place', { k: 'open', ...b, right: true })[0]?.at['d']).toBe('M78 37.25H43.25V64.75H78');
  });

  it('opens a door in the walls: the left side stops 10 below its top', () => {
    expect(draw('place', { k: 'walls', x: 42, y: 36, w: 36, h: 30, door: true })[0]?.at['d']).toBe('M43.25 46V37.25H76.75V64.75H42');
  });

  it('sets a step 4 by 14 outside the side it is the front of, and a door 12 by 20 on the face', () => {
    const b = { x: 40, y: 20, w: 30, h: 34 };
    expect(outer(draw('place', { k: 'block', ...b, front: 'l' })[1]?.at ?? {})).toEqual({ x: 36, y: 30, w: 4, h: 14 });
    expect(outer(draw('place', { k: 'block', ...b, front: 'r' })[1]?.at ?? {})).toEqual({ x: 70, y: 30, w: 4, h: 14 });
    const face = draw('place', { k: 'block', ...b, face: true });
    expect(outer(face[1]?.at ?? {})).toEqual({ x: 52, y: 34, w: 12, h: 20 });
    expect(face[2]?.at).toMatchObject({ cx: '61', cy: '44', r: '1' });
  });

  it('stands a thing on the ground whose line starts at 66, and draws a line of time only for time', () => {
    expect(draw('place', { k: 'ground' })).toHaveLength(1);
    expect(outer(draw('place', { k: 'ground' })[0]?.at ?? {})).toEqual({ x: 4, y: 66, w: 112, h: 1.5 });
    for(const id of SCENE_IDS) expect(sceneSvg(scene(id)).includes('class="ax-l"'), id).toBe(scene(id).use === 'time');
    expect(draw('time')[0]?.at['d']).toBe(`M${AXIS_FROM} ${AXIS}H${AXIS_TO - 7}`);
  });

  it('paints in the design\'s order: tone, frame, what is behind, landmarks, ways, rings, the thing, measures, words', () => {
    const order = (e: { tag: string; at: Record<string, string> }): number => {
      const c = e.at['class'] ?? '';
      return e.tag === 'text' ? 9 : e.at['marker-end'] !== undefined ? 5 : c === 'tn' ? 1 : c.startsWith('fr') || c.startsWith('ax') ? 2 : c.startsWith('ik') ? 4 : 7;
    };
    /* the marks whose class alone does not say their layer: a hairline over the line of time, a measure, a ring, an area */
    const plain = SCENE_IDS.filter(id => !scene(id).marks.some(m => ['span', 'length', 'near', 'cover', 'thing-block'].includes(m.k) || 'behind' in m || ('front' in m) || 'face' in m));
    expect(plain.length).toBeGreaterThan(50);
    for(const id of plain){
      const layers = elements(sceneSvg(scene(id))).map(order);
      expect(layers, id).toEqual([...layers].sort((a, b) => a - b));
    }
  });

  it('hides the ball and the ring behind the box, tone and all', () => {
    for(const id of ['behind.p', 'behind.m'] as const){
      const all = elements(sceneSvg(scene(id)));
      const box = all.findIndex(e => e.at['class'] === 'ik-l tn'), hidden = all.findIndex(e => e.tag === 'circle' && (e.at['class'] ?? '').startsWith('th'));
      expect(hidden, id).toBeGreaterThan(-1);
      expect(hidden, id).toBeLessThan(box);
    }
  });

  it('gives each way its arrowhead: the thing\'s, the landmark\'s own, and the dashed one nobody goes', () => {
    const [go] = draw('place', { k: 'go', d: 'M0 0H9' }), [own] = draw('place', { k: 'lm-go', d: 'M0 0H9' }), [way] = draw('place', { k: 'way', d: 'M0 0H9' });
    expect([go?.at['class'], go?.at['marker-end'], go?.at['stroke-dasharray']]).toEqual(['th-l', 'url(#arr-go)', undefined]);
    expect([own?.at['class'], own?.at['marker-end'], own?.at['stroke-dasharray']]).toEqual(['ik-l', 'url(#arr-lm-go)', undefined]);
    expect([way?.at['class'], way?.at['marker-end'], way?.at['stroke-dasharray']]).toEqual(['fr-l', 'url(#arr-way)', '4 3']);
  });

  it('writes a name at 73 under its mark, now over its line, and an amount over its measure but on a line of time under it', () => {
    const text = (use: 'place' | 'time', m: Mark): unknown[] => draw(use, m).filter(e => e.tag === 'text').map(e => [e.text, e.at['x'], e.at['y'], e.at['class']]);
    expect(text('time', { k: 'tick', x: 60, y: 44, h: 26, name: 'six' })).toEqual([['six', '60', '73', 'lb']]);
    expect(text('time', { k: 'stretch', a: 34, b: 86, name: 'May' })).toEqual([['May', '60', '73', 'lb']]);
    expect(text('time', { k: 'now', x: 16, name: 'now' })).toEqual([['now', '16', '13', 'lb lb-2']]);
    expect(text('time', { k: 'length', a: 30, b: 90, y: 60, amount: 'two hours' })).toEqual([['two hours', '60', '73', 'lb']]);
    expect(text('place', { k: 'length', a: 16, b: 100, y: 36, amount: 'five metres' })).toEqual([['five metres', '58', '30', 'lb']]);
    expect(text('place', { k: 'length', a: 16, b: 100, y: 36 })).toEqual([]);
    expect(text('time', { k: 'tick', x: 20, y: 44, h: 26 })).toEqual([]);
  });
});

describe('an end that is not stated', () => {
  const place = fc.integer({ min: 25, max: 55 }), long = fc.integer({ min: 5, max: 40 });
  it('breaks into two pieces, 6 and 4 long, after gaps of 3 and 4, on that side only, at the mark\'s height, wherever the bar or the span is', () => {
    fc.assert(fc.property(place, long, fc.boolean(), fc.boolean(), fc.constantFrom('bar' as const, 'span' as const), (a, l, fl, fr, k) => {
      const b = a + l;
      const all = draw('time', { k, a, b, ...(fl ? { fl: true } : {}), ...(fr ? { fr: true } : {}) }).slice(2);
      const pieces = all.slice(1).map(e => outer(e.at));
      const y = k === 'bar' ? AXIS : 25, h = k === 'bar' ? 10 : 1.5;
      expect(pieces.map(p => [p.x, p.w])).toEqual([...(fl ? [[a - 9, 6], [a - 17, 4]] : []), ...(fr ? [[b + 3, 6], [b + 13, 4]] : [])]);
      for(const p of pieces) expect([p.y, p.h]).toEqual([y - h / 2, h]);
    }));
    expect(BROKEN).toEqual([[3, 6], [4, 4]]);
  });

  it('has no closing tick on a span, and a stated end has one, down to where a tick begins', () => {
    const span = (fl: boolean, fr: boolean): string | undefined =>
      draw('time', { k: 'span', a: 40, b: 80, ...(fl ? { fl: true } : {}), ...(fr ? { fr: true } : {}) })[2]?.at['d'];
    expect([span(false, false), span(true, false), span(false, true), span(true, true)]).toEqual(['M40 31V25H80V31', 'M40 25H80V31', 'M40 31V25H80', 'M40 25H80']);
  });

  it('is drawn where the word leaves an end open, and nowhere else', () => {
    const open = (id: SceneId): string => scene(id).marks.flatMap(m => m.k === 'bar' || m.k === 'span' ? [`${m.fl ? '<' : ''}${m.fr ? '>' : ''}`] : []).join();
    const ends = Object.fromEntries(SCENE_IDS.flatMap(id => open(id) === '' ? [] : [[id, open(id)] as const]));
    expect(ends).toEqual({ 'by.t': '<', 'from.t': '>', 'towards.t': '<', 'into.t': '<>', 'around.t': '<>', 'past.t': '>', 'since.t': '>',
      'until.t': '<', 'before.t': '<', 'after.t': '>', 'x.by-friday': '<', 'x.before-friday': '<' });
  });
});

/* ---------- the geometry of the scenes ---------- */
describe('contact is a statement: exactly 0', () => {
  it('on, onto, and put on: the ball and the ring on top of the box; on Monday, on the day', () => {
    expect(gap(only('on.p', 'ball'), only('on.p', 'block'))).toBe(0);
    expect(gap(only('onto.m', 'ring'), only('onto.m', 'block'))).toBe(0);
    expect(gap(only('on.m', 'ring'), only('on.m', 'block'))).toBe(0);
    const day = only('on.t', 'day');
    expect(gap(only('on.t', 'ball'), { x: day.a, y: 42.5, w: day.b - day.a, h: 3 })).toBe(0);
    const slab = elements(sceneSvg(scene('on.t'))).find(e => e.tag === 'rect');
    expect(outer(slab?.at ?? {})).toEqual({ x: day.a, y: 42.5, w: day.b - day.a, h: 3 });
  });

  it('on the wall and on the ceiling, not only on top', () => {
    const [ceiling, side] = marks('on.p2', 'surface'), [under, beside] = marks('on.p2', 'ball');
    if(!ceiling || !side || !under || !beside) throw new Error('on.p2 has two surfaces and two balls');
    expect([gap(under, ceiling), gap(beside, side)]).toEqual([0, 0]);
    expect(under.y).toBeGreaterThan(ceiling.y);
    expect(gap(only('x.on-wall', 'ball'), only('x.on-wall', 'surface'))).toBe(0);
  });

  it('against: at the side, and standing on the ground', () => {
    expect(gap(only('against.p', 'ball'), only('against.p', 'block'))).toBe(0);
    expect(gap(only('against.m', 'ring'), only('against.m', 'block'))).toBe(0);
    expect(gap(only('x.against-wall', 'ball'), only('x.against-wall', 'surface'))).toBe(0);
    for(const y of [only('against.p', 'ball').y, only('against.m', 'ring').y, only('x.against-wall', 'ball').y]) expect(y + RADIUS).toBe(66);
    expect(only('x.on-wall', 'ball').y + RADIUS, 'on the wall: held by it, off the ground').toBeLessThan(60);
  });

  it('to: the ring at the wall', () => {
    expect(gap(only('to.m', 'ring'), only('to.m', 'surface'))).toBe(0);
    expect(gap(only('from.m', 'ring'), only('from.m', 'surface'))).toBe(0);
  });

  it('up and down: the ball on the slope, and its way along it', () => {
    /* the slope runs from (12, 65) to (108, 22), with a line 2 thick centred on it; the scenes round to a tenth */
    const off = (p: Pt): number => ((p[0] - 12) * -43 + (p[1] - 65) * -96) / Math.hypot(96, 43) - 1 - RADIUS;
    for(const id of ['up.p', 'up.m', 'down.p', 'down.m'] as const){
      const b = only(id, 'ball');
      expect(Math.abs(off([b.x, b.y])), id).toBeLessThan(0.05);
    }
    for(const id of ['up.m', 'down.m'] as const) for(const p of trace(only(id, 'go').d).points) expect(Math.abs(off(p)), id).toBeLessThan(0.05);
    expect(only('up.m', 'go').d).toMatch(/^M27\.9 /);
    expect(tip(only('up.m', 'go').d)[1], 'up rises').toBeLessThan(only('up.m', 'ball').y);
    expect(tip(only('down.m', 'go').d)[1], 'down falls').toBeGreaterThan(only('down.m', 'ball').y);
  });

  it('over as a cover: the cloth on the top and both sides of the box', () => {
    const b = only('over.p2', 'block');
    const [, l, foot, top, r] = (/^M(\d+) (\d+)V(\d+)H(\d+)V\d+$/.exec(only('over.p2', 'cover').d) ?? []).map(Number);
    const drawn = elements(sceneSvg(scene('over.p2'))).find(e => e.at['stroke-linecap'] === 'round');
    const half = Number(drawn?.at['stroke-width']) / 2;
    expect([(l ?? 0) + half, (top ?? 0) + half, (r ?? 0) - half]).toEqual([b.x, b.y, b.x + b.w]);
    expect(foot).toBeLessThan(b.y + b.h);
  });

  it('along: every ball, and the one that rolls, on the shelf', () => {
    for(const id of ['along.p', 'along.m'] as const) for(const b of marks(id, 'ball')) expect(gap(b, only(id, 'surface')), id).toBe(0);
  });

  it('inside and in: the ball on the floor of the box, in the same place, the walls the difference', () => {
    expect(only('in.p', 'ball')).toEqual(only('inside.p', 'ball'));
    expect(boxOf(only('in.p', 'open'))).toEqual(boxOf(only('inside.p', 'walls')));
    expect(only('in.p', 'ball').y + RADIUS).toBe(66 - 2.5);
    expect(boxOf(only('outside.p', 'walls'))).toEqual(boxOf(only('inside.p', 'walls')));
  });
});

describe('close is 3: whether they touch is not said', () => {
  it('by, beside and next to', () => {
    expect(gap(only('by.p', 'ball'), only('by.p', 'block'))).toBe(3);
    expect(gap(only('beside.p', 'ball'), only('beside.p', 'block'))).toBe(3);
    expect(gap(only('beside.m', 'ball'), only('beside.m', 'block'))).toBe(3);
    for(const [id, k] of [['next-to.p', 'ball'], ['next-to.m', 'ring']] as const){
      const gaps = marks(id, 'block').map(b => gap(only(id, k), b));
      expect(gaps[0], id).toBe(3);
      for(const g of gaps.slice(1)) expect(g, `${id}: beside the first box alone`).toBeGreaterThan(20);
    }
  });
});

describe('apart is 6 or more', () => {
  it('near: at no side, inside the area, and the ring where the way ends', () => {
    const inArea = (p: { x: number; y: number }, c: { x: number; y: number }): boolean => Math.hypot(p.x - c.x, p.y - c.y) + RADIUS < ROUND;
    const b = only('near.p', 'ball'), s = only('near.p', 'block');
    expect(gap(b, s)).toBeGreaterThanOrEqual(6);
    expect(b.x > s.x + s.w && b.y < s.y, 'past a corner: neither beside nor above').toBe(true);
    expect(inArea(b, only('near.p', 'near'))).toBe(true);
    expect(gap(only('near.m', 'ring'), only('near.m', 'block'))).toBe(6);
    expect(inArea(only('near.m', 'ring'), only('near.m', 'near'))).toBe(true);
    expect(inArea(only('near.m', 'ball'), only('near.m', 'near')), 'it comes from outside').toBe(false);
  });

  it('outside, between, in front of, above, under, below, off, and the way past', () => {
    expect(gap(only('outside.p', 'ball'), only('outside.p', 'walls'))).toBeGreaterThanOrEqual(6);
    expect(gap(only('outside.m', 'ring'), only('outside.m', 'walls'))).toBeGreaterThanOrEqual(6);
    const gaps = marks('between.p', 'block').map(b => gap(only('between.p', 'ball'), b));
    expect(gaps).toEqual([7, 19]);
    expect(gap(only('in-front-of.p', 'ball'), only('in-front-of.p', 'block'))).toBe(7);
    expect(gap(only('x.out-front', 'ball'), { x: 24, y: 22, w: 52, h: 36 }), 'from its step').toBe(9);
    expect(gap(only('over.p', 'ball'), only('over.p', 'block'))).toBeGreaterThanOrEqual(6);
    expect(only('above.p', 'level').y - only('above.p', 'ball').y - RADIUS).toBeGreaterThanOrEqual(6);
    expect(gap(only('under.p', 'ball'), only('under.p', 'block'))).toBeGreaterThanOrEqual(6);
    expect(only('below.p', 'ball').y - RADIUS - only('below.p', 'level').y).toBeGreaterThanOrEqual(6);
    expect(gap(only('off.p', 'ball'), only('off.p', 'band'))).toBeGreaterThanOrEqual(6);
    for(const p of trace(only('past.m', 'go').d).points) expect(gap({ x: p[0], y: p[1] }, only('past.m', 'block'))).toBeGreaterThanOrEqual(6);
  });

  it('in front of, on its own side: 6 clear of the street and of the box\'s step; opposite: the street between', () => {
    const b = only('x.front-own-side', 'ball'), street = only('x.front-own-side', 'band'), box = only('x.front-own-side', 'block');
    expect([gap(b, street), box.x - 4 - b.x - RADIUS]).toEqual([6, 6]);
    const thing = only('opposite.p', 'thing-block'), across = only('opposite.p', 'block'), between = only('opposite.p', 'band');
    expect(thing.x + thing.w + 4).toBeLessThan(between.x);
    expect(across.x - 4).toBeGreaterThan(between.x + between.w);
    expect([thing.front, across.front], 'both fronts to it').toEqual(['r', 'l']);
  });

  it('among: on all sides, clear of each box, and still so on its way', () => {
    for(const id of ['among.p', 'among.m'] as const){
      const boxes = marks(id, 'block'), b = only(id, 'ball');
      expect(boxes).toHaveLength(9);
      for(const box of boxes) expect(gap(b, box), id).toBeGreaterThanOrEqual(6);
      const angles = boxes.map(x => Math.atan2(x.y + 6.5 - b.y, x.x + 6.5 - b.x)).sort((p, q) => p - q);
      const widest = Math.max(...angles.map((a, i) => (angles[i + 1] ?? (angles[0] ?? 0) + 2 * Math.PI) - a));
      expect(widest, `${id}: no open side`).toBeLessThan(Math.PI * 0.75);
    }
    for(const p of trace(only('among.m', 'go').d).points) for(const box of marks('among.m', 'block')) expect(gap({ x: p[0], y: p[1] }, box)).toBeGreaterThan(0);
  });

  it('in time: a ball stands clear of a tick it is not at', () => {
    for(const id of SCENE_IDS.filter(s => scene(s).use === 'time')){
      for(const b of marks(id, 'ball')) for(const t of marks(id, 'tick')){
        if(b.x !== t.x) expect(Math.abs(b.x - t.x) - 1.25 - RADIUS, id).toBeGreaterThan(2);
      }
    }
    expect(only('at.t', 'ball').x).toBe(only('at.t', 'tick').x);
    expect([only('at.p', 'ball').x, only('at.p', 'ball').y]).toEqual([only('at.p', 'tick').x, only('at.p', 'tick').y]);
  });
});

describe('an arrow and what it says', () => {
  const rings = SCENE_IDS.filter(id => marks(id, 'ring').length);

  it('stops 3 or 4 short of the ring it leads to', () => {
    expect(rings).toEqual(['at.m', 'on.m', 'in.m', 'inside.m', 'outside.m', 'above.m', 'below.m', 'near.m', 'next-to.m', 'against.m', 'in-front-of.m', 'behind.m', 'from.m', 'to.m', 'into.m', 'onto.m']);
    for(const id of rings){
      const r = only(id, 'ring'), t = tip(only(id, 'go').d), short = Math.hypot(t[0] - r.x, t[1] - r.y) - RADIUS;
      expect(short, id).toBeGreaterThanOrEqual(2.9);
      expect(short, id).toBeLessThanOrEqual(4.1);
    }
  });

  it('gets there with to, into and onto; towards points at the wall, has no ring and stops well short', () => {
    expect(marks('towards.m', 'ring')).toEqual([]);
    const t = tip(only('towards.m', 'go').d), w = only('towards.m', 'surface');
    expect(w.x - t[0]).toBe(35);
    expect(boxOf(w)).toEqual(boxOf(only('to.m', 'surface')));
  });

  it('starts at the ball', () => {
    for(const id of SCENE_IDS) for(const g of marks(id, 'go')){
      const [x, y] = trace(g.d).points[0] ?? [NaN, NaN];
      expect(marks(id, 'ball').some(b => b.x === x && b.y === y), id).toBe(true);
    }
  });

  it('goes over the box from one side to the other, the whole ball clear of it', () => {
    const box = only('over.m', 'block'), { points, end } = trace(only('over.m', 'go').d);
    expect(only('over.m', 'ball').x).toBeLessThan(box.x);
    expect(end[0]).toBeGreaterThan(box.x + box.w);
    for(const p of points) expect(gap({ x: p[0], y: p[1] }, box)).toBeGreaterThan(0);
  });

  it('goes across from before one edge to beyond the other, through from one opening out at the other, and along with both ends open', () => {
    const table = only('across.m', 'band'), across = only('across.m', 'go').d;
    expect(only('across.m', 'ball').y - RADIUS).toBeGreaterThan(table.y + table.h);
    expect(tip(across)[1]).toBeLessThan(table.y);
    const tube = only('through.m', 'tube');
    expect(only('through.m', 'ball').x + RADIUS).toBeLessThan(tube.a);
    expect(tip(only('through.m', 'go').d)[0]).toBeGreaterThan(tube.b);
    const shelf = only('along.m', 'surface');
    expect([shelf.x, shelf.x + shelf.w]).toEqual([0, WIDTH]);
    expect(tip(only('along.m', 'go').d)[0]).toBeLessThan(WIDTH);
  });

  it('starts into outside the box and ends inside, and out of the other way round', () => {
    const o = only('into.m', 'open'), r = only('into.m', 'ring'), b = only('into.m', 'ball');
    expect(b.x + RADIUS).toBeLessThan(o.x);
    expect(r.x - RADIUS > o.x && r.x + RADIUS < o.x + o.w && r.y - RADIUS > o.y).toBe(true);
    const from = only('out-of.m', 'open'), start = only('out-of.m', 'ball');
    expect(start.x - RADIUS > from.x && start.x + RADIUS < from.x + from.w && start.y - RADIUS > from.y && start.y + RADIUS < from.y + from.h).toBe(true);
    expect(tip(only('out-of.m', 'go').d)[0]).toBeGreaterThan(from.x + from.w);
  });
});

describe('behind', () => {
  it('hides 6 of the ball\'s 14, and of the ring\'s, and stands within the box\'s height, so as not to read as above', () => {
    for(const [id, k] of [['behind.p', 'ball'], ['behind.m', 'ring']] as const){
      const m = only(id, k), box = only(id, 'block');
      expect(box.x + box.w - (m.x - RADIUS), id).toBe(6);
      expect(m.y - RADIUS > box.y && m.y + RADIUS < box.y + box.h, id).toBe(true);
    }
  });
});

describe('time, drawn', () => {
  it('closes a span at a landmark that counts, and short of one that does not', () => {
    expect(only('by.t', 'span').b).toBe(only('by.t', 'tick').x);
    expect(only('before.t', 'tick').x - only('before.t', 'span').b).toBe(8);
    expect(only('after.t', 'span').a - only('after.t', 'tick').x).toBe(8);
    expect(only('x.by-friday', 'span').b, 'where Friday ends').toBe(only('x.by-friday', 'stretch').b);
    expect(only('x.before-friday', 'span').b, 'where Friday begins').toBe(only('x.before-friday', 'stretch').a);
  });

  it('lays a span over a ball, and only over a ball it holds', () => {
    for(const id of SCENE_IDS) for(const s of marks(id, 'span')) for(const b of marks(id, 'ball')) expect(s.a < b.x && b.x < s.b, id).toBe(true);
  });

  it('ends a bar at the near side of its tick, and starts it at the far side', () => {
    expect(only('until.t', 'bar').b).toBe(only('until.t', 'tick').x - 1.25);
    expect(only('from.t', 'bar').a).toBe(only('from.t', 'tick').x + 1.25);
    expect(only('since.t', 'bar').a).toBe(only('since.t', 'tick').x + 1.25);
    expect(only('since.t', 'bar').b, 'since reaches now').toBe(only('since.t', 'now').x);
    const [two, four] = marks('to.t', 'tick');
    expect([only('to.t', 'bar').a, only('to.t', 'bar').b]).toEqual([(two?.x ?? 0) + 1.25, (four?.x ?? 0) - 1.25]);
  });

  it('counts in and within ten minutes from the same now, over the same length: in at its end, within anywhere in it', () => {
    expect([only('in.t2', 'now').x, only('in.t2', 'length').a, only('in.t2', 'length').b]).toEqual([only('x.within-ten', 'now').x, only('x.within-ten', 'length').a, only('x.within-ten', 'length').b]);
    expect(only('in.t2', 'ball').x).toBe(only('in.t2', 'length').b);
    expect([only('x.within-ten', 'span').a, only('x.within-ten', 'span').b]).toEqual([only('x.within-ten', 'length').a, only('x.within-ten', 'length').b]);
  });

  it('puts an event in a named stretch at one moment and not all of it, outside on both sides of it, and through from wall to wall', () => {
    for(const id of ['in.t', 'during.t'] as const){
      const s = only(id, 'stretch'), b = only(id, 'ball');
      expect(b.x - RADIUS > s.a && b.x + RADIUS < s.b, id).toBe(true);
    }
    const hours = only('outside.t', 'stretch'), [early, late] = marks('outside.t', 'ball');
    expect([hours.a - (early?.x ?? 0) - RADIUS, (late?.x ?? 0) - RADIUS - hours.b]).toEqual([13, 13]);
    const night = only('through.t', 'stretch'), bar = only('through.t', 'bar');
    expect([bar.a - night.a, night.b - bar.b]).toEqual([2.5, 2.5]);
    expect([only('over.t', 'bar').a - only('over.t', 'stretch').a, only('over.t', 'stretch').b - only('over.t', 'bar').b]).toEqual([9, 9]);
  });

  it('puts no named point and no now where the word needs none: for two hours is a length alone', () => {
    expect(scene('for.t').marks.map(m => m.k)).toEqual(['bar', 'length']);
  });
});

describe('every mark', () => {
  /* The letters of a wide bold face, in em, about those of DejaVu Sans Bold. An estimate, on the wide side:
     tests/e2e/prepositions.spec.ts measures the words in the fonts each engine really uses. */
  const EM: Record<string, number> = { ' ': 0.35, a: 0.68, c: 0.6, d: 0.72, e: 0.68, f: 0.44, g: 0.72, h: 0.72, i: 0.35, k: 0.67, l: 0.35, m: 1.05, n: 0.72, o: 0.69,
    r: 0.5, s: 0.6, t: 0.48, u: 0.72, v: 0.66, w: 0.93, x: 0.65, y: 0.66, F: 0.69, M: 1 };
  /** Half the width of a label at 11 units. A letter with no width here fails the test. */
  const half = (s: string): number => Array.from(s, c => EM[c] ?? NaN).reduce((sum, w) => sum + w, 0) * 11 / 2;
  /** The outer box of what a mark draws, by its own numbers. */
  function extent(m: Mark, time: boolean): Pt[] {
    const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y + h]];
    const name = (x: number, y: number, s: string | undefined): Pt[] => s === undefined ? [] : [[x - half(s), y - 9], [x + half(s), y + 3]];
    switch(m.k){
      case 'ground': return box(4, 66, 112, 1.5);
      case 'floor': return box(0, 42, WIDTH, HEIGHT - 42);
      case 'block': case 'walls': case 'thing-block': return box(m.front === 'l' ? m.x - 4 : m.x, m.y, m.front ? m.w + 4 : m.w, m.h);
      case 'band': case 'surface': case 'open': return box(m.x, m.y, m.w, m.h);
      case 'tube': return box(m.a - 5, 32, m.b - m.a + 10, 24);
      case 'ramp': return box(11, 21, 98, 45);
      case 'line': case 'level': return box(m.a, m.y - 0.75, m.b - m.a, 1.5);
      case 'tick': return [...box(m.x - 1.25, m.y - m.h / 2, 2.5, m.h), ...name(m.x, 73, m.name)];
      case 'length': return [...box(m.a - 0.75, m.y - 3, m.b - m.a + 1.5, 6), ...name((m.a + m.b) / 2, time ? 73 : m.y - 6, m.amount)];
      case 'near': case 'limit': return box(m.x - ROUND - 0.75, m.y - ROUND - 0.75, 2 * ROUND + 1.5, 2 * ROUND + 1.5);
      case 'ball': case 'ring': return box(m.x - RADIUS, m.y - RADIUS, 2 * RADIUS, 2 * RADIUS);
      case 'go': case 'lm-go': case 'way': { const { points } = trace(m.d), t = tip(m.d); return [...points.flatMap(p => box(p[0] - 1.25, p[1] - 1.25, 2.5, 2.5)), t]; }
      case 'cover': return trace(m.d).points.flatMap(p => box(p[0] - 2, p[1] - 2, 4, 4));
      case 'now': return [...box(m.x - 0.75, 18, 1.5, 42), ...name(m.x, 13, m.name)];
      case 'stretch': return [...box(m.a, 32, m.b - m.a, 24), ...name((m.a + m.b) / 2, 73, m.name)];
      case 'day': return [...box(m.a, 42.5, m.b - m.a, 3), ...name((m.a + m.b) / 2, 73, m.name)];
      case 'bar': return box(m.a - (m.fl ? 17 : 0), 39, m.b - m.a + (m.fl ? 17 : 0) + (m.fr ? 17 : 0), 10);
      case 'span': return box(m.a - (m.fl ? 17 : 0.75), 24.25, m.b - m.a + (m.fl ? 17 : 0.75) + (m.fr ? 17 : 0.75), 6.75);
    }
  }

  it.each(SCENE_IDS)('%s stays inside its box, words too', id => {
    for(const m of scene(id).marks) for(const [x, y] of extent(m, scene(id).use === 'time')){
      expect(x, `${m.k} at the left`).toBeGreaterThanOrEqual(0);
      expect(x, `${m.k} at the right`).toBeLessThanOrEqual(WIDTH);
      expect(y, `${m.k} at the top`).toBeGreaterThanOrEqual(0);
      expect(y, `${m.k} at the foot`).toBeLessThanOrEqual(HEIGHT);
    }
  });

  it('of a line of time ends before its arrowhead\'s point', () => {
    for(const id of SCENE_IDS.filter(s => scene(s).use === 'time')) for(const m of scene(id).marks) if('b' in m) expect(m.b + ('fr' in m ? 17 : 0), id).toBeLessThanOrEqual(AXIS_TO);
  });

  it('is used: each kind stands in some scene', () => {
    const kinds: Record<MarkKind, true> = { ground: true, floor: true, band: true, surface: true, block: true, open: true, walls: true, tube: true, ramp: true,
      line: true, level: true, tick: true, length: true, near: true, limit: true, ball: true, ring: true, go: true, 'lm-go': true, way: true, cover: true,
      'thing-block': true, now: true, stretch: true, day: true, bar: true, span: true };
    expect([...new Set(SCENE_IDS.flatMap(id => scene(id).marks.map(m => m.k)))].sort()).toEqual(Object.keys(kinds).sort());
  });
});

describe('the ramp, the road and the box', () => {
  it('are the same from scene to scene, so that only the way changes', () => {
    for(const id of ['up.p', 'up.m', 'down.p', 'down.m'] as const) expect(marks(id, 'ramp')).toHaveLength(1);
    expect(boxOf(only('x.along-road', 'band'))).toEqual(boxOf(only('across.m', 'band')));
    const glance = PREPOSITIONS.map(p => p.glance);
    for(const id of ['on.p', 'above.p', 'over.m', 'by.p', 'against.p', 'onto.m', 'off.m'] as const){
      expect(glance.includes(id) || id === 'on.p').toBe(true);
      expect(boxOf(only(id, 'block')), id).toEqual({ x: 42, y: 36, w: 36, h: 30 });
    }
  });
});

describe('the line of time under the first drawing', () => {
  it('has three balls on the line, two bars under it, one tick and now, with its five words, six and now', () => {
    const all = elements(timeLineSvg(TIME_LINE));
    expect(all.filter(e => e.at['class'] === 'th' && e.tag === 'circle').map(e => [e.at['cx'], e.at['cy']])).toEqual([['78', '46'], ['130', '46'], ['174', '46']]);
    const bars = all.filter(e => e.tag === 'rect' && e.at['class'] === 'th').map(e => outer(e.at));
    expect(bars.map(b => [b.x, b.w])).toEqual([[52, 76.75], [43, 6], [35, 4], [131.25, 84.75], [219, 6], [229, 4]]);
    for(const b of bars) expect([b.y, b.h]).toEqual([62, 10]);
    expect(all.filter(e => e.tag === 'text').map(e => e.text)).toEqual(['before', 'at', 'after', 'until', 'since', 'six', 'now']);
    expect(all.find(e => e.at['class'] === 'ik')?.at).toMatchObject({ x: '128.75', y: '33', width: '2.5', height: '44' });
  });
});

describe('the legend\'s icons', () => {
  const icons = LEGEND.flatMap(c => c.keys.map(k => k.icon));

  it('are 46 by 18, hidden from screen readers, each its own, with no opacity', () => {
    for(const i of icons) expect(iconSvg(i), i).toMatch(/^<svg width="46" height="18" viewBox="0 0 46 18" aria-hidden="true">.+<\/svg>$/);
    expect(new Set(icons.map(iconSvg)).size).toBe(17);
    expect(icons.map(iconSvg).join('')).not.toMatch(/opacity/);
  });

  it('are in the colour their cluster names: the thing\'s, the landmark\'s ink, the frame\'s grey', () => {
    const classes = (i: number): string[] => (LEGEND[i]?.keys ?? []).map(k => elements(iconSvg(k.icon)).map(e => (e.at['class'] ?? '').split(' ')[0] ?? '').join());
    for(const c of classes(0)) expect(c).toMatch(/^(th(-l)?,?)+$/);
    for(const c of classes(1)) expect(c).toMatch(/(^|,)ik(-l)?/);
    for(const c of classes(1)) expect(c).not.toMatch(/th/);
    for(const c of classes(2)) expect(c).toMatch(/^fr(-l)?/);
  });

  it('stay inside their box', () => {
    for(const i of icons) for(const e of elements(iconSvg(i))) if(e.tag !== 'path'){
      const b = outer(e.at);
      expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= 46 && b.y + b.h <= 18, i).toBe(true);
    }
  });
});

/* ---------- the colours ---------- */
/* The colour of the thing against what it lies on, read from the page's own style in both
   themes and worked out with the WCAG formula; and told from the landmark's ink and the
   frame's grey under the three kinds of colour blindness. The same method, and the same
   floors, as tests/unit/tenses-contrast.test.ts; a copy until the topic template (1.9), so the
   first test below holds these formulas to answers known from elsewhere. */
type Rgb = readonly [number, number, number];
type Matrix = readonly [Rgb, Rgb, Rgb];
const STYLE = /<style>([\s\S]*)<\/style>/.exec(readFileSync(resolve(import.meta.dirname, '../../src/english/prepositions.html'), 'utf8'))?.[1] ?? '';

function hex(text: string | undefined): Rgb {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(text ?? '');
  if(!m) throw new Error(`not a colour of the form #rrggbb: ${text ?? 'none'}`);
  return [parseInt(m[1] ?? '', 16), parseInt(m[2] ?? '', 16), parseInt(m[3] ?? '', 16)];
}
const linear = (v: number): number => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const luminance = (c: Rgb): number => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
const contrast = (a: Rgb, b: Rgb): number => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

/** The custom properties declared in the first rule the pattern finds. */
function declared(re: RegExp): Record<string, string> {
  const body = re.exec(STYLE)?.[1];
  if(body === undefined) throw new Error(`the page's style has no ${re.source}`);
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1] ?? '', (m[2] ?? '').trim()]));
}
const LIGHT = declared(/(?:^|\n):root\{([^}]*)\}/), DARK = declared(/:root\[data-theme="dark"\]\{([^}]*)\}/);
const SYSTEM = declared(/@media \(prefers-color-scheme: dark\)\{\s*:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/);
const PRINT = declared(/@media print\{[\s\S]*?:root[^{]*\{([^}]*)\}/);
const colour = (t: Record<string, string>, name: string): Rgb => hex(t[name]);
/** The wash of a hovered tile over the surface. */
function wash(t: Record<string, string>): Rgb {
  const m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(t['wash'] ?? ''), under = colour(t, 'surface'), a = Number(m?.[4]);
  const mix = (i: 0 | 1 | 2): number => a * Number(m?.[i + 1]) + (1 - a) * under[i];
  return [mix(0), mix(1), mix(2)];
}

/* Machado, Oliveira and Fernandes (2009), full severity, on linear sRGB, clamped */
const VISION: Readonly<Record<'normal' | 'protan' | 'deutan' | 'tritan', Matrix>> = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
/** A colour as seen with this vision, in CIELAB, white D65. */
function seen(c: Rgb, m: Matrix): Rgb {
  const l = c.map(linear) as unknown as Rgb;
  const [r, g, b] = m.map(row => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2]))) as unknown as Rgb;
  const f = (v: number): number => v > (6 / 29) ** 3 ? Math.cbrt(v) : v / (3 * (6 / 29) ** 2) + 4 / 29;
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.0721750 * b);
  const z = f((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const apart = (a: Rgb, b: Rgb, m: Matrix): number => { const p = seen(a, m), q = seen(b, m); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

describe('the page\'s colours', () => {
  it('are worked out by formulas that give the known answers', () => {
    const black: Rgb = [0, 0, 0], white: Rgb = [255, 255, 255], red: Rgb = [255, 0, 0];
    expect(contrast(black, white)).toBeCloseTo(21, 5);
    expect(contrast(hex('#767676'), white)).toBeCloseTo(4.54, 2);
    /* CIELAB of white and of sRGB red, D65 */
    [100, 0, 0].forEach((v, i) => { expect(seen(white, VISION.normal)[i]).toBeCloseTo(v, 1); });
    [53.24, 80.09, 67.20].forEach((v, i) => { expect(seen(red, VISION.normal)[i]).toBeCloseTo(v, 1); });
    /* no kind of colour blindness tints a grey: each row of a matrix adds up to 1 */
    for(const m of Object.values(VISION)) for(const r of m) expect(r[0] + r[1] + r[2]).toBeCloseTo(1, 5);
  });

  it('are written once for light and twice for dark, the two dark blocks the same, and print takes the light ones', () => {
    expect([LIGHT['thing'], DARK['thing']]).toEqual(['#7c3aed', '#9670f5']);
    expect(SYSTEM).toEqual(DARK);
    for(const [name, v] of Object.entries(PRINT)) expect(v, `--${name} in print`).toBe(LIGHT[name]);
    expect(Object.keys(PRINT)).toEqual(expect.arrayContaining(['page', 'surface', 'ink', 'ink-2', 'grid', 'axis', 'thing']));
  });

  it('are given to the drawings by class: the thing, the landmark\'s ink, the frame\'s grey, the tone and what is empty', () => {
    for(const rule of ['.th{fill:var(--thing)}', '.ik{fill:var(--ink)}', '.fr{fill:var(--ink-2)}', '.ax{fill:var(--axis)}', '.th-l{fill:none;stroke:var(--thing)}',
      '.ik-l{fill:none;stroke:var(--ink)}', '.fr-l{fill:none;stroke:var(--ink-2)}', '.ax-l{fill:none;stroke:var(--axis)}', '.tn{fill:var(--grid)}', '.sf{fill:var(--surface)}']) expect(STYLE).toContain(rule);
  });
});

describe.each([['light', LIGHT], ['dark', DARK]] as const)('%s: a mark held to 3:1', (_name, t) => {
  it.each(['thing', 'ink', 'ink-2'])('--%s on the surface, the page, the wash of a hovered tile and the tone', name => {
    for(const [on, c] of [['surface', colour(t, 'surface')], ['page', colour(t, 'page')], ['wash', wash(t)], ['tone', colour(t, 'grid')]] as const){
      expect(contrast(colour(t, name), c), `on the ${on}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('the thing against the ink, where a ball touches a landmark or lies over its line', () => {
    expect(contrast(colour(t, 'thing'), colour(t, 'ink'))).toBeGreaterThanOrEqual(3);
  });

  it.each(Object.keys(VISION) as (keyof typeof VISION)[])('%s: the thing apart from the ink and from the frame by ΔE 12 or more', vision => {
    for(const other of ['ink', 'ink-2']) expect(apart(colour(t, 'thing'), colour(t, other), VISION[vision]), other).toBeGreaterThanOrEqual(12);
  });
});
