/* The data of english/prepositions.html: that it is whole and agrees with itself.
   These tests do not judge the English; they catch a slip of the hand. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BREAKS, FIRST, FIRST_KEYS, GROUPS, IDEAS, LEGEND, MAP_COLUMNS, MAP_ROWS, PAIRS, PREPOSITIONS, USES, VARIETIES, WORDS, says } from '../../src/english/prepositions/data.ts';
import type { Preposition } from '../../src/english/prepositions/data.ts';
import { SCENE_IDS, TIME_LINE, sameAs, scene } from '../../src/english/prepositions/scenes.ts';
import type { SceneId, Use } from '../../src/english/prepositions/scenes.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/prepositions.html'), 'utf8');

/** The text of a string with its tags taken out. */
const textOf = (s: string): string => s.replace(/<[^<>]*>/g, '');

/** Fails unless the string's HTML is only <b>, <s> and links within the page, closed and not one inside another. */
function expectMarkup(s: string): void {
  let open: string | null = null;
  for(const m of s.matchAll(/<(\/?)([^<>]*)>/g)){
    const raw = m[0], close = m[1] === '/', name = (m[2] ?? '').split(' ')[0] ?? '';
    if(close){
      expect(open, `${raw} closes nothing in: ${s}`).toBe(name);
      open = null;
    } else {
      expect(raw, `in: ${s}`).toMatch(/^<(b|s|a href="#[a-z-]+")>$/);
      expect(open, `${raw} opens inside another tag in: ${s}`).toBeNull();
      open = name;
    }
  }
  expect(open, `a tag is left open in: ${s}`).toBeNull();
  expect(textOf(s), `a stray < > or & in: ${s}`).not.toMatch(/[<>&]/);
}

const usesOf = (p: Preposition): Use[] => USES.filter(u => p.scenes.some(id => scene(id).use === u));
/** The times and amounts written in a scene, now aside. */
const namesIn = (id: SceneId): string[] => scene(id).marks.flatMap(m => 'name' in m && m.k !== 'now' ? [m.name] : 'amount' in m ? [m.amount] : []);
const words = (ps: readonly Preposition[]): string[] => ps.map(p => p.word);

/** Every string of the data that may carry markup, and every one that may not. */
const RICH = [
  ...PREPOSITIONS.flatMap(p => [p.relation, ...p.examples.map(e => e.text), ...p.oftenWith, ...p.traps, ...p.also]),
  ...PAIRS.flatMap(p => [p.difference, p.both ?? '', p.note ?? '', ...(p.compare ?? []), ...(p.figures ?? []).map(f => f.text)]),
  ...IDEAS.flatMap(i => [i.place.phrase, i.time.phrase, i.under ?? '']), ...[...BREAKS.time, ...BREAKS.place].map(b => b.text),
  ...VARIETIES.flatMap(v => [v.british, v.american]),
];
const PLAIN = [
  ...PREPOSITIONS.flatMap(p => [p.word, p.seenAs, p.caption]), ...GROUPS.map(g => g.name), ...FIRST.map(f => f.word),
  ...[...FIRST_KEYS, ...LEGEND.flatMap(c => c.keys)].flatMap(k => [k.name, k.means]), ...LEGEND.map(c => c.name),
  ...MAP_COLUMNS.flatMap(c => [c.ask, c.part ?? '']), ...MAP_ROWS.flatMap(r => [r.seenAs, ...r.cells.flat().map(w => w.word)]),
  ...PAIRS.flatMap(p => [p.words, ...(p.figures ?? []).map(f => f.words)]), ...IDEAS.map(i => i.name),
  ...[...BREAKS.time, ...BREAKS.place].map(b => b.name), ...VARIETIES.map(v => v.name),
  ...SCENE_IDS.flatMap(id => [scene(id).phrase, says(id)]), TIME_LINE.says,
];

