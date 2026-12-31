// @vitest-environment happy-dom
/* english/conjunctions.html with its script: what a reader sees and can do.
   Nothing on this page is measured or drawn again, so happy-dom, which has no
   layout, needs no help; what needs layout is in tests/e2e/english-conjunctions.spec.ts. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADVERBS, ADVERB_FIGURES, CONJUNCTIONS, FIRST, FIRST_KEYS, GROUPS, LEGEND, MAP, PAIRS, SAME_DRAWING, VARIETIES, WORDS, captionHtml, linkName, says, statesLine } from '../../src/english/conjunctions/data.ts';
import { iconSvg, lineOfTimeSvg, sceneSvg } from '../../src/english/conjunctions/draw.ts';
import { init } from '../../src/english/conjunctions/page.ts';
import { SCENE_IDS, scene } from '../../src/english/conjunctions/scenes.ts';
import type { SceneId } from '../../src/english/conjunctions/scenes.ts';
import { readToc } from '../../src/shell/toc.ts';
import { styleOf } from '../helpers/topic.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/conjunctions.html'), 'utf8');
const SCRIPT = '<script src="conjunctions.js"></script>';
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace(SCRIPT, '');
const STYLE = styleOf('english/conjunctions.html');
/** The places the script fills. */
const FILLED = ['first-pairs', 'first-keys', 'legend', 'tiles', 'map-table', 'cards', 'sets', 'adverb-figures', 'adverb-points', 'variety-points'];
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
const wordOf = (id: SceneId): string => CONJUNCTIONS.find(c => c.id === id)?.word ?? '';

beforeEach(() => { document.body.innerHTML = BODY; });

describe('the page as it is written', () => {
  it('loads its script as one classic script at the end of the body, and has no script of its own', () => {
    expect(PAGE.match(/<script\b[^>]*>/g)).toEqual([
      '<script src="../assets/shell.js" data-lang="en" data-topic="conjunctions">', '<script src="conjunctions.js">']);
    expect(PAGE).toMatch(/<script src="conjunctions\.js"><\/script>\s*<\/body>\s*<\/html>\s*$/);
    expect(PAGE.indexOf('<script src="../assets/shell.js"')).toBeLessThan(PAGE.indexOf('</head>'));
    expect(PAGE, 'no inline handler').not.toMatch(/\son[a-z]+=/);
  });

  it('has the design\'s parts in its order, from the idea to the note', () => {
    expect([...must('main').children].map(e => e.id || e.className)).toEqual(['hero', 'panel first', 'thirty', 'map', 'build', 'each', 'pairs', 'adverbs', 'breaks', 'varieties', 'note']);
    expect(texts('h1')).toEqual(['English conjunctions, drawn']);
    expect(texts('main > section > h2')).toEqual(['Thirty conjunctions at a glance', 'The map: what do you want to say?', 'How the sentence is built', 'Each conjunction',
      'Words that are often confused', 'However, therefore: linking adverbs', 'Where the pattern breaks', 'British and American English', 'A note on terms, and what is left out']);
  });

  it('has one arrowhead, 8 by 8 in ink, its tip 3 past the end of a line, and nothing else to point at', () => {
    expect(list('svg defs > *').map(e => `${e.tagName.toLowerCase()}#${e.id}`)).toEqual(['marker#arr-link']);
    const m = must('marker');
    expect(['refX', 'refY', 'markerWidth', 'markerHeight', 'markerUnits', 'orient'].map(a => m.getAttribute(a))).toEqual(['5', '4', '8', '8', 'userSpaceOnUse', 'auto']);
    expect([must('path', m).getAttribute('d'), must('path', m).getAttribute('class')]).toEqual(['M0 0L8 4L0 8z', 'ik']);
  });

  it('leaves empty the places its script fills, and stops at once if one is not there', () => {
    for(const id of FILLED) expect(must(`#${id}`).innerHTML, id).toBe('');
    must('#sets').remove();
    expect(() => { init(document); }).toThrow('conjunctions: the page has no #sets');
  });

  it('keeps its scenes at 120 px or more by its own style, whatever the page\'s width', () => {
    expect(STYLE).toContain('.scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,120px),1fr))');
    expect(STYLE).toContain('.scene{display:block;width:100%;max-width:180px}');
    expect(STYLE).toContain('.card .scene,.note .scene{max-width:220px}');
  });
});

