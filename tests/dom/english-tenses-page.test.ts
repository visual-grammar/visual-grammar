// @vitest-environment happy-dom
/* english/tenses.html with its script: what a reader sees and can do.

   happy-dom has no layout: every size is 0. The sizes the page reads
   (the width of a drawing's box, the size of the tooltip) are given
   here, and ResizeObserver is one that the test fires by hand. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { T, tenseById } from '../../src/english/tenses/data.ts';
import { timelineSvg } from '../../src/english/tenses/draw.ts';
import { init } from '../../src/english/tenses/page.ts';
import { styleOf } from '../helpers/topic.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
const SCRIPT = '<script src="tenses.js"></script>';
/** The page's body, without the tag that loads its script. */
const BODY = (/<body>([\s\S]*)<\/body>/.exec(PAGE)?.[1] ?? '').replace(SCRIPT, '');
/** The page's style: what topic pages share, then its own. */
const STYLE = styleOf('english/tenses.html');

/* The overview had three views until 2026-12-19: "Timeline", "Arrow sketch" and
   "Patterns", in a carousel. The last two followed another person's chart and
   were taken off, and the carousel with them. What they were made of: */
const GONE = {
  /* their parts, the carousel's, and the marks only they drew */
  parts: ['#car', '.car-bar', '.car-track', '.tabs', '[role="tab"]', '[role="tablist"]', '[role="tabpanel"]',
    '[aria-roledescription]', '.prev', '.next', '.count', '#dots', '.dots', '.slide', '#slide-0', '#slide-1', '#slide-2',
    '.slide-cap', '#shape-legend', '.paper', '.board', '#board', '.board-cell', '#pat', '.pat', '.pat-cell', '.sk', '.ico',
    'pattern', '.hatch', '[id^="hatch-"]', '[id^="ah-"]'],
  /* the classes their style sheet named */
  classes: ['car', 'car-bar', 'car-nav', 'car-track', 'tabs', 'slide', 'slide-cap', 'dots', 'sk', 'sk-axis', 'sk-head',
    'sk-tick', 'sk-lbl', 'sk-m', 'wedge', 'wedge-bg', 'ico', 'hatch', 'paper', 'board', 'board-side', 'board-cell', 'gs',
    'g0', 'mk', 'say', 'pat', 'pat-h', 'pat-row', 'pat-lbl', 'pat-cell', 'pat-f',
    'f-past', 'f-present', 'f-future', 'f-ink', 'h-past', 'h-present', 'h-future', 'h-ink'],
  /* what a reader read on them, written in the page */
  words: ['Arrow sketch', 'Patterns', 'Three ways', 'Swipe', 'tabs and arrows', 'Previous view', 'Next view', 'Click a box',
    'Learn four shapes'],
  /* and what their script wrote in */
  drawn: ['Straight arrow', 'Wedge', 'Slope', 'I wrote a letter', 'Show view'],
};
/* The language review of 2026-12-19 (.ai/languages/english/tenses.md, § Review 2026-12-19):
   what it took off the page and what it put on, as a reader reads it, by the number of its
   finding. The marks it sent to the designer (the ends in 10, and 11 to 13) are not here;
   nor 8 and 21, which were about the two views taken off. The labels of 9 and 31, and the
   double space of 26, which a reader's text does not keep, are held by
   tests/unit/english-tenses-data.test.ts. ("still going" stays on the page, in "still going on at
   that moment"; 9 took it off a label.) */
