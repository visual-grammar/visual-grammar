/* English conjunctions: what the page says.

   Every string here is linguistic content, from the brief in
   .ai/languages/english/conjunctions.md. It is authored, constant HTML:
   the <b> and <s> inside it are part of the content and are written into
   the page as they are. The scenes, with the few words they carry, are in
   scenes.ts; the page's prose is in conjunctions.html. Nothing here is
   computed but what a scene and a card say of their parts. */
import { scene } from './scenes.ts';
import type { Link, LinkMarks, Part, SceneId, State } from './scenes.ts';

export type GroupId = 'adding-choosing' | 'against' | 'reason-result-aim' | 'condition' | 'time';
export interface Group { id: GroupId; name: string }
/** The way a conjunction joins (the brief, § How the sentence is built); "so … that" has its own. */
export type Way = 'between' | 'either-order' | 'double' | 'own';

/** What a word is used for, where the brief names it, and its examples. */
export interface Use { name?: string; examples: readonly string[] }

export interface Conjunction {
  /** The id of its card, and of its scene at the glance. */
  id: SceneId;
  word: string;
  group: GroupId;
  way: Way;
  /** What is special in its way of joining; empty where nothing is. */
  form: string;
  says: string;
  /** The card's drawings, the one at the glance first. */
  scenes: readonly SceneId[];
  /** A line under them, where one drawing serves two links. */
  drawn?: string;
  uses: readonly Use[];
  register?: string;
  oftenWith?: string;
  tense?: string;
  traps: readonly string[];
  /** Words named beside this one, not drawn apart. */
  beside: readonly string[];
}

/** The page's fixed words. */
export const WORDS = {
  way: { between: 'Between', 'either-order': 'Either order', double: 'Double', own: 'Its own pattern' },
  /* by the states of the part the word stands with, then of the other, over all the card's drawings */
  states: {
    'stated, stated': 'Both parts are true.',
    'denied, denied': 'Neither part is true.',
    'open, open': 'Both parts are open: the word does not say whether they are true.',
    'open, stated': 'The part it stands with is open; the other is true.',
    'stated or open, stated': 'Both parts are true, or the part it stands with is open.',
  },
  register: 'Register',
  oftenWith: 'Often with',
  tense: 'Tense',
  beside: 'Close in meaning',
  watch: 'Watch out',
  oneLink: 'One link, two ends.',
  youWantToSay: 'You want to say',
  theWord: 'The word',
  also: 'Also',
  british: 'British:',
  american: 'American:',
} as const;

export const GROUPS: readonly Group[] = [
  { id: 'adding-choosing', name: 'Adding and choosing' },
  { id: 'against', name: 'Against' },
  { id: 'reason-result-aim', name: 'Reason, result, aim' },
  { id: 'condition', name: 'Condition' },
  { id: 'time', name: 'Time' },
];

/** An example, or two of one use, under the name of the use; or examples alone. */
const U = (name: string, ...examples: string[]): Use => ({ name, examples });
const E = (example: string): Use => ({ examples: [example] });
const BREAKS_LINK = `<a href="#breaks">Where the pattern breaks</a>`;

