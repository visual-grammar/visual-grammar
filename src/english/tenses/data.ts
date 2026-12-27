/* English tenses: what the page says, and where each mark of each
   picture sits.

   Every string here is linguistic content. It is authored, constant
   HTML: the <b> and <s> inside it are part of the content and are
   written into the page as they are. Nothing here is computed. */

export type Time = 'past' | 'present' | 'future';
export type Aspect = 'Simple' | 'Continuous' | 'Perfect' | 'Perfect continuous';
export type TenseId = `${Time}-${'simple' | 'continuous' | 'perfect' | 'perfect-continuous'}`;

/** The row a mark's label is written on: 0 or 1 above the axis, 'b' below it. */
export type Level = 0 | 1 | 'b';

/** A thin bar: not limited in time. Both ends fade. */
export interface BandMark { k: 'band'; a: number; b: number; label?: string; lv?: Level }
/** An action that lasts from a to b; fl / fr fade the left / right end. */
export interface BarMark { k: 'bar'; a: number; b: number; fl?: 1; fr?: 1; label?: string; lv?: Level }
/** A hairline over one dot: the dot happens at some time between a and b; the form does
    not say when. fl fades the earlier end; the later end is a tick down to the ring at b. */
export interface SpanMark { k: 'span'; a: number; b: number; fl?: 1 }
/** A dashed arc from a to b: what happened at a matters at b. */
export interface LinkMark { k: 'link'; a: number; b: number }
/** Small dots: the action repeats. */
export interface HabitMark { k: 'habit'; xs: readonly number[] }
/** One complete event. */
export interface PointMark { k: 'point'; x: number; label?: string; lv?: Level }
/** A ring: the moment it is seen from. */
export interface RefMark { k: 'ref'; x: number; label?: string; lv?: Level }

export type Mark = BandMark | BarMark | SpanMark | LinkMark | HabitMark | PointMark | RefMark;
export type MarkKind = Mark['k'];

