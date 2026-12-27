/* English prepositions: what the page says.

   Every string here is linguistic content, from the brief in
   .ai/languages/english/prepositions.md. It is authored, constant HTML:
   the <b> and <s> inside it are part of the content and are written into
   the page as they are. The scenes, with the few words they carry, are in
   scenes.ts; the page's prose is in prepositions.html. Nothing here is
   computed but the sentence a scene says. */
import { scene } from './scenes.ts';
import type { SceneId, Use } from './scenes.ts';

export type GroupId = 'point-surface-space' | 'higher-lower' | 'side-others' | 'front-back' | 'start-goal' | 'way-there' | 'when';
export interface Group { id: GroupId; name: string }

/** A use and an example of it, with a few words before it where the use needs them. */
export interface Example { use: Use; text: string }

export interface Preposition {
  /** The word with hyphens: the id of its card. */
  id: string;
  word: string;
  group: GroupId;
  /** What the landmark is treated as. */
  seenAs: string;
  relation: string;
  /** The card's drawings: place, movement, time. */
  scenes: readonly SceneId[];
  /** The one drawing of the forty at a glance, and its sentence. */
  glance: SceneId;
  caption: string;
  examples: readonly Example[];
  oftenWith: readonly string[];
  traps: readonly string[];
  /** Words named beside this one, not drawn apart. */
  also: readonly string[];
}

/** The page's fixed words. */
export const WORDS = {
  use: { place: 'Place', movement: 'Movement', time: 'Time' },
  noTime: 'None in everyday English.',
  oftenWith: 'Often with',
  also: 'Close in meaning',
  watch: 'Watch out',
  bothRight: 'Both right:',
  british: 'British:',
  american: 'American:',
  inTime: 'In time',
  inPlace: 'In place',
  landmarkIs: 'The landmark is',
  /** What a scene says, before its phrase, where it has no sentence of its own. */
  says: { place: 'The ball is', movement: 'The ball goes', event: 'It happens', lasting: 'It lasts' },
} as const;
export const USES: readonly Use[] = ['place', 'movement', 'time'];

export const GROUPS: readonly Group[] = [
  { id: 'point-surface-space', name: 'Point, surface, space' },
  { id: 'higher-lower', name: 'Higher and lower' },
  { id: 'side-others', name: 'At the side, and with others' },
  { id: 'front-back', name: 'Front and back' },
  { id: 'start-goal', name: 'Start and goal' },
  { id: 'way-there', name: 'The way there' },
  { id: 'when', name: 'When' },
];

const P = (text: string): Example => ({ use: 'place', text });
const M = (text: string): Example => ({ use: 'movement', text });
const T = (text: string): Example => ({ use: 'time', text });