/* ---------- the thirty ---------- */
export const CONJUNCTIONS: readonly Conjunction[] = [
/* ============ ADDING AND CHOOSING ============ */
{ id: 'and', word: 'and', group: 'adding-choosing', way: 'between', form: `Joins two or more words, phrases or clauses.`,
  says: `Both are true. No more than that: an order in time, or a result, is understood from the facts, not from the word.`,
  scenes: ['and'],
  uses: [U('One more thing', `We need bread <b>and</b> milk.`), U('One action, then another', `She locked the door <b>and</b> went to bed.`),
    U('With a result understood', `He slipped <b>and</b> broke his wrist.`)],
  traps: [`<s>I don’t eat meat and fish.</s> (neither of them) → I don’t eat meat <b>or</b> fish.`,
    `“<b>Try and</b> get some sleep” is informal; careful writing has <b>try to</b>.`],
  beside: [] },
{ id: 'both-and', word: 'both … and', group: 'adding-choosing', way: 'double',
  form: `Two words or phrases, not two main clauses: <s>Both it was cold and it was wet.</s> → It was <b>both</b> cold <b>and</b> wet.`,
  says: `This one and that one too. <b>Both</b> stresses that neither is left out.`,
  scenes: ['both-and'],
  uses: [E(`<b>Both</b> Anna <b>and</b> her brother play the violin.`), E(`The new flat is <b>both</b> bigger <b>and</b> cheaper.`),
    E(`You can pay <b>both</b> online <b>and</b> in the shop.`)],
  traps: [`<s>both my mother as well as my father</s> → <b>both</b> my mother <b>and</b> my father`,
    `For a negative, <b>neither … nor</b>: <b>Neither</b> Tom <b>nor</b> Ana came.`],
  beside: [] },
{ id: 'not-only', word: 'not only … but also', group: 'adding-choosing', way: 'double',
  form: `<b>Also</b> may be left out or move: “<b>not only</b> late <b>but</b> full”. Before a whole clause, <b>not only</b> comes first and turns the word order: “<b>Not only</b> did she win, <b>but</b> she <b>also</b> broke the record.”`,
  says: `Both are true, and the second is the bigger news.`,
  scenes: ['not-only'],
  uses: [E(`The train was <b>not only</b> late <b>but also</b> full.`), E(`He <b>not only</b> cooks <b>but also</b> bakes his own bread.`),
    E(`They’ve lost <b>not only</b> the match <b>but also</b> their best player.`)],
  traps: [`<s>Not only she won, …</s> → <b>Not only</b> did she win, …`],
  beside: [] },
{ id: 'nor', word: 'nor', group: 'adding-choosing', way: 'between',
  form: `After a negative clause. The word order turns, as in a question: <b>nor</b> did he write.`,
  says: `This is not true either.`,
  scenes: ['nor'],
  uses: [E(`He didn’t call, <b>nor</b> did he write.`), E(`The flat has no lift, <b>nor</b> does it have a balcony.`),
    U('As an answer', `“I can’t swim.” “<b>Nor</b> can I.” (“<b>Neither</b> can I” is the same.)`)],
  register: `Formal in the middle of a sentence. Speech has <b>and … not … either</b>: He didn’t call, <b>and</b> he didn’t write <b>either</b>.`,
  traps: [`<s>nor he wrote</s> → <b>nor</b> did he write`, `<s>nor didn’t he write</s> → <b>nor</b> did he write`],
  beside: [] },
{ id: 'neither-nor', word: 'neither … nor', group: 'adding-choosing', way: 'double', form: `The verb stays positive.`,
  says: `Not this one, and not that one.`,
  scenes: ['neither-nor'],
  uses: [E(`<b>Neither</b> the bus <b>nor</b> the train was running.`), E(`I have <b>neither</b> the time <b>nor</b> the money.`),
    E(`The film was <b>neither</b> funny <b>nor</b> clever.`)],
  register: `A little formal. Speech: I don’t have the time <b>or</b> the money.`,
  traps: [`<s>I don’t have neither time nor money.</s> → I have <b>neither</b> time <b>nor</b> money.`, `<b>Neither … or</b> is met, but <b>nor</b> is usual.`],
  beside: [] },
{ id: 'or', word: 'or', group: 'adding-choosing', way: 'between', form: `Joins two or more words, phrases or clauses.`,
  says: `One of them, without saying which. The other is not always ruled out: asked “Milk <b>or</b> sugar?”, you may take both.`,
  scenes: ['or'],
  uses: [U('A choice', `Would you like tea <b>or</b> coffee?`), U('What is possible', `She’s at work <b>or</b> on her way home.`),
    U('After a negative, none of them', `I don’t eat meat <b>or</b> fish.`), U('If not', `Hurry up, <b>or</b> we’ll miss the train.`)],
  traps: [`<s>Do you want tea and coffee?</s> (one of them) → Do you want tea <b>or</b> coffee?`],
  beside: [] },
{ id: 'either-or', word: 'either … or', group: 'adding-choosing', way: 'double',
  form: `It can join two whole clauses: <b>Either</b> we leave now <b>or</b> we miss the train.`,
  says: `One of them and, as a rule, not both.`,
  scenes: ['either-or'],
  uses: [E(`You can have <b>either</b> soup <b>or</b> salad.`), E(`She’s <b>either</b> asleep <b>or</b> out.`), E(`We could meet <b>either</b> on Friday <b>or</b> on Saturday.`),
    U('With three, which some avoid', `It’s <b>either</b> red, blue <b>or</b> green.`)],
  traps: [`<s>either today nor tomorrow</s> → <b>either</b> today <b>or</b> tomorrow`, `For the verb after it, see ${BREAKS_LINK}.`],
  beside: [] },

/* ============ AGAINST ============ */
{ id: 'but', word: 'but', group: 'against', way: 'between', form: `Joins two words, phrases or clauses; never more than two.`,
  says: `Both are true, and the second is not what the first leads you to expect, or simply differs from it.`,
  scenes: ['but'],
  uses: [E(`I called her, <b>but</b> she didn’t answer.`), E(`The room is small <b>but</b> bright.`),
    U('A plain difference', `I like tea, <b>but</b> my wife prefers coffee.`), U('Putting right', `The meeting isn’t on Monday <b>but</b> on Tuesday.`)],
  traps: [`<s>Although it was raining, but we went out.</s> → “<b>Although</b> it was raining, we went out.” One word is enough (${BREAKS_LINK}).`],
  beside: [] },
{ id: 'yet', word: 'yet', group: 'against', way: 'between', form: `Often <b>and yet</b>, which is still one link.`,
  says: `The same as <b>but</b>, with more surprise.`,
  scenes: ['yet'],
  uses: [E(`The house is old, <b>yet</b> it’s warm in winter.`), E(`It was a simple <b>yet</b> clever idea.`), E(`She’d had no training, <b>and yet</b> she won.`)],
  register: `More common in writing than in speech.`,
  traps: [`The other <b>yet</b> is about time and ends a question or a negative: Has it stopped <b>yet</b>? It hasn’t stopped <b>yet</b>.`],
  beside: [] },
{ id: 'although', word: 'although', group: 'against', way: 'either-order', form: `Second, no comma is needed; an afterthought often has one.`,
  says: `It stands with what makes you expect otherwise. The main clause is true all the same.`,
  scenes: ['although'],
  uses: [E(`<b>Although</b> the car is old, it runs well.`), E(`<b>Although</b> we left early, we arrived late.`),
    U('Taking something back', `I enjoyed the film, <b>although</b> it was a bit long.`)],
  oftenWith: `<b>still</b> in the main clause: it <b>still</b> runs well.`,
  traps: [`<s>although the rain</s> → <b>despite</b> the rain, or <b>although</b> it was raining`],
  beside: [] },
{ id: 'though', word: 'though', group: 'against', way: 'either-order', form: `Unlike <b>although</b>, it can also end a sentence, as an adverb meaning <b>but</b>.`,
  says: `The same as <b>although</b>. <b>Though</b> is more common in speech, <b>although</b> in writing.`,
  scenes: ['though'],
  uses: [E(`<b>Though</b> he’s only ten, he plays like a professional.`), E(`I like the flat, <b>though</b> it’s rather dark.`),
    U('At the end', `It’s a nice flat. It’s rather dark, <b>though</b>.`)],
  traps: [`<s>It’s rather dark, although.</s> → It’s rather dark, <b>though</b>.`],
  beside: [] },
{ id: 'even-though', word: 'even though', group: 'against', way: 'either-order', form: ``,
  says: `<b>Although</b>, but stronger: this really is true, and it changed nothing.`,
  scenes: ['even-though'],
  uses: [E(`She went to work <b>even though</b> she was ill.`), E(`<b>Even though</b> I’d set an alarm, I overslept.`),
    E(`He never said thank you, <b>even though</b> I’d helped him all day.`)],
  traps: [`<s>Even I was tired, I went.</s> → <b>Even though</b> I was tired, I went.`,
    `Not the same as <b>even if</b> (<a href="#pairs">Words that are often confused</a>).`],
  beside: [] },
{ id: 'whereas', word: 'whereas', group: 'against', way: 'either-order', form: `With a comma in both.`,
  says: `Two facts, set side by side to show that they differ. Neither is a surprise.`,
  scenes: ['whereas'],
  uses: [E(`My brother loves the city, <b>whereas</b> I prefer the country.`), E(`<b>Whereas</b> the old phone lasted two days, this one hardly lasts one.`),
    E(`Arabic is written from right to left, <b>whereas</b> English is written from left to right.`)],
  register: `Formal. Speech has <b>but</b> or <b>while</b>.`,
  traps: [`<s>We went out, whereas it was raining.</s> (a surprise) → We went out, <b>although</b> it was raining.`],
  beside: [] },

/* ============ REASON, RESULT, AIM ============ */
{ id: 'because', word: 'because', group: 'reason-result-aim', way: 'either-order', form: `Second is usual, as a rule without a comma.`,
  says: `It stands with the reason. The reason is the news, and answers <b>why</b>.`,
  scenes: ['because'],
  uses: [E(`I left early <b>because</b> I had a headache.`), E(`<b>Because</b> the lift was broken, we took the stairs.`),
    U('As an answer', `“Why are you late?” “<b>Because</b> I missed the bus.”`), U('How the speaker knows', `They must be out, <b>because</b> the lights are off.`)],
  traps: [`<s>because the rain</s>, <s>because of it was raining</s> → <b>because of</b> the rain, or <b>because</b> it was raining`,
    `<s>Because it was raining, so we stayed in.</s> → “<b>Because</b> it was raining, we stayed in”, or “It was raining, <b>so</b> we stayed in”.`,
    `“The reason is <b>because</b> …” is common; careful writers prefer “The reason is <b>that</b> …”`],
  beside: [`<b>’cos</b>, <b>cos</b>: <b>because</b> in speech and messages.`, `<b>for</b>: the same; literary, and always second. “He said nothing, <b>for</b> he was afraid.”`] },
{ id: 'so', word: 'so', group: 'reason-result-aim', way: 'between', form: `Joins clauses. Its clause is always second.`,
  says: `It stands with the result; in informal English, also with an aim, which stays open.`,
  scenes: ['so', 'so.2'],
  uses: [E(`The lift was broken, <b>so</b> we took the stairs.`), E(`I had a headache, <b>so</b> I left early.`),
    U('What the speaker concludes', `The lights are off, <b>so</b> they must be out.`), U('An aim, informal', `I’ll write it down <b>so</b> I don’t forget.`)],
  traps: [`<s>So we took the stairs, the lift was broken.</s> → The lift was broken, <b>so</b> we took the stairs.`],
  beside: [] },
{ id: 'so-degree', word: 'so … that', group: 'reason-result-aim', way: 'own',
  form: `<b>So</b> before an adjective, an adverb, <b>much</b> or <b>many</b>, then the clause with <b>that</b>, which speech often leaves out: I was <b>so</b> tired I couldn’t sleep.`,
  says: `Something reaches such a degree that it has this result.`,
  scenes: ['so-degree'],
  uses: [E(`The box was <b>so</b> heavy <b>that</b> I couldn’t lift it.`), E(`She spoke <b>so</b> quietly <b>that</b> nobody heard.`),
    E(`There were <b>so</b> many people <b>that</b> we couldn’t get in.`)],
  traps: [`<s>It was very heavy that I couldn’t lift it.</s> → It was <b>so</b> heavy <b>that</b> I couldn’t lift it.`,
    `<s>a so heavy box that</s> → <b>such</b> a heavy box <b>that</b>`],
  beside: [`<b>such … that</b>, with a noun: It was <b>such</b> a mess <b>that</b> we left.`] },
{ id: 'so-that', word: 'so that', group: 'reason-result-aim', way: 'either-order',
  form: `But nearly always second, with no comma. After it: <b>can</b>, <b>could</b>, <b>will</b>, <b>would</b>, or the present.`,
  says: `It stands with the aim. Whether the aim was reached is not said.`,
  scenes: ['so-that'],
  uses: [E(`Speak up <b>so that</b> everyone can hear you.`), E(`She moved the lamp <b>so that</b> she could read.`), E(`I’ve set an alarm <b>so that</b> I don’t oversleep.`)],
  traps: [`<s>so that to read</s> → <b>so that</b> she could read, or, when the subject is the same, <b>to read</b>.`,
    `After a comma, <b>so that</b> can state a result, in formal writing: The river rose, <b>so that</b> the road was closed.`],
  beside: [`<b>in order that</b>: the same aim; formal and much less common.`] },

/* ============ CONDITION ============ */
{ id: 'if', word: 'if', group: 'condition', way: 'either-order', form: `<b>Then</b> may open the main clause: <b>If</b> it rains, <b>then</b> we’ll stay in.`,
  says: `It stands with the condition. When that is true, the other part follows; whether it is true stays open.`,
  scenes: ['if'],
  uses: [U('A real possibility', `Call me <b>if</b> you get lost.`), U('Every time', `<b>If</b> you press this button, the light comes on.`),
    U('Unlikely or not true, with a past form', `I’d buy it <b>if</b> I had the money.`)],
  traps: [`<s>If it will rain, …</s> → <b>If</b> it rains, …`, `<s>If I would have the money, …</s> → <b>If</b> I had the money, …`],
  beside: [] },
{ id: 'unless', word: 'unless', group: 'condition', way: 'either-order', form: ``,
  says: `It stands with the one exception. In every other case the main clause is true; whether the exception happens stays open.`,
  scenes: ['unless'],
  uses: [E(`Don’t wake me <b>unless</b> it’s urgent.`), E(`<b>Unless</b> we hurry, we’ll miss the train.`), E(`The café is open every day <b>unless</b> there’s a storm.`)],
  traps: [`<b>Unless</b> is already negative: <s>Unless you don’t hurry, …</s> → <b>Unless</b> you hurry, …`, `<s>unless if it rains</s> → <b>unless</b> it rains`],
  beside: [] },
{ id: 'as-long-as', word: 'as long as', group: 'condition', way: 'either-order', form: ``,
  says: `Yes, on this condition, and only while it holds.`,
  scenes: ['as-long-as'], drawn: `One picture for both uses: the condition, and the time.`,
  uses: [E(`You can borrow the car <b>as long as</b> you bring it back tonight.`), E(`I don’t mind where we eat, <b>as long as</b> it’s cheap.`),
    E(`<b>As long as</b> you’re quiet, you can stay.`), U('Time, for all the time that', `I’ll remember it <b>as long as</b> I live.`)],
  traps: [`<s>as long as it will be dry</s> → <b>as long as</b> it’s dry`, `<s>as long that</s> → <b>as long as</b>`],
  beside: [`<b>so long as</b>: the same; less common in print.`,
    `<b>provided (that)</b>, <b>providing (that)</b>: the same condition; <b>provided</b> is the more formal.`] },
{ id: 'in-case', word: 'in case', group: 'condition', way: 'either-order',
  form: `Usually second. After it, the present or the past; <b>should</b> is formal.`,
  says: `It stands with what may happen, or may not. The other part is done first, to be ready for it.`,
  scenes: ['in-case'],
  uses: [E(`Take a jumper <b>in case</b> it gets cold.`), E(`She keeps a spare key in the garden <b>in case</b> she loses hers.`), E(`I took a book <b>in case</b> I had to wait.`)],
  traps: [`<s>in case it will rain</s> → <b>in case</b> it rains`,
    `<b>In case of</b> + noun, on notices, means “if there is”: <b>In case of</b> fire, use the stairs.`],
  beside: [] },

/* ============ TIME ============ */
{ id: 'when', word: 'when', group: 'time', way: 'either-order', form: ``,
  says: `At that time: at the same moment, or straight after it, or during it.`,
  scenes: ['when', 'when.2'],
  uses: [U('One event, then the other', `<b>When</b> the bell rang, everyone stood up.`), U('An event during something longer', `I was cooking <b>when</b> you called.`),
    U('A time of life', `<b>When</b> I was a child, we lived by the sea.`), U('Every time', `<b>When</b> I’m tired, I make mistakes.`)],
  traps: [`<s>when I will get home</s> → <b>when</b> I get home`],
  beside: [`<b>whenever</b>: every time that. “<b>Whenever</b> I call, she’s out.”`] },
{ id: 'while', word: 'while', group: 'time', way: 'either-order', form: `For a difference, with a comma.`,
  says: `During the time that something lasts. What follows <b>while</b> is what lasts.`,
  scenes: ['while', 'while.2'],
  uses: [E(`Someone called <b>while</b> you were out.`), E(`I listen to the radio <b>while</b> I cook.`), E(`Don’t use your phone <b>while</b> you’re driving.`),
    U('A difference', `My sister is tall, <b>while</b> I’m rather short.`), U('First in the sentence, it can mean <b>although</b>', `<b>While</b> I see your point, I don’t agree.`)],
  traps: [`<s>during I was out</s> → <b>while</b> I was out`, `<s>while I finished work</s> (one moment) → <b>when</b> I finished work`],
  beside: [`<b>whilst</b>: the same; more formal, mostly British.`] },
{ id: 'as', word: 'as', group: 'time', way: 'either-order', form: `For a reason, usually first.`,
  says: `The two go on together. Or: this is the reason, and you know it already.`,
  scenes: ['as', 'as.2'],
  uses: [U('Two events at once', `He waved <b>as</b> the train pulled out.`), U('Two changes together', `<b>As</b> it got darker, it got colder.`),
    U('A reason', `<b>As</b> the shops were shut, we ate out.`), U('In the way that, not drawn', `Leave everything <b>as</b> you found it.`)],
  traps: [`<s>As I was a child, we lived by the sea.</s> (a time) → <b>When</b> I was a child, we lived by the sea.`,
    `<b>As</b> can be read as time or as reason: “<b>As</b> he was leaving, I said nothing.” Where that matters, use <b>while</b> or <b>because</b>.`],
  beside: [`<b>as if</b>, <b>as though</b>: in a way that suggests it. “He walks <b>as if</b> his foot hurts.”`] },
{ id: 'before', word: 'before', group: 'time', way: 'either-order', form: `For <b>before</b> + <b>-ing</b>, see <a href="prepositions.html#before">prepositions</a>.`,
  says: `In time, the main clause comes first.`,
  scenes: ['before', 'before.2'],
  uses: [E(`Think <b>before</b> you answer.`), E(`<b>Before</b> she moved to Leeds, she lived in Cairo.`), U('How long it takes', `It’ll be a week <b>before</b> we know.`),
    U('What is prevented', `I caught the glass <b>before</b> it fell.`)],
  traps: [`<s>before it will rain</s> → <b>before</b> it rains`],
  beside: [] },
{ id: 'after', word: 'after', group: 'time', way: 'either-order', form: ``,
  says: `In time, the main clause comes later, by a little or a lot.`,
  scenes: ['after'],
  uses: [E(`<b>After</b> we’d packed the car, we set off.`), E(`I’ll call you <b>after</b> I’ve spoken to her.`), E(`<b>After</b> she moved to Cairo, we lost touch.`)],
  traps: [`<s>after I will speak to her</s> → <b>after</b> I speak to her`,
    `With no clause and no noun, <b>afterwards</b> or <b>after that</b> is more usual: We ate, and <b>afterwards</b> we went for a walk.`],
  beside: [] },
{ id: 'until', word: 'until', group: 'time', way: 'either-order', form: `Usually second.`,
  says: `What the main clause says goes on up to this moment and no longer. With a negative, it happens only then.`,
  scenes: ['until'],
  uses: [E(`Wait here <b>until</b> I come back.`), E(`We talked <b>until</b> it got light.`), E(`I didn’t know <b>until</b> you told me.`)],
  traps: [`<s>until I will come back</s> → <b>until</b> I come back`, `<s>Wait until I don’t call you.</s> → Wait <b>until</b> I call you.`],
  beside: [`<b>till</b>: the same; less formal.`] },
{ id: 'since', word: 'since', group: 'time', way: 'either-order', form: `For a reason, often first.`,
  says: `From that event up to now. Or: this is the reason, and you know it already.`,
  scenes: ['since', 'since.2'],
  uses: [E(`I’ve known her <b>since</b> we were at school.`), E(`It’s rained every day <b>since</b> we arrived.`), E(`She hasn’t called <b>since</b> she moved.`),
    U('A reason', `<b>Since</b> you’re up, could you close the window?`)],
  tense: `The main clause usually has the present perfect; seen from a past moment, the past perfect: “I’d known her <b>since</b> we were at school.” The clause with <b>since</b> usually has the past simple, for the event it starts from.`,
  traps: [`<s>I know her since we were at school.</s> → I’ve known her <b>since</b> we were at school.`,
    `“<b>Since</b> he left, we’ve had more work” may be time or reason; <b>ever since</b> is only time.`],
  beside: [`<b>now that</b>: because something has changed. “<b>Now that</b> you’re here, we can start.”`] },
{ id: 'as-soon-as', word: 'as soon as', group: 'time', way: 'either-order', form: ``,
  says: `Straight after, with no wait.`,
  scenes: ['as-soon-as'],
  uses: [E(`Text me <b>as soon as</b> you land.`), E(`<b>As soon as</b> I saw her, I knew something was wrong.`), E(`I’ll start <b>as soon as</b> I’ve had a coffee.`)],
  traps: [`<s>as soon as I will land</s> → <b>as soon as</b> I land`, `<s>as soon I land</s> → <b>as soon as</b> I land`],
  beside: [`<b>no sooner … than</b>, <b>hardly … when</b>: formal. “<b>No sooner</b> had we sat down <b>than</b> the bell rang.”`,
    `<b>the moment</b>, <b>the minute</b>: the same. “Call me <b>the moment</b> you hear.”`] },
{ id: 'once', word: 'once', group: 'time', way: 'either-order', form: ``,
  says: `After this is done, and from then on.`,
  scenes: ['once'],
  uses: [E(`<b>Once</b> you know how, it’s easy.`), E(`You can go <b>once</b> you’ve signed the form.`), E(`<b>Once</b> the children were asleep, we had dinner.`)],
  traps: [`<s>once I will finish</s> → <b>once</b> I finish, or <b>once</b> I’ve finished`, `The other <b>once</b> means one time: I’ve been there <b>once</b>.`],
  beside: [] },
];

