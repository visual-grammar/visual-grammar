// @vitest-environment happy-dom
/* english/prepositions.html with its script: what a reader sees and can do.
   Nothing on this page is measured or drawn again, so happy-dom, which has no
   layout, needs no help; what needs layout is in tests/e2e/english-prepositions.spec.ts. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BREAKS, FIRST, FIRST_KEYS, GROUPS, IDEAS, LEGEND, MAP_ROWS, PAIRS, PREPOSITIONS, USES, VARIETIES, says } from '../../src/english/prepositions/data.ts';
import { iconSvg, sceneSvg } from '../../src/english/prepositions/draw.ts';
import { init } from '../../src/english/prepositions/page.ts';
import { SCENE_IDS, TIME_LINE, scene } from '../../src/english/prepositions/scenes.ts';
import type { SceneId } from '../../src/english/prepositions/scenes.ts';
import { readToc } from '../../src/shell/toc.ts';
import { styleOf } from '../helpers/topic.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/prepositions.html'), 'utf8');
const SCRIPT = '<script src="prepositions.js"></script>';
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace(SCRIPT, '');
const STYLE = styleOf('english/prepositions.html');
/** The places the script fills. */
const FILLED = ['first-words', 'first-line', 'first-keys', 'legend', 'tiles', 'map-table', 'cards', 'sets', 'ideas', 'break-notes', 'variety-points'];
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

beforeEach(() => { document.body.innerHTML = BODY; });

describe('the page as it is written', () => {
  it('loads its script as one classic script at the end of the body, and has no script of its own', () => {
    expect(PAGE.match(/<script\b[^>]*>/g)).toEqual([
      '<script src="../assets/shell.js" data-lang="en" data-topic="prepositions">', '<script src="prepositions.js">']);
    expect(PAGE).toMatch(/<script src="prepositions\.js"><\/script>\s*<\/body>\s*<\/html>\s*$/);
    expect(PAGE.indexOf('<script src="../assets/shell.js"')).toBeLessThan(PAGE.indexOf('</head>'));
    expect(PAGE, 'no inline handler').not.toMatch(/\son[a-z]+=/);
  });

  it('has the design\'s parts in its order: the idea, the forty, the map, each, the pairs, place to time, the varieties, the note', () => {
    expect([...must('main').children].map(e => e.id || e.className)).toEqual(['hero', 'panel first', 'forty', 'map', 'each', 'pairs', 'place-time', 'varieties', 'note']);
    expect(texts('h1')).toEqual(['English prepositions, drawn']);
    expect(texts('main > section > h2')).toEqual(['Forty prepositions at a glance', 'The map: ask a question, find the word', 'Each preposition',
      'Words that are often confused', 'From place to time', 'British and American English', 'A note on terms, and what is left out']);
  });

  it('has the three arrowheads, 8 by 8, their tip 3 past the end of a line, and nothing else to point at', () => {
    expect(list('svg defs > *').map(e => `${e.tagName.toLowerCase()}#${e.id}`)).toEqual(['marker#arr-go', 'marker#arr-lm-go', 'marker#arr-way']);
    for(const m of list('marker')){
      expect(['refX', 'refY', 'markerWidth', 'markerHeight', 'markerUnits', 'orient'].map(a => m.getAttribute(a)), m.id).toEqual(['5', '4', '8', '8', 'userSpaceOnUse', 'auto']);
      expect(must('path', m).getAttribute('d'), m.id).toBe('M0 0L8 4L0 8z');
    }
  });

  it('leaves empty the places its script fills, and stops at once if one is not there', () => {
    for(const id of FILLED) expect(must(`#${id}`).innerHTML, id).toBe('');
    must('#sets').remove();
    expect(() => { init(document); }).toThrow('prepositions: the page has no #sets');
  });

  it('gives numbers the one line that points to Quantity, and British and American no counts', () => {
    expect(texts('main li').filter(t => t.includes('Quantity'))).toEqual(['Numbers are left for the Quantity page: over fifty people, under ten pounds, under an hour.']);
    expect(must('#varieties > .sub').textContent).toContain('“More common” means more common in printed books');
  });

  it('keeps its scenes at 120 px or more by its own style, whatever the page\'s width', () => {
    expect(STYLE).toContain('.scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,120px),1fr))');
    expect(STYLE).toContain('.scene{display:block;width:100%;max-width:180px}');
  });
});

