/* English quantity: the scenes, and what each one says.

   Every drawing on the page is one of these scenes, written in the
   shorthand of the tables in .ai/drawings/english-quantity.md: a list of
   marks in a box, x to the right and y down, all numbers outer edges and
   an egg given by its centre. draw.ts turns a scene into SVG and data.ts
   says where each one stands.

   What a scene says to a screen reader is made here from its marks, so
   that the words cannot drift from the drawing. The words themselves are
   the linguist's (the same file, § States, keyboard, screen readers). */

/** What a scene shows; the first word a screen reader hears. */
export type Of = 'Eggs' | 'Milk' | 'Cake' | 'Numbers';
/** The three boxes: eggs, the cake, glasses or two jugs; one jug or one glass; the number line. */
export type Size = 'wide' | 'jug' | 'line';

/* ---------- the marks ---------- */
/** One egg by its centre: filled, the word names it; `rest`, in outline, it is there and not picked out. */
export interface EggMark { k: 'egg' | 'rest'; x: number; y: number; turn?: number }
/** Five eggs lying anyhow: an amount nobody has counted. */
export interface LooseMark { k: 'loose' }
/** n eggs in rows filled from the bottom, spaced to leave room for the line they are measured against. */
export interface HeapMark { k: 'heap'; n: number; room: 'need' | 'expected' }
/** A whole of twelve, n of them filled, from the bottom left. */
export interface TrayMark { k: 'tray'; n: number }
/** A whole of two, one over the other, n of them filled, from the bottom. */
export interface TwoMark { k: 'two'; n: number }
/** A box open at the top, its left edge at x. */
export interface OpenMark { k: 'open'; x: number }
/** An open box with n eggs in it; out: they are in outline. */
export interface BoxMark { k: 'box'; x: number; n: number; out?: true }
/** One closed line about all the filled eggs. r: its outer corners. */
export interface RingMark { k: 'ring'; x: number; y: number; w: number; h: number; r: number }
/** A 1 with a dashed way to every egg it may be. */
export interface PickMark { k: 'pick'; ways: readonly string[] }
/** A jug, its box starting at x. */
export interface JugMark { k: 'jug'; x: number }
/** Milk in the jug at x, up to y; `was`, the outline of a level the word does not name. */
export interface MilkMark { k: 'milk' | 'was'; y: number; x: number }
/** A glass with its milk. */
export interface GlassMark { k: 'glass'; x: number; y: number }
/** What is needed. spare: the amount passes it by far. */
export interface NeedMark { k: 'need'; spare?: true }
/** A mark with one place and one look: the boxes that are shut, the cake, a dot under each of the twelve, the hops over them, milk over the rim, two lines, 1 2 3. */
export interface PlainMark { k: 'closed' | 'closed-jug' | 'cake' | 'half-cake' | 'stamps' | 'hops' | 'spill' | 'zero' | 'expected' | 'count' }
/** The line of numbers: its first step at x stands for the number `first`. */
export interface LineMark { k: 'line'; x: number; first: number }
/** The number that is named. */
export interface TickMark { k: 'tick'; x: number; name: string }
/** Somewhere from a to b. fl, fr: where that end stops is not said. */
export interface SpanMark { k: 'span'; a: number; b: number; fl?: true; fr?: true }
/** The amount: one example of it. */
export interface BallMark { k: 'ball'; x: number }

export type Mark = EggMark | LooseMark | HeapMark | TrayMark | TwoMark | OpenMark | BoxMark | RingMark | PickMark | JugMark | MilkMark
  | GlassMark | NeedMark | PlainMark | LineMark | TickMark | SpanMark | BallMark;
export type MarkKind = Mark['k'];

export interface Scene {
  id: string;
  of: Of;
  size: Size;
  /** The few words under the drawing. */
  phrase: string;
  /** The number drawn is an example: the word does not fix it. */
  example?: true;
  /** What a number line says. Every other scene's words are made from its marks. */
  says?: string;
  marks: readonly Mark[];
}
/** A scene as written below: its own marks, or another scene's (`as`), never a copy of them. */
type Written = Omit<Scene, 'id'> | (Omit<Scene, 'id' | 'marks'> & { as: string });

