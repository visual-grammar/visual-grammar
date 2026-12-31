/* English quantity: what the page says.

   Every string here is linguistic content, from the brief in
   .ai/languages/english/quantity.md, and a test compares it with the
   brief. It is authored, constant HTML: the <b> and <s> inside it are part
   of the content and are written into the page as they are. The scenes,
   with the few words they carry, are in scenes.ts; the page's prose is in
   quantity.html. */
import type { SceneId } from './scenes.ts';

export type GroupId = 'one-some-none' | 'large-small' | 'against-a-need' | 'against-another' | 'share-of-the-whole' | 'one-by-one';
export interface Group { id: GroupId; name: string; /** The question its words answer. */ asks: string }

/** A drawing on a card, with its sentence. alone: it is on the card and not at the glance. */
export interface Drawn { scene: SceneId; text: string; alone?: true }
/** A use of a word: a few words that say when, if it needs them, and its examples. */
export interface Use { lead?: string; examples: readonly string[] }
/** A form in the table: null, the word cannot stand there; see, the card of that word says more. */
export type Form = string | null | { see: string };

export interface Word {
  /** The word, or the first of two, with hyphens: the id of its card. */
  id: string;
  word: string;
  group: GroupId;
  /** What the amount is measured against. */
  against: string;
  meaning: string;
  drawn: readonly Drawn[];
  /** Its row of the form table, under FORM_COLUMNS. */
  form: readonly [Form, Form, Form, Form, Form];
  uses: readonly Use[];
  usage: readonly string[];
  signals: readonly string[];
  traps: readonly string[];
}

/** The page's fixed words. */
export const WORDS = {
  forms: 'Its forms', seeBelow: 'see below', see: 'see', none: '–',
  usage: 'Usage', signals: 'Signal words', also: 'Named beside it', watch: 'Watch out',
  bothRight: 'Both right:', british: 'British:', american: 'American:',
  amountIs: 'The amount is', numberIn: 'Is the number itself in?',
  some: 'some', bracket: 'some: an amount between none and all; the word does not say how much',
} as const;

export const GROUPS: readonly Group[] = [
  { id: 'one-some-none', name: 'One, some, none', asks: 'Is there any?' },
  { id: 'large-small', name: 'Large and small amounts', asks: 'Is that a lot?' },
  { id: 'against-a-need', name: 'Against a need', asks: 'Will it do?' },
  { id: 'against-another', name: 'Against another amount', asks: 'Which has more?' },
  { id: 'share-of-the-whole', name: 'A share of the whole', asks: 'How much of it?' },
  { id: 'one-by-one', name: 'One by one, and of two', asks: 'Which of them?' },
];
export const FORM_COLUMNS = ['egg', 'eggs', 'milk', 'Of a known group or amount', 'Alone'] as const;

/** Examples with no words before them, each a line of its own. */
const plain = (...examples: string[]): Use[] => examples.map(e => ({ examples: [e] }));
const when = (lead: string, ...examples: string[]): Use => ({ lead, examples });

