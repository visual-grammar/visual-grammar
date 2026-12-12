/* The parts of english/tenses.html that are made from the data, as text:
   the overview's rows, the board, the patterns, the cards, the tooltip. */
import { describe, expect, it } from 'vitest';
import { GROUP_NOTE, SHAPES, T, TIME, TIMES } from '../../src/english/tenses/data.ts';
import type { Tense } from '../../src/english/tenses/data.ts';
import {
  BOARD_ORDER, boardHtml, cardHtml, dotsHtml, overviewHtml, patternsHtml, shapeLegendHtml, tenseGroupsHtml, tipHtml,
} from '../../src/english/tenses/markup.ts';

/* ---------- reading the HTML back ---------- */
interface El { name: string; attrs: Record<string, string>; kids: (El | string)[] }

const VOID = ['br'];

/** Reads HTML text into a tree and fails if it is not well formed: every attribute
    quoted, every element closed in the right order, no stray < or >. */
function parse(html: string): El {
  const root: El = { name: '#root', attrs: {}, kids: [] };
  const open: El[] = [root];
  const token = /<(\/?)([a-z][a-z0-9]*)((?:\s+[a-zA-Z][a-zA-Z0-9-]*="[^"<>]*")*)\s*(\/?)>|([^<>]+)/gy;
  let end = 0;
  for(const m of html.matchAll(token)){
    end = m.index + m[0].length;
    const top = open.at(-1) ?? root;
    if(m[5] !== undefined){
      top.kids.push(m[5]);
    } else if(m[1] === '/'){
      if(top.name !== m[2]) throw new Error(`</${m[2]}> closes <${top.name}>`);
      open.pop();
    } else {
      const attrs: Record<string, string> = {};
      for(const a of (m[3] ?? '').matchAll(/([a-zA-Z][a-zA-Z0-9-]*)="([^"]*)"/g)){
        const key = a[1] ?? '';
        if(key in attrs) throw new Error(`${key} is given twice`);
        attrs[key] = a[2] ?? '';
      }
      const el: El = { name: m[2] ?? '', attrs, kids: [] };
      top.kids.push(el);
      if(m[4] !== '/' && !VOID.includes(el.name)) open.push(el);
    }
  }
  if(end !== html.length) throw new Error(`cannot read from ${end}: ${html.slice(end, end + 40)}`);
  if(open.length !== 1) throw new Error(`<${open.at(-1)?.name}> is left open`);
  return root;
}
const els = (el: El): El[] => el.kids.filter((k): k is El => typeof k !== 'string');
const all = (el: El): El[] => els(el).flatMap(k => [k, ...all(k)]);
const text = (el: El): string => el.kids.map(k => typeof k === 'string' ? k : text(k)).join('');
const cls = (el: El, c: string): El[] => all(el).filter(e => (e.attrs['class'] ?? '').split(' ').includes(c));
const named = (el: El, name: string): El[] => all(el).filter(e => e.name === name);
const plain = (s: string): string => s.replace(/<[^<>]*>/g, '');
function only<V>(list: readonly V[]): V {
  expect(list).toHaveLength(1);
  const v = list[0];
  if(v === undefined) throw new Error('nothing there');
  return v;
}
const ids = new Set<string>(T.map(t => t.id));

