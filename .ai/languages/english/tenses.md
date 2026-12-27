# English tenses: the brief

Owned by `linguist-english`. Written 2026-12-19 for task 1.1, from the
grammar. The page had been drawn a week before (2026-12-12), with no
brief; it was not the source of what follows, and is reviewed against it
at the end. The general rules are in [../../content.md](../../content.md);
the variety and the terms in [../english.md](../english.md).

Status, 2026-12-27: the page is reviewed: no finding of the linguist is
open, and the owner read the page and found it good (decision #10). They
read the page, not this file. Points the linguist could not confirm are
marked **(unreviewed)** where they stand.

On 2026-12-27 the text above the first review was brought into line with
the last section, § Check against Cambridge and Oxford 2026-12-27. The
owner approved that section's wording, then read the page with it in.

The page as built: its prose in `src/english/tenses.html`; its rules,
examples and marks in `src/english/tenses/data.ts`; its fixed labels in
`markup.ts`; its drawings in `draw.ts`.

## Scope

- **What it covers.** The verb forms English uses for time and aspect,
  set out in the usual model of twelve: three times (past, present,
  future) by four aspects (simple, continuous, perfect, perfect
  continuous). For each form: how it is made (positive, negative,
  question, short forms), what it means, what it is used for, the words
  that often go with it, and the forms it is confused with.
- **Beside the twelve**, because a reader looking up a tense looks for
  them too: *be going to*; the present continuous and the present simple
  for the future; *used to*, *would* and *be used to*; past forms that
  carry no past time (unreal conditions, wishes, politeness, reported
  speech); the present used for past events.
- **Across the forms:** stative verbs; *will* in time and condition
  clauses; the present perfect against the past simple; *for*, *since*,
  *been*, *gone*; the spelling of *-s*, *-ing* and *-ed*; the common
  irregular verbs.
- **Left out**, each a topic of its own or of none: the passive; the
  modal verbs other than *will*, *shall*, *would* and *used to* (*can*
  has one line, with verbs of the senses); conditionals and reported
  speech as systems (only the tense in them is shown); the *-ing* form
  as a noun; phrasal verbs; a full list of irregular verbs.
- **For whom.** A reader who knows some English and wants to see how a
  form works, or to settle a question of usage. Not a course: no order
  of study, no levels, no exercises (decision #11).
- **Variety and register.** Standard English, British and American, each
  named where they differ, neither called wrong. Other standard
  varieties (Australian, Indian, Irish, Scottish and the rest) are not
  described. Where speech and careful writing differ, the page says
  which is which.

## The system

Strictly, an English verb has two tenses, marked on the verb itself:
present (*work, works*) and past (*worked*). Two aspects are built with
auxiliary verbs and can be combined: the perfect (*have* + past
participle) and the continuous, also called progressive (*be* + *-ing*).
The future has no tense of its own; the modal verb *will* is one of
several ways to refer to it.

The model on the page lays this out as a grid. The **time** is the
moment the situation is seen from (the reference time): a past moment,
now, or a future moment. The **aspect** is how the situation is viewed
from there:

| Aspect | Built with | How the situation is viewed | Past | Present | Future |
|---|---|---|---|---|---|
| Simple | the verb alone; *will* | as a whole, not from inside | *worked* | *work(s)* | *will work* |
| Continuous | *be* + *-ing* | in progress at that moment, and limited in time | *was working* | *am working* | *will be working* |
| Perfect | *have* + past participle | before that moment, and seen from it | *had worked* | *have worked* | *will have worked* |
| Perfect continuous | *have been* + *-ing* | in progress over a stretch up to that moment | *had been working* | *have been working* | *will have been working* |

What the model simplifies, and the page must say: only past and present
are tenses in the strict sense; *will* is a modal verb, and English has
other common ways to speak of the future; the twelve leave out *be going
to*, *used to* and *would*; and "simple" does not mean the same in each
time (habit or state in the present, a whole event in the past, a
prediction or an intention in the future).

## The twelve forms

Struck through is the wrong form; the arrow gives the right one.

### Past simple

- **Form.** Regular verbs add *-ed* (*worked*); irregular verbs have their
  own past form (*went*, *saw*). One form for every person, except *be*
  (*was / were*). Negative: *didn't* + base form. Question: *did* +
  subject + base form. *Be* takes no *did*.
- **Meaning.** A situation at a definite past time, stated or understood,
  seen as a whole. It places the situation in the past and says nothing
  about now: it neither links it to now nor says that it has stopped.
- **Uses.**
  - One completed event: *The parcel came on Tuesday.*
  - Events in sequence, as in a story: *He paid, took his bag and left.*
  - A past state: *We lived above a bakery then.*
  - A past habit (also *used to*, *would*): *She walked to school every
    day.*
- **Examples.** *I called the bank this morning* (said in the afternoon).
  *We didn't stay long.* *Did you sleep well?*
- **Signal words.** *yesterday*, *last night*, *ago*, *in 1998*, *on
  Monday*, *when I was ten*, *then*, *the other day*.
- **Traps.**
  - ~~Did you saw it?~~ → *Did you see it?*
  - ~~Where you went?~~ → *Where did you go?*
  - ~~I have seen him last week.~~ → *I saw him last week.*
  - ~~Did you be there?~~ → *Were you there?*

### Past continuous

- **Form.** *was / were* + *-ing*. Negative *wasn't / weren't*; question
  *Was she …?*
- **Meaning.** In progress at a past moment or over a past stretch, seen
  from inside; its start and end are not in view.
- **Uses.**
  - In progress at a past time: *At midnight we were still talking.*
  - The background to a shorter event, which takes the past simple: *She
    was cooking when the lights went out.*
  - Two activities going on together: *While he was driving, I was
    reading the map.*
  - The scene of a story: *Snow was falling and a dog was barking
    somewhere.*
  - A past arrangement: *I was meeting Sam that evening, so I left
    early.*
  - Polite distance: *I was wondering if you could help.*
- **Examples.** *I was having a shower when you called.* *She wasn't
  wearing a coat.* *Was it raining when you left?*
- **Signal words.** *while*, *when*, *as*, *at that moment*, *at eight
  o'clock*, *all evening*, *still*.
- **Traps.**
  - ~~I was knowing the answer.~~ → *I knew the answer.*
  - Not an error but a change of meaning: *When she arrived, we were
    having dinner* (we had started) and *When she arrived, we had
    dinner* (we started then).
  - *When* usually takes the short event and *while* or *as* the long
    one, but *when* can take the long one too: *When I was living in
    Rome, I met her.*

### Past perfect

- **Form.** *had* + past participle, for every person (*she'd gone*).
  Negative *hadn't*; question *Had you …?*
- **Meaning.** A situation before a past moment, seen from that moment.
  An event is over before it; a state may last right up to it.
- **Uses.**
  - The earlier of two past events, where the order matters: *When we
    got to the platform, the train had gone.*
  - Experience up to a past moment: *I had never seen snow until I moved
    to Oslo.*
  - A state lasting up to a past moment: *They had known each other for
    years when they married.*
  - Reported speech, one step back: *He told me he had lost his job.*
  - An unreal past, after *if* and *wish*: *If you had told me, I would
    have helped.* *I wish I had listened.*
- **Examples.** *By the time I found my phone, she had hung up.* *We
  hadn't eaten all day.* *Had you met him before?*
- **Signal words.** *by the time*, *already*, *never … before*, *when*,
  *until*, *by then*, *just*; with a state, *for* and *since*.
- **Traps.**
  - A single past event with no later moment takes the past simple:
    ~~I had visited Rome in 2019.~~ → *I visited Rome in 2019.*
  - Where *before* or *after* already gives the order, the past perfect
    is possible but not needed: *After she left, I locked up* and
    *After she had left, I locked up* are both standard.
  - A change of meaning: *When I arrived, she left* (she went after I
    came); *When I arrived, she had left* (she went before I came).
  - ~~If I would have known~~ → *If I had known.* *Would have* in the
    *if* clause is heard in informal American speech; careful writing
    in both varieties has *had*. **(unreviewed)**

### Past perfect continuous

- **Form.** *had been* + *-ing*. Negative *hadn't been*; question *Had
  you been …?*
- **Meaning.** An activity going on over a stretch up to a past moment,
  or until just before it; it may have gone on after. The focus is on
  how long, or on the activity itself.
- **Uses.**
  - How long, up to a past moment: *She had been living there for ten
    years when the war began.*
  - The cause of a past state, seen in its traces: *His eyes were red;
    he had been crying.*
  - Repeated up to then: *I had been meaning to call her for weeks.*
- **Examples.** *We had been waiting for an hour when the doors opened.*
  *She hadn't been sleeping well.* *How long had they been living
  there?*
- **Signal words.** *for*, *since*, *how long*, *all day*, *all night*,
  *when*, *by the time*.
- **Traps.**
  - ~~I had been knowing her for years.~~ → *I had known her for years.*
  - A number done takes the simple form: ~~She had been writing three
    letters by noon.~~ → *She had written three letters by noon.*

### Present simple

- **Form.** The base form; *-s* or *-es* for *he / she / it* (*works*,
  *watches*, *studies*; *has*, *does*, *goes*). Negative *don't /
  doesn't* + base form; question *do / does* + subject + base form.
  *Be* has *am / is / are* and takes no *do*.
- **Meaning.** A situation not seen as limited in time: true now, and
  often more widely. With a verb of action, a habit; with a verb of
  state, the state now; also what is generally true. Apart from that, it
  refers to the future in timetables and in time clauses, and to the
  past in stories.
- **Uses.**
  - Habits: *He cycles to work.*
  - Permanent situations: *They live near the sea.*
  - General truths: *Ice floats.*
  - States now: *I don't understand.* *This coat feels heavy.*
  - Timetables, for the future: *The film starts at eight.*
  - The future, in time and condition clauses: *Tell me when she
    arrives.*
  - Commentary and instructions: *He passes to Silva, and Silva
    shoots …* *You turn left at the lights.* (Left off the page, to keep
    the card short.)
  - Stories told in the present, and headlines: *So she looks at me and
    says …* *Storm hits coast.*
  - Doing a thing by saying it: *I promise.* *I agree.*
- **Examples.** *My sister teaches music.* *He doesn't eat meat.* *Do you
  need a hand?*
- **Signal words.** *always*, *usually*, *often*, *sometimes*, *rarely*,
  *never*, *every day*, *on Mondays*, *once a week*.
- **Traps.**
  - ~~She work here.~~ → *She works here.*
  - ~~Does he plays?~~ → *Does he play?*
  - ~~Look, it rains.~~ → *Look, it's raining.*
  - ~~I live here since 2019.~~ → *I've lived here since 2019.*
  - ~~I am agree.~~ → *I agree.*

### Present continuous

- **Form.** *am / is / are* + *-ing*; short forms *I'm*, *she's*,
  *they're*; negative *isn't / aren't*, *I'm not*; question *Are you
  …?*
- **Meaning.** In progress at or around now, and seen as temporary. It
  need not be going on at the very moment of speaking.
- **Uses.**
  - At this moment: *Hang on, I'm talking to someone.*
  - Around now, for a while: *We're renting a flat until the house is
    ready.*
  - A change in progress: *The days are getting shorter.*
  - An arrangement for the future: *We're flying to Lisbon on Friday.*
  - A frequent habit, with *always*, often as a complaint: *You're
    always interrupting me.*
- **Examples.** *The kettle is boiling.* *They aren't answering.* *Are
  you waiting for someone?*
- **Signal words.** *now*, *right now*, *at the moment*, *currently*,
  *these days*, *this week*, *still*, *Look!*, *Listen!*
- **Traps.**
  - ~~I'm knowing the answer.~~ → *I know the answer.*
  - ~~This bag is belonging to me.~~ → *This bag belongs to me.*
  - ~~I'm coming from Spain~~ (meaning where I was born) → *I come from
    Spain.*
  - ~~I'm waiting for an hour.~~ → *I've been waiting for an hour.*

### Present perfect

- **Form.** *have / has* + past participle; short forms *I've*, *she's*;
  negative *haven't / hasn't*; question *Have you …?*
- **Meaning.** A past situation seen from now, inside a stretch of time
  that reaches now. No finished time is named.
- **Uses.**
  - A result now: *Someone has taken my bike.*
  - Experience up to now: *Have you ever ridden a camel?* *I've read it
    three times.*
  - A state lasting up to now: *We've known each other since school.*
  - News, a recent event: *The council has closed the bridge.* *I've
    just seen Tom.*
  - A period not yet over: *It's rained every day this week.*
  - Done before a future event, in a time clause: *Call me when you've
    finished.*
- **Examples.** *She has moved to Leeds.* *I haven't decided yet.* *Has
  anyone seen my glasses?*
- **Signal words.** *just*, *already*, *yet*, *ever*, *never*, *before*,
  *so far*, *recently*, *lately*, *since*; and *for*, *today*, *this
  week* while the time still reaches now.
- **Traps.**
  - ~~I have finished it yesterday.~~ → *I finished it yesterday.*
  - ~~When have you arrived?~~ → *When did you arrive?*
  - ~~I am here since Monday.~~ → *I have been here since Monday.*
  - *She's been to Paris* (she went and is back) is not *She's gone to
    Paris* (she is there, or on her way).
- **Varieties.** American English often has the past simple where
  British English has the present perfect, above all with *just*,
  *already*, *yet* and for news: *Did you eat yet?* *I just saw Tom.*
  Both are standard. *Have got* for possession is used in both;
  *have gotten* (obtained, become) is the usual American form.

### Present perfect continuous

- **Form.** *have / has been* + *-ing*.
- **Meaning.** An activity in progress over a stretch up to now. It may
  go on, or it may have only just stopped. The focus is on how long, or
  on the activity and its traces.
- **Uses.**
  - How long, up to now: *He's been working here since March.*
  - A recent activity, seen in its traces: *Your hands are black. Have
    you been fixing the bike?*
  - Repeated over a recent stretch: *She's been calling me every night.*
  - Temporary, beside the simple form for what lasts: *I've been staying
    with my parents*, but *I've lived here all my life*. With *live* and
    *work*, how long takes either form: *I've lived here for a year*,
    *I've been living here for a year*.
- **Examples.** *It's been snowing since lunchtime.* *We haven't been
  talking much lately.* *What have you been doing?*
- **Signal words.** *for*, *since*, *how long*, *all day*, *all morning*,
  *lately*, *recently*.
- **Traps.**
  - ~~I've been knowing her since 2010.~~ → *I've known her since 2010.*
  - ~~I've been drinking three coffees.~~ → *I've had three coffees.* How
    many takes the simple form; how long, usually the continuous.
  - ~~I'm working here since May.~~ → *I've been working here since May.*

### Future simple (*will*)

- **Form.** *will* + base form; short form *'ll*; negative *won't*;
  question *Will you …?* *Shall* with *I* and *we*: in British English
  for offers and suggestions (*Shall I …?*, *Shall we …?*), and in
  statements formal or old-fashioned; rare in American English, which
  says *Should I …?* or *Do you want me to …?*
- **Meaning.** A future situation seen as a whole: what the speaker
  predicts, or what the speaker wills (a decision made while speaking,
  an offer, a promise, a refusal, a request).
- **Uses.**
  - Prediction: *You'll love this film.* *It'll probably rain.*
  - A decision made while speaking: *It's cold. I'll close the window.*
  - Offers, promises, refusals: *I'll carry that for you.* *I won't tell
    anyone.* *The car won't start.* (Refusals are left off the page, to
    keep the card short.)
  - Requests: *Will you pass the salt?*
  - Future facts: *The shop will be closed on Monday.*
  - An assumption about now: *Call her at home. She'll be back by now.*
    *That'll be the delivery.* (This use, and the future perfect's like
    it, may be more usual in British English **(unreviewed)**; the page
    does not say so.)
- **Examples.** *I'm sure you'll find it.* *They won't mind.* *Will it be
  ready by five?*
- **Signal words.** *tomorrow*, *next week*, *soon*, *later*, *one day*,
  *in 2030*, *I think*, *I'm sure*, *probably*, *perhaps*.
- **Traps.**
  - ~~I'll call you when I will get there.~~ → *I'll call you when I get
    there.* *Will* is not normally used in a time or condition clause;
    where it stays is below.
  - ~~Will I open the window?~~ (an offer) → *Shall I open the window?*
    (British); *Should I open the window?* or *Do you want me to open
    the window?* (both varieties).
  - ~~She wills come.~~ → *She will come.* ~~I will to go.~~ → *I will
    go.*
  - Not an error but a different meaning: a plan already made more often
    takes *be going to* or the present continuous (*I'm seeing my aunt
    on Saturday*); *will* says the decision is made now.

### Future continuous

- **Form.** *will be* + *-ing*.
- **Meaning.** In progress at a future moment; or a future event that
  will happen in the normal course of things, with no decision in view.
- **Uses.**
  - In progress at a future time: *Don't call at seven: we'll be
    eating.*
  - In the normal course of things: *I'll be driving past your house
    anyway, so I can drop it off.*
  - A polite question about plans: *Will you be needing the room after
    lunch?*
  - An assumption about now: *They'll be landing about now.*
- **Examples.** *This time next week I'll be lying on a beach.* *She
  won't be coming to the meeting.* *Will you be driving or taking the
  train?*
- **Signal words.** *this time tomorrow*, *this time next week*, *at six
  tomorrow*, *all day tomorrow*, *when you arrive*.
- **Traps.**
  - ~~I'll be knowing the results tomorrow.~~ → *I'll know the results
    tomorrow.*
  - *Will you help me?* is a request; *Will you be helping …?* asks only
    about plans.

### Future perfect

- **Form.** *will have* + past participle.
- **Meaning.** A situation before a future moment, seen from that moment.
  An event is complete before it, and may already be complete now; a
  state may last right up to it.
- **Uses.**
  - Complete by a future time: *By the end of the month we'll have paid
    off the loan.*
  - A state up to a future time: *Next month I'll have had this job for
    ten years.*
  - An assumption that it has happened by now: *Don't worry, he'll have
    found the address.* *You'll have heard the news by now.*
- **Examples.** *The film will have started by the time we get there.*
  *I won't have finished by Monday.* *Will they have left by then?*
- **Signal words.** *by Friday*, *by then*, *by the time*, *by 2030*,
  *before*, *in two weeks' time*.
- **Traps.**
  - ~~By the time you will come, we'll have eaten.~~ → *By the time you
    come, we'll have eaten.*
  - ~~I'll have finished until Friday.~~ → *I'll have finished by
    Friday.*

### Future perfect continuous

- **Form.** *will have been* + *-ing*.
- **Meaning.** An activity going on over a stretch up to a future moment;
  the focus is on how long. It often began before now, and may go on
  after that moment.
- **Uses.**
  - How long, up to a future time: *In June I'll have been teaching for
    twenty years.*
  - The cause of a future state: *They'll be exhausted: they'll have
    been walking all day.*
  - An assumption about how long, up to now: *She'll have been waiting
    for ages.*
- **Examples.** *By midnight we'll have been driving for nine hours.*
  *He won't have been working there long.* *How long will you have been
  living abroad by then?*
- **Signal words.** *for* + a length of time, *by then*, *by the time*,
  *how long*.
- **Traps.**
  - ~~I'll have been knowing him for ten years.~~ → *I'll have known him
    for ten years.*
- **Note.** It usually comes with *for* + a length of time. That it is
  the least common of the twelve was taken out on 2026-12-27: no source
  counts it.

## Beside the twelve

### *be going to*

- **Form.** *am / is / are going to* + base form. In speech often
  *gonna*, which careful writing does not use.
- **Meaning.** A future seen from now: an intention already formed, or a
  prediction from what can be seen now.
- **Examples.** *We're going to repaint the kitchen.* *Careful, that
  glass is going to fall.* *Are you going to tell him?*
- **Not an error but a difference:** *I'll get some milk* (deciding now)
  and *I'm going to get some milk* (decided before).

### The present for the future

- The present continuous for an arrangement, usually with a time: *I'm
  seeing the dentist on Thursday.*
- The present simple for a timetable: *The bus leaves at ten past six.*
  And in time and condition clauses (below).

### *used to*, *would*, *be used to*

- *used to* + base form: past habits and past states that are no longer
  so: *I used to play the violin.* *There used to be a bakery here.*
- *would* + base form: repeated past actions, not states, once the past
  time is clear: *Every summer we would rent a boat.* *As children we
  would play outside for hours.* With no past time in view, *we would
  play* reads as a conditional.
- Negative and question: *didn't use to*, *Did you use to …?* in careful
  writing. *Didn't used to* is common and sounds the same, but many call
  it a mistake. *Used not to* is formal British English.
- *be used to* + noun or *-ing*: accustomed to. *get used to*: becoming
  accustomed. *She's used to working nights.* *I'm used to the noise.*
- Traps:
  - ~~As a child I would have a dog.~~ (a state) → *As a child I used to
    have a dog.*
  - ~~I use to walk to work.~~ (meaning in the past) → *I used to walk to
    work.*
  - ~~I'm used to work late.~~ → *I'm used to working late.*

### Past forms with no past time

- Unreal conditions, about now: *If I had a car, I'd drive.* With *be*,
  careful writing has *were* for every person (*If I were you*); *was*
  is common in speech.
- Wishes: *I wish I knew her number* (now); *I wish I'd known* (then).
- Politeness: *I wondered if you were free.* *I was hoping to ask you
  something.*
- Reported speech often moves one step back (*"I'm tired" → She said she
  was tired*). When it is still true, the tense may stay: *She said
  she's tired.*

### The present for past events

Stories, jokes and summaries told in the present (*So I walk in and he
says …*), and headlines (*Storm hits coast*).

## Exceptions and traps across the forms

### Stative verbs

Verbs of state, not of action, are not normally used in the continuous,
even for "right now". By meaning:

- Thinking and knowing: *know, believe, understand, realise, remember,
  mean, suppose*.
- Feeling and wanting: *like, love, hate, want, need, prefer, wish*.
- Senses and seeming: *see, hear, smell, taste, seem, appear, sound*.
- Having and containing: *have, own, belong, contain, consist, cost*.

For what is seen or heard now, *can* is usual: *I can hear a train.*

Many have a second, active meaning, which takes the continuous freely:
*think* (opinion / considering), *have* (own / eat, take), *see*
(understand / meet), *taste* and *smell* (quality / trying), *feel*,
*look*, *weigh*, *expect*, *be* (character / behaviour now). Of how a
person is, *feel* takes either form with one meaning: *I feel ill*, *I'm
feeling ill* (left off the page, to keep it short).

In speech, verbs of feeling and wanting do take the continuous for a
feeling that is new, growing or for now: *I'm loving this weather.*
*I've been wanting to tell you.* In British speech, *Are you wanting
…?* is a polite question **(unreviewed)**. Some varieties, Indian
English among them, use the continuous with these verbs more widely;
that is outside the page's scope.

### *will* in time and condition clauses

- After *when, if, unless, until, before, after, as soon as, once, by
  the time, in case*, the present normally carries the future: *I'll
  call you when I get there.* The present perfect says it is done first:
  *I'll wait until she has finished.*
- *Will* stays when the clause is a question or a reported question:
  *I don't know when he'll be back.*
- *Will* stays after *if* when it means "be willing" or "insist": *If
  you'll take a seat, the doctor will see you soon.*
- *Will* stays after *if* when the clause names a result of the other
  clause, not a condition that comes before it: *If it'll help, I'll
  drive.*

### Present perfect or past simple

- The past simple goes with a finished time; the present perfect with a
  time that reaches now, or with no time.
- *Today*, *this morning*, *this week*: the present perfect while the
  period runs and the event could still happen (*I've seen her twice
  this morning*, said at eleven); the past simple for an event at a
  point now over (*I saw her this morning*, said in the afternoon), or
  when the period counts as over (*I didn't see her today*, said in the
  evening).
- *For* goes with both: *I've lived here for a year* (and still do);
  *I lived there for a year* (and no longer do).
- A question with *when* asks for a finished time and takes the past
  simple.
- News first in the present perfect, details after in the past simple:
  *I've bought a car!* *Where did you buy it?* (British; American
  English often has the past simple for both. **(unreviewed)**)

