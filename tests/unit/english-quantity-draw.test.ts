/* The drawings of english/quantity.html, as functions, and the geometry of every scene:
   what is filled, what stands over a line and what under it, what touches and what stands
   apart (.ai/drawings/english-quantity.md, whose "What a test can hold" these tests follow
   by number). The scenes are held to that file mark for mark. */
import { describe, expect, it } from 'vitest';
import { LEGEND, FIRST_KEYS, NUMBER_KEYS, QUANTITY, STEPS } from '../../src/english/quantity/data.ts';
import { AXIS, AXIS_FROM, BOXES, BROKEN, EGG, JUG, NEED, SHELL, STEP, USUAL, ZERO, iconSvg, sceneSvg } from '../../src/english/quantity/draw.ts';
import { EXPECTED, FLOOR, FULL, SCENE_IDS, TRAY, eggsIn, scene } from '../../src/english/quantity/scenes.ts';
import type { Egg, Mark, MarkKind, SceneId } from '../../src/english/quantity/scenes.ts';
import { sceneSvg as onTheLineOfTime } from '../../src/english/prepositions/draw.ts';
import { contrast, hex, over, rgba, type Rgb } from '../helpers/colour.ts';
import { read } from '../helpers/repo.ts';
import { TOKENS, ownStyle, styleOf, type Tokens } from '../helpers/topic.ts';

/* ---------- reading a scene ---------- */
type Pt = readonly [number, number];
type Of<K extends MarkKind, M = Mark> = M extends { k: infer J } ? K extends J ? M : never : never;
const marks = <K extends MarkKind>(id: SceneId, k: K): Of<K>[] => scene(id).marks.filter((m): m is Mark & Of<K> => m.k === k);
/** The one mark of a kind in a scene; the test fails if there is not exactly one. */
function only<K extends MarkKind>(id: SceneId, k: K): Of<K> {
  const [m, ...more] = marks(id, k);
  if(!m || more.length) throw new Error(`${id} has not one ${k}`);
  return m;
}
const eggs = (id: SceneId): Egg[] => eggsIn(scene(id).marks);
const withMark = (k: MarkKind): SceneId[] => SCENE_IDS.filter(id => marks(id, k).length);
const level = (id: SceneId): number => only(id, 'milk').y;

/** The attributes of each element of a drawing, in the order it is painted. */
interface El { tag: string; at: Record<string, string>; text: string }
const elements = (svg: string): El[] => [...svg.matchAll(/<(rect|path|circle|text)\s([^>]*?)\/?>([^<]*)/g)].map(m => ({
  tag: m[1] ?? '', text: m[3] ?? '',
  at: Object.fromEntries([...(m[2] ?? '').matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1] ?? '', a[2] ?? ''])),
}));
const drawn = (id: SceneId): El[] => elements(sceneSvg(scene(id)));
const isEgg = (e: El): boolean => e.at['d'] === EGG || e.at['d'] === SHELL;

/** The outline of an egg's path about its centre, sampled; the paths have one M, then cubic curves. */
function outline(d: string): Pt[] {
  const n = d.replace(/[MCZ]/g, ' ').trim().split(/\s+/).map(Number), at = (i: number): number => n[i] ?? NaN, out: Pt[] = [];
  for(let i = 2, x = at(0), y = at(1); i < n.length; x = at(i + 4), y = at(i + 5), i += 6){
    for(let s = 0; s < 40; s++){
      const t = s / 40, u = 1 - t;
      out.push([u ** 3 * x + 3 * u * u * t * at(i) + 3 * u * t * t * at(i + 2) + t ** 3 * at(i + 4), u ** 3 * y + 3 * u * u * t * at(i + 1) + 3 * u * t * t * at(i + 3) + t ** 3 * at(i + 5)]);
    }
  }
  return out;
}
const EDGE = outline(EGG);
/** The points a line runs through, for the letters the scenes' lines are written in: M L H V, C, and q. */
function along(d: string): Pt[] {
  const out: Pt[] = [];
  let x = 0, y = 0;
  for(const [, letter = '', rest = ''] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)){
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number), at = (i: number): number => n[i] ?? NaN;
    const to = (f: (t: number) => Pt): void => { for(let s = 1; s <= 40; s++) out.push(f(s / 40)); [x, y] = f(1); };
    const x0 = x, y0 = y, line = (x1: number, y1: number): void => { to(t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); };
    if(letter === 'M'){ x = at(0); y = at(1); out.push([x, y]); }
    else if(letter === 'L') line(at(0), at(1));
    else if(letter === 'H') line(at(0), y0);
    else if(letter === 'V') line(x0, at(0));
    else if(letter === 'q') to(t => [x0 + 2 * (1 - t) * t * at(0) + t * t * at(2), y0 + 2 * (1 - t) * t * at(1) + t * t * at(3)]);
    else if(letter === 'C') to(t => { const u = 1 - t; return [u ** 3 * x0 + 3 * u * u * t * at(0) + 3 * u * t * t * at(2) + t ** 3 * at(4), u ** 3 * y0 + 3 * u * u * t * at(1) + 3 * u * t * t * at(3) + t ** 3 * at(5)]; });
    else throw new Error(`a line has the letter ${letter}`);
  }
  return out;
}
/** Whether a point lies in an egg. */
function inEgg([px, py]: Pt, e: Egg): boolean {
  const ring = edge(e);
  let is = false;
  ring.forEach(([x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length] ?? [NaN, NaN]; if((y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1) is = !is; });
  return is;
}
/** An egg's outer edge where it lies. */
const edge = (e: Egg): Pt[] => {
  const a = e.turn * Math.PI / 180;
  return EDGE.map(([x, y]) => [e.x + x * Math.cos(a) - y * Math.sin(a), e.y + x * Math.sin(a) + y * Math.cos(a)]);
};
const top = (e: Egg): number => Math.min(...edge(e).map(p => p[1]));
const foot = (e: Egg): number => Math.max(...edge(e).map(p => p[1]));
const between = (a: Egg, b: Egg): number => Math.min(...edge(a).flatMap(p => edge(b).map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))));