/* ---------- where eggs lie ---------- */
export interface Egg { x: number; y: number; turn: number; filled: boolean }
/** The twelve places of the tray: the bottom row first, as a jug fills. */
const TRAY_X = [13, 27, 41, 55, 69, 83], TRAY_Y = [42.5, 21.5];
export const TRAY: readonly { x: number; y: number }[] = TRAY_Y.flatMap(y => TRAY_X.map(x => ({ x, y })));
/** The two places of the small tray: a column of the large one, cut out. */
export const TWO: readonly { x: number; y: number }[] = TRAY_Y.map(y => ({ x: 48, y }));
/** A heap's rows, in the order they are filled. A line needs room, so the rows over it stand higher. */
const HEAP_X = [[38, 52, 24, 66], [45, 59, 31, 73], [38, 52, 24, 66], [45, 59]];
const HEAP_Y = { need: [53.5, 34.5, 23], expected: [53.5, 42, 22.5, 11] };
/** So small a turn moves no edge by more than 0.2, and keeps a heap from looking like a tray. */
const HEAP_TURN = [-8, 5, 10, -4, 7, -10, 3, 9, -6, 8, -3, 6, -9, 4];
const LOOSE = [[22, 22, -28], [42, 13, 12], [54, 33, 40], [35, 46, -10], [75, 45, 22]] as const;
/** The places in a box, from its left edge: three on its floor, then three over them. */
const BOX_X = [9, 22, 35], BOX_Y = [51, 37];

function heap(m: HeapMark): Egg[] {
  /* three stand in one row and in the middle of the scene */
  if(m.n === 3) return [34, 48, 62].map((x, i) => ({ x, y: 53.5, turn: HEAP_TURN[i] ?? 0, filled: true }));
  const places = HEAP_Y[m.room].flatMap((y, row) => (HEAP_X[row] ?? []).map(x => ({ x, y })));
  return places.slice(0, m.n).map((p, i) => ({ ...p, turn: HEAP_TURN[i] ?? 0, filled: true }));
}
/** The eggs of a mark, filled and in outline. */
export function eggsOf(m: Mark): Egg[] {
  switch(m.k){
    case 'egg': case 'rest': return [{ x: m.x, y: m.y, turn: m.turn ?? 0, filled: m.k === 'egg' }];
    case 'loose': return LOOSE.map(([x, y, turn]) => ({ x, y, turn, filled: true }));
    case 'heap': return heap(m);
    case 'tray': return TRAY.map((p, i) => ({ ...p, turn: 0, filled: i < m.n }));
    case 'two': return TWO.map((p, i) => ({ ...p, turn: 0, filled: i < m.n }));
    case 'box': return BOX_Y.flatMap(y => BOX_X.map(x => ({ x: m.x + x, y, turn: 0, filled: !m.out }))).slice(0, m.n);
    default: return [];
  }
}
/** Every egg of a scene. */
export const eggsIn = (marks: readonly Mark[]): Egg[] => marks.flatMap(eggsOf);

/* ---------- the shorthand of the tables ---------- */
const egg = (x: number, y: number, turn = 0): EggMark => ({ k: 'egg', x, y, turn });
const rest = (x: number, y: number): EggMark => ({ k: 'rest', x, y });
const loose: LooseMark = { k: 'loose' };
const tray = (n: number): TrayMark => ({ k: 'tray', n });
const two = (n: number): TwoMark => ({ k: 'two', n });
const heapOf = (n: number, room: HeapMark['room']): HeapMark => ({ k: 'heap', n, room });
const open = (x: number): OpenMark => ({ k: 'open', x });
const box = (x: number, n: number): BoxMark => ({ k: 'box', x, n });
const boxOut = (x: number, n: number): BoxMark => ({ k: 'box', x, n, out: true });
const ring = (x: number, y: number, w: number, h: number, r: number): RingMark => ({ k: 'ring', x, y, w, h, r });
const pick = (...ways: string[]): PickMark => ({ k: 'pick', ways });
const jug: JugMark = { k: 'jug', x: 0 }, jugRight: JugMark = { k: 'jug', x: 48 };
const milk = (y: number, x = 0): MilkMark => ({ k: 'milk', y, x });
const was = (y: number, x = 0): MilkMark => ({ k: 'was', y, x });
const glass = (x: number, y: number): GlassMark => ({ k: 'glass', x, y });
const mark = (k: PlainMark['k']): PlainMark => ({ k });
const zero = mark('zero'), expected = mark('expected'), need: NeedMark = { k: 'need' }, needPassed: NeedMark = { k: 'need', spare: true };
const line = (x: number, first: number): LineMark => ({ k: 'line', x, first });
const tick = (x: number, name: string): TickMark => ({ k: 'tick', x, name });
/** The ends that are not stated: '<' the lower, '>' the higher. */
const span = (a: number, b: number, e = ''): SpanMark => ({ k: 'span', a, b, ...(e.includes('<') ? { fl: true } : {}), ...(e.includes('>') ? { fr: true } : {}) });
const ball = (x: number): BallMark => ({ k: 'ball', x });