### *for*, *since*, *ago*

- *for* + a length of time, often with the perfect but with any tense
  (*I'm staying for a week*); *since* + a starting point; *ago* after a
  length, with the past simple: *two years ago*.
- ~~since two years~~ → *for two years*.

### *been* and *gone*

- *has been to*: went and is back. *has gone to*: went and is not back
  yet; the person may be there, or on the way.
- In American English *gone* also appears for repeated visits: *I've
  gone there many times.* **(unreviewed)**

### Spelling of the endings

- *-s*: *-es* after *s, z, sh, ch, x*, and in *goes*, *does*, *echoes*,
  but not after every *o* (*videos*); consonant + *y* becomes *-ies*
  (*studies*); vowel + *y* keeps it (*plays*).
- *-ing*: a silent *e* drops (*making*), but not in *dyeing*, nor an *e*
  that is not silent (*being*, *seeing*); *ie* becomes *y* (*lying*,
  *dying*); a final consonant doubles after one vowel letter in a
  stressed last syllable (*running*, *beginning*), not otherwise
  (*visiting*, *raining*); *w*, *x* and *y* never double (*showing*,
  *fixing*, *playing*).
- *-ed*: after *e*, add *d* (*loved*); consonant + *y* becomes *-ied*
  (*tried*); vowel + *y* keeps it (*played*), except *paid*, *said*,
  *laid*; doubling as for *-ing* (*stopped*, *planned*, *preferred*).
- British English doubles a final *l* after one vowel even in an
  unstressed syllable (*travelled*, *travelling*, *cancelled*); American
  English does not (*traveled*, *traveling*, *canceled*).
- The sound of *-ed*: /ɪd/ after /t/ and /d/ (*wanted*, *needed*); /t/
  after other voiceless sounds (*worked*, *washed*); /d/ after other
  voiced sounds (*played*, *opened*).

### Irregular verbs

- The past simple uses the second form, every perfect the third (the
  past participle); after *did*, the base form.
- British and American: the past participle of *get* is *got* in British
  English; in American English usually *gotten*, with *got* kept in *have
  got* for possession. *Learnt / learned*, *dreamt / dreamed*, *burnt /
  burned*, *spelt / spelled*: British has both, American mostly the
  *-ed* form. The page has these in one line, without *dreamt*.

## What a drawing of each form may claim

For the designer. A hard end says the action ended there; a fading end
says the edge is not stated; a dot at a place on the line says the time
is fixed; a ring is the reference moment.

| Form | Drawn as | Start | End | Reference moment |
|---|---|---|---|---|
| Past simple | one event (or a state or habit) | at a known past time | within that past time; nothing about now | none needed |
| Past continuous | a stretch around a past moment | not stated | not stated | a ring at the past moment (a time or an event) |
| Past perfect | an event before a past moment | before it; the time need not be known | before it; a state may last right up to it | a ring at the past moment |
| Past perfect continuous | a stretch up to a past moment | stated by *for* / *since*, or not | at or just before the ring; may go on | a ring at the past moment |
| Present simple | true now, and often more widely; repeats for a habit | not stated | not stated | now |
| Present continuous | a stretch around now | not stated | not stated; temporary | now |
| Present perfect | an event or state in a stretch reaching now | the time is not said | its result or its period reaches now | now |
| Present perfect continuous | a stretch up to now | stated or not | at now or just before; may go on | now |
| Future simple | one event after now | after now, often at a stated time | not stated | none needed |
| Future continuous | a stretch around a future moment | not stated | not stated | a ring at the future moment |
| Future perfect | an event before a future moment | the time is not said; may be before now | before the ring; a state may last right up to it | a ring at the future moment |
| Future perfect continuous | a stretch up to a future moment | often before now | at the ring; may go on | a ring at the future moment |

## Terms

As in [../english.md](../english.md) § The terms, each used one way on
the page:

- **tense**: any of the twelve forms in the model; strictly, past and
  present only. **time**: past, present, future, the moment a form is
  seen from. **aspect**: how the situation is viewed from there.
- **simple, continuous, perfect, perfect continuous**: the four
  aspects. "Progressive" is the other name for continuous.
- **base form**: the verb with no ending (*work*, *go*, *be*). The page
  should not also say "base verb".
- **past participle** (p.p.): *worked*, *gone*, *seen*. **-ing form**,
  also present participle: *working*.
- **auxiliary verb**: *be*, *have*, *do*, *will*; the page's "helpers".
  **modal verb**: *will*, *shall*, *would*.
- **stative verb**: a verb of state, explained where it first appears.
  The opposite, a verb of action.
- **reference time**: the page's "that moment".
- **signal words**: words that often go with a form; a tendency, never
  a rule.
- **unreal past**: a past form with no past time. Not "second" or
  "third conditional", which are terms of courses and are not
  explained on the page.

## Simplifications, and where the page says them

1. Twelve tenses, where English has two tenses, two aspects and a modal
   verb: the page's foot says so; the lead should point to it.
2. "Future simple" for *will* + base form: the note on four ways of
   speaking of the future says that *will* is one choice among several.
3. A picture per form shows its central use; other uses would be drawn
   otherwise (the present perfect for a state up to now would be a bar).
4. Signal words are tendencies.
5. Stative verbs are a matter of meaning, not of the verb: the note on
   verbs with two meanings says so.

## Sources

Consulted, never copied: no sentence, table or example here comes from
any of them. They were consulted from what the linguist knows of them;
no copy was opened page by page in this session, so no page is cited.

- Michael Swan, *Practical English Usage*, 4th edition, Oxford
  University Press, 2016.
- Rodney Huddleston and Geoffrey K. Pullum, *The Cambridge Grammar of
  the English Language*, Cambridge University Press, 2002.
- Randolph Quirk, Sidney Greenbaum, Geoffrey Leech and Jan Svartvik,
  *A Comprehensive Grammar of the English Language*, Longman, 1985.
- Douglas Biber, Stig Johansson, Geoffrey Leech, Susan Conrad and
  Edward Finegan, *Longman Grammar of Spoken and Written English*,
  Longman, 1999: frequencies, British and American.
- Geoffrey Leech, *Meaning and the English Verb*, 3rd edition, Longman,
  2004.
- Ronald Carter and Michael McCarthy, *Cambridge Grammar of English*,
  Cambridge University Press, 2006: spoken usage.
- Dictionaries: the Oxford Learner's Dictionaries, the Cambridge
  Dictionary, Merriam-Webster.

Checked on the web on 2026-12-19: the usage notes on *didn't use to* /
*didn't used to* (Merriam-Webster, Dictionary.com, Wiktionary); *Shall
I …?* in British and American English (British Council, LearnEnglish).
On 2026-12-27 the page was checked against Cambridge and Oxford: what was
read, and how, is in the last section.

## Questions for the owner

All three answered by the owner on 2026-12-19, each with the
recommendation (Q48, Q49, Q50 in [../../questions.md](../../questions.md)).

1. **Other varieties.** The page describes British and American
   English only, and says nothing of Indian English and others where
   they differ (stative verbs in the continuous, for one). Recommended:
   keep it so, and say so in the scope, as above. Or: one line on the
   page naming the difference.
2. **Conditionals, wishes, reported speech.** The page shows only the
   tense in them, where a past form carries no past time. Recommended:
   keep it so; a full treatment would be a topic of its own, which is a
   new input. Or: widen this page.
3. **Irregular verbs.** Recommended: keep the twenty common verbs, and
   add one line for the British and American forms (*got / gotten*;
   *learnt / learned* and the like). Or: a full table.

## Decided here

Small and reversible, for the owner to overturn; `/land-task` copies
them to the task's notes.

- The page's examples that the review below passes are adopted into
  this brief as they stand; the examples above are for new text.
- Punctuation stays as it is, which is already the British kind: double
  quotation marks, and a full stop inside them only when it belongs to
  the quoted sentence. Times stay as *6:40* and *9 p.m.*, both current
  in British print.
- The examples on the page lean British in their words (*parcel*,
  *cinema*, *film*), as the site's prose is British; American readers
  know the words, so they stay.
- The card heading "Watch out" stays, as content.md names it; "Use it
  for" becomes "Used for" (finding 24).

## Review 2026-12-19

By `linguist-english`, against this brief and against the language.

**Read:** every sentence of `src/english/tenses.html`; every line of
`data.ts`, `markup.ts`, `draw.ts`, `page.ts` and `tenses.ts` under
`src/english/`. **Seen:** the page as rendered, in eight pictures from
top to bottom at 1440 px, light theme, shell hidden, taken 2026-12-19.
**Not seen:** the "Arrow sketch" and "Patterns" views (the pictures
taken for them show the Timeline view), so their marks are judged from
`draw.ts`; the dark theme; narrow widths; the tooltip, whose text is the
start and end data, read above. The originality of the "Arrow sketch"
layout is for another review; its words and marks are here.

Findings, most serious first. Each gives the place, why, and the exact
replacement for `frontend`; a mark goes to `designer` first. "Now" is the
text as it stands in the source; "New" replaces it.

### A. Rules that are wrong or overstated

**1. *Will* after *when* and *if*: the exceptions are missing.** Exceptions
→ "No “will” after when, if, until"; and the future simple card, Watch
out, first line. The heading and the card say no *will* after *when* or
*if* at all. *Will* is normal when the clause is a question or a
reported question (*I don't know when she'll be back*), and after *if*
when it means "be willing". A reader who follows the page will correct
right sentences. In `tenses.html`, after the line "Applies after", add:

```
<li><strong>Will stays</strong> when the clause is a question or a reported question: I don’t know when she<b>’ll be</b> back. It stays after <b>if</b> when it means “be willing”: If you<b>’ll wait</b> here, I’ll get her.</li>
```

In `data.ts`, `future-simple`, `watch[0]`:

```
Now: No <b>will</b> after when / if / until / as soon as: <s>when I will arrive</s> → when I <b>arrive</b>.
New: No <b>will</b> in a time or condition clause (after when, if, until, as soon as): <s>when I will arrive</s> → when I <b>arrive</b>.
```

**2. Present simple: the summary leaves out states now.** Present simple
card, summary, Starts and Ends. "True in general, not only now" and "No
end in view" exclude the present simple for a state that holds now (*I
want a coffee*, *It tastes great*), which the page's own stative note
relies on ("even when the meaning is right now"). `data.ts`,
`present-simple`:

