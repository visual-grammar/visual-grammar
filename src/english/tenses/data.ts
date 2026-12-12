/* English tenses: what the page says, and where each mark of each
   picture sits.

   Every string here is linguistic content. It is authored, constant
   HTML: the <b>, <s> and <u> inside it are part of the content and are
   written into the page as they are. Nothing here is computed. */

export type Time = 'past' | 'present' | 'future';
export type Aspect = 'Simple' | 'Continuous' | 'Perfect' | 'Perfect continuous';
export type TenseId = `${Time}-${'simple' | 'continuous' | 'perfect' | 'perfect-continuous'}`;

/** The row a mark's label is written on: 0 or 1 above the axis, 'b' below it. */
export type Level = 0 | 1 | 'b';

/** A faint bar behind the others: true over a stretch, with both ends fading. */
export interface BandMark { k: 'band'; a: number; b: number; label?: string; lv?: Level }
/** An action that lasts from a to b; fl / fr fade the left / right end. */
export interface BarMark { k: 'bar'; a: number; b: number; fl?: 1; fr?: 1; label?: string; lv?: Level }
/** A dashed arc from a to b: what happened at a matters at b. */
export interface LinkMark { k: 'link'; a: number; b: number }
/** Small dots: the action repeats. */
export interface HabitMark { k: 'habit'; xs: readonly number[] }
/** One complete event. */
export interface PointMark { k: 'point'; x: number; big?: 1; label?: string; lv?: Level }
/** A ring: the moment we are talking about. */
export interface RefMark { k: 'ref'; x: number; label?: string; lv?: Level }

export type Mark = BandMark | BarMark | LinkMark | HabitMark | PointMark | RefMark;
export type MarkKind = Mark['k'];

/** Places on the arrow sketch's line:
    B = before the past moment, P = past, M = between past and now, N = now, F = future. */
export type SketchPos = 'B' | 'P' | 'M' | 'N' | 'F';
export type Sketch =
  | { k: 'down'; t: SketchPos }
  | { k: 'v'; t: SketchPos }
  | { k: 'diag'; a: SketchPos; b: SketchPos }
  | { k: 'wedge'; a: SketchPos; b: SketchPos };
export type ShapeKind = Sketch['k'];

/** What a tense's card and timeline say. */
export interface TenseBase {
  id: TenseId;
  time: Time;
  aspect: Aspect;
  name: string;
  formula: string;
  sum: string;
  start: string;
  end: string;
  short: string;
  marks: readonly Mark[];
  /** A use and an example of it. */
  uses: readonly (readonly [string, string])[];
  /** Positive, negative, question: in that order. */
  ex: readonly [string, string, string];
  signals: readonly string[];
  watch: readonly string[];
}
/** What the arrow-sketch views add: the shape, one "write" example, the bare verb form. */
export interface TenseExtra { sk: Sketch; write: string; vf: string }
export interface Tense extends TenseBase, TenseExtra {}

export interface Shape { aspect: Aspect; k: ShapeKind; name: string; what: string }

/* ---------- data ---------- */
export const TIME: Readonly<Record<Time, string>> = {past:'Past', present:'Present', future:'Future'};
/** The times in the order the page shows them: the keys of TIME. */
export const TIMES: readonly Time[] = ['past', 'present', 'future'];
export const GROUP_NOTE: Readonly<Record<Time, string>> = {
  past:'Everything here is over, or is seen from a moment that is over.',
  present:'Connected to now: true now, happening now, or reaching up to now.',
  future:'After now, or seen from a moment that has not come yet.'
};
/* marks: positions 0–100 on the axis, NOW = 50.
   k: band | bar | habit | point | ref | link ; lv: 0 / 1 = label row above, 'b' = below */
