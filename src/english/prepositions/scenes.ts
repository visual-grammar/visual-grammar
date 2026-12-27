/* English prepositions: the scenes, and the few words each one carries.

   Every drawing on the page is one of these scenes, written as in the
   tables of .ai/design.md § Prepositions → The scenes: a list of marks in
   a box of 120 by 80, x to the right and y down. All numbers are outer
   edges, and a ball or a ring is given by its centre, so that contact can
   be read off the numbers. draw.ts turns a scene into SVG and data.ts
   says where each one stands. Nothing here is computed.

   The words (a phrase, a label, what a scene says) are linguistic content. */

export type Use = 'place' | 'movement' | 'time';
export type Side = 'l' | 'r';

/** A shape by its outer edges. */
export interface Box { x: number; y: number; w: number; h: number }

/* ---------- the marks ---------- */
/** What things stand on, seen from the side. */
export interface GroundMark { k: 'ground' }
/** The ground seen from the front and a little above: lower on it is nearer. */
export interface FloorMark { k: 'floor' }
/** A surface or a line seen from above, with its inked edges: top and bottom, left and right, or right only. */
export interface BandMark extends Box { k: 'band'; edges: 'tb' | 'lr' | 'r' }
/** A surface seen from the side. */
export interface SurfaceMark extends Box { k: 'surface' }
/** A solid box, from outside. face: a door on the side we see; front: a step outside that side; hung: ropes at these x. */
export interface BlockMark extends Box { k: 'block'; face?: true; front?: Side; hung?: readonly [number, number] }
/** A space with an inside: three sides, open at the top, or at the right. */
export interface OpenMark extends Box { k: 'open'; right?: true; hung?: readonly [number, number] }
/** A space with walls all round. door: the left wall has an opening at its foot. */
export interface WallsMark extends Box { k: 'walls'; door?: true; front?: Side }
/** A space with two openings, from x a to b. */
export interface TubeMark { k: 'tube'; a: number; b: number }
/** The one slope. */
export interface RampMark { k: 'ramp' }
/** A line that things are on. */
export interface LineMark { k: 'line'; a: number; b: number; y: number }
/** The landmark's own level, carried on to the side. */
export interface LevelMark { k: 'level'; y: number; a: number; b: number }
/** A point: an upright h high, centred on (x, y). */
export interface TickMark { k: 'tick'; x: number; y: number; h: number; name?: string }
/** A length, with no name and no date. */
export interface LengthMark { k: 'length'; a: number; b: number; y: number; amount?: string }
/** An area with no stated edge. */
export interface NearMark { k: 'near'; x: number; y: number }
/** A limit all round. */
export interface LimitMark { k: 'limit'; x: number; y: number }
/** The thing. behind: painted before the landmark, which hides a part of it. */
export interface BallMark { k: 'ball'; x: number; y: number; behind?: true }
/** Where the thing arrives. */
export interface RingMark { k: 'ring'; x: number; y: number; behind?: true }
/** A way with an arrowhead, whose tip lies 3 past the path's end: the thing's (go), the landmark's own (lm-go), or the way you would go (way). */
export interface PathMark { k: 'go' | 'lm-go' | 'way'; d: string }
/** A thing that covers. */
export interface CoverMark { k: 'cover'; d: string }
/** A box that is the thing. */
export interface ThingBlockMark extends Box { k: 'thing-block'; front: Side }
/** Now, on a line of time. */
export interface NowMark { k: 'now'; x: number; name: string }
/** A named stretch of time. */
export interface StretchMark { k: 'stretch'; a: number; b: number; name: string }
/** A day, as a shelf on the line of time. */
export interface DayMark { k: 'day'; a: number; b: number; name: string }
/** It lasts from a to b. fl, fr: that end is not stated. */
export interface BarMark { k: 'bar'; a: number; b: number; fl?: true; fr?: true }
/** It happens at some time from a to b; the word does not say when. fl, fr: that end is not stated. */
export interface SpanMark { k: 'span'; a: number; b: number; fl?: true; fr?: true }

export type Mark = GroundMark | FloorMark | BandMark | SurfaceMark | BlockMark | OpenMark | WallsMark | TubeMark
  | RampMark | LineMark | LevelMark | TickMark | LengthMark | NearMark | LimitMark | BallMark | RingMark | PathMark
  | CoverMark | ThingBlockMark | NowMark | StretchMark | DayMark | BarMark | SpanMark;