```
sum   Now: Habits, facts and permanent situations — true in general, not only now.
      New: Habits, facts, permanent situations, and states that hold now. Nothing marks it as temporary.
start Now: No particular start. It is true in general.
      New: Not stated. It holds now, and often in general.
end   Now: No end in view. It stays true.
      New: Not stated. Nothing says it will stop.
```

**3. Stative verbs: a struck-through form that is in use.** Present
continuous card, Watch out, first line; and Exceptions → "Stative verbs:
no -ing". *I'm wanting* is struck through as wrong, but the continuous
of *want* is used (*I've been wanting to tell you*; *Are you wanting a
table?* in British speech), and *I'm loving it* is common. The heading
"no -ing" contradicts the note's own "normally" and the "Verbs with two
lives" note. `data.ts`, `present-continuous`, `watch[0]`:

```
Now: Stative verbs don’t take -ing: <s>I am knowing</s> → I <b>know</b>. <s>I’m wanting</s> → I <b>want</b>.
New: Stative verbs are not normally continuous: <s>I am knowing</s> → I <b>know</b>. <s>This bag is belonging to me</s> → This bag <b>belongs</b> to me.
```

In `tenses.html`:

```
Now: <h3>Stative verbs: no -ing</h3>
New: <h3>Stative verbs: normally no -ing</h3>
```