describe('the overview', () => {
  const root = parse(overviewHtml(T));

  it('has a heading row, then each time followed by its four tenses', () => {
    expect(els(root).map(e => (e.attrs['class'] ?? '').split(' ')[0])).toEqual([
      'ov-head',
      'ov-group', 'ov-row', 'ov-row', 'ov-row', 'ov-row',
      'ov-group', 'ov-row', 'ov-row', 'ov-row', 'ov-row',
      'ov-group', 'ov-row', 'ov-row', 'ov-row', 'ov-row']);
    expect(text(only(cls(root, 'ov-head')))).toBe('PASTNOWFUTUREEXAMPLE');
    expect(cls(root, 'ov-group').map(g => [g.attrs['class'], text(g)])).toEqual([
      ['ov-group t-past', 'Past'], ['ov-group t-present', 'Present'], ['ov-group t-future', 'Future']]);
  });

  it('has a row for every tense, in order, that links to its card', () => {
    const rows = cls(root, 'ov-row');
    expect(rows.map(r => r.attrs['data-id'])).toEqual(T.map(t => t.id));
    rows.forEach((row, i) => {
      const t = T[i];
      expect(row.name).toBe('a');
      expect(row.attrs).toEqual({ class: `ov-row t-${t?.time}`, href: `#${t?.id}`, 'data-id': t?.id });
      expect(text(only(cls(row, 'ov-name')))).toBe(t?.name);
      expect(text(only(cls(row, 'ov-ex')))).toBe(plain(t?.short ?? ''));
    });
  });

  it('leaves a compact timeline box in every row, empty, for the page to draw in', () => {
    const boxes = cls(root, 'tl');
    expect(boxes.map(b => [b.attrs['class'], b.attrs['data-id'], b.kids.length])).toEqual(T.map(t => ['tl compact', t.id, 0]));
  });

  it('writes the short example as it is in the data, bold and all', () => {
    const html = overviewHtml(T);
    for(const t of T) expect(html).toContain(`<span class="ov-ex">${t.short}</span>`);
  });

  it('shows only the tenses it is given', () => {
    const none = parse(overviewHtml([]));
    expect(cls(none, 'ov-group')).toHaveLength(3);
    expect(cls(none, 'ov-row')).toHaveLength(0);
    expect(cls(parse(overviewHtml(T.filter(t => t.time === 'future'))), 'ov-row')).toHaveLength(4);
  });
});

describe('the legend of shapes', () => {
  it('has each shape with its icon, its name, what it means and its aspect', () => {
    const entries = els(parse(shapeLegendHtml(SHAPES)));
    expect(entries).toHaveLength(4);
    entries.forEach((entry, i) => {
      const sh = SHAPES[i];
      expect(only(named(entry, 'svg')).attrs['class']).toBe('ico');
      expect(text(only(named(entry, 'b')))).toBe(sh?.name);
      expect(text(only(named(entry, 'em')))).toBe(`(${sh?.aspect.toLowerCase()})`);
      expect(text(only(named(entry, 'span')))).toBe(`${sh?.name} — ${sh?.what} (${sh?.aspect.toLowerCase()})`);
    });
  });

  it('is empty for no shapes', () => {
    expect(shapeLegendHtml([])).toBe('');
  });
});

describe('the board', () => {
  const root = parse(boardHtml(T));

  it('has each time in capitals, followed by its four tenses', () => {
    expect(els(root).map(e => (e.attrs['class'] ?? '').split(' ')[0])).toEqual([
      'board-side', 'board-cell', 'board-cell', 'board-cell', 'board-cell',
      'board-side', 'board-cell', 'board-cell', 'board-cell', 'board-cell',
      'board-side', 'board-cell', 'board-cell', 'board-cell', 'board-cell']);
    expect(cls(root, 'board-side').map(s => [s.attrs['class'], text(s)])).toEqual([
      ['board-side t-past g0', 'PAST'], ['board-side t-present gs', 'PRESENT'], ['board-side t-future gs', 'FUTURE']]);
  });

  it('orders a time\'s tenses simple, perfect, continuous, perfect continuous', () => {
    expect(BOARD_ORDER).toEqual(['Simple', 'Perfect', 'Continuous', 'Perfect continuous']);
    const want = TIMES.flatMap(time => BOARD_ORDER.map(aspect => T.find(t => t.time === time && t.aspect === aspect)?.id));
    expect(cls(root, 'board-cell').map(c => c.attrs['href'])).toEqual(want.map(id => `#${id}`));
    expect(new Set(want).size).toBe(12);
  });

  it('marks the first two cells of a time with the time\'s group class, and not the other two', () => {
    expect(cls(root, 'board-cell').map(c => c.attrs['class'])).toEqual([
      'board-cell t-past g0', 'board-cell t-past g0', 'board-cell t-past', 'board-cell t-past',
      'board-cell t-present gs', 'board-cell t-present gs', 'board-cell t-present', 'board-cell t-present',
      'board-cell t-future gs', 'board-cell t-future gs', 'board-cell t-future', 'board-cell t-future']);
  });

  it('gives each cell the name, an empty sketch box and the "write" example', () => {
    for(const cell of cls(root, 'board-cell')){
      const t = T.find(x => `#${x.id}` === cell.attrs['href']);
      expect(cell.name).toBe('a');
      expect(text(only(cls(cell, 'mk')))).toBe(t?.name);
      expect(only(cls(cell, 'sk')).attrs).toEqual({ class: 'sk', 'data-id': t?.id });
      expect(only(cls(cell, 'sk')).kids).toHaveLength(0);
      expect(text(only(cls(cell, 'say')))).toBe(plain(t?.write ?? ''));
      expect(text(only(named(cell, 'u')))).toBe(t?.vf);
    }
  });

  it('cannot be made from a list that lacks a tense', () => {
    expect(() => boardHtml([])).toThrow(/no past tense with the aspect "Simple"/);
    expect(() => boardHtml(T.filter(t => t.id !== 'future-perfect'))).toThrow(/no future tense with the aspect "Perfect"/);
  });
});