/* ---------- the forty ---------- */
export const PREPOSITIONS: readonly Preposition[] = [
/* ============ POINT, SURFACE, SPACE ============ */
{ id: 'at', word: 'at', group: 'point-surface-space', seenAs: 'a point',
  relation: `The thing is where the landmark is, and the landmark is taken as one point on the map: inside, outside or beside it is not said.`,
  scenes: ['at.p', 'at.m', 'at.t'], glance: 'at.p', caption: `The ball is at the edge.`,
  examples: [P(`She’s waiting <b>at</b> the bus stop.`), P(`I left my bag <b>at</b> the office.`),
    M(`The end of an arrival: We arrived <b>at</b> the station early.`), M(`Aimed that way, hit or not: The boy threw a stone <b>at</b> the window.`),
    T(`A clock time or a short point: The film starts <b>at</b> eight.`), T(`Also some stretches: It’s quiet here <b>at</b> night.`)],
  oftenWith: ['the door', 'the corner', 'the top', 'the end', 'home', 'work', 'school', 'six o’clock', 'noon', 'midnight', 'the moment'],
  traps: [`<s>We arrived to the station.</s> → We arrived <b>at</b> the station.`, `<s>She’s in home.</s> → She’s <b>at</b> home.`,
    `<s>at Monday</s> → <b>on</b> Monday`],
  also: [] },
{ id: 'on', word: 'on', group: 'point-surface-space', seenAs: 'a surface, or a line',
  relation: `The thing touches a surface and is held by it: the top, a side or the underside. Or it lies on a line or along its edge.`,
  scenes: ['on.p', 'on.p2', 'on.m', 'on.t'], glance: 'on.p', caption: `The ball is on the box.`,
  examples: [P(`Your keys are <b>on</b> the table.`), P(`There’s a spider <b>on</b> the ceiling.`), P(`On a line: They have a house <b>on</b> the coast.`),
    M(`The result of putting: Put the plates <b>on</b> the table.`),
    T(`A day or a date, or a part of a named day: I’m seeing her <b>on</b> Monday.`), T(`The course starts <b>on</b> 3 May.`)],
  oftenWith: ['the table', 'the wall', 'the floor', 'the shelf', 'the roof', 'the coast', 'the river', 'the border', 'the bus', 'the train',
    'Friday', '3 May', 'my birthday', 'Monday morning'],
  traps: [`<s>the picture in the wall</s> → the picture <b>on</b> the wall`, `<s>in Monday</s> → <b>on</b> Monday`,
    `<s>on the morning</s> (any morning) → <b>in</b> the morning`],
  also: [`<b>on top of</b>: on the upper surface.`] },
{ id: 'in', word: 'in', group: 'point-surface-space', seenAs: 'a space with an inside',
  relation: `The landmark encloses the thing, wholly or partly: a container, a room, an area with edges, a substance.`,
  scenes: ['in.p', 'in.m', 'in.t', 'in.t2'], glance: 'in.p', caption: `The ball is in the box.`,
  examples: [P(`There’s some milk <b>in</b> the fridge.`), P(`They live <b>in</b> Cairo.`), P(`Partly: She had a pencil <b>in</b> her hand.`),
    M(`The result of putting: He put the letter <b>in</b> his pocket.`),
    T(`Inside a longer period, or a part of a day: Her birthday is <b>in</b> May. I work best <b>in</b> the morning.`),
    T(`The time a task takes: I read it <b>in</b> two hours.`), T(`From now: The bus leaves <b>in</b> ten minutes.`),
    T(`After a negative, how long it has been: I haven’t seen him <b>in</b> years. (<b>For</b> years too.)`)],
  oftenWith: ['the box', 'the kitchen', 'the garden', 'the water', 'the sky', 'a town', 'a country', 'May', '2010', 'the summer', 'the morning', 'the 1990s'],
  traps: [`<s>in Friday</s> → <b>on</b> Friday`, `<s>in six o’clock</s> → <b>at</b> six o’clock`,
    `<s>I’ll be back after ten minutes.</s> (from now) → I’ll be back <b>in</b> ten minutes.`],
  also: [] },
{ id: 'inside', word: 'inside', group: 'point-surface-space', seenAs: 'a space with clear walls',
  relation: `The thing is within the walls of the landmark; the walls matter, and there is an outside to compare.`,
  scenes: ['inside.p', 'inside.m', 'inside.t'], glance: 'inside.p', caption: `The ball is inside the box.`,
  examples: [P(`It’s much warmer <b>inside</b> the tent.`), P(`Something was moving <b>inside</b> the bag.`),
    M(`Quick, get <b>inside</b> the car!`),
    T(`In less than: The doctor was there <b>inside</b> ten minutes. Much less common than <b>in</b> or <b>within</b>.`)],
  oftenWith: ['a building', 'a car', 'a box', 'a cave', 'an hour', 'a week'],
  traps: [`A difference, not an error: for plain place <b>in</b> is usual (They live <b>in</b> Cairo); <b>inside</b> says “and not outside”.`,
    `<s>I stayed inside bed.</s> → I stayed <b>in</b> bed.`],
  also: [`<b>inside of</b>: see <a href="#varieties">British and American English</a>.`] },
{ id: 'outside', word: 'outside', group: 'point-surface-space', seenAs: 'a space with clear walls',
  relation: `The thing is beyond the walls or the edge of the landmark, usually not far from it.`,
  scenes: ['outside.p', 'outside.m', 'outside.t'], glance: 'outside.p', caption: `The ball is outside the box.`,
  examples: [P(`There’s a taxi waiting <b>outside</b> the hotel.`), P(`They live just <b>outside</b> Oxford.`),
    M(`She stepped <b>outside</b> the tent for a moment.`), T(`Leave a message if you call <b>outside</b> office hours.`)],
  oftenWith: ['the door', 'the house', 'the school', 'the city', 'working hours', 'term time'],
  traps: [`<s>I waited out of the shop.</s> → I waited <b>outside</b> the shop. (<b>Out of</b> is for leaving, or for having left.)`],
  also: [`<b>outside of</b>: see <a href="#varieties">British and American English</a>.`] },

/* ============ HIGHER AND LOWER ============ */
{ id: 'over', word: 'over', group: 'higher-lower', seenAs: 'something lower, covered or crossed',
  relation: `The thing is higher than the landmark: straight above it, covering it, or crossing from one side to the other. It may touch.`,
  scenes: ['over.p', 'over.p2', 'over.m', 'over.t'], glance: 'over.m', caption: `The ball went over the box.`,
  examples: [P(`There’s a lamp <b>over</b> the table.`), P(`Covering, with contact: She put a blanket <b>over</b> the baby.`),
    P(`In every part, with <b>all</b>: There were toys all <b>over</b> the floor.`),
    M(`From one side to the other, across the top: The cat jumped <b>over</b> the wall.`), M(`We’re flying <b>over</b> the Alps.`),
    T(`During a period, spread through it: We painted the kitchen <b>over</b> the weekend.`)],
  oftenWith: ['the wall', 'the fence', 'the bridge', 'the river', 'his head', 'the weekend', 'the summer', 'the years'],
  traps: [`<s>900 metres over sea level</s> → 900 metres <b>above</b> sea level`, `<s>The horse jumped above the fence.</s> → The horse jumped <b>over</b> the fence.`],
  also: [] },
{ id: 'above', word: 'above', group: 'higher-lower', seenAs: 'a lower level',
  relation: `The thing is at a higher level than the landmark, not touching it, and not always straight over it.`,
  scenes: ['above.p', 'above.m'], glance: 'above.p', caption: `The ball is above the box.`,
  examples: [P(`The flat <b>above</b> the shop is empty.`), P(`The village is 900 metres <b>above</b> sea level.`),
    M(`To a higher level, not across: The kite rose <b>above</b> the trees.`)],
  oftenWith: ['sea level', 'zero', 'average', 'the door', 'the clouds', 'the trees', 'my head'],
  traps: [`<s>a blanket above the baby</s> (covering) → a blanket <b>over</b> the baby`],
  also: [] },
{ id: 'under', word: 'under', group: 'higher-lower', seenAs: 'something higher that covers',
  relation: `The thing is lower than the landmark, usually straight below and often covered by it. It may touch.`,
  scenes: ['under.p', 'under.m'], glance: 'under.p', caption: `The ball is under the box.`,
  examples: [P(`The dog is asleep <b>under</b> the table.`), P(`He had a T-shirt on <b>under</b> his jumper.`),
    M(`Passing beneath: The boat went <b>under</b> the bridge.`), M(`Or ending there: The coin rolled <b>under</b> the sofa.`),
    T(`An amount only: She did it in <b>under</b> an hour (in less than an hour).`)],
  oftenWith: ['the table', 'the bed', 'the bridge', 'a tree', 'an umbrella', 'the water', 'a coat'],
  traps: [`A difference of use, not an error: The cat is <b>under</b> the bed, hardly ever <b>below</b> the bed. For a level, <b>below</b>: <b>below</b> sea level.`],
  also: [`<b>underneath</b>: right under, often covered by it.`, `<b>beneath</b>: the same as <b>under</b>, but formal.`] },
{ id: 'below', word: 'below', group: 'higher-lower', seenAs: 'a higher level',
  relation: `The thing is at a lower level than the landmark, not touching it, and not always straight under it.`,
  scenes: ['below.p', 'below.m'], glance: 'below.p', caption: `The ball is below the shelf.`,
  examples: [P(`It’s five degrees <b>below</b> zero.`), P(`They live on the floor <b>below</b> ours.`), P(`We could see the lake far <b>below</b> us.`),
    M(`To a lower level: The sun dropped <b>below</b> the horizon.`)],
  oftenWith: ['zero', 'sea level', 'average', 'the surface', 'the horizon', 'the knee'],
  traps: [`A difference, not an error: <b>under</b> the bridge is beneath its arch; <b>below</b> the bridge is farther down the river, or at a lower level.`,
    `For a temperature, <b>below</b>: five degrees <b>below</b> zero. (<b>Under</b> zero occurs, much less.)`],
  also: [] },

/* ============ AT THE SIDE, AND WITH OTHERS ============ */
{ id: 'near', word: 'near', group: 'side-others', seenAs: 'a point',
  relation: `The thing is a short way from the landmark, in any direction. How short depends on what is spoken of: a mile is near for a town and far for a chair.`,
  scenes: ['near.p', 'near.m', 'near.t'], glance: 'near.p', caption: `The ball is near the box.`,
  examples: [P(`There’s a chemist <b>near</b> the station.`), P(`I’d love to live <b>near</b> the sea.`), M(`Don’t go too <b>near</b> the edge.`),
    T(`<b>Near</b> the end of the film, everyone was crying.`)],
  oftenWith: ['here', 'the station', 'the sea', 'the centre', 'the window', 'the end'],
  traps: [`<s>near of my house</s>, <s>near from my house</s> → <b>near</b> my house`, `<s>close the station</s> → <b>close to</b> the station`,
    `<b>Near to</b> is also used, much less, and mostly in British English.`],
  also: [`<b>close to</b>: the same, always with <b>to</b>.`] },
{ id: 'by', word: 'by', group: 'side-others', seenAs: 'a thing with a side; in time, a limit',
  relation: `The thing is at the side of the landmark, very close, touching it or not. In time, the landmark is the latest moment: then, or earlier.`,
  scenes: ['by.p', 'by.m', 'by.t'], glance: 'by.p', caption: `The ball is by the box.`,
  examples: [P(`She was sitting <b>by</b> the window.`), P(`They have a cottage <b>by</b> the lake.`),
    M(`Past it, close: He walked right <b>by</b> me without a word.`),
    T(`Not later than: I’ll be home <b>by</b> six.`), T(`Already so at that time: <b>By</b> midnight the streets were empty.`)],
  oftenWith: ['the door', 'the window', 'the sea', 'the river', 'the fire', 'Friday', 'noon', 'then', 'the end of the month'],
  traps: [`<s>I’ll finish it until Friday.</s> → I’ll finish it <b>by</b> Friday.`],
  also: [] },
{ id: 'beside', word: 'beside', group: 'side-others', seenAs: 'a thing with a side',
  relation: `The thing is at the side of the landmark, close to it, touching it or not.`,
  scenes: ['beside.p', 'beside.m'], glance: 'beside.p', caption: `The ball is beside the box.`,
  examples: [P(`Come and sit <b>beside</b> me.`), P(`He keeps a notebook <b>beside</b> his bed.`),
    M(`Two things moving side by side: Her dog ran <b>beside</b> the bike.`)],
  oftenWith: ['me', 'the bed', 'the road', 'the river', 'the fire'],
  traps: [`<s>Besides me sat an old man.</s> → <b>Beside</b> me sat an old man. <b>Besides</b> means “in addition to”.`],
  also: [`<b>next to</b>: nearly the same, and a little less formal.`] },
{ id: 'next-to', word: 'next to', group: 'side-others', seenAs: 'the nearest thing in a row',
  relation: `The thing is at the side of the landmark, with nothing else of the kind between them. They may touch.`,
  scenes: ['next-to.p', 'next-to.m'], glance: 'next-to.p', caption: `The ball is next to the first box.`,
  examples: [P(`The bank is <b>next to</b> the post office.`), P(`I sat <b>next to</b> my cousin at dinner.`), M(`Put the chair <b>next to</b> the desk.`)],
  oftenWith: ['me', 'each other', 'the door', 'the post office', 'the window'],
  traps: [`<s>next the bank</s>, <s>next of the bank</s> → <b>next to</b> the bank`],
  also: [] },
{ id: 'against', word: 'against', group: 'side-others', seenAs: 'an upright surface',
  relation: `The thing touches the side of the landmark, and often leans or presses on it.`,
  scenes: ['against.p', 'against.m'], glance: 'against.p', caption: `The ball is against the box.`,
  examples: [P(`His bike was leaning <b>against</b> the wall.`), P(`She had her ear <b>against</b> the door.`),
    M(`Up to contact: We pushed the sofa <b>against</b> the wall.`), M(`Contrary to a flow: It’s hard to row <b>against</b> the current.`),
    T(`In a set phrase: It was a race <b>against</b> time.`)],
  oftenWith: ['the wall', 'the door', 'the window', 'a tree', 'the wind', 'the current'],
  traps: [`A difference, not an error: The ladder is <b>against</b> the wall (it stands on the ground and leans); The clock is <b>on</b> the wall (the wall holds it).`],
  also: [] },
{ id: 'between', word: 'between', group: 'side-others', seenAs: 'two things, or several taken one by one',
  relation: `The thing is in the space that separates two landmarks, or several taken one by one.`,
  scenes: ['between.p', 'between.m', 'between.t'], glance: 'between.p', caption: `The ball is between the boxes.`,
  examples: [P(`The café is <b>between</b> the bank and the library.`), P(`My phone is stuck <b>between</b> the bed and the wall.`),
    M(`Back and forth, or through the gap: The ferry runs <b>between</b> the two islands.`), T(`Call me <b>between</b> two and four.`)],
  oftenWith: ['the two', 'X and Y', 'the lines', 'the trees', 'two and four', 'Monday and Friday'],
  traps: [`<s>between two to four</s> → <b>between</b> two <b>and</b> four, <b>from</b> two <b>to</b> four`, `<s>among the two houses</s> → <b>between</b> the two houses`],
  also: [] },
{ id: 'among', word: 'among', group: 'side-others', seenAs: 'a group taken as a whole',
  relation: `The thing is surrounded by a group, or belongs to one, and the group is seen as a whole.`,
  scenes: ['among.p', 'among.m'], glance: 'among.p', caption: `The ball is among the boxes.`,
  examples: [P(`I found your letter <b>among</b> some old bills.`), P(`There’s a little house <b>among</b> the trees.`),
    M(`She walked <b>among</b> the tables, talking to the guests.`)],
  oftenWith: ['the trees', 'the crowd', 'friends', 'the papers', 'them'],
  traps: [`<s>The house is among the bank and the school.</s> → The house is <b>between</b> the bank and the school.`],
  also: [`<b>amongst</b>: the same; less common, more formal, and more British than American.`] },

/* ============ FRONT AND BACK ============ */
{ id: 'in-front-of', word: 'in front of', group: 'front-back', seenAs: 'a thing with a front, or a thing and a viewer',
  relation: `The thing is on the front side of the landmark. If the landmark has no front of its own (a tree), the thing stands between it and the person looking.`,
  scenes: ['in-front-of.p', 'in-front-of.m'], glance: 'in-front-of.p', caption: `The ball is in front of the box.`,
  examples: [P(`She was standing <b>in front of</b> the mirror.`), P(`There’s a big tree <b>in front of</b> the house.`),
    M(`A boy ran out <b>in front of</b> the car.`), T(`Still to come: We’ve got a busy week <b>in front of</b> us.`)],
  oftenWith: ['the house', 'the mirror', 'the television', 'the class', 'me'],
  traps: [`<s>in front the house</s> → <b>in front of</b> the house`, `<b>In the front of</b> the car is inside the car.`,
    `What stands across the road is usually <b>opposite</b>.`],
  also: [] },
{ id: 'behind', word: 'behind', group: 'front-back', seenAs: 'a thing with a back, or a thing and a viewer',
  relation: `The thing is on the back side of the landmark. If the landmark has no back of its own, the thing is farther away than the landmark, and may be hidden by it.`,
  scenes: ['behind.p', 'behind.m'], glance: 'behind.p', caption: `The ball is behind the box.`,
  examples: [P(`The bins are <b>behind</b> the house.`), P(`Who’s that <b>behind</b> you?`), M(`The sun went <b>behind</b> a cloud.`),
    T(`Late, or over: We’re an hour <b>behind</b> schedule. The worst is <b>behind</b> us.`)],
  oftenWith: ['the door', 'the house', 'the counter', 'the curtain', 'me'],
  traps: [`<s>behind of the house</s> → <b>behind</b> the house`, `<b>At the back of</b> the room is inside the room; but a car park <b>at the back of</b> the hotel may be <b>behind</b> it.`],
  also: [`<b>in back of</b>: American, and uncommon in print.`] },
{ id: 'opposite', word: 'opposite', group: 'front-back', seenAs: 'a thing that faces this way, across a space',
  relation: `The thing and the landmark face each other across a space: a street, a table, a room.`,
  scenes: ['opposite.p'], glance: 'opposite.p', caption: `The two boxes are opposite each other.`,
  examples: [P(`The hotel is <b>opposite</b> the station.`), P(`She sat <b>opposite</b> me at dinner.`), P(`They’ve built a gym <b>opposite</b> the school.`)],
  oftenWith: ['the station', 'the church', 'me', 'each other'],
  traps: [`<s>opposite of the bank</s> → <b>opposite</b> the bank`, `<b>Opposite</b> is also a noun: Hot is <b>the opposite of</b> cold.`,
    `<b>Opposite to</b> the bank is also found, less often.`, `<b>In front of</b> the bank is on the bank’s own side of the road.`],
  also: [`<b>across from</b>: more American.`] },

/* ============ START AND GOAL ============ */
{ id: 'from', word: 'from', group: 'start-goal', seenAs: 'a point: the start',
  relation: `The landmark is where the movement, the distance or the period starts.`,
  scenes: ['from.p', 'from.m', 'from.t'], glance: 'from.m', caption: `The ball rolled from the box to the wall.`,
  examples: [P(`A distance: The house is two miles <b>from</b> the sea.`), P(`An origin: She’s <b>from</b> Sudan.`), M(`We walked home <b>from</b> the station.`),
    T(`The shop is open <b>from</b> nine to six.`), T(`<b>From</b> Monday the bus will stop here.`)],
  oftenWith: ['<b>to</b> or <b>until</b> later in the sentence', 'here', 'home', 'school', 'abroad', 'now on', 'nine'],
  traps: [`<s>I live here from 2019.</s> → I’ve lived here <b>since</b> 2019.`],
  also: [] },
{ id: 'to', word: 'to', group: 'start-goal', seenAs: 'a point: the goal',
  relation: `The landmark is the goal of the movement; once the movement is complete, it has been reached.`,
  scenes: ['to.p', 'to.m', 'to.t'], glance: 'to.m', caption: `The ball rolled to the wall.`,
  examples: [P(`On a side: There’s a door <b>to</b> the left of the stairs.`), M(`We walked <b>to</b> the station.`), M(`Is this the bus <b>to</b> Leeds?`),
    M(`In “I was walking <b>to</b> the station” the goal is not reached yet; the tense says so, not <b>to</b>.`),
    T(`The end of a period: from nine <b>to</b> six.`), T(`The clock, before the hour: It’s ten <b>to</b> six.`)],
  oftenWith: ['go', 'get', 'come', 'take', 'school', 'work', 'bed', 'the shops', '<b>from</b> before it'],
  traps: [`<s>I went to home.</s> → I went home.`, `<s>We arrived to Cairo.</s> → We arrived <b>in</b> Cairo.`,
    `For a visit that is over, <b>been</b> takes <b>to</b>: I’ve been <b>to</b> Paris twice.`],
  also: [] },
{ id: 'towards', word: 'towards', group: 'start-goal', seenAs: 'a point: the direction',
  relation: `The landmark gives the direction; whether it is reached is not said.`,
  scenes: ['towards.p', 'towards.m', 'towards.t'], glance: 'towards.m', caption: `The ball rolled towards the wall.`,
  examples: [P(`Facing: She was standing with her back <b>towards</b> me.`), M(`He was walking <b>towards</b> the door when the phone rang.`),
    T(`Shortly before: It gets cooler <b>towards</b> the end of September.`)],
  oftenWith: ['the door', 'the sea', 'the centre', 'me', 'the end', 'evening', 'midnight'],
  traps: [`A difference, not an error: We walked <b>to</b> the lake (we got there); We walked <b>towards</b> the lake (that way, perhaps not so far).`],
  also: [`<b>toward</b>: the same; the usual American form.`] },
{ id: 'into', word: 'into', group: 'start-goal', seenAs: 'a space, entered',
  relation: `The thing starts outside the landmark and ends inside it.`,
  scenes: ['into.m', 'into.t'], glance: 'into.m', caption: `The ball fell into the box.`,
  examples: [M(`She walked <b>into</b> the kitchen.`), M(`He poured the milk <b>into</b> a glass.`), M(`Up to a collision: The van ran <b>into</b> a wall.`),
    T(`Past the start of a period and on: They talked late <b>into</b> the night.`)],
  oftenWith: ['the room', 'the car', 'the water', 'the box', 'bed', 'the night', 'the 1990s'],
  traps: [`<s>She entered into the room.</s> → She entered the room.`, `Two words where <b>in</b> belongs to the verb: We went <b>in to</b> dinner.`],
  also: [] },
{ id: 'out-of', word: 'out of', group: 'start-goal', seenAs: 'a space, left',
  relation: `The thing starts inside the landmark and ends outside it.`,
  scenes: ['out-of.p', 'out-of.m'], glance: 'out-of.m', caption: `The ball fell out of the box.`,
  examples: [P(`No longer in it: He’s <b>out of</b> the office today.`), M(`She took a key <b>out of</b> her pocket.`), M(`Everyone ran <b>out of</b> the building.`),
    T(`In set phrases: Hotels are cheaper <b>out of</b> season.`)],
  oftenWith: ['the house', 'the car', 'bed', 'his pocket', 'the window', 'town', 'the office'],
  traps: [`<s>She went out the house.</s> → She went <b>out of</b> the house.`,
    `With a door or a window, <b>out the window</b> is usual in American English; in British it is informal, and some call it wrong: see <a href="#varieties">British and American English</a>.`],
  also: [] },
{ id: 'onto', word: 'onto', group: 'start-goal', seenAs: 'a surface, reached',
  relation: `The thing starts away from a surface and ends on it.`,
  scenes: ['onto.m'], glance: 'onto.m', caption: `The ball fell onto the box.`,
  examples: [M(`The cat jumped <b>onto</b> the table.`), M(`Water was dripping <b>onto</b> the floor.`), M(`We stepped <b>onto</b> the platform.`)],
  oftenWith: ['the floor', 'the table', 'the roof', 'the stage', 'the bus'],
  traps: [`<s>Your keys are onto the table.</s> → Your keys are <b>on</b> the table.`,
    `Two words where <b>on</b> belongs to the verb: We drove <b>on to</b> Leeds (we drove farther, as far as Leeds).`,
    `For the surface, <b>on to</b> is also written, more in British print.`],
  also: [] },
{ id: 'off', word: 'off', group: 'start-goal', seenAs: 'a surface or a line, left',
  relation: `The thing leaves the surface or line that held it, or lies a little away from it.`,
  scenes: ['off.p', 'off.m'], glance: 'off.m', caption: `The ball fell off the box.`,
  examples: [P(`Away from: There’s a small island <b>off</b> the coast.`), P(`Leading from: They live in a quiet street <b>off</b> the square.`),
    M(`The plate fell <b>off</b> the shelf.`), M(`He got <b>off</b> the bus at the wrong stop.`),
    T(`Short of a later point: He’s two years <b>off</b> retirement.`)],
  oftenWith: ['the table', 'the wall', 'the horse', 'the bus', 'the road', 'the coast'],
  traps: [`<s>I got off from the bus.</s> → I got <b>off</b> the bus. But <b>out of</b> the car, as it is <b>in</b> the car.`],
  also: [`<b>off of</b>: see <a href="#varieties">British and American English</a>.`] },

/* ============ THE WAY THERE ============ */
{ id: 'across', word: 'across', group: 'way-there', seenAs: 'a surface with two sides, or a line',
  relation: `The way goes from one side of a surface, an area or a line to the other. Or the thing is in every part of an area.`,
  scenes: ['across.p', 'across.m'], glance: 'across.m', caption: `The ball rolled across the road.`,
  examples: [P(`On the other side: There’s a bank <b>across</b> the street.`), P(`Lying from side to side: A fallen tree lay <b>across</b> the road.`), P(`In every part: There were power cuts <b>across</b> the city.`),
    M(`We walked <b>across</b> the bridge.`), M(`She pushed the letter <b>across</b> the table.`),
    T(`Through a long time: Fashion has changed a lot <b>across</b> the centuries. <b>Over</b> the centuries is much more common.`)],
  oftenWith: ['the road', 'the street', 'the river', 'the field', 'the room', 'the desert', 'the border'],
  traps: [`<s>We drove across the tunnel.</s> → We drove <b>through</b> the tunnel.`],
  also: [] },
{ id: 'through', word: 'through', group: 'way-there', seenAs: 'a space with two openings, or a mass',
  relation: `The way goes in at one side and out at another, with the landmark around it. Or it goes about inside an area.`,
  scenes: ['through.p', 'through.m', 'through.t'], glance: 'through.m', caption: `The ball went through the pipe.`,
  examples: [P(`At the end of such a way: The kitchen is <b>through</b> that door.`),
    M(`The train went <b>through</b> a long tunnel.`), M(`Light came in <b>through</b> the curtains.`),
    T(`From start to end: The baby slept right <b>through</b> the night.`), T(`American English also: Monday <b>through</b> Friday, Friday included.`)],
  oftenWith: ['the door', 'the window', 'the tunnel', 'the forest', 'the crowd', 'the park', 'the night', 'the winter'],
  traps: [`With trees or people all round, <b>through</b>, not <b>across</b>: <b>through</b> the forest, <b>through</b> the crowd.`],
  also: [`<b>throughout</b>: in every part of a place, or for the whole of a period.`] },
{ id: 'along', word: 'along', group: 'way-there', seenAs: 'a long line',
  relation: `The way, or a row of things, follows the length of a long landmark, on it or beside it.`,
  scenes: ['along.p', 'along.m'], glance: 'along.m', caption: `The ball rolled along the shelf.`,
  examples: [P(`There are trees all <b>along</b> the avenue.`), P(`At a point on it: There’s a café halfway <b>along</b> the beach.`), M(`They cycled <b>along</b> the canal.`), M(`She ran her finger <b>along</b> the shelf.`)],
  oftenWith: ['the road', 'the river', 'the beach', 'the coast', 'the wall', 'the corridor'],
  traps: [`<s>I was tired along the day.</s> → I was tired <b>all day</b>, <b>throughout</b> the day.`],
  also: [] },
{ id: 'around', word: 'around', group: 'way-there', seenAs: 'a centre',
  relation: `The thing or the way is on the sides of a centre, in a circle or a part of one. Or it goes here and there in an area.`,
  scenes: ['around.p', 'around.m', 'around.t'], glance: 'around.m', caption: `The ball rolled around the box.`,
  examples: [P(`We sat <b>around</b> the fire.`), P(`She had a scarf <b>around</b> her neck.`), M(`The moon moves <b>around</b> the earth.`),
    M(`A part of the circle: He ran <b>around</b> the corner.`), M(`Here and there: We spent the day walking <b>around</b> the old town.`),
    T(`Near a time, before or after: Dinner will be ready <b>around</b> six. (Also <b>about</b> six, in both varieties.)`)],
  oftenWith: ['the table', 'the corner', 'the world', 'the house', 'the town', 'noon', 'six', 'Easter'],
  traps: [`<s>around of the table</s> → <b>around</b> the table`, `<s>around at six</s> → <b>around</b> six, <b>at around</b> six`],
  also: [`<b>round</b>: the same; mostly British.`] },
{ id: 'past', word: 'past', group: 'way-there', seenAs: 'a point beside the route',
  relation: `The way comes up to the landmark, goes by its side and on beyond it.`,
  scenes: ['past.p', 'past.m', 'past.t'], glance: 'past.m', caption: `The ball rolled past the box.`,
  examples: [P(`Farther on: The garage is just <b>past</b> the traffic lights.`), M(`She walked straight <b>past</b> me.`), M(`We drove <b>past</b> your house last night.`),
    T(`Later than: It was <b>past</b> midnight when we got home.`), T(`The clock, after the hour: It’s ten <b>past</b> six.`)],
  oftenWith: ['the house', 'the school', 'the lights', 'me', 'midnight', 'six', 'bedtime'],
  traps: [`<s>I walked passed the school.</s> → I walked <b>past</b> the school.`],
  also: [`<b>beyond</b>: on the farther side of, or farther away than.`] },
{ id: 'up', word: 'up', group: 'way-there', seenAs: 'a slope, or a line',
  relation: `The way goes to a higher part of the landmark, which is itself the slope or the climb. On a level road it means along; on a river, towards its source.`,
  scenes: ['up.p', 'up.m', 'up.m2'], glance: 'up.m', caption: `The ball rolled up the slope.`,
  examples: [P(`Their house is just <b>up</b> the hill.`), M(`She climbed <b>up</b> the ladder.`), M(`He ran <b>up</b> the stairs.`),
    T(`Only in <b>up to</b> and <b>up until</b>: I was awake <b>up until</b> two.`)],
  oftenWith: ['the stairs', 'the hill', 'the ladder', 'the tree', 'the road', 'the river'],
  traps: [`A difference, not an error: She went <b>up</b> the stairs (to the top of them); She went <b>up to</b> the stairs (as far as the first one).`],
  also: [] },
{ id: 'down', word: 'down', group: 'way-there', seenAs: 'a slope, or a line',
  relation: `The way goes to a lower part of the landmark. On a level road it means along; on a river, with the current.`,
  scenes: ['down.p', 'down.m', 'down.m2'], glance: 'down.m', caption: `The ball rolled down the slope.`,
  examples: [P(`There’s a bakery just <b>down</b> the road.`), M(`Tears ran <b>down</b> his face.`), M(`The path goes <b>down</b> the hill.`),
    T(`Through a long time: She’s helped a lot of people <b>down</b> the years. <b>Over</b> the years is far more common.`)],
  oftenWith: ['the stairs', 'the hill', 'the wall', 'his face', 'the street', 'the road', 'the river'],
  traps: [`A difference, not an error: <b>down</b> the street does not say that the street slopes; it is the most usual of <b>down</b>, <b>along</b> and <b>up</b> the street.`,
    `<b>Down</b> the pub (at or to the pub) is British, spoken and informal; some call it non-standard.`],
  also: [] },

/* ============ WHEN ============ */
{ id: 'since', word: 'since', group: 'when', seenAs: 'a past point: the start',
  relation: `The situation starts at a past point and reaches the moment spoken of, usually now.`,
  scenes: ['since.t'], glance: 'since.t', caption: `She has been at work since six.`,
  examples: [T(`I’ve known her <b>since</b> 2015.`), T(`We haven’t eaten <b>since</b> breakfast.`), T(`Events inside that stretch: It has rained twice <b>since</b> Monday.`)],
  oftenWith: ['the present perfect', 'the past perfect', '2015', 'Monday', 'breakfast', 'then', 'last week', '<b>ever</b> before it'],
  traps: [`<s>since three years</s> → <b>for</b> three years`, `<s>I live here since May.</s> → I’ve lived here <b>since</b> May.`],
  also: [] },
{ id: 'for', word: 'for', group: 'when', seenAs: 'a length',
  relation: `The landmark is a length: how long the thing lasts, or how far it goes. After <b>leave</b> or <b>head</b>, it is the destination.`,
  scenes: ['for.m', 'for.t'], glance: 'for.t', caption: `She was at work for two hours.`,
  examples: [M(`A distance: We walked <b>for</b> five miles.`), M(`A destination after <b>leave</b>, <b>set off</b>, <b>head</b>: They left <b>for</b> Rome this morning.`),
    T(`We waited <b>for</b> an hour.`), T(`I’m only here <b>for</b> a week.`)],
  oftenWith: ['two hours', 'a week', 'ages', 'a while', 'the summer', 'a long time'],
  traps: [`<s>during three weeks</s> → <b>for</b> three weeks`, `<s>I’ve been here for Monday.</s> → I’ve been here <b>since</b> Monday.`,
    `<b>For</b> may be left out after some verbs: We waited an hour.`],
  also: [] },
{ id: 'during', word: 'during', group: 'when', seenAs: 'a named period or event',
  relation: `The thing happens inside a named period or event, at one moment of it or all through it. It answers <b>when</b>, not <b>how long</b>.`,
  scenes: ['during.t'], glance: 'during.t', caption: `She rang during lunch.`,
  examples: [T(`My phone rang <b>during</b> the film.`), T(`It must have snowed <b>during</b> the night.`), T(`All through: The hotel is closed <b>during</b> the winter.`)],
  oftenWith: ['the night', 'the day', 'the war', 'the meeting', 'the holidays', 'the 1990s'],
  traps: [`<s>during two hours</s> → <b>for</b> two hours`, `<s>during I was asleep</s> → <b>while</b> I was asleep`],
  also: [`<b>throughout</b>: in every part of a place, or for the whole of a period.`] },
{ id: 'until', word: 'until', group: 'when', seenAs: 'a point: the end',
  relation: `The situation goes on up to the landmark, and as a rule changes there.`,
  scenes: ['until.p', 'until.t'], glance: 'until.t', caption: `She was at work until six.`,
  examples: [P(`On a route, after <b>stay</b> or <b>keep going</b>: Stay on this road <b>until</b> the church.`), T(`The library is open <b>until</b> eight.`),
    T(`With a negative, the thing first happens then: I didn’t get up <b>until</b> ten.`)],
  oftenWith: ['six', 'Friday', 'now', 'then', 'the end', 'midnight', '<b>not</b> before it'],
  traps: [`<s>I’ll be there until six</s> (at six at the latest) → I’ll be there <b>by</b> six.`, `<s>from nine until to five</s> → from nine <b>until</b> five`,
    `<s>We walked until the church.</s> → We walked <b>as far as</b> the church.`],
  also: [`<b>till</b>: the same; less formal. It is the older word, not a short form.`, `<b>’til</b>: informal; some count it a spelling mistake.`] },
{ id: 'before', word: 'before', group: 'when', seenAs: 'a point not yet reached',
  relation: `The thing comes earlier than the landmark, by a little or a lot; on a route, it is reached first.`,
  scenes: ['before.p', 'before.t'], glance: 'before.t', caption: `She left before six.`,
  examples: [P(`On a route: Turn left just <b>before</b> the bridge.`), T(`Wash your hands <b>before</b> dinner.`), T(`I have to leave <b>before</b> six.`)],
  oftenWith: ['dinner', 'work', 'Christmas', 'the end', '-ing', 'the lights', 'the bridge'],
  traps: [`<s>I met him before two years.</s> → I met him two years <b>ago</b>. (<b>Ago</b> follows the length and counts back from now.)`],
  also: [] },
{ id: 'after', word: 'after', group: 'when', seenAs: 'a point already passed',
  relation: `The thing comes later than the landmark, by a little or a lot; on a route, it is reached next.`,
  scenes: ['after.p', 'after.m', 'after.t'], glance: 'after.t', caption: `She left after six.`,
  examples: [P(`On a route: It’s the first house <b>after</b> the church.`), M(`Following: The dog ran <b>after</b> the ball.`),
    T(`We went for a walk <b>after</b> lunch.`), T(`I’m free any time <b>after</b> four.`)],
  oftenWith: ['lunch', 'school', 'work', 'that', 'midnight', '-ing'],
  traps: [`<s>I’ll call you after ten minutes.</s> (from now) → I’ll call you <b>in</b> ten minutes. Counted from another moment it is right: <b>After</b> ten minutes she came back.`],
  also: [] },
{ id: 'within', word: 'within', group: 'when', seenAs: 'a limit',
  relation: `The thing does not go beyond a limit of time or distance.`,
  scenes: ['within.p', 'within.t'], glance: 'within.t', caption: `She was home within an hour.`,
  examples: [P(`There are three schools <b>within</b> a mile of here.`), P(`Inside a boundary, formal: <b>within</b> the city walls.`),
    T(`Please reply <b>within</b> three days.`), T(`The ambulance came <b>within</b> minutes.`)],
  oftenWith: ['an hour', 'minutes', 'a week', 'the next month', 'a mile', 'reach', 'sight'],
  traps: [`<s>within Friday</s> → <b>by</b> Friday. In time, the landmark is a length or a period (<b>within</b> the week), not a named day or a clock time.`],
  also: [] },
];