export type MarkKind = Mark['k'];

export interface Scene {
  id: string;
  use: Use;
  /** The few words under the drawing. */
  phrase: string;
  /** What the scene says, where a sentence made from the phrase would not read or would say too little. */
  says?: string;
  marks: readonly Mark[];
}
/** A scene as written below: its own marks, or another scene's (`as`), never a copy of them. */
type Written = Omit<Scene, 'id'> | (Omit<Scene, 'id' | 'marks'> & { as: string });

/* ---------- the shorthand of the tables ---------- */
type But<M extends Mark, K extends keyof M = never> = Omit<M, 'k' | 'x' | 'y' | 'w' | 'h' | K>;
const ground: GroundMark = { k: 'ground' }, floor: FloorMark = { k: 'floor' }, ramp: RampMark = { k: 'ramp' };
const band = (x: number, y: number, w: number, h: number, edges: BandMark['edges']): BandMark => ({ k: 'band', x, y, w, h, edges });
const road = band(0, 52, 120, 26, 'tb'), table = band(0, 24, 120, 28, 'tb'), street = band(44, 0, 32, 80, 'lr');
const surface = (x: number, y: number, w: number, h: number): SurfaceMark => ({ k: 'surface', x, y, w, h });
const wall = surface(100, 20, 4, 46);
const block = (x: number, y: number, w: number, h: number, more: But<BlockMark> = {}): BlockMark => ({ k: 'block', x, y, w, h, ...more });
const open = (x: number, y: number, w: number, h: number, more: But<OpenMark> = {}): OpenMark => ({ k: 'open', x, y, w, h, ...more });
const walls = (x: number, y: number, w: number, h: number, more: But<WallsMark> = {}): WallsMark => ({ k: 'walls', x, y, w, h, ...more });
const thingBlock = (x: number, y: number, w: number, h: number, front: Side): ThingBlockMark => ({ k: 'thing-block', x, y, w, h, front });
/** The box on the ground; a small one, seen from above; the one that hangs; the open one; the one with walls. */
const B = block(42, 36, 36, 30), S = block(50, 31, 20, 18), H = block(38, 18, 44, 24, { hung: [50, 70] }),
  O = open(42, 36, 36, 30), W = walls(42, 36, 36, 30), WDoor = walls(42, 36, 36, 30, { door: true });
const tube = (a: number, b: number): TubeMark => ({ k: 'tube', a, b });
const line = (a: number, b: number, y: number): LineMark => ({ k: 'line', a, b, y });
const level = (y: number, a: number, b: number): LevelMark => ({ k: 'level', y, a, b });
const tick = (x: number, y: number, h: number, name?: string): TickMark => ({ k: 'tick', x, y, h, ...(name === undefined ? {} : { name }) });
/** A point on a line of time. */
const at = (x: number, name?: string): TickMark => tick(x, 44, 26, name);
const length = (a: number, b: number, y: number, amount?: string): LengthMark => ({ k: 'length', a, b, y, ...(amount === undefined ? {} : { amount }) });
const near = (x: number, y: number): NearMark => ({ k: 'near', x, y });
const limit = (x: number, y: number): LimitMark => ({ k: 'limit', x, y });
const ball = (x: number, y: number): BallMark => ({ k: 'ball', x, y });
const ring = (x: number, y: number): RingMark => ({ k: 'ring', x, y });
const go = (d: string): PathMark => ({ k: 'go', d }), lmGo = (d: string): PathMark => ({ k: 'lm-go', d }), way = (d: string): PathMark => ({ k: 'way', d });
const cover = (d: string): CoverMark => ({ k: 'cover', d });
const now = (x: number): NowMark => ({ k: 'now', x, name: 'now' });
const stretch = (a: number, b: number, name: string): StretchMark => ({ k: 'stretch', a, b, name });
const day = (a: number, b: number, name: string): DayMark => ({ k: 'day', a, b, name });
/** The ends that are not stated: '<' the earlier, '>' the later. */
type Broken = '<' | '>' | '<>';
const ends = (e?: Broken): { fl?: true; fr?: true } => ({ ...(e?.includes('<') ? { fl: true } : {}), ...(e?.includes('>') ? { fr: true } : {}) });
const bar = (a: number, b: number, e?: Broken): BarMark => ({ k: 'bar', a, b, ...ends(e) });
const span = (a: number, b: number, e?: Broken): SpanMark => ({ k: 'span', a, b, ...ends(e) });