describe('the patterns', () => {
  const root = parse(patternsHtml(T, SHAPES));

  it('has a heading with the three times, then a row for each shape', () => {
    expect(els(root).map(e => e.attrs['class'])).toEqual(['pat-h', 'pat-row', 'pat-row', 'pat-row', 'pat-row']);
    const head = only(cls(root, 'pat-h'));
    expect(els(head).map(s => [s.attrs['class'], text(s)])).toEqual([
      [undefined, ''], ['t-past', 'Past'], ['t-present', 'Present'], ['t-future', 'Future']]);
  });

  it('labels each row with the shape\'s icon, the aspect and what the shape means', () => {
    cls(root, 'pat-row').forEach((row, i) => {
      const sh = SHAPES[i];
      const label = only(cls(row, 'pat-lbl'));
      expect(only(named(label, 'svg')).attrs['class']).toBe('ico');
      expect(text(only(named(label, 'b')))).toBe(sh?.aspect);
      expect(text(only(named(label, 'span')))).toBe(`${sh?.name} — ${sh?.what}`);
    });
  });

  it('reads across a row from past to future: the same aspect at each time', () => {
    cls(root, 'pat-row').forEach((row, i) => {
      const cells = cls(row, 'pat-cell');
      expect(cells.map(c => c.attrs['class'])).toEqual(['pat-cell t-past', 'pat-cell t-present', 'pat-cell t-future']);
      cells.forEach((cell, j) => {
        const t = T.find(x => x.time === TIMES[j] && x.aspect === SHAPES[i]?.aspect);
        expect(cell.attrs).toEqual({ class: `pat-cell t-${t?.time}`, href: `#${t?.id}`, title: t?.name });
        expect(only(cls(cell, 'sk')).attrs).toEqual({ class: 'sk', 'data-id': t?.id });
        expect(text(only(cls(cell, 'pat-f')))).toBe(`I ${t?.vf}`);
        expect(text(only(named(cell, 'b')))).toBe(t?.vf);
      });
    });
  });

  it('shows every tense once', () => {
    expect(cls(root, 'pat-cell').map(c => c.attrs['href']).sort()).toEqual(T.map(t => `#${t.id}`).sort());
  });

  it('has only its heading for no shapes, and cannot be made from a list that lacks a tense', () => {
    expect(els(parse(patternsHtml(T, []))).map(e => e.attrs['class'])).toEqual(['pat-h']);
    expect(() => patternsHtml([], SHAPES)).toThrow(/no past tense/);
  });
});