const REVIEW = {
  gone: [
    /* 1 */ 'No will after when / if',
    /* 2 */ 'not only now', 'No particular start', 'No end in view',
    /* 3 */ 'don’t take -ing', 'I’m wanting', 'Stative verbs: no -ing',
    /* 4 */ 'Use with:', 'so far, today, this week, since, for',
    /* 5 */ 'Reported speech moves one step back',
    /* 6 */ 'A finished action at a known time', 'Completely finished', 'No link to now',
    /* 7 */ 'When + past simple for the short event',
    /* 10 */ 'A little before now', 'expected to end', 'Continued right up to',
    /* 14 */ 'Maybe I found them since',
    /* 15 */ 'I had left before she arrived', 'They had eaten before I got home',
    /* 16 */ 'We’ve lived here since 2019',
    /* 17 */ 'Shall for offers',
    /* 18 */ 'got / gotten',
    /* 19 */ 'drop the -d:',
    /* 20 */ 'how do we look at it', 'For each tense you get', 'learners trip up',
    /* 22 */ 'The most common mistake of all',
    /* 23 */ 'you cannot avoid', 'go back to the base form',
    /* 24 */ 'Use it for', 'use the base form', 'Don’t overuse', 'use the simple form', 'use the present, not will',
             'Never combine', 'Don’t confuse',
    /* 25 */ 'Stative verbs stay simple: I was knowing',
    /* 26 */ 'base verb',
    /* 27 */ 'third conditional', 'Regrets',
    /* 32 */ '(always)', '(she is here now)', 'Annoying habits', 'a decision, prediction or promise',
             'Fixed arrangements with a time or place', '(after me)', '(before me)', 'The rarest', 'almost always',
             'These are the places', 'Senses:', 'Owning:', 'after s, sh,', 'short stressed vowel',
             'British travelled, American traveled'],
  added: [
    /* 1 */ 'Will stays when the clause is a question or a reported question: I don’t know when she’ll be back.',
            'It stays after if when it means “be willing”: If you’ll wait here, I’ll get her.',
    /* 2 */ 'Habits, facts, permanent situations, and states that hold now. Nothing marks it as temporary.',
            'Not stated. It holds now, and often in general.', 'Not stated. Nothing says it will stop.',
    /* 3 */ 'Stative verbs: normally no -ing', 'Stative verbs are not normally continuous',
            'In speech, some verbs of feeling and wanting do take -ing, for a feeling that is new, growing or for now: I’m loving this weather. I’ve been wanting to tell you.',
    /* 4 */ 'Goes with: yesterday, last week, in 2019, two days ago, when I was young.',
            'Goes with: just, already, yet, ever, never, so far, since.',
            'For, today and this week go with both forms: the present perfect while the time runs up to now (I’ve lived here for a year), the past simple once it is over (I lived there for a year)',
    /* 5 */ 'Reported speech often moves one step back', 'If it is still true, the tense can stay: She said she’s tired.',
    /* 6 */ 'An event, a state or a habit at a past time that is over.', 'Within that past time. It says nothing about now.',
    /* 7 */ 'The short event often follows when, the long one while or as. But when can begin the long one too: When I was living in Rome, I met her.',
    /* 10 */ 'Before now. When is not stated.', 'Not finished. Seen as temporary.',
             'Up to that past moment, or until just before it. It may have gone on after.',
    /* 14 */ '(A finished time. I may have found them since.)',
    /* 15 */ 'When she arrived, I had already left.', 'They had already eaten when I got home.',
    /* 16 */ 'We’ve had this car since 2019.',
    /* 17 */ 'In British English, shall with I / we makes offers and suggestions: Shall I open the window? American English more often says Should I…? or Do you want me to…?',
    /* 19 */ 'drop the -d in careful writing', 'Didn’t used to is common and sounds the same', 'Formal British English also has used not to.',
    /* 20 */ 'how is it viewed', 'The second is its aspect.',
             'Twelve is the usual model; strictly, English has two tenses, as the note at the foot of the page explains.',
    /* 22 */ 'Both describe something before now. The difference is whether the time is finished.',
    /* 23 */ 'Common irregular verbs', 'After did / didn’t the verb is in its base form',
    /* 24 */ 'Used for', 'With before or after the order is already clear, and the past simple is enough',
             'A number or a finished result takes the simple form', 'After by the time the present is used, not will',
             'The present perfect does not go with a finished time', 'Not the same as be used to + -ing',
    /* 25 */ 'Stative verbs (verbs of state, such as know, like, own)',
    /* 26 */ 'base form (+ -s)', 'will + base form',
    /* 27 */ 'An unreal past, after if or wish',
    /* 28 */ 'Not for a time up to now: I live here since 2019 → I’ve lived here since 2019.',
    /* 29 */ 'A question with when asks for a finished time: When have you arrived? → When did you arrive?',
    /* 30 */ 'With be, careful writing has were for every person: “If I were you, I’d wait.” Was is common in speech.',
    /* 32 */ '(his nature)', '(she is back)', 'Frequent habits, with “always” (often a complaint)',
             'a prediction, a promise, or a decision made while speaking', 'Arrangements already made, usually with a time',
             '(she went after I came)', '(she went before I came)',
             'It usually comes with for + a length of time.',
             'Here are the places where English breaks its own pattern, and the forms most often confused.',
             'The picture shows the form’s central use; signal words often go with a form but do not decide it.',
             'Senses and seeming:', 'Having and containing:', 'after s, z, sh, ch, x',
             'double a final consonant after one vowel letter in a stressed syllable → running, beginning (but visiting, raining;'],
  /* the wrong sentences it added, struck out */
  struck: [/* 3 */ 'This bag is belonging to me', /* 28 */ 'I live here since 2019', /* 29 */ 'When have you arrived?'],
};
/* The linguist's follow-up of 2026-12-20 (same file, § Follow-up 2026-12-20), by the number
   of its answer. The labels of 1 and 12 are held by tests/unit/english-tenses-data.test.ts. */
const FOLLOW_UP = {
  gone: [
    /* 1 */ 'the moment we are talking about',
    /* 6 */ 'After now.',
    /* 9 */ 'Never with a finished time',
    /* 10 */ 'A plan you already have',
    /* 11 */ 'Fixed future arrangements'],
  added: [
    /* 1 */ 'Ring — the moment it is seen from',
    /* 2 */ 'Thin bar — not limited in time: it holds now, and often in general',
    /* 3 */ 'Span — at some time in this stretch; the form does not say when',
    /* 6 */ 'After now, often at a stated time.',
    /* 8 */ 'Each cell carries the form’s drawing from the overview, on the same axis, with now in the middle. Across a row each aspect keeps its marks and the time moves them. The simple row is the exception: “simple” does not mean the same in each time, so the present simple is drawn differently.',
    /* 9 */ 'Not with a finished time: I have seen her yesterday → I saw her yesterday.',
    /* 10 */ 'A plan already made more often takes be going to or the present continuous: I’m going to visit my parents this weekend. With will, the decision is made while speaking.'],
};
/* The linguist's second review of 2026-12-20 (same file, § Second review 2026-12-20). */
const SECOND_REVIEW = {
  gone: [/* S2 */ 'Everything here is over'],
  added: [/* S1 */ 'Arrangements already made, usually with a time (future meaning)',
          /* S2 */ 'Set in a time that is over, or seen from a moment that is over.'],
};
/* The check against Cambridge and Oxford of 2026-12-27 (same file, § Check against Cambridge and
   Oxford 2026-12-27): the lines that said more, or less, than the dictionaries do. */
