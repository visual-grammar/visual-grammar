// @vitest-environment happy-dom
/* english/quantity.html with its script: what a reader sees and can do.
   Nothing on this page is measured or drawn again, so happy-dom, which has no
   layout, needs no help; what needs layout is in tests/e2e/english-quantity.spec.ts. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AGREEMENT, BESIDE, COUNTED, FIRST_KEYS, FORM_COLUMNS, GROUPS, KINDS, LEGEND, MAP_COLUMNS, MAP_ROWS, MEANINGS, NUMBERS, NUMBER_KEYS, PAIRS, QUANTITY, SAME_EGGS, STEPS,
  SURPRISES, UNITS, VARIETIES, WORDS } from '../../src/english/quantity/data.ts';
import { iconSvg, sceneSvg } from '../../src/english/quantity/draw.ts';
import { init } from '../../src/english/quantity/page.ts';
import { SCENE_IDS, says, scene } from '../../src/english/quantity/scenes.ts';
import type { SceneId } from '../../src/english/quantity/scenes.ts';
import { readToc } from '../../src/shell/toc.ts';
import { read } from '../helpers/repo.ts';
import { styleOf } from '../helpers/topic.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/quantity.html'), 'utf8');
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace('<script src="quantity.js"></script>', '');
const STYLE = styleOf('english/quantity.html');
/** The places the script fills. */
const FILLED = ['first-steps', 'same-eggs', 'first-keys', 'legend', 'tiles', 'map-table', 'counted', 'kinds', 'units', 'surprises', 'meanings', 'form-table', 'agreement-table', 'cards', 'sets',
  'number-lines', 'number-keys', 'variety-points'];
/** What the keyboard can stop at. */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]';

function must(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector<HTMLElement>(sel);
  if(!el) throw new Error(`the page has no ${sel}`);
  return el;
}
const list = (sel: string, root: ParentNode = document): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(sel)];
const texts = (sel: string, root: ParentNode = document): string[] => list(sel, root).map(e => e.textContent);
/** What an element says to a screen reader: its text without what is hidden, which is the drawings and their labels. */
function said(el: HTMLElement): string {
  const copy = el.cloneNode(true) as HTMLElement;
  for(const h of list('[aria-hidden="true"]', copy)) h.remove();
  return copy.textContent;
}
/** HTML text as the document writes it back: its text, or its markup. */
const parsed = (html: string): HTMLElement => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const text = (html: string): string => parsed(html).textContent;
const sceneOf = (el: HTMLElement): string | undefined => must('.scene', el).dataset['scene'];
/** Markdown as a reader sees it on the page, without the brief's own doubts. */
const plain = (s: string): string => s.replace(/\r\n/g, '\n').replace(/\s*\*\*\(to\s+verify\)\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]|~~/g, '').replace(/'/g, '’')
  .replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/\s+/g, ' ').trim();

beforeEach(() => { document.body.innerHTML = BODY; });

