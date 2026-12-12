# Arabic

The rules particular to Arabic, and the state of its topics. Owned by
`linguist-arabic`. Status as of 2026-12-12: written by the main
session as a starting point; **(unreviewed)**: neither the linguist
agent nor the owner, who is a native speaker, has checked it (2.1,
2.2). Nothing here is settled until then. The general rules are in
[../content.md](../content.md).

## The variety

Open (Q9). Recommended: Modern Standard Arabic (الفصحى), the form that
is written and taught everywhere, with spoken dialects left for later
as languages of their own.

## The script

Open (Q10). The reader is someone consulting a reference, who may or
may not read Arabic fluently. Recommended: every example carries its
full vowel marks (التشكيل), case endings included, and an English
translation under it; no transliteration.

Whatever is chosen:

- An example is written right to left and marked `lang="ar"`
  `dir="rtl"`; inside an English sentence it keeps its own direction
  ([../content.md](../content.md) § Mixed directions).
- A vowel mark that is wrong states a wrong rule. Every mark on every
  example is checked in the review.
- The page's explanations and interface are English, left to right
  (decision #3). Which way a timeline runs is open (Q11).

## The topics, in Arabic's own terms

Arabic grammar is not divided the way English grammar is. The first
job of the linguist is to say what each of the four pages covers and
what it is called (2.2). A first sketch, to be corrected:

| Topic | Arabic title on the site | A first sketch of the scope |
|---|---|---|
| Tenses | أزمنة الفعل | The past verb (الماضي) and the present verb (المضارع); the future with سـ and سوف; the imperative (الأمر); how negation and particles shift the time |
| Prepositions | حروف الجر | The prepositions and what each one draws: place, movement, time; their effect on the noun after them |
| Quantity | العدد والكمية | The numbers and the agreement of number and noun (العدد والمعدود); singular, dual, plural; words of amount such as كل, بعض, كثير, قليل |
| Conjunctions | حروف العطف | The coordinating particles و, فـ, ثم, أو, لكن, بل and what each adds; how far into other linking words |

The four titles are in the site map now (`src/site-data.ts`). They,
and every line of the sketch, are the main session's and are
**(unreviewed)**.

| Topic | File | State |
|---|---|---|
| Tenses | | planned (2.5) |
| Prepositions | | planned (2.9) |
| Quantity | | planned (2.13) |
| Conjunctions | | planned (2.17) |

Briefs are written to `arabic/<topic>.md` beside this file when each
topic starts. A page, when it is built, is `src/arabic/<topic>.html`
with its script `<topic>.ts` and its tests
([../architecture.md](../architecture.md) § The contract a topic page
keeps).

## The terms

To be set in 2.1: for each grammatical term, the Arabic term, the
English term readers meet, and which one the page uses first.

## Sources

To be named by the linguist in each brief. Reference grammars of
Modern Standard Arabic and the Arabic grammatical tradition are
consulted, never copied.