/** What a scene says: the caption of the word it shows at the glance; or its own sentence; or one made from its phrase. */
export function says(id: SceneId): string {
  const word = PREPOSITIONS.find(p => p.glance === id);
  if(word) return word.caption;
  const s = scene(id);
  if(s.says !== undefined) return s.says;
  const start = s.use !== 'time' ? WORDS.says[s.use] : s.marks.some(m => m.k === 'bar') ? WORDS.says.lasting : WORDS.says.event;
  return `${start} ${s.phrase}.`;
}

/* ---------- the first drawing ---------- */
export const FIRST: readonly { word: string; scene: SceneId }[] = [
  { word: 'on', scene: 'on.p' }, { word: 'in', scene: 'in.p' }, { word: 'under', scene: 'under.p' }, { word: 'over', scene: 'over.p' },
  { word: 'next to', scene: 'next-to.p' }, { word: 'behind', scene: 'behind.p' }, { word: 'in front of', scene: 'in-front-of.p' },
  { word: 'between', scene: 'between.p' }, { word: 'to', scene: 'to.m' }, { word: 'into', scene: 'into.m' }, { word: 'out of', scene: 'out-of.m' },
  { word: 'through', scene: 'through.m' },
];

/* ---------- the legend ---------- */
export type IconId = 'ball' | 'arrow' | 'ring' | 'bar' | 'span' | 'tick' | 'slab' | 'strip' | 'solid' | 'see-through' | 'door' | 'measure'
  | 'circle' | 'thin' | 'dashed-way' | 'dashed-circle' | 'now';
