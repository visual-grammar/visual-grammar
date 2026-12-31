/* The data of english/quantity.html: that it says what the linguist's brief says, word for
   word, and agrees with itself. The brief is read, not copied here: a correction to one that
   does not reach the other fails. These tests do not judge the English. */
import { describe, expect, it } from 'vitest';
import { AGREEMENT, BESIDE, COUNTED, FIRST_KEYS, FORM_COLUMNS, GROUPS, KINDS, LEGEND, MAP_COLUMNS, MAP_ROWS, MEANINGS, NUMBERS, NUMBER_KEYS, PAIRS, QUANTITY, SAME_EGGS, STEPS,
  SURPRISES, UNITS, VARIETIES, WORDS } from '../../src/english/quantity/data.ts';
import type { Table, Word } from '../../src/english/quantity/data.ts';
import { SCENE_IDS, sameAs, says, scene } from '../../src/english/quantity/scenes.ts';
import type { SceneId } from '../../src/english/quantity/scenes.ts';
import { read } from '../helpers/repo.ts';

const lf = (s: string): string => s.replace(/\r\n/g, '\n');
const BRIEF = lf(read('.ai', 'languages', 'english', 'quantity.md'));
const DRAWINGS = lf(read('.ai', 'drawings', 'english-quantity.md'));
const PAGE = lf(read('src', 'english', 'quantity.html'));

