/* English conjunctions: the scenes, and the few words each one carries.

   Every drawing on the page is one of these scenes, written as in the
   tables of .ai/drawings/english-conjunctions.md § The scenes. A link
   scene says which two parts stand on the left and on the right, the
   state of each, and what joins them; where they stand follows from that
   and is draw.ts's. A time scene gives its numbers, in a box of 120 by 80
   with x to the right: a row for the weather and one for us. Nothing here
   is computed.

   The words (a caption, a word at its part, what a scene says) are
   linguistic content, from .ai/languages/english/conjunctions.md. */

export type Part = 'rain' | 'dry' | 'cold' | 'in' | 'out' | 'umbrella';
/** The part is true, or expected to be; the word does not say; it is not true. */
export type State = 'stated' | 'open' | 'denied';
export type Link = 'together' | 'on-top' | 'choice' | 'one' | 'leads' | 'degree' | 'against' | 'stops' | 'differs';

/* ---------- the marks ---------- */
/** Two parts, each with its state, and the link between them. */
export interface LinkMarks { k: 'link'; l: readonly [Part, State]; link: Link; r: readonly [Part, State] }
/** From x a to b. fl, fr: that end is not stated. */
export interface Ends { a: number; b: number; fl?: true; fr?: true }
/** A row on the line of time: its small part, centred at x `at`, then what it does.
    It lasts (a bar) or it happens (a ball), and a ball whose moment the word does
    not give has the stretch it lies in (a span). */
export type Row = { part: Part; at: number; state: State } & ({ bar: Ends } | { ball: number; span?: Ends });
/** Two rows over and under one line of time, and now where the word needs it. */
export interface TimeMarks { k: 'time'; weather: Row; ours: Row; now?: number }
export type Marks = LinkMarks | TimeMarks;

/** A word written at its own part: the left or the right one, … */
export interface LinkWord { text: string; end: 'l' | 'r' }
/** … or a row on the line of time, at the moment it names, on this side of its stem. */
export interface TimeWord { text: string; row: 'weather' | 'ours'; x: number; side: 'l' | 'r' }
export type Word = LinkWord | TimeWord;

export interface Scene {
  id: string;
  words: readonly Word[];
  caption: string;
  /** What a line of time says, after "On a line of time,". */
  says?: string;
  /** A second use of the word, where the drawing is of that one. */
  use?: string;
  /** A full stop stands between the parts. */
  stop?: true;
  marks: Marks;
}
/** A scene as written below: its own marks, or another scene's (`as`), never a copy of them. */
type Written = Omit<Scene, 'id'> | (Omit<Scene, 'id' | 'marks'> & { as: string });

/* ---------- the shorthand of the tables ---------- */
type Side = readonly [Part, State];
const link = (l: Side, kind: Link, r: Side): LinkMarks => ({ k: 'link', l, link: kind, r });
const is = (part: Part): Side => [part, 'stated'], open = (part: Part): Side => [part, 'open'], not = (part: Part): Side => [part, 'denied'];
const atL = (text: string): LinkWord => ({ text, end: 'l' }), atR = (text: string): LinkWord => ({ text, end: 'r' });
/** The ends that are not stated: '<' the earlier, '>' the later. */
type Broken = '<' | '>' | '<>';
const ends = (a: number, b: number, e?: Broken): Ends => ({ a, b, ...(e?.includes('<') ? { fl: true } : {}), ...(e?.includes('>') ? { fr: true } : {}) });
const lasts = (part: Part, at: number, bar: Ends, state: State = 'stated'): Row => ({ part, at, state, bar });
const happens = (part: Part, at: number, ball: number, span?: Ends): Row => ({ part, at, state: 'stated', ball, ...(span ? { span } : {}) });
const time = (weather: Row, ours: Row, now?: number): TimeMarks => ({ k: 'time', weather, ours, ...(now === undefined ? {} : { now }) });
const overRow = (text: string, x: number, side: 'l' | 'r'): TimeWord => ({ text, row: 'weather', x, side });
const underRow = (text: string, x: number, side: 'l' | 'r'): TimeWord => ({ text, row: 'ours', x, side });
/* Nothing in a row reaches the arrowhead of the line of time, which begins at x 108: a bar and its
   pieces end at 107 at the latest, so a bar with a broken later end at 90. */
/** The rain that stops at 50, in every scene where what matters is what comes after it. */
const RAIN_STOPS = lasts('rain', 34, ends(24, 50, '<'));

