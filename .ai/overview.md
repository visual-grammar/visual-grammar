# Overview

Status as of 2026-12-12: the shell, the app and one topic page exist
on the owner's PC, written in strict TypeScript, built into `dist/`
and tested by one command, `npm test`, which passes from start to
end there. Its repository is public at
https://github.com/visual-grammar/visual-grammar since 2026-12-12
(0.13); the site is published at
https://visual-grammar.github.io/visual-grammar/ since 2026-12-13 (0.15).

## What Visual Grammar is

A graphical reference for the grammar of spoken languages. A tense is
a mark on a timeline; a preposition is a dot and a box; a quantity is
an amount you can see; a conjunction is two clauses and the link
between them. Each language has its own section, and each topic in a
language is one page ([inputs/input-001.md](inputs/input-001.md)).

It is for people with a graphical mind, who understand a thing more
easily once it is drawn; the owner is one
([inputs/input-003.md](inputs/input-003.md)). It does not set out to
teach a language. It shows how a language works, so that the picture
is there for a case study or a question of usage
([inputs/input-004.md](inputs/input-004.md)).

It is a static site hosted on GitHub: files only, no server, no
account, no tracking. A reader can install it as an app and read it
with no connection. It starts with English and Arabic, the two
languages the owner knows best. After that, others are invited to add
their languages.

Its source is strict TypeScript, built into the files a browser gets
and covered by every kind of test that fits
([inputs/input-005.md](inputs/input-005.md)).

The first page, English tenses, was drawn before this plan existed and
is the model the others follow.

## What is decided

| # | Decision | From |
|---|---|---|
| 1 | Agents and skills live in `.claude/`, where Claude Code loads them; every plan, task and description lives in `.ai/`. | Q1 |
| 2 | The working name is **Visual Grammar**. | Q2 |
| 3 | Every language is explained **in English first**, with the examples in the language itself. | Q3 |
| 4 | A **static site**: files a browser runs with no server behind them, no framework, and nothing loaded from another host. Amended by #18: the site is now built. | input-001; amended 2026-12-12 |
| 5 | One **shell** script draws the top bar, the left pane of topics and the right pane of sub-topics; both panes fold; no iframes. | built 2026-12-12 |
| 6 | One **site map** file feeds every menu, card and list. | built 2026-12-12 |
| 7 | A **topic page is self-contained**: its own markup, style, data and drawing code, taking from the site only the one line that loads the shell. Amended by #19: it is two files, the page and its script. | built 2026-12-12; amended the same day |
| 8 | The reader's display choices (theme, tone, panes) are kept on their device and nowhere else. | built 2026-12-12 |
| 9 | The working method: immutable inputs, a tasks file with only tasks, an agent team, questions asked with recommended options. | input-002 |
| 10 | No page counts as **reviewed** without its language's linguist, and for a language the owner does not speak, a named human reviewer. | proposed |
| 11 | **A reference, not a course.** | input-004 |
| 12 | **Colour tones** colour the top bar and left pane only, as in Slack. | input-003; built 2026-12-12 |
| 13 | The site is an **installable app** with an offline copy. | input-003; built 2026-12-12 |
| 14 | The repository is `visual-grammar`, **public from its first push**. | Q4 |
| 15 | **MIT** for the code, **CC BY-SA 4.0** for the text and the drawings. | Q5 |
| 16 | The **research images** stay on the owner's PC, out of git. | Q6 |
| 17 | A topic page is `<language>/<topic>.html`. | Q7 |
| 18 | Everything that runs is **strict TypeScript**, under `src/`, **built into `dist/`**, which is never committed. | input-005, Q18; built 2026-12-12 |
| 19 | A **topic is a page and its script**: `<topic>.html`, and `<topic>.ts` with its typed data and drawing code apart. | input-005, Q19; built 2026-12-12 |
| 20 | **Every kind of test that fits, and one command**, `npm test`. The tools and thresholds are the main session's choice. | input-005; built 2026-12-12, proposed |
| 25 | **The site says which release it is, and offers the next**: a number and the build's commit in settings; a page that stays open asks the site for a newer release and floats a refresh button when there is one. | input-006, Q36, Q37; proposed 2026-12-13, the mechanism for the architect (0.46) |

The numbers are the entries in
[design-decisions.md](design-decisions.md), where each has its reasons,
its cost and the alternatives.

## What is open

Every open question is in [questions.md](questions.md) with a
recommendation and the task that needs the answer. The ones that shape
the most:

- **Q17** The name in the licence files: needed before the first push
  (0.25).
- **Q12, Q13** How contributions arrive, and who vouches for a page
  in a language the owner does not speak (3.2).
- **Q9, Q10, Q11** The Arabic conventions: which variety, how much
  vowel marking, transliteration or not, and which way a timeline runs
  on an Arabic page (2.1, 2.3).
- **Q8** What topic pages share once there are two of them (1.9).

## What Visual Grammar is not

- Not a course: no lessons in order, no exercises, no accounts, no
  progress. Someone may learn from it; teaching is not its aim.
- Not a dictionary or a full reference grammar. It draws the parts
  that are hard to explain in words.
- Not a copy of other people's charts. The research images in
  `src/english/topics-research/` are for looking at only; nothing
  from them is built or published ([content.md](content.md)).
- Not a native app: it installs from the browser, with no store, no
  server and no database.

## The order of work

Phase 0 finishes the foundation: the repository, CI, the first
publication. Phase 1 completes English, Phase 2 Arabic. Phase 3 opens
the project to contributors, and Phase 4 takes in their languages
([plan.md](plan.md)).