describe('a card', () => {
  const cards = T.map(t => [t.id, t, only(els(parse(cardHtml(t))))] as const);

  it.each(cards)('%s: is an article with the tense\'s id, in the colour of its time', (_id, t, card) => {
    expect(card.name).toBe('article');
    expect(card.attrs).toEqual({ class: `card t-${t.time}`, id: t.id });
  });

  it.each(cards)('%s: is headed by the time and aspect, the name, the formula and the summary', (_id, t, card) => {
    const header = only(named(card, 'header'));
    expect(text(only(cls(header, 'eyebrow')))).toBe(`${TIME[t.time]} · ${t.aspect}`);
    expect(text(only(named(header, 'h3')))).toBe(t.name);
    expect(text(only(cls(header, 'formula')))).toBe(t.formula);
    expect(only(cls(header, 'formula')).name).toBe('code');
    expect(text(only(cls(header, 'sum')))).toBe(t.sum);
  });

  it.each(cards)('%s: has an empty timeline box that says in words what the picture shows', (_id, t, card) => {
    const box = only(cls(card, 'tl'));
    expect(box.attrs).toEqual({
      class: 'tl', 'data-id': t.id, role: 'img',
      'aria-label': `Timeline for the ${t.name}. Starts: ${t.start} Ends: ${t.end}`,
    });
    expect(box.kids).toHaveLength(0);
  });

  it.each(cards)('%s: says when the action starts and ends', (_id, t, card) => {
    const se = only(cls(card, 'se'));
    expect(named(se, 'dt').map(text)).toEqual(['Starts', 'Ends']);
    expect(named(se, 'dd').map(text)).toEqual([t.start, t.end]);
  });

  it.each(cards)('%s: lists every use with its example', (_id, t, card) => {
    const uses = els(only(cls(card, 'uses')));
    expect(uses.map(li => [li.kids[0], text(only(named(li, 'span')))])).toEqual(t.uses.map(u => [u[0], plain(u[1])]));
  });

  it.each(cards)('%s: gives three examples marked +, − and ?', (_id, t, card) => {
    const ex = els(only(cls(card, 'ex')));
    expect(ex).toHaveLength(3);
    expect(ex.map(li => cls(li, 'sign').map(s => [text(s), s.attrs['title']]))).toEqual([
      [['+', 'Positive']], [['−', 'Negative']], [['?', 'Question']]]);
    expect(ex.map(li => text(els(li)[1] ?? li))).toEqual(t.ex.map(plain));
  });

  it.each(cards)('%s: has a chip for every signal word and a note for every trap', (_id, t, card) => {
    expect(cls(card, 'chip').map(text)).toEqual([...t.signals]);
    expect(els(only(named(only(cls(card, 'watch')), 'ul'))).map(text)).toEqual(t.watch.map(plain));
  });

  it.each(cards)('%s: has its four headings', (_id, _t, card) => {
    expect(named(card, 'h4').map(text)).toEqual(['Use it for', 'Positive, negative, question', 'Signal words', 'Watch out']);
  });

  it('writes the data\'s own HTML as it is', () => {
    for(const t of T){
      const html = cardHtml(t);
      for(const s of [...t.uses.map(u => u[1]), ...t.ex, ...t.watch]) expect(html).toContain(s);
    }
  });
});

describe('the groups of cards', () => {
  const root = parse(tenseGroupsHtml(T));

  it('are three, one for each time, each with its note and its four cards in order', () => {
    const groups = els(root);
    expect(groups.map(g => [g.name, g.attrs['class'], g.attrs['data-time']])).toEqual(
      TIMES.map(time => ['section', `group t-${time}`, time]));
    groups.forEach((g, i) => {
      const time = TIMES[i] ?? 'past';
      expect(text(only(cls(g, 'group-h')))).toBe(`${TIME[time]} ${GROUP_NOTE[time]}`);
      expect(text(only(named(only(cls(g, 'group-h')), 'small')))).toBe(GROUP_NOTE[time]);
      expect(els(only(cls(g, 'cards'))).map(c => c.attrs['id'])).toEqual(T.filter(t => t.time === time).map(t => t.id));
    });
  });

  it('hold all twelve cards, each id once, and each card as cardHtml writes it', () => {
    expect(named(root, 'article').map(a => a.attrs['id'])).toEqual(T.map(t => t.id));
    const html = tenseGroupsHtml(T);
    for(const t of T) expect(html).toContain(cardHtml(t));
  });

  it('use no id but the cards\', so nothing else can be the target of a link', () => {
    for(const e of all(root)) if(e.attrs['id'] !== undefined) expect(ids.has(e.attrs['id'])).toBe(true);
  });

  it('keep an empty group for a time with no tense', () => {
    const past: Tense[] = T.filter(t => t.time === 'past');
    const groups = els(parse(tenseGroupsHtml(past)));
    expect(groups.map(g => named(g, 'article').length)).toEqual([4, 0, 0]);
  });
});

describe('the tooltip', () => {
  it('says the name of the tense and when it starts and ends', () => {
    expect(tipHtml({ name: 'N', start: 'S.', end: 'E.' })).toBe('<b>N</b><br><i>Starts</i> S.<br><i>Ends</i> E.');
    for(const t of T){
      const tip = parse(tipHtml(t));
      expect(text(tip)).toBe(`${t.name}Starts ${t.start}Ends ${t.end}`);
      expect(named(tip, 'br')).toHaveLength(2);
    }
  });
});

describe('the dots of the carousel', () => {
  it('are one button for each view, each saying which view it shows', () => {
    const dots = els(parse(dotsHtml(3)));
    expect(dots.map(d => [d.name, d.attrs['type'], d.attrs['aria-label']])).toEqual([
      ['button', 'button', 'Show view 1'], ['button', 'button', 'Show view 2'], ['button', 'button', 'Show view 3']]);
    expect(dotsHtml(0)).toBe('');
  });
});