describe('the page as it is written', () => {
  it('loads its script as one classic script at the end of the body, and has no script of its own', () => {
    expect(PAGE.match(/<script\b[^>]*>/g)).toEqual([
      '<script src="../assets/shell.js" data-lang="en" data-topic="quantity">', '<script src="quantity.js">']);
    expect(PAGE).toMatch(/<script src="quantity\.js"><\/script>\s*<\/body>\s*<\/html>\s*$/);
    expect(PAGE.indexOf('<script src="../assets/shell.js"')).toBeLessThan(PAGE.indexOf('</head>'));
    expect(PAGE, 'no inline handler').not.toMatch(/\son[a-z]+=/);
  });

  it('has the design\'s parts in its order: the idea, the twenty-eight, the map, countable or not, form, each word, the pairs, numbers, the varieties, the note', () => {
    expect([...must('main').children].map(e => e.id || e.className)).toEqual(['hero', 'panel first', 'glance', 'map', 'countable', 'form', 'words', 'pairs', 'numbers', 'varieties', 'note']);
    expect(texts('h1')).toEqual(['English quantity, drawn']);
    expect(texts('main > section > h2')).toEqual(['The twenty-eight at a glance', 'The map: what do you want to say?', 'Countable or not', 'Form and agreement', 'Each word', 'Words that are often confused', 'Beside a number',
      'British and American English', 'A note on terms, and what is left out']);
  });

  it('says nothing the brief or the drawings do not say, sentence by sentence', () => {
    const source = `${plain(read('.ai', 'languages', 'english', 'quantity.md'))} ${plain(read('.ai', 'drawings', 'english-quantity.md'))}`.replaceAll('§ ', '').replaceAll(' ,', ',').replace(/[“”]/g, '').toLowerCase();
    const inIt = (s: string): boolean => source.includes(s.replace(/[“”]/g, '').replace(/[.]$/, '').replace(/^(Also called|It covers) /, '').toLowerCase());
    const OWN = [
      /* how to use the page, and what it says when it has no script */
      'English quantity, drawn', 'Choose a word to go to its card.', 'This page draws its pictures and fills its cards with JavaScript.', 'Without it, only the headings and the notes are here.',
      /* two headings, and two lines whose words stand in two cells of the brief's table */
      'A note on terms, and what is left out', 'What is left out, and what is simplified',
      'Someone, anything, nowhere, everybody follow some, any, no, every; nothing new to draw.', 'Both … and, either … or, neither … nor: they join; the Conjunctions page has them.',
    ];
    const strange = list('main h1, main h2, main h3, main p, main li, main .foot').filter(e => !e.querySelector('p, li')).flatMap(e =>
      e.textContent.replace(/\s+/g, ' ').trim().split(/(?<=[.?!”])\s+(?=[A-Z“])/)).filter(s => !OWN.includes(s) && !inIt(s)
        /* or a name and what is said of it, from two cells */
        && !/: | — /.exec(s)?.[0].split('\n').some(sep => [s.slice(0, s.indexOf(sep)), s.slice(s.indexOf(sep) + sep.length)].every(inIt)));
    expect(strange).toEqual([]);
  });

  it('has the two arrowheads, 5 by 5, their tip 2 past the end of a line, and nothing else to point at', () => {
    expect(list('svg defs > *').map(e => `${e.tagName.toLowerCase()}#${e.id}`)).toEqual(['marker#arr-hop', 'marker#arr-way']);
    for(const m of list('marker')){
      expect(['refX', 'refY', 'markerWidth', 'markerHeight', 'markerUnits', 'orient'].map(a => m.getAttribute(a)), m.id).toEqual(['3', '2.5', '5', '5', 'userSpaceOnUse', 'auto']);
      expect(must('path', m).getAttribute('d'), m.id).toBe('M0 0L5 2.5L0 5z');
    }
  });

  it('leaves empty the places its script fills, and stops at once if one is not there', () => {
    for(const id of FILLED) expect(must(`#${id}`).innerHTML, id).toBe('');
    must('#sets').remove();
    expect(() => { init(document); }).toThrow('quantity: the page has no #sets');
  });

  it('keeps its scenes at a pixel to the unit or more by its own style, whatever the page\'s width', () => {
    expect(STYLE).toContain('.tile .scene,.mx .scene{flex:none;width:96px}');
    expect(STYLE).toContain('.tile .scene.jug,.mx .scene.jug{width:48px}');
    expect(STYLE).toContain('.scene{display:block;width:100%;max-width:180px}');
    expect(STYLE).toContain('.scene.jug{max-width:90px}');
  });
});