/* ---------- what a scene and a card say of their parts ---------- */
/** The name of a scene's link (the brief, § The system). */
const LINK_NAMES: Readonly<Record<Link, string>> = {
  together: 'Together', 'on-top': 'Together', choice: 'Choice', one: 'Choice', against: 'Against', differs: 'Difference', leads: 'Leads to', degree: 'Leads to', stops: 'Except in one case',
};
/** What a scene on a card is of: its second use, or its link; on a line of time, that. */
export function linkName(id: SceneId): string {
  const s = scene(id);
  return s.use ?? (s.marks.k === 'time' ? 'In time' : LINK_NAMES[s.marks.link]);
}

/** The states of the part a scene's word stands with, and of the other. */
function statesOf(id: SceneId): { own: State; other: State } {
  const { words, marks } = scene(id), [w] = words;
  const [one, two] = marks.k === 'link' ? [marks.l[1], marks.r[1]] : [marks.weather.state, marks.ours.state];
  const first = !w || ('end' in w ? w.end === 'l' : w.row === 'weather');
  return first ? { own: one, other: two } : { own: two, other: one };
}
/** The states of a card's parts, in words, over all its drawings: one line for each of the ways they meet. */
export function statesLine(c: Pick<Conjunction, 'scenes'>): string {
  const all = c.scenes.map(statesOf), met = (states: readonly State[]): string => [...new Set(states)].join(' or ');
  const ways = `${met(all.map(s => s.own))}, ${met(all.map(s => s.other))}`, line = Object.entries(WORDS.states).find(([key]) => key === ways);
  if(!line) throw new Error(`conjunctions: no line says “${ways}”`);
  return line[1];
}