const NINE = [block(22, 10, 13, 13), block(54, 4, 13, 13), block(85, 12, 13, 13), block(25, 37, 13, 13), block(82, 35, 13, 13),
  block(34, 61, 13, 13), block(68, 60, 13, 13), block(100, 53, 13, 13), block(5, 57, 13, 13)];
const ROW = [block(30, 46, 20, 20), block(56, 46, 20, 20), block(82, 46, 20, 20)];
/** The box with a door, seen from the front: the nearer one, and the one moved left for a way in from the right. */
const HOUSE = block(42, 18, 36, 34, { face: true }), HOUSE_LEFT = block(22, 18, 36, 34, { face: true });

/* ---------- the scenes ---------- */
const WRITTEN = {
  /* point, surface, space */
  'at.p': { use: 'place', phrase: 'at the edge', marks: [line(12, 72, 40), tick(72, 40, 26), ball(72, 40)] },
  'at.m': { use: 'movement', phrase: 'arriving at the edge', says: 'The ball arrives at the edge.',
    marks: [line(12, 72, 40), tick(72, 40, 26), ball(22, 40), go('M22 40H59'), ring(72, 40)] },
  'at.t': { use: 'time', phrase: 'at six', marks: [at(60, 'six'), ball(60, 44)] },
  'on.p': { use: 'place', phrase: 'on the box', marks: [ground, B, ball(60, 29)] },
  'on.p2': { use: 'place', phrase: 'on the wall, on the ceiling', says: 'One ball is on the wall, one on the ceiling.',
    marks: [ground, surface(20, 8, 84, 3), surface(101, 8, 3, 58), ball(50, 18), ball(94, 42)] },
  'on.m': { use: 'movement', phrase: 'put on the box', says: 'The ball is put on the box.', as: 'onto.m' },
  'on.t': { use: 'time', phrase: 'on Monday', marks: [day(34, 86, 'Monday'), ball(48, 35.5)] },
  'in.p': { use: 'place', phrase: 'in the box', marks: [ground, O, ball(60, 56.5)] },
  'in.m': { use: 'movement', phrase: 'put in the box', says: 'The ball is put in the box.', as: 'into.m' },
  'in.t': { use: 'time', phrase: 'in May', marks: [stretch(34, 86, 'May'), ball(50, 44)] },
  'in.t2': { use: 'time', phrase: 'in ten minutes', says: 'It happens in ten minutes, counted from now.',
    marks: [now(16), length(16, 100, 60, 'ten minutes'), at(100), ball(100, 44)] },
  'inside.p': { use: 'place', phrase: 'inside the box', marks: [ground, W, ball(60, 56.5)] },
  'inside.m': { use: 'movement', phrase: 'inside the box', marks: [ground, WDoor, ball(16, 59), go('M16 59L47 57'), ring(60, 56.5)] },
  'inside.t': { use: 'time', phrase: 'inside ten minutes',
    marks: [at(20), at(96), length(20, 96, 60, 'ten minutes'), span(20, 96), ball(56, 44)] },
  'outside.p': { use: 'place', phrase: 'outside the box', marks: [ground, W, ball(92, 59)] },
  'outside.m': { use: 'movement', phrase: 'outside the box', marks: [ground, WDoor, ball(62, 56.5), go('M62 56.5L32 58.7'), ring(18, 59)] },
  'outside.t': { use: 'time', phrase: 'outside office hours', says: 'It happens before or after office hours, not in them.',
    marks: [stretch(40, 80, 'office hours'), ball(20, 44), ball(100, 44)] },

  /* higher and lower */
  'over.p': { use: 'place', phrase: 'over the box', marks: [ground, B, ball(60, 18)] },
  'over.p2': { use: 'place', phrase: 'a cloth over the box', says: 'A cloth lies over the box.', marks: [ground, B, cover('M40 52V34H80V52')] },
  'over.m': { use: 'movement', phrase: 'over the box', marks: [ground, B, ball(16, 59), go('M16 59Q60 -29 101 47')] },
  'over.t': { use: 'time', phrase: 'over the weekend', says: 'It is spread over the weekend.', marks: [stretch(34, 86, 'the weekend'), bar(43, 77)] },
  'above.p': { use: 'place', phrase: 'above the box', marks: [ground, level(37, 4, 116), B, ball(84, 17)] },
  'above.m': { use: 'movement', phrase: 'above the box', says: 'The ball rises above the box.',
    marks: [ground, level(37, 4, 116), B, ball(98, 59), go('M98 59V30'), ring(98, 17)] },
  'under.p': { use: 'place', phrase: 'under the box', marks: [ground, H, ball(60, 59)] },
  'under.m': { use: 'movement', phrase: 'under the box', marks: [ground, H, ball(14, 59), go('M14 59H100')] },
  'below.p': { use: 'place', phrase: 'below the shelf', marks: [ground, surface(8, 26, 62, 3), level(27.5, 70, 116), ball(90, 59)] },
  'below.m': { use: 'movement', phrase: 'below the shelf', says: 'The ball drops below the shelf.',
    marks: [ground, surface(8, 26, 62, 3), level(27.5, 70, 116), ball(90, 12), go('M90 12V46'), ring(90, 59)] },

  /* at the side, and with others */
  'near.p': { use: 'place', phrase: 'near the box', marks: [near(60, 40), S, ball(81, 23)] },
  'near.m': { use: 'movement', phrase: 'near the box', says: 'The ball comes near the box.',
    marks: [near(70, 40), block(60, 31, 20, 18), ball(11, 40), go('M11 40H34'), ring(47, 40)] },
  'near.t': { use: 'time', phrase: 'near the end', marks: [at(92, 'the end'), ball(74, 44)] },
  'by.p': { use: 'place', phrase: 'by the box', marks: [ground, B, ball(88, 59)] },
  'by.m': { use: 'movement', phrase: 'by the box', as: 'past.m' },
  'by.t': { use: 'time', phrase: 'by six', says: 'It happens by six: at six, or at any time before.', marks: [at(88, 'six'), span(44, 88, '<'), ball(64, 44)] },
  'beside.p': { use: 'place', phrase: 'beside the box', as: 'by.p' },
  'beside.m': { use: 'movement', phrase: 'beside the box', says: 'The box moves along and the ball goes beside it.',
    marks: [band(0, 8, 120, 58, 'tb'), block(20, 16, 22, 18), lmGo('M42 25H85'), ball(31, 44), go('M31 44H85')] },
  'next-to.p': { use: 'place', phrase: 'next to the first box', marks: [ground, ...ROW, ball(20, 59)] },
  'next-to.m': { use: 'movement', phrase: 'put next to the first box', says: 'The ball is put next to the first box.',
    marks: [ground, ...ROW, ball(52, 16), go('M52 16Q20 12 20 46'), ring(20, 59)] },
  'against.p': { use: 'place', phrase: 'against the box', marks: [ground, B, ball(85, 59)] },
  'against.m': { use: 'movement', phrase: 'against the box', says: 'The ball is pushed against the box.',
    marks: [ground, block(14, 36, 36, 30), ball(104, 59), go('M104 59H70'), ring(57, 59)] },
  'between.p': { use: 'place', phrase: 'between the boxes', marks: [ground, block(14, 40, 26, 26), block(80, 40, 26, 26), ball(54, 59)] },
  'between.m': { use: 'movement', phrase: 'between the boxes', says: 'The ball goes back and forth between the boxes.',
    marks: [ground, block(4, 42, 22, 24), block(94, 42, 22, 24), ball(60, 59), go('M60 59H81'), go('M60 59H39')] },
  'between.t': { use: 'time', phrase: 'between two and four', marks: [at(30, 'two'), at(90, 'four'), span(30, 90), ball(52, 44)] },
  'among.p': { use: 'place', phrase: 'among the boxes', marks: [...NINE, ball(58, 40)] },
  'among.m': { use: 'movement', phrase: 'among the boxes', marks: [...NINE, ball(49, 29), go('M49 29Q70 30 64 44Q60 53 58 64')] },

  /* front and back */
  'in-front-of.p': { use: 'place', phrase: 'in front of the box', marks: [floor, HOUSE, ball(60, 66)] },
  'in-front-of.m': { use: 'movement', phrase: 'in front of the box', marks: [floor, HOUSE, ball(14, 66), go('M14 66H47'), ring(60, 66)] },
  'behind.p': { use: 'place', phrase: 'behind the box', marks: [floor, { ...ball(79, 39), behind: true }, HOUSE] },
  'behind.m': { use: 'movement', phrase: 'behind the box', marks: [floor, { ...ring(59, 39), behind: true }, HOUSE_LEFT, ball(106, 39), go('M106 39H72')] },
  'opposite.p': { use: 'place', phrase: 'opposite the box', marks: [street, thingBlock(8, 26, 28, 28, 'r'), block(84, 26, 28, 28, { front: 'l' })] },

  /* start and goal */
  'from.p': { use: 'place', phrase: 'two metres from the box', marks: [ground, block(8, 42, 24, 24), ball(98, 59), length(32, 91, 34, 'two metres')] },
  'from.m': { use: 'movement', phrase: 'from the box to the wall', marks: [ground, block(8, 42, 24, 24), wall, ball(42, 59), go('M42 59H80'), ring(93, 59)] },
  'from.t': { use: 'time', phrase: 'from nine', says: 'It goes on from nine, with no end stated.', marks: [at(28, 'nine'), bar(29.25, 76, '>')] },
  'to.p': { use: 'place', phrase: 'to the left of the box', marks: [ground, B, ball(24, 59)] },
  'to.m': { use: 'movement', phrase: 'to the wall', marks: [ground, wall, ball(16, 59), go('M16 59H80'), ring(93, 59)] },
  'to.t': { use: 'time', phrase: 'from two to four', marks: [at(30, 'two'), at(90, 'four'), bar(31.25, 88.75)] },
  'towards.p': { use: 'place', phrase: 'facing towards the wall', says: 'A box faces towards the wall.',
    marks: [surface(100, 14, 4, 52), thingBlock(20, 28, 24, 24, 'r')] },
  'towards.m': { use: 'movement', phrase: 'towards the wall', marks: [ground, wall, ball(16, 59), go('M16 59H62')] },
  'towards.t': { use: 'time', phrase: 'towards the end', marks: [at(96, 'the end'), span(64, 88, '<'), ball(76, 44)] },
  'into.m': { use: 'movement', phrase: 'into the box', marks: [ground, O, ball(18, 20), go('M18 20Q60 4 60 43.5'), ring(60, 56.5)] },
  'into.t': { use: 'time', phrase: 'into the night', marks: [stretch(52, 100, 'the night'), bar(34, 76, '<>')] },
  'out-of.p': { use: 'place', phrase: 'out of the box', marks: [ground, O, ball(100, 59), way('M60 56C60 14 100 14 100 46')] },
  'out-of.m': { use: 'movement', phrase: 'out of the box',
    marks: [ground, open(26, 14, 36, 26, { right: true, hung: [36, 52] }), ball(44, 30.5), go('M44 30.5H62Q86 30.5 86 50')] },
  'onto.m': { use: 'movement', phrase: 'onto the box', marks: [ground, B, ball(24, 14), go('M24 14Q60 -6 60 15'), ring(60, 29)] },
  'off.p': { use: 'place', phrase: 'off the coast', marks: [band(0, 4, 40, 72, 'r'), ball(60, 40)] },
  'off.m': { use: 'movement', phrase: 'off the box', marks: [ground, B, ball(66, 29), go('M66 29H74Q96 29 96 48')] },

  /* the way there */
  'across.p': { use: 'place', phrase: 'across the road', marks: [band(0, 26, 120, 28, 'tb'), ball(60, 12), way('M60 76V25')] },
  'across.m': { use: 'movement', phrase: 'across the road', marks: [table, ball(60, 67), go('M60 67V13')] },
  'through.p': { use: 'place', phrase: 'through the pipe', says: 'The way to the ball is through the pipe.', marks: [tube(26, 68), ball(104, 44), way('M6 44H91')] },
  'through.m': { use: 'movement', phrase: 'through the pipe', marks: [tube(36, 84), ball(12, 44), go('M12 44H105')] },
  'through.t': { use: 'time', phrase: 'through the night', marks: [stretch(34, 86, 'the night'), bar(36.5, 83.5)] },
  'along.p': { use: 'place', phrase: 'along the shelf', says: 'Balls lie all along the shelf.',
    marks: [surface(0, 52, 120, 3), ball(16, 45), ball(38, 45), ball(60, 45), ball(82, 45), ball(104, 45)] },
  'along.m': { use: 'movement', phrase: 'along the shelf', marks: [surface(0, 52, 120, 3), ball(20, 45), go('M20 45H97')] },
  'around.p': { use: 'place', phrase: 'around the box', says: 'Balls lie around the box.',
    marks: [S, ball(87, 40), ball(73.5, 63.4), ball(46.5, 63.4), ball(33, 40), ball(46.5, 16.6), ball(73.5, 16.6)] },
  'around.m': { use: 'movement', phrase: 'around the box', marks: [S, ball(87, 40), go('M87 40A27 27 0 1 1 83.1 26.1')] },
  'around.t': { use: 'time', phrase: 'around six', marks: [at(60, 'six'), span(42, 78, '<>'), ball(49, 44)] },
  'past.p': { use: 'place', phrase: 'past the box', says: 'On the way, the ball is past the box.', as: 'after.p' },
  'past.m': { use: 'movement', phrase: 'past the box', marks: [road, block(44, 22, 32, 30), ball(14, 65), go('M14 65H103')] },
  'past.t': { use: 'time', phrase: 'past midnight', says: 'It happens some time past midnight.', marks: [at(36, 'midnight'), span(44, 76, '>'), ball(62, 44)] },
  'up.p': { use: 'place', phrase: 'up the slope', marks: [ground, ramp, ball(77.9, 26.7), way('M18.3 53.4L66 32')] },
  'up.m': { use: 'movement', phrase: 'up the slope', marks: [ground, ramp, ball(27.9, 49.1), go('M27.9 49.1L78 26.7')] },
  'up.m2': { use: 'movement', phrase: 'up the road', as: 'x.along-road' },
  'down.p': { use: 'place', phrase: 'down the slope', marks: [ground, ramp, ball(32.7, 47), way('M97 18.1L44.6 41.7')] },
  'down.m': { use: 'movement', phrase: 'down the slope', marks: [ground, ramp, ball(83.6, 24.2), go('M83.6 24.2L32.6 47')] },
  'down.m2': { use: 'movement', phrase: 'down the road', as: 'x.along-road' },

  /* when */
  'since.t': { use: 'time', phrase: 'since six', marks: [now(84), at(26, 'six'), bar(27.25, 84, '>')] },
  'for.m': { use: 'movement', phrase: 'for five metres', says: 'The ball rolls for five metres.',
    marks: [ground, ball(16, 59), go('M16 59H97'), length(16, 100, 36, 'five metres')] },
  'for.t': { use: 'time', phrase: 'for two hours', marks: [bar(30, 90), length(30, 90, 60, 'two hours')] },
  'during.t': { use: 'time', phrase: 'during lunch', marks: [stretch(34, 86, 'lunch'), ball(50, 44)] },
  'until.p': { use: 'place', phrase: 'until the box', says: 'The way goes on until the box.',
    marks: [road, block(80, 22, 30, 30), tick(95, 65, 14), way('M14 65H87'), ball(14, 65)] },
  'until.t': { use: 'time', phrase: 'until six', marks: [at(88, 'six'), bar(38, 86.75, '<')] },
  'before.p': { use: 'place', phrase: 'before the box', says: 'On the way, the ball is before the box.',
    marks: [road, block(66, 22, 30, 30), way('M6 65H108'), ball(44, 65)] },
  'before.t': { use: 'time', phrase: 'before six', marks: [at(88, 'six'), span(44, 80, '<'), ball(60, 44)] },
  'after.p': { use: 'place', phrase: 'after the box', says: 'On the way, the ball is after the box.',
    marks: [road, block(24, 22, 30, 30), way('M6 65H108'), ball(78, 65)] },
  'after.m': { use: 'movement', phrase: 'after the box', says: 'The box moves on and the ball goes after it.',
    marks: [ground, block(62, 44, 22, 22), lmGo('M84 55H101'), ball(20, 59), go('M20 59H49')] },
  'after.t': { use: 'time', phrase: 'after six', marks: [at(32, 'six'), span(40, 76, '>'), ball(62, 44)] },
  'within.p': { use: 'place', phrase: 'within a metre of the box', marks: [limit(60, 40), S, length(70, 97, 40), ball(39, 23)] },
  'within.t': { use: 'time', phrase: 'within an hour', marks: [at(20), at(96), length(20, 96, 60, 'an hour'), span(20, 96), ball(62, 44)] },

  /* for the pairs alone */
  'x.along-road': { use: 'movement', phrase: 'along the road', marks: [table, ball(16, 38), go('M16 38H100')] },
  'x.below-box': { use: 'place', phrase: 'below the box', marks: [ground, H, level(41, 82, 116), ball(102, 59)] },
  'x.from-open': { use: 'movement', phrase: 'from the box', says: 'The ball rolls away from the box.', marks: [ground, block(8, 42, 24, 24), ball(42, 59), go('M42 59H95')] },
  'x.front-own-side': { use: 'place', phrase: 'in front of the box', marks: [band(22, 0, 32, 80, 'lr'), block(84, 26, 28, 28, { front: 'l' }), ball(67, 40)] },
  'x.out-front': { use: 'place', phrase: 'in front of the box', marks: [walls(24, 22, 48, 36, { front: 'r' }), ball(92, 40)] },
  'x.in-the-front': { use: 'place', phrase: 'in the front of the box', marks: [walls(24, 22, 48, 36, { front: 'r' }), ball(56, 40)] },
  'x.on-wall': { use: 'place', phrase: 'on the wall', marks: [ground, surface(100, 10, 4, 56), ball(93, 32)] },
  'x.against-wall': { use: 'place', phrase: 'against the wall', marks: [ground, surface(100, 10, 4, 56), ball(93, 59)] },
  'x.by-friday': { use: 'time', phrase: 'by Friday', says: 'It happens by Friday: on Friday, or on a day before.',
    marks: [stretch(66, 96, 'Friday'), span(32, 96, '<'), ball(81, 44)] },
  'x.before-friday': { use: 'time', phrase: 'before Friday', says: 'It happens before Friday: on Thursday at the latest.',
    marks: [stretch(66, 96, 'Friday'), span(32, 66, '<'), ball(45, 44)] },
  'x.within-ten': { use: 'time', phrase: 'within ten minutes', says: 'It happens within ten minutes, counted from now.',
    marks: [now(16), length(16, 100, 60, 'ten minutes'), at(100), span(16, 100), ball(52, 44)] },
} satisfies Record<string, Written>;

