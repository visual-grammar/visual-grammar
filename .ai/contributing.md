# Contributing

How a contribution travels from an idea to the site, and who checks
what. Owned by `contributions`. Status as of 2026-12-12: **(planned)**
throughout. The project is not open yet: there is no repository, no
licence file (the licences are chosen, #15; the files are 0.25) and
no `CONTRIBUTING.md`. This file is the design that Phase 3 turns into
those things; the first input says others will be invited after
English and Arabic.

## What can be contributed

| Kind | Example | Size |
|---|---|---|
| A correction | A wrong example, a typo, a mark that says the wrong thing | A few lines of one page or of its data, and the test that names them if one does |
| A topic | Prepositions in a language that has a section | A page, its script and its tests, and one line of the site map |
| A language | A new section with its first topic | A folder under `src/`, a block in the site map, a language file in `.ai/languages/` |
| An improvement to the shell | A fix to the left pane | `src/shell/`, with its tests |

Not taken: a page that copies someone else's chart or text; a page
that loads anything from another host; a change that adds a
framework, or a package whose code would reach a reader (decision
#4); a new tool, or a changed version of one, that the owner has not
decided on (#18, [security.md](security.md) principle 11).

## What a contributor needs

Since the fifth input the site is built from TypeScript and tested
(decisions #18 to #20), so a text editor and a browser are no longer
enough. A contributor needs:

- Node 24 or later, and `npm ci --ignore-scripts` once in the
  repository;
- `npm run preview` to see the site, since the source no longer
  opens by itself;
- for a page's script, TypeScript: the data the page shows, typed,
  and the code that draws it ([architecture.md](architecture.md)
  § The contract a topic page keeps);
- the page's tests, four files
  ([testing.md](testing.md) § What a new topic page brings with it),
  and `npm test` passing, which also needs the test browsers
  ([usage.md](usage.md) § Set up, once).

This is a higher step than before, and decision #19 names it as its
cost: the first input's "others will add to it" now asks a person
who knows a language to also write typed code and tests, or to work
with someone who does. What is meant to lower the step:

- a topic template: [topic-template.md](topic-template.md) names every
  file of a page and what goes in it (1.9). A command that writes those
  files, script and tests in place, so that a new page starts by
  changing data, is weighed after the dry run (3.7);
- `CONTRIBUTING.md` taking a stranger through the set-up with no step
  left to guess (planned, 3.2), tried by a dry run (3.7);
- CI running `npm test` on a pull request, so that a contributor who
  cannot run the browsers still gets the result (planned, 3.5);
- a path for a person who knows a language and writes no code: the
  brief and the language review are theirs to give, and the team
  builds the page. Whether proposals arrive that way is part of Q12.

A correction to an example or a rule is the smallest case: one line
of a page's data. It still passes through the build and the tests.

## The path

Recommended, pending Q12: pull requests from forks.

1. **Say what you plan**, in an issue, before a new topic or
   language: the language, the topic, and who will vouch for the
   language (Q13). A correction needs no issue.
2. **Write the brief** for a new topic: what the page will show
   ([content.md](content.md) § The brief). The language's linguist
   reviews the brief before the page is drawn, so nobody draws a
   wrong rule well.
3. **Build the page** from [the template](topic-template.md): the
   page, its script and its tests, keeping the contract in
   [architecture.md](architecture.md), and its line in the site map.
   `npm test` passes before the pull request is opened.
4. **Open a pull request.** The template (planned, 3.3) asks: what it
   adds; that the work is the contributor's own and offered under the
   project's licences, MIT for code and CC BY-SA 4.0 for text and
   drawings (#15); how it was checked; who reviewed the
   language.
5. **`npm test` runs** in CI, with no secret and no write access
   (3.5).
6. **Review**, by the `contribution-review` skill, in this order,
   stopping at the first that fails:
   1. scope: one thing, and the thing the issue said;
   2. the contract and the tests: CI's run of `npm test` passed; the
      change brought its tests; none was skipped, weakened or
      switched off;
   3. safety: every line of script and of its tests is read, as
      source, and any change to `package.json` or the lock file
      ([security.md](security.md)). Until this step has passed,
      nobody runs the contribution outside CI: its tests and its
      build are a stranger's code too (the security review of this
      path is 3.8) **(proposed, Q21)**;
   4. originality: nothing copied;
   5. language: the `language-review` skill, and the named person
      where decision #10 asks for one;
   6. look: the drawing vocabulary, both themes, narrow and wide
      ([design.md](design.md)).
7. **The owner merges**, or asks for changes. Nobody else merges.
8. **Credit.** How contributors and reviewers are named on a page is
   to be decided with Q13.

## Roles

| Who | Does |
|---|---|
| The owner | Decides what is merged and who is invited; answers the questions |
| `contributions` | Receives a contribution, runs the review in order, drafts the reply; never merges, never posts without the owner's word |
| The language's linguist | Reviews the brief and the page |
| A human reviewer | Vouches for a language the owner does not speak |
| `security` | Reads contributed script; reports |
| `tester` | Reads the tests a contribution brings: whether each states something and would fail if the page were wrong |
| `designer`, `reviewer` | The look; everything else |

## Tone

A contributor is giving their time. Replies thank them, say exactly
what to change and why, and never leave a pull request without an
answer. A rejection names the rule it rests on.

## Open

Q12 (how contributions arrive), Q13 (who vouches for a
language), Q14 (code of conduct). Each must be answered before the
task that needs it in Phase 3.