/** A part as a screen reader hears it: its fact, and what a word stands with. */
const PARTS: Readonly<Record<Part, { is: string; with: string }>> = {
  rain: { is: 'it rains', with: 'the rain' }, dry: { is: 'it is dry', with: 'the dry weather' }, cold: { is: 'it is cold', with: 'the cold' },
  in: { is: 'we are in', with: 'us' }, out: { is: 'we are out', with: 'us' }, umbrella: { is: 'we have an umbrella', with: 'us' },
};
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const partSays = ([part, state]: readonly [Part, State]): string => state === 'open' ? `It is open whether ${PARTS[part].is}.`
  : `${capital(PARTS[part].is)}: that is ${state === 'denied' ? 'not ' : ''}true.`;
const LINK_SAYS: Readonly<Record<Exclude<Link, 'leads'>, string>> = {
  together: 'The two go together.', 'on-top': 'The two go together, and the second counts more.',
  choice: 'One of the two, not yet chosen.', one: 'One of the two and not both, not yet chosen.',
  degree: 'The first reaches a degree that leads to the second.',
  against: 'You would expect the first to lead to our staying in; it does not.',
  stops: 'We go out in the ordinary course; only the rain would stop it.',
  differs: 'At one time or place it rains, at another it is dry: both are true. The two are not alike.',
};
/** `leads` by its states: it does, it would, or it is meant to. */
const leadsSays = (m: LinkMarks): string =>
  `The first ${m.l[1] === 'open' ? 'would lead' : m.r[1] === 'open' ? 'is meant to lead' : 'leads'} to the second.`;

