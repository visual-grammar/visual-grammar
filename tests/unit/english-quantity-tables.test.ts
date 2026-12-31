/* Every scene of english/quantity.html as it is drawn, part by part, against the tables of
   .ai/drawings/english-quantity.md: what is drawn, how many, what holds it, the line and its
   height, the words. The tables are read, both the scenes' and the ones that say what each
   shorthand is drawn as, and no number is copied from them. What a scene should be is made from
   the file alone and what it is from its SVG alone: the scenes' own data is asked for nothing but
   a phrase. The rules behind the numbers are in english-quantity-draw.test.ts. */
import { describe, expect, it } from 'vitest';
import { PAIRS, QUANTITY } from '../../src/english/quantity/data.ts';
import { sceneSvg } from '../../src/english/quantity/draw.ts';
import { SCENE_IDS, scene } from '../../src/english/quantity/scenes.ts';
import type { SceneId } from '../../src/english/quantity/scenes.ts';
import { read } from '../helpers/repo.ts';
import { styleOf } from '../helpers/topic.ts';

/* ---------- reading the file ---------- */
const FILE = read('.ai', 'drawings', 'english-quantity.md').replace(/\r\n/g, '\n').replaceAll('−', '-');
/** The same with every line end a space, for what is said in sentences. */
const SAID = FILE.replace(/\s+/g, ' ');
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map(c => c.trim());
/** The rows of every table that has this head. */
function rowsOf(head: string): string[][] {
  const found = FILE.split(`\n${head}\n`).slice(1);
  if(!found.length) throw new Error(`the file has no table ${head}`);
  return found.flatMap(t => (t.split(/\n(?!\|)/)[0] ?? '').split('\n').slice(1).map(cellsOf));
}
const codes = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map(m => m[1] ?? '');
const numbers = (s: string): number[] => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
/** The numbers a sentence gives in the places of a pattern. */
function given(text: string, pattern: RegExp): number[] {
  const m = pattern.exec(text);
  if(!m) throw new Error(`nothing in "${text}" is ${String(pattern)}`);
  return m.slice(1).flatMap(numbers);
}
const at = (list: readonly number[], i: number): number => list[i] ?? NaN;

const SHORTHAND = rowsOf('| Shorthand | Drawn as |');
/** How a shorthand is drawn, in the file's words. */
function how(name: string): string {
  /* most have a row; box is told of in the row of the open one */
  const row = [0, 1].flatMap(i => SHORTHAND.filter(r => codes(r[i] ?? '').some(c => c === name || c.startsWith(`${name} `))))[0];
  if(!row) throw new Error(`the file does not say how ${name} is drawn`);
  return row[1] ?? '';
}
/** What the table of the marks says a mark is. */
const markIs = (name: string): string => FILE.split('\n').map(cellsOf).find(r => r[0] === name)?.[1] ?? '';
const [FILLED = '', OUTLINED = ''] = /filled +(M[^Z]*Z)\noutline +(M[^Z]*Z)/.exec(FILE)?.slice(1).map(d => d.replace(/\n\s+/g, '')) ?? [];
/** The order things are painted in. */
const ORDER = (/\*\*Painted in this order\*\*: ([^.]*)\./.exec(SAID)?.[1] ?? '').split('; ');

/* ---------- what a scene should be ---------- */
/** One thing that is drawn, in words both sides write alike, and the layer it is painted in. */
interface Part { layer: string; is: string }
const eggAt = (x: number, y: number, turn: number, filled: boolean): Part => filled ? { layer: 'eggs and cake', is: `egg ${x} ${y}, turned ${turn}` } : { layer: 'outlines', is: `outlined egg ${x} ${y}, turned ${turn}` };
const slab = (n: readonly number[], corners: number): Part => ({ layer: 'tone', is: `slab of the tone ${n.join(' ')}, corners ${corners}` });
const lined = (layer: string, n: readonly number[], thick: number, corners: number, tone: boolean): Part => ({ layer, is: `line round ${n.join(' ')}, ${thick} thick, corners ${corners}${tone ? ', on the tone' : ''}` });
const walls = (n: readonly number[], thick: number): Part => ({ layer: 'walls and lids', is: `three sides ${n.join(' ')}, ${thick} thick` });
const sign = (text: string, x: number, y: number, high: number): Part => ({ layer: 'signs', is: `"${text}" at ${x}, baseline ${y}, ${high} high, weight ${at(given(SAID, /Signs are weight (\d+)/), 0)}` });
const drawnPath = (layer: string, cls: string, d: string, line = '', right = 0): Part => ({ layer, is: `path ${cls} ${d}${line}, moved ${right}` });
const stroke = (thick: number, more = ''): string => `, ${thick} thick${more}`;