and after the line "I’ve been knowing her for years", add:

```
<li>In speech, some verbs of feeling and wanting do take -ing, for a feeling that is new, growing or for now: I<b>’m loving</b> this weather. I<b>’ve been wanting</b> to tell you.</li>
```

**4. *For*, *today* and *this week* are given to the present perfect
alone.** Exceptions → "Present perfect or past simple?", the two "Use
with" lines. All three go with the past simple too (*I lived there for
a year*; *I saw her today*). Given to one form only, they lead to the
error ~~I have lived there for a year, then I moved~~ → *I lived there
for a year, then I moved.* `tenses.html`:

```
Now: <p>Use with: yesterday, last week, in 2019, two days ago, when I was young.</p>
New: <p>Goes with: yesterday, last week, in 2019, two days ago, when I was young.</p>
Now: <p>Use with: just, already, yet, ever, never, so far, today, this week, since, for.</p>
New: <p>Goes with: just, already, yet, ever, never, so far, since. <b>For</b>, <b>today</b> and <b>this week</b> go with both forms: the present perfect while the time runs up to now (I<b>’ve lived</b> here for a year), the past simple once it is over (I <b>lived</b> there for a year).</p>
```

**5. Reported speech: the shift back is given as a rule.** Exceptions →
"When the tense isn’t about time", fourth line. Speakers and writers
keep the tense when the report is still true (*She said she's tired*);
the page states the school rule as grammar. `tenses.html`:

```
Now: <li><strong>Reported speech</strong> moves one step back: “I<b>’m</b> tired” → She said she <b>was</b> tired.</li>
New: <li><strong>Reported speech</strong> often moves one step back: “I<b>’m</b> tired” → She said she <b>was</b> tired. If it is still true, the tense can stay: She said she<b>’s</b> tired.</li>
```

**6. Past simple: "a finished action" and "completely finished".** Past
simple card, summary and Ends. The card's own uses include states and
habits (*I loved that house*), and the past simple does not say that a
state has stopped (*I met her in Lyon; she was a nurse*). `data.ts`,
`past-simple`:

```
sum Now: A finished action at a known time in the past.
    New: An event, a state or a habit at a past time that is over.
end Now: Completely finished in the past. No link to now.
    New: Within that past time. It says nothing about now.
```

**7. *When* and *while*: a tendency given as a rule.** Past continuous
card, Watch out, first line. *When* can introduce the long action
(*When I was living in Rome, …*) and *while* can take the past simple.
`data.ts`, `past-continuous`, `watch[0]`:

```
Now: <b>When</b> + past simple for the short event, <b>while</b> + past continuous for the long one.
New: The short event often follows <b>when</b>, the long one <b>while</b> or <b>as</b>. But <b>when</b> can begin the long one too: <b>When</b> I <b>was living</b> in Rome, I met her.
```

### B. Marks that say more than the grammar (to `designer`, then `frontend`)

**8. The straight arrow says "at one moment"; the present simple is not
one moment.** "Arrow sketch" legend and the "Patterns" rows; and the
present simple's sketch, one arrow down at "present" above *I write a
letter every week*. The present simple is a habit, a fact or a state; a
single event at now is the one thing it rarely means. Judged from
`draw.ts` and `data.ts`, not seen. `data.ts`, `SHAPES[0].what` (and the
same line in design.md § Drawing vocabularies):

```
Now: what:'the whole event, at one moment'
New: what:'the action as a whole'
```

and for `designer`: draw the present simple so that it repeats (several
short arrows about "present", say), or say beside it that the arrow
stands for a habit. The caption of that view calls every tense "an
arrow"; the wedge is not one:

```
Now: Each tense as an arrow on a past – present – future line
New: Each tense as a shape on a past – present – future line
```

**9. The present perfect continuous is labelled "still going".** Its
timeline label. Its own Ends says "or it has only just stopped", and its
second use is exactly that (*have you been running?*). `data.ts`,
`present-perfect-continuous`, `marks`:

```
Now: label:'started earlier, still going'
New: label:'up to now'
```

**10. Fading and hard ends that disagree with the words.** A hard end
says the action ended there; a fading end, that the edge is not stated.

Present continuous: the start is not stated, but the bar's left end is
hard; and "A little before now" is wrong for *I'm writing a book*, begun
months ago. `data.ts`, `present-continuous`:

```
marks Now: {k:'bar',a:37,b:60,fr:1,label:'in progress'}
      New: {k:'bar',a:37,b:60,fl:1,fr:1,label:'in progress'}
start Now: A little before now.
      New: Before now. When is not stated.
end   Now: Not finished yet — but expected to end.
      New: Not finished. Seen as temporary.
```

Future perfect continuous: Ends says "and may go on", but the bar stops
hard at the ring. `future-perfect-continuous`, `marks`:

```
Now: {k:'bar',a:36,b:86,label:'lasting until then'}
New: {k:'bar',a:36,b:86,fr:1,label:'lasting until then'}
```

Past perfect continuous: the same, and its Ends overstates.
`past-perfect-continuous`:

```
marks Now: {k:'bar',a:9,b:36,label:'lasting until then'}
      New: {k:'bar',a:9,b:36,fr:1,label:'lasting until then'}
end   Now: Continued right up to that past moment.
      New: Up to that past moment, or until just before it. It may have gone on after.
```

**11. The past continuous is drawn with a "short event".** Its timeline:
a large dot labelled "short event" on the bar. The form needs no
interrupting event (its own overview example is *at 9 p.m.*), and the
future continuous draws the same idea as a ring. `past-continuous`,
`marks`:

```
Now: {k:'point',x:26,big:1,label:'short event'}
New: {k:'ref',x:26,label:'past moment'}
```

**12. The pale bar is not in the legend.** Timeline legend. The present
simple is drawn as a pale bar with fading ends, which the legend does
not name; read by the legend, it says "an action that lasts, not
finished". For `designer`, a legend entry worded:

```
<b>Pale bar</b> — true in general, not only now
```

**13. Dots pinned to a place where the time is not said.** Present
perfect and future perfect timelines. A dot at a place on the line says
the time is known; the present perfect's own Starts says "the exact time
is not said", and the future perfect's that it "may already" be done.
For `designer`: show "at some time in this stretch" (the dot on a pale
stretch reaching to the ring, say). No replacement text; the labels
stand.

### C. Examples

**14. An example that breaks the page's own rule, for British
readers.** Exceptions → "Present perfect or past simple?", past simple
side. *Maybe I found them since* puts the past simple with *since*, a
time up to now, in the very note that says this needs the present
perfect. `tenses.html`:

```
Now: <span>(A finished moment. Maybe I found them since.)</span>
New: <span>(A finished time. I may have found them since.)</span>
```

**15. Past perfect examples with *before*, where the past simple does as
well.** The overview row, the card's positive example and the arrow
sketch's box. The page itself says that with *before* the order is clear
without it, so these show nothing the past simple would not. `data.ts`:

```
past-perfect short Now: I <b>had left</b> before she arrived.
                   New: When she arrived, I <b>had</b> already <b>left</b>.
past-perfect ex[0] Now: They <b>had eaten</b> before I got home.
                   New: They <b>had</b> already <b>eaten</b> when I got home.
EXTRA past-perfect write Now: I <u>had written</u> the letter before you called.
                         New: I <u>had</u> already <u>written</u> the letter when you called.
```

**16. A state example that also fits the continuous.** Present perfect
card, third use, "A state that started in the past and continues". *We've
lived here* is equally *We've been living here*; a verb of state shows
the point. `present-perfect`, `uses[2][1]`:

```
Now: We<b>’ve lived</b> here since 2019.
New: We<b>’ve had</b> this car since 2019.
```

### D. Varieties and registers not named

**17. *Shall* is given without its variety.** Future simple card, Watch
out, third line. *Shall I …?* for offers is British; American English
says *Should I …?* or *Do you want me to …?* `future-simple`, `watch[2]`:

```
Now: <b>Shall</b> for offers with I / we: <b>Shall</b> I open the window?
New: In British English, <b>shall</b> with I / we makes offers and suggestions: <b>Shall</b> I open the window? American English more often says <b>Should</b> I…? or <b>Do you want me to</b>…?
```

**18. *Gotten* is given without its variety.** Exceptions → irregular
verbs, *get*. `tenses.html`:

```
Now: <div><b>get</b><span>got</span><span>got / gotten</span></div>
New: <div><b>get</b><span>got</span><span>got (American also gotten)</span></div>
```

**19. *Didn't use to*: the form of careful writing given as the only
one.** Exceptions → "Past habits: used to and would", fourth line.
*Didn't used to* is common and sounds the same; *used not to* is formal
British. `tenses.html`:

```
Now: <li>Negative and question drop the -d: “I <b>didn’t use to</b> like it.” “<b>Did</b> you <b>use to</b> live here?”</li>
New: <li>Negative and question drop the -d in careful writing: “I <b>didn’t use to</b> like it.” “<b>Did</b> you <b>use to</b> live here?” <b>Didn’t used to</b> is common and sounds the same. Formal British English also has <b>used not to</b>.</li>
```

### E. Wording that speaks as a course (decision #11)

**20. The lead speaks to learners.** "The places learners trip up" and
"you get" set the reader as a pupil. The lead also uses "aspects" in the
line below it without saying what an aspect is, and the twelve-tense
model goes unqualified until the foot of the page. `tenses.html`:

```
Now: <p class="lead">Twelve verb forms that all answer two questions: <b>when</b> does it happen, and <b>how do we look at it</b> — as a whole, in progress, already completed, or lasting up to a moment? For each tense you get the start and the end of the action, the form, examples, and the places learners trip up.</p>
New: <p class="lead">Twelve verb forms, each answering two questions: <b>when</b> does it happen, and <b>how is it viewed</b> — as a whole, in progress, complete, or lasting up to a moment? The second is its <b>aspect</b>. Each form is drawn on a timeline, with where the action starts and ends, how the form is made, what it is used for, and the forms it is confused with. Twelve is the usual model; strictly, English has two tenses, as the note at the foot of the page explains.</p>
```

**21. "Learn four shapes and you know all twelve tenses."** "Patterns"
caption. A promise of learning, and untrue: the shapes do not give the
uses. `tenses.html`:

```
Now: <p class="slide-cap">Read across a row: the shape stays the same and only slides from the past, to now, to the future. Learn four shapes and you know all twelve tenses.</p>
New: <p class="slide-cap">Read across a row: each aspect keeps its shape, which moves from the past to now to the future. Four shapes over three times give the twelve forms of the model.</p>
```

**22. "The most common mistake of all."** Exceptions → "Present perfect
or past simple?". A teacher's ranking of learners' errors, which the
page cannot support. `tenses.html`:

```
Now: <p>The most common mistake of all. Both describe something before now — the difference is whether the <b>time is finished</b>.</p>
New: <p>Both describe something before now. The difference is whether the <b>time is finished</b>.</p>
```

**23. "Irregular verbs you cannot avoid".** Exceptions, last note.
`tenses.html`:

```
Now: <h3>Irregular verbs you cannot avoid</h3>
New: <h3>Common irregular verbs</h3>
Now: After <b>did / didn’t</b> go back to the base form:
New: After <b>did / didn’t</b> the verb is in its base form:
```

**24. Orders to the reader (recommended, lower).** A reference describes
what is used; these tell the reader what to do.

```
markup.ts  Now: <h4>Use it for</h4>
           New: <h4>Used for</h4>
past-simple watch[1]  Now: After <b>did / didn’t</b> use the base form: <s>Did you went?</s> → Did you <b>go</b>?
                      New: After <b>did / didn’t</b> the verb is in its base form: <s>Did you went?</s> → Did you <b>go</b>?
past-perfect watch[1] Now: Don’t overuse it. With <b>before / after</b> the order is already clear: “I locked the door before I <b>left</b>.”
                      New: With <b>before</b> or <b>after</b> the order is already clear, and the past simple is enough: “I <b>locked</b> the door before I <b>left</b>.”
past-perfect-continuous watch[1] Now: For a number or a finished result, use the simple form: “I <b>had written</b> three emails.”
                                 New: A number or a finished result takes the simple form: “I <b>had written</b> three emails.”
future-perfect watch[0] Now: After <b>by the time</b> use the present, not will: By the time you <b>arrive</b>, I<b>’ll have cooked</b> dinner.
                        New: After <b>by the time</b> the present is used, not will: By the time you <b>arrive</b>, I<b>’ll have cooked</b> dinner.
tenses.html Now: <li>Never combine the present perfect with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.</li>
            New: <li>The present perfect does not go with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.</li>
tenses.html Now: <li>Don’t confuse it with <b>be used to + -ing</b> (= be accustomed to): “I<b>’m used to getting</b> up early.”</li>
            New: <li>Not the same as <b>be used to + -ing</b> (= be accustomed to): “I<b>’m used to getting</b> up early.”</li>
```

### F. Terms

**25. "Stative verbs" is used before it is explained.** Past continuous
card, Watch out, second line, the term's first use on the page; it is
explained only in the Exceptions. `past-continuous`, `watch[1]`:

```
Now: Stative verbs stay simple: <s>I was knowing him</s> → I <b>knew</b> him.
New: Stative verbs (verbs of state, such as know, like, own) stay simple: <s>I was knowing him</s> → I <b>knew</b> him.
```

**26. "Base verb" and "base form" for one thing.** The grid and the cards
say "base verb", the Watch out lines and the irregular verbs "base
form". Keep "base form". Two formulas also have a double space.

```
tenses.html  Now: <code>base verb (+ -s)</code>      New: <code>base form (+ -s)</code>
tenses.html  Now: <code>will + base verb</code>      New: <code>will + base form</code>
present-simple formula Now: base verb  (+ -s for he / she / it)
                       New: base form (+ -s for he / she / it)
future-simple formula  Now: will + base verb
                       New: will + base form
past-simple formula    Now: verb + -ed  (or irregular past form)
                       New: verb + -ed (or irregular past form)
```

**27. "Third conditional", a course term, unexplained; and the example
is no regret.** Past perfect card, fourth use. `past-perfect`,
`uses[3][0]`:

```
Now: Regrets and the third conditional
New: An unreal past, after if or wish
```

### G. Left out, inside the scope

**28. The commonest error with *since*.** Present simple card, Watch out.
Add a line:

```
Not for a time up to now: <s>I live here since 2019</s> → I<b>’ve lived</b> here since 2019.
```

**29. *When* questions.** Present perfect card, Watch out. Add a line:

```
A question with <b>when</b> asks for a finished time: <s>When have you arrived?</s> → When <b>did</b> you <b>arrive</b>?
```

**30. *Were* and *was* in unreal conditions.** Exceptions → "When the
tense isn’t about time", after the first line. Add:

```
<li>With <b>be</b>, careful writing has <b>were</b> for every person: “If I <b>were</b> you, I’d wait.” <b>Was</b> is common in speech.</li>
```

### H. Small points

**31. The rings are named three ways.** "past moment" and "future
moment", but "result now" (present perfect) and "deadline" (future
perfect, where *we'll have been married for ten years* has none).
`marks`:

```
present-perfect Now: {k:'ref',x:50,label:'result now',lv:1}   New: {k:'ref',x:50,label:'now',lv:1}
future-perfect  Now: {k:'ref',x:86,label:'deadline',lv:1}     New: {k:'ref',x:86,label:'future moment',lv:1}
```

**32. Wording.**

```
"Verbs with two lives", be   Now: <td>He <b>is</b> rude. <br>(always)</td>
                             New: <td>He <b>is</b> rude. <br>(his nature)</td>
"For, since, been, gone"     Now: <span>(she is here now)</span>
                             New: <span>(she is back)</span>
present-continuous uses[4][0] Now: Annoying habits, with “always”
                              New: Frequent habits, with “always” (often a complaint)
future-simple sum   Now: A future event seen as one whole: a decision, prediction or promise.
                    New: A future event seen as one whole: a prediction, a promise, or a decision made while speaking.
"Four ways", present continuous Now: Fixed arrangements with a time or place
                                New: Arrangements already made, usually with a time
past-perfect watch[0] Now: It changes the meaning: “When I arrived, she <b>left</b>” (after me) vs “she <b>had left</b>” (before me).
                      New: It changes the meaning: “When I arrived, she <b>left</b>” (she went after I came) vs “When I arrived, she <b>had left</b>” (she went before I came).
future-perfect-continuous watch[0] Now: The rarest of the twelve. It almost always comes with <b>for</b> + a length of time.
                                   New: The least common of the twelve. It usually comes with <b>for</b> + a length of time.
Exceptions, sub   Now: The rules above cover most sentences. These are the places where English breaks its own pattern.
                  New: The rules above cover most sentences. Here are the places where English breaks its own pattern, and the forms most often confused.
Tenses, sub       Now: Each card shows the picture first, then when the action starts and ends, what the tense is used for, and what to watch out for.
                  New: Each card shows the picture first, then when the action starts and ends, what the tense is used for, and what to watch out for. The picture shows the form’s central use; signal words often go with a form but do not decide it.
Stative note      Now: <li><strong>Senses:</strong> see, hear, smell, taste, seem, sound</li>
                  New: <li><strong>Senses and seeming:</strong> see, hear, smell, taste, seem, sound</li>
                  Now: <li><strong>Owning:</strong> have, own, belong, contain, include</li>
                  New: <li><strong>Having and containing:</strong> have, own, belong, contain, include</li>
Spelling note, -s Now: add <b>-es</b> after s, sh, ch, x, o →
                  New: add <b>-es</b> after s, z, sh, ch, x, o →
Spelling, -ing    Now: double after a short stressed vowel → ru<b>nn</b>ing, begi<b>nn</b>ing;
                  New: double a final consonant after one vowel letter in a stressed syllable → ru<b>nn</b>ing, begi<b>nn</b>ing (but visiting, raining);
Spelling, l       Now: <li>British <b>travelled</b>, American <b>traveled</b> — both correct.</li>
                  New: <li>British <b>travelled</b>, <b>travelling</b>; American <b>traveled</b>, <b>traveling</b> — both correct.</li>
```

### Spelling (Q15)

The owner answered Q15 on 2026-12-19: the site's own prose is spelt the
British way. Every word of the page's prose, labels, legends, notes and
data was read for it. **No word must change.** None of the page's own
words is spelt the American way. Two American forms stand on purpose,
as examples of the difference, and stay: *traveled* (spelling note) and
*gotten* (irregular verbs; finding 18 names its variety). Where an
example's spelling differs it is already British (*travelling*, future
perfect continuous card). The page's punctuation is already the British
kind (§ Decided here). The new texts above use no word that differs,
except *travelling / traveling* in finding 32, shown on purpose.