/** What a scene shows, in a sentence or a few, for a reader who does not see it. */
export function says(id: SceneId): string {
  const s = scene(id), m = s.marks;
  const standsWith = (w: (typeof s.words)[number]): string =>
    PARTS[m.k === 'link' ? ('end' in w && w.end === 'l' ? m.l : m.r)[0] : ('row' in w && w.row === 'ours' ? m.ours : m.weather).part].with;
  const words = `${s.words.map((w, i) => `“${i ? w.text : capital(w.text)}”${i ? '' : ' stands'} with ${standsWith(w)}`).join(', ')}.`;
  if(m.k === 'time') return `On a line of time, ${s.says ?? ''}. ${words}`;
  const states = m.link === 'differs' ? [] : [partSays(m.l), partSays(m.r)];
  return [...states, m.link === 'leads' ? leadsSays(m) : LINK_SAYS[m.link], words, ...(s.stop ? ['A full stop stands between them.'] : [])].join(' ');
}

/** A scene's caption with its words in bold, where they stand in it. */
export function captionHtml(id: SceneId): string {
  const { caption, words } = scene(id);
  let done = '', rest = caption;
  for(const w of words){
    const m = new RegExp(`\\b${w.text}\\b`, 'i').exec(rest);
    if(!m) throw new Error(`conjunctions: “${w.text}” is not in “${caption}”`);
    done += `${rest.slice(0, m.index)}<b>${m[0]}</b>`;
    rest = rest.slice(m.index + m[0].length);
  }
  return done + rest;
}