export interface Key { icon: IconId; name: string; means: string }
/** The marks of the first drawing, where a reader first meets the thing and the landmark. */
export const FIRST_KEYS: readonly Key[] = [
  { icon: 'ball', name: 'Ball', means: 'the thing: what is placed, moves or happens' },
  { icon: 'solid', name: 'Box, wall or pipe', means: 'the landmark: what it is placed by' },
  { icon: 'arrow', name: 'Arrow', means: 'it moves this way' },
  { icon: 'ring', name: 'Ring', means: 'it gets there' },
  { icon: 'bar', name: 'Bar', means: 'it lasts' },
];
export const LEGEND: readonly { name: string; keys: readonly Key[] }[] = [
  { name: 'The thing, in colour', keys: [
    { icon: 'ball', name: 'Ball', means: 'what is placed, moves or happens' },
    { icon: 'arrow', name: 'Arrow', means: 'it moves this way' },
    { icon: 'ring', name: 'Ring', means: 'it gets there' },
    { icon: 'bar', name: 'Bar', means: 'it lasts; an end that breaks up is not stated' }] },
  { name: 'The landmark, in the colour of the text', keys: [
    { icon: 'tick', name: 'Tick', means: 'a point, in place or in time' },
    { icon: 'slab', name: 'Thick line', means: 'a surface: a shelf, a wall; on a line of time, a day' },
    { icon: 'strip', name: 'Strip', means: 'a surface seen from above' },
    { icon: 'solid', name: 'Solid box', means: 'a landmark seen from outside' },
    { icon: 'see-through', name: 'See-through box', means: 'a space with an inside; on a line of time, a stretch with a name' },
    { icon: 'door', name: 'Door or step', means: 'its front' },
    { icon: 'measure', name: 'Measure', means: 'a length' },
    { icon: 'circle', name: 'Circle', means: 'a limit all round' }] },
  { name: 'Around them, in grey', keys: [
    { icon: 'thin', name: 'Thin line', means: 'the ground, or the landmark’s level' },
    { icon: 'span', name: 'Span', means: 'at some time in this stretch; the word does not say when' },
    { icon: 'dashed-way', name: 'Dashed arrow', means: 'the way there, or the way it came; nothing moves' },
    { icon: 'dashed-circle', name: 'Dashed circle', means: 'an area with no stated edge' },
    { icon: 'now', name: 'Dotted line', means: 'now' }] },
];