const DICTIONARIES = {
  gone: ['Stative verbs stay simple', 'like, own) stay simple', 'Stative verbs take the', 'No will in a time', 'How long → continuous',
    'Completed before that moment', 'still there', 'American also', 'The least common', 'go with the perfect tenses and are',
    'sh, ch, x, o', 'married for ten years', 'those clouds', 'raining);', 'double → stopped', 'The earlier of two past events — ', '“We would play', ': I would have a dog'],
  added: [
    'like, own) normally stay simple: I was knowing him → I knew him.', 'Stative verbs normally stay simple: I’ll be knowing → I’ll know by then.',
    'Stative verbs normally take the past perfect:', 'Stative verbs normally take the simple form:', 'Stative verbs normally take the future perfect:',
    'Finished before that moment. A state may last right up to it.', 'Finished before that future moment. A state may last right up to it.',
    'They had known each other for years when they married.', 'Next month I’ll have had this job for ten years.',
    'How long → usually continuous:', 'With live and work, either: “I’ve lived here for a year.”',
    'Will is not normally used in a time or condition clause (after when, if, until, as soon as)', 'Call her at home. She’ll be back by now.',
    'An assumption that it has happened by now', '(not back yet)',
    'A fact, a habit, a state, or one complete event', 'Before that moment, and it still matters then', 'how long, or on the activity',
    'or counts as over (in the evening: I didn’t see her today).', 'For what is seen or heard now, can is usual: I can hear a train.',
    'Careful, that glass is going to fall.', 'It also stays when the if clause names a result: If it’ll help, I’ll drive.',
    'repeated past actions only, once the past time is clear: “As children we would play outside for hours.”',
    'Not for states: As a child I would have a dog → As a child I used to have a dog.', 'sounds the same, but many call it a mistake.',
    'A noun can follow too: “I’m used to the noise.”', 'Four small words often used with the perfect tenses, and easy to mix up.',
    'went and is not back yet:', 'after s, z, sh, ch, x → watches; also goes, does, echoes, but videos;', 'making (but dyeing);',
    '(but visiting, raining; never w, x or y: showing, fixing, playing);',
    'After one vowel, British English doubles a final l even without stress: travelled, travelling; American English does not: traveled, traveling. Both are correct.',
    'got (American usually gotten)', 'British English has both learnt and learned, burnt and burned, spelt and spelled; American English mostly has the -ed form.',
    'An event or a state before another moment in the past', 'or a state that will have lasted up to it.', 'double as for -ing → stopped, planned', 'Normally no “will” after'],
};
/** Those of the words that are in a text: a short list to read when a test fails, not the whole text. */
const foundIn = (text: string, words: readonly string[]): string[] => words.filter(w => text.includes(w));
/** Those of the words that are not in a text. */
const missingIn = (text: string, words: readonly string[]): string[] => words.filter(w => !text.includes(w));
/** What the keyboard can stop at. */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]';

/* ---------- what happy-dom does not have ---------- */
class FakeResizeObserver implements ResizeObserver {
  static all: FakeResizeObserver[] = [];
  readonly seen: Element[] = [];
  private readonly callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback){
    this.callback = callback;
    FakeResizeObserver.all.push(this);
  }
  observe(el: Element): void { this.seen.push(el); }
  unobserve(): void { /* never asked for */ }
  disconnect(): void { /* never asked for */ }
  fire(): void {
    this.callback(this.seen.map(target => ({
      target, contentRect: target.getBoundingClientRect(), borderBoxSize: [], contentBoxSize: [], devicePixelContentBoxSize: [],
    })), this);
  }
}
/** Tells the page its boxes have changed size. */
const resize = (): void => FakeResizeObserver.all.forEach(o => { if(o.seen.length) o.fire(); });

/** The sizes the page finds. A test changes them and calls resize(). */
const layout = { compact: 0, tl: 0 };
let system = { dark: false };

/** Every listener a test's page put on the document or the window, taken off again after the test. */
let listened: { target: EventTarget; args: Parameters<EventTarget['addEventListener']> }[] = [];

function must(sel: string, root: ParentNode = document): HTMLElement {
  const el = root.querySelector<HTMLElement>(sel);
  if(!el) throw new Error(`the page has no ${sel}`);
  return el;
}
const list = (sel: string, root: ParentNode = document): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(sel)];
const click = (el: Element): boolean => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const press = (f: string): boolean => click(must(`.filters button[data-f="${f}"]`));
/** The times whose cards can be seen. */
const shown = (): (string | undefined)[] => list('.group').filter(g => !g.hidden).map(g => g.dataset['time']);
const pressed = (): (string | undefined)[] => list('.filters button').filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset['f']);
/** HTML text as the document writes it back: <line/> comes back as <line></line>. */
const written = (html: string): string => { const d = document.createElement('div'); d.innerHTML = html; return d.innerHTML; };

beforeEach(() => {
  document.body.innerHTML = BODY;
  document.documentElement.removeAttribute('data-theme');
  Object.assign(layout, { compact: 0, tl: 0 });
  system = { dark: false };
  FakeResizeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' ? system.dark : false,
  }));
  vi.stubGlobal('innerWidth', 1000);
  vi.stubGlobal('innerHeight', 700);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function(this: HTMLElement){
    if(this.classList.contains('compact')) return layout.compact;
    if(this.classList.contains('tl')) return layout.tl;
    return 0;
  });
  listened = [];
  const targets: EventTarget[] = [document, window];
  for(const target of targets){
    const add = target.addEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((...args: Parameters<EventTarget['addEventListener']>) => {
      listened.push({ target, args });
      add(...args);
    });
  }
});