/* ---------- the first drawing ---------- */
/** Six pairs in the one scene; `one`: one link, seen from its two ends. */
export const FIRST: readonly { pair: readonly [SceneId, SceneId]; one?: true }[] = [
  { pair: ['and', 'or'] }, { pair: ['because', 'so'], one: true }, { pair: ['although', 'but'], one: true },
  { pair: ['if', 'unless'] }, { pair: ['before', 'after.2'], one: true }, { pair: ['when', 'until'] },
];

/* ---------- the legend ---------- */
export type IconId = 'in' | 'out' | 'umbrella' | 'rain' | 'dry' | 'cold' | 'stated' | 'open' | 'denied' | 'stem' | 'line' | 'step' | 'fork' | 'wall'
  | 'arrow' | 'arrow-wall' | 'broken-wall' | 'wedge' | 'differs' | 'time' | 'ball' | 'bar' | 'span' | 'now';
export interface Key { icon: IconId; name: string; means: string }
export const LEGEND: readonly { name: string; keys: readonly Key[] }[] = [
  { name: 'Us, in colour', keys: [
    { icon: 'in', name: 'In', means: 'we are in: we stay in, go in, get home' },
    { icon: 'out', name: 'Out', means: 'we are out: we go out, stay out, walk home' },
    { icon: 'umbrella', name: 'Umbrella', means: 'we have one: we take it, or borrow it' }] },
  { name: 'The weather, in the colour of the text', keys: [
    { icon: 'rain', name: 'Cloud', means: 'it rains, or it is wet' },
    { icon: 'dry', name: 'Sun', means: 'it is dry' },
    { icon: 'cold', name: 'Low thermometer', means: 'it is cold' }] },
  { name: 'What the word says of a part', keys: [
    { icon: 'stated', name: 'Full', means: 'it is true, or is expected to be' },
    { icon: 'open', name: 'Broken outline', means: 'it is open: the word does not say whether it is true' },
    { icon: 'denied', name: 'Crossed out', means: 'it is not true' },
    { icon: 'stem', name: 'Stem', means: 'the word stands with this part' }] },
  { name: 'How the two are linked', keys: [
    { icon: 'line', name: 'Line', means: 'the two go together' },
    { icon: 'step', name: 'Step', means: 'they go together, and the second counts more' },
    { icon: 'fork', name: 'Fork', means: 'one of them, not yet chosen' },
    { icon: 'wall', name: 'Wall', means: 'no way through. Between the two parts: not both' },
    { icon: 'arrow', name: 'Arrow', means: 'one leads to the other: as a cause, as a condition, or towards an aim. It also stands for a speaker’s reason for thinking something' },
    { icon: 'arrow-wall', name: 'Arrow at a wall', means: 'you would expect it to lead there; it does not' },
    { icon: 'broken-wall', name: 'Broken wall', means: 'the way is free, unless this stops it' },
    { icon: 'wedge', name: 'Wedge', means: 'so much that it leads to the other' },
    { icon: 'differs', name: '≠', means: 'the two are not alike' }] },
  { name: 'In time', keys: [
    { icon: 'time', name: 'Line of time', means: 'the weather over it, us under it' },
    { icon: 'ball', name: 'Ball', means: 'one event of ours' },
    { icon: 'bar', name: 'Bar', means: 'it lasts: the rain starts where its bar begins, and stops where it ends. An end that breaks up is not stated' },
    { icon: 'span', name: 'Span', means: 'at some time in this stretch; the word does not say when' },
    { icon: 'now', name: 'Dotted line', means: 'now' }] },
];
/** The keys under the first drawing: five of the legend's, by their names. Not Cloud: it is the picture of Full. */
export const FIRST_KEYS: readonly Key[] = ['In', 'Full', 'Broken outline', 'Arrow', 'Stem']
  .flatMap(name => LEGEND.flatMap(c => c.keys.filter(k => k.name === name)));

/* ---------- the map by meaning ---------- */
/** What a reader wants to say. Its mark is an icon of the legend, or else the line of time of its first word's scene. */
export interface Wish { icon?: IconId; say: string; words: readonly SceneId[]; also: readonly string[] }
const to = (id: SceneId, word: string): string => `<a href="#${id}">${word}</a>`;
export const MAP: readonly Wish[] = [
  { icon: 'line', say: 'One more thing', words: ['and'], also: [`${to('both-and', 'both … and')} (stressed)`, `${to('not-only', 'not only … but also')} (the second counts more)`] },
  { icon: 'denied', say: 'Not this one, not that one', words: ['neither-nor'], also: [`<b>not … or</b>, usual in speech`, to('nor', 'nor')] },
  { icon: 'fork', say: 'One of two or more', words: ['or'], also: [`${to('either-or', 'either … or')}: one, not both`] },
  { icon: 'arrow-wall', say: 'Something you would not expect', words: ['but', 'although'],
    also: [`${to('though', 'though')} (speech), ${to('even-though', 'even though')} (stronger), ${to('yet', 'yet')} (writing)`] },
  { icon: 'differs', say: 'A difference between two', words: ['but'], also: [`${to('while', 'while')}, ${to('whereas', 'whereas')} (writing)`] },
  { icon: 'arrow', say: 'The reason', words: ['because'], also: [`${to('as', 'as')}, ${to('since', 'since')}: a reason already known`] },
  { icon: 'arrow', say: 'The result', words: ['so'], also: [`${to('so-degree', 'so … that')}: how much, and what came of it`] },
  { icon: 'arrow', say: 'The aim', words: ['so-that'], also: [`${to('so', 'so')} (informal)`] },
  { icon: 'arrow', say: 'What will happen in one case', words: ['if'], also: [] },
  { icon: 'broken-wall', say: 'What will happen except in one case', words: ['unless'], also: [] },
  { say: 'Yes, on one condition', words: ['as-long-as'], also: [`<b>provided (that)</b>, more formal`] },
  { say: 'Being ready for what may happen', words: ['in-case'], also: [] },
  { say: 'At that time', words: ['when'], also: [] },
  { say: 'During that time', words: ['while'], also: [to('as', 'as'), `${to('as-long-as', 'as long as')}: for all of it`] },
  { say: 'Earlier than that', words: ['before'], also: [] },
  { say: 'Later than that', words: ['after'], also: [`${to('once', 'once')}: from then on`] },
  { say: 'Straight after that, with no wait', words: ['as-soon-as'], also: [] },
  { say: 'Up to that time and no longer', words: ['until'], also: [] },
  { say: 'From that time up to now', words: ['since'], also: [] },
];