/* ---------- the map by meaning ---------- */
export interface MapWord { word: string; to: string; scene: SceneId }
export const MAP_COLUMNS: readonly { ask: string; part?: string }[] = [
  { ask: 'Where?' }, { ask: 'Where to?', part: 'goal' }, { ask: 'Where from?', part: 'start' }, { ask: 'Which way?', part: 'route' }, { ask: 'When?' }];
/** A row for each way of seeing a landmark, a cell for each question. */
export const MAP_ROWS: readonly { seenAs: string; cells: readonly (readonly MapWord[])[] }[] = [
  { seenAs: 'a point', cells: [
    [{ word: 'at', to: 'at', scene: 'at.p' }], [{ word: 'to', to: 'to', scene: 'to.m' }], [{ word: 'from', to: 'from', scene: 'x.from-open' }],
    [{ word: 'past', to: 'past', scene: 'past.m' }], [{ word: 'at six', to: 'at', scene: 'at.t' }]] },
  { seenAs: 'a surface or a line', cells: [
    [{ word: 'on', to: 'on', scene: 'on.p' }], [{ word: 'onto', to: 'onto', scene: 'onto.m' }], [{ word: 'off', to: 'off', scene: 'off.m' }],
    [{ word: 'across', to: 'across', scene: 'across.m' }, { word: 'along', to: 'along', scene: 'along.m' }], [{ word: 'on Monday', to: 'on', scene: 'on.t' }]] },
  { seenAs: 'a space with an inside', cells: [
    [{ word: 'in', to: 'in', scene: 'in.p' }, { word: 'inside', to: 'inside', scene: 'inside.p' }], [{ word: 'into', to: 'into', scene: 'into.m' }],
    [{ word: 'out of', to: 'out-of', scene: 'out-of.m' }], [{ word: 'through', to: 'through', scene: 'through.m' }], [{ word: 'in May', to: 'in', scene: 'in.t' }]] },
];