const BASE: readonly TenseBase[] = [
/* ============ PAST ============ */
{ id:'past-simple', time:'past', aspect:'Simple', name:'Past simple',
  formula:`verb + -ed  (or irregular past form)`,
  sum:`A finished action at a known time in the past.`,
  start:`At a definite time in the past.`, end:`Completely finished in the past. No link to now.`,
  short:`I <b>worked</b> yesterday.`,
  marks:[{k:'point',x:24,label:'finished event'}],
  uses:[
    [`Finished actions at a known time`,`We <b>visited</b> Rome in 2019.`],
    [`A chain of events in a story`,`She <b>opened</b> the door, <b>looked</b> around and <b>walked</b> in.`],
    [`Past habits and states`,`We <b>played</b> outside every day. I <b>loved</b> that house.`],
    [`Historical facts`,`The Romans <b>built</b> this road.`]],
  ex:[`We <b>visited</b> Rome in 2019.`,`I <b>didn’t see</b> the email.`,`<b>Did</b> you <b>call</b> her?`],
  signals:['yesterday','last week','in 2010','two days ago','when I was a child','then'],
  watch:[
    `Many common verbs are irregular: go → <b>went</b>, buy → <b>bought</b>, see → <b>saw</b>.`,
    `After <b>did / didn’t</b> use the base form: <s>Did you went?</s> → Did you <b>go</b>?`,
    `<b>Be</b> needs no “did”: <b>Were</b> you there? I <b>wasn’t</b> ready.`]
},
{ id:'past-continuous', time:'past', aspect:'Continuous', name:'Past continuous',
  formula:`was / were + verb-ing`,
  sum:`An action already in progress at a moment in the past.`,
  start:`Before a moment in the past.`, end:`Not stated — it was still going on at that moment.`,
  short:`I <b>was working</b> at 9 p.m.`,
  marks:[{k:'bar',a:10,b:38,fl:1,fr:1,label:'in progress'},{k:'point',x:26,big:1,label:'short event'}],
  uses:[
    [`In progress at a past time`,`At 8 p.m. I <b>was cooking</b>.`],
    [`A long action interrupted by a short one`,`I <b>was walking</b> home when it started to rain.`],
    [`Two actions in progress together`,`While I <b>was cooking</b>, he <b>was setting</b> the table.`],
    [`Setting the scene in a story`,`The sun <b>was shining</b> and people <b>were laughing</b>.`]],
  ex:[`I <b>was sleeping</b> when you called.`,`They <b>weren’t paying</b> attention.`,`What <b>were</b> you <b>doing</b> at nine?`],
  signals:['while','when','as','at 8 o’clock','all evening','at that moment'],
  watch:[
    `<b>When</b> + past simple for the short event, <b>while</b> + past continuous for the long one.`,
    `Stative verbs stay simple: <s>I was knowing him</s> → I <b>knew</b> him.`]
},
{ id:'past-perfect', time:'past', aspect:'Perfect', name:'Past perfect',
  formula:`had + past participle`,
  sum:`The earlier of two past events — “the past of the past”.`,
  start:`Before another moment in the past.`, end:`Finished before that moment.`,
  short:`I <b>had left</b> before she arrived.`,
  marks:[{k:'point',x:14,label:'earlier event'},{k:'ref',x:36,label:'past moment',lv:1},{k:'link',a:14,b:36}],
  uses:[
    [`The earlier of two past events`,`The train <b>had left</b> when we arrived.`],
    [`Experience up to a past moment`,`I <b>had</b> never <b>flown</b> before that trip.`],
    [`Reported speech`,`She said she <b>had seen</b> the film.`],
    [`Regrets and the third conditional`,`If I <b>had known</b>, I would have come.`]],
  ex:[`They <b>had eaten</b> before I got home.`,`I <b>hadn’t met</b> him before the party.`,`<b>Had</b> you <b>finished</b> by then?`],
  signals:['before','after','by the time','already','when','never … before'],
  watch:[
    `It changes the meaning: “When I arrived, she <b>left</b>” (after me) vs “she <b>had left</b>” (before me).`,
    `Don’t overuse it. With <b>before / after</b> the order is already clear: “I locked the door before I <b>left</b>.”`]
},
{ id:'past-perfect-continuous', time:'past', aspect:'Perfect continuous', name:'Past perfect continuous',
  formula:`had + been + verb-ing`,
  sum:`An action that was going on for some time up to a moment in the past.`,
  start:`Before a moment in the past.`, end:`Continued right up to that past moment.`,
  short:`I <b>had been working</b> for hours when she called.`,
  marks:[{k:'bar',a:9,b:36,label:'lasting until then'},{k:'ref',x:36,label:'past moment'}],
  uses:[
    [`How long, up to a past moment`,`She <b>had been waiting</b> for two hours when the bus came.`],
    [`The cause of a past situation`,`He was tired because he <b>had been working</b> all night.`]],
  ex:[`We <b>had been driving</b> for hours when we stopped.`,`I <b>hadn’t been feeling</b> well.`,`How long <b>had</b> you <b>been waiting</b>?`],
  signals:['for','since','how long','before','until','by the time'],
  watch:[
    `Stative verbs take the past perfect simple: I <b>had known</b> him for years.`,
    `For a number or a finished result, use the simple form: “I <b>had written</b> three emails.”`]
},
/* ============ PRESENT ============ */
{ id:'present-simple', time:'present', aspect:'Simple', name:'Present simple',
  formula:`base verb  (+ -s for he / she / it)`,
  sum:`Habits, facts and permanent situations — true in general, not only now.`,
  start:`No particular start. It is true in general.`, end:`No end in view. It stays true.`,
  short:`I <b>work</b> every day.`,
  marks:[{k:'band',a:6,b:94,label:'repeats · generally true'},{k:'habit',xs:[12,27,42,58,73,88]}],
  uses:[
    [`Habits and routines`,`I <b>drink</b> coffee every morning.`],
    [`Facts and general truths`,`Water <b>boils</b> at 100 °C.`],
    [`Permanent situations`,`She <b>lives</b> in Madrid.`],
    [`States: thoughts, feelings, possession`,`I <b>know</b> him. This bag <b>belongs</b> to me.`],
    [`Timetables (future meaning)`,`The train <b>leaves</b> at 6:40 tomorrow.`]],
  ex:[`She <b>works</b> in Berlin.`,`She <b>doesn’t work</b> on Sundays.`,`<b>Does</b> she <b>work</b> from home?`],
  signals:['always','usually','often','sometimes','never','every day','on Mondays'],
  watch:[
    `Third person <b>-s</b>: he work<b>s</b>, she watch<b>es</b>, it fl<b>ies</b>.`,
    `The -s moves to <b>does</b>: <s>Does she works?</s> → Does she <b>work</b>?`,
    `<b>Be</b> is irregular (am / is / are) and needs no “do”: <b>Are</b> you ready?`]
},
{ id:'present-continuous', time:'present', aspect:'Continuous', name:'Present continuous',
  formula:`am / is / are + verb-ing`,
  sum:`Something happening right now, or temporary around now.`,
  start:`A little before now.`, end:`Not finished yet — but expected to end.`,
  short:`I <b>am working</b> right now.`,
  marks:[{k:'bar',a:37,b:60,fr:1,label:'in progress'}],
  uses:[
    [`Happening at this moment`,`Shh — the baby <b>is sleeping</b>.`],
    [`Temporary situations`,`I<b>’m staying</b> with a friend this week.`],
    [`Changing situations`,`Prices <b>are rising</b>.`],
    [`Fixed future arrangements`,`I<b>’m meeting</b> Sam at five.`],
    [`Annoying habits, with “always”`,`He<b>’s always losing</b> his keys.`]],
  ex:[`I <b>am reading</b> a great book.`,`They <b>aren’t listening</b>.`,`<b>Is</b> it <b>raining</b>?`],
  signals:['now','right now','at the moment','currently','today','this week','Look!'],
  watch:[
    `Stative verbs don’t take -ing: <s>I am knowing</s> → I <b>know</b>. <s>I’m wanting</s> → I <b>want</b>.`,
    `Compare: “I <b>live</b> in Rome” (permanent) vs “I<b>’m living</b> in Rome” (for now).`]
},
{ id:'present-perfect', time:'present', aspect:'Perfect', name:'Present perfect',
  formula:`have / has + past participle`,
  sum:`A past action or state that is connected to now.`,
  start:`At some time before now. The exact time is not said.`, end:`The action may be over, but its result or its time period reaches now.`,
  short:`I <b>have finished</b> my work.`,
  marks:[{k:'point',x:26,label:'at some time'},{k:'ref',x:50,label:'result now',lv:1},{k:'link',a:26,b:50}],
  uses:[
    [`A past action with a result now`,`I<b>’ve lost</b> my keys. (I can’t get in.)`],
    [`Life experience, no time given`,`She <b>has been</b> to Japan twice.`],
    [`A state that started in the past and continues`,`We<b>’ve lived</b> here since 2019.`],
    [`Recent news`,`The parcel <b>has</b> just <b>arrived</b>.`],
    [`An unfinished period`,`I<b>’ve had</b> three coffees today.`]],
  ex:[`I <b>have finished</b> the report.`,`He <b>hasn’t called</b> yet.`,`<b>Have</b> you ever <b>eaten</b> sushi?`],
  signals:['just','already','yet','ever','never','for','since','so far','this week'],
  watch:[
    `Never with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.`,
    `<b>for</b> + a length (for two years), <b>since</b> + a starting point (since 2022).`,
    `“She<b>’s been</b> to Paris” (and came back) vs “She<b>’s gone</b> to Paris” (still there).`]
},
{ id:'present-perfect-continuous', time:'present', aspect:'Perfect continuous', name:'Present perfect continuous',
  formula:`have / has + been + verb-ing`,
  sum:`An activity that started in the past and has continued up to now.`,
  start:`In the past.`, end:`Continues up to now. It may go on, or it has only just stopped.`,
  short:`I <b>have been working</b> since 8 a.m.`,
  marks:[{k:'bar',a:20,b:50,fr:1,label:'started earlier, still going'}],
  uses:[
    [`How long, up to now`,`I<b>’ve been waiting</b> for an hour.`],
    [`Just stopped, with a visible result`,`You’re out of breath — <b>have</b> you <b>been running</b>?`],
    [`Repeated recently`,`I<b>’ve been going</b> to the gym a lot lately.`]],
  ex:[`She <b>has been studying</b> since 8 a.m.`,`I <b>haven’t been sleeping</b> well.`,`How long <b>have</b> you <b>been learning</b> English?`],
  signals:['for','since','how long','all day','lately','recently'],
  watch:[
    `Stative verbs take the simple form: <s>I’ve been knowing her</s> → I<b>’ve known</b> her for years.`,
    `How long → continuous: “I<b>’ve been writing</b> emails all morning.” How many → simple: “I<b>’ve written</b> ten emails.”`]
},
/* ============ FUTURE ============ */
{ id:'future-simple', time:'future', aspect:'Simple', name:'Future simple',
  formula:`will + base verb`,
  sum:`A future event seen as one whole: a decision, prediction or promise.`,
  start:`After now.`, end:`Not specified. The event is seen as a whole.`,
  short:`I <b>will work</b> tomorrow.`,
  marks:[{k:'point',x:76,label:'will happen'}],
  uses:[
    [`Decisions made while speaking`,`I<b>’ll get</b> the door.`],
    [`Predictions and beliefs`,`I think she<b>’ll win</b>.`],
    [`Promises, offers, requests`,`I<b>’ll call</b> you tonight. <b>Will</b> you <b>help</b> me?`],
    [`Future facts`,`She<b>’ll be</b> thirty next year.`]],
  ex:[`I <b>will call</b> you tomorrow.`,`It <b>won’t take</b> long.`,`<b>Will</b> they <b>come</b>?`],
  signals:['tomorrow','next week','soon','in 2030','I think','probably'],
  watch:[
    `No <b>will</b> after when / if / until / as soon as: <s>when I will arrive</s> → when I <b>arrive</b>.`,
    `A plan you already have takes <b>be going to</b>: I<b>’m going to visit</b> my parents this weekend.`,
    `<b>Shall</b> for offers with I / we: <b>Shall</b> I open the window?`]
},
{ id:'future-continuous', time:'future', aspect:'Continuous', name:'Future continuous',
  formula:`will + be + verb-ing`,
  sum:`An action that will be in progress at a moment in the future.`,
  start:`Before a moment in the future.`, end:`Not stated — still going on at that moment.`,
  short:`I <b>will be working</b> at 9 p.m. tomorrow.`,
  marks:[{k:'bar',a:62,b:90,fl:1,fr:1,label:'in progress'},{k:'ref',x:76,label:'future moment'}],
  uses:[
    [`In progress at a future time`,`This time tomorrow I<b>’ll be flying</b> to Tokyo.`],
    [`Something that will happen anyway`,`I<b>’ll be seeing</b> Anna at work, so I can tell her.`],
    [`Polite questions about plans`,`<b>Will</b> you <b>be using</b> the car tonight?`]],
  ex:[`At ten I<b>’ll be sitting</b> in the exam.`,`She <b>won’t be joining</b> us.`,`<b>Will</b> you <b>be working</b> late?`],
  signals:['this time tomorrow','at 5 p.m. tomorrow','all day tomorrow','in ten years’ time'],
  watch:[
    `Stative verbs stay simple: <s>I’ll be knowing</s> → I<b>’ll know</b> by then.`,
    `“<b>Will</b> you <b>bring</b> it?” is a request; “<b>Will</b> you <b>be bringing</b> it?” only asks about your plans.`]
},
{ id:'future-perfect', time:'future', aspect:'Perfect', name:'Future perfect',
  formula:`will + have + past participle`,
  sum:`Something that will be complete before a moment in the future.`,
  start:`Any time before a future moment — it may already have started.`, end:`Finished before that future moment.`,
  short:`I <b>will have finished</b> by Friday.`,
  marks:[{k:'point',x:66,label:'done'},{k:'ref',x:86,label:'deadline',lv:1},{k:'link',a:66,b:86}],
  uses:[
    [`Complete before a future deadline`,`By Friday I<b>’ll have finished</b> the report.`],
    [`A state measured at a future point`,`Next month we<b>’ll have been</b> married for ten years.`],
    [`An assumption about now`,`You<b>’ll have heard</b> the news by now.`]],
  ex:[`By 2030 she <b>will have graduated</b>.`,`I <b>won’t have finished</b> by noon.`,`<b>Will</b> you <b>have eaten</b> by eight?`],
  signals:['by tomorrow','by then','by the time','by 2030','in a week’s time'],
  watch:[
    `After <b>by the time</b> use the present, not will: By the time you <b>arrive</b>, I<b>’ll have cooked</b> dinner.`,
    `<b>By</b> Friday = not later than Friday. <b>Until</b> Friday = continuing up to Friday.`]
},
{ id:'future-perfect-continuous', time:'future', aspect:'Perfect continuous', name:'Future perfect continuous',
  formula:`will + have + been + verb-ing`,
  sum:`How long something will have been going on at a moment in the future.`,
  start:`Before a future moment — often already in the past.`, end:`Continues up to that future moment, and may go on.`,
  short:`By June I <b>will have been working</b> here for a year.`,
  marks:[{k:'bar',a:36,b:86,label:'lasting until then'},{k:'ref',x:86,label:'future moment'}],
  uses:[
    [`How long, up to a future moment`,`In June I<b>’ll have been working</b> here for five years.`],
    [`The cause of a future state`,`She’ll be tired — she<b>’ll have been travelling</b> all day.`]],
  ex:[`By six we<b>’ll have been driving</b> for ten hours.`,`He <b>won’t have been waiting</b> long.`,`How long <b>will</b> you <b>have been studying</b> by then?`],
  signals:['for','by then','by the time','by next year'],
  watch:[
    `The rarest of the twelve. It almost always comes with <b>for</b> + a length of time.`,
    `Stative verbs take the future perfect: I<b>’ll have known</b> her for ten years.`]
}];