/* ---------- the twenty-eight ---------- */
export const QUANTITY: readonly Word[] = [
/* ============ ONE, SOME, NONE ============ */
{ id: 'a', word: 'a, an', group: 'one-some-none', against: 'a plain amount',
  meaning: `One, and not a particular one.`,
  drawn: [{ scene: 'a.eggs', text: `There’s an egg in the box.` }],
  form: ['an egg', null, null, 'one of the eggs', 'one'],
  uses: [when('One:', `I’d like <b>a</b> boiled egg.`), when('One of a class, for a job too:', `She’s <b>a</b> doctor.`),
    when('One portion:', `Can I have <b>a</b> coffee?`), when('For each:', `They cost three pounds <b>a</b> kilo.`, `We meet twice <b>a</b> week.`)],
  usage: [], signals: [],
  traps: [`<s>She’s doctor.</s> → She’s <b>a</b> doctor.`,
    `The sound decides between <b>a</b> and <b>an</b>, not the letter: <s>a hour</s> → <b>an</b> hour; <s>an university</s> → <b>a</b> university.`,
    `<b>One</b> is for the number: I said <b>one</b> egg, not two.`] },
{ id: 'some', word: 'some', group: 'one-some-none', against: 'a plain amount',
  meaning: `An amount, more than none, without saying how much.`,
  drawn: [{ scene: 'some.eggs', text: `There are some eggs.` }, { scene: 'some.milk', text: `There’s some milk.` }],
  form: [{ see: 'some' }, 'some eggs', 'some milk', 'some of the eggs, of the milk', 'some'],
  uses: [...plain(`I bought <b>some</b> apples.`, `There’s <b>some</b> soup left.`),
    when('An offer or a request, where <b>yes</b> is expected:', `Would you like <b>some</b> tea?`, `Can I have <b>some</b> water?`),
    when('A part and not all, said with stress:', `<b>Some</b> people hate snow.`),
    when('With a singular noun, one that is not known:', `<b>Some</b> man rang while you were out.`),
    when('Before a number, “about”, formal:', `<b>Some</b> forty villages lost power.`)],
  usage: [], signals: [],
  traps: [`<s>I haven’t got some money.</s> → I haven’t got <b>any</b> money. But “I don’t like <b>some</b> of his songs” is right: there are some that I don’t like.`] },
{ id: 'any', word: 'any', group: 'one-some-none', against: 'a plain amount, or a free choice',
  meaning: `No amount is taken for granted: there may be none. In a positive sentence, whichever one you like.`,
  drawn: [{ scene: 'any.eggs', text: `Are there any eggs?` }, { scene: 'any.milk', text: `Is there any milk?` },
    { scene: 'any.which', text: `You can use any egg.`, alone: true }],
  form: ['any egg (whichever)', 'any eggs', 'any milk', 'any of the eggs, of the milk', 'any'],
  uses: [when('A question:', `Have you got <b>any</b> questions?`), when('A negative:', `I didn’t buy <b>any</b> bread.`),
    when('After <b>if</b>, <b>without</b>, <b>hardly</b>, <b>never</b>:', `We got home without <b>any</b> trouble.`),
    when('Whichever:', `<b>Any</b> bus will take you to the centre.`, `Come at <b>any</b> time.`),
    when('With a plural or with stuff it fixes no number:', `Take <b>any</b> eggs you like.`)],
  usage: [], signals: ['not', 'never', 'without', 'hardly', 'if', 'whether'],
  traps: [`<s>There are any eggs.</s> → There are <b>some</b> eggs.`,
    `With a singular countable noun a question takes <b>a</b>: <s>Do you have any pen?</s> → Do you have <b>a</b> pen?`,
    `<b>Any</b> cannot open a negative sentence: <s>Any shops weren’t open.</s> → <b>No</b> shops were open.`] },
{ id: 'several', word: 'several', group: 'one-some-none', against: 'a plain amount',
  meaning: `More than two or three, but not a great many.`,
  drawn: [{ scene: 'several.eggs', text: `There are several eggs.` }],
  form: [null, 'several eggs', null, 'several of the eggs', 'several'],
  uses: plain(`<b>Several</b> people asked me the same thing.`, `I’ve seen that film <b>several</b> times.`, `She speaks <b>several</b> languages.`),
  usage: [], signals: [],
  traps: [`<s>several furniture</s> → <b>several</b> pieces of furniture.`, `<s>several of friends</s> → <b>several</b> friends, <b>several of</b> my friends.`] },
{ id: 'no', word: 'no', group: 'one-some-none', against: 'a plain amount',
  meaning: `Not one, not any.`,
  drawn: [{ scene: 'no.eggs', text: `There are no eggs.` }, { scene: 'no.milk', text: `There’s no milk.` }],
  form: ['no egg', 'no eggs', 'no milk', 'none of', 'none'],
  uses: [...plain(`There are <b>no</b> taxis at this hour.`, `We’ve had <b>no</b> luck so far.`),
    when('Singular where one is the most you would expect:', `The flat has <b>no</b> balcony.`)],
  usage: [], signals: [],
  traps: [`One negative is enough in standard English: “I have <b>no</b> money” or “I don’t have <b>any</b> money”. “I don’t have <b>no</b> money” is common in many dialects and is not standard.`,
    `<s>There are not eggs.</s> → There are <b>no</b> eggs, There aren’t <b>any</b> eggs.`] },
{ id: 'none', word: 'none', group: 'one-some-none', against: 'the whole',
  meaning: `Not one of a group, or nothing of an amount, that has been named.`,
  drawn: [{ scene: 'none.eggs', text: `None of the eggs were used.` }, { scene: 'none.milk', text: `None of the milk was used.` }],
  form: [null, null, null, 'none of the eggs, of the milk', 'none'],
  uses: plain(`<b>None</b> of my friends live here now.`, `I wanted some soup, but there was <b>none</b> left.`, `“How many did you sell?” “<b>None</b>.”`),
  usage: [], signals: [],
  traps: [`<s>none eggs</s> → <b>no</b> eggs.`, `Of two, <b>neither</b>: <s>None of my parents drives.</s> → <b>Neither</b> of my parents drives.`,
    `For people in general, <b>no one</b>: <b>No one</b> came to the door.`] },

/* ============ LARGE AND SMALL AMOUNTS ============ */
{ id: 'many', word: 'many', group: 'large-small', against: 'what is usual',
  meaning: `A large number.`,
  drawn: [{ scene: 'many.eggs', text: `There are so many eggs.` }],
  form: [null, 'many eggs', null, 'many of the eggs', 'many'],
  uses: [when('Asking for a number:', `How <b>many</b> chairs do we need?`), when('With a negative:', `There aren’t <b>many</b> seats left.`),
    when('After <b>so</b>, <b>too</b>, <b>as</b>:', `I’ve got so <b>many</b> emails to answer.`),
    when('In a statement, usual in writing and rather formal in speech:', `<b>Many</b> people work from home now.`)],
  usage: [], signals: ['how', 'not', 'so', 'too', 'as', 'very'],
  traps: [`<s>How many money?</s> → How <b>much</b> money?`, `<s>many homework</s> → <b>a lot of</b> homework.`] },
{ id: 'much', word: 'much', group: 'large-small', against: 'what is usual',
  meaning: `A large amount of what is not counted.`,
  drawn: [{ scene: 'much.milk', text: `There’s so much milk.` }],
  form: [null, null, 'much milk', 'much of the milk', 'much'],
  uses: [...plain(`How <b>much</b> sugar do you take?`, `We don’t have <b>much</b> time.`, `There’s so <b>much</b> traffic today.`),
    when('With a price, the noun is left out:', `How <b>much</b> is this?`), when('Alone in a statement it is formal:', `<b>Much</b> remains to be done.`)],
  usage: [], signals: ['how', 'not', 'so', 'too', 'as'],
  traps: [`<s>We’ve got much milk.</s> → We’ve got <b>a lot of</b> milk.`, `<s>How much people?</s> → How <b>many</b> people?`] },
{ id: 'a-lot-of', word: 'a lot of', group: 'large-small', against: 'what is usual',
  meaning: `A large number or a large amount.`,
  drawn: [{ scene: 'a-lot-of.eggs', text: `There are a lot of eggs.` }, { scene: 'a-lot-of.milk', text: `There’s a lot of milk.` }],
  form: [null, 'a lot of eggs', 'a lot of milk', 'a lot of the eggs, of the milk', 'a lot'],
  uses: plain(`She knows <b>a lot of</b> people.`, `We had <b>a lot of</b> rain last night.`, `Do you drink <b>a lot of</b> coffee?`),
  usage: [], signals: [],
  traps: [`<s>a lot people</s>, <s>a lots of people</s> → <b>a lot of</b> people, <b>lots of</b> people.`, `<s>alot</s> → <b>a lot</b>.`] },
{ id: 'a-few', word: 'a few', group: 'large-small', against: 'none, counted up',
  meaning: `A small number, counted up from none: not many, but some.`,
  drawn: [{ scene: 'a-few.eggs', text: `There are a few eggs.` }],
  form: [null, 'a few eggs', null, 'a few of the eggs', 'a few'],
  uses: plain(`I’ve got <b>a few</b> eggs, so we can have an omelette.`, `She’ll be back in <b>a few</b> minutes.`, `<b>A few</b> of us went for a walk.`),
  usage: [], signals: [],
  traps: [`<b>Quite a few</b> is a fairly large number: <b>Quite a few</b> people were late.`, `<s>a few sugar</s> → <b>a little</b> sugar.`] },
{ id: 'few', word: 'few', group: 'large-small', against: 'what was expected',
  meaning: `A small number, short of what was expected or hoped for: not many.`,
  drawn: [{ scene: 'few.eggs', text: `There are very few eggs.` }],
  form: [null, 'few eggs', null, 'few of the eggs', 'few (formal)'],
  uses: plain(`<b>Few</b> people know this path.`, `Very <b>few</b> shops open on Sundays.`, `The village has <b>few</b> jobs, so young people leave.`),
  usage: [`Alone it is a little formal. In speech: <b>not many</b>, <b>very few</b>, <b>hardly any</b>, <b>only a few</b>.`,
    `After <b>the</b>, <b>his</b>, <b>last</b> it loses its regret: the last <b>few</b> days.`],
  signals: ['very', 'so', 'too', 'relatively'],
  traps: [`<s>I have few eggs, so I can make a cake.</s> → I have <b>a few</b> eggs, so I can make a cake.`] },
{ id: 'a-little', word: 'a little', group: 'large-small', against: 'none, measured up',
  meaning: `A small amount, measured up from nothing: not much, but some.`,
  drawn: [{ scene: 'a-little.milk', text: `There’s a little milk.` }],
  form: [null, null, 'a little milk', 'a little of the milk', 'a little'],
  uses: plain(`I speak <b>a little</b> Spanish.`, `Could I have <b>a little</b> more time?`, `Add <b>a little</b> salt.`),
  usage: [], signals: [],
  traps: [`<s>a little eggs</s> → <b>a few</b> eggs.`, `Before a countable noun <b>little</b> is about size: <b>a little egg</b> is a small egg.`] },
{ id: 'little', word: 'little', group: 'large-small', against: 'what was expected',
  meaning: `A small amount, short of what was expected or hoped for: not much.`,
  drawn: [{ scene: 'little.milk', text: `There’s very little milk.` }],
  form: [null, null, 'little milk', 'little of the milk', 'little (formal)'],
  uses: plain(`There’s <b>little</b> hope of rain.`, `We have very <b>little</b> money left.`, `He got <b>little</b> help from his boss.`),
  usage: [`As with <b>few</b>: <b>not much</b>, <b>very little</b>, <b>hardly any</b> in speech.`], signals: [],
  traps: [`<s>I have little time, so I can help you.</s> → I have <b>a little</b> time, so I can help you.`] },

/* ============ AGAINST A NEED ============ */
{ id: 'enough', word: 'enough', group: 'against-a-need', against: 'what is needed',
  meaning: `As much as is needed: the need exactly, or a little over.`,
  drawn: [{ scene: 'enough.eggs', text: `There are enough eggs for the cake.` }, { scene: 'enough.milk', text: `There’s enough milk for the cake.` }],
  form: [null, 'enough eggs', 'enough milk', 'enough of the eggs, of the milk', 'enough'],
  uses: plain(`Have we got <b>enough</b> chairs?`, `There isn’t <b>enough</b> room for the piano.`, `I’ve got <b>enough</b> money to get home.`),
  usage: [], signals: ['for somebody', 'to do something', 'not'],
  traps: [`Before a noun, but after an adjective: <s>enough big</s> → big <b>enough</b>.`, `<s>enough of chairs</s> → <b>enough</b> chairs.`] },
{ id: 'too-many', word: 'too many, too much', group: 'against-a-need', against: 'the most that is wanted',
  meaning: `More than is wanted, allowed or good. <b>Too many</b> things, <b>too much</b> stuff.`,
  drawn: [{ scene: 'too-many.eggs', text: `There are too many eggs for the box.` }, { scene: 'too-many.milk', text: `There’s too much milk for the jug.` }],
  form: [null, 'too many eggs', 'too much milk', 'too many of the eggs, too much of the milk', 'too many, too much'],
  uses: [...plain(`There are <b>too many</b> cars in this street.`, `I drank <b>too much</b> coffee.`, `You’ve put <b>too much</b> salt in the soup.`),
    when('Below the need:', `There are <b>too few</b> seats.`, `There’s <b>too little</b> light.`)],
  usage: [], signals: [],
  traps: [`<b>Too</b> is not <b>very</b>: <s>I’m lucky, I have too many friends.</s> → <b>so many</b> friends.`, `<s>too much people</s> → <b>too many</b> people.`] },
{ id: 'plenty-of', word: 'plenty of', group: 'against-a-need', against: 'what is needed',
  meaning: `More than is needed, and that is good.`,
  drawn: [{ scene: 'plenty-of.eggs', text: `There are plenty of eggs for the cake.` }, { scene: 'plenty-of.milk', text: `There’s plenty of milk for the cake.` }],
  form: [null, 'plenty of eggs', 'plenty of milk', 'plenty of the eggs, of the milk', 'plenty'],
  uses: plain(`Get in, there’s <b>plenty of</b> room.`, `We’ve got <b>plenty of</b> food for tonight.`, `<b>Plenty of</b> people would like that job.`),
  usage: [`Seldom after <b>not</b>: We don’t have <b>much</b> time, <b>enough</b> time.`], signals: [],
  traps: [`<s>plenty chairs</s> → <b>plenty of</b> chairs.`, `When it is a problem, <b>too much</b>: There’s <b>too much</b> noise in here.`] },

/* ============ AGAINST ANOTHER AMOUNT ============ */
{ id: 'more', word: 'more', group: 'against-another', against: 'another amount',
  meaning: `A larger number or amount than another, or than now.`,
  drawn: [{ scene: 'more.eggs', text: `This box has more eggs.` }, { scene: 'more.milk', text: `This jug has more milk.` }],
  form: [null, 'more eggs', 'more milk', 'more of the eggs, of the milk', 'more'],
  uses: [...plain(`There are <b>more</b> buses in the morning than in the evening.`, `You need <b>more</b> sleep.`),
    when('Added to what there is:', `Would you like some <b>more</b> soup?`, `We need two <b>more</b> chairs.`)],
  usage: [], signals: ['than', 'a lot, far, many, much, some, any, no before it'],
  traps: [`<s>much more people</s> → <b>many more</b> people; <b>much more</b> time; <b>far more</b> and <b>a lot more</b> with both.`,
    `<b>One more</b> and <b>another</b> add one: <b>another</b> chair, <b>another</b> two chairs.`] },
{ id: 'fewer', word: 'fewer', group: 'against-another', against: 'another amount',
  meaning: `A smaller number than another.`,
  drawn: [{ scene: 'fewer.eggs', text: `This box has fewer eggs.` }],
  form: [null, 'fewer eggs', null, 'fewer of the eggs', 'fewer'],
  uses: plain(`There are <b>fewer</b> cars on Sundays.`, `I made <b>fewer</b> mistakes this time.`, `<b>Fewer</b> people write letters now.`),
  usage: [], signals: [],
  traps: [`<s>fewer money</s> → <b>less</b> money.`, `To make it stronger, <b>far fewer</b> is the usual choice: <b>far fewer</b> cars.`] },
{ id: 'less', word: 'less', group: 'against-another', against: 'another amount',
  meaning: `A smaller amount than another.`,
  drawn: [{ scene: 'less.milk', text: `This jug has less milk.` }],
  form: [null, { see: 'less' }, 'less milk', 'less of the milk', 'less'],
  uses: [...plain(`We use <b>less</b> water now.`, `I had <b>less</b> time than you.`, `Could you make <b>less</b> noise?`),
    when('A time, a distance or a sum counts as one amount:', `in <b>less</b> than three days, <b>less</b> than five miles, <b>less</b> than ten pounds.`)],
  usage: [`<b>Less eggs</b>, <b>less people</b> is common in speech, and many call it a mistake. In careful writing: <b>fewer</b> eggs, <b>fewer</b> people.`],
  signals: [], traps: [] },

/* ============ A SHARE OF THE WHOLE ============ */
{ id: 'all', word: 'all', group: 'share-of-the-whole', against: 'the whole',
  meaning: `The whole number or amount, taken together.`,
  drawn: [{ scene: 'all.eggs', text: `I used all the eggs.` }, { scene: 'all.milk', text: `I used all the milk.` }],
  form: [null, 'all eggs (the kind)', 'all milk (the kind)', 'all the eggs, all of the eggs', { see: 'all' }],
  uses: [...plain(`I’ve finished <b>all</b> my work.`, `<b>All</b> the shops were closed.`), when('A whole kind, with no <b>the</b>:', `<b>All</b> birds have feathers.`),
    when('Beside the verb:', `We <b>all</b> laughed.`, `They’re <b>all</b> asleep.`), when('After a pronoun:', `I know them <b>all</b>.`)],
  usage: [`Alone, for people or things, <b>everyone</b> and <b>everything</b>: “<b>Everything</b> was wet.” (“<b>All</b> is well” is a set phrase.)`,
    `For people in general too: <b>Everyone</b> needs friends.`, `With <b>day</b>, <b>night</b>, <b>week</b>, no <b>the</b>: It rained <b>all day</b>.`],
  signals: [],
  traps: [`“<b>Not all</b> the shops were closed” says that some were open. “<b>All</b> the shops weren’t closed” can be read two ways, so avoid it.`] },
{ id: 'whole', word: 'whole', group: 'share-of-the-whole', against: 'the whole',
  meaning: `One thing, complete, with no part missing.`,
  drawn: [{ scene: 'whole.cake', text: `We ate the whole cake.` }],
  form: ['a whole egg', { see: 'whole' }, null, 'the whole cake, the whole of the cake', null],
  uses: plain(`He ate a <b>whole</b> pizza.`, `I read the <b>whole</b> book in a day.`, `The <b>whole</b> family came.`),
  usage: [], signals: [],
  traps: [`One thing, not many and not stuff: <s>the whole advice</s> → <b>all the</b> advice.`, `<s>whole the cake</s> → <b>the whole</b> cake, <b>all the</b> cake.`,
    `<b>Whole eggs</b> are eggs with nothing taken out. <b>Whole milk</b> is milk with its cream.`] },
{ id: 'most', word: 'most', group: 'share-of-the-whole', against: 'the whole',
  meaning: `More than half; nearly all, or only just over half.`,
  drawn: [{ scene: 'most.eggs', text: `I used most of the eggs.` }, { scene: 'most.milk', text: `I used most of the milk.` }],
  form: [null, 'most eggs', 'most milk', 'most of the eggs, of the milk', 'most'],
  uses: plain(`<b>Most</b> people here speak two languages.`, `I’ve read <b>most</b> of the book.`, `<b>Most</b> of the guests have gone home.`),
  usage: [], signals: [],
  traps: [`<s>The most people like music.</s> → <b>Most</b> people like music.`, `<s>almost people</s> → <b>most</b> people, <b>almost everyone</b>.`,
    `<b>The most</b> is the top amount: Who ate <b>the most</b> cake?`] },
{ id: 'half', word: 'half', group: 'share-of-the-whole', against: 'the whole',
  meaning: `One of two equal parts.`,
  drawn: [{ scene: 'half.eggs', text: `I used half the eggs.` }, { scene: 'half.milk', text: `I used half the milk.` },
    { scene: 'half.cake', text: `We ate half the cake.`, alone: true }],
  form: ['half an egg', null, null, 'half the eggs, half of the eggs', 'half'],
  uses: [...plain(`<b>Half</b> the shops were closed.`, `I’ll be there in <b>half an hour</b>.`, `She cut the cake and gave me <b>half</b>.`),
    when('Other shares:', `<b>a third of</b> the money, <b>two thirds of</b> the students.`)],
  usage: [], signals: [],
  traps: [`<s>the half of the cake</s> → <b>half</b> the cake, <b>half of</b> the cake.`, `<s>I waited half hour.</s> → I waited <b>half an hour</b>.`,
    `<s>one and half hours</s> → <b>one and a half</b> hours, an hour <b>and a half</b>.`] },

/* ============ ONE BY ONE, AND OF TWO ============ */
{ id: 'every', word: 'every', group: 'one-by-one', against: 'the whole, one by one',
  meaning: `All of a group, seen one by one, none left out. The group has three or more.`,
  drawn: [{ scene: 'every.eggs', text: `I used every egg.` }],
  form: ['every egg', null, null, 'every one of the eggs', 'every one'],
  uses: [...plain(`<b>Every</b> seat was taken.`, `She knows <b>every</b> street in the town.`),
    when('How often:', `I walk to work <b>every</b> day.`, `The bus comes <b>every</b> ten minutes.`)],
  usage: [], signals: ['almost', 'nearly', 'not', 'single (every single day)'],
  traps: [`<s>every children</s> → <b>every</b> child.`, `<b>Every day</b> is how often; <b>everyday</b> is an adjective: <b>everyday</b> clothes.`] },
{ id: 'each', word: 'each', group: 'one-by-one', against: 'the whole, one by one',
  meaning: `The members of a group taken one at a time. Two are enough.`,
  drawn: [{ scene: 'each.eggs', text: `Each egg has a date on it.` }],
  form: ['each egg', null, null, 'each of the eggs', 'each'],
  uses: [...plain(`<b>Each</b> guest got a small present.`, `There’s a lamp on <b>each</b> side of the bed.`),
    when('After an amount:', `The tickets are ten pounds <b>each</b>.`), when('Beside the verb:', `We <b>each</b> paid half.`)],
  usage: [], signals: [],
  traps: [`<s>each guests</s> → <b>each</b> guest.`, `<s>almost each day</s> → almost <b>every</b> day.`] },
{ id: 'both', word: 'both', group: 'one-by-one', against: 'a group of two',
  meaning: `The two together.`,
  drawn: [{ scene: 'both.eggs', text: `I used both eggs.` }],
  form: [null, 'both eggs', null, 'both the eggs, both of the eggs', 'both'],
  uses: [...plain(`<b>Both</b> my sisters live abroad.`, `Hold it with <b>both</b> hands.`), when('Beside the verb:', `They’re <b>both</b> asleep.`),
    when('After a pronoun:', `I like them <b>both</b>.`)],
  usage: [], signals: [],
  traps: [`<s>the both hands</s> → <b>both</b> hands, <b>both the</b> hands.`,
    `For “not one and not the other”, <b>neither</b>: “<b>Neither</b> shop is open.” “<b>Both</b> shops aren’t open” may mean that one is.`] },
{ id: 'either', word: 'either', group: 'one-by-one', against: 'a group of two',
  meaning: `One of two, no matter which.`,
  drawn: [{ scene: 'either.eggs', text: `You can use either egg.` }],
  form: ['either egg', null, null, 'either of the eggs', 'either'],
  uses: [...plain(`You can take <b>either</b> road.`, `Is <b>either</b> of you free tonight?`), when('With a negative, not one of the two:', `I didn’t like <b>either</b> film.`),
    when('With <b>side</b> or <b>end</b> it is the two of them:', `There are trees on <b>either</b> side of the road.`)],
  usage: [], signals: [],
  traps: [`<s>either roads</s> → <b>either</b> road.`, `For three or more, <b>any</b>: <b>any</b> of the three roads.`] },
{ id: 'neither', word: 'neither', group: 'one-by-one', against: 'a group of two',
  meaning: `Not the one and not the other of two.`,
  drawn: [{ scene: 'neither.eggs', text: `Neither egg was used.` }],
  form: ['neither egg', null, null, 'neither of the eggs', 'neither'],
  uses: plain(`<b>Neither</b> answer is right.`, `<b>Neither</b> of my brothers smokes.`, `“Tea or coffee?” “<b>Neither</b>, thanks.”`),
  usage: [], signals: [],
  traps: [`It is negative already: <s>Neither answer isn’t right.</s> → <b>Neither</b> answer is right.`, `For three or more, <b>none</b>.`] },
];