/* ---------- pairs that are confused ---------- */
export interface Figure { words: string; scene: SceneId; text: string }
export interface Pair {
  words: string;
  /** The difference; empty where the brief lets the examples say it. */
  difference: string;
  figures?: readonly Figure[];
  /** Examples with no drawing. */
  compare?: readonly string[];
  /** Where both are right. */
  both?: string;
  /** A line where the choice is not free. */
  note?: string;
}
export const PAIRS: readonly Pair[] = [
  { words: 'at, on, in: place', difference: `A point; a surface; a space with an inside.`,
    figures: [
      { words: 'at', scene: 'at.p', text: `There’s a bird <b>at</b> the window (the window says where it is).` },
      { words: 'on', scene: 'on.p', text: `There’s a sticker <b>on</b> the window (touching the glass).` },
      { words: 'in', scene: 'in.p', text: `There’s a dress <b>in</b> the window (in the space of the shop window).` }],
    both: `I’m <b>at</b> the station, <b>in</b> the station: the second says inside. <b>On</b> or <b>at</b> the corner of a street, but <b>in</b> the corner of a room.` },
  { words: 'at, on, in: time', difference: `A clock time or a point; a day; a longer period, or a part of a day.`,
    figures: [
      { words: 'at', scene: 'at.t', text: `<b>at</b> six` }, { words: 'on', scene: 'on.t', text: `<b>on</b> Monday` }, { words: 'in', scene: 'in.t', text: `<b>in</b> May` }],
    note: `The choice is not free. Night, the weekend and holidays go their own way: see <a href="#breaks">Where the picture breaks</a>.` },
  { words: 'in, into', difference: `<b>In</b>: already there. <b>Into</b>: from outside.`,
    figures: [
      { words: 'in', scene: 'in.p', text: `She was running <b>in</b> the garden.` }, { words: 'into', scene: 'into.m', text: `She ran <b>into</b> the garden.` }],
    both: `After <b>put</b>, <b>fall</b>, <b>jump</b>, <b>get</b>: He put it <b>in</b> his pocket, <b>into</b> his pocket.` },
  { words: 'on, onto', difference: `<b>On</b>: already there. <b>Onto</b>: starting away from it.`,
    figures: [
      { words: 'on', scene: 'on.p', text: `The cat is <b>on</b> the table.` }, { words: 'onto', scene: 'onto.m', text: `The cat jumped <b>onto</b> the table.` }],
    both: `After <b>put</b>, <b>fall</b>, <b>jump</b>, <b>climb</b>: It fell <b>on</b> the floor, <b>onto</b> the floor.` },
  { words: 'to, towards', difference: `<b>To</b> reaches the goal; <b>towards</b> gives the direction.`,
    figures: [
      { words: 'to', scene: 'to.m', text: `We walked <b>to</b> the lake.` }, { words: 'towards', scene: 'towards.m', text: `We walked <b>towards</b> the lake.` }] },
  { words: 'to, at, in after get and arrive', difference: `<b>Get</b> takes <b>to</b>; <b>arrive</b> takes <b>at</b> for a point, <b>in</b> for a town or a country.`,
    compare: [`We got <b>to</b> the station.`, `We arrived <b>at</b> the station.`, `We arrived <b>in</b> Cairo.`] },
  { words: 'over, above', difference: `<b>Over</b> covers or crosses; <b>above</b> is only a higher level.`,
    figures: [
      { words: 'over', scene: 'over.m', text: `We flew <b>over</b> the mountains (to the other side).` },
      { words: 'above', scene: 'above.p', text: `We flew <b>above</b> the mountains (higher than they are).` }],
    both: `Straight above, no contact: a lamp <b>over</b> the table, <b>above</b> the table.` },
  { words: 'under, below', difference: `<b>Under</b> is covered or beneath; <b>below</b> is only a lower level.`,
    figures: [
      { words: 'under', scene: 'under.p', text: `The boat is <b>under</b> the bridge.` },
      { words: 'below', scene: 'x.below-box', text: `The boat is <b>below</b> the bridge (farther down the river).` }],
    both: `The surface of water: <b>under</b> the surface, <b>below</b> the surface.` },
  { words: 'across, over', difference: `<b>Across</b> sees a flat surface; <b>over</b> sees a height or an obstacle.`,
    figures: [
      { words: 'across', scene: 'across.m', text: `We walked <b>across</b> the field.` }, { words: 'over', scene: 'over.m', text: `We climbed <b>over</b> the gate.` }],
    both: `A bridge, a road, a river: <b>across</b> the bridge, <b>over</b> the bridge.` },
  { words: 'across, through', difference: `<b>Across</b> is on top, from side to side; <b>through</b> is inside, with the landmark around.`,
    figures: [
      { words: 'across', scene: 'across.m', text: `They walked <b>across</b> the square.` }, { words: 'through', scene: 'through.m', text: `They walked <b>through</b> the crowd.` }],
    both: `A park, a field, a desert: <b>across</b> for the open ground, <b>through</b> for being in it.` },
  { words: 'across, along', difference: `<b>Across</b> goes from side to side; <b>along</b> follows the length.`,
    figures: [
      { words: 'across', scene: 'across.m', text: `We walked <b>across</b> the road.` }, { words: 'along', scene: 'x.along-road', text: `We walked <b>along</b> the road.` }] },
  { words: 'between, among', difference: `<b>Between</b> takes the things one by one; <b>among</b> takes them as one group.`,
    figures: [
      { words: 'between', scene: 'between.p', text: `The house is <b>between</b> the two trees.` }, { words: 'among', scene: 'among.p', text: `The house is <b>among</b> the trees.` }],
    note: `Three or more is no bar to <b>between</b>: a town <b>between</b> three rivers.` },
  { words: 'near, by, next to, beside',
    difference: `<b>Near</b>: a short way off. <b>By</b>: right at the side. <b>Next to</b>: with nothing else between. <b>Beside</b>: at the side.`,
    figures: [
      { words: 'near', scene: 'near.p', text: `They live <b>near</b> the sea (a mile or two).` },
      { words: 'by, beside', scene: 'by.p', text: `They live <b>by</b> the sea (right on the shore).` },
      { words: 'next to', scene: 'next-to.p', text: `They live <b>next to</b> the school (no house between).` }],
    both: `Sit <b>by</b> me, <b>next to</b> me, <b>beside</b> me: hardly any difference in meaning; <b>beside</b> is a little more formal.` },
  { words: 'in front of, opposite', difference: `<b>Opposite</b>: the two face each other across a space. <b>In front of</b>: on the landmark’s own side.`,
    figures: [
      { words: 'in front of', scene: 'x.front-own-side', text: `The bus stops <b>in front of</b> the school.` },
      { words: 'opposite', scene: 'opposite.p', text: `The bus stops <b>opposite</b> the school (on the other side of the road).` }] },
  { words: 'in front of, in the front of', difference: `<b>In the front of</b> is inside.`,
    figures: [
      { words: 'in front of', scene: 'x.out-front', text: `A dog was sitting <b>in front of</b> the car.` },
      { words: 'in the front of', scene: 'x.in-the-front', text: `A dog was sitting <b>in the front of</b> the car.` }] },
  { words: 'on, against', difference: `<b>On</b>: the surface holds it. <b>Against</b>: it stands on something else and touches the surface.`,
    figures: [
      { words: 'on', scene: 'x.on-wall', text: `The mirror is <b>on</b> the wall (hanging).` },
      { words: 'against', scene: 'x.against-wall', text: `The mirror is <b>against</b> the wall (standing on the floor).` }] },
  { words: 'from, out of, off', difference: `The opposites of <b>to</b>, <b>into</b>, <b>onto</b>: a start at a point, in a space, on a surface.`,
    figures: [
      { words: 'from', scene: 'x.from-open', text: `She ran <b>from</b> the house (away from it).` },
      { words: 'out of', scene: 'out-of.m', text: `She ran <b>out of</b> the house (she was in it).` }, { words: 'off', scene: 'off.m', text: `She fell <b>off</b> the roof.` }] },
  { words: 'by, until', difference: `<b>By</b>: once, then or earlier. <b>Until</b>: all the time up to then.`,
    figures: [
      { words: 'by', scene: 'by.t', text: `I’ll be at the office <b>by</b> six (I get there at six or earlier).` },
      { words: 'until', scene: 'until.t', text: `I’ll be at the office <b>until</b> six (then I leave).` }] },
  { words: 'not … by, not … until', difference: `With <b>by</b>, the thing comes later than the landmark; with <b>until</b>, it comes then and not before.`,
    compare: [`She won’t be back <b>by</b> six (later than six).`, `She won’t be back <b>until</b> six (at six, not before).`] },
  { words: 'by, before', difference: `<b>By</b> Friday: Friday is not too late. <b>Before</b> Friday: Thursday at the latest.`,
    figures: [
      { words: 'by', scene: 'x.by-friday', text: `Send it <b>by</b> Friday.` }, { words: 'before', scene: 'x.before-friday', text: `Send it <b>before</b> Friday.` }] },
  { words: 'for, since', difference: `<b>For</b> and a length; <b>since</b> and a starting point.`,
    figures: [
      { words: 'for', scene: 'for.t', text: `I’ve been here <b>for</b> two hours.` }, { words: 'since', scene: 'since.t', text: `I’ve been here <b>since</b> six.` }],
    note: `If it is eight now, the two say the same.` },
  { words: 'for, during', difference: `<b>For</b> says how long; <b>during</b> says when.`,
    figures: [
      { words: 'for', scene: 'for.t', text: `It rained <b>for</b> two hours.` }, { words: 'during', scene: 'during.t', text: `It rained <b>during</b> lunch.` }],
    both: `It rained <b>for</b> ten minutes <b>during</b> lunch.` },
  { words: 'in, within', difference: `<b>In</b>: at the end of that time; for time taken, in that time or less. <b>Within</b>: at any time up to it.`,
    figures: [
      { words: 'in', scene: 'in.t2', text: `I’ll be ready <b>in</b> ten minutes (ten minutes from now).` },
      { words: 'within', scene: 'x.within-ten', text: `I’ll be ready <b>within</b> ten minutes (ten minutes at most).` }],
    both: `For time taken, close in meaning: It sold out <b>in</b> an hour, <b>within</b> an hour.` },
  { words: 'in, after', difference: `From now: <b>in</b>. From a past or future moment named or understood: <b>after</b>.`,
    compare: [`I’ll ring <b>in</b> ten minutes.`, `<b>After</b> ten minutes, I rang again.`], both: `I rang again <b>after</b> ten minutes, ten minutes <b>later</b>.` },
  { words: 'from … to, between … and', difference: `<b>From … to</b>: all of it. <b>Between … and</b>: some time in it.`,
    figures: [
      { words: 'from … to', scene: 'to.t', text: `I’m out <b>from</b> two <b>to</b> four.` }, { words: 'between … and', scene: 'between.t', text: `She’ll call <b>between</b> two <b>and</b> four.` }] },
  { words: 'on time, in time', difference: `<b>On time</b>: at the time set. <b>In time</b>: early enough.`,
    compare: [`The train left <b>on time</b>.`, `We got there <b>in time</b> to see her.`] },
];

