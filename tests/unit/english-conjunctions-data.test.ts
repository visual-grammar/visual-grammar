/* The data of english/conjunctions.html: that it is whole, agrees with itself and says what the
   brief says, word for word (.ai/languages/english/conjunctions.md; the legend's words and what a
   screen reader hears are in .ai/drawings/english-conjunctions.md). The tests read both files, so
   a correction made in one place alone fails here. They do not judge the English. */
import { describe, expect, it } from 'vitest';
import { ADVERBS, ADVERB_FIGURES, CONJUNCTIONS, FIRST, FIRST_KEYS, GROUPS, LEGEND, MAP, PAIRS, SAME_DRAWING, VARIETIES, WORDS, captionHtml, linkName, says, statesLine } from '../../src/english/conjunctions/data.ts';
import type { Conjunction } from '../../src/english/conjunctions/data.ts';
import { SCENE_IDS, sameAs, scene } from '../../src/english/conjunctions/scenes.ts';
import type { Ends, Row, SceneId, State, TimeMarks } from '../../src/english/conjunctions/scenes.ts';
import { read } from '../helpers/repo.ts';

const PAGE = read('src', 'english', 'conjunctions.html').replace(/\r\n/g, '\n');
const BRIEF = read('.ai', 'languages', 'english', 'conjunctions.md').replace(/\r\n/g, '\n');
const DRAWINGS = read('.ai', 'drawings', 'english-conjunctions.md').replace(/\r\n/g, '\n');