/** Words named beside another, not drawn apart: the cards they stand on, and what is said of them. */
export interface Beside { words: string; on: readonly string[]; text: string }
export const BESIDE: readonly Beside[] = [
  { words: 'one', on: ['a'], text: `when the number matters: <b>one egg, not two</b>.` },
  { words: 'a couple of', on: ['a-few'], text: `two, or loosely a few; informal in the second sense.` },
  { words: 'a number of', on: ['several'], text: `the same, more formal.` },
  { words: 'lots of, loads of', on: ['a-lot-of'], text: `the same, informal.` },
  { words: 'a large number of + plural, a great deal of + uncountable', on: ['a-lot-of'], text: `the same, formal.` },
  { words: 'not many, not much, hardly any', on: ['few', 'little'], text: `the usual way to say it in speech.` },
  { words: 'a bit of', on: ['a-little'], text: `the same, informal.` },
  { words: 'too few, too little, not enough', on: ['too-many'], text: `below the need.` },
  { words: 'another', on: ['more'], text: `one more: <b>another egg</b>.` },
  { words: 'as many as, as much as', on: ['more'], text: `the same amount as another: <b>as many eggs as</b>, <b>as much milk as</b>.` },
  { words: 'the most, the fewest, the least', on: ['more', 'fewer', 'less'], text: `the top or the bottom of three or more amounts.` },
  { words: 'entire', on: ['whole'], text: `the same, a little more formal.` },
  { words: 'a third of, two thirds of, ten per cent of', on: ['half'], text: `any other share.` },
  { words: 'hundreds of, dozens of', on: [], text: `a large number, not counted.` },
];