/* ---------- reading the brief ---------- */
/** The text under a heading, up to the next heading as high. */
function under(doc: string, heading: string): string {
  const at = doc.indexOf(`\n${heading}\n`);
  if(at < 0) throw new Error(`no heading ${heading}`);
  const level = /^#+/.exec(heading)?.[0] ?? '#', rest = doc.slice(at + heading.length + 2);
  const end = rest.search(new RegExp(`^#{1,${level.length}} `, 'm'));
  return end < 0 ? rest : rest.slice(0, end);
}
/** Markdown as a reader sees it on the page: no marks of emphasis, curly quotes, single spaces, and none of the brief's own doubts. */
const plain = (s: string): string => s.replace(/\s*\*\*\(to\s+verify\)\*\*/g, '').replace(/[*`]|~~/g, '').replace(/'/g, '’')
  .replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/\s+/g, ' ').trim();
/** The rows of the nth table in a text, without its heads. */
function rowsOf(text: string, nth = 0): string[][] {
  const tables = text.split(/\n(?!\|)/).map(t => t.split('\n').filter(l => l.startsWith('|'))).filter(t => t.length > 2);
  const found = tables[nth];
  if(!found) throw new Error('no such table');
  return found.slice(2).map(l => l.split('|').slice(1, -1).map(plain));
}
/** A string of the page as text, and either side without the stop that ends it. */
const textOf = (s: string): string => s.replace(/<[^<>]*>/g, '');
/** Without the “ ” the page puts round an example, which the brief sets in italics. */
const unquoted = (s: string): string => s.replace(/[“”]/g, '');
const unstopped = (s: string): string => s.replace(/\.$/, '');
const cell = (i: number, r: readonly string[]): string => r[i] ?? '';
const words = (list: readonly Word[]): string[] => list.map(w => w.word);
/** The paragraphs and the list items the page itself has, as HTML text. */
const lines = (page: string): string[] => [...page.matchAll(/<(li|p)(?:\s[^<>]*)?>(.*?)<\/\1>/g)].map(m => m[2] ?? '');
/** The words that stand at the glance: all but those of a drawing that is on the card alone. */
const captions = (w: Word): string[] => w.drawn.filter(d => !d.alone).map(d => d.text);

describe('the twenty-eight', () => {
  it('are twenty-eight, each once, in six groups of 6, 7, 3, 3, 4 and 5', () => {
    expect(QUANTITY).toHaveLength(28);
    expect(new Set(words(QUANTITY)).size).toBe(28);
    expect(GROUPS.map(g => QUANTITY.filter(w => w.group === g.id).length)).toEqual([6, 7, 3, 3, 4, 5]);
    expect(QUANTITY.map(w => w.group), 'a group is one run').toEqual(GROUPS.flatMap(g => QUANTITY.filter(w => w.group === g.id).map(() => g.id)));
  });

  it('are the brief\'s, in its groups, each group with the question it answers', () => {
    const rows = rowsOf(under(BRIEF, '## The system'));
    expect(GROUPS.map(g => [g.name, g.asks, words(QUANTITY.filter(w => w.group === g.id)).join(', ')]))
      .toEqual(rows.map(r => [cell(0, r), cell(2, r), cell(3, r).replaceAll('/', ', ')]));
  });

  it('have the brief\'s captions, every one word for word', () => {
    const rows = rowsOf(under(BRIEF, '## The twenty-eight'));
    expect(rows).toHaveLength(28);
    /* a dash, or a word sent to its card, is no caption */
    expect(QUANTITY.map(w => [w.word, ...captions(w)])).toEqual(rows.map(r => [cell(1, r), ...[cell(2, r), cell(3, r)].filter(c => !/^[–§]/.test(c))]));
  });

  it('have the first of their words, its spaces made hyphens, as the id of the card, and no id the page or a group uses', () => {
    for(const w of QUANTITY) expect(w.id, w.word).toBe((w.word.split(',')[0] ?? '').replaceAll(' ', '-'));
    const taken = [...[...PAGE.matchAll(/\sid="([^"]+)"/g)].map(m => m[1] ?? ''), ...GROUPS.map(g => g.id)];
    expect(new Set(taken).size).toBe(taken.length);
    expect(QUANTITY.filter(w => taken.includes(w.id))).toEqual([]);
  });

  it('say what they are measured against in the words of the drawings\' table', () => {
    const rows = rowsOf(under(DRAWINGS, '### 6. A card').replace(/^ +/gm, ''));
    const pill = new Map(rows.flatMap(r => cell(0, r).replace('a/an', 'a').split(', ').map(word => [word, cell(1, r)] as const)));
    for(const w of QUANTITY) expect(w.against, w.word).toBe(pill.get(w.word.split(',')[0] ?? ''));
  });
});

/** The parts of a card in the brief: its meaning, uses, signal words, usage and traps. */
function cardOf(n: number, word: string): Record<string, string> {
  const text = under(BRIEF, `#### ${n}. ${word}`);
  return Object.fromEntries([...text.matchAll(/^- \*\*(\w[\w ]*)\.\*\* ([\s\S]*?)(?=\n- \*\*\w[\w ]*\.\*\*|\n*$(?![\s\S]))/gm)].map(m => [m[1] ?? '', plain(m[2] ?? '')]));
}
describe('each card', () => {
  it.each(QUANTITY.map((w, i) => [w.word, w, i + 1] as const))('%s says what the brief says, all of it and nothing more', (_word, w, n) => {
    const brief = cardOf(n, w.word);
    expect(Object.keys(brief)).toEqual(expect.arrayContaining(['Meaning', 'Uses', 'Drawing']));
    const same = (page: readonly string[], text = ''): void => { expect(unquoted(page.map(textOf).join(' '))).toBe(unquoted(text)); };
    same([w.meaning], brief['Meaning']);
    same(w.uses.flatMap(u => [...(u.lead === undefined ? [] : [u.lead]), ...u.examples]), brief['Uses']);
    same(w.usage, brief['Usage']);
    expect(w.signals.join(', ')).toBe(unstopped(brief['Signal words'] ?? '').replaceAll(';', ','));
    same(w.traps, brief['Traps']);
  });

  it('has three examples or more', () => {
    for(const w of QUANTITY) expect(w.uses.reduce((n, u) => n + u.examples.length, 0), w.word).toBeGreaterThanOrEqual(3);
  });

  it('has the drawings of its own word, two of them on the card alone, with their sentences', () => {
    for(const w of QUANTITY) expect(w.drawn.map(d => d.scene), w.word).toEqual(SCENE_IDS.filter(id => id.startsWith(`${w.id}.`)));
    const alone = QUANTITY.flatMap(w => w.drawn.filter(d => d.alone));
    expect(alone.map(d => [d.scene, scene(d.scene).phrase, d.text])).toEqual([['any.which', 'any egg', 'You can use any egg.'], ['half.cake', 'half the cake', 'We ate half the cake.']]);
    for(const d of alone) expect(plain(BRIEF)).toContain(unstopped(d.text));
  });

  it('names beside its word those the brief names there, and says of them what it says', () => {
    const id = (word: string): string => QUANTITY.find(w => w.word === word || w.word.startsWith(`${word}, `))?.id ?? `no card for ${word}`;
    const rows = rowsOf(under(BRIEF, '### Named beside another, not drawn apart'));
    expect(BESIDE.map(b => [b.words, [...b.on], unstopped(unquoted(textOf(b.text)))])).toEqual(rows.map(r => [cell(0, r),
      /* two of the words share a card, and the last row stands beside the numbers */
      cell(1, r).startsWith('§') ? [] : [...new Set(cell(1, r).replace('a, an', 'a').replace('too many, too much', 'too many').split(', ').map(id))],
      cell(2, r).charAt(0).toLowerCase() + cell(2, r).slice(1)]));
    const last = BESIDE.at(-1);
    expect(textOf(PAGE)).toContain(`${last?.words ?? ''} — ${last?.text ?? ''}`);
  });
});

describe('the tables', () => {
  it('of forms is the brief\'s, a row for each word', () => {
    const text = under(BRIEF, '## Form'), rows = rowsOf(text);
    expect(FORM_COLUMNS).toHaveLength(5);
    expect(text).toContain(`| Word | ${FORM_COLUMNS.join(' | ')} |`);
    expect(QUANTITY.map(w => [w.word, ...w.form.map(f => f ?? '–')])).toEqual(rows);
  });

  it('of forms agrees with the rules under it on where "of" stands', () => {
    /** The words a rule of the page opens with, in bold, before it says so. */
    const named = (says: string): string[] => {
      const rule = lines(PAGE).find(l => l.includes(says)) ?? '';
      return [...rule.slice(0, rule.indexOf(says)).matchAll(/<b>([^<]*)<\/b>/g)].flatMap(m => (m[1] ?? '').toLowerCase().split(', '));
    };
    const [THINGS, STUFF, KNOWN, NO_NOUN] = [1, 2, 3, 4], of = / of( |$)/;
    const at = (w: Word, i: number): string => w.form[i] ?? '';
    const keep = QUANTITY.filter(w => of.test(at(w, THINGS)) || of.test(at(w, STUFF)));
    /* the rule names two phrases more, "a couple of" and "a third of", which have no row of their own */
    const exceptions = named(', are exceptions to the first rule: they keep <b>of</b> before any noun');
    expect(exceptions.length).toBeGreaterThan(keep.length);
    expect(keep.map(w => w.word), 'before any noun').toEqual(exceptions.filter(e => QUANTITY.some(w => w.word === e)));
    for(const w of keep) expect([of.test(at(w, THINGS)), of.test(at(w, STUFF)), of.test(at(w, NO_NOUN))], w.word).toEqual([true, true, false]);
    /* before a group we know, every word has "of", and a few may do without */
    const known = (w: Word): string[] => at(w, KNOWN).split(/[;,] /);
    const without = QUANTITY.filter(w => known(w).some(f => f.startsWith(`${w.word} `) && !of.test(f)));
    expect(without.map(w => w.word).sort()).toEqual(named(' may do without <b>of</b> before <b>the</b>').sort());
    for(const w of QUANTITY) expect(known(w).some(f => of.test(f)), w.word).toBe(true);
  });

  const TABLES: [string, Table, string, number][] = [['one, a kind and no article', KINDS, '### One, a kind, and no article', 0], ['nouns that surprise', SURPRISES, '### Nouns that surprise', 0],
    ['one noun, two meanings', MEANINGS, '### One noun, two meanings', 0], ['units', UNITS, '### How the uncountable is counted', 0], ['agreement', AGREEMENT, '### Agreement', 0]];
  it.each(TABLES)('of %s is the brief\'s, heads and rows', (_name, table, heading, nth) => {
    const text = under(BRIEF, heading), rows = rowsOf(text, nth);
    expect(rows.length).toBeGreaterThan(3);
    expect(table.rows.map(r => r.map(c => unstopped(unquoted(textOf(c)))))).toEqual(rows.map(r => r.map(unstopped)));
    const heads = /^\|(.*)\|$/m.exec(text)?.[1]?.split('|').map(plain);
    expect(table.heads).toEqual(heads);
    for(const r of table.rows) expect(r).toHaveLength(table.heads.length);
  });

  it('strike out what is wrong in the column "Wrong", and nothing in the column "Right"', () => {
    expect(SURPRISES.heads).toEqual(['Wrong', 'Right']);
    for(const [wrong = '', right = ''] of SURPRISES.rows){
      expect(wrong.replace(/<s>[^<>]*<\/s>/g, '').replace(/[;\s]/g, ''), wrong).toBe('');
      expect(right).toMatch(/^[^<>]*\p{L}/u);
      expect(right).not.toContain('<s>');
    }
  });

  it('stack on a phone when they have three columns, and only then', () => {
    for(const t of [KINDS, SURPRISES, MEANINGS, UNITS, AGREEMENT]) expect(t.stacks === true).toBe(t.heads.length === 3);
  });
});

describe('the map by meaning', () => {
  it('has the brief\'s twenty-four rows, each phrase in its place', () => {
    const rows = rowsOf(under(BRIEF, '## The map by meaning'));
    expect(rows).toHaveLength(24);
    expect(MAP_COLUMNS).toEqual(['You want to say', 'Things, like eggs', 'Stuff, like milk']);
    expect(MAP_ROWS.map(r => [r.want, ...[r.eggs, r.milk].map(c => c.map(w => w.text).join(', ') || '–')])).toEqual(rows.map(r => [cell(0, r), ...[cell(1, r), cell(2, r)].map(c => c.replaceAll(';', ','))]));
  });

  it('leads each phrase to a card or a part of the page, with a drawing that stands on that card or says the phrase', () => {
    for(const w of MAP_ROWS.flatMap(r => [...r.eggs, ...r.milk])){
      const card = QUANTITY.find(q => q.id === w.to);
      if(!card) expect(PAGE, w.text).toContain(`id="${w.to}"`);
      if(w.scene === undefined) continue;
      expect(scene(w.scene).phrase, w.text).toBe(w.text);
      if(card) expect(card.drawn.map(d => d.scene), w.text).toContain(w.scene);
    }
  });

  it('leads each phrase with no drawing to the card that speaks of it', () => {
    /* written by hand: nothing in the data ties such a phrase to its card */
    const led = MAP_ROWS.flatMap(r => [...r.eggs, ...r.milk]).filter(w => w.scene === undefined).map(w => [w.text, w.to]);
    expect(led).toEqual([['eggs', 'countable'], ['milk', 'countable'], ['any milk', 'any'], ['not any eggs', 'any'], ['not any milk', 'any'], ['many eggs', 'many'], ['so much milk', 'much'],
      ['not many eggs', 'few'], ['not much milk', 'little'], ['not enough eggs', 'too-many'], ['too few eggs', 'too-many'], ['not enough milk', 'too-many'], ['too little milk', 'too-many'],
      ['as many eggs as …', 'more'], ['as much milk as …', 'more']]);
  });

  it('gives every phrase with a drawing its own word\'s scene, and leaves under another\'s only what is another name for it', () => {
    for(const w of MAP_ROWS.flatMap(r => [...r.eggs, ...r.milk])) if(w.scene !== undefined && !w.scene.startsWith('x.')) expect(w.scene.startsWith(`${w.to}.`), w.text).toBe(true);
    /* a phrase with no drawing is read as a second name for the drawing over it, so it must be true of that one */
    const second = MAP_ROWS.flatMap(r => [r.eggs, r.milk]).filter(c => c[0]?.scene !== undefined).flatMap(c => c.filter(w => w.scene === undefined).map(w => w.text));
    expect(second).toEqual(['not any eggs', 'not any milk', 'many eggs', 'so much milk', 'not many eggs', 'not much milk']);
  });

  it('draws the first phrase of a cell, and all three of the two eggs; five rows have words alone', () => {
    const alone = (r: (typeof MAP_ROWS)[number]): boolean => [...r.eggs, ...r.milk].every(w => w.scene === undefined);
    expect(MAP_ROWS.filter(alone).map(r => r.want)).toEqual(['The kind, and not how much', 'Less than is needed', 'The same amount as another']);
    for(const r of MAP_ROWS.filter(m => !alone(m))) for(const c of [r.eggs, r.milk]) c.forEach((w, i) => {
      const drawn = i === 0 ? w.text !== 'any milk' : r.want.startsWith('The two together') || r.want === 'The whole, one by one';
      expect(w.scene !== undefined, `${r.want}: ${w.text}`).toBe(drawn);
    });
  });
});

describe('the pairs', () => {
  it('are the brief\'s seventeen, with its differences, its sentences and where both are right', () => {
    const rows = rowsOf(under(BRIEF, '## The pairs and sets that are confused'));
    expect(rows).toHaveLength(17);
    expect(PAIRS.map(p => [p.words, p.difference, p.compare.join(' '), p.both ?? p.note ?? ''].map(s => unstopped(unquoted(textOf(s)))))).toEqual(rows.map(r => r.map(unstopped)));
    expect(PAIRS.filter(p => p.both !== undefined && p.note !== undefined)).toEqual([]);
  });

  it('have the figures the drawings give them, five sets in words alone', () => {
    expect(PAIRS.filter(p => !p.figures.length).map(p => p.words)).toEqual(['Two, or three or more', 'most, most of, the most', 'an egg, one egg', 'eggs, some eggs', 'a couple of, a few, several']);
    expect(Object.fromEntries(PAIRS.filter(p => p.figures.length).map(p => [p.words, p.figures.map(f => f.scene)]))).toEqual({
      'a few, few': ['a-few.eggs', 'few.eggs'], 'a little, little': ['a-little.milk', 'little.milk'], 'some, any': ['some.eggs', 'any.eggs'],
      'some of, any of': ['x.some-of.eggs', 'any.which'], 'much, many, a lot of': ['many.eggs', 'much.milk'], 'all, every': ['all.eggs', 'every.eggs'], 'each, every': ['every.eggs', 'each.eggs'],
      'all, whole': ['all.eggs', 'whole.cake'], 'no, none, not any': ['no.eggs', 'none.eggs'], 'fewer, less': ['fewer.eggs', 'less.milk'],
      'both, either, neither': ['both.eggs', 'either.eggs', 'neither.eggs'], 'enough, plenty of, too many': ['enough.eggs', 'plenty-of.eggs', 'too-many.eggs'],
    });
    expect(PAIRS.flatMap(p => p.figures.flatMap(f => f.words ?? []))).toEqual(['any of the eggs', 'many eggs, a lot of eggs', 'much milk, a lot of milk', 'no eggs, not any eggs']);
  });
});

describe('beside a number, and British and American', () => {
  it('has the brief\'s seven rows, each with its own line', () => {
    const rows = rowsOf(under(BRIEF, '## Beside a number'));
    const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
    expect(NUMBERS.map(n => [n.words, n.amount, lower(n.itself), textOf(n.example)])).toEqual(rows);
    expect(NUMBERS.map(n => n.scene)).toEqual(SCENE_IDS.filter(id => id.startsWith('x.number.')));
  });

  it('has the brief\'s nine points, each with both varieties', () => {
    const rows = rowsOf(under(BRIEF, '## British and American'));
    expect(rows).toHaveLength(9);
    expect(VARIETIES.map(v => [v.name, unstopped(textOf(v.british)), unstopped(textOf(v.american))])).toEqual(rows.map(r => r.map(unstopped)));
  });
});

describe('the first drawing, the figures and the legend', () => {
  it('goes from none to all in five steps, a tray over a jug, and shows the same three eggs twice', () => {
    expect(STEPS.map(s => s.words.join(' / '))).toEqual(['none', 'a few / a little', 'half', 'most', 'all']);
    expect(SAME_EGGS.map(s => [s.word, s.scene])).toEqual([['a few', 'a-few.eggs'], ['few', 'few.eggs']]);
    expect(COUNTED).toEqual(['x.counted.eggs', 'some.milk', 'x.glasses']);
  });

  it('has the legend the linguist settled, in five clusters, no mark and no name twice', () => {
    const rows = rowsOf(under(DRAWINGS, '### The legend'));
    const clusters: [string, ...string[]][] = [];
    for(const r of rows) if(cell(0, r)) clusters.at(-1)?.push(cell(1, r)); else clusters.push([cell(1, r)]);
    expect(LEGEND.map(c => [c.name, ...c.keys.map(k => `${k.name} — ${k.means}`)])).toEqual(clusters);
    const keys = LEGEND.flatMap(c => c.keys);
    expect([LEGEND.length, keys.length, new Set(keys.map(k => k.icon)).size, new Set(keys.map(k => k.name)).size]).toEqual([5, 15, 15, 15]);
  });

  it('explains the first drawing in the legend\'s own words, and the number line in the drawings\'', () => {
    const legend = LEGEND.flatMap(c => c.keys);
    for(const k of FIRST_KEYS.filter(f => f.icon !== 'bracket')) expect(legend, k.name).toContainEqual(k);
    expect(FIRST_KEYS.map(k => k.icon)).toEqual(['egg', 'outline', 'bracket', 'zero', 'broken']);
    expect(WORDS.bracket).toBe(`${WORDS.some}: ${FIRST_KEYS[2]?.means ?? ''}`);
    expect(plain(DRAWINGS)).toContain(WORDS.bracket);
    const said = plain(under(DRAWINGS, '### 8. The number lines'));
    expect(NUMBER_KEYS).toHaveLength(5);
    for(const k of NUMBER_KEYS) expect(said, k.name).toContain(`${k.name} ${k.means}`);
  });
});

describe('the scenes', () => {
  it('are drawn by reference where two words share one', () => {
    const SHARED: [SceneId, SceneId][] = [['several.eggs', 'some.eggs'], ['a-lot-of.eggs', 'many.eggs'], ['a-lot-of.milk', 'much.milk']];
    expect(SCENE_IDS.flatMap(id => { const o = sameAs(id); return o ? [[id, o]] : []; })).toEqual(SHARED);
    for(const [id, other] of SHARED) expect(scene(id).marks, id).toBe(scene(other).marks);
  });

  it('are all on the page', () => {
    const used = new Set<SceneId>([...QUANTITY.flatMap(w => w.drawn.map(d => d.scene)), ...STEPS.flatMap(s => [s.eggs, s.milk]), ...SAME_EGGS.map(s => s.scene), ...COUNTED,
      ...MAP_ROWS.flatMap(r => [...r.eggs, ...r.milk].flatMap(w => w.scene ?? [])), ...PAIRS.flatMap(p => p.figures.map(f => f.scene)), ...NUMBERS.map(n => n.scene)]);
    expect(SCENE_IDS.filter(id => !used.has(id))).toEqual([]);
  });
});

describe('what a scene says', () => {
  /** The sentences of the drawings' table (§ States, keyboard, screen readers), made whole, under what each begins with. */
  const SAID: Record<string, Partial<Record<SceneId, string>>> = {
    Eggs: {
      'a.eggs': 'an egg. An open box with one.',
      'some.eggs': 'some eggs. Loose eggs, not counted.',
      'any.eggs': 'any eggs? A closed box: whether anything is in it is not seen.',
      'any.which': 'any egg. For example five in outline, one of them, whichever you like.',
      'several.eggs': 'several eggs. Loose eggs, not counted.',
      'no.eggs': 'no eggs. An open box, empty.',
      'none.eggs': 'none of the eggs. None of twelve: all in outline.',
      'many.eggs': 'many eggs. For example fourteen, well past what is usual.',
      'a-few.eggs': 'a few eggs. For example three, counted up from none.',
      'few.eggs': 'few eggs. For example three, short of what was expected.',
      'enough.eggs': 'enough eggs. For example five, as many as are needed.',
      'too-many.eggs': 'too many eggs. A full box, and an egg over its rim: more than the box will hold.',
      'plenty-of.eggs': 'plenty of eggs. For example ten, more than are needed, with some to spare.',
      'more.eggs': 'more eggs. For example five, beside three in outline.',
      'fewer.eggs': 'fewer eggs. For example three, beside five in outline.',
      'all.eggs': 'all the eggs. All twelve, one line round them.',
      'most.eggs': 'most of the eggs. For example nine of twelve, the rest in outline.',
      'half.eggs': 'half the eggs. Six of twelve, the rest in outline.',
      'every.eggs': 'every egg. All twelve, each marked.',
      'each.eggs': 'each egg. All twelve, one at a time.',
      'both.eggs': 'both eggs. Two, one line round them.',
      'either.eggs': 'either egg. Two in outline, one of them, whichever you like.',
      'neither.eggs': 'neither egg. Two, both in outline.',
      'x.counted.eggs': 'three eggs. Three, numbered one to three.',
      'x.some-of.eggs': 'some of the eggs. For example three of five, the rest in outline.',
    },
    Milk: {
      'some.milk': 'some milk. Milk in a jug, not measured.',
      'any.milk': 'any milk? A closed jug: whether anything is in it is not seen.',
      'no.milk': 'no milk. An empty jug.',
      'none.milk': 'none of the milk. None of it: all in outline.',
      'much.milk': 'much milk. A high level, well past what is usual.',
      'a-little.milk': 'a little milk. A low level, measured up from none.',
      'little.milk': 'little milk. A low level, short of what was expected.',
      'enough.milk': 'enough milk. Milk in a jug, as much as is needed.',
      'too-many.milk': 'too much milk. Over the rim and down the side: more than the jug will hold.',
      'plenty-of.milk': 'plenty of milk. A high level, more than is needed, with some to spare.',
      'more.milk': 'more milk. A higher level, beside a lower one in outline.',
      'less.milk': 'less milk. A lower level, beside a higher one in outline.',
      'all.milk': 'all the milk. All of it.',
      'most.milk': 'most of the milk. Three quarters of it, the rest in outline.',
      'half.milk': 'half the milk. Half of it, the rest in outline.',
      'x.glasses': 'three glasses of milk. Three glasses, numbered one to three.',
      'x.glass': 'a glass of milk. One glass.',
    },
    Cake: {
      'whole.cake': 'the whole cake. One cake, with all its parts.',
      'half.cake': 'half the cake. Cut through the middle: one half filled, the other in outline.',
    },
  };
  it('is what the linguist wrote for its marks', () => {
    for(const [of, all] of Object.entries(SAID)) for(const [id, said] of Object.entries(all)) expect(says(id as SceneId), id).toBe(`${of}: ${said}`);
    expect(Object.values(SAID).reduce((n, all) => n + Object.keys(all).length, 0)).toBe(44);
  });

  it('is a whole sentence for every scene, with the words of the drawings\' table and no others', () => {
    const table = plain(under(DRAWINGS, '## States, keyboard, screen readers')).toLowerCase();
    for(const id of SCENE_IDS) expect(says(id), id).toMatch(/^[A-Z][^<>"]*\.$/);
    for(const s of ['loose eggs, not counted', 'whether anything is in it is not seen', 'more than the box will hold', 'over the rim and down the side: more than the jug will hold',
      'short of what was expected', 'well past what is usual', 'as many as are needed', 'as much as is needed', 'more than are needed, with some to spare', 'one line round them', 'one of them, whichever you like']) expect(table).toContain(s);
    for(const id of SCENE_IDS.filter(s => s.startsWith('x.number.'))) expect(table, id).toContain(says(id).toLowerCase());
  });

  it('says "for example" before a number the word does not fix, and before no other', () => {
    expect(SCENE_IDS.filter(id => says(id).includes('For example'))).toEqual(['any.which', 'many.eggs', 'a-lot-of.eggs', 'a-few.eggs', 'few.eggs', 'enough.eggs', 'plenty-of.eggs', 'more.eggs', 'fewer.eggs',
      'most.eggs', 'x.few-of.eggs', 'x.some-of.eggs']);
  });

  it('takes the words of the place it stands in, when they are not its own', () => {
    expect(says('many.eggs', 'many eggs, a lot of eggs')).toBe('Eggs: many eggs, a lot of eggs. For example fourteen, well past what is usual.');
  });
});

/* ---------- the strings themselves ---------- */
const RICH = [
  ...QUANTITY.flatMap(w => [w.meaning, ...w.uses.flatMap(u => [u.lead ?? '', ...u.examples]), ...w.usage, ...w.traps]), ...BESIDE.map(b => b.text),
  ...[KINDS, SURPRISES, MEANINGS, UNITS, AGREEMENT].flatMap(t => t.rows.flat()), ...PAIRS.flatMap(p => [p.difference, ...p.compare, p.both ?? '', p.note ?? '']),
  ...NUMBERS.map(n => n.example), ...VARIETIES.flatMap(v => [v.british, v.american]),
];
const PLAIN = [
  ...QUANTITY.flatMap(w => [w.word, w.against, ...w.signals, ...w.drawn.map(d => d.text), ...w.form.flatMap(f => f ?? [])]), ...GROUPS.flatMap(g => [g.name, g.asks]),
  ...BESIDE.map(b => b.words), ...[...LEGEND.flatMap(c => c.keys), ...FIRST_KEYS, ...NUMBER_KEYS].flatMap(k => [k.name, k.means]), ...LEGEND.map(c => c.name),
  ...MAP_ROWS.flatMap(r => [r.want, ...[...r.eggs, ...r.milk].map(w => w.text)]), ...PAIRS.flatMap(p => [p.words, ...p.figures.flatMap(f => f.words ?? [])]),
  ...NUMBERS.flatMap(n => [n.words, n.amount, n.itself]), ...VARIETIES.map(v => v.name), ...SCENE_IDS.flatMap(id => [scene(id).phrase, says(id)]), ...Object.values(WORDS),
];
describe('the HTML inside the data', () => {
  it('is <b> and <s> alone, closed and not one inside another, and nothing in the plain strings', () => {
    for(const s of RICH) expect(s.replace(/<([bs])>[^<>]+<\/\1>/g, ''), s).not.toMatch(/[<>&]/);
    for(const s of PLAIN) expect(s, s).not.toMatch(/[<>&"]/);
  });

  it('never strikes a wrong form out without the right one after it, in the same line', () => {
    /* the table of nouns has its right form in the next cell, and its own test */
    const struck = [...RICH.filter(s => !SURPRISES.rows.some(r => r[0] === s)), ...lines(PAGE)].filter(s => s.includes('<s>'));
    expect(struck.length).toBeGreaterThan(35);
    /* after a struck form comes another, or the arrow and then words that are not struck */
    for(const s of struck) for(const m of s.matchAll(/<\/s>/g)) expect(s.slice(m.index + 4), s).toMatch(/^(?:[,;] <s>[^<]*<\/s>)*[,;]? → (?!<s>)(?:“|<b>)*[\p{L}]/u);
    expect(QUANTITY.filter(w => !w.traps.some(t => t.includes('<s>'))).map(w => w.word)).toEqual(['less', 'all']);
  });

  it('sends nobody on with "see": what a cell or a line has to say stands in it', () => {
    for(const s of [...RICH, ...PLAIN, ...lines(PAGE)]) expect(textOf(s), s).not.toMatch(/^(?:see|as with)\b/i);
  });

  it('gives each example its own “ ”: no pair holds two with a comma between', () => {
    let seen = 0;
    for(const s of [...RICH, ...lines(PAGE)]) for(const m of s.matchAll(/“([^“”]+)”/g)){
      /* each of two examples has its word in bold */
      expect((m[1] ?? '').split(/[,;]/).filter(part => part.includes('<b>')).length, m[0]).toBeLessThan(2);
      seen++;
    }
    expect(seen).toBeGreaterThan(50);
  });

  it('writes curly quotes and apostrophes, one space between words and none at the ends', () => {
    for(const s of [...RICH, ...PLAIN]){
      expect(textOf(s), s).not.toMatch(/['"`]/);
      expect(s.includes('  '), s).toBe(false);
      expect(s, s).toBe(s.trim());
    }
  });

  /* An example inside running prose runs into the explanation unless something sets it apart (the coordinator, 2026-12-31). */
  const prose = [...RICH, ...lines(PAGE)];
  /** What the brief sets in italics, with or without the stop that ends it. */
  const examples = [...new Set([...BRIEF.replace(/\*\*/g, '').matchAll(/\*([^*|]+?)\*/g)].map(m => unstopped(plain(m[1] ?? ''))))];

  it('sets in “ ” only what the brief sets in italics or in quotes', () => {
    /* what somebody says on a card, a word's own meaning, and a name or a term in the brief's quotes */
    const quoted = new Set([...plain(BRIEF).matchAll(/“([^“”]+)”/g)].map(m => unstopped((m[1] ?? '').toLowerCase())));
    let seen = 0;
    for(const s of prose) for(const m of textOf(s).matchAll(/“([^“”]+)”/g)){
      const q = unstopped((m[1] ?? '').replace(/,$/, '')), inItalics = (part: string): boolean => examples.some(e => e.includes(part));
      expect(inItalics(q) || quoted.has(q.toLowerCase()), m[0]).toBe(true);
      seen++;
    }
    expect(seen).toBeGreaterThan(35);
  });

  it('sets an example sentence apart from the words that go on after it: in “ ”, unless it ends its line or is the right form of a wrong one', () => {
    /* words the page speaks of, in bold: no sentence among them */
    const CITED = ['Quite a few', 'Both, either, neither', 'All, every, each', 'A cup of coffee', 'All, both, half', 'A couple of'];
    for(const c of CITED) expect(examples).toContain(c);
    const longest = [...examples].sort((a, b) => b.length - a.length), sentences = longest.filter(e => /^[A-Z]/.test(e) && e.split(' ').length > 2 && !CITED.includes(e));
    expect(sentences.length).toBeGreaterThan(120);
    /* the column "Right" has right forms and nothing else: there are no words of ours to run into */
    const right = SURPRISES.rows.map(r => r[1]);
    const runs = prose.filter(s => !right.includes(s)).filter(s => {
      let rest = textOf(s.replace(/<s>[^<]*<\/s>/g, '×')).replace(/“[^“”]*”/g, '”');
      for(const e of sentences) rest = rest.replaceAll(e, '§');
      /* the right form after an arrow, and what an example's own brackets say of it */
      rest = rest.replace(/→ §([.?!]?)/g, '→').replace(/§([.?!]?) \([^()]*\)/g, '§$1');
      return /§[^§]*\p{L}/u.test(rest);
    });
    expect(runs).toEqual([]);
  });
});