export type SceneId = keyof typeof WRITTEN;
/** The ids of every scene, in the order of the design's tables. */
export const SCENE_IDS = Object.keys(WRITTEN) as SceneId[];

/** The scene whose marks this one takes, if it has none of its own. */
export function sameAs(id: SceneId): SceneId | undefined {
  const w: Written = WRITTEN[id];
  return 'as' in w ? SCENE_IDS.find(s => s === w.as) : undefined;
}

/** A scene, with its marks: its own, or the very ones of the scene it takes them from. */
export function scene(id: SceneId): Scene {
  const w: Written = WRITTEN[id];
  const words = { id, use: w.use, phrase: w.phrase, ...(w.says === undefined ? {} : { says: w.says }) };
  if ('marks' in w) return { ...words, marks: w.marks };
  const other = sameAs(id);
  if (!other) throw new Error(`prepositions: ${id} takes its marks from ${w.as}, which is no scene`);
  return { ...words, marks: scene(other).marks };
}

/* ---------- the line of time under the first drawing ---------- */
/** Five words on one line of time, 260 by 98: balls named above, bars named below, one point and now. */
export const TIME_LINE = {
  says: 'On one line of time: before six, at six and after six; until six, lasting up to it; since six, lasting from it to now.',
  tick: { x: 130, name: 'six' },
  now: { x: 216, name: 'now' },
  balls: [{ x: 78, name: 'before' }, { x: 130, name: 'at' }, { x: 174, name: 'after' }],
  bars: [{ a: 52, b: 128.75, fl: true, x: 90, name: 'until' }, { a: 131.25, b: 216, fr: true, x: 174, name: 'since' }],
} as const satisfies TimeLine;
export interface TimeLine {
  says: string;
  tick: { x: number; name: string };
  now: { x: number; name: string };
  balls: readonly { x: number; name: string }[];
  bars: readonly { a: number; b: number; fl?: true; fr?: true; x: number; name: string }[];
}