describe('the page once filled', () => {
  beforeEach(() => { init(document); });

  it('has no place left empty, and no id twice', () => {
    for(const id of FILLED) expect(must(`#${id}`).children.length, id).toBeGreaterThan(0);
    const ids = list('[id]').map(e => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('leads every link to a part that is there: of this page, and one, of numbers, of the Quantity page', () => {
    const targets = list('a[href]').map(a => a.getAttribute('href') ?? '');
    expect(targets.filter(h => !h.startsWith('#'))).toEqual(['quantity.html#numbers']);
    expect(readFileSync(resolve(import.meta.dirname, '../../src/english/quantity.html'), 'utf8')).toContain(' id="numbers"');
    for(const h of targets.filter(t => t.startsWith('#'))) expect(document.getElementById(h.slice(1)), h).not.toBeNull();
  });

  it('gives the pane "On this page" fourteen entries: seven parts, and the seven groups under Each preposition', () => {
    const found = readToc(document);
    expect(found.map(e => e.id)).toEqual(['forty', 'map', 'each', ...GROUPS.map(g => g.id), 'pairs', 'place-time', 'varieties', 'note']);
    expect(found.filter(e => e.level === 3).map(e => e.text), 'the groups by name alone').toEqual(GROUPS.map(g => g.name));
  });

  it('keeps its headings in steps: no level is skipped', () => {
    const levels = list('main h1, main h2, main h3, main h4, main h5, main h6').map(h => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    levels.forEach((l, i) => { if(i) expect(l - (levels[i - 1] ?? 0), `after heading ${i}: ${list('main h1, main h2, main h3, main h4, main h5')[i]?.textContent ?? ''}`).toBeLessThanOrEqual(1); });
  });

  it('gives the keyboard links only, and nothing else to stop at', () => {
    const stops = list(FOCUSABLE, must('main'));
    expect(stops.every(e => e.matches('a[href]'))).toBe(true);
    /* forty tiles, seventeen words of the map, and the links written in a sentence */
    expect([list('#tiles a').length, list('#map-table a').length]).toEqual([40, 17]);
    expect(stops.length).toBe(57 + list('.notes a, .card a').length);
  });

  it('draws each scene as its data says, and says it in words or leaves it to the words beside it', () => {
    const boxes = list('.scene');
    expect(boxes.length).toBeGreaterThan(200);
    const known = new Set<string>(SCENE_IDS);
    for(const b of boxes){
      const id = b.dataset['scene'] ?? '';
      expect(known.has(id), id).toBe(true);
      const s = scene(id as SceneId);
      expect(b.innerHTML, id).toBe(parsed(sceneSvg(s)).innerHTML);
      expect(must('svg', b).getAttribute('aria-hidden'), id).toBe('true');
      if(b.closest('.card, #sets')){
        expect([b.getAttribute('role'), b.getAttribute('aria-label')], id).toEqual(['img', `${{ place: 'Place', movement: 'Movement', time: 'Time' }[s.use]}: ${says(id as SceneId)}`]);
      } else {
        expect([b.hasAttribute('role'), b.hasAttribute('aria-label')], id).toEqual([false, false]);
      }
    }
    expect(new Set(boxes.map(b => b.dataset['scene'])).size, 'every scene is on the page').toBe(SCENE_IDS.length);
  });
});

describe('the first drawing', () => {
  beforeEach(() => { init(document); });

  it('has its twelve words, one line of time that is described, and five keys', () => {
    expect(list('#first-words > li').map(li => [must('b', li).textContent, sceneOf(li)])).toEqual(FIRST.map(f => [f.word, f.scene]));
    const line = must('#first-line .time-line');
    expect([line.getAttribute('role'), line.getAttribute('aria-label')]).toEqual(['img', TIME_LINE.says]);
    expect(must('svg', line).getAttribute('aria-hidden')).toBe('true');
    expect(texts('#first-keys > span > span')).toEqual(FIRST_KEYS.map(k => `${k.name} — ${k.means}`));
  });
});

describe('the forty at a glance', () => {
  beforeEach(() => { init(document); });

  it('has a legend of three clusters, each mark with its icon hidden and its words not', () => {
    expect(list('#legend .cluster').map(c => [must('h3', c).textContent, ...texts('.legend > div > span', c)])).toEqual(
      LEGEND.map(c => [c.name, ...c.keys.map(k => `${k.name} — ${k.means}`)]));
    expect(list('#legend .legend svg').map(s => s.outerHTML)).toEqual(LEGEND.flatMap(c => c.keys.map(k => parsed(iconSvg(k.icon)).innerHTML)));
    expect(list('#legend [aria-hidden]').every(e => e.tagName.toLowerCase() === 'svg')).toBe(true);
  });

  it('has a tile for each, in its group, that leads to its card and is named by its word and its caption', () => {
    expect(list('#tiles .tile-group').map(g => [must('h3', g).firstChild?.textContent?.trim(), must('h3 small', g).textContent, list('a.tile', g).length])).toEqual(
      GROUPS.map(g => { const n = PREPOSITIONS.filter(p => p.group === g.id).length; return [g.name, String(n), n]; }));
    expect(list('#tiles a.tile').map(a => [a.getAttribute('href'), said(a), sceneOf(a)])).toEqual(PREPOSITIONS.map(p => [`#${p.id}`, `${p.word} ${p.caption}`, p.glance]));
  });
});

describe('the map', () => {
  beforeEach(() => { init(document); });

  it('is a table with a head for each question and each kind of landmark, its words links to their cards', () => {
    expect(list('#map-table thead th').map(h => h.getAttribute('scope'))).toEqual(Array(6).fill('col'));
    expect(texts('#map-table tbody th[scope="row"]')).toEqual(MAP_ROWS.map(r => r.seenAs));
    expect(list('#map-table tbody tr').map(r => list('td', r).map(c => list('a', c).map(a => [a.getAttribute('href'), said(a)])))).toEqual(
      MAP_ROWS.map(r => r.cells.map(c => c.map(w => [`#${w.to}`, w.word]))));
  });
});

describe('the forty cards', () => {
  beforeEach(() => { init(document); });

  it('stand in their seven groups, in the data\'s order', () => {
    expect(list('#cards > section.group').map(g => [g.id, list('article.card', g).length])).toEqual(GROUPS.map(g => [g.id, PREPOSITIONS.filter(p => p.group === g.id).length]));
    expect(list('#cards article.card').map(c => c.id)).toEqual(PREPOSITIONS.map(p => p.id));
  });

  it.each(PREPOSITIONS.map(p => [p.word, p] as const))('%s says what the data says', (_word, p) => {
    const card = must(`[id="${p.id}"]`);
    expect([must('.eyebrow', card).textContent, must('h4', card).textContent, must('.formula', card).textContent, must('.sum', card).textContent])
      .toEqual([GROUPS.find(g => g.id === p.group)?.name, p.word, p.seenAs, text(p.relation)]);
    expect(list('.scenes > li', card).map(li => [sceneOf(li), must('.use', li).textContent.toLowerCase(), must('.phrase', li).textContent]))
      .toEqual(p.scenes.map(id => [id, scene(id).use, scene(id).phrase]));
    const label = { place: 'Place', movement: 'Movement', time: 'Time' };
    expect(list('.uses > li', card).map(li => [li.firstChild?.textContent, ...texts(':scope > span', li)])).toEqual(
      USES.map(u => [label[u], ...p.examples.filter(e => e.use === u).map(e => text(e.text))]).flatMap(row =>
        row.length > 1 ? [row] : row[0] === 'Time' ? [['Time', 'None in everyday English.']] : []));
    expect(texts('.chip', card)).toEqual(p.oftenWith.map(text));
    expect(texts('.also li', card)).toEqual(p.also.map(text));
    expect(texts('.watch li', card)).toEqual(p.traps.map(text));
  });
});

describe('the sets, the ideas and the varieties', () => {
  beforeEach(() => { init(document); });

  it('puts each set\'s sentence, its drawings with their sentences, then where both are right', () => {
    const notes = list('#sets > article.note');
    expect(notes.map(n => must('h3', n).textContent)).toEqual(PAIRS.map(p => p.words));
    PAIRS.forEach((p, i) => {
      const n = notes[i];
      if(!n) throw new Error(`no note for ${p.words}`);
      expect(list('.figures > li', n).map(li => [sceneOf(li), must('b', li).textContent, must('.phrase', li).textContent]), p.words)
        .toEqual((p.figures ?? []).map(f => [f.scene, f.words, text(f.text)]));
      expect(texts('.lines > li', n), p.words).toEqual((p.compare ?? []).map(text));
      expect(texts('p', n), p.words).toEqual([...(p.difference ? [text(p.difference)] : []),
        ...(p.both === undefined ? [] : [`Both right: ${text(p.both)}`]), ...(p.note === undefined ? [] : [text(p.note)])]);
      expect(n.classList.contains('wide'), `${p.words}: the whole width for three`).toBe((p.figures?.length ?? 0) > 2);
    });
  });

  it('puts an idea\'s place beside its time, and the breaks under them', () => {
    expect(list('#ideas > article').map(a => [must('h3', a).textContent, ...list('.figures > li', a).flatMap(li => [sceneOf(li), must('.phrase', li).textContent])]))
      .toEqual(IDEAS.map(i => [i.name, i.place.scene, text(i.place.phrase), i.time.scene, text(i.time.phrase)]));
    expect(texts('#ideas > article > p')).toEqual(IDEAS.flatMap(i => i.under === undefined ? [] : [text(i.under)]));
    expect(list('#break-notes .note').map(n => [must('h4', n).textContent, list('li', n).length])).toEqual([['In time', BREAKS.time.length], ['In place', BREAKS.place.length]]);
  });

  it('gives each point both varieties', () => {
    expect(list('#variety-points > div').map(d => [must('h3', d).textContent, ...texts('p', d)])).toEqual(
      VARIETIES.map(v => [v.name, `British: ${text(v.british)}`, `American: ${text(v.american)}`]));
  });
});

describe('the panel that scrolls sideways', () => {
  let panel: HTMLElement;
  let word: HTMLElement;
  /** Puts the word at x, 100 wide, in a panel that shows 0 to 280, and gives it the focus. */
  function focusAt(x: number, keyboard = true): number {
    vi.spyOn(word, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, 50, 100, 40));
    vi.spyOn(word, 'matches').mockImplementation(s => s === ':focus-visible' && keyboard);
    panel.scrollLeft = 300;
    word.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    return panel.scrollLeft;
  }
  beforeEach(() => {
    init(document);
    panel = must('#map .scroll');
    word = must('.mx td a', panel);
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 280, 400));
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it('brings a word the keyboard reaches wholly in, with 4 px for its ring', () => {
    expect(focusAt(250), 'cut on the right').toBe(374);   /* 300 + 250 + 100 − (280 − 4) */
    expect(focusAt(-60), 'cut on the left').toBe(236);     /* 300 − (0 + 4 + 60) */
  });

  it('leaves the panel alone for a word that shows whole, and for a mouse', () => {
    expect(focusAt(100)).toBe(300);
    expect(focusAt(250, false), 'the mouse').toBe(300);
  });
});