/* ---------- the first drawing ---------- */
/** From none to all, a tray over a jug, both filled to the same share. */
export const STEPS: readonly { eggs: SceneId; milk: SceneId; words: readonly string[] }[] = [
  { eggs: 'none.eggs', milk: 'none.milk', words: ['none'] },
  { eggs: 'x.few-of.eggs', milk: 'x.little-of.milk', words: ['a few', 'a little'] },
  { eggs: 'half.eggs', milk: 'half.milk', words: ['half'] },
  { eggs: 'most.eggs', milk: 'most.milk', words: ['most'] },
  { eggs: 'all.eggs', milk: 'all.milk', words: ['all'] },
];
/** The same three eggs, twice. */
export const SAME_EGGS: readonly { scene: SceneId; word: string }[] = [{ scene: 'a-few.eggs', word: 'a few' }, { scene: 'few.eggs', word: 'few' }];

/* ---------- the legend and the keys ---------- */
export type IconId = 'egg' | 'milk' | 'cake' | 'outline' | 'tray' | 'open' | 'closed' | 'zero' | 'broken' | 'firm' | 'rim'
  | 'round' | 'dot' | 'hops' | 'one' | 'bracket' | 'ball' | 'span' | 'closed-at' | 'gap' | 'broken-end';
export interface Key { icon: IconId; name: string; means: string }
export const LEGEND: readonly { name: string; keys: readonly Key[] }[] = [
  { name: 'The amount the word names, in colour', keys: [
    { icon: 'egg', name: 'Egg', means: 'one of the things the word names' },
    { icon: 'milk', name: 'Milk', means: 'the amount of the stuff the word names' },
    { icon: 'cake', name: 'Cake', means: 'one thing, with its parts' }] },
  { name: 'What the word does not pick out, in grey', keys: [
    { icon: 'outline', name: 'Outline', means: 'it is there, but the word does not pick it out' }] },
  { name: 'What holds it', keys: [
    { icon: 'tray', name: 'Tray', means: 'a whole group, here of twelve' },
    { icon: 'open', name: 'Open box, jug', means: 'a place for eggs or milk' },
    { icon: 'closed', name: 'Closed box, closed jug', means: 'is there anything in it?' }] },
  { name: 'What it is measured against', keys: [
    { icon: 'zero', name: 'Zero', means: 'none: measured up from here' },
    { icon: 'broken', name: 'Broken line', means: 'what is usual, expected or hoped for' },
    { icon: 'firm', name: 'Firm line', means: 'what is needed, here for the cake' },
    { icon: 'rim', name: 'Over the rim', means: 'more than it will hold: past a limit' }] },
  { name: 'How they are taken', keys: [
    { icon: 'round', name: 'Line round', means: 'taken together' },
    { icon: 'dot', name: 'Mark on each', means: 'one by one, none left out' },
    { icon: 'hops', name: 'Hops', means: 'one at a time' },
    { icon: 'one', name: '1 with arrows', means: 'one of them, whichever you like' }] },
];
export const FIRST_KEYS: readonly Key[] = [
  { icon: 'egg', name: 'Egg', means: 'one of the things the word names' },
  { icon: 'outline', name: 'Outline', means: 'it is there, but the word does not pick it out' },
  { icon: 'bracket', name: 'Bracket', means: 'an amount between none and all; the word does not say how much' },
  { icon: 'zero', name: 'Zero', means: 'none: measured up from here' },
  { icon: 'broken', name: 'Broken line', means: 'what is usual, expected or hoped for' },
];
export const NUMBER_KEYS: readonly Key[] = [
  { icon: 'ball', name: 'Ball', means: 'the amount, one example' },
  { icon: 'span', name: 'Line above', means: 'it is somewhere in this stretch' },
  { icon: 'closed-at', name: 'Closed at the number', means: 'the number is in' },
  { icon: 'gap', name: 'Gap', means: 'it is not' },
  { icon: 'broken-end', name: 'End that breaks up', means: 'where it stops is not said' },
];