/* ---------- the scenes and the drawings' file ---------- */
/** A mark in the shorthand of the drawings' tables. two: the scene has two jugs. */
function shorthand(m: Mark, two: boolean): string[] {
  switch(m.k){
    case 'egg': case 'rest': return [`${m.k} ${m.x} ${m.y}${m.turn ? ` ${m.turn}` : ''}`];
    case 'heap': case 'tray': case 'two': return [`${m.k} ${m.n}`];
    case 'open': return [`open ${m.x}`];
    case 'box': return [`box ${m.x} ${m.n}${m.out ? ' o' : ''}`];
    case 'ring': return [`ring ${m.x} ${m.y} ${m.w} ${m.h}`];
    case 'pick': return ['pick', ...m.ways];
    case 'jug': return [two ? `jug ${m.x ? 'r' : 'l'}` : 'jug'];
    case 'milk': case 'was': return [`${m.k} ${m.y}`];
    case 'glass': return [`glass ${m.x} ${m.y}`];
    case 'tick': return [`tick ${m.x} "${m.name}"`];
    case 'span': return [`span ${m.a} ${m.b}${m.fl || m.fr ? ` ${m.fl ? '<' : ''}${m.fr ? '>' : ''}` : ''}`];
    case 'ball': return [`ball ${m.x} ${AXIS}`];
    case 'line': return [];
    default: return [m.k];
  }
}
const written = (id: SceneId): string[] => scene(id).marks.flatMap(m => shorthand(m, marks(id, 'jug').length > 1)).sort();
const DRAWINGS = read('.ai', 'drawings', 'english-quantity.md').replace(/\r\n/g, '\n');
/** The cells of every table row of the file whose first cell is not a head. */
const TABLE = DRAWINGS.slice(DRAWINGS.indexOf('| Word | Phrase | Eggs | Fill | Milk |')).split('\n\n')[0]?.split('\n').slice(2).map(l => l.split('|').slice(1, -1).map(c => c.trim())) ?? [];
const ticks = (c: string): string[] => [...c.matchAll(/`([^`]+)`/g)].map(m => m[1] ?? '').sort();

describe('every word\'s scenes', () => {
  /** A row of the table: the word, whether it is on the card alone, and its cells. */
  const rows = TABLE.map(([word = '', phrase = '', eggCell = '', fill = '', milkCell = '']) => ({ word: word.replace(', *card*', ''), card: word.includes('*card*'), phrase, eggCell, fill, milkCell }));
  const cardOf = (word: string): string => QUANTITY.find(w => w.word === word)?.id ?? 'no such card';
  const idOf = (r: (typeof rows)[number], kind: 'eggs' | 'milk'): SceneId =>
    `${cardOf(r.word)}.${r.card ? r.word === 'any' ? 'which' : 'cake' : r.word === 'whole' ? 'cake' : kind}` as SceneId;

  it('are thirty rows of the drawings\' table, two of them on a card alone', () => {
    expect(rows).toHaveLength(30);
    expect(rows.filter(r => r.card).map(r => r.phrase)).toEqual(['any egg', 'half the cake']);
  });

  it('are drawn mark for mark as that table says, under its phrases (1, 2)', () => {
    let held = 0;
    for(const r of rows){
      const phrases = r.phrase.split('; ');
      for(const [kind, c] of [['eggs', r.eggCell], ['milk', r.milkCell]] as const){
        if(!c || c === '–') continue;
        const id = idOf(r, kind);
        expect(SCENE_IDS, `${r.word}, ${kind}`).toContain(id);
        expect(scene(id).phrase, id).toBe(phrases.shift());
        const as = /^As \*(\w+)\*$/.exec(c)?.[1];
        const five = [10, 29, 48, 67, 86].map(x => `rest ${x} 11`);
        expect(written(id), id).toEqual(as ? written(`${as}.${kind}` as SceneId) : id === 'any.which' ? [...ticks(c).filter(t => t !== 'rest'), ...five].sort() : ticks(c));
        held++;
      }
      expect(phrases, r.word).toEqual([]);
    }
    expect(held, 'every scene of a word is held').toBe(SCENE_IDS.filter(id => !id.startsWith('x.')).length);
  });

  it('fill as many eggs, and outline as many, as that table says (1)', () => {
    const held = rows.filter(r => /^\d/.test(r.fill)).map(r => [idOf(r, 'eggs'), r.fill]);
    expect(held).toHaveLength(24);
    for(const [id, fill] of held){
      const all = eggs(id as SceneId), filled = all.filter(e => e.filled).length;
      expect(`${filled}; ${all.length - filled}`, id).toBe(fill);
      /* and the drawing has them */
      expect(drawn(id as SceneId).filter(e => e.at['d'] === EGG), id).toHaveLength(filled);
      expect(drawn(id as SceneId).filter(e => e.at['d'] === SHELL), id).toHaveLength(all.length - filled);
    }
  });

  it('for the other parts of the page are those of the drawings\' second table and of its number lines', () => {
    const table = (head: string): string[][] => DRAWINGS.slice(DRAWINGS.indexOf(head)).split('\n\n')[0]?.split('\n').slice(2).map(l => l.split('|').slice(1, -1).map(c => c.trim())) ?? [];
    const other = Object.fromEntries(table('| Scene | Phrase | Marks | Where |').map(r => [(r[0] ?? '').replaceAll('`', ''), r]));
    for(const id of ['x.few-of.eggs', 'x.little-of.milk', 'x.glass'] as const) expect(written(id), id).toEqual(ticks(other[id]?.[2] ?? ''));
    for(const id of ['x.few-of.eggs', 'x.little-of.milk', 'x.counted.eggs', 'x.glasses', 'x.glass', 'x.some-of.eggs'] as const) expect(scene(id).phrase, id).toBe(other[id]?.[1]);
    expect(written('x.counted.eggs')).toEqual(['count', 'egg 20.5 35.5', 'egg 48.5 35.5', 'egg 76.5 35.5']);
    expect(written('x.glasses')).toEqual(['count', 'glass 13 22', 'glass 41 22', 'glass 69 22']);
    expect(written('x.some-of.eggs')).toEqual(['egg 10 32', 'egg 48 32', 'egg 67 32', 'rest 29 32', 'rest 86 32']);
    const lines = table('| Words | Marks | First step | The number is |'), ids = SCENE_IDS.filter(id => id.startsWith('x.number.'));
    expect(lines).toHaveLength(7);
    ids.forEach((id, i) => {
      const [words = '', cell = '', first = ''] = lines[i] ?? [];
      expect([scene(id).phrase, written(id)], id).toEqual([words, ticks(cell)]);
      expect(`x ${only(id, 'line').x}, ${only(id, 'line').first}`, id).toBe(first);
    });
  });
});