/* arrow-sketch view: shape, one "write" example, and the bare verb form.
   positions: B = before the past moment, P = past, M = between past and now, N = now, F = future */
export const EXTRA: Readonly<Record<TenseId, TenseExtra>> = {
  'past-simple':                {sk:{k:'down', t:'P'},        write:`I <u>wrote</u> a letter yesterday.`,                       vf:'wrote'},
  'past-continuous':            {sk:{k:'v', t:'P'},           write:`I <u>was writing</u> a letter when you called.`,           vf:'was writing'},
  'past-perfect':               {sk:{k:'diag', a:'B', b:'P'}, write:`I <u>had written</u> the letter before you called.`,       vf:'had written'},
  'past-perfect-continuous':    {sk:{k:'wedge', a:'B', b:'P'},write:`I <u>had been writing</u> for an hour when you called.`,   vf:'had been writing'},
  'present-simple':             {sk:{k:'down', t:'N'},        write:`I <u>write</u> a letter every week.`,                      vf:'write'},
  'present-continuous':         {sk:{k:'v', t:'N'},           write:`I <u>am writing</u> a letter now.`,                        vf:'am writing'},
  'present-perfect':            {sk:{k:'diag', a:'P', b:'N'}, write:`I <u>have written</u> the letter.`,                        vf:'have written'},
  'present-perfect-continuous': {sk:{k:'wedge', a:'P', b:'N'},write:`I <u>have been writing</u> since 9 a.m.`,                  vf:'have been writing'},
  'future-simple':              {sk:{k:'down', t:'F'},        write:`I <u>will write</u> the letter tomorrow.`,                 vf:'will write'},
  'future-continuous':          {sk:{k:'v', t:'F'},           write:`I <u>will be writing</u> at 9 tonight.`,                   vf:'will be writing'},
  'future-perfect':             {sk:{k:'diag', a:'N', b:'F'}, write:`I <u>will have written</u> it by Friday.`,                 vf:'will have written'},
  'future-perfect-continuous':  {sk:{k:'wedge', a:'M', b:'F'},write:`By noon I <u>will have been writing</u> for three hours.`,  vf:'will have been writing'}
};
/** The twelve tenses, past to future, each with what the sketch views add. */
export const T: readonly Tense[] = BASE.map(t => ({...t, ...EXTRA[t.id]}));
/* A plain object, read by key as the page always has: see tenseById. */
export const BY_ID: Readonly<Record<string, Tense>> = Object.fromEntries(T.map(t => [t.id, t]));

export const SHAPES: readonly Shape[] = [
  {aspect:'Simple',             k:'down',  name:'Straight arrow', what:'the whole event, at one moment'},
  {aspect:'Continuous',         k:'v',     name:'V',              what:'in progress around that moment'},
  {aspect:'Perfect',            k:'diag',  name:'Slope',          what:'completed before that moment'},
  {aspect:'Perfect continuous', k:'wedge', name:'Wedge',          what:'going on up to that moment'}
];

/** The tense with this id, if there is one. */
export function tenseById(id: string | null | undefined): Tense | undefined {
  return id === null || id === undefined ? undefined : BY_ID[id];
}

/** The tense at one place in the grid of times and aspects. */
export function tenseAt(tenses: readonly Tense[], time: Time, aspect: Aspect): Tense {
  const t = tenses.find(x => x.time === time && x.aspect === aspect);
  if(!t) throw new Error(`tenses: no ${time} tense with the aspect "${aspect}"`);
  return t;
}