/** The places of a tray, the bottom row first. */
function places(tray: string): [number, number][] {
  const [, xs = '', low = '', high = ''] = /Places at x ([\d., ]+) and y (\d+(?:\.\d+)?), then (\d+(?:\.\d+)?)/.exec(how(tray)) ?? [];
  return [low, high].flatMap(y => numbers(xs).map((x): [number, number] => [x, Number(y)]));
}
function heap(n: number, line: 'need' | 'expected'): Part[] {
  const turns = given(SAID, /eggs are turned by, in the same order, ([^a-z]* and -?\d+) degrees/);
  const rows = rowsOf('| Row | x, in order | y with `need` | y with `expected` |');
  const all = n === 3 ? codes(how('heap')).map(c => numbers(c)) : rows.flatMap(r => numbers(r[line === 'need' ? 2 : 3] ?? '').flatMap(y => numbers(r[1] ?? '').map(x => [x, y])));
  return all.slice(0, n).map((p, i) => eggAt(at(p, 0), at(p, 1), at(turns, i), true));
}
/** A box open at the top. */
const openBox = (x: number): Part => walls([x, ...numbers(codes(how('open'))[0] ?? '')], at(given(how('open'), /([\d.]+) thick/), 0));
const jug = (right: number): Part => drawnPath('walls and lids', 'ik-l', codes(how('jug')).join(''), stroke(at(given(how('jug'), /Lines (\d) thick, ends and joins round/), 0), ', ends round'), right);
const ask = (x: number, y: number): Part => sign('?', x, y, at(given(how('ask'), /"\?", (\d+) high/), 0));
/** The dashed line, by its class and its dashes. */
const dashes = (text: string): string => `, dashes ${given(text, /dashes (\d) and (\d)/).join(' ')}`;