/* ---------- reading the documents ---------- */
const straight = (s: string): string => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
/** Its words alone. The brief sets an example in italics where the page has “ ”, and a stop or a colon goes with them. */
const wordsOf = (s: string): string => s.replace(/[".,:;]/g, '').replace(/\s+/g, ' ').trim();
/** A document's text as the page would have it: no marks of its own, its sections by the page's names, in lower case. */
const plain = (md: string): string => straight(md.replace(/\\\|/g, '|').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\*\(1\.15\)\*/g, '').replace(/\s*\*\*\(to verify\)\*\*/g, '')
  .replace(/\*\*|~~|`/g, '').replace(/\*/g, '')).replace(/prepositions\.md/g, 'prepositions').replace(/§ The pairs/g, 'Words that are often confused')
  .replace(/§ British and American/g, 'British and American English').replace(/§ /g, '').toLowerCase();
/** The page's text, without its tags. */
const textOf = (html: string): string => html.replace(/<[^<>]*>/g, '');
const said = (html: string): string => straight(textOf(html)).toLowerCase();
/** The same without the full stop that a cell of a table does not write. */
const bare = (s: string): string => s.replace(/\.$/, '');

/** The part of the brief under a heading, up to the next heading as high or higher. */
function under(heading: string, md = BRIEF): string {
  const level = /^#+/.exec(heading)?.[0].length ?? 0, from = md.indexOf(`\n${heading}\n`);
  if(from < 0) throw new Error(`the document has no ${heading}`);
  const rest = md.slice(from + heading.length + 2), next = new RegExp(`^#{1,${level}} `, 'm').exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}
/** The rows of the n-th table in a piece of the brief, each cell as plain text, or as `asText` has it, without its head. */
function table(md: string, n = 0, asText: (cell: string) => string = plain): string[][] {
  const tables = [...md.matchAll(/(?:^\|.*\|$\n?)+/gm)].map(m => m[0]);
  const lines = (tables[n] ?? '').trim().split('\n').slice(2);
  if(!lines.length) throw new Error(`no table ${n} there`);
  return lines.map(l => l.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(asText));
}
const cell = (row: readonly string[], i: number): string => row[i] ?? '';
/** The exact replacements of the brief's language review. Where the brief's body tells the same in other
    words, these are what the page has. */
const REVIEWED = new Set([...under('## Language review, 2026-12-31').matchAll(/`([^`]+)`/g)].map(m => said(m[1] ?? '')));
/** Whether the page's string is one of those to the letter, or stands word for word in a piece of the brief. */
const inBrief = (html: string, brief: string): boolean => REVIEWED.has(said(html)) || wordsOf(brief).includes(wordsOf(said(html)));
const THIRTY = table(under('## The thirty'));
/** The state of a word's own part, of the other, the line a card has for the two, and its cards. */
const LINES = table(under('## The thirty'), 2);
/** The brief's section on one conjunction. */
const section = (c: Conjunction): string => {
  const m = [...BRIEF.matchAll(/^#### \d+\. (.*)$/gm)].find(h => h[1] === c.word);
  return under(m?.[0] ?? `#### ${c.word}`);
};

const words = (cs: readonly Conjunction[]): string[] => cs.map(c => c.word);
const wordOf = (id: SceneId): string => CONJUNCTIONS.find(c => c.id === id)?.word ?? '';

/* ---------- the strings ---------- */
/** Fails unless the string's HTML is only <b>, <s> and links within the site, closed and not one inside another. */
function expectMarkup(s: string): void {
  let open: string | null = null;
  for(const m of s.matchAll(/<(\/?)([^<>]*)>/g)){
    const raw = m[0], close = m[1] === '/', name = (m[2] ?? '').split(' ')[0] ?? '';
    if(close){
      expect(open, `${raw} closes nothing in: ${s}`).toBe(name);
      open = null;
    } else {
      expect(raw, `in: ${s}`).toMatch(/^<(b|s|a href="(?:prepositions\.html)?#[a-z-]+")>$/);
      expect(open, `${raw} opens inside another tag in: ${s}`).toBeNull();
      open = name;
    }
  }
  expect(open, `a tag is left open in: ${s}`).toBeNull();
  expect(textOf(s), `a stray < > or & in: ${s}`).not.toMatch(/[<>&]/);
}
/** Every string of the data that may carry markup, and every one that may not. */
const RICH = [
  ...CONJUNCTIONS.flatMap(c => [c.form, c.says, c.register ?? '', c.oftenWith ?? '', c.tense ?? '', ...c.uses.flatMap(u => [u.name ?? '', ...u.examples]), ...c.traps, ...c.beside]),
  ...PAIRS.flatMap(p => [p.difference, p.note ?? '', ...(p.compare ?? []), ...(p.figures ?? []).map(f => f.text ?? '')]),
  ...MAP.flatMap(w => w.also), ...ADVERBS.flatMap(a => [a.joined, a.apart]), ...VARIETIES.flatMap(v => [v.british, v.american]),
];
const PLAIN = [
  ...CONJUNCTIONS.flatMap(c => [c.word, c.drawn ?? '']), ...GROUPS.map(g => g.name),
  ...LEGEND.flatMap(c => [c.name, ...c.keys.flatMap(k => [k.name, k.means])]), ...MAP.map(w => w.say), ...PAIRS.map(p => p.words),
  ...ADVERBS.flatMap(a => [a.conjunction, a.adverb]), ...VARIETIES.map(v => v.name),
  ...SCENE_IDS.flatMap(id => [scene(id).caption, scene(id).use ?? '', ...scene(id).words.map(w => w.text)]),
];

/* ---------- the thirty ---------- */
describe('the thirty', () => {
  it('are the brief\'s, in its five groups of 7, 6, 4, 4 and 9, in its order', () => {
    expect(CONJUNCTIONS).toHaveLength(30);
    const groups = table(under('## The page: parts, order, grouping'));
    expect(GROUPS.map(g => [g.name.toLowerCase(), words(CONJUNCTIONS.filter(c => c.group === g.id)).join(', ')])).toEqual(groups.map(r => [cell(r, 0), cell(r, 1)]));
    expect(GROUPS.map(g => CONJUNCTIONS.filter(c => c.group === g.id).length)).toEqual([7, 6, 4, 4, 9]);
    expect(words(CONJUNCTIONS)).toEqual(THIRTY.map(r => cell(r, 1)));
    expect(CONJUNCTIONS.map(c => c.group), 'a group is one run').toEqual(GROUPS.flatMap(g => CONJUNCTIONS.filter(c => c.group === g.id).map(() => g.id)));
  });

  it('have the scene at the glance as the id of the card, and it is the first drawing on it', () => {
    for(const c of CONJUNCTIONS){
      expect(c.scenes[0], c.word).toBe(c.id);
      expect(c.scenes, c.word).toEqual([c.id, ...SCENE_IDS.filter(id => id === `${c.id}.2` && id !== 'after.2')]);
      if(c.word !== 'so … that' && c.word !== 'not only … but also') expect(c.id, c.word).toBe(c.word.replace(' … ', '-').replaceAll(' ', '-'));
    }
    expect(new Set(CONJUNCTIONS.map(c => c.id)).size).toBe(30);
  });

  it('take no id that the page or a group uses', () => {
    const taken = [...[...PAGE.matchAll(/\sid="([^"]+)"/g)].map(m => m[1] ?? ''), ...GROUPS.map(g => g.id)];
    expect(new Set(taken).size).toBe(taken.length);
    expect(CONJUNCTIONS.map(c => c.id).filter(id => taken.includes(id))).toEqual([]);
  });

  it.each(CONJUNCTIONS.map((c, i) => [c.word, c, i] as const))('%s: its scene has the brief\'s caption, and the brief\'s states', (_word, c, i) => {
    const row = THIRTY[i] ?? [];
    expect(said(scene(c.id).caption)).toBe(cell(row, 5));
    if(c.word === 'before') return;
    const state = (s: string): string => /stated|open|denied/.exec(s)?.[0] ?? '';
    const line = LINES.find(r => cell(r, 0) === state(cell(row, 2)) && cell(r, 1) === state(cell(row, 3)));
    expect(statesLine({ scenes: [c.id] }).toLowerCase()).toBe(cell(line ?? [], 2));
  });

  it('have on each card the brief\'s line for its states, over all its drawings', () => {
    expect(LINES).toHaveLength(5);
    const lines = LINES.flatMap(r => cell(r, 3).split(/[,;] /).flatMap(w => w === 'the six of against' ? words(CONJUNCTIONS.filter(c => c.group === 'against')) : [w]).map(w => [w, cell(r, 2)]));
    expect(CONJUNCTIONS.map(c => [c.word, statesLine(c).toLowerCase()]).sort()).toEqual(lines.sort());
  });

  it('say of before that its part is true, or is open, which its two scenes show between them', () => {
    expect(cell(THIRTY[24] ?? [], 2)).toBe('stated or not reached');
    expect(statesLine({ scenes: ['before'] })).toBe('Both parts are true.');
    expect(statesLine({ scenes: ['before.2'] })).toBe('The part it stands with is open; the other is true.');
    expect(statesLine({ scenes: ['before', 'before.2'] })).toBe('Both parts are true, or the part it stands with is open.');
    expect(() => statesLine({ scenes: ['nor', 'and'] }), 'no line for what no card has').toThrow('no line says');
  });

  it.each(CONJUNCTIONS.map(c => [c.word, c] as const))('%s says what its section of the brief says, word for word, and nothing else', (_word, c) => {
    const brief = plain(section(c));
    for(const s of [c.form, c.says, c.register, c.oftenWith, c.tense, c.drawn, ...c.uses.flatMap(u => [u.name, ...u.examples]), ...c.traps]) if(s) expect(inBrief(s, brief), s).toBe(true);
    expect(c.uses.length, 'uses').toBeGreaterThanOrEqual(3);
    expect(c.traps.length, 'traps').toBeGreaterThanOrEqual(1);
  });

  /** What the brief's entries say to us and not to a reader, or say in words their review has since replaced. */
  const NOT_SAID: Readonly<Record<string, string>> = {
    'not only … but also': 'before a subject it turns nothing not only tom but also his sisters came',
    'even though': 'even although is not struck it is met in scottish english which this page does not describe',
    because: "(the speaker's reason for thinking or saying something has one they must be out because the lights are off)",
    as: 'for a time of life (as a reason as i was a child is right so the whole sentence is shown)', since: "it's years since we met is in british and american english",
  };
  it.each(CONJUNCTIONS.map(c => [c.word, c] as const))('%s leaves out nothing of what its section says: uses, register and traps', (_word, c) => {
    /* what is left of each entry once the card's own strings are taken out: punctuation, and pointers to the drawing */
    const entry = (name: string): string => plain(new RegExp(`- \\*\\*${name}\\.\\*\\*([\\s\\S]*?)(?=\\n- \\*\\*|$)`).exec(section(c).trimEnd())?.[1] ?? '');
    const rest = (from: string, parts: readonly (string | undefined)[]): string =>
      /* "or" between two right forms, and "(a time)" after a wrong one, are the page's; the brief has a comma, or says it otherwise */
      parts.map(p => loose(said(p ?? ''))).filter(Boolean).sort((a, b) => b.length - a.length).reduce((s, p) => s.replace(p, ''), loose(from)).replace(/\s+/g, ' ').trim();
    const loose = (s: string): string => wordsOf(s.replace(/, or /g, ' ').replace(/ \(a time\)/g, ''));
    const left = [rest(entry('Says'), [c.says]), rest(entry('Uses'), c.uses.flatMap(u => [u.name, ...u.examples])), rest(entry('Traps'), c.traps), rest(entry('Register'), [c.register]),
      rest(entry('Often with'), [c.oftenWith]), rest(entry('Tense'), [c.tense]), rest(entry('Form'), [WORDS.way[c.way], c.form])];
    expect(left.filter(Boolean).join(' | ')).toBe(NOT_SAID[c.word] ?? '');
  });

  it('join as the brief says: between, either order, double, or in a way of its own', () => {
    for(const c of CONJUNCTIONS) expect(plain(section(c)), c.word).toMatch(new RegExp(`^- form\\. ${c.way === 'own' ? 'its own' : WORDS.way[c.way].toLowerCase()}`));
    expect(words(CONJUNCTIONS.filter(c => c.way === 'between'))).toEqual(['and', 'nor', 'or', 'but', 'yet', 'so']);
    expect(words(CONJUNCTIONS.filter(c => c.way === 'double'))).toEqual(['both … and', 'not only … but also', 'neither … nor', 'either … or']);
    expect(words(CONJUNCTIONS.filter(c => c.way === 'own'))).toEqual(['so … that']);
  });

  it('name the conjunction itself in every example of it, in bold, but where its other half is left out', () => {
    for(const c of CONJUNCTIONS) for(const e of c.uses.flatMap(u => u.examples)){
      const bold = [...e.matchAll(/<b>([^<]*)<\/b>/g)].map(m => (m[1] ?? '').toLowerCase()).join(' … ');
      const first = c.word.split(' … ')[0] ?? '';
      expect(bold, `${c.word}: ${e}`).toContain(first);
    }
  });

  it('have the words the brief names beside them, on the card it gives', () => {
    const named = table(under('### Named beside'));
    const lines = CONJUNCTIONS.flatMap(c => c.beside.map(b => [c.word, b] as const));
    expect(lines).toHaveLength(named.length);
    for(const r of named){
      const line = lines.find(([word, b]) => word === cell(r, 1) && said(b).startsWith(cell(r, 0)))?.[1] ?? '';
      expect(inBrief(line, `${cell(r, 0)}: ${cell(r, 2)}`) && line !== '', `${cell(r, 0)}: ${line}`).toBe(true);
    }
  });
});

/* ---------- the scenes ---------- */
/* The drawings' two tables, column by column: what the data has of a scene is written back as the
   table writes it, so that a part, a state or a number changed in one place alone fails here. */
describe('every scene as the drawings\' tables have it', () => {
  const written = (s: string): string => straight(s.replace(/[`★]/g, ''));
  const LINK_ROWS = [0, 1].map(n => table(under('### Link scenes', DRAWINGS), n, written)), TIME_ROWS = table(under('### Time scenes', DRAWINGS), 0, written);
  const ROWS = [...LINK_ROWS.flat(), ...TIME_ROWS];
  const rowOf = (id: string): string[] => ROWS.find(r => cell(r, 0) === id) ?? [];
  /** The scene a row only points to: "As `and`". */
  const pointsTo = (id: SceneId): string | undefined => /^As (\S+)$/.exec(cell(rowOf(id), 1))?.[1];
  /** A cell of a scene's marks: its own row's, or that of the scene it is drawn as. */
  const marksCell = (id: SceneId, i: number): string => cell(rowOf(pointsTo(id) ?? id), i);
  const LINKS = SCENE_IDS.filter(id => scene(id).marks.k === 'link'), TIMES = SCENE_IDS.filter(id => scene(id).marks.k === 'time');
  const timeOf = (id: SceneId): TimeMarks => { const m = scene(id).marks; if(m.k !== 'time') throw new Error(`${id} is a link`); return m; };

  const STATE: Readonly<Record<State, string>> = { stated: '', open: ' ?', denied: ' ×' };
  const ends = (e: Ends): string => `${e.a} ${e.b}${e.fl || e.fr ? ' ' : ''}${e.fl ? '<' : ''}${e.fr ? '>' : ''}`;
  const lasts = (r: Row): string => ('bar' in r ? ends(r.bar) : `ball ${r.ball}`);
  const ours = (r: Row): string => ('bar' in r ? `bar${STATE[r.state]} ${ends(r.bar)}` : `${r.span ? `span ${ends(r.span)}; ` : ''}ball${STATE[r.state]} ${r.ball}`);
  /** Every scene of a table in one column, from the data and from the document. */
  const column = (ids: readonly SceneId[], data: (id: SceneId) => string, doc: (id: SceneId) => string): void => {
    const all = (of: (id: SceneId) => string): Record<string, string> => Object.fromEntries(ids.map(id => [id, of(id)]));
    expect(all(data)).toEqual(all(doc));
  };

  it('are the 42 of the tables, in their order, a line of time where the table is one, and as another where it says so', () => {
    expect(ROWS.map(r => cell(r, 0))).toEqual(SCENE_IDS);
    expect(LINK_ROWS.flat().map(r => cell(r, 0))).toEqual(LINKS);
    expect([LINKS.length, TIMES.length]).toEqual([27, 15]);
    for(const id of SCENE_IDS){
      const other = pointsTo(id);
      expect(sameAs(id), id).toBe(other);
      if(other === undefined) continue;
      expect(scene(id).marks, id).toBe(scene(other as SceneId).marks);
      expect(rowOf(id).slice(2, LINKS.includes(id) ? 4 : 5).join(''), `${id}: its row has no marks of its own`).toBe('');
    }
  });

  it.each([['L', 'l', 1], ['R', 'r', 3]] as const)('have the part and the state of column %s', (_, end, i) => {
    column(LINKS, id => { const m = scene(id).marks; return m.k === 'link' ? `${m[end][0]}${STATE[m[end][1]]}` : 'no link'; }, id => marksCell(id, i));
  });

  it('have the link of its column', () => {
    column(LINKS, id => { const m = scene(id).marks; return m.k === 'link' ? m.link : 'no link'; }, id => marksCell(id, 2));
  });

  it.each([['L', 'l', 4], ['R', 'r', 5]] as const)('have the word at %s', (_, end, i) => {
    column(LINKS, id => scene(id).words.map(w => ('row' in w ? `${w.text} on a row` : w.end === end ? w.text : '')).join(''), id => cell(rowOf(id), i));
  });

  it('have the weather\'s part, its state, its numbers and its broken ends', () => {
    column(TIMES, id => { const { weather: w } = timeOf(id); return `${w.part}${STATE[w.state]} ${lasts(w)}`; }, id => marksCell(id, 1).replace(/; now \d+$/, ''));
  });

  it('have now where the table has it', () => {
    column(TIMES, id => String(timeOf(id).now), id => String(/; now (\d+)$/.exec(marksCell(id, 1))?.[1]));
    expect(timeOf('since').now).toBe(90);
  });

  it('have the weather\'s small part at its number', () => {
    column(TIMES, id => String(timeOf(id).weather.at), id => marksCell(id, 2));
  });

  it('have our bar, ball and span, its state, its numbers and its broken ends', () => {
    column(TIMES, id => ours(timeOf(id).ours), id => marksCell(id, 3));
  });

  it('have us in, out or with the umbrella, our state, and our small part at its number', () => {
    column(TIMES, id => { const { ours: o } = timeOf(id); return `${o.part}${STATE[o.state]} ${o.at}`; }, id => marksCell(id, 4));
  });

  it('have the word, its row, its stem and its side', () => {
    column(TIMES, id => scene(id).words.map(w => ('row' in w ? `${w.text}: ${w.row}, ${w.x}, ${w.side}` : `${w.text} at an end`)).join('; '), id => cell(rowOf(id), 5));
  });

  it('have the caption, to the letter', () => {
    column(SCENE_IDS, id => straight(scene(id).caption), id => cell(rowOf(id), 6));
  });

  it('say what the table says, to the letter', () => {
    const doc = (id: string): string => { const s = cell(rowOf(id), 7), other = /^As (\S+)$/.exec(s)?.[1]; return other === undefined ? s : doc(other); };
    column(TIMES, id => straight(scene(id).says ?? ''), doc);
  });

  it('have our small part under its ball, but 12 left of it in the three that leave room for the stem', () => {
    const left = Object.fromEntries(TIMES.flatMap(id => { const o = timeOf(id).ours; return 'ball' in o ? [[id, o.ball - o.at]] : []; }));
    expect(left).toEqual({ when: 0, before: 12, 'before.2': 12, after: 0, 'after.2': 12, 'as-soon-as': 0, once: 0, 'in-case': 0, 'x.by-the-time': 0 });
  });
});

describe('the scenes', () => {
  it('take their marks from a scene that is there and has its own, where they have none', () => {
    const SHARED: [SceneId, SceneId][] = [['both-and', 'and'], ['neither-nor', 'nor'], ['yet', 'but'], ['although', 'but'], ['though', 'but'], ['even-though', 'but'], ['so', 'because'],
      ['while.2', 'whereas'], ['as.2', 'because'], ['since.2', 'because'], ['so.2', 'so-that'], ['x.whereas', 'whereas'], ['x.however', 'but'], ['after.2', 'before']];
    expect(SCENE_IDS.flatMap(id => { const o = sameAs(id); return o ? [[id, o]] : []; })).toEqual(SHARED);
    for(const [id, other] of SHARED){
      expect(sameAs(other), other).toBeUndefined();
      expect(scene(id).marks, `${id} is ${other}, not a copy`).toBe(scene(other).marks);
    }
  });

  it('have the brief\'s caption for a second use, and its name for it', () => {
    const second = table(under('## The thirty'), 1);
    expect(second).toHaveLength(6);
    for(const r of second){
      const s = scene(`${cell(r, 0)}.2` as SceneId);
      expect([(s.use ?? '').toLowerCase(), said(s.caption)], cell(r, 0)).toEqual([cell(r, 1), cell(r, 2)]);
    }
    expect(SCENE_IDS.filter(id => scene(id).use !== undefined)).toHaveLength(6);
  });

  it('have captions of the brief in the pairs and the adverbs too, and hold each of their words, in bold', () => {
    const brief = plain(BRIEF);
    for(const id of SCENE_IDS){
      expect(brief, id).toContain(said(scene(id).caption));
      const bold = [...captionHtml(id).matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]?.toLowerCase());
      expect(bold, id).toEqual(scene(id).words.map(w => w.text));
      expect(textOf(captionHtml(id)), id).toBe(scene(id).caption);
    }
  });

  it('are all on the page', () => {
    const used = new Set<SceneId>([...CONJUNCTIONS.flatMap(c => c.scenes), ...FIRST.flatMap(p => p.pair), ...PAIRS.flatMap(p => (p.figures ?? []).map(f => f.scene)), ...ADVERB_FIGURES.map(f => f.scene)]);
    expect(SCENE_IDS.filter(id => !used.has(id))).toEqual([]);
    expect(used.size).toBe(42);
  });

  it('deny a part for nor and neither … nor only, and have the umbrella in four', () => {
    const parts = (id: SceneId): string[] => { const m = scene(id).marks; return m.k === 'link' ? [m.l.join(' '), m.r.join(' ')] : [`${m.weather.part} ${m.weather.state}`, `${m.ours.part} ${m.ours.state}`]; };
    expect(SCENE_IDS.filter(id => parts(id).some(p => p.endsWith('denied')))).toEqual(['nor', 'neither-nor']);
    expect(SCENE_IDS.filter(id => parts(id).some(p => p.startsWith('umbrella')))).toEqual(['so-that', 'so.2', 'x.if-umbrella', 'in-case']);
  });

  it('have a full stop in one alone, and now in one alone', () => {
    expect(SCENE_IDS.filter(id => scene(id).stop)).toEqual(['x.however']);
    expect(SCENE_IDS.filter(id => { const m = scene(id).marks; return m.k === 'time' && m.now !== undefined; })).toEqual(['since']);
  });

  it('link as the brief\'s system does: its six links, each with its words', () => {
    const NAMES: Record<string, string[]> = {
      Together: ['and', 'both … and', 'not only … but also', 'nor', 'neither … nor'], Choice: ['or', 'either … or'],
      Against: ['but', 'yet', 'although', 'though', 'even though'], Difference: ['whereas'],
      'Leads to': ['because', 'so', 'so … that', 'so that', 'if'],
      /* the brief has it under "leads to"; its card names what the picture shows, in the words of the map */
      'Except in one case': ['unless'],
      /* the brief links these two by "leads to"; their drawing is a line of time, with no arrow */
      'In time': ['as long as', 'in case', 'when', 'while', 'as', 'before', 'after', 'until', 'since', 'as soon as', 'once'],
    };
    expect(Object.fromEntries(Object.keys(NAMES).map(n => [n, words(CONJUNCTIONS.filter(c => linkName(c.id) === n))]))).toEqual(NAMES);
    const NOT_ARROWS = ['as long as', 'in case', 'unless'];
    const system = Object.fromEntries(table(under('## The system')).map(r => [cell(r, 0), cell(r, 2).split(';')[0]?.split(', ').filter(w => !NOT_ARROWS.includes(w))]));
    for(const [name, ws] of Object.entries(NAMES)) if(name !== 'Except in one case') expect([...(system[name.toLowerCase()] ?? [])].sort(), name).toEqual(ws.filter(w => !NOT_ARROWS.includes(w)).sort());
  });
});

describe('what a scene says', () => {
  /** The drawings' document in the words of the brief's review, § True, not true, open. */
  const heard = (md: string): string => straight(md).replace(/that is (not )?so\b/g, (_, not?: string) => `that is ${not ?? ''}true`).replace(/both are so\b/g, 'both are true');
  it('is what the drawings\' document gives for four of them', () => {
    const examples = heard(under('## States, keyboard, screen readers', DRAWINGS));
    expect(says('because')).toBe('It rains: that is true. We are in: that is true. The first leads to the second. “Because” stands with the rain.');
    expect(says('if')).toBe('It is open whether it rains. It is open whether we are in. The first would lead to the second. “If” stands with the rain.');
    expect(says('unless')).toBe('It is open whether it rains. It is open whether we are out. We go out in the ordinary course; only the rain would stop it. “Unless” stands with the rain.');
    for(const id of ['because', 'if', 'unless'] as const) expect(examples, id).toContain(straight(says(id)));
    expect(says('both-and')).toBe('It is cold: that is true. It rains: that is true. The two go together. “Both” stands with the cold, “and” with the rain.');
  });

  it('tells each link by its words, and leads to by the states', () => {
    const drawings = heard(DRAWINGS).toLowerCase();
    const middle: Partial<Record<SceneId, string>> = {
      and: 'The two go together', 'not-only': 'The two go together, and the second counts more', or: 'One of the two, not yet chosen', 'either-or': 'One of the two and not both, not yet chosen',
      because: 'The first leads to the second', if: 'The first would lead to the second', 'so-that': 'The first is meant to lead to the second', 'x.if-umbrella': 'The first would lead to the second',
      'so-degree': 'The first reaches a degree that leads to the second', but: 'You would expect the first to lead to our staying in; it does not', 'x.even-if': 'You would expect the first to lead to our staying in; it does not',
      whereas: 'At one time or place it rains, at another it is dry: both are true. The two are not alike',
    };
    for(const [id, s] of Object.entries(middle)){
      expect(says(id as SceneId), id).toContain(`${s}. `);
      expect(drawings, id).toContain(s.toLowerCase());
    }
    expect(says('whereas'), 'never that it rains and is dry at once').toBe('At one time or place it rains, at another it is dry: both are true. The two are not alike. “Whereas” stands with the dry weather.');
    expect(says('nor')).toBe('It is cold: that is not true. It rains: that is not true. The two go together. “Nor” stands with the rain.');
    expect(says('x.however')).toBe('It rains: that is true. We are out: that is true. You would expect the first to lead to our staying in; it does not. “However” stands with us. A full stop stands between them.');
  });

  it('tells a line of time in the sentence of the drawings\' table, then the word at its part', () => {
    const drawings = straight(DRAWINGS);
    for(const id of SCENE_IDS){
      const s = scene(id);
      expect(s.says !== undefined, id).toBe(s.marks.k === 'time');
      if(s.says === undefined) continue;
      expect(drawings, id).toContain(`| ${straight(s.says)} |`);
      expect(says(id), id).toMatch(new RegExp(`^On a line of time, ${s.says}\\. “[A-Z][a-z ]+” stands with (the rain|the dry weather|us)\\.$`));
    }
    expect(SCENE_IDS.filter(id => scene(id).says && says(id).endsWith('stands with us.'))).toEqual(['as', 'after.2']);
    expect(says('as-long-as')).toMatch(/“As long as” stands with the dry weather\.$/);
  });

  it('is whole sentences, with no mark of HTML in them', () => {
    for(const id of SCENE_IDS) expect(says(id), id).toMatch(/^[A-Z“][^<>"&]*\.$/);
  });
});

/* ---------- the other parts ---------- */
describe('the first drawing', () => {
  it('is the brief\'s twelve as six pairs, three of them one link seen from two ends', () => {
    expect(FIRST.map(p => p.pair.map(id => scene(id).words[0]?.text))).toEqual([['and', 'or'], ['because', 'so'], ['although', 'but'], ['if', 'unless'], ['before', 'after'], ['when', 'until']]);
    const one = FIRST.filter(p => p.one);
    expect(one).toHaveLength(3);
    for(const p of FIRST) expect(scene(p.pair[0]).marks === scene(p.pair[1]).marks, p.pair.join()).toBe(!!p.one);
    /* the brief's table of the three has their captions, by the part the word stands with */
    const ends = table(under('## The system'), 1).flatMap(r => [cell(r, 1), cell(r, 2)]);
    expect(one.flatMap(p => p.pair.map(id => said(scene(id).caption)))).toEqual(ends);
  });

  it('explains five marks, by the legend\'s own words', () => {
    expect(FIRST_KEYS.map(k => k.name)).toEqual(['In', 'Full', 'Broken outline', 'Arrow', 'Stem']);
    for(const k of FIRST_KEYS) expect(LEGEND.flatMap(c => c.keys), k.name).toContain(k);
  });
});

describe('the legend', () => {
  it('has the words of the drawings\' document, in five clusters of 3, 3, 4, 9 and 5 marks, none twice', () => {
    expect(LEGEND.map(c => c.keys.length)).toEqual([3, 3, 4, 9, 5]);
    const legend = plain(under('## The legend, as on the page', DRAWINGS)), keys = LEGEND.flatMap(c => c.keys);
    for(const c of LEGEND) expect(legend, c.name).toContain(c.name.toLowerCase());
    for(const k of keys) expect(REVIEWED.has(said(k.means)) || legend.includes(`${k.name.toLowerCase()} — ${straight(k.means).toLowerCase()}`), k.name).toBe(true);
    expect(new Set(keys.map(k => k.icon)).size).toBe(24);
    expect(new Set(keys.map(k => k.name)).size).toBe(24);
  });
});

describe('the map', () => {
  it('is the brief\'s table: nineteen wishes, each with its words and what else says it', () => {
    const rows = table(under('## The map by meaning'));
    expect(rows).toHaveLength(19);
    expect(MAP.map(w => [w.say.toLowerCase(), w.words.map(wordOf).join(', '), w.also.map(said).join('; ')])).toEqual(rows.map(r => [cell(r, 0), cell(r, 1), cell(r, 2)]));
  });

  it('leads to every one of the thirty, a link by its own word', () => {
    const links = MAP.flatMap(w => w.also).flatMap(a => [...a.matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/g)].map(m => [m[1], m[2]]));
    for(const [id, text] of links) expect(wordOf(id as SceneId), text).toBe(text);
    expect([...new Set([...MAP.flatMap(w => w.words), ...links.map(l => l[0])])].sort()).toEqual(CONJUNCTIONS.map(c => c.id).sort());
  });

  it('has the design\'s icons for its links, in the order of its rows, and none of its own for a row of time', () => {
    expect(MAP.map(w => w.icon)).toEqual(['line', 'denied', 'fork', 'arrow-wall', 'differs', ...Array<string>(4).fill('arrow'), 'broken-wall', ...Array<undefined>(9).fill(undefined)]);
    for(const w of MAP) expect(scene(w.words[0] ?? 'and').marks.k, w.say).toBe(w.icon ? 'link' : 'time');
  });
});

describe('the sets that are confused', () => {
  const rows = table(under('## The pairs that are confused'));
  it('are the brief\'s twenty, in its order, each with its difference and its note', () => {
    expect(rows).toHaveLength(20);
    expect(PAIRS.map(p => p.words)).toEqual(rows.map(r => cell(r, 0)));
    PAIRS.forEach((p, i) => {
      expect(inBrief(p.difference, cell(rows[i] ?? [], 1)), p.difference).toBe(true);
      if(p.note === undefined) expect(cell(rows[i] ?? [], 3), p.words).toBe('');
      else expect(inBrief(p.note, cell(rows[i] ?? [], 3)), p.note).toBe(true);
    });
  });

  it.each(PAIRS.map((p, i) => [p.words, p, i] as const))('%s: every sentence of the brief stands under a drawing or under them all, once', (_words, p, i) => {
    const compare = cell(rows[i] ?? [], 2), under = (p.figures ?? []).map(f => said(f.text ?? scene(f.scene).caption));
    const lines = (p.compare ?? []).map(said);
    for(const s of lines) expect(under, 'not twice').not.toContain(s);
    expect([...under.filter(s => compare.includes(s)), ...lines].reduce((rest, s) => { expect(rest).toContain(s); return rest.replace(s, ''); }, compare).trim()).toBe('');
  });

  it('have the design\'s drawings, eleven sets of them, three figures in two', () => {
    expect(Object.fromEntries(PAIRS.flatMap(p => p.figures ? [[p.words, p.figures.map(f => f.scene)]] : []))).toEqual({
      'because, so': ['because', 'so'], 'although, but': ['although', 'but'], 'although, whereas': ['although', 'x.whereas'], 'even though, even if': ['even-though', 'x.even-if'],
      'if, when': ['if', 'when'], 'if, in case': ['x.if-umbrella', 'in-case'], 'when, while, as': ['when', 'while', 'as'], 'after, as soon as, once': ['after', 'as-soon-as', 'once'],
      'until, by the time': ['until', 'x.by-the-time'], 'so, so that': ['so', 'so-that'], 'either, neither': ['either-or', 'neither-nor'] });
  });

  it('say of two sets that the drawing is the same, and it is', () => {
    expect(PAIRS.filter(p => p.alike).map(p => p.words)).toEqual(['because, as, since', 'but, yet']);
    expect(SAME_DRAWING).toBe('The drawing is the same.');
    expect(new Set((['because', 'as.2', 'since.2'] as const).map(id => scene(id).marks)).size).toBe(1);
    expect(scene('yet').marks).toBe(scene('but').marks);
  });
});

describe('the linking adverbs, British and American', () => {
  it('are the brief\'s six, each with its two sentences', () => {
    expect(ADVERBS.map(a => [a.conjunction, a.adverb, said(a.joined), said(a.apart)])).toEqual(table(under('## Linking adverbs')));
    for(const a of ADVERBS) expect(CONJUNCTIONS.some(c => c.word === a.conjunction), a.conjunction).toBe(true);
  });

  it('are the brief\'s nine points, each with both varieties, and give no count', () => {
    const rows = table(under('## British and American'));
    expect(VARIETIES.map(v => v.name.toLowerCase())).toEqual(rows.map(r => cell(r, 0)));
    VARIETIES.forEach((v, i) => { for(const [n, s] of [[1, v.british], [2, v.american]] as const) expect(inBrief(s, cell(rows[i] ?? [], n)), s).toBe(true); });
    expect(VARIETIES).toHaveLength(9);
    for(const v of VARIETIES) expect(`${v.british} ${v.american}`, v.name).not.toMatch(/\d/);
  });
});

/* ---------- the prose of the page ---------- */
describe('the prose in the page\'s HTML', () => {
  /** What is not the brief's word for word: the page's own few lines, and what it adapts. */
  const OWN = [
    'This page draws its pictures and fills its cards with JavaScript. Without it, only the headings and the notes are here.',
    /* the drawings' document's line */
    'The large dot is the full stop: two sentences, and the same link.',
    /* two points of the brief in one */
    'Most are words of writing. Speech has the conjunction, or though at the end. Otherwise and meanwhile are everyday words; the other four are more formal.',
  ];
  const blocks = [...PAGE.slice(PAGE.indexOf('<main')).matchAll(/<(p|li|div)(?: class="(?:sub|lead|foot)")?>((?:(?!<\/?(?:p|li|ul|div)\b)[\s\S])*)<\/\1>/g)]
    .map(m => straight(textOf((m[2] ?? '').replace(/<strong class="point">[^<]*<\/strong>/, ''))));

  it('is the brief\'s, word for word, but for three lines written down here', () => {
    const brief = plain(BRIEF);
    expect(blocks.length).toBeGreaterThan(50);
    expect(blocks.filter(b => !inBrief(b, brief))).toEqual(OWN);
  });

  it('has every point of how a sentence is built, in the brief\'s table', () => {
    const rows = table(under('## How the sentence is built'));
    for(const [i, way] of ['Between', 'Either order', 'Double'].entries()){
      const note = new RegExp(`<h3>${way}</h3>([\\s\\S]*?)</ul>`).exec(PAGE)?.[1] ?? '';
      expect([...note.matchAll(/<strong class="point">([^<]*)<\/strong> ([^<]*)</g)].map(m => [said(m[1] ?? ''), said(m[2] ?? '')]), way).toEqual(rows.map(r => [cell(r, 0), cell(r, i + 1)]));
    }
  });

  it('begins each note on where the pattern breaks as a sentence of its own: a capital, then its subject', () => {
    /* a heading is not the first half of its paragraph: these are the first words of each, to be read when one changes */
    const FIRST_WORDS = ['After when, while, as, before, after, until, as soon as, once and if, unless, as long as, in case, the present is used', 'Some languages mark both parts',
      'After a negative word that opens the clause, the auxiliary verb stands', 'Two nouns with both … and take', 'A sentence with not … because can be read', 'It is good English',
      'In careful writing a subordinate clause does not stand', 'After when, while, if, unless, until, once, although and though, the subject and be may go', "\"If you're hungry, there's some soup.\"", "\"If it rained, we'd stay in\" is"];
    const part = /<section class="block" id="breaks">([\s\S]*?)<\/section>/.exec(PAGE)?.[1] ?? '';
    const begins = [...part.matchAll(/<h3>[^<]*<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(m => straight(textOf(m[1] ?? '')));
    expect(begins).toHaveLength(FIRST_WORDS.length);
    begins.forEach((b, i) => {
      expect(b.startsWith(FIRST_WORDS[i] ?? 'no note'), b.slice(0, 60)).toBe(true);
      expect(b).toMatch(/^"?[A-Z]/);
    });
  });

  it('has each of the ten places where the pattern breaks', () => {
    const names = [...under('## Where the pattern breaks').matchAll(/^\*\*([^*]+)\*\*|^\*\*An \*if\* that is not a condition\.\*\*/gm)].map(m => bare(plain(m[1] ?? 'An if that is not a condition')));
    expect(names).toHaveLength(10);
    const part = /<section class="block" id="breaks">([\s\S]*?)<\/section>/.exec(PAGE)?.[1] ?? '';
    expect([...part.matchAll(/<h3>([^<]*)<\/h3>/g)].map(m => said(m[1] ?? ''))).toEqual(names);
  });
});

/* ---------- the HTML inside the data ---------- */
describe('the HTML inside the data', () => {
  it('is <b>, <s> and links within the site alone, and nothing in the plain strings', () => {
    for(const s of RICH) expectMarkup(s);
    for(const s of PLAIN) expect(s, s).not.toMatch(/[<>&"]/);
  });

  it('links only to parts and cards the page has, and to one card of the prepositions', () => {
    const targets = [...RICH, PAGE].flatMap(s => [...s.matchAll(/<a href="([^"]+)"/g)].map(m => m[1] ?? ''));
    expect(targets.length).toBeGreaterThan(20);
    const here = [...[...PAGE.matchAll(/\sid="([^"]+)"/g)].map(m => m[1] ?? ''), ...CONJUNCTIONS.map(c => c.id)];
    expect(targets.filter(t => !(t.startsWith('#') && here.includes(t.slice(1))))).toEqual(['prepositions.html#before', 'tenses.html']);
  });

  it('gives every struck form its right one, after an arrow, but for the two the review names', () => {
    /* what may stand between them: a remark in brackets, and a second struck form for the same right one */
    const RIGHT = /<\/s>(?: \([^)]*\))?(?:, <s>[^<]*<\/s>(?: \([^)]*\))?)*\.? → (?!<s>)[“<\w]/y;
    const alone = [...RICH, PAGE].flatMap(s => [...s.matchAll(/<s>([^<]*)(?=<\/s>)/g)].filter(m => { RIGHT.lastIndex = m.index + m[0].length; return !RIGHT.test(s); }).map(m => straight(m[1] ?? '')));
    /* the first stands straight after its right form, the second beside two */
    expect(alone).toEqual(['So we stayed in, it was raining.', 'and but']);
  });

  it('closes every quotation mark it opens, one inside no other', () => {
    for(const s of [...RICH, ...PLAIN, PAGE]) expect(textOf(s).replace(/[^“”]/g, ''), s.slice(0, 80)).toMatch(/^(“”)*$/);
  });

  it('writes curly quotes and apostrophes, one space between words and none at the ends', () => {
    for(const s of [...RICH, ...PLAIN]){
      expect(textOf(s), s).not.toMatch(/['"`]/);
      expect(s.includes('  '), s).toBe(false);
      expect(s, s).toBe(s.trim());
    }
  });
});
