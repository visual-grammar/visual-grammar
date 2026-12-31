# English

The rules particular to English, and the state of its topics. Owned by
`linguist-english`. Status: written by the main session on 2026-12-12
from the tenses page as drawn; checked by the linguist agent on
2026-12-19 (1.1), which completed § The variety, § The terms and
§ Sources (each change marked *(1.1)*). On 2026-12-26 the linguist added
what the prepositions brief brings (1.5; marked *(1.5)*), and on
2026-12-31 what the quantity and conjunctions briefs bring (1.10, 1.14).
**(unreviewed)** by the owner (decision #10). The general rules are in
[../content.md](../content.md).

## The variety

Standard English, British and American both. Where they differ in
grammar, spelling or usage, a page names each and calls neither wrong.
The tenses page does this for *just / already / yet* and for
*travelled / traveled*; its review of 2026-12-19 asks for *got /
gotten* and *shall* in offers as well. *(1.1)*

The prepositions brief names thirteen more differences, of place,
movement and time (*at / on the weekend*, *Monday to / through
Friday*), each with its count in British and in American books where one
was taken. *(1.5)*

Other standard varieties (Australian, Indian, Irish, Scottish and the
rest) are not described unless a brief says so. Where speech and
careful writing differ (*didn't used to*, *if I was*), a page says
which is which, and states no school rule that speakers do not follow
as if it were grammar. *(1.1)*

The site's own prose is spelt the British way: *colour*, *centre*,
*organise*, *travelled* (Q15, the owner, 2026-12-19). Where British
and American grammar or usage differ, a page still names both and
calls neither wrong. Code keeps the names its languages give
(`color` in CSS). Checked on the tenses page on 2026-12-19: no word of
its own prose differs, and the American forms on it (*traveled*,
*gotten*) are shown on purpose and stay. Its punctuation is already
the British kind: double quotation marks, with a full stop inside only
when it belongs to the quoted sentence; times are written *6:40* and
*9 p.m.*, both current in British print. *(1.1)*

What the page says is in three places: the rules and examples in
`src/english/tenses/data.ts`, as typed data; the fixed labels in
`markup.ts` beside it; and the prose in `src/english/tenses.html`.
All three are read in a review.

## The terms

As used on the tenses page; other pages keep them. Those marked *(1.5)*
come with the prepositions page; those marked *(1.10)* and *(1.14)* with
the quantity and conjunctions pages.

| Term | Used for | Also called |
|---|---|---|
| Aspect | How a situation is viewed from its time: as a whole, in progress, complete before it, lasting up to it. Explained where it first appears *(1.1)* | |
| Simple, continuous, perfect, perfect continuous | The four aspects of the teaching model | Continuous is also "progressive" |
| Past, present, future | The three times: the moment a form is seen from | |
| Reference time | That moment: now, a past moment, a future moment *(1.1)* | "that moment" on the tenses page |
| Tense | Any of the twelve forms, in the teaching sense | Strictly, English has two tenses and the rest are aspects and helpers; the page says so |
| Base form | The verb with no ending: *work*, *go*, *be* *(1.1)* | Not "base verb" |
| p.p. | Past participle | |
| -ing | Present participle | "verb-ing" in a formula on a card, "-ing" in the grid *(1.1)* |
| Auxiliary verb | *be*, *have*, *do*, *will* as helping verbs *(1.1)* | "helpers"; *will*, *shall*, *would* are modal verbs |
| Stative verb | A verb of state, not normally continuous. Explained where it first appears *(1.1)* | Its opposite, a verb of action |
| Signal words | Words that often go with a form; a tendency, never a rule *(1.1)* | Time expressions |
| Unreal past | A past form with no past time: *if I had*, *I wish I knew* *(1.1)* | Not "second" or "third conditional", which are terms of courses |
| Preposition | A word that says how one thing stands to another, in place, movement or time: *under*, *into*, *until*. Two or three words that work as one count too: *next to*, *in front of* *(1.5)* | With no noun after it (*come in*), an adverb, as in dictionaries; some grammars call that a preposition too |
| The thing, the landmark | What a preposition places, and what it is placed by: in *the ball is under the box*, the ball and the box *(1.5)* | "Figure" and "ground", "trajector" and "landmark" in linguistics. Not "object", which has two meanings |
| Place, movement, time | The three uses of a preposition that are drawn *(1.5)* | Not "position" or "direction" beside them |
| Start, route, goal | The parts of a movement: *from*, *through*, *to* *(1.5)* | "Source", "path", "goal" |
| Point, surface, line, space, group | What a preposition takes its landmark to be; a space has an inside *(1.5)* | "Container" |
| Limit | The latest time or farthest place allowed: *by six*, *within a mile* *(1.5)*; the most that is allowed: *too many* *(1.10)* | Deadline, for a time |
| Quantity word | A word or phrase before a noun that says how much or how many: *some*, *a lot of* *(1.10)* | "Quantifier", "determiner" |
| Countable, uncountable noun | A noun that names separate things, with a singular and a plural; one that names stuff with no unit of its own. *Things* and *stuff* are the plain words for the two *(1.10)* | "Count", "mass", "noncount" |
| Unit | What makes the uncountable countable: *a glass of*, *a piece of* *(1.10)* | "Partitive" |
| Measured against | What an amount is compared with: what was expected, a need, another amount, the whole *(1.10)* | |
| The whole, a share | All that is spoken of; a part of it *(1.10)* | |
| Conjunction | A word that joins two parts and says how they are linked. Two or three words that work as one count too: *as soon as* *(1.14)* | |
| Part | Each of the two things a conjunction joins: a word, a phrase or a clause *(1.14)* | |
| Link | What a conjunction says of its two parts *(1.14)* | Not "relation" beside it |
| True, open, not true | What a conjunction says of each part *(1.14, 1.17)* | "Stated, open, denied" in the brief; not "it is so", since *so* is one of the thirty |
| Clause, main clause, subordinate clause | A group of words with its own subject and verb; one that can stand alone; one that cannot *(1.14)* | Not "dependent clause" |
| Between, either order, double | The three ways to join *(1.14)* | "Coordinating", "subordinating", "correlative", given once |
| Aim, condition | What an action is for; what must be so for the other to follow *(1.14)* | Not "purpose"; no "first" or "second conditional" |
| Linking adverb | *however*, *therefore* and their like: they link two sentences and do not join them *(1.14)* | "Conjunctive adverb", "connective" |
| Comma splice | Two sentences joined by a comma alone *(1.14)* | |

## The topics

| Topic | File | State | Notes |
|---|---|---|---|
| Tenses | `src/english/tenses.html`, with `tenses.ts` and `tenses/`; published as `english/tenses.html` | published; reviewed 2026-12-27; drawn 2026-12-12; brief written and the page reviewed by the linguist 2026-12-19; the review's fixes built 2026-12-20, no open finding (1.2) | Twelve forms on a timeline; a grid by meaning; exceptions. Its script was moved into typed modules the same day (0.29) and tests hold its data whole, which is not a review. Its brief and the review's thirty findings are in [english/tenses.md](english/tenses.md); fixed and looked at again by the linguist and the designer 2026-12-20 (1.2), its grid drawn (Q51); checked against Cambridge and Oxford 2026-12-27, as far as search summaries show them; read by the owner the same day, so reviewed (decision #10). That version is at the public address since the same day |
| Prepositions | `src/english/prepositions.html`, with `prepositions.ts` and `prepositions/`; published as `english/prepositions.html` | drawn 2026-12-27 (1.7); reviewed the same day by the linguist and read by the owner, and published (1.8) | Forty prepositions of place, movement and time in seven groups, the pairs that are confused, how place carries over to time, British and American usage (Q53, Q54). Phrasal verbs and fixed pairs are out, with one line (Q55). The brief is [english/prepositions.md](english/prepositions.md), checked against Cambridge and Oxford as far as search summaries show them |
| Quantity | `src/english/quantity.html`, with `quantity.ts` and `quantity/`; published as `english/quantity.html` | drawn 2026-12-31 (1.12); read twice by the linguist the same day, 79 findings, all built, and read by the owner that day, so reviewed, and published (1.13) | Twenty-eight words by what the amount is measured against, eggs beside milk; countable or not; the pairs that are confused; words beside a number; articles only where they count (Q56). The brief is [english/quantity.md](english/quantity.md) |
| Conjunctions | `src/english/conjunctions.html`, with `conjunctions.ts` and `conjunctions/`; published as `english/conjunctions.html` | drawn 2026-12-31 (1.16); read twice by the linguist the same day, 72 findings, all built, and read by the owner that day, so reviewed, and published (1.17) | Thirty words by the link they make, in one scene; how the sentence is built; the pairs that are confused; a short section of linking adverbs beside the conjunctions they are confused with (Q57). The brief is [english/conjunctions.md](english/conjunctions.md) |

Briefs are written to `english/<topic>.md` beside this file when each
topic starts.

## Sources

Named by the linguist in each brief. Standard references for
learner grammar are consulted, never copied
([../content.md](../content.md) § Nothing copied). The references
consulted for every English brief, beside what a brief names of its
own *(1.1)*: Swan, *Practical English Usage* (4th edition, 2016);
Huddleston and Pullum, *The Cambridge Grammar of the English
Language* (2002); Quirk, Greenbaum, Leech and Svartvik, *A
Comprehensive Grammar of the English Language* (1985); Biber and
others, *Longman Grammar of Spoken and Written English* (1999); Carter
and McCarthy, *Cambridge Grammar of English* (2006); the Oxford
Learner's, Cambridge and Merriam-Webster dictionaries. The first
brief, [english/tenses.md](english/tenses.md), says how they were
used.

Added with the second brief *(1.5)*: the *American Heritage Dictionary*
and Wiktionary, which a session can open on the web, as the Cambridge,
Oxford Learner's and Merriam-Webster sites refuse its tool (2026-12-25);
John Algeo, *British or American English?* (2006), for the varieties,
known so far only as others cite it; and Google Books Ngrams, for
counting two phrases against each other in British and in American
books. A count is of print, not of speech, and says nothing of meaning.
What each gave is in [english/prepositions.md](english/prepositions.md)
§ Sources. Added with the third and fourth *(1.10, 1.14)*: the *Longman
Dictionary of Contemporary English*, which opens on the web, and *The
Chicago Manual of Style* on commas.