/* ---------- the map by meaning ---------- */
/** A way to say it: where it leads, and the drawing that goes with it. */
export interface Way { text: string; to: string; scene?: SceneId }
const go = (text: string, to: string, scene?: SceneId): Way => ({ text, to, ...(scene === undefined ? {} : { scene }) });
export const MAP_COLUMNS = ['You want to say', 'Eggs', 'Milk'] as const;
export const MAP_ROWS: readonly { want: string; eggs: readonly Way[]; milk: readonly Way[] }[] = [
  { want: 'Which kind of thing, not how much', eggs: [go('eggs', 'countable')], milk: [go('milk', 'countable')] },
  { want: 'One, and not a particular one', eggs: [go('an egg', 'a', 'a.eggs')], milk: [go('a glass of milk', 'countable', 'x.glass')] },
  { want: 'An amount, without saying how much', eggs: [go('some eggs', 'some', 'some.eggs')], milk: [go('some milk', 'some', 'some.milk')] },
  { want: 'Is there an amount at all?', eggs: [go('any eggs?', 'any', 'any.eggs')], milk: [go('any milk?', 'any', 'any.milk')] },
  { want: 'It doesn’t matter which', eggs: [go('any egg', 'any', 'any.which')], milk: [go('any milk', 'any')] },
  { want: 'Not one, nothing', eggs: [go('no eggs', 'no', 'no.eggs'), go('not any eggs', 'any')], milk: [go('no milk', 'no', 'no.milk'), go('not any milk', 'any')] },
  { want: 'More than two or three, but not a great many', eggs: [go('several eggs', 'several', 'several.eggs')], milk: [] },
  { want: 'A large amount', eggs: [go('a lot of eggs', 'a-lot-of', 'a-lot-of.eggs'), go('many eggs', 'many')],
    milk: [go('a lot of milk', 'a-lot-of', 'a-lot-of.milk'), go('(not) much milk', 'much')] },
  { want: 'A small amount, and that is something', eggs: [go('a few eggs', 'a-few', 'a-few.eggs')], milk: [go('a little milk', 'a-little', 'a-little.milk')] },
  { want: 'A small amount, and I expected more', eggs: [go('few eggs', 'few', 'few.eggs'), go('not many eggs', 'few')],
    milk: [go('little milk', 'little', 'little.milk'), go('not much milk', 'little')] },
  { want: 'As much as is needed', eggs: [go('enough eggs', 'enough', 'enough.eggs')], milk: [go('enough milk', 'enough', 'enough.milk')] },
  { want: 'More than is needed, and that is good', eggs: [go('plenty of eggs', 'plenty-of', 'plenty-of.eggs')], milk: [go('plenty of milk', 'plenty-of', 'plenty-of.milk')] },
  { want: 'Above what is wanted, and that is a problem', eggs: [go('too many eggs', 'too-many', 'too-many.eggs')], milk: [go('too much milk', 'too-many', 'too-many.milk')] },
  { want: 'Below what is needed', eggs: [go('not enough eggs', 'too-many'), go('too few eggs', 'too-many')], milk: [go('not enough milk', 'too-many'), go('too little milk', 'too-many')] },
  { want: 'A larger amount than another', eggs: [go('more eggs', 'more', 'more.eggs')], milk: [go('more milk', 'more', 'more.milk')] },
  { want: 'A smaller amount than another', eggs: [go('fewer eggs', 'fewer', 'fewer.eggs')], milk: [go('less milk', 'less', 'less.milk')] },
  { want: 'The same amount as another', eggs: [go('as many eggs as', 'more')], milk: [go('as much milk as', 'more')] },
  { want: 'The whole', eggs: [go('all the eggs', 'all', 'all.eggs')], milk: [go('all the milk', 'all', 'all.milk')] },
  { want: 'One thing, with no part missing', eggs: [go('the whole cake', 'whole', 'whole.cake')], milk: [] },
  { want: 'More than half of it', eggs: [go('most of the eggs', 'most', 'most.eggs')], milk: [go('most of the milk', 'most', 'most.milk')] },
  { want: 'One of two equal parts', eggs: [go('half the eggs', 'half', 'half.eggs')], milk: [go('half the milk', 'half', 'half.milk')] },
  { want: 'The whole, one by one', eggs: [go('every egg', 'every', 'every.eggs'), go('each egg', 'each')], milk: [] },
  { want: 'Not one of the group', eggs: [go('none of the eggs', 'none', 'none.eggs')], milk: [go('none of the milk', 'none', 'none.milk')] },
  { want: 'The two together; one of the two; not one of the two',
    eggs: [go('both eggs', 'both', 'both.eggs'), go('either egg', 'either', 'either.eggs'), go('neither egg', 'neither', 'neither.eggs')], milk: [] },
];

