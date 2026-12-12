# English

The rules particular to English, and the state of its topics. Owned by
`linguist-english`. Status as of 2026-12-12: written by the main
session from the tenses page as drawn; **(unreviewed)**: the linguist
agent has not checked it (1.1). The general rules are in
[../content.md](../content.md).

## The variety

Standard English, British and American both.
Where they differ in grammar, the page names each and calls neither
wrong (the tenses page does this for *just / already / yet* and for
*travelled / traveled*).

The spelling of the site's own prose is open (Q15). The tenses page's
prose avoids words that differ; its code spells the American way.

What the page says is in three places: the rules and examples in
`src/english/tenses/data.ts`, as typed data; the fixed labels in
`markup.ts` beside it; and the prose in `src/english/tenses.html`.
All three are read in a review.

## The terms

As used on the tenses page; other pages keep them.

| Term | Used for | Also called |
|---|---|---|
| Simple, continuous, perfect, perfect continuous | The four aspects of the teaching model | Continuous is also "progressive" |
| Past, present, future | The three times | |
| Tense | Any of the twelve forms, in the teaching sense | Strictly, English has two tenses and the rest are aspects and helpers; the page says so |
| p.p. | Past participle | |
| -ing | Present participle | |
| Stative verb | A verb of state, not normally continuous | |
| Signal words | Words that often go with a form | Time expressions |

## The topics

| Topic | File | State | Notes |
|---|---|---|---|
| Tenses | `src/english/tenses.html`, with `tenses.ts` and `tenses/`; published as `english/tenses.html` | drawn 2026-12-12, no brief, not reviewed | Twelve forms on a timeline; a grid by meaning; exceptions. Its script was moved into typed modules the same day (0.29) and tests hold its data whole, which is not a review. 1.1 writes its brief and reviews it |
| Prepositions | | planned (1.5) | Scope to be set by the brief: place, movement, time; which prepositions; phrasal verbs in or out |
| Quantity | | planned (1.10) | Scope to be set by the brief: countable and uncountable, some and any, much and many, few and little, and how far into articles and numbers |
| Conjunctions | | planned (1.14) | Scope to be set by the brief: coordinating, subordinating, correlative; how far into linking adverbs |

Briefs are written to `english/<topic>.md` beside this file when each
topic starts.

## Sources

To be named by the linguist in each brief. Standard references for
learner grammar are consulted, never copied
([../content.md](../content.md) § Nothing copied).
