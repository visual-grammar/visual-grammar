# Plan

Derived from [inputs/input-001.md](inputs/input-001.md),
[inputs/input-002.md](inputs/input-002.md),
[inputs/input-003.md](inputs/input-003.md),
[inputs/input-004.md](inputs/input-004.md),
[inputs/input-005.md](inputs/input-005.md),
[inputs/input-006.md](inputs/input-006.md) and the owner's answers in
[questions.md](questions.md). The tasks are in [tasks.md](tasks.md); a
phase's number is the first part of its tasks' numbers.

## Where things stand

2026-12-20: **Phase 0** (foundation). Six inputs are recorded. The
shaping, repository, TypeScript and licence questions are answered
(Q1 to Q7, Q16 to Q20). The doc set, the agent team and the skills are
written (0.4 to 0.7) and were read through against the TypeScript
project and corrected (0.33).

The site has its shell (0.19 to 0.21): a top bar with settings on
every page; a left pane with a language's topics; on a topic page a
right pane with the page's own sub-topics; both panes open, compact
or, for the right one, hidden; a theme of system, light or dark; six
colour tones for the top bar and left pane; a home page that states
the aim and lists the languages, with a search that appears once
there are nine; and a manifest and a service worker that make the
site an installable app with an offline copy. The fourth input, a
reference and not a course, is written into the docs and the
language agents (0.22).