afterEach(() => {
  for(const { target, args } of listened) target.removeEventListener(...args);
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the page as it is written', () => {
  it('loads its script as one classic script at the end of the body, and has no script of its own', () => {
    expect(PAGE.match(/<script\b[^>]*>/g)).toEqual([
      '<script src="../assets/shell.js" data-lang="en" data-topic="tenses">', '<script src="tenses.js">']);
    expect(PAGE).toMatch(/<script src="tenses\.js"><\/script>\s*<\/body>\s*<\/html>\s*$/);
    expect(PAGE.indexOf('<script src="../assets/shell.js"')).toBeLessThan(PAGE.indexOf('</head>'));
    expect(BODY).not.toContain('<script');
  });

  it('leaves empty the places its script fills', () => {
    for(const id of ['ov', 'tense-root', 'tip']){
      expect(must(`#${id}`).innerHTML, id).toBe('');
    }
  });

  it('has one overview: a heading, the timeline\'s sentence, its legend and the box for its rows, with no carousel', () => {
    const overview = must('#overview');
    expect([...overview.children].map(e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${e.className.replace(' ', '.')}`)).toEqual([
      'h2.', 'p.sub', 'div.panel', 'div#ov.panel.ov']);
    expect(must('h2', overview).textContent).toBe('All twelve at a glance');
    expect(must('.sub', overview).textContent).toBe(
      'Every row uses the same axis, with now in the middle. Hover a row for its start and end; click it to jump to the details.');
    expect(list('.legend > div', overview).map(d => must('b', d).textContent)).toEqual(
      ['Dot', 'Bar', 'Thin bar', 'Fading end', 'Small dots', 'Ring', 'Span', 'Dashed link']);
  });

  it('says in its legend what each mark means, in the linguist\'s words (design.md, the follow-up of 2026-12-20)', () => {
    expect(list('.legend > div').map(d => must('span', d).textContent)).toEqual([
      'Dot — one complete event',
      'Bar — an action that lasts',
      'Thin bar — not limited in time: it holds now, and often in general',
      'Fading end — not finished, or the edge is not stated',
      'Small dots — it repeats (habit)',
      'Ring — the moment it is seen from',
      'Span — at some time in this stretch; the form does not say when',
      'Dashed link — it matters at that later moment']);
    /* each with its icon, all of one size */
    for(const d of list('.legend > div')){
      const icon = must('svg', d);
      expect([icon.getAttribute('width'), icon.getAttribute('height')]).toEqual(['46', '18']);
    }
  });

  it('hides each legend icon from screen readers and leaves its words to them (the designer\'s review of the build, 2026-12-20)', () => {
    const entries = list('.legend > div');
    expect(entries).toHaveLength(8);
    for(const d of entries){
      const name = must('b', d).textContent;
      expect(list('svg', d).map(s => s.getAttribute('aria-hidden')), `${name}: its icon`).toEqual(['true']);
      /* the words: there, and with nothing around them that hides them */
      const words = must(':scope > span', d);
      expect(words.textContent.length, `${name}: its words`).toBeGreaterThan(name.length);
      expect(words.closest('[aria-hidden="true"]'), `${name}: its words`).toBeNull();
      expect(list('[aria-hidden]', words), `${name}: inside its words`).toEqual([]);
    }
  });

  /* 1.3 (design.md § Tenses → The legend): the pieces were at 55, 34 and 18% of the ink, the fainter two
     under 3:1; now every piece is in full ink, and the fade is drawn as on a strip: shorter and further out */
  it('draws the legend\'s icons as the marks are drawn, in full ink: a thin bar fading at both ends, a fading end, a span over a dot', () => {
    const icon = (name: string): HTMLElement => {
      const d = list('.legend > div').find(x => must('b', x).textContent === name);
      if(!d) throw new Error(`no ${name} in the legend`);
      return must('svg', d);
    };
    const size = (r: HTMLElement): (string | null)[] => [r.getAttribute('x'), r.getAttribute('width'), r.getAttribute('height')];
    /* a bar 26 long with the short fade at both ends: pieces 3 and 2 long after gaps of 2 and 3 outwards. Until
       2026-12-25 the bar was 12 long between six pieces, and read as a row of dots */
    expect(list('rect', icon('Thin bar')).map(r => [...size(r), r.getAttribute('y'), r.getAttribute('rx')])).toEqual([
      ['0', '2', '4', '7', '1'], ['5', '3', '4', '7', '1'], ['10', '26', '4', '7', '2'], ['38', '3', '4', '7', '1'], ['44', '2', '4', '7', '1']]);
    /* a bar 20 long, then pieces 6, 4 and 2 long after gaps of 3, 4 and 5, as on a strip */
    expect(list('rect', icon('Fading end')).map(size)).toEqual([['1', '20', '12'], ['24', '6', '12'], ['34', '4', '12'], ['43', '2', '12']]);
    /* the hairline from 18, its pieces 4, 3 and 2 long, nearest first; the dot under its middle */
    const span = icon('Span');
    expect(list('rect', span).map(size)).toEqual([['12', '4', '1.5'], ['6', '3', '1.5'], ['1', '2', '1.5']]);
    expect(list('path', span).map(p => [p.getAttribute('d'), p.getAttribute('fill'), p.getAttribute('stroke')])).toEqual([['M18 4H41V10', 'none', 'currentColor']]);
    expect(list('circle.lg', span).map(c => c.getAttribute('cx'))).toEqual(['29.5']);
    /* every filled shape in the ink of .lg, and nothing in the legend made fainter */
    for(const svg of list('.legend svg')){
      for(const shape of list('rect, circle', svg)) expect(shape.getAttribute('class') === 'lg' || shape.getAttribute('fill') === 'none', shape.outerHTML).toBe(true);
      for(const el of list('*', svg)){
        expect(['opacity', 'fill-opacity', 'stroke-opacity'].filter(a => el.hasAttribute(a)), el.outerHTML).toEqual([]);
        expect(el.getAttribute('style'), el.outerHTML).toBeNull();
      }
    }
  });

  it('rings a focused filter in ink outside its pill, pressed or not, and a pressed time\'s swatch in the surface (1.3)', () => {
    expect(STYLE).toContain('.filters button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}');
    expect(STYLE).toContain('.filters button[aria-pressed="true"] .sw{box-shadow:0 0 0 2px var(--surface)}');
    /* every time's filter has its swatch to ring */
    expect(list('.filters button[data-f]:not([data-f="all"])').map(b => list('i.sw', b).length)).toEqual([1, 1, 1]);
  });

  it('has none of the views taken off, nor their carousel, nor their marks, nor their words', () => {
    expect(GONE.parts.filter(sel => list(sel).length > 0)).toEqual([]);
    expect(foundIn(PAGE, GONE.words)).toEqual([]);
  });

  it('keeps no style for them', () => {
    const styled = (c: string): boolean => new RegExp(`\\.${c}(?![\\w-])`).test(STYLE);
    expect(GONE.classes.filter(styled)).toEqual([]);
    /* and what the timeline's own style needs is still there */
    const KEPT = ['legend', 'keys', 'ov', 'ov-row', 'tl', 'axis', 'link', 'arr', 'ring', 'ref'];
    expect(KEPT.filter(styled)).toEqual(KEPT);
  });

  it('keeps one marker for its drawings, the arrowhead of a timeline\'s link, and nothing else to point at', () => {
    expect(list('svg defs > *').map(e => `${e.tagName.toLowerCase()}#${e.id}`)).toEqual(['marker#arr']);
  });

  it('links its grid only to tenses, and each tense once', () => {
    expect(list('.mx a').map(a => a.getAttribute('href')).sort()).toEqual(T.map(t => `#${t.id}`).sort());
  });

  it('asks only for timelines of tenses there are', () => {
    const boxes = list('.tl[data-id]');
    expect(boxes.length).toBeGreaterThan(0);
    for(const box of boxes) expect(tenseById(box.dataset['id']), box.dataset['id']).toBeDefined();
  });
});

describe('the twelve cards', () => {
  beforeEach(() => init(document));

  it('are twelve, in three groups of four: past, present, future', () => {
    expect(list('#tense-root article.card')).toHaveLength(12);
    expect(list('#tense-root .group').map(g => [g.dataset['time'], list('article.card', g).length])).toEqual([
      ['past', 4], ['present', 4], ['future', 4]]);
    expect(list('#tense-root article.card').map(c => c.id)).toEqual(T.map(t => t.id));
  });

  it('are all shown to begin with', () => {
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
  });

  it('say what the data says', () => {
    const text = (html: string): string => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
    for(const t of T){
      const card = must(`#${t.id}`);
      expect(must('h3', card).textContent).toBe(t.name);
      expect(must('.formula', card).textContent).toBe(t.formula);
      expect(must('.sum', card).textContent).toBe(t.sum);
      expect(list('.se dd', card).map(d => d.textContent)).toEqual([t.start, t.end]);
      expect(list('.uses li', card)).toHaveLength(t.uses.length);
      expect(list('.ex li', card).map(li => li.textContent)).toEqual([`+${text(t.ex[0])}`, `−${text(t.ex[1])}`, `?${text(t.ex[2])}`]);
      expect(list('.chip', card).map(c => c.textContent)).toEqual([...t.signals]);
      expect(list('.watch li', card).map(li => li.textContent)).toEqual(t.watch.map(text));
      expect(must('.tl', card).getAttribute('aria-label')).toBe(`Timeline for the ${t.name}. Starts: ${t.start} Ends: ${t.end}`);
    }
  });

  it('are where every link to a tense on the page leads', () => {
    const targets = list('a[href^="#"]').map(a => (a.getAttribute('href') ?? '').slice(1));
    for(const id of targets) expect(document.getElementById(id), `#${id}`).not.toBeNull();
    /* each tense is linked twice: by its row of the overview and by its place in the grid */
    for(const t of T){
      expect(targets.filter(id => id === t.id), t.id).toHaveLength(2);
      expect(list(`#ov .ov-row[href="#${t.id}"]`), t.id).toHaveLength(1);
      expect(list(`.mx a[href="#${t.id}"]`), t.id).toHaveLength(1);
    }
    expect(new Set(list('[id]').map(e => e.id)).size, 'no id is used twice').toBe(list('[id]').length);
  });
});

describe('the page after its language review of 2026-12-19', () => {
  beforeEach(() => init(document));
  /** What a reader reads: the page with its cards, its runs of white space made one. */
  const read = (): string => document.body.textContent.replace(/\s+/g, ' ');

  it('no longer says what the review took off', () => {
    expect(foundIn(read(), REVIEW.gone)).toEqual([]);
  });

  it('says what the review put in its place', () => {
    expect(missingIn(read(), REVIEW.added)).toEqual([]);
  });

  it('strikes out the wrong sentences it added', () => {
    expect(missingIn(list('s').map(s => s.textContent).join('\n'), REVIEW.struck)).toEqual([]);
  });

  it('heads the uses of every card "Used for", as a reference describes, not "Use it for"', () => {
    expect(list('#tense-root .card').map(c => list('h4', c)[0]?.textContent)).toEqual(T.map(() => 'Used for'));
  });

  it('no longer says what the follow-up of 2026-12-20 took off', () => {
    expect(foundIn(read(), FOLLOW_UP.gone)).toEqual([]);
  });

  it('says what the follow-up put in its place', () => {
    expect(missingIn(read(), FOLLOW_UP.added)).toEqual([]);
    /* the present continuous card names the use as the note on the four futures does (follow-up 11) */
    expect(list('#present-continuous .uses li').map(li => li.firstChild?.textContent)).toContain('Arrangements already made, usually with a time (future meaning)');
    /* the grid's caption follows its sentence (follow-up 8) */
    expect(list('#grid > .sub').map(p => p.textContent.slice(0, 32))).toEqual(['Read down the left column to cho', 'Each cell carries the form’s dra']);
  });

  it('says what the second review of 2026-12-20 asked: the future use named, the past group not all over', () => {
    expect(foundIn(read(), SECOND_REVIEW.gone)).toEqual([]);
    expect(missingIn(read(), SECOND_REVIEW.added)).toEqual([]);
    expect(list('#present-continuous .uses li').map(li => li.firstChild?.textContent)).toContain('Arrangements already made, usually with a time (future meaning)');
  });

  it('says what the check against the dictionaries of 2026-12-27 asked', () => {
    expect(foundIn(read(), DICTIONARIES.gone)).toEqual([]);
    expect(missingIn(read(), DICTIONARIES.added)).toEqual([]);
  });

  it('keeps will in a reported question, as the last line of the note on when and if', () => {
    const note = list('#exceptions .note').find(n => must('h3', n).textContent === 'Normally no “will” after when, if, until');
    if(!note) throw new Error('the page has no note on will after when and if');
    expect(list('li', note).map(li => li.textContent.split(' ').slice(0, 2).join(' '))).toEqual([
      'I’ll call', 'If it', 'I’ll wait', 'Applies after:', 'Will stays']);
  });
});

describe('the grid, with each form\'s drawing in its cell (Q51)', () => {
  const cells = (): HTMLElement[] => list('.mx td a');

  it('leaves in each cell, first, an empty compact box for its own tense alone', () => {
    expect(cells()).toHaveLength(12);
    for(const a of cells()){
      const id = (a.getAttribute('href') ?? '').slice(1);
      expect(list('.tl', a).map(b => [b.tagName.toLowerCase(), b.className, b.dataset['id'], b.innerHTML]), id).toEqual([['span', 'tl compact', id, '']]);
      expect(a.firstElementChild, id).toBe(must('.tl', a));
    }
  });

  it('has the strip of the overview drawn in each cell, at the cell\'s width', () => {
    Object.assign(layout, { compact: 180, tl: 560 });
    init(document);
    for(const a of cells()){
      const t = tenseById((a.getAttribute('href') ?? '').slice(1));
      if(!t) throw new Error('a cell names no tense');
      expect(must('.tl', a).innerHTML, t.id).toBe(written(timelineSvg(t, 180, true)));
    }
  });

  it('keeps a cell\'s link named by its formula and its example: the strip is hidden and says nothing', () => {
    Object.assign(layout, { compact: 180, tl: 560 });
    init(document);
    for(const a of cells()){
      expect(a.textContent, a.getAttribute('href') ?? '').toBe(`${must('code', a).textContent}${must('.eg', a).textContent}`);
      expect(must('.tl svg', a).getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('keeps the style the designer gave the cells: a gap under the strip and a focus ring in ink', () => {
    expect(STYLE).toContain('.mx td a .tl{');
    expect(STYLE).toMatch(/\.mx td a:focus-visible\{outline:2px solid var\(--ink\);outline-offset:0\}/);
  });
});

describe('the overview', () => {
  beforeEach(() => init(document));

  it('has a row for each tense under its time', () => {
    expect(list('#ov .ov-group').map(g => g.textContent)).toEqual(['Past', 'Present', 'Future']);
    expect(list('#ov .ov-row').map(r => [r.getAttribute('href'), must('.ov-name', r).textContent])).toEqual(T.map(t => [`#${t.id}`, t.name]));
  });

  it('stands alone once drawn: no tab, arrow, counter, dot or other view is added', () => {
    expect(GONE.parts.filter(sel => list(sel).length > 0)).toEqual([]);
    expect(list('#overview button')).toHaveLength(0);
    const words = [...GONE.words, ...GONE.drawn];
    expect(foundIn(document.body.textContent, words)).toEqual([]);
    expect(foundIn(document.body.innerHTML, words)).toEqual([]);
  });

  it('gives the keyboard its twelve rows and nothing else to stop at', () => {
    const stops = list(FOCUSABLE, must('#overview'));
    expect(stops.map(e => e.getAttribute('href'))).toEqual(T.map(t => `#${t.id}`));
    expect(stops.every(e => e.matches('a.ov-row'))).toBe(true);
    expect(list('#overview [inert], #overview [tabindex]')).toHaveLength(0);
  });

  it('leaves a row\'s keys, a drag and a click to the browser: nothing takes them over any more', () => {
    const row = must('#ov .ov-row[data-id="past-perfect"]');
    for(const k of ['ArrowRight', 'ArrowLeft']){
      const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
      row.dispatchEvent(e);
      expect(e.defaultPrevented, k).toBe(false);
    }
    const drag = new Event('dragstart', { bubbles: true, cancelable: true });
    row.dispatchEvent(drag);
    expect(drag.defaultPrevented).toBe(false);
    row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse', button: 0, clientX: 500 }));
    window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 300 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse', clientX: 300 }));
    const followed = new MouseEvent('click', { bubbles: true, cancelable: true });
    row.dispatchEvent(followed);
    expect(followed.defaultPrevented).toBe(false);
  });
});

describe('the drawings', () => {
  it('are not drawn in a box that has no width', () => {
    init(document);
    expect(list('.tl').length).toBe(12 + 12 + 12 + 2);
    for(const box of list('.tl')) expect(box.innerHTML).toBe('');
  });

  it('are drawn at the width of their box: the full timeline and the compact one', () => {
    Object.assign(layout, { compact: 240, tl: 560.4 });
    init(document);
    for(const t of T){
      expect(must(`#${t.id} .tl`).innerHTML).toBe(written(timelineSvg(t, 560, false)));
      expect(must(`#ov .tl[data-id="${t.id}"]`).innerHTML).toBe(written(timelineSvg(t, 240, true)));
    }
    /* and the two the page itself asks for, in "Present perfect or past simple?" */
    expect(list('#exceptions .tl').map(b => must('svg', b).getAttribute('width'))).toEqual(['560', '560']);
    expect(list('.tl svg')).toHaveLength(38);
    expect(list('svg')).toHaveLength(38 + 1 + 8);       /* and the page's own: its marker's, and the legend's eight */
  });

  it('are drawn again when their box changes width, and left alone when it does not', () => {
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    const box = must('#past-perfect .tl'), row = must('#ov .tl');
    const first = box.firstElementChild, firstRow = row.firstElementChild;
    resize();
    expect(box.firstElementChild).toBe(first);
    expect(row.firstElementChild).toBe(firstRow);
    Object.assign(layout, { tl: 320, compact: 200 });
    resize();
    expect(box.firstElementChild).not.toBe(first);
    expect(must('svg', box).getAttribute('width')).toBe('320');
    expect(must('svg', row).getAttribute('width')).toBe('200');
  });

  it('stay as they are while their box has no width', () => {
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    Object.assign(layout, { compact: 0, tl: 0 });
    resize();
    expect(must('#past-perfect .tl svg').getAttribute('width')).toBe('560');
    expect(list('.tl svg')).toHaveLength(38);
  });

  it('are watched for every timeline box, and only a box that names a tense is drawn in', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="tl" id="stray" data-id="no-such-tense">kept</div><div class="tl" id="bare">kept</div>');
    Object.assign(layout, { compact: 240, tl: 560 });
    init(document);
    expect(must('#stray').innerHTML).toBe('kept');
    expect(must('#bare').innerHTML).toBe('kept');
    const watched = FakeResizeObserver.all.flatMap(o => o.seen);
    expect(watched).toHaveLength(38 + 2);
    expect(watched.every(el => el.matches('.tl'))).toBe(true);
  });

  it('are no longer drawn in a box of the arrow sketch\'s kind', () => {
    document.body.insertAdjacentHTML('beforeend', '<div class="sk" id="old" data-id="past-simple">kept</div>');
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150);     /* every box has a width */
    init(document);
    expect(must('#old').innerHTML).toBe('kept');
    expect(FakeResizeObserver.all.flatMap(o => o.seen)).not.toContain(must('#old'));
  });
});

describe('the filter', () => {
  beforeEach(() => init(document));

  it('shows the cards of one time and hides the others', () => {
    for(const time of ['past', 'present', 'future']){
      press(time);
      expect(shown()).toEqual([time]);
      expect(pressed()).toEqual([time]);
      expect(list('.group').filter(g => g.hidden)).toHaveLength(2);
    }
  });

  it('shows all twelve again with "All 12"', () => {
    press('future');
    press('all');
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
    expect(list('.filters button').map(b => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
  });

  it('goes back to all when a link to a tense is clicked, so the card it leads to can be seen', () => {
    press('future');
    click(must('#ov .ov-row[href="#past-simple"] .ov-name'));
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
    press('present');
    click(must('.mx a[href="#future-perfect"] code'));
    expect(shown()).toEqual(['past', 'present', 'future']);
    press('past');
    click(must('.mx a[href="#present-simple"]'));
    expect(pressed()).toEqual(['all']);
  });

  it('stays as it is when a link to another part of the page is clicked, or something that is no link', () => {
    press('past');
    click(must('nav a[href="#overview"]'));
    click(must('h1'));
    click(must('#past-simple h3'));
    document.dispatchEvent(new MouseEvent('click'));
    expect(shown()).toEqual(['past']);
    expect(pressed()).toEqual(['past']);
  });

  it('goes back to all when the site shell says it is about to go to a tense', () => {
    press('past');
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'future-continuous' } }));
    expect(shown()).toEqual(['past', 'present', 'future']);
    expect(pressed()).toEqual(['all']);
  });

  it('stays as it is when the shell goes to another part of the page', () => {
    press('past');
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'exceptions' } }));
    document.dispatchEvent(new CustomEvent('vg:navigate', { detail: { id: 'grid' } }));
    expect(shown()).toEqual(['past']);
  });

  it('stays as it is, and does not fail, when the event says nothing it can use', () => {
    press('present');
    const send = (e: Event): boolean => document.dispatchEvent(e);
    expect(() => {
      send(new Event('vg:navigate'));
      send(new CustomEvent('vg:navigate'));
      send(new CustomEvent('vg:navigate', { detail: 'past-simple' }));
      send(new CustomEvent('vg:navigate', { detail: {} }));
      send(new CustomEvent('vg:navigate', { detail: { id: 7 } }));
      send(new CustomEvent('vg:navigate', { detail: { id: null } }));
    }).not.toThrow();
    expect(shown()).toEqual(['present']);
  });
});