type About<K extends Of, S extends Size> = { of: K; size: S; phrase: string };
const eggs = (phrase: string): About<'Eggs', 'wide'> => ({ of: 'Eggs', size: 'wide', phrase });
const ofMilk = (phrase: string): About<'Milk', 'jug'> => ({ of: 'Milk', size: 'jug', phrase });
const twoJugs = (phrase: string): About<'Milk', 'wide'> => ({ of: 'Milk', size: 'wide', phrase });
const cake = (phrase: string): About<'Cake', 'wide'> => ({ of: 'Cake', size: 'wide', phrase });
const numbers = (phrase: string, says: string): About<'Numbers', 'line'> & { says: string } => ({ of: 'Numbers', size: 'line', phrase, says });
const example = { example: true } as const;

const TWELVE = tray(12), COUNTED = [20.5, 48.5, 76.5];

/* ---------- the scenes ---------- */
const WRITTEN = {
  /* one, some, none */
  'a.eggs': { ...eggs('an egg'), marks: [open(26), egg(48, 51)] },
  'some.eggs': { ...eggs('some eggs'), marks: [loose] },
  'some.milk': { ...ofMilk('some milk'), marks: [jug, milk(40)] },
  'any.eggs': { ...eggs('any eggs?'), marks: [mark('closed')] },
  'any.milk': { ...ofMilk('any milk?'), marks: [mark('closed-jug')] },
  'any.which': { ...eggs('any egg'), ...example, marks: [rest(10, 11), rest(29, 11), rest(48, 11), rest(67, 11), rest(86, 11),
    pick('M41.2 44.7L17.5 19.1', 'M43.8 42.9L33.6 21', 'M48 42V22', 'M52.2 42.9L62.4 21', 'M54.8 44.7L78.5 19.1')] },
  'several.eggs': { ...eggs('several eggs'), as: 'some.eggs' },
  'no.eggs': { ...eggs('no eggs'), marks: [open(26)] },
  'no.milk': { ...ofMilk('no milk'), marks: [jug] },
  'none.eggs': { ...eggs('none of the eggs'), marks: [tray(0)] },
  'none.milk': { ...ofMilk('none of the milk'), marks: [jug, was(14)] },

  /* large and small amounts */
  'many.eggs': { ...eggs('many eggs'), ...example, marks: [heapOf(14, 'expected'), expected] },
  'much.milk': { ...ofMilk('much milk'), marks: [jug, milk(16), expected] },
  'a-lot-of.eggs': { ...eggs('a lot of eggs'), ...example, as: 'many.eggs' },
  'a-lot-of.milk': { ...ofMilk('a lot of milk'), as: 'much.milk' },
  'a-few.eggs': { ...eggs('a few eggs'), ...example, marks: [heapOf(3, 'expected'), zero] },
  'few.eggs': { ...eggs('few eggs'), ...example, marks: [heapOf(3, 'expected'), expected] },
  'a-little.milk': { ...ofMilk('a little milk'), marks: [jug, milk(48), zero] },
  'little.milk': { ...ofMilk('little milk'), marks: [jug, milk(48), expected] },

  /* against a need */
  'enough.eggs': { ...eggs('enough eggs'), ...example, marks: [heapOf(5, 'need'), need] },
  'enough.milk': { ...ofMilk('enough milk'), marks: [jug, milk(40), need] },
  'too-many.eggs': { ...eggs('too many eggs'), marks: [box(26, 6), egg(48, 21, 14)] },
  'too-many.milk': { ...ofMilk('too much milk'), marks: [jug, mark('spill')] },
  'plenty-of.eggs': { ...eggs('plenty of eggs'), ...example, marks: [heapOf(10, 'need'), needPassed] },
  'plenty-of.milk': { ...ofMilk('plenty of milk'), marks: [jug, milk(16), needPassed] },

  /* against another amount */
  'more.eggs': { ...eggs('more eggs'), ...example, marks: [box(2, 5), boxOut(50, 3)] },
  'more.milk': { ...twoJugs('more milk'), marks: [jug, milk(28), jugRight, was(40, 48)] },
  'fewer.eggs': { ...eggs('fewer eggs'), ...example, marks: [boxOut(2, 5), box(50, 3)] },
  'less.milk': { ...twoJugs('less milk'), marks: [jug, was(28), jugRight, milk(40, 48)] },

  /* a share of the whole */
  'all.eggs': { ...eggs('all the eggs'), marks: [TWELVE, ring(1, 6, 94, 52, 10)] },
  'all.milk': { ...ofMilk('all the milk'), marks: [jug, milk(14)] },
  'whole.cake': { ...cake('the whole cake'), marks: [mark('cake')] },
  'most.eggs': { ...eggs('most of the eggs'), ...example, marks: [tray(9)] },
  'most.milk': { ...ofMilk('most of the milk'), marks: [jug, was(14), milk(25)] },
  'half.eggs': { ...eggs('half the eggs'), marks: [tray(6)] },
  'half.milk': { ...ofMilk('half the milk'), marks: [jug, was(14), milk(36)] },
  'half.cake': { ...cake('half the cake'), marks: [mark('half-cake')] },

  /* one by one, and of two */
  'every.eggs': { ...eggs('every egg'), marks: [TWELVE, mark('stamps')] },
  'each.eggs': { ...eggs('each egg'), marks: [TWELVE, mark('hops')] },
  'both.eggs': { ...eggs('both eggs'), marks: [two(2), ring(36, 6, 24, 52, 10)] },
  'either.eggs': { ...eggs('either egg'), marks: [rest(22, 14), rest(74, 14), pick('M42.4 43.7L28.2 23.1', 'M53.6 43.7L67.8 23.1')] },
  'neither.eggs': { ...eggs('neither egg'), marks: [two(0)] },

  /* for other parts of the page */
  'x.few-of.eggs': { ...eggs('a few'), ...example, marks: [tray(3)] },
  'x.little-of.milk': { ...ofMilk('a little'), marks: [jug, was(14), milk(47)] },
  'x.counted.eggs': { ...eggs('three eggs'), marks: [...COUNTED.map(x => egg(x, 35.5)), mark('count')] },
  'x.glasses': { ...twoJugs('three glasses of milk'), marks: [glass(13, 22), glass(41, 22), glass(69, 22), mark('count')] },
  'x.glass': { ...ofMilk('a glass of milk'), marks: [glass(16, 38)] },
  'x.some-of.eggs': { ...eggs('some of the eggs'), ...example, marks: [egg(10, 32), rest(29, 32), egg(48, 32), egg(67, 32), rest(86, 32)] },

  /* beside a number */
  'x.number.over': { ...numbers('over, more than', 'Over 50: 50 itself is out; how far above is not said.'),
    marks: [line(8, 46), tick(40, '50'), span(48, 84, '>'), ball(72)] },
  'x.number.under': { ...numbers('under, less than, fewer than', 'Under 10: 10 itself is out; how far below is not said.'),
    marks: [line(8, 1), tick(80, '10'), span(36, 72, '<'), ball(48)] },
  'x.number.at-least': { ...numbers('at least', 'At least 4: 4 itself is in, and anything above it.'),
    marks: [line(8, 0), tick(40, '4'), span(40, 84, '>'), ball(72)] },
  'x.number.up-to': { ...numbers('up to, at most, no more than', 'Up to 8: 8 itself is in, and anything below it.'),
    marks: [line(16, 0), tick(80, '8'), span(36, 80, '<'), ball(48)] },
  'x.number.about': { ...numbers('about, around', 'About 30: 30 or near it, a little more or a little less.'),
    marks: [line(12, 24), tick(60, '30'), span(36, 84, '<>'), ball(44)] },
  'x.number.nearly': { ...numbers('nearly, almost', 'Nearly 100: a little below; 100 itself is out.'),
    marks: [line(8, 91), tick(80, '100'), span(56, 72, '<'), ball(64)] },
  'x.number.between': { ...numbers('between … and', 'Between 10 and 15: anywhere from 10 to 15; both are in, as a rule.'),
    marks: [line(8, 6), tick(40, '10'), tick(80, '15'), span(40, 80), ball(56)] },
} as const satisfies Record<string, Written>;

