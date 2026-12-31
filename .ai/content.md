# Content

What a topic page contains, how it is written, and how its claims are
checked. A page is a **graphical reference**, not a lesson: it shows how
a language works, for someone studying a case or settling a question of
usage; it does not set out to teach the language
([inputs/input-004.md](inputs/input-004.md)). These rules hold for every
language; what is particular to one language is in its file under
[languages/](languages/). Status as of 2026-12-12: written from the one
page that exists (English tenses) and the owner's answers; no linguist
agent has reviewed this file.

## The four topics

From the first input: tenses, prepositions, quantity, conjunctions.
Each language covers them in its own terms. Where a language divides
its grammar differently, its linguist says what each page covers and
what it is called there, before anything is drawn
([languages/arabic.md](languages/arabic.md), 2.2). A language may gain
a topic of its own; that is a new input.

## What a topic page contains

The tenses page is the model.

1. **The idea in two sentences**, and the system in one line (for
   tenses: 3 times × 4 aspects = 12).
2. **Everything at a glance**: all the items of the topic in one
   picture, with its legend.
3. **A grid or map** that lets a reader choose by meaning ("what do
   you want to say?") and find the form.
4. **Each item in detail**: its picture; its form; what it means;
   what it is used for, each use with an example; a positive, a
   negative and a question where that applies; the words that often
   signal it; what to watch out for.
5. **Exceptions and traps**: where the language breaks its own
   pattern, and the forms that are commonly confused.
6. **A note on terms**: which model the page uses and where it
   simplifies.

A topic may need fewer parts or other ones; its brief says which and
why.

## How a page is written

- **In English** (decision #3), as a reference a reader can consult
  quickly: short sentences, common words, one idea per sentence. A
  grammatical term is explained the first time it appears. It says
  how the language is used; it does not drill, test or set lessons
  in order (decision #11).
- **Complete within its scope.** A reference is trusted for what it
  leaves out as much as for what it says: the brief states the scope,
  and inside it the page covers the exceptions too.
- **Examples in the language itself**, natural, short, and each
  showing exactly the point it sits under. For a language other than
  English every example has an English translation; how the script is
  marked is that language's rule.
- **The same example verb or scene across a set** where that lets the
  reader see only the form change (the tenses page keeps *work* and
  *write*).
- **A wrong form is always shown struck through next to the right one**,
  never alone. The shared style says "wrong:" before it to a screen
  reader (1.22), so only what is wrong is struck, or wrong for the
  meaning given beside it: not what is rare, formal or of another
  variety.
- **A simplification is named as one.** The tenses page says that the
  twelve-tense grid is a teaching model and that English verbs have
  two tenses strictly speaking.
- **Varieties are named.** Where usage differs by region or register,
  the page says which is which and does not call either wrong.

## Mixed directions

Every run of text in another language carries its `lang`; when its
script runs the other way it is wrapped so that it keeps its own
direction (`dir`, or `<bdi>`). Found 2026-12-12: an unmarked Arabic
list inside an English sentence wrapped in a confusing order, so the
site map's descriptions are plain English until 2.3 settles how mixed
text is set. The site map's strings are plain text and cannot carry
markup.

## Nothing copied

- No sentence, table, example set or drawing is taken from a book, a
  website or an image. Reference grammars and dictionaries are
  consulted, and named in the brief; the wording and the examples are
  the project's own.
- The images in `src/english/topics-research/` are other people's
  work, kept for looking at. Nothing from them is published, the
  build never copies them, and they stay out of the repository
  (decision #16).

## The brief

Before a page is drawn, its language's linguist writes
`languages/<language>/<topic>.md`:

- the scope: what the page covers, what it leaves out, and for whom;
- the items, and the system that orders them;
- for each item: the form, the meaning, the uses, at least three
  examples, the signal words, the traps;
- the exceptions;
- the terms used, and each simplification;
- the sources consulted;
- questions for the owner.

The designer draws from the brief; frontend builds from the brief and
the design. Nobody writes a rule or an example into a page that is
not in the brief; a change found while building goes back to the
linguist.

What a page says is kept as typed data in the page's script
(`src/<language>/<topic>/`), apart from the code that draws it
(decision #19); its prose stays in its HTML. A correction to a rule
or an example is a change to that data, and the linguist reads the
data as well as the page.

## The review

The `language-review` skill. The linguist reads the page as built,
against the brief, and records in the brief's file, under a dated
`## Review` heading, each finding: a wrong rule; a wrong or unnatural
example; an example that also fits another rule; a variety not named;
a term used two ways; a mark in a drawing that says something the
grammar does not; a script or spelling error. Then a verdict.

No test stands in for this review. The tests can say that the data
is whole: every item has its fields and its examples, every mark
lies on its axis, every reference has its target. They cannot say
that a rule is true, that an example is natural, or that a drawing
says what the rule says ([testing.md](testing.md) § What no test
here shows). A page whose tests pass is not thereby reviewed.

## States

| State | Means |
|---|---|
| planned | In the site map without an `href` |
| briefed | The brief exists |
| drawn | The page exists and is in the site map |
| reviewed | The linguist's review has no open finding, and the person decision #10 requires has read it |
| published | Reviewed, and at the public address |

The English tenses page is **reviewed** since 2026-12-27, when the owner
read it. It was made before any brief: its brief was written afterwards
from the grammar, not from the page, so that the review measured the
page against something it had not shaped (1.1, 2026-12-19); the review's
findings are fixed in 1.2.

An AI linguist's review is not a native speaker's. For English and
Arabic the owner's reading completes the review. For any other
language a named person who knows it is needed (decision #10, Q13).