/* ---------- from place to time ---------- */
export interface Idea { name: string; place: { scene: SceneId; phrase: string }; time: { scene: SceneId; phrase: string }; /** A line under the two drawings. */ under?: string }
const idea = (name: string, place: SceneId, inPlace: string, time: SceneId, inTime: string): Idea =>
  ({ name, place: { scene: place, phrase: inPlace }, time: { scene: time, phrase: inTime } });
export const IDEAS: readonly Idea[] = [
  idea('A point', 'at.p', `<b>at</b> the door`, 'at.t', `<b>at</b> six`),
  idea('A day taken as a surface, something to put events on', 'on.p', `<b>on</b> the shelf`, 'on.t', `<b>on</b> Monday`),
  idea('A space, a stretch with room inside', 'in.p', `<b>in</b> the box`, 'in.t', `<b>in</b> May`),
  idea('A start and an end', 'from.m', `<b>from</b> the door <b>to</b> the window`, 'to.t', `<b>from</b> two <b>to</b> four`),
  idea('In the gap', 'between.p', `<b>between</b> the trees`, 'between.t', `<b>between</b> two and four`),
  idea('From end to end', 'through.m', `<b>through</b> the tunnel`, 'through.t', `<b>through</b> the night`),
  idea('Direction', 'towards.m', `<b>towards</b> the door`, 'towards.t', `<b>towards</b> the end`),
  idea('Beyond a point', 'past.m', `<b>past</b> the lights`, 'past.t', `<b>past</b> midnight`),
  { ...idea('First on a route', 'before.p', `<b>before</b> the bridge`, 'before.t', `<b>before</b> six`),
    under: `<b>After</b> is the other way round: <b>after</b> the bridge, <b>after</b> six.` },
  idea('Not beyond a limit', 'within.p', `<b>within</b> a mile`, 'within.t', `<b>within</b> an hour`),
  idea('Close to a point', 'near.p', `<b>near</b> the door`, 'near.t', `<b>near</b> the end`),
  idea('Spread over', 'over.p2', `a cloth <b>over</b> the table`, 'over.t', `<b>over</b> the weekend`),
];