/* ---------- the scenes ---------- */
const WRITTEN = {
  /* two parts and a link */
  and: { words: [atR('and')], caption: 'It was cold and it was raining.', marks: link(is('cold'), 'together', is('rain')) },
  'both-and': { words: [atL('both'), atR('and')], caption: 'It was both cold and wet.', as: 'and' },
  'not-only': { words: [atL('not only'), atR('but also')], caption: 'It was not only cold but also wet.', marks: link(is('cold'), 'on-top', is('rain')) },
  nor: { words: [atR('nor')], caption: 'It wasn’t cold, nor was it wet.', marks: link(not('cold'), 'together', not('rain')) },
  'neither-nor': { words: [atL('neither'), atR('nor')], caption: 'It was neither cold nor wet.', as: 'nor' },
  or: { words: [atR('or')], caption: 'We can stay in or go out.', marks: link(open('in'), 'choice', open('out')) },
  'either-or': { words: [atL('either'), atR('or')], caption: 'We’ll either stay in or go out.', marks: link(open('in'), 'one', open('out')) },
  but: { words: [atR('but')], caption: 'It was raining, but we went out.', marks: link(is('rain'), 'against', is('out')) },
  yet: { words: [atR('yet')], caption: 'It was raining, yet we went out.', as: 'but' },
  although: { words: [atL('although')], caption: 'Although it was raining, we went out.', as: 'but' },
  though: { words: [atL('though')], caption: 'We went out, though it was raining.', as: 'but' },
  'even-though': { words: [atL('even though')], caption: 'We went out even though it was raining.', as: 'but' },
  whereas: { words: [atR('whereas')], caption: 'Saturday was wet, whereas Sunday was dry.', marks: link(is('rain'), 'differs', is('dry')) },
  because: { words: [atL('because')], caption: 'We stayed in because it was raining.', marks: link(is('rain'), 'leads', is('in')) },
  so: { words: [atR('so')], caption: 'It was raining, so we stayed in.', as: 'because' },
  'so-degree': { words: [atL('so'), atR('that')], caption: 'It rained so hard that we stayed in.', marks: link(is('rain'), 'degree', is('in')) },
  'so-that': { words: [atR('so that')], caption: 'We borrowed an umbrella so that we could go out.', marks: link(is('umbrella'), 'leads', open('out')) },
  if: { words: [atL('if')], caption: 'If it rains, we’ll stay in.', marks: link(open('rain'), 'leads', open('in')) },
  unless: { words: [atL('unless')], caption: 'We’ll go out unless it rains.', marks: link(open('rain'), 'stops', open('out')) },
  'while.2': { words: [atR('while')], caption: 'Saturday was wet, while Sunday was dry.', use: 'A difference', as: 'whereas' },
  'as.2': { words: [atL('as')], caption: 'As it was raining, we stayed in.', use: 'A reason', as: 'because' },
  'since.2': { words: [atL('since')], caption: 'Since it was raining, we stayed in.', use: 'A reason', as: 'because' },
  'so.2': { words: [atR('so')], caption: 'We borrowed an umbrella so we could go out.', use: 'An aim, informal', as: 'so-that' },

  /* for the pairs and the linking adverbs alone */
  'x.whereas': { words: [atR('whereas')], caption: 'It was raining here, whereas it was dry in Leeds.', as: 'whereas' },
  'x.even-if': { words: [atL('even if')], caption: 'We’ll go out even if it rains.', marks: link(open('rain'), 'against', is('out')) },
  'x.if-umbrella': { words: [atL('if')], caption: 'Take an umbrella if it’s raining.', marks: link(open('rain'), 'leads', open('umbrella')) },
  'x.however': { words: [atR('however')], caption: 'It was raining. However, we went out.', stop: true, as: 'but' },

  /* on a line of time */
  when: { words: [overRow('when', 46, 'l')], caption: 'When it started to rain, we went in.',
    says: 'the rain starts, and at that time we go in',
    marks: time(lasts('rain', 62, ends(46, 72, '>')), happens('in', 46, 46)) },
  'when.2': { words: [overRow('when', 60, 'l')], caption: 'When it started to rain, we were out.', use: 'During something longer',
    says: 'the rain starts at a moment while we are out',
    marks: time(lasts('rain', 76, ends(60, 76, '>')), lasts('out', 58, ends(28, 88, '<>'))) },
  while: { words: [overRow('while', 60, 'l')], caption: 'We had lunch indoors while it was raining.',
    says: 'the rain lasts, and during it we are in',
    marks: time(lasts('rain', 75, ends(30, 90, '<>')), lasts('in', 60, ends(47, 73, '<>'))) },
  as: { words: [underRow('as', 60, 'l')], caption: 'It rained as we walked home.',
    says: 'the rain and our walk home go on side by side',
    marks: time(lasts('rain', 60, ends(32, 88, '<>')), lasts('out', 78, ends(32, 88, '<>'))) },
  before: { words: [overRow('before', 76, 'l')], caption: 'We got home before it started to rain.',
    says: 'we get home, and some time later the rain starts',
    marks: time(lasts('rain', 92, ends(76, 90, '>')), happens('in', 34, 46, ends(24, 68, '<'))) },
  'before.2': { words: [overRow('before', 76, 'l')], caption: 'We’ll get home before it rains.', use: 'What may never come',
    says: 'we get home; later there may be rain, or not',
    marks: time(lasts('rain', 92, ends(76, 102), 'open'), happens('in', 34, 46, ends(24, 68, '<'))) },
  after: { words: [overRow('after', 50, 'r')], caption: 'We went out after it stopped raining.',
    says: 'the rain stops, and some time later we go out',
    marks: time(RAIN_STOPS, happens('out', 88, 88, ends(58, 96, '>'))) },
  'after.2': { words: [underRow('after', 46, 'r')], caption: 'It started to rain after we got home.',
    says: 'we get home, and some time later the rain starts', as: 'before' },
  until: { words: [overRow('until', 50, 'r')], caption: 'We stayed in until it stopped raining.',
    says: 'we are in up to the moment the rain stops',
    marks: time(RAIN_STOPS, lasts('in', 36, ends(22, 50, '<'))) },
  since: { words: [overRow('since', 38, 'l')], caption: 'We’ve been indoors since it started to rain.',
    says: 'we are in from the start of the rain up to now',
    marks: time(lasts('rain', 54, ends(38, 54, '>')), lasts('in', 64, ends(38, 90, '>')), 90) },
  'as-soon-as': { words: [overRow('as soon as', 50, 'r')], caption: 'We went out as soon as it stopped raining.',
    says: 'the rain stops, and at once we go out',
    marks: time(RAIN_STOPS, happens('out', 55, 55)) },
  once: { words: [overRow('once', 50, 'r')], caption: 'Once it stopped raining, we went out.',
    says: 'the rain stops, and at some time from then on we go out',
    marks: time(RAIN_STOPS, happens('out', 74, 74, ends(50, 96, '>'))) },
  'as-long-as': { words: [overRow('as long as', 68, 'l')], caption: 'We’ll stay out as long as it’s dry.',
    says: 'our being out lasts as long as the dry weather, and no longer; both are open',
    marks: time(lasts('dry', 82, ends(28, 92), 'open'), lasts('out', 60, ends(28, 92), 'open')) },
  'in-case': { words: [overRow('in case', 76, 'l')], caption: 'We took an umbrella in case it rained.',
    says: 'we take an umbrella; later there may be rain, or not',
    marks: time(lasts('rain', 92, ends(76, 102), 'open'), happens('umbrella', 34, 34)) },
  'x.by-the-time': { words: [overRow('by the time', 44, 'r')], caption: 'By the time it stopped raining, we were home.',
    says: 'we get home at some time up to the moment the rain stops',
    marks: time(lasts('rain', 28, ends(21, 44, '<')), happens('in', 31, 31, ends(21, 44, '<'))) },
} as const satisfies Readonly<Record<string, Written>>;

export type SceneId = keyof typeof WRITTEN;
/** The ids of every scene, in the order of the drawings' tables. */
export const SCENE_IDS = Object.keys(WRITTEN) as SceneId[];

/** The scene whose marks this one takes, if it has none of its own. */
export function sameAs(id: SceneId): SceneId | undefined {
  const w: Written = WRITTEN[id];
  return 'as' in w ? SCENE_IDS.find(s => s === w.as) : undefined;
}

/** A scene, with its marks: its own, or the very ones of the scene it takes them from. */
export function scene(id: SceneId): Scene {
  const w: Written = WRITTEN[id];
  if('marks' in w) return { id, ...w };
  const other = sameAs(id);
  if(!other) throw new Error(`conjunctions: ${id} takes its marks from ${w.as}, which is no scene`);
  return { ...w, id, marks: scene(other).marks };
}