For the fifth input the whole of it was rewritten the same day in
strict TypeScript and is built from `src/` into `dist/` (0.26 to
0.29, #18, #19): the shell as ten modules, the site map as typed
data, the service worker, the tenses page's script as typed data,
drawing code and wiring, and the tools. The tests of every kind are
written (#20, [testing.md](testing.md)): the type checker, the
linter, unit, property, DOM, built-site and repository tests, and
browser tests in Chromium, Firefox and WebKit and at phone size,
with the offline copy, accessibility rules and screenshots. They
found faults that were fixed (0.32): the offline fallback, which
served a page that could not load its files; a table wider than a
small phone; a tooltip and a link without a proper name; a page
without a description; a view switcher that could jump back while
it moved.

The tests pass (0.30, 0.31, 0.11, 0.35 to 0.38): `npm test` ran from
start to end on 2026-12-12 with nothing failing; no browser test
failed over three runs of the whole suite; the coverage floor is set
from a full run; sixteen screenshots are kept for Windows, each
looked at. The built site was gone through by hand in Chrome.

The repository is settled (0.9): `visual-grammar`, public from its
first push; MIT for the code and CC BY-SA 4.0 for the text and
drawings; the research images kept on the PC (#14 to #16). The
licence files, `LICENSE` and `LICENSE-CONTENT`, name Ramy Ezzat
(0.25). Topic pages are named `<language>/<topic>.html` (0.17, #17).

The repository is public at
https://github.com/visual-grammar/visual-grammar since 2026-12-12
(0.13); the site is published at
https://visual-grammar.github.io/visual-grammar/ since 2026-12-13
(0.15), by CI, which runs every test (0.14). The designer reviewed the
rebuilt shell on 2026-12-19 and its eight findings were fixed the same
day (0.23); the owner installed the app on a desktop and an iPhone
and read it offline on 2026-12-25 (0.24). No test
says whether the grammar is right: the tenses page was drawn before this
plan; on 2026-12-19 the linguist wrote its brief and reviewed it, with
thirty findings (1.1), and two of its three overview views, found close
to a chart in the research folder, were removed on the owner's word
(Q47). On 2026-12-20 the findings were fixed, the marks redrawn and the
grid given drawings (Q51), and the linguist and the designer found
nothing open (1.2); on 2026-12-27 it was checked against Cambridge and
Oxford, and the owner read it: it is reviewed (decision #10). The owner
approved the site in the preview (0.8). Inputs are held to their first
commit (0.34). The security review is done and the threat model agreed
(0.12, #23); the repository will live in an organisation of the
project's own (#21), and sessions reach it with a token for it alone
(#22, 0.40). The build and the preview refuse links and other hosts
(0.42). Every page carries a content security policy, which Chromium,
Firefox and WebKit are tested to obey (0.43, #24), and the build loads
no file from outside `src/` into a script (0.44). The organisation
`visual-grammar` exists (0.39), the ask rules cover every shell tool
(0.41), and the owner made the first push from their own login (0.13,
Q30). CI passes on GitHub for every push to `main` and every pull
request since 2026-12-13 (0.14). The site is published by CI for every
push to `main` that passes, once the owner approves the deploy (0.15;
Q39, since 2026-12-18).

The sixth input is being built (0.45, #25):
settings will show the release, a number raised by hand with the
commit it was built from (Q36); a page that stays open will ask the
site for a newer release as it opens, when it comes back into view
and hourly while in view, and float a refresh button at the bottom
that stays until pressed or closed (Q37). Before it is built the
architect settles how a page asks and how a refresh gets past the
caches (0.46), `security` weighs the first request the site makes of
its own accord (0.47), and the designer draws it (0.48). Then the
build's stamp, settings, the button, and two releases seen at the
public address (0.49 to 0.53). These are Phase 0 tasks and its exit
(0.16) waits for them. On 2026-12-19 the architect settled the
check (a file `release.json`, fetched past every cache; Refresh step
by step; a fifth key for a closed notice, Q45), `security` weighed
it, with three musts for the build, and the designer drew it: #25 is
accepted. The same day the build began stamping each release (0.49),
and settings shows it, with a notice and Refresh when the site serves
another build (0.50, 0.51), tried with two builds served on the PC.
The first number, 0.1.0, and who raises it were set the same day
(0.53). Two releases were seen at the public address in Chrome on
2026-12-19, the newer offered and refreshed onto, and in the
installed app by the owner on 2026-12-25 (0.52).

Since 2026-12-18 sessions reach GitHub with a fine-grained token for
this repository only, kept in an ignored settings file (0.40, Q38), and
every deploy waits for the owner's approval (Q39); 0.40 ends once the
token, whose value reached a session's transcript, is regenerated (the
owner's, later); a deploy waited and refused the token's approval on
2026-12-19. Since 2026-12-18 sessions push their branches, open a pull
request and move `main` once its CI passes, behind a guard that refuses
a push without the token, and decide small choices themselves, writing
them down (0.54, Q42, Q43); PR #2 went the whole way on 2026-12-19, and
PR #3 (0.46 to 0.51) the same day; the deploy that waited was approved
by the owner and went live. On 2026-12-20 the Firefox hang seen three
times in CI met a limit on the worker's wait for the network, four
seconds, then the kept copy (0.55, Q52), its cause still not shown; and
the worker's error of 2026-12-19 was explained, a load the page gave up,
which no longer fails a test. By 2026-12-27 every colour pair was
measured and what failed was fixed (1.3): deeper past and present in
light, fades that say "not stated" by their broken shape, a focus ring
on the filters. The prepositions page was drawn, built, reviewed and
read by the owner the same day (1.5 to 1.8), and published with the
tenses page as checked against Cambridge and Oxford. The keyboard's
faults are mended, the tenses page prints whole, the names of the icons
show on Tab and touch, and the owner heard the pages with VoiceOver
(1.4, 2026-12-31). Ten runs of CI passed with no page left hanging
(0.55). Topic pages share one style file, and a new one has its template
(1.9, #26); the built pages are checked harder (1.20), and a page can
start no worker but the site's own (1.19, Q59); the Quantity and
Conjunctions pages have their scope (Q56, Q57), their briefs and their
drawings (1.10, 1.11, 1.14, 1.15), and are built (1.12, 1.16), reviewed
by the linguist, the designer and the reviewer, and read by the owner
(Q58; 1.13, 1.17); the drawings of every topic page suit the computer's
contrast mode (1.21). Both went live on 2026-12-31, which ends the phase
(1.18), and a struck example now says to a screen reader that it is wrong
(1.22). Next: Phase 2, which begins with the owner's answers to Q9 and
Q10 (2.1).
Firefox's rare hang on GitHub came back and was traced to the site's own
worker, which no longer waits for its claim on the open pages (B.9).
0.40 and 0.54 end once the token is regenerated.

## The phases

| Phase | Name | Exit |
|---|---|---|
| 0 | Foundation | The site is on GitHub Pages with its shell and the tenses page; the docs, the team and the tests exist; CI is green |
| 1 | English | Four English topics published, each reviewed by the linguist and read by the owner |
| 2 | Arabic | Four Arabic topics published, each reviewed by the linguist and read by the owner |
| 3 | Open to contributors | A person who has never seen the repository can add a page from `CONTRIBUTING.md` alone, and it is checked and reviewed by the written process |
| 4 | More languages | A third language has a reviewed page, and the process is corrected from what that showed |
| B | Backlog | Ideas no phase has taken yet |

## Phase 0: Foundation

**Goal.** Everything a topic page needs around it, and a place to
publish it. **Owners.** project-manager, architect, frontend, devops,
security.

**Exit.** The public address shows the home page, both language pages
and the tenses page, each opened and working there, and the app
installs from it and opens with no connection; the licence files
are in the repository from its first push; `npm test`
passes locally and in CI; the security agent has reviewed the shell
and the hosting and no Critical or High finding is open; the owner has
looked at the site and said so.

Nothing in this phase is pushed, published or made public without the
owner's word (0.13, 0.15).

## Phase 1: English

**Goal.** The four topics of the first input, in English, each as a
reference page (decision #11): tenses, prepositions, quantity,
conjunctions. **Owners.** linguist-english,
designer, frontend, reviewer.

Each topic goes the same way (the `new-topic` skill): a brief from the
linguist, a drawing vocabulary from the designer, the page from
frontend, then the language review and the general review. The tenses
page existed already, so it started at the review (1.1, done
2026-12-19: thirty findings, fixed in 1.2). After the
second page, the architect decides what pages share and the template
is written (1.9, Q8). Before it, two findings of the re-check of the
content security policy: whether a worker a page starts can be held
by it (1.19), and two more checks of the built pages (1.20).

**Exit.** Four topic pages published. Each has a brief, a recorded
language review with no open finding, the owner's reading, and passes
the checks. Every colour pair used has a measured contrast.

## Phase 2: Arabic

**Goal.** The same four topics in Arabic, explained in English (#3).
**Owners.** linguist-arabic, designer, frontend, reviewer.

Arabic does not divide its grammar the way English does, so the phase
starts by settling the conventions (2.1, Q9, Q10) and mapping Arabic's
own categories onto the four topics (2.2). Pages that mix two writing
directions are designed before one is built (2.3, Q11), and the shell
is run with right-to-left text (2.4).

**Exit.** Four Arabic topic pages published, each with a brief, a
recorded review, and the owner's reading as a native speaker.

## Phase 3: Open to contributors

**Goal.** Others can add a correction, a topic or a language, and the
project can take it in safely. **Owners.** contributions, security,
devops, project-manager.

**Exit.** The site says which licence covers what (3.1). `CONTRIBUTING.md`,
the issue and pull-request templates and the page template exist. CI
checks a pull request from a fork without giving it any secret. A
dry run by a fresh session, given only `CONTRIBUTING.md`, ends in a
page that passes. The security agent has reviewed the path a
contribution takes. Then the owner invites people (3.9).

## Phase 4: More languages

**Goal.** Take in languages the owner does not speak. **Owners.**
contributions, linguist, the new language's linguist.

**Exit.** One contributed language has a page marked reviewed under
decision #10, and [contributing.md](contributing.md) is corrected from
what the first contribution showed.

## Backlog

Not planned. Each needs an input or the owner's word before it becomes
a phase: search across topics; pages explained in the language itself;
the same topic in two languages side by side; a custom domain; print
sheets; practice exercises.