### Accepted as they are

Everything else on the page was checked and stands, and is adopted into
this brief: the grid, its row labels, its twelve examples and its foot;
the cards' other summaries, starts and ends, uses, examples, signal
words and Watch out lines; the group notes; the legend's six entries;
the overview's other examples; the "Arrow sketch" boxes' other
examples and the "Patterns" forms; the notes on the four futures (other
rows), verbs with two lives (other rows), *used to* and *would* (other
lines), the tense not about time (other lines), *for*, *since*, *been*
and *gone*, the spelling of endings (other lines), the twenty irregular
verbs (other rows); the British and American line on *just / already /
yet*; and the foot's note on terminology.

### Not checked, or not sure

- The "Arrow sketch" and "Patterns" views as rendered: not seen.
- **(unreviewed)**: *will have* + past participle for an assumption,
  and *That'll be …*, as more usual in British English; *Are you
  wanting …?* as British speech; *gone* for repeated visits in American
  English; *would have* in *if* clauses in informal American speech;
  news in the past simple in American English; the future perfect
  continuous as the least common of the twelve.
- The sources were consulted from what is known of them, not opened
  (§ Sources).

### Verdict

**Changes needed.** Findings 1 to 30 are open; 31 and 32 are small and
recommended. After `frontend` has made them, the page is reviewed again,
and it counts as reviewed only when the owner has read it (decision
#10).

## Follow-up 2026-12-20

For task 1.2, by `linguist-english`: rulings on the marks `designer`
drew from findings 10 to 13 and 31 ([design.md](../../design.md)
§ Drawing vocabularies → Tenses), and on wording `frontend` found and
left. Since the review, the "Arrow sketch" and "Patterns" views were
removed (Q47), so findings 8 and 21 fall away, with the arrow sketch's
line in finding 15.

Each answer: agree, amend or refuse, the reason, and the words that
change, in the review's form. "Now" is the text in the worktree on
2026-12-20. Positions and the kinds of mark are the designer's; only the
words and the rings are given here.

**1. The ring's one name, "moment": agree.** A ring is labelled "past
moment" or "future moment"; a ring at now has no label, since the axis's
NOW names that place. This replaces the label "now" that finding 31
proposed for the present perfect: two names for one place say nothing
more. "The moment it is seen from" is the brief's reference time, and
"it" is the action, as in the legend's "it repeats" and "it matters".

```
tenses.html  Now: <span><b>Ring</b> — the moment we are talking about</span>
             New: <span><b>Ring</b> — the moment it is seen from</span>
present-perfect marks  Now: {k:'ref',x:50,label:'now',lv:1}
                       New: {k:'ref',x:50}
```

The optional change to the future perfect's use "Complete before a
future deadline": refused. The use is a deadline (*by Friday*); "moment"
names the ring, and a use names a meaning. The line stays.

**2. The thin bar: agree with the mark; amend its words.** "True now
and more widely" overstates a state that holds now and no longer (*I
want a coffee*), which finding 2 brought into the present simple. The
words should match its card's Starts, "It holds now, and often in
general". The brief's own sentence under Present simple → Meaning, "true
now and more widely", is amended by this follow-up to "true now, and
often more widely".