/** The things a shorthand of the tables is drawn as. cell: all of its scene's; width: the scene's; right: how far its jug is moved. */
function partsOf(token: string, cell: readonly string[], width: number, right: number): Part[] {
  const [name = '', ...rest] = token.split(' '), n = rest.map(Number), text = name.startsWith('M') ? how('pick') : how(name), c = codes(text);
  if(name.startsWith('M')) return [drawnPath('ways', 'fr-l', token, stroke(at(given(text, /([\d.]+) thick/), 0), `${dashes(text)}, head arr-way`))];
  switch(name){
    case 'egg': case 'rest': return [eggAt(at(n, 0), at(n, 1), n[2] ?? 0, name === 'egg')];
    case 'loose': return c.flatMap(t => partsOf(t, cell, width, right));
    case 'heap': return heap(at(n, 0), cell.includes('need') ? 'need' : 'expected');
    case 'tray': case 'two': return [slab(numbers(c[0] ?? ''), at(given(text, /corners (\d+)/), 0)), ...places(name).map(([x, y], i) => eggAt(x, y, 0, i < at(n, 0)))];
    case 'open': return [openBox(at(n, 0))];
    case 'box': {
      const [a = NaN, b = NaN, d = NaN, floor = NaN, over = NaN] = given(text, /at x \+ (\d+), \+ (\d+), \+ (\d+) and y (\d+), then (\d+)/);
      return [openBox(at(n, 0)), ...[floor, over].flatMap(y => [a, b, d].map(x => eggAt(at(n, 0) + x, y, 0, rest[2] !== 'o'))).slice(0, at(n, 1))];
    }
    case 'closed': return [...c.slice(0, 2).map(b => lined('walls and lids', numbers(b), at(given(text, /a line (\d) thick/), 0), 0, true)), ...partsOf(c[2] ?? '', cell, width, right)];
    case 'ring': return [lined('line round and hops', n, at(given(text, /(\d) thick/), 0), at(given(text, /outer corners (\d+)/), 0), false)];
    case 'stamps': {
      const [r = NaN, down = NaN] = given(text, /a disc of radius ([\d.]+) in `--ink`, its centre ([\d.]+) under/);
      return places('tray').map(([x, y]) => ({ layer: 'the dots', is: `disc ik ${x} ${y + down}, radius ${r}` }));
    }
    case 'hops': return [drawnPath('line round and hops', 'ik-l', [...text.matchAll(/`([^`]+)`( five times)?/g)].map(m => (m[1] ?? '').repeat(m[2] ? 5 : 1)).join(''),
      stroke(at(given(markIs('Hops'), /One line ([\d.]+) thick/), 0), ', head arr-hop'))];
    case 'pick': { const [x = NaN, y = NaN, high = NaN] = given(text, /"1" at x (\d+), baseline (\d+), (\d+) high/); return [sign('1', x, y, high)]; }
    case 'cake': {
      const [x = NaN, y = NaN, r = NaN] = given(text, /centre \((\d+), (\d+)\), radius (\d+)/), [, angles = '', thick = ''] = /at ([\d., and]+) degrees, (\d) thick, in `--surface`/.exec(text) ?? [];
      return [{ layer: 'eggs and cake', is: `disc th ${x} ${y}, radius ${r}` }, ...numbers(angles).map(a => ({ layer: 'eggs and cake', is: `cut through ${x} ${y} at ${a}, ${2 * r} long, ${thick} thick` }))];
    }
    case 'half-cake': return [drawnPath('eggs and cake', 'th', c[0] ?? ''), drawnPath('outlines', 'fr-l', c[1] ?? '', stroke(at(given(markIs('Outlined egg'), /a line ([\d.]+) thick/), 0)))];
    case 'jug': return [jug(right)];
    case 'milk': return [drawnPath('milk', 'th', (c[0] ?? '').replaceAll('y', rest[0] ?? ''), '', right)];
    case 'was': {
      const [x = NaN, w = NaN, floor = NaN] = given(c[0] ?? '', /^(\d+) y (\d+) \((\d+) - y\)$/), [thick = NaN, corners = NaN] = given(text, /line ([\d.]+) inside, the two lower corners (\d)/);
      return [{ layer: 'outlines', is: `outlined milk ${x} ${at(n, 0)} ${w} ${floor - at(n, 0)}, ${thick} thick, lower corners ${corners}, moved ${right}` }];
    }
    case 'spill': return [drawnPath('milk', 'th', c[0] ?? ''), drawnPath('the stream of `spill`', 'th-l', c[1] ?? '', stroke(at(given(text, /a line (\d) thick/), 0))),
      { layer: 'the stream of `spill`', is: `block th ${c[2] ?? ''}, corners ${at(given(text, /corners ([\d.]+)$/), 0)}` }];
    case 'closed-jug': return [jug(0), drawnPath('tone', 'tn', c[1] ?? ''), lined('walls and lids', numbers(c[2] ?? ''), at(given(how('closed'), /a line (\d) thick/), 0), 0, true), ...partsOf(c[3] ?? '', cell, width, right)];
    case 'glass': {
      const [thick = NaN, w = NaN, h = NaN, mw = NaN, mh = NaN] = given(text, /Three sides, (\d) thick, (\d+) by (\d+); milk (\d+) by (\d+) on its floor/);
      return [walls([at(n, 0), at(n, 1), w, h], thick), { layer: 'milk', is: `block th ${at(n, 0) + (w - mw) / 2} ${at(n, 1) + h - thick - mh} ${mw} ${mh}, corners 0` }];
    }
    case 'zero': {
      const [top = NaN, foot = NaN, x = NaN, y = NaN, high = NaN] = given(text, /across the scene, y (\d+) to (\d+); "0" centred at x (\d+), baseline (\d+), (\d+) high/);
      return [{ layer: 'yardsticks', is: `block ik 0 ${top} ${width} ${foot - top}, corners 0` }, sign('0', x, y, high)];
    }
    case 'need': { const [top = NaN, foot = NaN] = given(text, /across the scene, y (\d+) to (\d+)/); return [{ layer: 'yardsticks', is: `block ik 0 ${top} ${width} ${foot - top}, corners 0` }]; }
    case 'expected': { const [top = NaN, foot = NaN] = given(text, /Across the scene, y ([\d.]+) to ([\d.]+)/); return [drawnPath('yardsticks', 'ik-l', `M0 ${(top + foot) / 2}H${width}`, stroke(foot - top, dashes(text)))]; }
    /* the file says "centred on (x, y)": it is, sideways; y is where the sign stands, as for the other signs */
    case 'ask': return [ask(at(n, 0), at(n, 1))];
    case 'count': { const [a = NaN, b = NaN, d = NaN, y = NaN, high = NaN] = given(text, /at x ([\d.]+), ([\d.]+), ([\d.]+), baseline (\d+), (\d+) high/); return [a, b, d].map((x, i) => sign(String(i + 1), x, y, high)); }
    default: throw new Error(`the tables have no ${token}`);
  }
}
/** A cell of the scenes' tables as shorthand, one for each mark. */
function tokens(cell: string): string[] {
  const nth = ['first', 'second', 'third', 'fourth', 'fifth'];
  const some = /^At x ([\d., ]+), y (\d+): `egg` the ([a-z, ]+), `rest` the others$/.exec(cell);
  if(some) return numbers(some[1] ?? '').map((x, i) => `${(some[3] ?? '').split(/, | and /).includes(nth[i] ?? '') ? 'egg' : 'rest'} ${x} ${some[2] ?? ''}`);
  const row = /`(\w+)` at x ([\d., ]+), y ([\d.]+)/.exec(cell);
  return [...(row ? numbers(row[2] ?? '').map(x => `${row[1] ?? ''} ${x} ${row[3] ?? ''}`) : []), ...codes(row ? cell.replace(row[0], '') : cell)];
}
function shouldBe(cell: string, width: number): Part[] {
  const all = tokens(cell), [apart = NaN] = given(SHORTHAND.find(r => (r[0] ?? '').includes('`jug r`'))?.[1] ?? '', /the right one moved (\d+)/);
  let right = 0;
  return all.flatMap(t => {
    if(t.startsWith('jug')) right = t === 'jug r' ? apart : 0;
    return partsOf(t, all, width, right);
  });
}

/* ---------- what a scene is ---------- */
interface El { tag: string; at: Record<string, string>; text: string }
const elements = (svg: string): El[] => [...svg.matchAll(/<(rect|path|circle|text)\s([^>]*?)\/?>([^<]*)/g)].map(m => ({
  tag: m[1] ?? '', text: m[3] ?? '', at: Object.fromEntries([...(m[2] ?? '').matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1] ?? '', a[2] ?? ''])),
}));
const STYLE = styleOf('english/quantity.html');
/** What the page's style gives the class of a sign. */
const styled = (cls: string, what: string): number => Number(new RegExp(`${cls.replaceAll('.', '\\.')}\\{[^}]*${what}:(\\d+)`).exec(STYLE)?.[1]);
/** An element of a drawing in the words of a part: outer edges, places, and the look it has by its class. */
function read1(e: El): string {
  const cls = e.at['class'] ?? '', n = (k: string): number => Number(e.at[k] ?? 0), thick = n('stroke-width'), d = e.at['d'] ?? '';
  const [mx = 0, my = 0] = numbers(/translate\(([^)]*)\)/.exec(e.at['transform'] ?? '')?.[1] ?? ''), turn = Number(/rotate\((-?[\d.]+)/.exec(e.at['transform'] ?? '')?.[1] ?? 0);
  if(e.tag === 'text') return `"${e.text}" at ${n('x')}, baseline ${n('y')}, ${cls.includes('one') ? styled('.lb.one', 'font-size') : cls.includes('ask') ? styled('.lb.ask', 'font-size') : styled('.lb', 'font-size')} high, weight ${cls.includes('lb-w') ? styled('.lb-w', 'font-weight') : styled('.lb', 'font-weight')}`;
  if(e.tag === 'circle') return `disc ${cls} ${n('cx')} ${n('cy')}, radius ${n('r')}`;
  if(e.tag === 'rect'){
    const box = [n('x') - thick / 2, n('y') - thick / 2, n('width') + thick, n('height') + thick].join(' ');
    if(cls === 'sf') return `cut through ${n('x') + n('width') / 2} ${n('y') + n('height') / 2} at ${turn}, ${n('width')} long, ${n('height')} thick`;
    if(cls === 'tn') return `slab of the tone ${box}, corners ${n('rx')}`;
    return thick ? `line round ${box}, ${thick} thick, corners ${e.at['rx'] === undefined ? 0 : n('rx') + thick / 2}${cls === 'ik-l tn' ? ', on the tone' : cls === 'ik-l' ? '' : `, in ${cls}`}` : `block ${cls} ${box}, corners ${n('rx')}`;
  }
  if(d === FILLED && cls === 'th') return `egg ${mx} ${my}, turned ${turn}`;
  if(d === OUTLINED && cls === 'fr-l' && thick === at(given(markIs('Outlined egg'), /a line ([\d.]+) thick/), 0)) return `outlined egg ${mx} ${my}, turned ${turn}`;
  const three = cls === 'ik-l' ? /^M([\d.]+) ([\d.]+)V([\d.]+)H([\d.]+)V([\d.]+)$/.exec(d)?.slice(1).map(Number) : undefined;
  if(three && at(three, 1) === at(three, 4)) return `three sides ${at(three, 0) - thick / 2} ${at(three, 1)} ${at(three, 3) - at(three, 0) + thick} ${at(three, 2) - at(three, 1) + thick / 2}, ${thick} thick`;
  const was = /^M([\d.]+) ([\d.]+)H([\d.]+)V([\d.]+)a([\d.]+) \5 0 0 1-\5 \5H([\d.]+)a\5 \5 0 0 1-\5-\5Z$/.exec(d)?.slice(1).map(Number);
  if(was && cls === 'fr-l'){
    const h = thick / 2, r = at(was, 4);
    if(at(was, 5) !== at(was, 0) + r) return `a crooked outline ${d}`;
    return `outlined milk ${at(was, 0) - h} ${at(was, 1) - h} ${at(was, 2) - at(was, 0) + thick} ${at(was, 3) + r - at(was, 1) + thick}, ${thick} thick, lower corners ${r + h}, moved ${mx}`;
  }
  const dash = e.at['stroke-dasharray'], head = /#([\w-]+)/.exec(e.at['marker-end'] ?? '')?.[1];
  return `path ${cls} ${d}${thick ? `, ${thick} thick` : ''}${dash === undefined ? '' : `, dashes ${dash}`}${head === undefined ? '' : `, head ${head}`}${e.at['stroke-linecap'] === 'round' ? ', ends round' : ''}, moved ${mx}`;
}
const is = (id: SceneId): string[] => elements(sceneSvg(scene(id))).map(read1);
const boxOf = (id: SceneId): string => /viewBox="([^"]*)"/.exec(sceneSvg(scene(id)))?.[1] ?? '';

/* ---------- the scenes of the tables ---------- */
const VIEWS = rowsOf('| Scene | `viewBox` |').map(r => codes(r[1] ?? '')[0] ?? '');
const [WIDE = '', NARROW = '', LINE = ''] = VIEWS;
interface Row { id: SceneId; phrase: string; cell: string; fill: string; box: string }
const WORDS = rowsOf('| Word | Phrase | Eggs | Fill | Milk |');
/** The cell of a word, or the one of the word it is drawn as. */
function cellOf(row: readonly string[], column: 2 | 4): string {
  const as = /^As \*(.+)\*$/.exec(row[column] ?? '')?.[1];
  return as === undefined ? row[column] ?? '' : WORDS.find(r => r[0] === as)?.[column] ?? '';
}
const ofWords: Row[] = WORDS.flatMap(row => {
  const [name = '', card] = (row[0] ?? '').split(', *'), word = QUANTITY.find(w => w.word === name)?.id ?? 'no such card', phrases = (row[1] ?? '').split('; ');
  const one = (column: 2 | 4, kind: string): Row[] => {
    const cell = cellOf(row, column);
    if(!cell || cell === '–') return [];
    return [{ id: `${word}.${cell.includes('cake') ? 'cake' : card === undefined ? kind : 'which'}` as SceneId, phrase: phrases.shift() ?? 'no phrase', cell, fill: column === 2 ? row[3] ?? '' : '', box: column === 2 || cell.includes('jug r') ? WIDE : NARROW }];
  };
  return [...one(2, 'eggs'), ...one(4, 'milk')];
});
const others: Row[] = rowsOf('| Scene | Phrase | Marks | Where |').map(r => ({ id: (codes(r[0] ?? '')[0] ?? '') as SceneId, phrase: r[1] ?? '', cell: r[2] ?? '', fill: '' })).filter(r => !r.id.endsWith('*'))
  .map(r => ({ ...r, box: /`jug`|`glass \d/.test(r.cell) ? NARROW : WIDE }));
const TABLES = [...ofWords, ...others];
const lines = rowsOf('| Words | Marks | First step | The number is |').map((r, i): [SceneId, string[]] => [SCENE_IDS.filter(id => id.startsWith('x.number.'))[i] ?? ('no such line' as SceneId), r]);

describe('the tables of the drawings\' file', () => {
  it('say how every scene of the page is drawn, each once', () => {
    expect([...TABLES.map(r => r.id), ...lines.map(l => l[0])].sort()).toEqual([...SCENE_IDS].sort());
    expect(ORDER).toHaveLength(11);
    expect([FILLED, OUTLINED].map(d => d.length > 80)).toEqual([true, true]);
  });
});

describe('a scene is drawn as its row says', () => {
  it.each(TABLES.map(r => [r.id, r] as const))('%s: each part and no other, in its box, painted in the file\'s order, under its phrase', (id, row) => {
    const should = shouldBe(row.cell, numbers(row.box)[2] ?? NaN), parts = is(id);
    expect(should.length).toBeGreaterThan(0);
    expect(should.map(p => p.is).join()).not.toMatch(/NaN|undefined/);
    expect([...parts].sort()).toEqual(should.map(p => p.is).sort());
    expect([boxOf(id), scene(id).phrase]).toEqual([row.box, row.phrase]);
    const layers = parts.map(p => ORDER.indexOf(should.find(s => s.is === p)?.layer ?? ''));
    expect(layers, 'a later layer lies over an earlier one').toEqual([...layers].sort((a, b) => a - b));
    expect(layers).not.toContain(-1);
    if(/^\d/.test(row.fill)) expect(`${parts.filter(p => p.startsWith('egg ')).length}; ${parts.filter(p => p.startsWith('outlined egg ')).length}`, 'filled; outlined').toBe(row.fill);
  });
});

describe('a number line is drawn as its row says', () => {
  const [axisY = NaN, axisFrom = NaN, axisTo = NaN] = given(SAID, /An axis at y (\d+), x (\d+) to (\d+)/);
  const [stepW = NaN, stepH = NaN, every = NaN, , lastStep = NaN] = given(SAID, /steps (\d) wide and (\d) high every (\d) units from the number, x (\d+) to (\d+)/);
  it.each(lines)('%s: the number, the stretch and its ends, the example, the steps, and whether the number is in', (id, [words = '', marks = '', first = '', numberIs = '']) => {
    const all = elements(sceneSvg(scene(id))), of = (tag: string, cls: string): El[] => all.filter(e => e.tag === tag && e.at['class'] === cls), n = (e: El | undefined, k: string): number => Number(e?.at[k]);
    const middle = (e: El): number => n(e, 'x') + n(e, 'width') / 2;
    const ticks = of('rect', 'ik').map((e, i) => { const name = of('text', 'lb')[i]; expect([n(e, 'y') + n(e, 'height') / 2, n(name, 'x')], id).toEqual([axisY, middle(e)]); return `tick ${middle(e)} "${name?.text ?? ''}"`; });
    /* a stated end turns down to the line, and one that is not breaks up into pieces beyond it */
    const spans = of('path', 'fr-l').map(e => {
      const [, a = '', left, b = '', right] = /^M([\d.]+) [\d.]+(V[\d.]+)?H([\d.]+)(V[\d.]+)?$/.exec(e.at['d'] ?? '') ?? [], bits = of('rect', 'fr').map(middle);
      expect([bits.filter(x => x < Number(a)).length, bits.filter(x => x > Number(b)).length], `${id}: pieces beyond an end`).toEqual([left === undefined ? 2 : 0, right === undefined ? 2 : 0]);
      const ends = `${left === undefined ? '<' : ''}${right === undefined ? '>' : ''}`;
      return `span ${a} ${b}${ends ? ` ${ends}` : ''}`;
    });
    const balls = of('circle', 'th').map(e => `ball ${n(e, 'cx')} ${n(e, 'cy')}`);
    expect([...ticks, ...spans, ...balls].sort()).toEqual(codes(marks).sort());
    expect([scene(id).phrase, boxOf(id)]).toEqual([words, LINE]);

    const steps = of('rect', 'ax'), [x0 = NaN, starts = NaN] = numbers(first), [tick = NaN, name = NaN] = numbers(ticks[0] ?? '');
    expect(steps.map(e => [middle(e), n(e, 'y') + n(e, 'height') / 2, n(e, 'width'), n(e, 'height')])).toEqual(
      Array.from({ length: Math.floor((lastStep - x0) / every) + 1 }, (_, i) => [x0 + i * every, axisY, stepW, stepH]));
    expect(name - (tick - x0) / every, 'the number the first step stands for').toBe(starts);
    /* where zero is in the frame, the axis begins there */
    expect(of('path', 'ax-l').map(e => numbers(e.at['d'] ?? '').slice(0, 2))).toEqual([[starts === 0 ? x0 : axisFrom, axisY]]);
    expect(of('path', 'ax').map(e => numbers(e.at['d'] ?? '').slice(0, 2))).toEqual([[axisTo, axisY]]);
    const [from = NaN, to = NaN] = numbers(spans[0] ?? '');
    for(const t of ticks) expect(at(numbers(t), 0) >= from && at(numbers(t), 0) <= to, `${id}: the number is in`).toBe(/\bin\b/.test(numberIs));
  });
});

describe('the pairs', () => {
  it('have the figures their table gives them, under the words it gives them', () => {
    /* two titles changed after that table was written (the linguist, 2026-12-31, 66) */
    const NOW: Record<string, string> = { 'some, any (which)': 'some of, any of', 'Two, or three and more': 'Two, or three or more' };
    const first = (word: string): SceneId | undefined => QUANTITY.find(w => w.id === word.replaceAll(' ', '-'))?.drawn[0]?.scene;
    const should = rowsOf('| Set | Figures |').flatMap(([sets = '', cell = '']) => {
      const names = sets.split('; '), each = names.length === 1 || !cell.includes(';') ? names.map(() => cell) : cell.split('; ');
      return names.map((name, i): [string, [SceneId | undefined, string | undefined][]] => [NOW[name] ?? name, each[i]?.startsWith('The three') ? name.split(', ').map(w => [first(w), undefined])
        : [...(each[i] ?? '').matchAll(/`([^`]+)`|\*([^*]+)\*(, whichever)?(?: for "([^"]+)")?/g)].map(m => [m[1] === undefined ? m[3] ? 'any.which' : first(m[2] ?? '') : m[1] as SceneId, m[4]])]);
    });
    expect(should).toHaveLength(PAIRS.length);
    expect(Object.fromEntries(PAIRS.map(p => [p.words, p.figures.map(f => [f.scene, f.words])]))).toEqual(Object.fromEntries(should));
  });
});