/* ---------- countable or not ---------- */
/** Eggs and glasses take 1, 2, 3 at the same places; milk in a jug takes no number. */
export const COUNTED: readonly SceneId[] = ['x.counted.eggs', 'some.milk', 'x.glasses'];
/** A table of words: its heads, then its rows. The first cell of a row may be its head. */
export interface Table { heads: readonly string[]; rows: readonly (readonly string[])[]; /** Three columns, which stack on a phone. */ stacks?: true }
export const KINDS: Table = {
  stacks: true,
  heads: ['', 'Countable', 'Uncountable'],
  rows: [['One', 'an egg', '–'], ['More than one', 'two eggs, some eggs', '–'], ['An amount', '–', 'some milk'],
    ['The kind in general, or the kind alone', 'I love eggs.', 'I love milk.']],
};
export const SURPRISES: Table = {
  heads: ['Not', 'But'],
  rows: [['<s>an advice, advices</s>', 'some advice, a piece of advice'], ['<s>informations</s>', 'information, a piece of information'],
    ['<s>a good news</s>; <s>The news are bad.</s>', 'good news, a piece of good news; The news <b>is</b> bad.'], ['<s>furnitures</s>', 'furniture, a piece of furniture'],
    ['<s>two luggages</s>', 'two pieces of luggage, two bags'], ['<s>homeworks</s>', 'homework, a piece of homework'],
    ['<s>a bread</s>', 'some bread, a loaf of bread, a slice of bread'], ['<s>What a terrible weather!</s>', 'What terrible weather!'],
    ['<s>I’m looking for a work.</s>', 'I’m looking for work, for a job.'], ['<s>a travel</s>', 'a trip, a journey']],
};
export const MEANINGS: Table = {
  stacks: true,
  heads: ['Noun', 'Stuff, or the thing in general', 'Separate things'],
  rows: [['egg', 'There was <b>egg</b> all over the floor.', 'I boiled two <b>eggs</b>.'], ['cake', 'Would you like some <b>cake</b>?', 'She baked <b>a cake</b>.'],
    ['coffee', '<b>Coffee</b> keeps me awake.', 'We ordered two <b>coffees</b>. (cups)'], ['chicken', 'We had <b>chicken</b> for dinner.', 'They keep <b>chickens</b>. (the birds)'],
    ['glass', 'Careful, there’s <b>glass</b> on the floor.', 'The <b>glasses</b> are in the cupboard. (for drinks)'],
    ['paper', 'I need some <b>paper</b> to draw on.', 'I read it in <b>a paper</b>. (a newspaper)'], ['hair', 'She has long <b>hair</b>.', 'I found <b>a grey hair</b> this morning.'],
    ['time', 'We haven’t got much <b>time</b>.', 'I’ve been there three <b>times</b>.'], ['experience', 'You don’t need any <b>experience</b>.', 'It was <b>a strange experience</b>.'],
    ['room', 'There’s no <b>room</b> in the car.', 'The flat has three <b>rooms</b>.'], ['light', 'There isn’t much <b>light</b> in here.', 'Turn off the <b>lights</b>.'],
    ['noise', 'Don’t make so much <b>noise</b>.', 'I heard <b>a noise</b>.'], ['work', 'I’ve got a lot of <b>work</b>.', 'The museum has two <b>works</b> by Picasso.']],
};
export const UNITS: Table = {
  heads: ['The unit', 'Examples'],
  rows: [['One item of it', '<b>a piece of</b> advice, news, information, furniture, luggage, music; <b>an item of</b> news, clothing; <b>a bit of</b> news (informal)'],
    ['A part of it', '<b>a slice of</b> bread, cake, cheese; <b>a loaf of</b> bread; <b>a bar of</b> chocolate, soap; <b>a sheet of</b> paper'],
    ['What it is in', '<b>a glass of</b> water; <b>a cup of</b> tea; <b>a bottle, jug, carton of</b> milk; <b>a jar of</b> honey; <b>a tube of</b> toothpaste; <b>a bowl of</b> rice'],
    ['A measure', '<b>a litre of</b> milk; <b>a kilo of</b> rice; <b>a spoonful of</b> sugar'], ['The smallest bit', '<b>a drop of</b> water; <b>a grain of</b> rice, salt, sand']],
};