```
Legend, new entry  New: <span><b>Thin bar</b> — not limited in time: it holds now, and often in general</span>
```

Its label: see 12.

**3. The span: agree, with the designer's words.** It says what finding
13 asked: the dot's time lies somewhere in the stretch, and the form
does not fix it.

```
Legend, new entry  New: <span><b>Span</b> — at some time in this stretch; the form does not say when</span>
```

**4. The span on the past perfect: agree.** The form does not fix the
earlier event's time. Unlike the present perfect, the past perfect can
take a stated time (*the train had left at six*), but a span says only
that the form does not say when, which holds for both. No words change.

**5. A ring at now on the present continuous and the present perfect
continuous: agree.** Each is seen from now, as the brief's table says;
with the ring, every continuous, perfect and perfect continuous form
marks its moment the same way, and the simple forms, which need none,
have none. No label (1).

```
present-continuous marks          add: {k:'ref',x:50}
present-perfect-continuous marks  add: {k:'ref',x:50}
```

**6. The future simple's dot: agree to keep it; the span refused.** The
simple aspect views the event as one whole at its own time, and that
time is most often given (*tomorrow*, *at six*). A span ends at a ring,
and the future simple has no moment it is seen from, so a span would
add a claim the form does not make. What the dot claims should be said
in words: the card's Starts, and the brief's table (Future simple,
Start), become "after now, often at a stated time".