/* ---------- the pairs that are confused ---------- */
/** A drawing in a set; `text` where the brief's sentence for the set stands under it, and not its own caption. */
export interface Figure { scene: SceneId; text?: string }
export interface Pair {
  words: string;
  difference: string;
  figures?: readonly Figure[];
  /** The brief's sentences that stand under no drawing. */
  compare?: readonly string[];
  /** Both have one drawing, shown on their cards. */
  alike?: true;
  /** Both right, or a note. */
  note?: string;
}
export const SAME_DRAWING = 'The drawing is the same.';
export const PAIRS: readonly Pair[] = [
  { words: 'because, so', difference: `One link, two ends: <b>because</b> stands with the reason, <b>so</b> with the result.`,
    figures: [{ scene: 'because' }, { scene: 'so' }], note: `Never both for one link.` },
  { words: 'because, because of', difference: `<b>Because</b> + a clause; <b>because of</b> + a noun.`,
    compare: [`We stayed in <b>because</b> it was raining.`, `We stayed in <b>because of</b> the rain.`] },
  { words: 'although, but', difference: `One link, two ends: <b>although</b> stands with what makes you expect otherwise, <b>but</b> with what happens all the same.`,
    figures: [{ scene: 'although' }, { scene: 'but' }], note: `Never both for one link.` },
  { words: 'although, despite', difference: `<b>Although</b> + a clause; <b>despite</b> or <b>in spite of</b> + a noun or <b>-ing</b>.`,
    compare: [`We went out <b>although</b> it was raining.`, `We went out <b>despite</b> the rain.`],
    note: `<s>despite of the rain</s> → <b>despite</b> the rain. <s>despite it was raining</s> → <b>although</b> it was raining, or <b>despite the fact that</b> it was raining, which is right but long.` },
  { words: 'although, whereas', difference: `<b>Although</b>: a surprise. <b>Whereas</b>: only a difference.`, figures: [{ scene: 'although' }, { scene: 'x.whereas' }] },
  { words: 'even though, even if', difference: `<b>Even though</b>: it is true. <b>Even if</b>: it may be true or not, and it makes no difference.`,
    figures: [{ scene: 'even-though' }, { scene: 'x.even-if' }] },
  { words: 'if, when', difference: `<b>If</b>: it may not happen. <b>When</b>: it will.`, figures: [{ scene: 'if' }, { scene: 'when' }],
    compare: [`<b>If</b> she calls, tell me.`, `<b>When</b> she calls, tell me.`], note: `For what is always true, both: “<b>If</b> you heat ice, it melts”; “<b>When</b> you heat ice, it melts”.` },
  { words: 'if, in case', difference: `<b>If</b>: first the rain, then the umbrella. <b>In case</b>: the umbrella now, whether or not it rains.`,
    figures: [{ scene: 'x.if-umbrella' }, { scene: 'in-case', text: `Take an umbrella <b>in case</b> it rains.` }], note: `American English also uses <b>in case</b> for <b>if</b>: see <a href="#varieties">British and American English</a>.` },
  { words: 'if, whether',
    difference: `Both begin a question inside a sentence. Only <b>whether</b> stands before <b>to</b>, after a preposition, straight before <b>or not</b>, or first.`,
    compare: [`I don’t know <b>if</b> (or <b>whether</b>) it’s open.`, `I don’t know <b>whether</b> to go.`, `It depends on <b>whether</b> it rains.`],
    note: `This <b>if</b> is not a condition, so <b>will</b> is right: I don’t know <b>if</b> it <b>will</b> rain.` },
  { words: 'unless, if … not',
    difference: `Both will do for the one exception to a plan. Only <b>if … not</b> when something follows from the thing not happening: a surprise, for example. <b>If … not</b> is also usual when you imagine that something true now is not.`,
    compare: [`We’ll go out <b>unless</b> it rains.`, `We’ll go out <b>if</b> it <b>doesn’t</b> rain.`, `<b>If</b> it <b>weren’t</b> raining, we’d go out.`],
    note: `<s>I’ll be surprised unless it rains.</s> → I’ll be surprised <b>if</b> it <b>doesn’t</b> rain.` },
  { words: 'when, while, as', difference: `<b>When</b>: a moment or a time. <b>While</b>: something that lasts. <b>As</b>: two things going on together.`,
    figures: [{ scene: 'when' }, { scene: 'while' }, { scene: 'as' }],
    compare: [`<b>When</b> it stopped, we went out.`, `<b>While</b> it rained, we read.`, `<b>As</b> it got darker, it got colder.`],
    note: `The phone rang <b>when</b>, <b>while</b> or <b>as</b> I was cooking.` },
  { words: 'after, as soon as, once',
    difference: `<b>After</b>: later, by a little or a lot. <b>As soon as</b>: with no wait. <b>Once</b>: when it is done, and from then on.`,
    figures: [{ scene: 'after' }, { scene: 'as-soon-as' }, { scene: 'once' }], note: `Of the past, <b>after</b> and <b>once</b> are often both right.` },
  { words: 'until, by the time', difference: `<b>Until</b>: all the time up to then. <b>By the time</b>: at that moment it is already true.`,
    figures: [{ scene: 'until' }, { scene: 'x.by-the-time' }], note: `<s>Until you arrive, I’ll have cooked.</s> → <b>By the time</b> you arrive, I’ll have cooked.` },
  { words: 'so, so that', difference: `<b>So</b>: what came of it. <b>So that</b>: what it was for.`, figures: [{ scene: 'so' }, { scene: 'so-that' }],
    compare: [`We stayed in <b>so that</b> we wouldn’t get wet.`], note: `For an aim, informal English drops <b>that</b>: <b>so</b> we wouldn’t get wet.` },
  { words: 'so … that, such … that, too … to',
    difference: `<b>So</b> + adjective; <b>such</b> + a noun, with or without an adjective; <b>too</b> + adjective + <b>to</b>.`,
    compare: [`The coffee was <b>so</b> hot <b>that</b> I couldn’t drink it.`, `It was <b>such</b> hot coffee <b>that</b> I couldn’t drink it.`, `It was <b>too</b> hot <b>to</b> drink.`],
    note: `<s>It was too hot that I couldn’t drink it.</s> → It was <b>so</b> hot <b>that</b> I couldn’t drink it.` },
  { words: 'because, as, since',
    difference: `<b>Because</b> gives the reason as news. <b>As</b> and <b>since</b> take it as known, usually come first, and are more formal.`,
    compare: [`We stayed in <b>because</b> it was raining.`, `<b>Since</b> it was raining, we stayed in.`], alike: true,
    note: `Only <b>because</b> answers <b>why</b>, or follows <b>just</b>, <b>only</b>, <b>partly</b>.` },
  { words: 'like, as', difference: `Before a noun, <b>like</b>. Before a clause, <b>as</b>; there <b>like</b> is common in speech, and some call it a mistake in writing.`,
    compare: [`She swims <b>like</b> a fish.`, `Do <b>as</b> I say.`, `Do it <b>like</b> I showed you. (informal)`],
    note: `<b>As a</b> + noun says what someone is or does: “She works <b>as a</b> guide.” Before a clause, <b>as if</b>, or informally <b>like</b>: “It sounds <b>as if</b> they’re having a party”; “It sounds <b>like</b> they’re having a party”.` },
  { words: 'but, yet', difference: `The same; <b>yet</b> has more surprise and is more formal.`,
    compare: [`It was raining, <b>but</b> we went out.`, `It was raining, <b>yet</b> we went out.`], alike: true, note: `<b>Yet</b> for time is another word: It hasn’t stopped <b>yet</b>.` },
  { words: 'either, neither',
    difference: `<b>Either</b> + <b>or</b>: one of two. <b>Neither</b> + <b>nor</b>: not one and not the other. After a negative verb, <b>either</b>.`,
    figures: [{ scene: 'either-or' }, { scene: 'neither-nor' }], compare: [`We can go <b>either</b> today <b>or</b> tomorrow.`, `<b>Neither</b> today <b>nor</b> tomorrow suits me.`],
    note: `“I can’t swim.” “<b>Neither</b> can I”, or “I can’t <b>either</b>”. <s>I can’t neither.</s> → I can’t <b>either</b>.` },
  { words: 'and, or after a negative', difference: `<b>Not … or</b>: none of them. <b>Not … and</b>: as a rule, not the two together.`,
    compare: [`I don’t drink tea <b>or</b> coffee.`, `I don’t drink <b>and</b> drive.`] },
];