/** Where the picture breaks: usage, with no reason given. */
export interface Point { name: string; text: string }
export const BREAKS: { time: readonly Point[]; place: readonly Point[] } = {
  time: [
    { name: 'Night', text: `<b>At night</b> is the usual phrase for any night: I can’t sleep <b>at night</b>. <b>In the night</b> is at some time during one night: I woke up <b>in the night</b>. With the day named, <b>on</b>: <b>on Friday night</b>.` },
    { name: 'Morning, afternoon, evening', text: `<b>In the morning</b>, but <b>on</b> as soon as the day is named or the morning is one in particular: <b>on</b> Monday morning, <b>on</b> the morning of 3 May, <b>on</b> a cold morning. <s>in Monday morning</s> → <b>on</b> Monday morning.` },
    { name: 'The weekend', text: `<b>At the weekend</b>, <b>at weekends</b> in British English; <b>on the weekend</b>, <b>on weekends</b> in American. <b>Over the weekend</b> in both.` },
    { name: 'Holidays', text: `<b>At Christmas</b>, <b>at Easter</b> for the season; <b>on Christmas Day</b>, <b>on Easter Sunday</b> for the day. American English also has <b>on Christmas</b> and <b>on Easter</b> for the day.` },
    { name: 'No at, on or in', text: `As a rule, none of the three before <b>this</b>, <b>last</b>, <b>next</b>, <b>every</b>, <b>each</b>, <b>all</b>, nor before <b>today</b>, <b>tomorrow</b>, <b>yesterday</b>: <s>on last Friday</s> → last Friday. <s>in this morning</s> → this morning. <s>at every night</s> → every night. Other prepositions stay: <b>since</b> last week, <b>until</b> tomorrow.` },
    { name: 'What time', text: `“<b>What time</b> does it start?” is usual; “<b>At what time</b> …?” is formal.` },
  ],
  place: [
    { name: 'Home', text: `<b>At home</b>, but <b>go home</b>, <b>come home</b>, with no <b>to</b>. With <b>stay</b>, both: <b>stay at home</b> is more British, <b>stay home</b> more American. <b>Here</b> and <b>there</b> take no <b>to</b> either: <s>Come to here.</s> → Come here.` },
    { name: 'Vehicles', text: `<b>On</b> a bus, a train, a plane, a ship, a bicycle, a horse; <b>in</b> a car, a taxi, a van. <b>In the plane</b> is used too, and stresses the inside. So get <b>on</b> and <b>off</b> the bus, get <b>into</b> and <b>out of</b> the car.` },
    { name: 'Towns', text: `<b>In</b> a town or a country: <b>in</b> Cairo. <b>At</b> for a stop on a journey: We change trains <b>at</b> Leeds.` },
    { name: 'Trees', text: `<b>In the tree</b>: a bird, a child, a kite. <b>On the tree</b>: its leaves and fruit.` },
    { name: 'Set phrases', text: `<b>In bed</b>, <b>in the rain</b>, <b>in the sun</b>, <b>on the phone</b>, <b>on the left</b>: said this way, whatever the picture would suggest.` },
  ],
};

/* ---------- British and American ---------- */
export const VARIETIES: readonly { name: string; british: string; american: string }[] = [
  { name: 'Weekend', british: `<b>at the weekend</b>, <b>at weekends</b>.`, american: `<b>on the weekend</b>, <b>on weekends</b>. <b>Over the weekend</b> in both.` },
  { name: 'A range of days', british: `<b>Monday to Friday</b>.`, american: `<b>Monday through Friday</b>, Friday included; <b>Monday to Friday</b> too.` },
  { name: 'Street', british: `with a street’s name usually <b>in</b>: They live <b>in</b> King Street; <b>on</b> is used too. <b>In the street</b> and <b>on the street</b> are both common.`,
    american: `<b>on</b> King Street, <b>on the street</b>; <b>in the street</b> for the roadway itself: Don’t play <b>in the street</b>.` },
  { name: 'around, round', british: `both. <b>Around</b> is now the more common in print.`, american: `<b>around</b>; <b>round</b> mostly in set phrases: <b>all year round</b>.` },
  { name: 'towards, toward', british: `<b>towards</b> is more common.`, american: `<b>toward</b> is more common.` },
  { name: 'out of, out', british: `<b>out of the window</b>; <b>out the window</b> is also printed, but is informal, and some count it a mistake.`,
    american: `<b>out the window</b>, <b>out the door</b> are much more common. With anything but an opening, <b>out of</b> in both.` },
  { name: 'off, off of', british: `<b>off</b>; <b>off of</b> is rare, and dictionaries mark it as informal or non-standard.`,
    american: `<b>off</b>; <b>off of</b> is more common than in British, and called informal by the American Heritage Dictionary.` },
  { name: 'outside, outside of', british: `<b>outside</b>; <b>outside of</b> is also printed.`, american: `<b>outside</b>; <b>outside of</b> is more common than in British, and so is <b>inside of</b>.` },
  { name: 'opposite, across from', british: `<b>opposite</b>; <b>across from</b> is used too, but less.`, american: `both.` },
  { name: 'Clock', british: `<b>ten past six</b>.`, american: `<b>ten past six</b> and <b>ten after six</b>. <b>Ten to six</b> in both; <b>ten of six</b> is American and rare in print.` },
  { name: 'After a negative', british: `I haven’t seen her <b>for years</b>, <b>in years</b>.`, american: `<b>in years</b> is more common; <b>for years</b> too.` },
  { name: 'Named days', british: `I’ll see you <b>on Monday</b>; in informal speech also I’ll see you <b>Monday</b>.`, american: `I’ll see you <b>on Monday</b> and I’ll see you <b>Monday</b>.` },
  { name: 'Teams and groups', british: `<b>in the team</b> and <b>on the team</b>.`, american: `<b>on the team</b>.` },
];