describe('the page once filled', () => {
  beforeEach(() => { init(document); });

  it('has no place left empty, and no id twice', () => {
    for(const id of FILLED) expect(must(`#${id}`).children.length, id).toBeGreaterThan(0);
    const ids = list('[id]').map(e => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('leads every link to a part of the page that is there', () => {
    const targets = list('a[href]').map(a => a.getAttribute('href') ?? '');
    expect(targets.every(h => h.startsWith('#'))).toBe(true);
    for(const h of targets) expect(document.getElementById(h.slice(1)), h).not.toBeNull();
  });

  it('gives the pane "On this page" fifteen entries: nine parts, and the six groups under Each word', () => {
    const found = readToc(document);
    expect(found).toHaveLength(15);
    expect(found.map(e => e.id)).toEqual(['glance', 'map', 'countable', 'form', 'words', ...GROUPS.map(g => g.id), 'pairs', 'numbers', 'varieties', 'note']);
    expect(found.filter(e => e.level === 3).map(e => e.text), 'the groups by name alone').toEqual(GROUPS.map(g => g.name));
  });

  it('keeps its headings in steps: no level is skipped', () => {
    const heads = list('main h1, main h2, main h3, main h4, main h5, main h6'), levels = heads.map(h => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    levels.forEach((l, i) => { if(i) expect(l - (levels[i - 1] ?? 0), `at the heading ${heads[i]?.textContent ?? ''}`).toBeLessThanOrEqual(1); });
  });

  it('gives the keyboard links only, and the one table that has none and scrolls, which is named', () => {
    const stops = list(FOCUSABLE, must('main')), panel = stops.filter(e => !e.matches('a[href^="#"]'));
    expect(panel.map(e => [e.className, e.getAttribute('role'), e.getAttribute('aria-label'), e.getAttribute('tabindex')])).toEqual([['scroll', 'region', 'The twenty-eight words, with a noun and without one', '0']]);
    const ways = MAP_ROWS.reduce((n, r) => n + r.eggs.length + r.milk.length, 0);
    expect([list('#tiles a').length, list('#map-table a').length]).toEqual([28, ways]);
    expect(stops.length, 'and one link in a sentence').toBe(28 + ways + 2);
  });

  it('draws each scene as its data says, and says it in words or leaves it to the words beside it', () => {
    const boxes = list('.scene'), known = new Set<string>(SCENE_IDS);
    expect(boxes.length).toBeGreaterThan(150);
    for(const b of boxes){
      const id = b.dataset['scene'] ?? '';
      expect(known.has(id), id).toBe(true);
      const s = scene(id as SceneId);
      expect(b.innerHTML, id).toBe(parsed(sceneSvg(s)).innerHTML);
      expect(must('svg', b).getAttribute('aria-hidden'), id).toBe('true');
      expect(b.className, `${id}: a jug alone is half as wide`).toBe(s.size === 'jug' ? 'scene jug' : 'scene');
      if(b.closest('.card, #sets, #counted, #number-lines')){
        expect([b.getAttribute('role'), b.hasAttribute('aria-hidden')], id).toEqual(['img', false]);
        /* a figure of a pair may name two words for one drawing; the test of the pairs says which */
        if(!b.closest('#sets')) expect(b.getAttribute('aria-label'), id).toBe(says(id as SceneId));
      } else {
        expect([b.hasAttribute('role'), b.hasAttribute('aria-label'), b.getAttribute('aria-hidden')], id).toEqual([false, false, 'true']);
      }
    }
    expect(new Set(boxes.map(b => b.dataset['scene'])).size, 'every scene is on the page').toBe(SCENE_IDS.length);
  });
});

describe('the first drawing', () => {
  beforeEach(() => { init(document); });

  it('has five steps in words, a tray and a jug each, one bracket that says what it means, and five keys', () => {
    expect(list('#first-steps li').map(li => [must('.step-words', li).textContent, ...list('.scene', li).map(s => s.dataset['scene'])])).toEqual(STEPS.map(s => [s.words.join(' '), s.eggs, s.milk]));
    const bracket = must('#first-steps .some');
    expect([bracket.getAttribute('role'), bracket.getAttribute('aria-label')]).toEqual(['img', 'some: an amount between none and all; the word does not say how much']);
    expect(must('b', bracket).getAttribute('aria-hidden')).toBe('true');
    expect(texts('#first-keys > span > span')).toEqual(FIRST_KEYS.map(k => `${k.name} — ${k.means}`));
  });

  it('shows the same three eggs over a few and over few', () => {
    expect(list('#same-eggs > li').map(li => [must('b', li).textContent, sceneOf(li)])).toEqual(SAME_EGGS.map(s => [s.word, s.scene]));
  });
});

describe('the twenty-eight at a glance', () => {
  beforeEach(() => { init(document); });

  it('has a legend of five clusters, each mark with its icon hidden and its words not', () => {
    expect(list('#legend .cluster').map(c => [must('h3', c).textContent, ...texts('.legend > div > span', c)])).toEqual(
      LEGEND.map(c => [c.name, ...c.keys.map(k => `${k.name} — ${k.means}`)]));
    expect(list('#legend .legend svg').map(s => s.outerHTML)).toEqual(LEGEND.flatMap(c => c.keys.map(k => parsed(iconSvg(k.icon)).innerHTML)));
    expect(list('#legend [aria-hidden]').every(e => e.tagName.toLowerCase() === 'svg')).toBe(true);
  });

  it('has a tile for each, in its group under its question, that leads to its card and is named by its word and its captions', () => {
    expect(list('#tiles .tile-group').map(g => [must('h3', g).firstChild?.textContent?.trim(), must('h3 small', g).textContent, list('a.tile', g).length])).toEqual(
      GROUPS.map(g => [g.name, g.asks, QUANTITY.filter(w => w.group === g.id).length]));
    expect(list('#tiles a.tile').map(a => [a.getAttribute('href'), said(a), ...list('.scene', a).map(s => s.dataset['scene'])])).toEqual(QUANTITY.map(w => {
      const shown = w.drawn.filter(d => !d.alone);
      return [`#${w.id}`, [w.word, ...shown.map(d => d.text)].join(' '), ...shown.map(d => d.scene)];
    }));
    expect(list('#tiles li.two').map(li => li.dataset['word']), 'two boxes and two jugs take two places').toEqual(['more']);
  });
});

describe('the tables', () => {
  beforeEach(() => { init(document); });

  it('make the map: a head for each column and each meaning, its phrases links, a dash where a word cannot stand', () => {
    expect(list('#map-table thead th').map(h => [h.getAttribute('scope'), h.textContent])).toEqual(MAP_COLUMNS.map(c => ['col', c]));
    expect(texts('#map-table tbody th[scope="row"]')).toEqual(MAP_ROWS.map(r => r.want));
    expect(list('#map-table tbody tr').map(r => list('td', r).map(c => list('a', c).map(a => [a.getAttribute('href'), said(a), must('b', a).textContent, ...list('.scene', a).map(s => s.dataset['scene'])]))))
      .toEqual(MAP_ROWS.map(r => [r.eggs, r.milk].map(c => c.map(w => [`#${w.to}`, w.text, w.text, ...(w.scene === undefined ? [] : [w.scene])]))));
    for(const c of list('#map-table td').filter(d => !d.querySelector('a'))) expect(c.textContent).toBe('–');
    /* a screen reader may pass over a dash, so each one has words, in the map, in the table of forms and on the cards */
    const dashes = list('td, dd').filter(c => c.textContent === '–');
    expect(dashes.length).toBeGreaterThan(80);
    expect(dashes.every(c => c.querySelector('[role="img"]')?.getAttribute('aria-label') === 'not possible')).toBe(true);
  });

  it('make the table of forms: a row for each word, a dash where it cannot stand', () => {
    expect(texts('#form-table thead th')).toEqual(['Word', ...FORM_COLUMNS]);
    expect(list('#form-table tbody tr').map(r => texts('th, td', r))).toEqual(QUANTITY.map(w => [w.word, ...w.form.map(f => f ?? '–')]));
  });

  it.each([['kinds', KINDS], ['units', UNITS], ['surprises', SURPRISES], ['meanings', MEANINGS], ['agreement-table', AGREEMENT]] as const)('make %s, with a head for each column and each row', (id, t) => {
    const table = must(`#${id}`);
    expect(texts('thead tr > *', table)).toEqual(t.heads);
    expect(list('tbody tr', table).map(r => texts('th, td', r))).toEqual(t.rows.map(r => r.map(text)));
    expect(list('thead th', table).every(h => h.getAttribute('scope') === 'col')).toBe(true);
    expect(list('tbody tr', table).every(r => list('th[scope="row"]', r).length === 1)).toBe(true);
    /* what stacks on a phone keeps the parts of a table by their roles */
    expect([table.className, table.getAttribute('role')]).toEqual(t.stacks ? ['stack', 'table'] : ['', null]);
    expect(list('[role]', table).map(e => e.getAttribute('role'))).toEqual(t.stacks
      ? ['rowgroup', 'row', ...t.heads.map(h => h ? 'columnheader' : 'cell'), 'rowgroup', ...t.rows.flatMap(() => ['row', 'rowheader', 'cell', 'cell'])] : []);
  });
});

describe('the twenty-eight cards', () => {
  beforeEach(() => { init(document); });

  it('stand in their six groups, in the data\'s order', () => {
    expect(list('#cards > section.group').map(g => [g.id, list('article.card', g).length])).toEqual(GROUPS.map(g => [g.id, QUANTITY.filter(w => w.group === g.id).length]));
    expect(list('#cards article.card').map(c => c.id)).toEqual(QUANTITY.map(w => w.id));
  });

  it.each(QUANTITY.map(w => [w.word, w] as const))('%s says what the data says', (_word, w) => {
    const card = must(`#cards [id="${w.id}"]`);
    /** The list under a small heading of the card, and none where the card has not that heading. */
    const under = (head: string): string[] => list('h5', card).filter(h => h.textContent === head).flatMap(h => texts('li, .chip', h.parentElement ?? card));
    expect([must('.eyebrow', card).textContent, must('h4', card).textContent, must('.formula', card).textContent, must('.sum', card).textContent])
      .toEqual([GROUPS.find(g => g.id === w.group)?.name, w.word, w.against, text(w.meaning)]);
    expect(list('.scenes > li', card).map(li => [sceneOf(li), must('b', li).textContent, must('.phrase', li).textContent])).toEqual(w.drawn.map(d => [d.scene, scene(d.scene).phrase, d.text]));
    expect(must('.scenes', card).classList.contains('eggs-jug'), 'columns of two and one, unless the first two scenes are as wide').toBe(!w.drawn.slice(0, 2).every((d, _i, two) => two.length === 2 && scene(d.scene).size === 'wide'));
    expect(list('.forms > div', card).map(d => [must('dt', d).textContent, must('dd', d).textContent])).toEqual(
      w.form.map((f, i) => [FORM_COLUMNS[i], f ?? '–']));
    expect(list('.uses > li', card).map(li => [[...li.childNodes].filter(c => c.nodeName !== 'SPAN').map(c => c.textContent).join(''), ...texts(':scope > span', li)])).toEqual(
      w.uses.map(u => [text(u.lead ?? ''), ...u.examples.map(text)]));
    expect(under(WORDS.usage)).toEqual(w.usage.map(text));
    expect(under(WORDS.signals)).toEqual(w.signals);
    expect(under(WORDS.also)).toEqual(BESIDE.filter(b => b.on.includes(w.id)).map(b => `${b.words} — ${text(b.text)}`));
    expect(under(WORDS.watch)).toEqual(w.traps.map(text));
    expect(list('h5', card).every(h => (h.nextElementSibling?.children.length ?? 0) > 0), 'no heading over nothing').toBe(true);
  });
});

describe('the counted, the pairs, the numbers and the varieties', () => {
  beforeEach(() => { init(document); });

  it('puts three eggs, some milk and three glasses of milk side by side', () => {
    expect(list('#counted > li').map(li => [sceneOf(li), must('b', li).textContent])).toEqual(COUNTED.map(id => [id, scene(id).phrase]));
  });

  it('puts each pair\'s difference, its figures under their words, its sentences, then where both are right', () => {
    const notes = list('#sets > article.note');
    expect(notes.map(n => must('h3', n).textContent)).toEqual(PAIRS.map(p => p.words));
    PAIRS.forEach((p, i) => {
      const n = notes[i];
      if(!n) throw new Error(`no note for ${p.words}`);
      expect(list('.scenes > li', n).map(li => [sceneOf(li), must('b', li).textContent, must('.scene', li).getAttribute('aria-label')]), p.words)
        .toEqual(p.figures.map(f => [f.scene, f.words ?? scene(f.scene).phrase, says(f.scene, f.words)]));
      expect(texts('.lines > li', n), p.words).toEqual(p.compare.map(text));
      expect(texts('p', n), p.words).toEqual([text(p.difference), ...(p.both === undefined ? [] : [`Both right: ${text(p.both)}`]), ...(p.note === undefined ? [] : [text(p.note)])]);
      expect(n.classList.contains('wide'), `${p.words}: the whole width for three`).toBe(p.figures.length > 2);
    });
  });

  it('says of each number line where the amount is and whether the number is in, and has its keys once', () => {
    expect(list('#number-lines > .number').map(n => [sceneOf(n), must('h3', n).textContent, ...texts('p', n)])).toEqual(
      NUMBERS.map(n => [n.scene, n.words, `The amount is ${n.amount}. Is the number itself in? ${n.itself}.`, text(n.example)]));
    expect(texts('#number-keys > span > span')).toEqual(NUMBER_KEYS.map(k => `${k.name} — ${k.means}`));
  });

  it('gives each point both varieties', () => {
    expect(list('#variety-points > div').map(d => [must('h3', d).textContent, ...texts('p', d)])).toEqual(
      VARIETIES.map(v => [v.name, `British: ${text(v.british)}`, `American: ${text(v.american)}`]));
  });
});

describe('the panels that scroll sideways', () => {
  let panel: HTMLElement;
  let word: HTMLElement;
  /** Puts an element at x, 100 wide, in a panel that shows 0 to 280, and gives it the focus of the keyboard. */
  function focusAt(el: HTMLElement, x: number): number {
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, 50, 100, 40));
    vi.spyOn(el, 'matches').mockImplementation(s => s === ':focus-visible');
    panel.scrollLeft = 300;
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    return panel.scrollLeft;
  }
  /** The meanings stay at the start of the map, 90 wide, while its phrases scroll under them; or they do not. */
  function heads(position: 'sticky' | 'static'): void {
    const head = must('tbody th', panel);
    head.style.position = position;
    vi.spyOn(head, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 90, 40));
  }
  beforeEach(() => {
    init(document);
    panel = must('#map .scroll');
    word = must('.mx td a', panel);
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 280, 400));
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it('bring a phrase out from under the column that stays, with 4 px for its ring', () => {
    heads('sticky');
    expect(focusAt(word, 60), 'under the column').toBe(266);   /* 300 − (90 + 4 − 60) */
    expect(focusAt(word, 94), 'just clear of it').toBe(300);
    expect(focusAt(word, 250), 'cut on the right').toBe(374);  /* 300 + 250 + 100 − (280 − 4) */
  });

  it('count no column that scrolls away with the rest', () => {
    heads('static');
    expect(focusAt(word, 60)).toBe(300);
  });

  it('stay where they are when they take the focus themselves, for the arrow keys', () => {
    panel = must('#form .scroll');
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 280, 400));
    expect(focusAt(panel, -500)).toBe(300);
  });
});