/* ---------- the drawing code ---------- */
describe('a scene as SVG', () => {
  it('is a box of its own size and no other, hidden from a screen reader, with no colour but by its classes', () => {
    for(const id of SCENE_IDS){
      const svg = sceneSvg(scene(id));
      expect(svg, id).toMatch(new RegExp(`^<svg viewBox="${BOXES[scene(id).size].join(' ')}" aria-hidden="true">.+</svg>$`));
      expect(svg, id).not.toMatch(/NaN|undefined|Infinity|opacity|style=|fill=|stroke="/);
    }
    /* eggs twice as wide as a jug and as high, so that the two stand side by side at one scale */
    expect([BOXES.wide, BOXES.jug, BOXES.line]).toEqual([[0, 0, 96, 64], [0, 0, 48, 64], [0, 18, 120, 60]]);
  });

  it('is the same text each time it is drawn (14)', () => {
    for(const id of SCENE_IDS) expect(sceneSvg(scene(id)), id).toBe(sceneSvg(scene(id)));
    expect(sceneSvg(scene('several.eggs'))).toBe(sceneSvg(scene('some.eggs')));
    expect([sceneSvg(scene('a-lot-of.eggs')), sceneSvg(scene('a-lot-of.milk'))]).toEqual([sceneSvg(scene('many.eggs')), sceneSvg(scene('much.milk'))]);
  });

  it('draws one egg, one jug and one box, whatever the word: size is not quantity (11)', () => {
    const all = SCENE_IDS.flatMap(id => drawn(id).map(e => ({ id, ...e })));
    /* what is filled with the amount's colour and is a path is an egg, milk or half a cake */
    for(const e of all.filter(isEgg)) expect(e.at['transform'], e.id).toMatch(/^translate\([\d.]+ [\d.]+\)( rotate\(-?\d+\))?$/);
    for(const e of all.filter(x => x.at['stroke-linecap'] === 'round')) expect([e.at['d'], e.at['stroke-width']], e.id).toEqual([JUG, '2']);
    expect(new Set(all.filter(e => e.at['stroke-width'] === '2.5').map(e => (e.at['d'] ?? '').replace(/^M([\d.]+) 30V58\.75H([\d.]+)V30$/, (_, l: string, r: string) => String(Number(r) - Number(l)))))).toEqual(new Set(['41.5']));
  });

  it('draws an outline as the same egg, drawn in by half its line of 1.5', () => {
    const shell = outline(SHELL);
    for(const [i, name] of [[0, 'wide'], [1, 'high']] as const){
      const size = (o: Pt[]): number => Math.max(...o.map(p => p[i])) - Math.min(...o.map(p => p[i]));
      expect(size(EDGE), name).toBeCloseTo(i ? 13 : 10, 1);
      expect(size(EDGE) - size(shell), name).toBeCloseTo(1.5, 1);
    }
    expect(drawn('neither.eggs').filter(isEgg).map(e => [e.at['class'], e.at['stroke-width']])).toEqual([['fr-l', '1.5'], ['fr-l', '1.5']]);
  });

  it('draws the line round and the boxes inside their numbers', () => {
    const outer = (e: El | undefined): number[] => { const n = (k: string): number => Number(e?.at[k]), s = n('stroke-width') / 2; return [n('x') - s, n('y') - s, n('width') + 2 * s, n('height') + 2 * s]; };
    expect(outer(drawn('both.eggs').at(-1))).toEqual([36, 6, 24, 52]);
    expect(outer(drawn('all.eggs').at(-1))).toEqual([1, 6, 94, 52]);
    expect(drawn('any.eggs').filter(e => e.tag === 'rect').map(outer)).toEqual([[26, 30, 44, 30], [23, 25, 50, 7]]);
    expect(outer(drawn('any.milk').find(e => e.tag === 'rect'))).toEqual([5, 3, 34, 5]);
  });
});

/* ---------- what is filled, and what it is measured against ---------- */
describe('the same amount seen another way (2)', () => {
  it('has the same eggs for a few and few, the same level for a little and little, the same twelve for all, every and each, the same two places for both and neither', () => {
    expect(eggs('a-few.eggs')).toEqual(eggs('few.eggs'));
    expect(level('a-little.milk')).toBe(level('little.milk'));
    expect(eggs('every.eggs')).toHaveLength(12);
    for(const id of ['all.eggs', 'each.eggs'] as const) expect(eggs(id), id).toEqual(eggs('every.eggs'));
    expect(eggs('neither.eggs')).toEqual(eggs('both.eggs').map(e => ({ ...e, filled: false })));
    expect([level('some.milk'), level('much.milk')]).toEqual([level('enough.milk'), level('plenty-of.milk')]);
  });
});

describe('the yardsticks (3)', () => {
  const words = (k: MarkKind): string[] => [...new Set(withMark(k).map(id => id.split('.')[0] ?? ''))];
  it('stand on the words that are measured that way and on no other, never two in a scene', () => {
    expect(words('expected')).toEqual(['many', 'much', 'a-lot-of', 'few', 'little']);
    expect(words('need')).toEqual(['enough', 'plenty-of']);
    expect(words('zero')).toEqual(['a-few', 'a-little']);
    for(const id of SCENE_IDS) expect(['expected', 'need', 'zero'].flatMap(k => marks(id, k as MarkKind)).length, id).toBeLessThanOrEqual(1);
  });

  it('are told apart by their look: broken and thinner, firm, and firm with a 0 at the foot', () => {
    const line = (id: SceneId): Record<string, string> => drawn(id)[0]?.at ?? {};
    expect(line('few.eggs')).toEqual({ class: 'ik-l', d: 'M0 31.75H96', 'stroke-width': '1.5', 'stroke-dasharray': '3 2' });
    expect(line('enough.eggs')).toEqual({ class: 'ik', x: '0', y: '43', width: '96', height: '2' });
    expect(line('a-few.eggs')).toEqual({ class: 'ik', x: '0', y: '60', width: '96', height: '2' });
    expect(line('little.milk')['d']).toBe('M0 31.75H48');
    expect(drawn('a-few.eggs').filter(e => e.tag === 'text').map(e => e.text)).toEqual(['0']);
  });

  it('have no egg nearer than 2, and as many over them and under them as the design says (4)', () => {
    const split = (id: SceneId, [y, thick]: readonly [number, number]): [number, number] => {
      const all = eggs(id), above = all.filter(e => foot(e) <= y - 1.8), below = all.filter(e => top(e) >= y + thick + 1.8);
      expect(above.length + below.length, `${id}: an egg on its line`).toBe(all.length);
      return [below.length, above.length];
    };
    expect(split('few.eggs', USUAL)).toEqual([3, 0]);
    expect(split('many.eggs', USUAL)).toEqual([8, 6]);
    expect(split('enough.eggs', NEED)).toEqual([4, 1]);
    expect(split('plenty-of.eggs', NEED)).toEqual([4, 6]);
    /* few falls short by more than an egg's height, and a few stands on its zero */
    expect(Math.min(...eggs('few.eggs').map(e => e.y - 6.5)) - USUAL[0] - USUAL[1]).toBe(14.5);
    for(const e of eggs('a-few.eggs')) expect(Math.abs(foot(e) - ZERO[0])).toBeLessThan(0.25);
  });

  it('are passed or missed by milk as the design says, and lie behind it (5)', () => {
    expect([NEED[0] - level('enough.milk'), USUAL[0] - level('much.milk'), NEED[0] - level('plenty-of.milk')]).toEqual([3, 15, 27]);
    expect(level('little.milk') - USUAL[0] - USUAL[1]).toBe(15.5);
    expect(USUAL[0]).toBe(EXPECTED);
    for(const id of [...withMark('expected'), ...withMark('need')].filter(s => scene(s).of === 'Milk')){
      const all = drawn(id), line = all.findIndex(e => e.at['d']?.startsWith('M0 ') ?? e.at['x'] === '0'), milk = all.findIndex(e => e.at['class'] === 'th');
      expect(line, id).toBeGreaterThan(-1);
      expect(line, id).toBeLessThan(milk);
    }
  });
});

describe('eggs', () => {
  it('never touch one another: 1 apart or more (6)', () => {
    for(const id of SCENE_IDS){
      const all = eggs(id);
      all.forEach((a, i) => { for(const b of all.slice(i + 1)) if(Math.hypot(a.x - b.x, a.y - b.y) < 20) expect(between(a, b), `${id}: ${a.x} ${a.y}, ${b.x} ${b.y}`).toBeGreaterThanOrEqual(0.95); });
    }
  });

  it('lie in no row when they are not counted, and barely turned when they lie in rows', () => {
    const loose = eggs('some.eggs');
    expect(new Set(loose.map(e => e.y)).size).toBe(5);
    expect(new Set(loose.map(e => e.turn)).size).toBe(5);
    for(const id of withMark('heap')) for(const e of eggs(id)){
      expect(Math.abs(e.turn), id).toBeLessThanOrEqual(10);
      expect(Math.max(Math.abs(top(e) - e.y + 6.5), Math.abs(foot(e) - e.y - 6.5)), `${id}: moved by its turn`).toBeLessThanOrEqual(0.21);
    }
  });

  it('are in a full box and one over its rim for too many, and under the rim everywhere else (7)', () => {
    const rim = 30, all = eggs('too-many.eggs');
    expect(all.filter(e => top(e) >= rim)).toHaveLength(6);
    expect(all.filter(e => foot(e) < rim)).toHaveLength(1);
    for(const id of [...withMark('box'), ...withMark('open')].filter(s => s !== 'too-many.eggs')) for(const e of eggs(id)){
      expect(top(e), id).toBeGreaterThanOrEqual(rim);
      expect(foot(e), `${id}: on the floor of its box or over it`).toBeLessThanOrEqual(57.5);
    }
  });

  it('are none of them filled where the word names none, or does not say which (9)', () => {
    for(const id of SCENE_IDS.filter(s => /^(any|no|none|either|neither)\./.test(s))) expect(eggs(id).filter(e => e.filled), id).toEqual([]);
    for(const id of ['any.eggs', 'any.milk', 'any.which', 'no.eggs', 'no.milk', 'none.eggs', 'none.milk', 'either.eggs', 'neither.eggs'] as const) expect(sceneSvg(scene(id)), id).not.toMatch(/class="th/);
  });
});

describe('milk', () => {
  it('is over the rim only where there is too much, and else 8 under it or more (7)', () => {
    expect(withMark('spill')).toEqual(['too-many.milk']);
    for(const id of [...withMark('milk'), ...withMark('was')]) for(const m of [...marks(id, 'milk'), ...marks(id, 'was')]) expect(m.y, id).toBeGreaterThanOrEqual(FULL);
  });

  it('that spills runs down the side in one piece, from over the rim into its pool', () => {
    const [stream, pool] = drawn('too-many.milk').slice(-2);
    const end = Number(/V([\d.]+)$/.exec(stream?.at['d'] ?? '')?.[1]);
    expect(stream?.at['d']).toMatch(/^M10 5C/);
    expect(end + Number(stream?.at['stroke-width']) / 2 > Number(pool?.at['y']) && end <= Number(pool?.at['y']) + Number(pool?.at['height']), 'the stream ends in the pool').toBe(true);
    /* the one amount is one colour, and the stream is painted over the wall it runs down */
    expect([stream?.at['class'], pool?.at['class']]).toEqual(['th-l', 'th']);
  });

  it('fills a jug to the share a tray of the same word has, and three glasses hold what the jug of some holds (10)', () => {
    const share = (id: SceneId): number => (FLOOR - level(id)) / (FLOOR - FULL);
    for(const s of STEPS.slice(1)) expect(share(s.milk), s.milk).toBeCloseTo(eggs(s.eggs).filter(e => e.filled).length / 12, 10);
    expect([share('half.milk'), share('most.milk'), share('all.milk')]).toEqual([0.5, 0.75, 1]);
    const glasses = drawn('x.glasses').filter(e => e.at['class'] === 'th');
    expect(glasses.reduce((sum, g) => sum + Number(g.at['width']) * Number(g.at['height']), 0)).toBe(22 * (FLOOR - level('some.milk')));
    expect(glasses.map(g => Number(g.at['x']) + Number(g.at['width']) / 2), 'over the numbers of the eggs').toEqual(eggs('x.counted.eggs').map(e => e.x));
  });

  it('has no line in it and no number on it', () => {
    for(const id of SCENE_IDS.filter(s => scene(s).of === 'Milk')) for(const t of drawn(id).filter(e => e.tag === 'text')){
      const inJug = Number(t.at['x']) > 10 && Number(t.at['x']) < 36 && scene(id).size === 'jug';
      expect(inJug && t.text !== '?', `${id}: ${t.text}`).toBe(false);
      if(id === 'x.glasses') expect(Number(t.at['y']) - 9, 'the numbers under the glasses').toBeGreaterThan(44);
    }
  });
});

describe('a whole, and how it is taken (8)', () => {
  const words = (k: MarkKind): string[] => withMark(k).filter(id => !id.startsWith('x.'));
  it('is a tray only for a share, and has a line round it only for all and both', () => {
    expect(words('tray')).toEqual(['none.eggs', 'all.eggs', 'most.eggs', 'half.eggs', 'every.eggs', 'each.eggs']);
    expect(withMark('tray').filter(id => id.startsWith('x.'))).toEqual(['x.few-of.eggs']);
    expect(withMark('ring')).toEqual(['all.eggs', 'both.eggs']);
    expect([words('stamps'), words('hops'), words('pick'), withMark('two')]).toEqual([['every.eggs'], ['each.eggs'], ['any.which', 'either.eggs'], ['both.eggs', 'neither.eggs']]);
    for(const id of withMark('tray')) expect(eggs(id), id).toHaveLength(12);
    /* the line round the tray touches it: 2 thick, its inner edge on the tone's outer one */
    expect(drawn('all.eggs')[0]?.at).toMatchObject({ class: 'tn', x: '3', y: '8', width: '90', height: '48' });
  });

  it('has no mark on an egg of every or of each, nor on any other egg', () => {
    for(const id of SCENE_IDS) for(const e of eggs(id)) for(const el of drawn(id).filter(d => !isEgg(d) && d.at['class'] !== 'tn')){
      const thick = Number(el.at['stroke-width'] ?? 0) / 2, near = (p: Pt): number => inEgg(p, e) ? 0 : Math.min(...edge(e).map(q => Math.hypot(p[0] - q[0], p[1] - q[1])));
      const what = `${id}: ${el.at['class'] ?? ''} ${el.at['d'] ?? el.tag} and the egg at ${e.x} ${e.y}`;
      if(el.tag === 'circle') expect(near([Number(el.at['cx']), Number(el.at['cy'])]) - Number(el.at['r']), what).toBeGreaterThanOrEqual(1);
      /* the wall of a box and the zero are touched by the eggs that stand on them */
      if(el.tag === 'path') expect(Math.min(...along(el.at['d'] ?? '').map(near)) - thick, what).toBeGreaterThan(-0.1);
      if(el.tag === 'rect' && el.at['class'] === 'ik') expect(Number(el.at['y']) >= foot(e) - 0.25 || Number(el.at['y']) + Number(el.at['height']) <= top(e), what).toBe(true);
    }
  });

  it('has a dot under every egg of every, nearer to it than to any other, on the tone; and on no other word', () => {
    expect(SCENE_IDS.filter(id => drawn(id).some(e => e.tag === 'circle' && Number(e.at['r']) < 3))).toEqual(['every.eggs']);
    const dots = drawn('every.eggs').filter(e => e.tag === 'circle');
    expect(dots.map(d => [d.at['class'], d.at['r'], Number(d.at['cx']), Number(d.at['cy'])])).toEqual(TRAY.map(p => ['ik', '1.75', p.x, p.y + 9.5]));
    for(const d of dots){
      const at: Pt = [Number(d.at['cx']), Number(d.at['cy'])], far = eggs('every.eggs').map(e => Math.min(...edge(e).map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) - 1.75).sort((a, b) => a - b);
      /* 1.25 clear of its own, 3.25 of the egg below it, 2.25 of the tone's edge at y 56 */
      expect(far[0]).toBeCloseTo(1.25, 1);
      expect(far[1]).toBeGreaterThan(3.2);
      expect(56 - at[1] - 1.75).toBeGreaterThanOrEqual(2.25);
    }
  });

  it('stands both and neither on a tray of exactly two places, one over the other: a column of the tray of twelve', () => {
    for(const [id, filled] of [['both.eggs', 2], ['neither.eggs', 0]] as const){
      const all = eggs(id), tone = drawn(id).filter(e => e.at['class'] === 'tn');
      expect(all.map(e => [e.x, e.y]), id).toEqual([[48, 42.5], [48, 21.5]]);
      expect(all.filter(e => e.filled), id).toHaveLength(filled);
      expect(tone.map(e => ['x', 'y', 'width', 'height', 'rx'].map(k => Number(e.at[k]))), id).toEqual([[38, 8, 20, 48, 8]]);
      for(const e of all) for(const [x, y] of edge(e)) expect(x > 38 && x < 58 && y > 8 && y < 56, id).toBe(true);
    }
    /* the line round it touches its tone, as round the tray of twelve */
    expect(only('both.eggs', 'ring')).toEqual({ k: 'ring', x: 36, y: 6, w: 24, h: 52, r: 10 });
    expect(TRAY.filter(p => p.x === 41).map(p => p.y), 'the heights of its places are those of the tray').toEqual([42.5, 21.5]);
  });

  it('hops from egg to egg over every one, clear of them, and ends in a head', () => {
    const hop = drawn('each.eggs').at(-1)?.at ?? {}, d = hop['d'] ?? '';
    expect(hop['marker-end']).toBe('url(#arr-hop)');
    /* where it touches down: the start, five hops to the right, the turn, five to the left */
    const right = [13, ...(d.match(/q7 -6 14 0/g) ?? []).map((_, i) => 13 + 14 * (i + 1))], left = [83, ...(d.match(/q-7 -6 -14 0/g) ?? []).map((_, i) => 83 - 14 * (i + 1))];
    expect(right).toEqual(TRAY.slice(6).map(p => p.x));
    expect(left).toEqual(TRAY.slice(0, 6).map(p => p.x).reverse());
    /* 12.5 is 2.5 over the upper row and 33.5 as much over the lower, with half its line to take off; its highest, 3 up, is clear of the row above */
    expect([21.5 - 6.5 - 12.5, 42.5 - 6.5 - 33.5]).toEqual([2.5, 2.5]);
    expect(33.5 - 3 - 0.75).toBeGreaterThan(21.5 + 6.5);
    expect(d).toMatch(/^M13 12\.5.*C94 12\.5 94 33\.5 83 33\.5/);
  });

  it('points a dashed way from the 1 at every egg it may be, and stops short of each', () => {
    for(const id of ['any.which', 'either.eggs'] as const){
      const ways = drawn(id).filter(e => e.at['marker-end'] !== undefined);
      expect(ways.map(w => [w.at['class'], w.at['stroke-dasharray'], w.at['marker-end']]), id).toEqual(eggs(id).map(() => ['fr-l', '3 2', 'url(#arr-way)']));
      ways.forEach((w, i) => {
        const n = (w.at['d'] ?? '').match(/[\d.]+/g)?.map(Number) ?? [], from: Pt = [n[0] ?? NaN, n[1] ?? NaN], to: Pt = n.length === 4 ? [n[2] ?? NaN, n[3] ?? NaN] : [from[0], n[2] ?? NaN];
        const long = Math.hypot(to[0] - from[0], to[1] - from[1]), tip: Pt = [to[0] + 2 * (to[0] - from[0]) / long, to[1] + 2 * (to[1] - from[1]) / long];
        const near = eggs(id).map(e => Math.min(...edge(e).map(p => Math.hypot(p[0] - tip[0], p[1] - tip[1]))));
        expect(near.indexOf(Math.min(...near)), `${id}: way ${i} is for egg ${i}`).toBe(i);
        expect(near[i], `${id}: the head of way ${i}`).toBeGreaterThan(1.5);
        expect(near[i], `${id}: the head of way ${i}`).toBeLessThan(4);
      });
      expect(drawn(id).filter(e => e.tag === 'text').map(e => [e.text, e.at['x'], e.at['y']]), id).toEqual([['1', '48', '57']]);
    }
  });
});

describe('the words in a scene (12)', () => {
  it('are 0, 1, 2, 3, the question mark, and the numerals of the number lines', () => {
    for(const id of SCENE_IDS){
      const said = drawn(id).filter(e => e.tag === 'text').map(e => e.text);
      if(scene(id).of === 'Numbers') expect(said, id).toEqual(marks(id, 'tick').map(t => t.name));
      else expect(said.filter(t => !['0', '1', '2', '3', '?'].includes(t)), id).toEqual([]);
    }
  });

  it('are larger for the 1 and the question mark, by classes the page styles', () => {
    expect(drawn('any.which').at(-1)?.at['class']).toBe('lb lb-w one');
    expect([drawn('any.eggs').at(-1)?.at['class'], drawn('any.milk').at(-1)?.at['class']]).toEqual(['lb lb-w ask', 'lb lb-w ask']);
    expect(styleOf('english/quantity.html')).toMatch(/\.lb\.one\{font-size:14px\}\n\.lb\.ask\{font-size:18px\}/);
  });
});

/* ---------- beside a number ---------- */
describe('the number lines (13)', () => {
  const LINES = SCENE_IDS.filter(id => id.startsWith('x.number.'));
  /** The number a place on the line stands for, counted from its first tick. */
  const counts = (id: SceneId) => (x: number): number => { const [t] = marks(id, 'tick'); return Number(t?.name) + (x - (t?.x ?? NaN)) / STEP; };
  const IN: Partial<Record<SceneId, boolean>> = { 'x.number.over': false, 'x.number.under': false, 'x.number.at-least': true, 'x.number.up-to': true, 'x.number.nearly': false };

  it('close the span at a number that is in, and one step away from one that is out', () => {
    for(const [id, isIn] of Object.entries(IN)){
      const s = only(id as SceneId, 'span'), t = only(id as SceneId, 'tick'), closed = s.fl ? s.b : s.a;
      expect(!!s.fl !== !!s.fr, `${id}: one end is not stated`).toBe(true);
      expect(Math.abs(closed - t.x), id).toBe(isIn ? 0 : STEP);
    }
    const about = only('x.number.about', 'span'), both = only('x.number.between', 'span');
    expect([about.fl, about.fr, about.a < 60 && about.b > 60]).toEqual([true, true, true]);
    expect([both.fl, both.fr, both.a, both.b]).toEqual([undefined, undefined, ...marks('x.number.between', 'tick').map(t => t.x)]);
  });

  it('have their example in the stretch, on a step, and at a number the sentence allows', () => {
    const at = Object.fromEntries(LINES.map(id => [id.replace('x.number.', ''), counts(id)(only(id, 'ball').x)]));
    expect(at).toEqual({ over: 54, under: 6, 'at-least': 8, 'up-to': 4, about: 28, nearly: 98, between: 12 });
    for(const id of LINES){ const s = only(id, 'span'), b = only(id, 'ball'); expect(b.x >= s.a && b.x <= s.b, id).toBe(true); }
  });

  it('count true from the first step to the number, and nothing under zero', () => {
    for(const id of LINES){
      const l = only(id, 'line'), number = counts(id), all = drawn(id);
      expect(number(l.x), id).toBe(l.first);
      for(const t of marks(id, 'tick')) expect(number(t.x), id).toBe(Number(t.name));
      const steps = all.filter(e => e.at['class'] === 'ax' && e.tag === 'rect').map(e => Number(e.at['x']) + 0.5);
      expect(steps[0], id).toBe(l.x);
      /* the last step is the last that fits before 104 */
      expect(steps.every((x, i) => x === l.x + i * STEP), id).toBe(true);
      expect(104 - (steps.at(-1) ?? NaN), id).toBeLessThan(STEP);
      expect(104 - (steps.at(-1) ?? NaN), id).toBeGreaterThanOrEqual(0);
      const axis = Number(/^M([\d.]+) 44H/.exec(all.find(e => e.at['class'] === 'ax-l')?.at['d'] ?? '')?.[1]);
      expect(axis, id).toBe(l.first === 0 ? l.x : AXIS_FROM);
      const s = only(id, 'span'), reach = BROKEN.reduce((n, [gap, long]) => n + gap + long, 0);
      for(const x of [...steps, axis, s.fl ? s.a - reach : s.a]) expect(number(x), `${id}: at ${x}`).toBeGreaterThanOrEqual(0);
    }
    expect(only('x.number.up-to', 'span').a - 17, 'the broken end of up to 8 is clear of its zero').toBe(19);
  });

  it('are the line of time of the prepositions page, so that one mark keeps one meaning', () => {
    /* the same marks drawn by that page: a tick, a span with one end not stated and a ball */
    const theirs = elements(onTheLineOfTime({ use: 'time', marks: [{ k: 'tick', x: 40, y: 44, h: 26, name: '50' }, { k: 'span', a: 48, b: 84, fr: true }, { k: 'ball', x: 72, y: 44 }] })).map(e => JSON.stringify(e));
    const ours = drawn('x.number.over').filter(e => !(e.tag === 'rect' && e.at['class'] === 'ax')).map(e => JSON.stringify(e));
    expect(ours.sort()).toEqual(theirs.sort());
  });
});

/* ---------- the icons ---------- */
describe('the icons', () => {
  const icons = [...new Set([...LEGEND.flatMap(c => c.keys), ...FIRST_KEYS, ...NUMBER_KEYS].map(k => k.icon))];
  it('are 46 by 18, hidden from screen readers, each its own', () => {
    expect(icons).toHaveLength(21);
    for(const i of icons) expect(iconSvg(i), i).toMatch(/^<svg width="46" height="18" viewBox="0 0 46 18" aria-hidden="true">.+<\/svg>$/);
    expect(new Set(icons.map(iconSvg)).size).toBe(21);
    expect(icons.map(iconSvg).join('')).not.toMatch(/opacity|NaN|undefined/);
  });

  it('are in the amount\'s colour in the first cluster, in grey in the second, and in no icon of what measures but the milk over the rim', () => {
    const classes = (i: number): string[] => (LEGEND[i]?.keys ?? []).map(k => elements(iconSvg(k.icon)).map(e => e.at['class'] ?? '').join(' '));
    for(const c of classes(0)) expect(c).toMatch(/\bth\b/);
    expect(classes(1)).toEqual(['fr-l']);
    for(const c of classes(2)) expect(c).not.toMatch(/\bth\b/);
    expect(classes(3).map(c => /\bth\b/.test(c))).toEqual([false, false, false, true]);
  });

  it('stay inside their box', () => {
    for(const i of icons) for(const e of elements(iconSvg(i))) if(e.tag === 'rect' && !e.at['transform']){
      const n = (k: string): number => Number(e.at[k] ?? 0), s = n('stroke-width') / 2;
      expect(n('x') - s >= 0 && n('y') - s >= 0 && n('x') + n('width') + s <= 46 && n('y') + n('height') + s <= 18, i).toBe(true);
    }
  });
});

/* ---------- the colours ---------- */
const colour = (t: Tokens, name: string): Rgb => hex(t[name]);
/** The wash of a hovered tile over the surface. */
function wash(t: Tokens): Rgb {
  const w = rgba(t['wash']);
  return over(w.colour, w.alpha, colour(t, 'surface'));
}
describe.each([['light', TOKENS.light], ['dark', TOKENS.chosen]] as const)('%s: the pairs of the drawings (15)', (_name, t) => {
  it.each([['thing', 'surface'], ['thing', 'grid'], ['thing', 'ink'], ['surface', 'thing'], ['ink-2', 'surface'], ['ink-2', 'grid'], ['ink', 'grid'], ['ink', 'surface']])('--%s on --%s at 3:1 or more', (mark, ground) => {
    expect(contrast(colour(t, mark), colour(t, ground))).toBeGreaterThanOrEqual(3);
  });
  it('and the amount and an outline on a hovered tile', () => {
    for(const mark of ['thing', 'ink-2', 'ink']) expect(contrast(colour(t, mark), wash(t)), mark).toBeGreaterThanOrEqual(3);
  });
});

describe('the page\'s colours', () => {
  it('are none of the three times\'', () => {
    const script = ['data', 'draw', 'markup', 'page', 'scenes'].map(f => read('src', 'english', 'quantity', `${f}.ts`)).join('');
    expect(ownStyle('english/quantity.html') + script).not.toMatch(/--(past|present|future)\b/);
  });

  it('are given by the classes of the shared style, which has each one the drawings use', () => {
    const used = new Set([...SCENE_IDS.flatMap(drawn), ...LEGEND.flatMap(c => c.keys.flatMap(k => elements(iconSvg(k.icon))))].flatMap(e => (e.at['class'] ?? '').split(' ')));
    for(const c of used) expect(styleOf('english/quantity.html'), c).toMatch(new RegExp(`\\.${c}[{ ,]`));
  });
});