export type SceneId = keyof typeof WRITTEN;
export const SCENE_IDS = Object.keys(WRITTEN) as SceneId[];
const written = (id: SceneId): Written => WRITTEN[id];
/** The scene another one takes its marks from, if it does. */
export function sameAs(id: SceneId): SceneId | undefined {
  const s = written(id);
  return 'as' in s ? s.as as SceneId : undefined;
}
export function scene(id: SceneId): Scene {
  const s = written(id);
  if('marks' in s) return { id, ...s };
  const { as, ...own } = s, other = written(as as SceneId);
  if(!('marks' in other)) throw new Error(`quantity: ${id} is drawn as ${as}, which has no marks of its own`);
  return { id, ...own, marks: other.marks };
}

/* ---------- what a scene says ---------- */
const NAMES = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'];
const name = (n: number): string => NAMES[n] ?? String(n);
/** The height a tray of n goes with: a full jug is 44 high. */
const SHARES: Readonly<Record<number, string>> = { 11: 'a quarter', 22: 'half', 33: 'three quarters' };
/** The floor of a jug, and the top of the milk when all of it is there. */
export const FLOOR = 58, FULL = 14;

function eggsThere(s: Scene): string {
  const all = eggsIn(s.marks), filled = all.filter(e => e.filled).length, out = all.length - filled;
  const has = (k: MarkKind): boolean => s.marks.some(m => m.k === k);
  const boxes = s.marks.filter(m => m.k === 'box').length;
  if(has('loose')) return 'loose eggs, not counted';
  if(has('closed')) return 'a closed box: whether anything is in it is not seen';
  if(has('count')) return `${name(filled)}, numbered one to ${name(filled)}`;
  if(has('tray')) return !out ? `all ${name(filled)}` : !filled ? `none of ${name(out)}: all in outline` : `${name(filled)} of ${name(all.length)}, the rest in outline`;
  if(boxes === 2) return `${name(filled)}, beside ${name(out)} in outline`;
  if(boxes === 1) return 'a full box, and an egg over its rim: more than the box will hold';
  if(has('open')) return filled ? `an open box with ${name(filled)}` : 'an open box, empty';
  if(!out) return name(filled);
  if(filled) return `${name(filled)} of ${name(all.length)}, the rest in outline`;
  return `${name(out)}${has('pick') ? '' : ', both'} in outline`;
}
function milkThere(s: Scene): string {
  const of = (k: 'milk' | 'was'): MilkMark[] => s.marks.filter((m): m is MilkMark => m.k === k);
  const has = (k: MarkKind): boolean => s.marks.some(m => m.k === k);
  const glasses = s.marks.filter(m => m.k === 'glass').length;
  const [level] = of('milk'), [outline] = of('was');
  if(glasses) return glasses === 1 ? 'one glass' : `${name(glasses)} glasses, numbered one to ${name(glasses)}`;
  if(has('closed-jug')) return 'a closed jug: whether anything is in it is not seen';
  if(has('spill')) return 'over the rim and down the side: more than the jug will hold';
  if(level && outline && level.x !== outline.x) return level.y < outline.y ? 'a higher level, beside a lower one in outline' : 'a lower level, beside a higher one in outline';
  if(!level) return outline ? 'none of it: all in outline' : 'an empty jug';
  if(outline) return `${SHARES[FLOOR - level.y] ?? 'some'} of it, the rest in outline`;
  if(level.y === FULL) return 'all of it';
  if(level.y > 40) return 'a low level';
  if(level.y < 40) return 'a high level';
  return `milk in a jug${has('need') ? '' : ', not measured'}`;
}
/** What the amount is measured against. */
function against(s: Scene, m: Mark): string | undefined {
  const counted = s.of === 'Eggs';
  if(m.k === 'zero') return counted ? 'counted up from none' : 'measured up from none';
  if(m.k === 'need') return `${m.spare ? 'more than' : counted ? 'as many as' : 'as much as'} ${counted ? 'are' : 'is'} needed${m.spare ? ', with some to spare' : ''}`;
  if(m.k !== 'expected') return undefined;
  const past = eggsIn(s.marks).some(e => e.y < EXPECTED) || s.marks.some(o => o.k === 'milk' && o.y < EXPECTED);
  return past ? 'well past what is usual' : 'short of what was expected';
}
/** Where the line of what is expected lies: its upper edge. */
export const EXPECTED = 31;
/** How the eggs are taken. */
const TAKEN: Partial<Record<MarkKind, string>> = { ring: 'one line round them', stamps: 'each marked', hops: 'one at a time', pick: 'one of them, whichever you like' };

/** What a scene says: what it shows, its phrase, what is there, what that is measured against and how it is taken. */
export function says(id: SceneId, phrase?: string): string {
  const s = scene(id);
  if(s.says !== undefined) return s.says;
  const there = s.of === 'Eggs' ? eggsThere(s) : s.of === 'Milk' ? milkThere(s)
    : s.marks.some(m => m.k === 'cake') ? 'one cake, with all its parts' : 'cut through the middle: one half filled, the other in outline';
  const parts = [s.example ? `For example ${there}` : there.charAt(0).toUpperCase() + there.slice(1),
    ...s.marks.flatMap(m => against(s, m) ?? []), ...s.marks.flatMap(m => TAKEN[m.k] ?? [])];
  const named = phrase ?? s.phrase;
  return `${s.of}: ${named}${named.endsWith('?') ? '' : '.'} ${parts.join(', ')}.`;
}