/* ---------- agreement ---------- */
export const AGREEMENT: Table = {
  heads: ['Subject', 'Verb'],
  rows: [['some, any, all, most, half, more, enough, a lot, plenty',
    'Follows the noun after it: A lot of eggs <b>are</b> broken. A lot of milk <b>is</b> wasted. Most of them <b>are</b> here.'],
  ['none of + plural', 'Both. The plural is more common, the singular more formal: “None of them <b>are</b> ready, <b>is</b> ready.” With an uncountable noun, singular: “None of the milk <b>is</b> fresh.”'],
  ['every, each, either, neither + noun', 'Singular: Every seat <b>is</b> taken.'],
  ['each of, every one of + plural', 'Singular: “Each of the rooms <b>has</b> a balcony.” A plural verb is heard in informal speech.'],
  ['neither of, either of + plural', 'Singular in careful writing; the plural is common in speech: Neither of them <b>is</b> ready, <b>are</b> ready.'],
  ['each after its noun', 'Follows the noun: They each <b>have</b> a key.'],
  ['a number of; the number of', 'Plural; singular: A number of people <b>have</b> called. The number of visitors <b>is</b> falling.'],
  ['A sum of money, a time, a distance', 'Singular, as one amount: Ten pounds <b>is</b> enough. Two weeks <b>isn’t</b> long.'],
  ['more than one + noun', 'Singular: More than one person <b>has</b> asked.'],
  ['everyone, no one, someone', 'Singular verb, then <b>they</b>: Everyone <b>has</b> <b>their</b> own key.'],
  ['there’s + plural', 'Common in speech: “<b>There’s</b> some eggs in the fridge.” In careful writing, “<b>There are</b> some eggs.”']],
};