/* ---------- linking adverbs ---------- */
/** A conjunction, the adverb it is confused with, and a sentence with each. */
export const ADVERBS: readonly { conjunction: string; adverb: string; joined: string; apart: string }[] = [
  { conjunction: 'but', adverb: 'however', joined: `The road was closed, <b>but</b> we got there on time.`, apart: `The road was closed. <b>However</b>, we got there on time.` },
  { conjunction: 'although', adverb: 'nevertheless', joined: `<b>Although</b> the road was closed, we got there on time.`, apart: `The road was closed. <b>Nevertheless</b>, we got there on time.` },
  { conjunction: 'so', adverb: 'therefore', joined: `The road was closed, <b>so</b> we went by train.`, apart: `The road was closed. We <b>therefore</b> went by train.` },
  { conjunction: 'and', adverb: 'moreover', joined: `The flat is small, <b>and</b> it’s expensive.`, apart: `The flat is small. <b>Moreover</b>, it is expensive.` },
  { conjunction: 'or', adverb: 'otherwise', joined: `Hurry up, <b>or</b> we’ll miss the train.`, apart: `Hurry up. <b>Otherwise</b>, we’ll miss the train.` },
  { conjunction: 'while', adverb: 'meanwhile', joined: `<b>While</b> I cooked, Sam laid the table.`, apart: `I cooked. <b>Meanwhile</b>, Sam laid the table.` },
];
/** The two drawings beside each other: a conjunction, and an adverb over the same link. */
export const ADVERB_FIGURES: readonly Figure[] = [{ scene: 'but' }, { scene: 'x.however' }];

/* ---------- British and American ---------- */
export const VARIETIES: readonly { name: string; british: string; american: string }[] = [
  { name: 'whilst', british: `<b>while</b>; <b>whilst</b> too, more formal.`, american: `<b>while</b>.` },
  { name: 'A list', british: `“bread, eggs <b>and</b> milk”; the comma before <b>and</b> is optional.`, american: `“bread, eggs, <b>and</b> milk” is usual.` },
  { name: 'in case', british: `To be ready for something; not <b>if</b>.`, american: `The same, and also <b>if</b>: <b>In case</b> I’m late, start without me.` },
  { name: 'and nor, but nor', british: `“He didn’t call, <b>and nor</b> did she.” <b>Nor</b> without <b>and</b> is used too.`, american: `“He didn’t call, <b>nor</b> did she”, or “<b>and neither</b> did she”.` },
  { name: 'Short answer to a negative', british: `<b>Me neither</b> and <b>Nor me</b>, both informal.`, american: `<b>Me neither</b>; <b>Me either</b> is also used, informal.` },
  { name: 'go and see', british: `<b>go and see</b>, <b>come and look</b>.`, american: `<b>go see</b>, <b>come look</b>, informal; <b>go and see</b> too.` },
  { name: 'try and, try to', british: `<b>try to</b>; <b>try and</b> is common in speech.`, american: `<b>try to</b>; <b>try and</b> too, but less than in British English.` },
  { name: 'years since', british: `“It’s years <b>since</b> we met”, or “It’s been years <b>since</b> we met”.`, american: `It’s been years <b>since</b> we met.` },
  { name: 'immediately as a conjunction', british: `“Call me <b>immediately</b> you hear”; here <b>immediately</b> means <b>as soon as</b>.`, american: `<b>as soon as</b>.` },
];