describe('the page once filled', () => {
  beforeEach(() => { init(document); });

  it('has no place left empty, and no id twice', () => {
    for(const id of FILLED) expect(must(`#${id}`).children.length, id).toBeGreaterThan(0);
    const ids = list('[id]').map(e => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('leads every link to a part that is there, but two that go to the other topics', () => {
    const targets = list('a[href]').map(a => a.getAttribute('href') ?? '');
    expect(targets.filter(h => !h.startsWith('#')).sort()).toEqual(['prepositions.html#before', 'tenses.html']);
    for(const h of targets) if(h.startsWith('#')) expect(document.getElementById(h.slice(1)), h).not.toBeNull();
  });

  it('gives the pane "On this page" fourteen entries: nine parts, and the five groups under Each conjunction', () => {
    const found = readToc(document);
    expect(found.map(e => e.id)).toEqual(['thirty', 'map', 'build', 'each', ...GROUPS.map(g => g.id), 'pairs', 'adverbs', 'breaks', 'varieties', 'note']);
    expect(found.filter(e => e.level === 3).map(e => e.text), 'the groups by name alone').toEqual(GROUPS.map(g => g.name));
  });

  it('keeps its headings in steps: no level is skipped', () => {
    const heads = list('main h1, main h2, main h3, main h4, main h5, main h6'), levels = heads.map(h => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    levels.forEach((l, i) => { if(i) expect(l - (levels[i - 1] ?? 0), `at ${heads[i]?.textContent ?? ''}`).toBeLessThanOrEqual(1); });
  });

  it('gives the keyboard links only, and nothing else to stop at', () => {
    const stops = list(FOCUSABLE, must('main'));
    expect(stops.every(e => e.matches('a[href]'))).toBe(true);
    const words = MAP.reduce((n, w) => n + w.words.length, 0);
    expect([list('#tiles a').length, list('#map-table td:not(.too) a').length]).toEqual([30, words]);
    expect(stops.length).toBe(30 + words + list('.too a, .sub a, .notes a, .card a').length);
  });

  it('draws each scene as its data says, and says it in words or leaves it to the words beside it', () => {
    const boxes = list('.scene'), known = new Set<string>(SCENE_IDS);
    expect(boxes.length).toBeGreaterThan(90);
    for(const b of boxes){
      const id = b.dataset['scene'] ?? '';
      expect(known.has(id), id).toBe(true);
      expect(b.innerHTML, id).toBe(parsed(sceneSvg(scene(id as SceneId))).innerHTML);
      expect(must('svg', b).getAttribute('aria-hidden'), id).toBe('true');
      if(b.closest('.card, .note')) expect([b.getAttribute('role'), b.getAttribute('aria-label')], id).toEqual(['img', says(id as SceneId)]);
      else expect([b.hasAttribute('role'), b.hasAttribute('aria-label')], id).toEqual([false, false]);
    }
    expect(new Set(boxes.map(b => b.dataset['scene'])).size, 'every scene is on the page').toBe(SCENE_IDS.length);
  });
});

describe('the page\'s words for the three states', () => {
  it('are true, not true and open: nowhere does a reader see or hear that a part "is so", which *so* is one of the thirty for', () => {
    const heard = `${PAGE.slice(0, PAGE.indexOf('<body>'))} ${says('and')}`;
    expect(heard, 'the head has a description').toContain('whether each part is true');
    init(document);
    const copy = document.body.cloneNode(true) as HTMLElement;
    /* the conjunction itself is in bold, or in a drawing, or a tile's or a card's name */
    for(const e of list('b, svg, h4, .phrase, .cap, .uses', copy)) e.replaceWith(' ');
    const all = [heard, copy.textContent, ...list('[aria-label]').map(e => e.getAttribute('aria-label') ?? '')].join('\n');
    expect(all.match(/.{0,30}\b(?:is|are|be|was|were)(?: \w+){0,2} so\b.{0,20}/g)).toBeNull();
    expect(all).toMatch(/that is not true/);
  });
});

describe('the first drawing', () => {
  beforeEach(() => { init(document); });

  it('has its six pairs, each scene over its caption, three of them called one link', () => {
    expect(list('#first-pairs > li').map(li => [...list('.two > li', li).map(s => [sceneOf(s), must('.phrase', s).textContent]), texts('.one', li)])).toEqual(
      FIRST.map(p => [...p.pair.map(id => [id, scene(id).caption]), p.one ? ['One link, two ends.'] : []]));
    expect(texts('#first-pairs .one')).toHaveLength(3);
  });

  it('has five keys', () => {
    expect(list('#first-keys > span').map(said)).toEqual(FIRST_KEYS.map(k => `${k.name} — ${k.means}`));
  });
});

describe('the thirty at a glance', () => {
  beforeEach(() => { init(document); });

  it('has a legend of five clusters, each mark with its icon hidden and its words not', () => {
    expect(list('#legend .cluster').map(c => [must('h3', c).textContent, ...texts('.legend > div > span', c)])).toEqual(
      LEGEND.map(c => [c.name, ...c.keys.map(k => `${k.name} — ${k.means}`)]));
    expect(list('#legend .legend svg').map(s => s.outerHTML)).toEqual(LEGEND.flatMap(c => c.keys.map(k => parsed(iconSvg(k.icon)).innerHTML)));
    expect(list('#legend [aria-hidden]').every(e => e.tagName.toLowerCase() === 'svg')).toBe(true);
  });

  it('has a tile for each, in its group, that leads to its card and is named by its word and its caption', () => {
    expect(list('#tiles .tile-group').map(g => [must('h3', g).firstChild?.textContent?.trim(), must('h3 small', g).textContent, list('a.tile', g).length])).toEqual(
      GROUPS.map(g => { const n = CONJUNCTIONS.filter(c => c.group === g.id).length; return [g.name, String(n), n]; }));
    expect(list('#tiles a.tile').map(a => [a.getAttribute('href'), said(a), sceneOf(a)])).toEqual(CONJUNCTIONS.map(c => [`#${c.id}`, `${c.word} ${scene(c.id).caption}`, c.id]));
  });
});

describe('the map', () => {
  beforeEach(() => { init(document); });

  it('is a table with a head for each column and each wish, its words links to their cards', () => {
    expect(list('#map-table thead th').map(h => [h.getAttribute('scope'), h.textContent])).toEqual([['col', WORDS.youWantToSay], ['col', WORDS.theWord], ['col', WORDS.also]]);
    expect(list('#map-table tbody th').map(h => [h.getAttribute('scope'), said(h)])).toEqual(MAP.map(w => ['row', w.say]));
    expect(list('#map-table tbody tr').map(r => list('td:not(.too) a', r).map(a => [a.getAttribute('href'), a.textContent]))).toEqual(MAP.map(w => w.words.map(id => [`#${id}`, wordOf(id)])));
    expect(list('#map-table .too').map(c => texts('span', c))).toEqual(MAP.map(w => w.also.map(text)));
  });

  it('has the mark of each wish beside its words, hidden: an icon of the legend, or its first word\'s line of time', () => {
    expect(list('#map-table tbody th > .wish').map(w => [...w.children].map(e => e.tagName.toLowerCase()))).toEqual(MAP.map(() => ['svg', 'span']));
    expect(list('#map-table tbody th svg').map(s => s.outerHTML)).toEqual(MAP.map(w => parsed(w.icon ? iconSvg(w.icon) : lineOfTimeSvg(scene(w.words[0] ?? 'and').marks)).innerHTML));
    expect(MAP.filter(w => !w.icon)).toHaveLength(9);
  });
});

describe('the thirty cards', () => {
  beforeEach(() => { init(document); });

  it('stand in their five groups, in the data\'s order', () => {
    expect(list('#cards > section.group').map(g => [g.id, list('article.card', g).length])).toEqual(GROUPS.map(g => [g.id, CONJUNCTIONS.filter(c => c.group === g.id).length]));
    expect(list('#cards article.card').map(c => c.id)).toEqual(CONJUNCTIONS.map(c => c.id));
  });

  it.each(CONJUNCTIONS.map(c => [c.word, c] as const))('%s says what the data says', (_word, c) => {
    const card = must(`[id="${c.id}"]`);
    expect([must('.eyebrow', card).textContent, must('h4', card).textContent, must('.formula', card).textContent, must('.sum', card).textContent, must('.states', card).textContent])
      .toEqual([GROUPS.find(g => g.id === c.group)?.name, c.word, WORDS.way[c.way], text(c.says), statesLine(c)]);
    expect(must('.way', card).textContent).toBe([WORDS.way[c.way], text(c.form)].filter(Boolean).join(' '));
    expect(list('.scenes > li', card).map(li => [sceneOf(li), must('.use', li).textContent, must('.phrase', li).textContent])).toEqual(c.scenes.map(id => [id, linkName(id), scene(id).caption]));
    expect(texts('.drawn > p', card)).toEqual(c.drawn === undefined ? [] : [c.drawn]);
    expect(list('.uses > li', card).map(li => { const name = li.cloneNode(true) as HTMLElement; for(const e of list(':scope > span', name)) e.remove(); return [name.textContent, ...texts(':scope > span', li)]; }))
      .toEqual(c.uses.map(u => [text(u.name ?? ''), ...u.examples.map(text)]));
    /* what a card has besides, each part under its small heading, and no heading over nothing */
    const parts = [...card.children].filter(e => !e.className && e.tagName === 'DIV').map(e => [...e.children].flatMap(x => x.tagName === 'UL' ? texts('li', x) : [x.textContent]));
    expect(parts).toEqual([[WORDS.tense, c.tense], [WORDS.register, c.register], [WORDS.oftenWith, c.oftenWith], [WORDS.beside, ...c.beside]]
      .filter(p => p.length > 1 && p[1] !== undefined).map(([name, ...said]) => [name, ...said.map(s => text(s ?? ''))]));
    expect([must('.watch h5', card).textContent, ...texts('.watch li', card)]).toEqual([WORDS.watch, ...c.traps.map(text)]);
  });
});

describe('the sets, the linking adverbs and the varieties', () => {
  beforeEach(() => { init(document); });

  it('puts each set\'s difference, its drawings with their sentences, the other sentences, then its note', () => {
    const notes = list('#sets > article.note');
    expect(notes.map(n => must('h3', n).textContent)).toEqual(PAIRS.map(p => p.words));
    PAIRS.forEach((p, i) => {
      const n = notes[i];
      if(!n) throw new Error(`no note for ${p.words}`);
      expect(list('.figures > li', n).map(li => [sceneOf(li), must('.phrase', li).textContent]), p.words).toEqual((p.figures ?? []).map(f => [f.scene, text(f.text ?? captionHtml(f.scene))]));
      expect(texts('.lines > li', n), p.words).toEqual((p.compare ?? []).map(text));
      expect(texts('p', n), p.words).toEqual([text(p.difference), ...(p.alike ? [SAME_DRAWING] : []), ...(p.note === undefined ? [] : [text(p.note)])]);
      expect(n.classList.contains('wide'), `${p.words}: the whole width for three`).toBe((p.figures?.length ?? 0) > 2);
    });
  });

  it('puts but beside however, and each adverb\'s two sentences under its pair', () => {
    expect(list('#adverb-figures > li').map(li => [sceneOf(li), must('.phrase', li).textContent])).toEqual(ADVERB_FIGURES.map(f => [f.scene, scene(f.scene).caption]));
    expect(list('#adverb-points > div').map(d => [must('h3', d).textContent, ...texts('p', d)])).toEqual(ADVERBS.map(a => [`${a.conjunction}, ${a.adverb}`, text(a.joined), text(a.apart)]));
  });

  it('gives each point both varieties', () => {
    expect(list('#variety-points > div').map(d => [must('h3', d).textContent, ...texts('p', d)])).toEqual(
      VARIETIES.map(v => [v.name, `${WORDS.british} ${text(v.british)}`, `${WORDS.american} ${text(v.american)}`]));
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

  it('is wired: a word the keyboard reaches comes wholly in, and a mouse moves nothing', () => {
    expect(focusAt(250), 'cut on the right').toBe(374);   /* 300 + 250 + 100 − (280 − 4) */
    expect(focusAt(-60), 'cut on the left').toBe(236);     /* 300 − (0 + 4 + 60) */
    expect(focusAt(250, false), 'the mouse').toBe(300);
  });
});