/* ---------- the pairs ---------- */
export interface Figure { scene: SceneId; /** Where the drawing stands for more than its own phrase. */ words?: string }
export interface Pair {
  words: string;
  difference: string;
  figures: readonly Figure[];
  compare: readonly string[];
  both?: string;
  /** A line that is not about both being right. */
  note?: string;
}
const fig = (...scenes: SceneId[]): Figure[] => scenes.map(scene => ({ scene }));
export const PAIRS: readonly Pair[] = [
  { words: 'a few, few', difference: `The number may be the same. <b>A few</b> counts up from none; <b>few</b> falls short of what was hoped for.`, figures: fig('a-few.eggs', 'few.eggs'),
    compare: [`I’ve got <b>a few</b> friends here (I’m not alone).`, `I’ve got <b>few</b> friends here (I’m lonely).`] },
  { words: 'a little, little', difference: `The same, for stuff.`, figures: fig('a-little.milk', 'little.milk'),
    compare: [`There’s <b>a little</b> time left (we can go on).`, `There’s <b>little</b> time left (we must hurry).`] },
  { words: 'some, any', difference: `<b>Some</b>: there is an amount. <b>Any</b>: that is left open.`, figures: fig('some.eggs', 'any.eggs'),
    compare: [`I’ve got <b>some</b> questions.`, `Have you got <b>any</b> questions?`],
    both: `In questions: “Is there <b>any</b> milk?” (I don’t know). “Is there <b>some</b> milk?” (I think there is). After <b>if</b>: “if you need <b>some</b> help, <b>any</b> help”.` },
  { words: 'some, any (which)', difference: `<b>Some</b>: a part, not all. <b>Any</b>: no matter which.`, figures: fig('x.some-of.eggs', 'any.which'),
    compare: [`<b>Some</b> of these keys fit.`, `<b>Any</b> of these keys will fit.`] },
  { words: 'much, many, a lot of', difference: `<b>Many</b> things, <b>much</b> stuff; <b>a lot of</b> for both, and the everyday word in statements.`,
    figures: [{ scene: 'many.eggs', words: 'many eggs, a lot of eggs' }, { scene: 'much.milk', words: 'much milk, a lot of milk' }],
    compare: [`How <b>many</b> eggs? How <b>much</b> milk?`, `We’ve got <b>a lot of</b> eggs, <b>a lot of</b> milk.`],
    both: `“I don’t have <b>much</b> time, <b>a lot of</b> time.” In writing, “<b>many</b> people, <b>a lot of</b> people”.` },
  { words: 'all, every', difference: `<b>All</b> takes them together, with a plural; <b>every</b> one by one, with a singular.`, figures: fig('all.eggs', 'every.eggs'),
    compare: [`He gave <b>all</b> the children a cake (perhaps one to share).`, `He gave <b>every</b> child a cake (one for each).`],
    both: `<b>All</b> the seats are taken. <b>Every</b> seat is taken.` },
  { words: 'each, every', difference: `<b>Every</b> sees the full set, of three or more. <b>Each</b> looks at one after another, of two or more.`, figures: fig('every.eggs', 'each.eggs'),
    compare: [`<b>Every</b> seat is taken (the hall is full).`, `<b>Each</b> seat has a number (its own).`], both: `<b>every</b> morning, <b>each</b> morning.` },
  { words: 'all, whole', difference: `<b>All</b> for many things or for stuff; <b>the whole</b> for one thing.`, figures: fig('all.eggs', 'whole.cake'),
    compare: [`He ate <b>all</b> the eggs (none was left).`, `He ate <b>the whole</b> egg (one, to the end).`], both: `<b>all</b> the cake, <b>the whole</b> cake; <b>all</b> day, <b>the whole</b> day.` },
  { words: 'no, none, not any', difference: `<b>No</b> has a noun after it; <b>none</b> stands alone or with <b>of</b>; <b>not … any</b> is the everyday way.`,
    figures: [{ scene: 'no.eggs', words: 'no eggs, not any eggs' }, { scene: 'none.eggs' }],
    compare: [`There are <b>no</b> eggs.`, `There are <b>none</b>.`, `There <b>aren’t any</b>.`], both: `There’s <b>no</b> milk. There <b>isn’t any</b> milk.` },
  { words: 'fewer, less', difference: `<b>Fewer</b> things, <b>less</b> stuff.`, figures: fig('fewer.eggs', 'less.milk'), compare: [`<b>fewer</b> eggs, <b>less</b> milk.`],
    both: `Before a number both are used: “<b>fewer than ten</b> people”, the careful choice, and “<b>less than ten</b> people”.` },
  { words: 'both, either, neither', difference: `The two; one of the two; not one of the two.`, figures: fig('both.eggs', 'either.eggs', 'neither.eggs'),
    compare: [`<b>Both</b> buses go to the centre.`, `<b>Either</b> bus will get you there.`, `<b>Neither</b> bus stops here.`] },
  { words: 'Two, or three and more', difference: `<b>Both</b>, <b>either</b>, <b>neither</b> are for two; <b>all</b>, <b>any</b>, <b>none</b> for three or more.`, figures: [],
    compare: [`<b>Both</b> keys fit (there are two).`, `<b>All</b> the keys fit (there are more).`, `<b>Neither</b> key fits.`, `<b>None</b> of the keys fit.`] },
  { words: 'most, most of, the most', difference: `In general; of a known group; the top amount.`, figures: [],
    compare: [`<b>Most</b> people like music.`, `<b>Most of</b> the people in the room were asleep.`, `Which room has <b>the most</b> people?`] },
  { words: 'enough, plenty of, too many', difference: `Reaches the need; passes it, and good; passes the limit, and bad.`, figures: fig('enough.eggs', 'plenty-of.eggs', 'too-many.eggs'),
    compare: [`We’ve got <b>enough</b> chairs (one each).`, `We’ve got <b>plenty of</b> chairs (some to spare).`, `We’ve got <b>too many</b> chairs (there’s no room to move).`] },
  { words: 'an egg, one egg', difference: `<b>One</b> insists on the number.`, figures: [], compare: [`Have <b>an</b> egg.`, `You can have <b>one</b> egg (not two).`] },
  { words: 'eggs, some eggs', difference: `The kind; an amount of it.`, figures: [], compare: [`I don’t eat eggs.`, `I bought <b>some</b> eggs.`], both: `On a list: We need eggs, <b>some</b> eggs.` },
  { words: 'a couple of, a few, several', difference: `Two or so; a small number; more than a few.`, figures: [],
    compare: [`Give me <b>a couple of</b> minutes, <b>a few</b> minutes.`, `It took <b>several</b> hours.`], note: `The edges are loose.` },
];

/* ---------- beside a number ---------- */
export interface NumberLine { words: string; scene: SceneId; amount: string; itself: string; example: string }
export const NUMBERS: readonly NumberLine[] = [
  { words: 'over, more than', scene: 'x.number.over', amount: 'above it', itself: 'No', example: `<b>Over</b> fifty people came.` },
  { words: 'under, less than, fewer than', scene: 'x.number.under', amount: 'below it', itself: 'No', example: `There are <b>under</b> ten seats left.` },
  { words: 'at least', scene: 'x.number.at-least', amount: 'it, or above', itself: 'Yes', example: `You need <b>at least</b> four eggs.` },
  { words: 'up to, at most, no more than', scene: 'x.number.up-to', amount: 'it, or below', itself: 'Yes', example: `The lift holds <b>up to</b> eight people.` },
  { words: 'about, around', scene: 'x.number.about', amount: 'near it, on either side', itself: 'Yes', example: `<b>About</b> thirty people came.` },
  { words: 'nearly, almost', scene: 'x.number.nearly', amount: 'a little below', itself: 'No', example: `<b>Nearly</b> a hundred people came.` },
  { words: 'between … and', scene: 'x.number.between', amount: 'from one to the other', itself: 'Yes, as a rule', example: `<b>Between</b> ten <b>and</b> fifteen people came.` },
];

/* ---------- British and American ---------- */
export const VARIETIES: readonly { name: string; british: string; american: string }[] = [
  { name: 'A place to stay', british: `<b>accommodation</b>, uncountable.`, american: `<b>accommodations</b>, plural.` },
  { name: 'Games in general', british: `<b>sport</b>, uncountable: Do you like <b>sport</b>?`, american: `<b>sports</b>, plural: Do you like <b>sports</b>?` },
  { name: 'The school subject', british: `<b>maths</b>.`, american: `<b>math</b>. <b>Is</b>, not <b>are</b>, in both.` },
  { name: 'A metal container of food', british: `<b>a tin of</b> tomatoes; <b>a can of</b> drink, and of food too.`, american: `<b>a can of</b> tomatoes.` },
  { name: 'Thirty minutes', british: `<b>half an hour</b>.`, american: `<b>half an hour</b>, and <b>a half hour</b> more than in British.` },
  { name: 'Six', british: `<b>half a dozen</b> eggs.`, american: `<b>half a dozen</b> eggs, <b>a half dozen</b> eggs.` },
  { name: 'a couple', british: `<b>a couple of</b> weeks.`, american: `<b>a couple of</b> weeks; informally <b>a couple</b> weeks.` },
  { name: 'A fairly large number', british: `<b>quite a few</b>; <b>a good few</b>, <b>a fair few</b>, informal.`, american: `<b>quite a few</b>.` },
  { name: '“No longer”', british: `<b>any more</b> or <b>anymore</b>.`, american: `<b>anymore</b>. For an amount, two words in both: Is there <b>any more</b> milk?` },
];