/** What a tense's card and timeline say. */
export interface Tense {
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
/* ---------- data ---------- */
export const TIME: Readonly<Record<Time, string>> = {past:'Past', present:'Present', future:'Future'};
/** The times in the order the page shows them: the keys of TIME. */
export const TIMES: readonly Time[] = ['past', 'present', 'future'];
export const GROUP_NOTE: Readonly<Record<Time, string>> = {
  past:'Set in a time that is over, or seen from a moment that is over.',
  present:'Connected to now: true now, happening now, or reaching up to now.',
  future:'After now, or seen from a moment that has not come yet.'
};
/* marks: positions 0–100 on the axis, NOW = 50.
   k: band | bar | span | habit | point | ref | link ; lv: 0 / 1 = label row above, 'b' = below */
/** The twelve tenses, past to future. */
export const T: readonly Tense[] = [
/* ============ PAST ============ */
{ id:'past-simple', time:'past', aspect:'Simple', name:'Past simple',
  formula:`verb + -ed (or irregular past form)`,
  sum:`An event, a state or a habit at a past time that is over.`,
  start:`At a definite time in the past.`, end:`Within that past time. It says nothing about now.`,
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
    `After <b>did / didn’t</b> the verb is in its base form: <s>Did you went?</s> → Did you <b>go</b>?`,
    `<b>Be</b> needs no “did”: <b>Were</b> you there? I <b>wasn’t</b> ready.`]
},
{ id:'past-continuous', time:'past', aspect:'Continuous', name:'Past continuous',
  formula:`was / were + verb-ing`,
  sum:`An action already in progress at a moment in the past.`,
  start:`Before a moment in the past.`, end:`Not stated — it was still going on at that moment.`,
  short:`I <b>was working</b> at 9 p.m.`,
  marks:[{k:'bar',a:12,b:40,fl:1,fr:1,label:'in progress'},{k:'ref',x:26,label:'past moment'}],
  uses:[
    [`In progress at a past time`,`At 8 p.m. I <b>was cooking</b>.`],
    [`A long action interrupted by a short one`,`I <b>was walking</b> home when it started to rain.`],
    [`Two actions in progress together`,`While I <b>was cooking</b>, he <b>was setting</b> the table.`],
    [`Setting the scene in a story`,`The sun <b>was shining</b> and people <b>were laughing</b>.`]],
  ex:[`I <b>was sleeping</b> when you called.`,`They <b>weren’t paying</b> attention.`,`What <b>were</b> you <b>doing</b> at nine?`],
  signals:['while','when','as','at 8 o’clock','all evening','at that moment'],
  watch:[
    `The short event often follows <b>when</b>, the long one <b>while</b> or <b>as</b>. But <b>when</b> can begin the long one too: <b>When</b> I <b>was living</b> in Rome, I met her.`,
    `Stative verbs (verbs of state, such as know, like, own) normally stay simple: <s>I was knowing him</s> → I <b>knew</b> him.`]
},
{ id:'past-perfect', time:'past', aspect:'Perfect', name:'Past perfect',
  formula:`had + past participle`,
  sum:`An event or a state before another moment in the past — “the past of the past”.`,
  start:`Before another moment in the past.`, end:`Finished before that moment. A state may last right up to it.`,
  short:`When she arrived, I <b>had</b> already <b>left</b>.`,
  marks:[{k:'span',a:6,b:36,fl:1},{k:'point',x:21,label:'earlier event'},{k:'ref',x:36,label:'past moment',lv:1},{k:'link',a:21,b:36}],
  uses:[
    [`The earlier of two past events`,`The train <b>had left</b> when we arrived.`],
    [`Experience up to a past moment`,`I <b>had</b> never <b>flown</b> before that trip.`],
    [`A state lasting up to a past moment`,`They <b>had known</b> each other for years when they married.`],
    [`Reported speech`,`She said she <b>had seen</b> the film.`],
    [`An unreal past, after if or wish`,`If I <b>had known</b>, I would have come.`]],
  ex:[`They <b>had</b> already <b>eaten</b> when I got home.`,`I <b>hadn’t met</b> him before the party.`,`<b>Had</b> you <b>finished</b> by then?`],
  signals:['before','after','by the time','already','when','for','since','never … before'],
  watch:[
    `It changes the meaning: “When I arrived, she <b>left</b>” (she went after I came) vs “When I arrived, she <b>had left</b>” (she went before I came).`,
    `With <b>before</b> or <b>after</b> the order is already clear, and the past simple is enough: “I <b>locked</b> the door before I <b>left</b>.”`]
},
{ id:'past-perfect-continuous', time:'past', aspect:'Perfect continuous', name:'Past perfect continuous',
  formula:`had + been + verb-ing`,
  sum:`An action that was going on for some time up to a moment in the past.`,
  start:`Before a moment in the past.`, end:`Up to that past moment, or until just before it. It may have gone on after.`,
  short:`I <b>had been working</b> for hours when she called.`,
  marks:[{k:'bar',a:6,b:36,fr:1,label:'lasting until then'},{k:'ref',x:36,label:'past moment'}],
  uses:[
    [`How long, up to a past moment`,`She <b>had been waiting</b> for two hours when the bus came.`],
    [`The cause of a past situation`,`He was tired because he <b>had been working</b> all night.`]],
  ex:[`We <b>had been driving</b> for hours when we stopped.`,`I <b>hadn’t been feeling</b> well.`,`How long <b>had</b> you <b>been waiting</b>?`],
  signals:['for','since','how long','before','until','by the time'],
  watch:[
    `Stative verbs normally take the past perfect: I <b>had known</b> him for years.`,
    `A number or a finished result takes the simple form: “I <b>had written</b> three emails.”`]
},
/* ============ PRESENT ============ */
{ id:'present-simple', time:'present', aspect:'Simple', name:'Present simple',
  formula:`base form (+ -s for he / she / it)`,
  sum:`Habits, facts, permanent situations, and states that hold now. Nothing marks it as temporary.`,
  start:`Not stated. It holds now, and often in general.`, end:`Not stated. Nothing says it will stop.`,
  short:`I <b>work</b> every day.`,
  marks:[{k:'band',a:6,b:94,label:'repeats · not limited in time'},{k:'habit',xs:[12,27,42,58,73,88]}],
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
    `<b>Be</b> is irregular (am / is / are) and needs no “do”: <b>Are</b> you ready?`,
    `Not for a time up to now: <s>I live here since 2019</s> → I<b>’ve lived</b> here since 2019.`]
},
{ id:'present-continuous', time:'present', aspect:'Continuous', name:'Present continuous',
  formula:`am / is / are + verb-ing`,
  sum:`Something happening right now, or temporary around now.`,
  start:`Before now. When is not stated.`, end:`Not finished. Seen as temporary.`,
  short:`I <b>am working</b> right now.`,
  marks:[{k:'bar',a:36,b:64,fl:1,fr:1,label:'in progress'},{k:'ref',x:50}],
  uses:[
    [`Happening at this moment`,`Shh — the baby <b>is sleeping</b>.`],
    [`Temporary situations`,`I<b>’m staying</b> with a friend this week.`],
    [`Changing situations`,`Prices <b>are rising</b>.`],
    [`Arrangements already made, usually with a time (future meaning)`,`I<b>’m meeting</b> Sam at five.`],
    [`Frequent habits, with “always” (often a complaint)`,`He<b>’s always losing</b> his keys.`]],
  ex:[`I <b>am reading</b> a great book.`,`They <b>aren’t listening</b>.`,`<b>Is</b> it <b>raining</b>?`],
  signals:['now','right now','at the moment','currently','today','this week','Look!'],
  watch:[
    `Stative verbs are not normally continuous: <s>I am knowing</s> → I <b>know</b>. <s>This bag is belonging to me</s> → This bag <b>belongs</b> to me.`,
    `Compare: “I <b>live</b> in Rome” (permanent) vs “I<b>’m living</b> in Rome” (for now).`]
},
{ id:'present-perfect', time:'present', aspect:'Perfect', name:'Present perfect',
  formula:`have / has + past participle`,
  sum:`A past action or state that is connected to now.`,
  start:`At some time before now. The exact time is not said.`, end:`The action may be over, but its result or its time period reaches now.`,
  short:`I <b>have finished</b> my work.`,
  marks:[{k:'span',a:20,b:50,fl:1},{k:'point',x:35,label:'at some time'},{k:'ref',x:50},{k:'link',a:35,b:50}],
  uses:[
    [`A past action with a result now`,`I<b>’ve lost</b> my keys. (I can’t get in.)`],
    [`Life experience, no time given`,`She <b>has been</b> to Japan twice.`],
    [`A state that started in the past and continues`,`We<b>’ve had</b> this car since 2019.`],
    [`Recent news`,`The parcel <b>has</b> just <b>arrived</b>.`],
    [`An unfinished period`,`I<b>’ve had</b> three coffees today.`]],
  ex:[`I <b>have finished</b> the report.`,`He <b>hasn’t called</b> yet.`,`<b>Have</b> you ever <b>eaten</b> sushi?`],
  signals:['just','already','yet','ever','never','for','since','so far','this week'],
  watch:[
    `Not with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.`,
    `<b>for</b> + a length (for two years), <b>since</b> + a starting point (since 2022).`,
    `“She<b>’s been</b> to Paris” (and came back) vs “She<b>’s gone</b> to Paris” (not back yet).`,
    `A question with <b>when</b> asks for a finished time: <s>When have you arrived?</s> → When <b>did</b> you <b>arrive</b>?`]
},
{ id:'present-perfect-continuous', time:'present', aspect:'Perfect continuous', name:'Present perfect continuous',
  formula:`have / has + been + verb-ing`,
  sum:`An activity that started in the past and has continued up to now.`,
  start:`In the past.`, end:`Continues up to now. It may go on, or it has only just stopped.`,
  short:`I <b>have been working</b> since 8 a.m.`,
  marks:[{k:'bar',a:20,b:50,fr:1,label:'up to now'},{k:'ref',x:50}],
  uses:[
    [`How long, up to now`,`I<b>’ve been waiting</b> for an hour.`],
    [`Just stopped, with a visible result`,`You’re out of breath — <b>have</b> you <b>been running</b>?`],
    [`Repeated recently`,`I<b>’ve been going</b> to the gym a lot lately.`]],
  ex:[`She <b>has been studying</b> since 8 a.m.`,`I <b>haven’t been sleeping</b> well.`,`How long <b>have</b> you <b>been learning</b> English?`],
  signals:['for','since','how long','all day','lately','recently'],
  watch:[
    `Stative verbs normally take the simple form: <s>I’ve been knowing her</s> → I<b>’ve known</b> her for years.`,
    `How long → usually continuous: “I<b>’ve been writing</b> emails all morning.” How many → simple: “I<b>’ve written</b> ten emails.” With <b>live</b> and <b>work</b>, either: “I<b>’ve lived</b> here for a year.”`]
},
/* ============ FUTURE ============ */
{ id:'future-simple', time:'future', aspect:'Simple', name:'Future simple',
  formula:`will + base form`,
  sum:`A future event seen as one whole: a prediction, a promise, or a decision made while speaking.`,
  start:`After now, often at a stated time.`, end:`Not specified. The event is seen as a whole.`,
  short:`I <b>will work</b> tomorrow.`,
  marks:[{k:'point',x:76,label:'will happen'}],
  uses:[
    [`Decisions made while speaking`,`I<b>’ll get</b> the door.`],
    [`Predictions and beliefs`,`I think she<b>’ll win</b>.`],
    [`Promises, offers, requests`,`I<b>’ll call</b> you tonight. <b>Will</b> you <b>help</b> me?`],
    [`Future facts`,`She<b>’ll be</b> thirty next year.`],
    [`An assumption about now`,`Call her at home. She<b>’ll be</b> back by now.`]],
  ex:[`I <b>will call</b> you tomorrow.`,`It <b>won’t take</b> long.`,`<b>Will</b> they <b>come</b>?`],
  signals:['tomorrow','next week','soon','in 2030','I think','probably'],
  watch:[
    `<b>Will</b> is not normally used in a time or condition clause (after when, if, until, as soon as): <s>when I will arrive</s> → when I <b>arrive</b>.`,
    `A plan already made more often takes <b>be going to</b> or the present continuous: I<b>’m going to visit</b> my parents this weekend. With <b>will</b>, the decision is made while speaking.`,
    `In British English, <b>shall</b> with I / we makes offers and suggestions: <b>Shall</b> I open the window? American English more often says <b>Should</b> I…? or <b>Do you want me to</b>…?`]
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
    `Stative verbs normally stay simple: <s>I’ll be knowing</s> → I<b>’ll know</b> by then.`,
    `“<b>Will</b> you <b>bring</b> it?” is a request; “<b>Will</b> you <b>be bringing</b> it?” only asks about your plans.`]
},
{ id:'future-perfect', time:'future', aspect:'Perfect', name:'Future perfect',
  formula:`will + have + past participle`,
  sum:`An event that will be complete before a moment in the future, or a state that will have lasted up to it.`,
  start:`Any time before a future moment — it may already have started.`, end:`Finished before that future moment. A state may last right up to it.`,
  short:`I <b>will have finished</b> by Friday.`,
  marks:[{k:'span',a:36,b:86,fl:1},{k:'point',x:61,label:'done'},{k:'ref',x:86,label:'future moment',lv:1},{k:'link',a:61,b:86}],
  uses:[
    [`Complete before a future deadline`,`By Friday I<b>’ll have finished</b> the report.`],
    [`A state measured at a future point`,`Next month I<b>’ll have had</b> this job for ten years.`],
    [`An assumption that it has happened by now`,`You<b>’ll have heard</b> the news by now.`]],
  ex:[`By 2030 she <b>will have graduated</b>.`,`I <b>won’t have finished</b> by noon.`,`<b>Will</b> you <b>have eaten</b> by eight?`],
  signals:['by tomorrow','by then','by the time','by 2030','in a week’s time'],
  watch:[
    `After <b>by the time</b> the present is used, not will: By the time you <b>arrive</b>, I<b>’ll have cooked</b> dinner.`,
    `<b>By</b> Friday = not later than Friday. <b>Until</b> Friday = continuing up to Friday.`]
},
{ id:'future-perfect-continuous', time:'future', aspect:'Perfect continuous', name:'Future perfect continuous',
  formula:`will + have + been + verb-ing`,
  sum:`How long something will have been going on at a moment in the future.`,
  start:`Before a future moment — often already in the past.`, end:`Continues up to that future moment, and may go on.`,
  short:`By June I <b>will have been working</b> here for a year.`,
  marks:[{k:'bar',a:36,b:86,fr:1,label:'lasting until then'},{k:'ref',x:86,label:'future moment'}],
  uses:[
    [`How long, up to a future moment`,`In June I<b>’ll have been working</b> here for five years.`],
    [`The cause of a future state`,`She’ll be tired — she<b>’ll have been travelling</b> all day.`]],
  ex:[`By six we<b>’ll have been driving</b> for ten hours.`,`He <b>won’t have been waiting</b> long.`,`How long <b>will</b> you <b>have been studying</b> by then?`],
  signals:['for','by then','by the time','by next year'],
  watch:[
    `It usually comes with <b>for</b> + a length of time.`,
    `Stative verbs normally take the future perfect: I<b>’ll have known</b> her for ten years.`]
}];

/* A plain object, read by key as the page always has: see tenseById. */
export const BY_ID: Readonly<Record<string, Tense>> = Object.fromEntries(T.map(t => [t.id, t]));

/** The tense with this id, if there is one. */
export function tenseById(id: string | null | undefined): Tense | undefined {
  return id === null || id === undefined ? undefined : BY_ID[id];
}