```
future-simple start  Now: After now.
                     New: After now, often at a stated time.
```

**7. Hard starts on the perfect continuous bars: agree.** Their central
use is how long, from a start that *for* or *since* gives, and the page
now says that a picture shows the form's central use (the tenses
section's sentence, finding 32). No card says the start is not stated.
No words change.

**8. The grid's caption: amend, if the owner wants the strips in the
grid.** The meaning is right; the sentences are made shorter, as
content.md asks, with "differently" for the plainer word.

```
tenses.html, after the grid's sentence
New: <p class="sub">Each cell carries the form’s drawing from the overview, on the same axis, with <b>now</b> in the middle. Across a row each aspect keeps its marks and the time moves them. The simple row is the exception: “simple” does not mean the same in each time, so the present simple is drawn differently.</p>
```

**9. "Never with a finished time": amend.** It gives no order, but it is
the twin of the note's line, which now reads "does not go with"; one
rule should read the same in both places.

```
present-perfect watch[0]  Now: Never with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.
                          New: Not with a finished time: <s>I have seen her yesterday</s> → I <b>saw</b> her yesterday.
```

**10. "A plan you already have takes be going to": amend.** It speaks to
the reader, and it makes *will* for a plan sound wrong, where the brief
says it is a difference of meaning, not an error.

```
future-simple watch[1]  Now: A plan you already have takes <b>be going to</b>: I<b>’m going to visit</b> my parents this weekend.
                        New: A plan already made more often takes <b>be going to</b> or the present continuous: I<b>’m going to visit</b> my parents this weekend. With <b>will</b>, the decision is made while speaking.
```

**11. "Fixed future arrangements": amend.** The card and the note on the
four futures should name the use in the same words.

```
present-continuous uses[3][0]  Now: Fixed future arrangements
                               New: Arrangements already made, usually with a time
```

**12. The present simple's label: amend.** Words on a drawing name a
mark's role, and the legend's words for the two marks under this label
are "it repeats" and "not limited in time". "Generally true" fits the
habit drawn, but not the legend, and not finding 2's states now.

```
present-simple marks, label  Now: label:'repeats · generally true'
                             New: label:'repeats · not limited in time'
```