describe('the forty', () => {
  it('are forty, each once, in seven groups of 5, 4, 7, 3, 7, 7 and 7', () => {
    expect(PREPOSITIONS).toHaveLength(40);
    expect(new Set(words(PREPOSITIONS)).size).toBe(40);
    expect(GROUPS.map(g => PREPOSITIONS.filter(p => p.group === g.id).length)).toEqual([5, 4, 7, 3, 7, 7, 7]);
  });

  it('stand in the order of their groups, so that a group is one run', () => {
    expect(PREPOSITIONS.map(p => p.group)).toEqual(GROUPS.flatMap(g => PREPOSITIONS.filter(p => p.group === g.id).map(() => g.id)));
  });

  it('have the word, its spaces made hyphens, as the id of the card', () => {
    for(const p of PREPOSITIONS) expect(p.id).toBe(p.word.replaceAll(' ', '-'));
  });

  it('take no id that the page or a group uses', () => {
    const taken = [...[...PAGE.matchAll(/\sid="([^"]+)"/g)].map(m => m[1] ?? ''), ...GROUPS.map(g => g.id)];
    expect(new Set(taken).size).toBe(taken.length);
    expect(PREPOSITIONS.map(p => p.id).filter(id => taken.includes(id))).toEqual([]);
  });

  it.each(PREPOSITIONS.map(p => [p.word, p] as const))('%s has every field, and none is empty', (_word, p) => {
    for(const s of [p.seenAs, p.relation, p.caption]) expect(textOf(s).trim()).not.toBe('');
    expect(p.caption).toMatch(/^[A-Z].*\.$/);
    expect(p.relation).toMatch(/^[A-Z].*\.$/);
    expect(p.examples.length, 'examples').toBeGreaterThanOrEqual(3);
    expect(p.oftenWith.length, 'often with').toBeGreaterThanOrEqual(4);
    expect(p.traps.length, 'traps').toBeGreaterThanOrEqual(1);
    expect(new Set(p.oftenWith).size, 'no word twice').toBe(p.oftenWith.length);
    expect(p.scenes, 'the drawing at the glance is on the card').toContain(p.glance);
  });

  it('name the preposition itself in every example of it, in bold', () => {
    /* the clock's hour, a phrase struck beside it and a word that stands in its place are said in the traps, not here */
    for(const p of PREPOSITIONS) for(const e of p.examples) expect(e.text.toLowerCase(), `${p.word}: ${e.text}`).toMatch(new RegExp(`<b>${p.word}( to| until)?</b>`));
  });

  it('are drawn in the order place, movement, time, and explained in it', () => {
    const inOrder = (uses: Use[]): boolean => uses.every((u, i) => i === 0 || USES.indexOf(uses[i - 1] ?? 'place') <= USES.indexOf(u));
    for(const p of PREPOSITIONS){
      expect(inOrder(p.scenes.map(id => scene(id).use)), p.word).toBe(true);
      expect(inOrder(p.examples.map(e => e.use)), p.word).toBe(true);
    }
  });

  it('have an example for each use that is drawn, and draw each use that has one, time in nine cards aside', () => {
    for(const p of PREPOSITIONS){
      const said = USES.filter(u => p.examples.some(e => e.use === u));
      expect(said.filter(u => u !== 'time' || !WITHOUT_A_TIME_SCENE.includes(p.word)), p.word).toEqual(usesOf(p));
    }
  });
});

/* The uses of the brief's table (§ The forty): 23 with a time that is drawn, 17 without. */
const NONE_IN_EVERYDAY_ENGLISH = ['above', 'below', 'beside', 'next to', 'among', 'opposite', 'onto', 'along'];
const WITHOUT_A_TIME_SCENE = ['under', 'against', 'in front of', 'behind', 'out of', 'off', 'across', 'up', 'down'];
describe('time', () => {
  it('is drawn on 23 cards', () => {
    expect(PREPOSITIONS.filter(p => usesOf(p).includes('time'))).toHaveLength(23);
  });

  it('is not in everyday English for eight, which have no example of it', () => {
    expect(words(PREPOSITIONS.filter(p => !p.examples.some(e => e.use === 'time')))).toEqual(NONE_IN_EVERYDAY_ENGLISH);
    expect(`${WORDS.use.time}: ${WORDS.noTime}`).toBe('Time: None in everyday English.');
  });

  it('is said in words and not drawn for nine', () => {
    expect(words(PREPOSITIONS.filter(p => !usesOf(p).includes('time') && p.examples.some(e => e.use === 'time')))).toEqual(WITHOUT_A_TIME_SCENE);
  });
});

describe('the uses drawn on each card', () => {
  const P: Use[] = ['place'], M: Use[] = ['movement'], T: Use[] = ['time'];
  const TABLE: Record<string, Use[]> = {
    at: [...P, ...M, ...T], on: [...P, ...M, ...T], in: [...P, ...M, ...T], inside: [...P, ...M, ...T], outside: [...P, ...M, ...T],
    over: [...P, ...M, ...T], above: [...P, ...M], under: [...P, ...M], below: [...P, ...M],
    near: [...P, ...M, ...T], by: [...P, ...M, ...T], beside: [...P, ...M], 'next to': [...P, ...M], against: [...P, ...M], between: [...P, ...M, ...T], among: [...P, ...M],
    'in front of': [...P, ...M], behind: [...P, ...M], opposite: P,
    from: [...P, ...M, ...T], to: [...P, ...M, ...T], towards: [...P, ...M, ...T], into: [...M, ...T], 'out of': [...P, ...M], onto: M, off: [...P, ...M],
    across: [...P, ...M], through: [...P, ...M, ...T], along: [...P, ...M], around: [...P, ...M, ...T], past: [...P, ...M, ...T], up: [...P, ...M], down: [...P, ...M],
    since: T, for: [...M, ...T], during: T, until: [...P, ...T], before: [...P, ...T], after: [...P, ...M, ...T], within: [...P, ...T],
  };
  it('are those of the brief\'s table', () => {
    expect(Object.fromEntries(PREPOSITIONS.map(p => [p.word, usesOf(p)]))).toEqual(TABLE);
  });
});

describe('the scenes', () => {
  it('say their use in their name: .p place, .m movement, .t time', () => {
    for(const id of SCENE_IDS){
      const kind = /^[a-z-]+\.([pmt])\d?$/.exec(id)?.[1];
      if(id.startsWith('x.')) continue;
      expect({ p: 'place', m: 'movement', t: 'time' }[kind ?? ''], id).toBe(scene(id).use);
    }
  });

  it('take their marks from a scene that is there and has its own, where they have none', () => {
    const SHARED: [SceneId, SceneId][] = [['on.m', 'onto.m'], ['in.m', 'into.m'], ['by.m', 'past.m'], ['beside.p', 'by.p'], ['past.p', 'after.p'], ['up.m2', 'x.along-road'], ['down.m2', 'x.along-road']];
    expect(SCENE_IDS.flatMap(id => { const o = sameAs(id); return o ? [[id, o]] : []; })).toEqual(SHARED);
    for(const [id, other] of SHARED){
      expect(sameAs(other), other).toBeUndefined();
      expect(scene(id).marks, `${id} is ${other}, not a copy`).toBe(scene(other).marks);
      expect(scene(id).use, id).toBe(scene(other).use);
    }
  });

  it('have marks and a phrase each, and are all on the page', () => {
    const used = new Set<SceneId>([...PREPOSITIONS.flatMap(p => p.scenes), ...PAIRS.flatMap(p => (p.figures ?? []).map(f => f.scene)),
      ...IDEAS.flatMap(i => [i.place.scene, i.time.scene]), ...FIRST.map(f => f.scene), ...MAP_ROWS.flatMap(r => r.cells.flat().map(w => w.scene))]);
    for(const id of SCENE_IDS){
      expect(scene(id).marks.length, id).toBeGreaterThan(0);
      expect(scene(id).phrase.trim(), id).not.toBe('');
      expect(used.has(id), `${id} is drawn somewhere`).toBe(true);
    }
    expect(used.size).toBe(SCENE_IDS.length);
  });

  it('belong to the card of their word, and no card has one twice', () => {
    for(const p of PREPOSITIONS){
      expect(p.scenes.filter(id => !id.startsWith(`${p.id}.`)), p.word).toEqual([]);
      expect(p.scenes, p.word).toEqual(SCENE_IDS.filter(id => id.startsWith(`${p.id}.`)));
    }
  });

  it('say the verb where it is the verb that moves the thing: arriving at, put on, in and next to', () => {
    expect((['at.m', 'on.m', 'in.m', 'next-to.m'] as const).map(id => scene(id).phrase))
      .toEqual(['arriving at the edge', 'put on the box', 'put in the box', 'put next to the first box']);
  });

  it('show now only where the word needs it: since, and ten minutes counted from now', () => {
    expect(SCENE_IDS.filter(id => scene(id).marks.some(m => m.k === 'now'))).toEqual(['in.t2', 'since.t', 'x.within-ten']);
  });
});

describe('what a scene says', () => {
  it('is a whole sentence for every scene', () => {
    for(const id of SCENE_IDS) expect(says(id), id).toMatch(/^[A-Z][^<>"]*\.$/);
  });

  it('is the caption where the scene stands at the glance', () => {
    for(const p of PREPOSITIONS) expect(says(p.glance), p.word).toBe(p.caption);
  });

  it('is its own sentence where it has one, and else is made from its phrase', () => {
    expect(says('at.m')).toBe('The ball arrives at the edge.');
    expect(says('outside.t')).toBe('It happens before or after office hours, not in them.');
    expect(says('to.p')).toBe('The ball is to the left of the box.');
    expect(says('under.m')).toBe('The ball goes under the box.');
    expect(says('at.t')).toBe('It happens at six.');
    expect(says('to.t')).toBe('It lasts from two to four.');
  });

  it('names the same times and amounts as the drawing does', () => {
    for(const id of SCENE_IDS){
      const names = namesIn(id);
      for(const n of names) expect(`${scene(id).phrase} ${says(id)}`, `${id}: ${n}`).toContain(n);
    }
  });
});

describe('the first drawing', () => {
  it('has twelve words, eight of place and four of movement, in the brief\'s order, each drawn by a scene of its card', () => {
    expect(FIRST.map(f => f.word)).toEqual(['on', 'in', 'under', 'over', 'next to', 'behind', 'in front of', 'between', 'to', 'into', 'out of', 'through']);
    expect(FIRST.map(f => scene(f.scene).use)).toEqual([...Array<Use>(8).fill('place'), ...Array<Use>(4).fill('movement')]);
    for(const f of FIRST) expect(PREPOSITIONS.find(p => p.word === f.word)?.scenes, f.word).toContain(f.scene);
    expect(new Set(FIRST.map(f => scene(f.scene).marks)).size, 'no two alike').toBe(12);
  });

  it('has one line of time under it, with five words round one point, and now', () => {
    expect([...TIME_LINE.balls, ...TIME_LINE.bars].map(b => b.name)).toEqual(['before', 'at', 'after', 'until', 'since']);
    expect(TIME_LINE.balls[0].x).toBeLessThan(TIME_LINE.tick.x);
    expect(TIME_LINE.balls[1].x).toBe(TIME_LINE.tick.x);
    expect(TIME_LINE.balls[2].x).toBeGreaterThan(TIME_LINE.tick.x);
    /* until stops at the point's near side, since starts at its far side and reaches now */
    expect([TIME_LINE.bars[0].b, TIME_LINE.bars[1].a]).toEqual([TIME_LINE.tick.x - 1.25, TIME_LINE.tick.x + 1.25]);
    expect(TIME_LINE.bars[1].b).toBe(TIME_LINE.now.x);
  });

  it('explains its five marks, the thing and the landmark by name', () => {
    expect(FIRST_KEYS.map(k => k.name)).toEqual(['Ball', 'Box, wall or pipe', 'Arrow', 'Ring', 'Bar']);
    expect(FIRST_KEYS[0]?.means).toMatch(/^the thing: /);
    expect(FIRST_KEYS[1]?.means).toMatch(/^the landmark: /);
  });
});

describe('the legend', () => {
  it('has three clusters by colour, of four, eight and five marks, no mark and no name twice', () => {
    expect(LEGEND.map(c => c.keys.length)).toEqual([4, 8, 5]);
    const keys = LEGEND.flatMap(c => c.keys);
    expect(new Set(keys.map(k => k.icon)).size).toBe(17);
    expect(new Set(keys.map(k => k.name)).size).toBe(17);
    for(const k of keys) expect(k.means.trim(), k.name).not.toBe('');
  });
});

describe('the map', () => {
  it('has five questions, three ways to see a landmark and seventeen words, each leading to its card and drawn by one of its scenes, but from, whose own ends at a goal', () => {
    expect(MAP_COLUMNS.map(c => c.ask)).toEqual(['Where?', 'Where to?', 'Where from?', 'Which way?', 'When?']);
    expect(MAP_ROWS).toHaveLength(3);
    for(const r of MAP_ROWS) expect(r.cells, r.seenAs).toHaveLength(MAP_COLUMNS.length);
    const all = MAP_ROWS.flatMap(r => r.cells.flat());
    expect(all).toHaveLength(17);
    for(const w of all.filter(m => m.word !== 'from')) expect(PREPOSITIONS.find(p => p.id === w.to)?.scenes, w.word).toContain(w.scene);
    /* the word alone states no goal, so no ring (the language review, 9) */
    expect(all.find(m => m.word === 'from')).toEqual({ word: 'from', to: 'from', scene: 'x.from-open' });
    expect(scene('x.from-open').marks.some(m => m.k === 'ring')).toBe(false);
  });

  it('puts under each question a scene that answers it', () => {
    const uses: Use[] = ['place', 'movement', 'movement', 'movement', 'time'];
    for(const r of MAP_ROWS) r.cells.forEach((c, i) => { for(const w of c) expect(scene(w.scene).use, w.word).toBe(uses[i]); });
  });
});

describe('the sets that are confused', () => {
  it('are twenty-six, each with something to compare', () => {
    expect(PAIRS).toHaveLength(26);
    expect(new Set(PAIRS.map(p => p.words)).size).toBe(26);
    for(const p of PAIRS){
      expect((p.figures ?? p.compare ?? []).length, p.words).toBeGreaterThanOrEqual(2);
      expect(!!p.figures && !!p.compare, `${p.words}: drawn or in words, not both`).toBe(false);
    }
  });

  it('are drawn, but for four that stand in words alone', () => {
    expect(PAIRS.filter(p => !p.figures).map(p => p.words)).toEqual(['to, at, in after get and arrive', 'not … by, not … until', 'in, after', 'on time, in time']);
  });

  it('have three figures only in the four sets of three', () => {
    expect(PAIRS.filter(p => p.figures?.length === 3).map(p => p.words)).toEqual(['at, on, in: place', 'at, on, in: time', 'near, by, next to, beside', 'from, out of, off']);
    expect(PAIRS.filter(p => (p.figures?.length ?? 0) > 3)).toEqual([]);
  });

  it('show different drawings within a set, and name in each sentence what its drawing names', () => {
    for(const p of PAIRS){
      const figures = p.figures ?? [];
      expect(new Set(figures.map(f => scene(f.scene).marks)).size, p.words).toBe(figures.length);
      for(const f of figures){
        const names = namesIn(f.scene);
        for(const n of names) expect(textOf(f.text), `${p.words}: ${f.scene}`).toContain(n);
      }
    }
  });
});

describe('from place to time', () => {
  it('has twelve ideas, each with a scene that is not of time and then one that is', () => {
    expect(IDEAS).toHaveLength(12);
    for(const i of IDEAS) expect([scene(i.place.scene).use === 'time', scene(i.time.scene).use], i.name).toEqual([false, 'time']);
  });

  it('says of after, under before, that it is the other way round', () => {
    expect(IDEAS.filter(i => i.under !== undefined).map(i => [i.name, textOf(i.under ?? '')]))
      .toEqual([['First on a route', 'After is the other way round: after the bridge, after six.']]);
  });

  it('names where the picture breaks: six points of time and five of place', () => {
    expect([BREAKS.time.length, BREAKS.place.length]).toEqual([6, 5]);
  });
});

describe('British and American', () => {
  it('has thirteen points, each with both varieties', () => {
    expect(VARIETIES).toHaveLength(13);
    for(const v of VARIETIES) for(const s of [v.british, v.american]) expect(textOf(s), v.name).toMatch(/\S.*\.$/);
  });

  it('gives no count: the ratios stay in the brief', () => {
    for(const v of VARIETIES) expect(`${v.british} ${v.american}`, v.name).not.toMatch(/\d/);
  });
});

describe('the HTML inside the data', () => {
  it('is <b>, <s> and links within the page alone, and nothing in the plain strings', () => {
    for(const s of RICH) expectMarkup(s);
    for(const s of PLAIN) expect(s, s).not.toMatch(/[<>&"]/);
  });

  it('links only to parts the page has', () => {
    const targets = RICH.flatMap(s => [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1] ?? ''));
    expect(targets.length).toBeGreaterThan(0);
    for(const t of targets) expect(PAGE, t).toContain(`id="${t}"`);
  });

  it('never strikes a wrong form out without the right one after it', () => {
    for(const s of [...RICH, PAGE]) for(const m of s.matchAll(/<s>[^<]*<\/s>([^→]{0,60})(→?)/g)) expect(m[2], m[0]).toBe('→');
    expect(PREPOSITIONS.filter(p => p.traps.some(t => t.includes('<s>'))).length).toBeGreaterThan(25);
  });

  it('writes curly quotes and apostrophes, one space between words and none at the ends', () => {
    for(const s of [...RICH, ...PLAIN]){
      expect(textOf(s), s).not.toMatch(/['"`]/);
      expect(s.includes('  '), s).toBe(false);
      expect(s, s).toBe(s.trim());
    }
  });
});