describe('the tooltip of the overview', () => {
  let tip: HTMLElement;
  const over = (el: Element, x: number, y: number): boolean => el.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }));
  const key = (k: string): boolean => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

  beforeEach(() => {
    init(document);
    tip = must('#tip');
    vi.spyOn(tip, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 60));
  });

  it('says when a tense starts and ends while the mouse is over its row', () => {
    over(must('#ov .ov-row[data-id="past-perfect"] .ov-ex'), 300, 200);
    expect(tip.classList.contains('on')).toBe(true);
    expect(tip.textContent).toBe('Past perfectStarts Before another moment in the past.Ends Finished before that moment. A state may last right up to it.');
    expect([tip.style.left, tip.style.top]).toEqual(['314px', '218px']);
  });

  it('follows the mouse from row to row', () => {
    over(must('#ov .ov-row[data-id="past-perfect"]'), 300, 200);
    over(must('#ov .ov-row[data-id="future-simple"]'), 310, 420);
    expect(must('b', tip).textContent).toBe('Future simple');
    expect([tip.style.left, tip.style.top]).toEqual(['324px', '438px']);
  });

  it('stays inside the window: left of its right edge, above the mouse near the bottom, never off the left', () => {
    over(must('#ov .ov-row[data-id="future-simple"]'), 990, 690);
    expect([tip.style.left, tip.style.top]).toEqual(['792px', '618px']);   /* 1000 − 200 − 8; 690 − 60 − 12 */
    over(must('#ov .ov-row[data-id="future-simple"]'), -40, 10);
    expect([tip.style.left, tip.style.top]).toEqual(['8px', '28px']);
  });

  it('goes when the mouse is over the overview but not over a row, or leaves it', () => {
    const row = must('#ov .ov-row');
    over(row, 300, 200);
    over(must('#ov .ov-head'), 300, 100);
    expect(tip.classList.contains('on')).toBe(false);
    over(row, 300, 200);
    expect(tip.classList.contains('on')).toBe(true);
    must('#ov').dispatchEvent(new MouseEvent('mouseleave'));
    expect(tip.classList.contains('on')).toBe(false);
  });

  it('shows by a row that takes the keyboard focus, and goes when the focus leaves', () => {
    const row = must('#ov .ov-row[data-id="present-continuous"]');
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 400, 600, 40));
    row.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(true);
    expect(must('b', tip).textContent).toBe('Present continuous');
    expect([tip.style.left, tip.style.top]).toEqual(['154px', '446px']);   /* 100 + 40 + 14; 440 − 12 + 18 */
    row.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(false);
  });

  it('goes on Escape, and stays away while the mouse is still on that row', () => {
    const row = must('#ov .ov-row[data-id="past-perfect"]');
    over(row, 300, 200);
    key('a');
    expect(tip.classList.contains('on')).toBe(true);
    key('Escape');
    expect(tip.classList.contains('on')).toBe(false);
    over(must('.ov-ex', row), 304, 203);
    expect(tip.classList.contains('on')).toBe(false);
  });

  it('comes back after Escape on another row, or once the mouse has left the first', () => {
    const row = must('#ov .ov-row[data-id="past-perfect"]');
    over(row, 300, 200);
    key('Escape');
    over(must('#ov .ov-row[data-id="future-simple"]'), 300, 420);
    expect(must('b', tip).textContent).toBe('Future simple');
    over(row, 300, 200);
    expect(must('b', tip).textContent).toBe('Past perfect');
    key('Escape');
    must('#ov').dispatchEvent(new MouseEvent('mouseleave'));
    over(row, 300, 200);
    expect(tip.classList.contains('on')).toBe(true);
  });

  it('goes on Escape for the keyboard too, leaves the focus where it is, and comes back with it', () => {
    const row = must('#ov .ov-row[data-id="present-continuous"]');
    row.focus();
    expect(tip.classList.contains('on')).toBe(true);
    key('Escape');
    expect(tip.classList.contains('on')).toBe(false);
    expect(document.activeElement).toBe(row);
    row.blur();
    row.focus();
    expect(tip.classList.contains('on')).toBe(true);
  });

  it('does not show for focus on something that is not a row', () => {
    must('#ov .ov-head').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(tip.classList.contains('on')).toBe(false);
    expect(tip.innerHTML).toBe('');
  });

  it('does not show for a row that names no tense', () => {
    must('#ov').insertAdjacentHTML('beforeend', '<a class="ov-row" id="stray" data-id="no-such-tense">x</a>');
    over(must('#stray'), 300, 200);
    expect(tip.classList.contains('on')).toBe(false);
    expect(tip.innerHTML).toBe('');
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
    panel = must('#grid .scroll');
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

describe('the page\'s own theme button', () => {
  beforeEach(() => init(document));
  const root = document.documentElement;

  it('turns a light page dark, and dark light again', () => {
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('light');
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
  });

  it('turns the page light first when the system is dark', () => {
    system.dark = true;
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('light');
  });

  it('goes by the theme already chosen, not by the system', () => {
    system.dark = true;
    root.dataset['theme'] = 'light';
    click(must('#theme'));
    expect(root.dataset['theme']).toBe('dark');
  });
});

describe('a page that is not tenses.html', () => {
  it.each(['ov', 'tense-root', 'tip', 'theme'])('is refused when it has no #%s', id => {
    must(`#${id}`).removeAttribute('id');
    expect(() => init(document)).toThrow(`the page has no #${id}`);
  });
});

describe('the script the page loads', () => {
  it('starts the page by itself', async () => {
    expect(list('article.card')).toHaveLength(0);
    await import('../../src/english/tenses.ts');
    expect(list('article.card')).toHaveLength(12);
    expect(list('#ov .ov-row')).toHaveLength(12);
    expect(list('[role="tab"], #overview button')).toHaveLength(0);
  });

  it('is built without the views taken off: no sketch, shape, board, pattern or carousel in it', () => {
    /* dist/ is built before every Vitest run (tests/setup/build.ts) */
    const js = readFileSync(resolve(import.meta.dirname, '../../dist/english/tenses.js'), 'utf8');
    const map: unknown = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../dist/english/tenses.js.map'), 'utf8'));
    const names: readonly unknown[] | null = typeof map === 'object' && map !== null && 'names' in map && Array.isArray(map.names) ? map.names : null;
    expect(names, 'the source map lists the names it kept').not.toBeNull();
    /* the minified script keeps its strings; the map keeps the names of its functions */
    expect(foundIn(js, ['url(#ah-', 'url(#hatch-', 'board-cell', 'board-side', 'pat-cell', 'pat-row', 'class="sk"', 'sk-m', 'sk-lbl',
      'class="ico"', 'car-track', 'Show view', 'Straight arrow', 'wedge', '<u>'])).toEqual([]);
    expect(['sketchSvg', 'iconSvg', 'SKPOS', 'REF', 'shapeLegendHtml', 'boardHtml', 'BOARD_ORDER', 'patternsHtml', 'dotsHtml',
      'SHAPES', 'EXTRA', 'tenseAt', 'wireCarousel'].filter(n => names?.includes(n))).toEqual([]);
    /* and what the page does draw is there */
    expect(js).toContain('ov-row');
    expect(names).toEqual(expect.arrayContaining(['timelineSvg', 'overviewHtml', 'tenseGroupsHtml', 'tipHtml', 'init']));
  });
});