Also, for `frontend` if wanted: the comment on `RefMark` in `data.ts`
still says "the moment we are talking about". It is not a word on the
page.

**Verdict of the follow-up.** The answers above are the linguist's.
None reopens a closed finding. The marks are looked at again once 1.2
has built them, and the page still waits on the owner's reading
(decision #10).

## Second review 2026-12-20

By `linguist-english`, for task 1.2, on the page as built in the
worktree (commits 46aaacf, the words, and 4942032, the marks).

**Read:** every sentence of `src/english/tenses.html` and every line of
`data.ts`, `markup.ts` and `draw.ts` under `src/english/tenses/`, again,
since text moved. **Seen:** the kept pictures of the page wide in light
and dark (the lead and the legend), the present perfect card in dark,
the present simple card in light, the grid wide in light and the
overview at 320 px in light; and frontend's own pictures of the overview
at 1440 px and the grid at 390 px, taken before the rule on fades below.
**Not seen:** the cards other than those two, and the dark theme at
narrow widths, except as the code draws them.

### The findings of the review and the follow-up

Every finding is closed as intended, in the words given: 1 to 7, 9 to
14, 15 (its first two parts), 16 to 20 and 22 to 32 of the review, and
1 to 12 of the follow-up. Findings 8 and 21, and the third part of 15,
fell away with the views removed (Q47). The lines of findings 28 and 29
stand last in their cards' Watch out, which is right: they are traps
beside the form, not its first facts. The caption of follow-up 8 stands
after the grid's own sentence, which is right too: that sentence says
how to read the grid, the caption what its drawings show.

### The marks, against the brief's table

Each drawing claims no more than § What a drawing of each form may
claim allows:

- Past simple and future simple: a dot. The past simple's time is
  definite; the future simple's dot is read by its card, "after now,
  often at a stated time" (follow-up 6).
- The three continuous forms: a bar with both ends fading, and a ring at
  the moment: "past moment", now (unlabelled), "future moment".
- The three perfects: a span whose earlier end fades, over a dot, ending
  at the ring, with the link from the dot. The future perfect's span
  reaches back before now, as its card says it may.
- The three perfect continuous forms: a bar with a hard start (their
  central use, follow-up 7) up to the ring, its later end fading.
- The present simple: the thin bar with both ends fading, small dots,
  none on now, and no ring: the now line is its moment.

The legend's eight entries say what the marks show, in the words agreed.
The grid's caption is true of the drawings: across each row the aspect
keeps its marks and the time moves them, and only the simple row
breaks, at the present simple.

**The rule on fades** (decided by the main session: a fading end does
not cross the now line unless its mark reaches now): accepted. A fade
cut short still has its broken shape, so it still says that the edge is
not stated, and in no drawing at 320 px or more is a fade cut away
whole, which would leave a hard end (worked out from `draw.ts`: the
nearest, the past continuous's later end, keeps its first piece). The
rule is a choice of picture, not of grammar: the past continuous and the
past perfect continuous may reach now (*it may have gone on after*), and
their cards say so in words.

**Corrected 2026-12-26 (1.3).** One piece left alone had not the broken
shape: it read as a second short bar. Where there is little room before
the now line a fade is now two whole pieces, 3 and 2 px, and after a ring
it starts at the ring's outer edge. Seen at 320, 390 and 800 px, and
accepted: each fade says that the edge is not stated, and no more.

### New findings

**S1. The present continuous's future use no longer says "future".**
Present continuous card, fourth use. Follow-up 11 gave it the words of
the note on four futures, where the future is the heading; on the card,
among present uses, *Arrangements already made* reads as a present
arrangement. The present simple card marks its timetable use "(future
meaning)"; this use should match. The note keeps its words. `data.ts`,
`present-continuous`, `uses[3][0]`:

```
Now: Arrangements already made, usually with a time
New: Arrangements already made, usually with a time (future meaning)
```

**S2. The past group's note says everything in it is over.** The heading
of the past cards. "Everything here is over" contradicts the past simple
card as finding 6 made it ("It says nothing about now") and the past
perfect continuous card ("It may have gone on after"). `data.ts`,
`GROUP_NOTE.past`:

```
Now: Everything here is over, or is seen from a moment that is over.
New: Set in a time that is over, or seen from a moment that is over.
```

### Spelling (Q15)

Every new or moved string was read again: none is spelt the American
way, and the two forms shown on purpose (*traveled*, *gotten*) stand,
each now named.

### Still not sure

As in the review: the points marked **(unreviewed)** there are not
settled by this look; the pictures are Windows ones.

### Verdict

**Changes needed: S1 and S2**, two strings in `data.ts`. Once they read
as written above, the linguist's part has no open finding; checking the
two strings is enough, with no third full reading.

The page counts as reviewed only when the owner has read it (decision
#10). What the owner reads: the page as built, words and drawings; this
brief's review, follow-up and second review; and above all the calls
on varieties and registers, where a native speaker's judgement is the
point (*shall*, *gotten*, *didn't used to*, the shift in reported speech,
*I'm loving it*, *I may have found them since*, *if I were / was*), and
the lead, the grid's caption and the legend's words.

## Check against Cambridge and Oxford 2026-12-27

At the owner's word, the same check as the prepositions page had
([prepositions.md](prepositions.md), same heading). Two readers who had
not written the page (`linguist-english`, one for the twelve cards, the
overview and the grid, one for the exceptions) looked for places where
Cambridge Dictionary with its English Grammar Today, or Oxford Learner's
Dictionaries, says otherwise; then Longman, Collins, Merriam-Webster and
the British Council.

**What it rests on.** Cambridge and Oxford refuse the project's page
reader, so they were read as search summaries, never as pages; some
Longman and British Council pages were opened. No line of the page names
any of them.

**Result.** The twenty irregular verbs are right, and no struck-out form
is standard English in the sense meant. Two spelling rules gave wrong
forms when followed as written; other lines were more absolute than the
dictionaries, or a main use was missing. The owner read the list with
its new wording and approved all of it. **Where this section and the
text above differ, this section holds**, and the page follows it.

| Where | Now on the page | Why |
|---|---|---|
| Spelling, *-ing* | Never doubled: *w, x, y*; *dyeing* keeps its *e* | The rule as written gave *fixxing*; Merriam-Webster, Cambridge |
| Spelling, *-s* | *Goes, does, echoes*, but *videos* | Not every verb in *-o* takes *-es*; Oxford, Collins |
| Spelling, *travelled* | The rule: British doubles a final *l* without stress | It read as a fact about one verb |
| Stative verbs, five cards | "normally" | Cambridge: *want* in the perfect continuous; the page itself has *I've been wanting to tell you* |
| Past and future perfect, their end | "A state may last right up to it" | Both, for *know, live, be married* |
| Past perfect | A state lasting up to a past moment; *for, since* | A main use of both |
| Present perfect continuous | "Usually" for how long; *live, work* take either | Both |
| *Will* | An assumption about now; "not normally" in a time or condition clause | Both have the sense; the exceptions note has the cases where *will* stays |
| Future perfect | "An assumption that it has happened by now" | It is about something already past |
| Grid | *Simple*: a state too; *perfect*: "completed" taken out; *perfect continuous*: or on the activity | *We've had this car since 2019* is not completed |
| *Today* | The past simple also when it counts as over | Cambridge |
| Stative verbs, senses | *Can* for what is seen or heard now | Cambridge, Longman |
| *Will* after *if* | Also when the clause names a result | Cambridge |
| *Would* for habits | Once the past time is clear; both examples framed | Without a frame they read as conditionals |
| *Didn't used to* | Many call it a mistake | Cambridge, Oxford |
| *Be used to* | A noun too | Both |
| *For, since, been, gone* | "Often used with"; *gone*: not back yet | *For* goes with every time; they may be on the way |
| *Gotten* | American *usually* | Oxford, Cambridge, Longman |
| *Learnt, learned* | One line, with *burnt* and *spelt* | Q50, which had not reached the page |

A third reader then read the changed lines in their place. None was
wrong; seven others no longer agreed with them and were changed too: the
summaries of the past and the future perfect (a state as well as an
event), "double as for *-ing*" under *-ed*, the heading "Normally no
*will*", "past perfect" for "past perfect simple", and "British English"
for "British" in two notes.

**Taken out:** "the least common of the twelve", which no source counts.
**Two examples changed**, being close to stock sentences of teaching
books: *Look at those clouds* and *married for ten years*.

**Left out, to keep the cards short** (the owner agreed): *I feel ill, I'm
feeling ill*; the present simple for instructions and commentary; *will*
for refusals (*the car won't start*).

**What no dictionary settles:** *would* needing a named past time, which
only their examples show; how far *were* after *if* is careful and how
far formal; how many stative verbs now take *-ing* in speech, where Oxford
goes further than Cambridge; *gone to* for repeated visits in American
English, still **(unreviewed)**.
