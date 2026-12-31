# Tasks notes

The evidence behind each tick in [tasks.md](tasks.md), by task number,
and the session log. tasks.md stays a list of tasks; everything said
about a task is said here.

## Phase 0

### 0.1 The first two requests recorded

Done 2026-12-12. The owner's two messages were written verbatim to
[inputs/input-001.md](inputs/input-001.md) and
[inputs/input-002.md](inputs/input-002.md), each under a heading and a
provenance line. The first was sent twice (the first turn was
interrupted to change the model); it is recorded once, with the line
breaks and indentation of the paste.

### 0.2 The three shaping questions

Done 2026-12-12. Asked directly, each with options and a
recommendation. The answers:

- Q1, where agents and skills live: "Same as flint (Recommended)".
  Became decision #1.
- Q2, the name: "Visual Grammar". Became #2.
- Q3, the language of explanation: "English first (Recommended)".
  Became #3.

### 0.3 The shell

Done 2026-12-12, in the same session that received the first input,
before the plan existed.

This is the first shell: one left pane with a "Topics" button on
narrow screens. It was replaced the same day (0.19); what follows
records what was seen then. For the rebuilt shell the tenses page
also gained a mark on its own bar (`data-vg-standalone`) and one
listener (`vg:navigate`).

Written: `assets/site-data.js`, `assets/shell.js`, `assets/site.css`,
`index.html`, `english/index.html`, `arabic/index.html`, `.nojekyll`.
Changed: `english/english-tenses.html` gained three lines in `<head>`
(a comment and the two script tags) and nothing else.

Run: `node --check` on `assets/shell.js` and `assets/site-data.js`,
both clean. The folder was served with `python -m http.server` on
`127.0.0.1:8765` and opened in Chrome.

Seen, at a 1700 px viewport:

- Home: the heading, a card for English ("1 of 4 topics ready"), a
  card for Arabic ("4 topics planned"), the "Add a language" card.
- `english/index.html` and `arabic/index.html`: the pane on the left,
  "Overview" current, four topic cards; in Arabic all four planned,
  with their Arabic titles.
- `english/english-tenses.html`: the pane at 264 px, `<body>` with a
  264 px left margin, "Tenses" current, no sideways scroll, the
  page's 50 drawings rendered, the carousel at its height.
- The pane's links: home, both language pages, the tenses page, all
  resolving under the served root.
- Theme: the pane's button set `data-theme="light"`; after going to
  another page the page was still light, read from `localStorage`.
- Console: no error on any of the four pages.

Seen in an 820 px frame (the window would not shrink, so the tenses
page was loaded in an iframe of that width; media queries follow the
frame): the pane off screen and `inert`, no body margin, the "Topics"
button showing, no sideways scroll. The button opened the drawer and
moved focus into it; Escape closed it and returned focus to the
button. The Arabic page in a 390 px frame: one column, no sideways
scroll.

Not done: opening the site from `file://`; any browser but Chrome;
a phone; a screen reader; printing; the right-to-left branch of the
shell; the site under a `/<repository>/` path. Each is marked
(to verify) where the docs mention it, with its task.

Found: an Arabic run inside an English sentence, unmarked, wraps in a
confusing order. The topic descriptions in the site map were put back
to plain English and the rule went into
[content.md](content.md) § Mixed directions. On a narrow screen the
"Topics" button covers a small patch of the page at the bottom left.

### 0.4 The doc set

Done 2026-12-12. Written by the main session, not by the owning
agents: the seventeen documents listed in [README.md](README.md).
[security.md](security.md) is a first version and has not been
through the security agent (0.12). The contrast of the tokens in
[design.md](design.md) is not measured (1.3). Nothing in
[languages/english.md](languages/english.md) or
[languages/arabic.md](languages/arabic.md) has been checked by a
linguist agent or confirmed by the owner (1.1, 2.1, 2.2). Every
relative link in `.ai/`, in the agents, in the skills and in the two
root documents was resolved by a script on 2026-12-12, after the
changes for the third and fourth inputs.

### 0.5 The agent team

Done 2026-12-12. Eleven agents in `.claude/agents/`: project-manager,
architect, designer, frontend, devops, security, reviewer,
contributions, linguist, linguist-english, linguist-arabic. Written,
not yet run: no agent has been given a task.

### 0.6 The skills

Done 2026-12-12. Eleven skills in `.claude/skills/`: new-input, plan,
ask, land-task, docs-sync, commit, design, new-topic, new-language,
language-review, contribution-review. Written, not yet run. `commit`
cannot run until the repository exists (0.10).

### 0.7 The root files

Done 2026-12-12. `CLAUDE.md`, `README.md`, `.gitignore` (which keeps
`topics-research/` out of git, pending Q6) and
`.claude/settings.json` (asks before an edit under `.ai/inputs/`, to
the settings themselves or under `.github/`, and before a push, a
tag, a remote, a pull request or issue action, or a change to a
GitHub repository; denies a force push and deleting a repository).
The settings were written, not exercised: they take effect from the
next session, and there is no repository yet for `.gitignore` to act
on.

### 0.18 The third and fourth requests recorded

Done 2026-12-12. `inputs/input-003.md` and `inputs/input-004.md`
hold the owner's words. The third is verbatim except one passage,
which says where the colour tones come from: the owner said nothing
about that device may enter the project, and chose to have the
passage left out with its place marked (Q16).

### 0.19 The shell rebuilt

Done 2026-12-12. `assets/shell.js` rewritten; `assets/site.css`
trimmed to the generated pages. Served by
`python -m http.server 8765 --bind 127.0.0.1` and opened in Chrome on
the owner's PC with the saved choices cleared first.

- `node --check` passed for `assets/shell.js`, `assets/site-data.js`
  and `sw.js`.
- Tenses page at a 1700 px viewport: `<body>` margins 48 px top,
  264 px left, 240 px right; the page's own bar not displayed; the
  right pane listed 16 entries (4 sections, 12 tenses); no horizontal
  scroll; no console error.
- From settings: both panes set to compact gave margins of 56 px and
  30 px; the right pane's button in the bar hid it (margin 0, pane
  not displayed) and brought it back; each choice was in
  `localStorage`.
- With the page's own filter set to "past", the right pane's "Future
  perfect" set the filter back to "all", moved the card under the
  bar and set the address to `#future-perfect`.
- The current entry: first seen wrong (of two cards side by side the
  later one was marked). Fixed: of entries at the same height, the
  one the address names, else the first. After the fix "Future
  perfect", "Future perfect continuous", "The grid" and "Past simple"
  were each marked when chosen.
- In an 820 px frame: no side margins; both panes `inert` and off
  screen; the left button opened the left drawer with focus on the
  first language chip, labels shown; Escape closed it and returned
  focus to the button; the right button opened the right drawer
  (300 px); choosing an entry closed it and moved the page.
- In a 390 px frame, a language page: one column, no horizontal
  scroll, no right pane, the path hidden.

Not checked: Firefox, Safari, a real phone, touch, a screen reader,
print, `file://`, a `/<repository>/` path, right-to-left (2.4), the
compact tick rail with a keyboard. No designer has reviewed it
(0.23).

### 0.20 The look

Done 2026-12-12, same session. The theme button in the bar stepped
Light, Dark, System, and `data-theme` followed. From settings, Aurora
set `data-tone="aurora"` on `<html>` and on the shell, saved it, and
set the browser's `theme-color` to `#0b0f19`; Slate teal with the
light theme showed a dark teal bar and left pane around a white page.
Seen by screenshot: Plain dark, Aurora dark, Slate teal light and
dark. Nordic night, Ember, Forest and Graphite were seen only as
swatches in settings. No contrast was measured (0.23).

### 0.21 The home page, the search, the app

Done 2026-12-12, same session.

- Home shows the heading, the lead, "Why pictures" with its two
  paragraphs, then the two languages and "Add a language".
- Search: with `searchFrom` lowered to 1 the box appeared; "arab" and
  "عرب" each left only Arabic; "zz" left no card and showed "No
  language matches."; an empty box restored both cards. `searchFrom`
  was put back to 9 and the box was then absent.
- App: the page had its manifest link; a service worker was
  registered; Chrome fired `beforeinstallprompt`, shown by the
  "Install as an app" button appearing on the home page and in
  settings; the cache `vg-v1` held `/`, the three index pages, the
  tenses page, `site.css`, `site-data.js`, `shell.js`, the manifest
  and the 192 px icon.

Not checked: the install itself, on any device; reading with the
network off; iOS; the manifest under a `/<repository>/` path (0.24,
0.15). The service worker has had no security review (0.12,
SEC-005).

### 0.22 A reference, not a course

Done 2026-12-12. Decision #11. Rewritten for it: the home page's
copy, [overview.md](overview.md), [content.md](content.md), the two
language files, the three linguist agents (describers of the
language, not teachers; "complete within the scope" added), and the
words "teaches" and "learner" in the other agents and docs. "Teaching
model" remains where it names the twelve-tense grid, which is one.

### 0.9 The repository settled

Done 2026-12-12. Q4 to Q6 were asked together, each with its options
and a recommendation, and the owner chose the recommendation each
time: the repository is `visual-grammar`, public from its first push
(#14); MIT for the code and CC BY-SA 4.0 for the text and drawings
(#15); the research images stay on the PC, out of git (#16). Brought
in line: the plan's Phase 0 and Phase 3 exits (the licence files now
come before the first push, 0.25; 3.1 keeps only saying on the site
which licence covers what), [infra.md](infra.md),
[contributing.md](contributing.md), [content.md](content.md),
[security.md](security.md) (T7, SEC-003), [overview.md](overview.md),
`README.md`, `.gitignore`'s comment, the contributions agent and the
contribution-review skill.

Not done: the licence files themselves; they name a holder, which is
the owner's to choose (Q17, 0.25). Nothing is created on GitHub.

### 0.17 Topic file names

Done 2026-12-12. Asked with 0.9's questions (Q7); the owner chose
`<language>/<topic>.html` (#17). `english/english-tenses.html` was
renamed `english/tenses.html` (no repository yet, so a plain move).
Changed with it: the topic's `href` in `assets/site-data.js`, the
`<noscript>` links in `index.html` and `english/index.html`,
[architecture.md](architecture.md), [design.md](design.md),
[languages/english.md](languages/english.md),
[security.md](security.md) (SEC-001), the designer and frontend
agents and the language-review skill. The input file and the
evidence above under 0.3 keep the old name, as written then.

Run: `node --check assets/site-data.js` clean. With the preview on
`127.0.0.1:8765`, `english/tenses.html` answered 200 and
`english/english-tenses.html` 404. The home page, served and from
`file://`, linked to `english/tenses.html`; the page rendered with its
shell, "Tenses" current in the left pane, no uncaught error. A
search for `english-tenses` in every HTML, JS, JSON and manifest file
found nothing.

Not checked: the offline copy in the preview browser still holds the
old address until its cache is cleared; harmless, since nothing links
to it.

### 0.8 The owner's look

2026-12-12, the folder part. `index.html`, `english/index.html`,
`arabic/index.html` and the tenses page were each opened from
`file://` in headless Edge at 1700 px: each rendered with the top bar
and, on the language and topic pages, both panes; the tenses page
showed its carousel and the right pane's 16 entries; no page logged
an error. The shell names `index.html` in every link to a language
or home, so the links hold without a server: the home page's links
came out as `file:///…/english/index.html`, `…/arabic/index.html` and
`…/english/tenses.html`. The service worker does not run from
`file://`, as expected (decision #13).

Not done: clicking through the panes by hand from `file://`; the
owner's own look at the site and the plan, for which the preview was
started on `127.0.0.1:8765` and opened in Chrome.

2026-12-12, fourth session: the owner looked at the site in the
preview (`npm run preview`, `127.0.0.1:8765`) and wrote "the
preview approved", with no correction. Marked `[~]`: the approval
named the preview, and the plan's reading is the owner's to confirm.
The same day the owner wrote "preview is good, so 0.8 is good": done.

### 0.26 The fifth request recorded

2026-12-12. `inputs/input-005.md` holds the request verbatim and is
indexed in [README.md](README.md). Two questions were put with
options and a recommendation, and both answered with the
recommendation: Q18 (built into `dist/`) and Q19 (TypeScript reaches
every topic page). They are decisions #18 and #19; #20 records the
kinds of test, and #4, #7 and #13 carry amendments.

### 0.27 The source under `src/`, built into `dist/`

2026-12-12. The pages, styles, icons and manifest were moved into
`src/`. `tools/build.ts` writes `dist/`; `tools/serve.ts` serves it
on this machine only; `package.json` holds the commands and twelve
tools, each pinned to an exact version, none shipped. `dist/`,
`coverage/` and the test reports are ignored by git.

Evidence: `node tools/build.ts` builds 16 files in about 0.2 s. The
tests of the tools (`tests/unit/tools.test.ts`) and of the built site
(`tests/site/dist.test.ts`, 61 tests) pass: every page of the site
map and no other, every link resolving, no other host named, the
worker's list equal to the files. npm blocked esbuild's install
script; esbuild works without it.

### 0.28 The shell, the site map, the worker and the icon tool

2026-12-12. `assets/shell.js`, `assets/site-data.js`, `sw.js` and
`tools/make-icons.py` were rewritten as `src/shell/` (ten modules),
`src/site-data.ts`, `src/sw.ts` with `src/sw-core.ts`, and
`tools/make-icons.ts`; the old files were deleted. A page now loads
one script. The icons were drawn again by the new tool: their pixels
differ slightly from the old ones, and `icon-192.png` was looked at.

Evidence: `npm run typecheck` (both projects) and `npm run lint`
report nothing. The unit and DOM tests of these modules pass.

### 0.29 The tenses page's script as typed modules

2026-12-12. The inline script of `english/tenses.html` became
`src/english/tenses.ts` and `src/english/tenses/` (`data`, `draw`,
`markup`, `page`). The data lines were copied by script, not retyped.

Evidence, from the agent that did it: the old script and the new
bundle were run against the same page in a simulated document and
compared after each of 65 steps (resizes, filters, links, the
tooltip, the carousel, drags, the theme), with and without reduced
motion, plain and minified: identical every time. Not compared in a
real browser. Its notes on the original, kept as they were, are in
the session log below.

### 0.30 The Vitest suites

2026-12-12, last full run (`npx vitest run --coverage`): 620 tests
in 17 files, 615 passed, 5 failed.

- Two were the documents: the evidence for 0.26 to 0.32, now written
  here, and one line of testing.md wider than 80 columns, now
  wrapped. `npx vitest run tests/repo`, run again afterwards: 88 of
  88 passed.
- Three were `tests/unit/icons.test.ts`, each timed out at 5 s while
  drawing a 512 px icon under the coverage run. They had passed (11
  of 11) when run alone. A slow test, not a wrong icon; it goes with
  0.35.

No coverage floor is set (0.37); the table of the last run was not
read into this file.

Closed 2026-12-12, fourth session: the three icon tests were given the
time they need (0.35), the floor was set (0.37), and the suites passed
inside `npm test` (0.38): 17 files, 620 tests, all passed. The
server test was made real on the way (0.33).

### 0.31 The browser tests

2026-12-12. Eight files in `tests/e2e/`. The last run of all of them
but the screenshots, in all five projects: 233 passed, 2 failed, 33
skipped (tests that belong to one engine or one size). One failure
was the tenses page's view switcher (fixed, 0.32). The other was
"paint a colour tone…" in WebKit, over its 30 s limit.

That test, repeated: alone in WebKit, one at a time, 10 of 10 passed
in 43 s; ten in parallel, 10 of 10 passed, one taking 21.5 s; beside
the rest of the suite it failed 2 of 4. It tries six tones in a row
and is slow in WebKit under load; nothing was seen to be wrong with
the page. To settle: 0.35.

`visual.spec.ts` has never run and no screenshot is kept (0.36).
After the last fixes only parts of the suite were run again, not the
whole (0.38).

Closed 2026-12-12, fourth session: the tone test split and the
accessibility file given its time (0.35), the screenshots kept
(0.36), and the whole suite passed inside `npm test` (0.38).

### 0.32 What the tests found, fixed

2026-12-12. Each was a failing test first.

- **Offline, a page never kept** was answered with the home page's
  markup at the wrong address, so its files did not load. The worker
  now sends the reader to the home page itself
  (`src/sw-core.ts`). Seen: the four offline tests pass in Chromium.
- **The language chip in the compact left pane** had a spoken name
  that did not contain its visible text. The name was removed; its
  title remains.
- **The tenses page's tooltip** had a tooltip role and no name while
  empty. It is now hidden from every reader until it has content.
- **Two tables on the tenses page** were wider than a 320 px screen.
  Under 420 px their cells are tighter and their headings wrap; the
  page was measured at 320 and at 300 px with no sideways scroll.
- **The tenses page had no description** in its head. Added.
- **The tenses page's view switcher** could jump back to the view it
  was leaving when the move there paused for longer than 90 ms, so
  the next press went to the wrong view. It now holds the view asked
  for until it arrives or the reader takes hold of the track. Four
  tests added; the tenses tests pass, 271 of 271.

Seen after the first five: the full browser run above, in which the
accessibility and narrow-screen tests passed in every project. Seen
after the sixth: the shell and tenses files four times over in
Chromium and WebKit, where no tenses test failed.

### 0.33 The team and the docs

2026-12-12. `.claude/agents/tester.md` and [testing.md](testing.md)
are written. An agent brought security.md, infra.md, usage.md,
conventions.md, contributing.md, overview.md, design.md, content.md,
the two language files, the root README, the other agents and the
skills in line; the main session did architecture.md,
design-decisions.md, questions.md, plan.md, features.md, this file,
the index and CLAUDE.md. Not ticked: nobody has read the result
through, and three choices in it are not the owner's yet (session
log).

Closed 2026-12-12, fourth session. The `reviewer` agent read the
docs, the agents and the skills through against `src/`, `tools/`,
`tests/` and the configuration, and changed nothing. It found no stale
file name, no missing command, no broken link and no prose line over
80 columns. What it did find, each now corrected:

- security.md said unit tests hold that the preview listens on this
  machine only; the test checked the address it had chosen itself.
  `tools/serve.ts` now has `listenLocal`, which `serve.ts` and
  `dev.ts` both use, and `tests/unit/tools.test.ts` holds its
  address and that no file in `tools/` calls `.listen(` anywhere
  else. Seen failing with a direct call added to `dev.ts`, then
  passing with it removed.
- `playwright.config.ts` retried a failed test once in CI, against
  the tester's and devops' rules. Now never; testing.md says so.
- design.md, design-decisions.md (#12), features.md and testing.md
  called the tones' contrast unmeasured, though
  `tests/unit/tone-contrast.test.ts` works it out; each now names it.
- usage.md, overview.md and README.md claimed a passing `npm test`
  or an install before either was so; plan.md counted 0.33 as done;
  features.md gave the licence files the wrong task; infra.md marked
  as planned what settings.json already does; architecture.md said a
  page loads one script and left files out of its tree; decision #5
  rejected a build for a reason #18 has since removed; testing.md
  missed a source scan, a screenshot, two budgets, and the time
  limits; two skills pointed at sections CLAUDE.md does not have.

The three choices: `tester` stays among the roles in contributing.md,
since it owns the tests a contribution brings; `tsconfig*.json` and
`eslint.config.js` go to `devops`, with the tools and the lock file,
their strictness held by conventions.md § 8. Whether a contribution
may run anywhere but CI before `security` has read it is the owner's
(Q21, needed by 3.8); contributing.md marks it **(proposed)**.

### 0.35 Nothing intermittent

2026-12-12. The WebKit tone test did not stall: its trace showed
about fifty calls to the browser in a row, each 150 to 1000 ms under
load, 23 to 25 s in all against a 30 s limit, with no single step
waiting. It is now one test per tone, each reading the five styles it
judges in one call (`toneLook` in `tests/e2e/fixtures.ts`), plus one
for a reload and Plain. The accessibility file was the next nearest
the limit, 18 to 23 s a page in Firefox and WebKit, and has 60 s; the
three 512 px icon tests, about 2 s each under coverage alone, have
30 s. Why each has its time is written beside it and in testing.md.

Run: the whole browser suite but the screenshots, three times over
(`--repeat-each=3`, 7 min): 759 passed, 99 skipped, 0 failed, 0
flaky. The tone tests were no longer among the slowest.

### 0.36 The first screenshots

2026-12-12. `npm run test:visual:update` wrote sixteen pictures to
`tests/e2e/__screenshots__/win32/`; each was opened and looked at.
The card of the present perfect had the shell's top bar drawn across
it, under its heading, where the card ran past the top of the window
for the picture. The shell is now hidden for that one picture and
the card was taken again; the new picture shows its formula line.

The test had passed against the wrong picture: a pixel counted as
changed only past 0.2 on Playwright's scale, and a near-black bar on
a dark grey card stays under it. At 0.05 the wrong picture fails
(25,019 pixels, 4%) and at 0.1 it passes; the sixteen passed at 0.05
five times over (80 of 80). `playwright.config.ts` now says 0.05.
`--update-snapshots` keeps a picture that passes, so a wrong one is
rewritten with `--update-snapshots=all`.

Seen and left as they are: every tone on the dark theme only; the
tenses lead still says "learners" (1.1).

### 0.37 The coverage floor

2026-12-12. From the full run: statements 94.96%, branches 94.81%,
functions 96.01%, lines 94.07%. The floor in `vitest.config.ts` is
each rounded down: 94, 94, 96, 94. Seen to bite: with a lines floor of
99 given on the command line, the run printed that 94.07% does not
meet 99% and exited 1, all 620 tests having passed.

### 0.38 `npm test` from start to end

2026-12-12, on the owner's PC. `npm test`, exit 0: the type checker
and the linter, nothing; Vitest, 17 files, 620 tests passed, coverage
over the floor; Playwright, 269 passed and 33 skipped in 3.5 min, 0
failed. The skipped are those that belong to one engine or one size,
each saying why. Changes after this run: the docs, the licence files,
`retries: 0`, and `listenLocal` with its test; the parts they touch
were run again (below, and 0.10).

By hand, in Chrome on the owner's PC, `npm run preview` at
`127.0.0.1:8765`, the old worker and cache of that address cleared
first: home, with its install offer; "Open English"; the Tenses card;
the Arrow sketch view; "Future perfect" in the right pane, which moved
the page to its card, marked it current and set `#future-perfect`;
the bar's theme button to light; settings, the Forest tone and a
compact topics pane, after which the bar and the pane were green and
the page still white; the Arabic page, which kept tone, theme and
pane. The console showed no error on the tenses page or the home page
when reloaded; the worker controlled the page and kept one cache. The
saved choices were cleared afterwards.

Not done by hand: Firefox, Safari, a phone, a screen reader, from a
folder; the browser tests cover all but the screen reader, which is
1.4.

### 0.11 One command

2026-12-12. `npm test` runs the type checker, the linter, the unit,
DOM, built-site and repository tests with the coverage floor, and the
browsers, in that order, stopping at the first that fails
(`package.json`). Its first run from start to end is under 0.38.

### 0.24 The app on a desktop and a phone

2026-12-25, by the owner, from the public address: the app installed
on a desktop and on an iPhone, from Safari, each opened from its own
icon, and read with no connection; in the installed app the Refresh
notice showed for a newer release and Refresh brought it (0.52). The
owner's word: all good. What the owner saw is not written down in
more detail: no picture was kept, and whether iOS Safari joins the
top bar and the pane into one surface (design.md) rests on "all good"
alone. Android was not tried.

### 0.25 The licence files

2026-12-12. The owner named the holder, "Ramy Ezzat" (Q17), and chose
the layout (Q20). `LICENSE` is the MIT licence with that name and
2026. `LICENSE-CONTENT` is a notice of what it covers, then the
CC BY-SA 4.0 legal code as Creative Commons serves it
(`creativecommons.org/licenses/by-sa/4.0/legalcode.txt`), whose
SHA-256 in the file equals that of the download. README.md names
both; decision #15 records the layout.

### 0.12 The security review, and the threat model agreed

2026-12-12. The `security` agent read, line by line, the shell, the
site map, the worker, the tenses page's script, the build and the
tools, the lock file, the hosting plan and `.claude/settings.json`,
ran `npm ls --all` and `npm audit` (no vulnerability known), tried
one finding in a scratch folder, and rewrote [security.md](security.md)
alone. Nothing Critical or High. Medium: SEC-002 (no content security
policy), SEC-004 (sessions on the owner's login), SEC-006 (a link
under `src/` is built and served: tried, the preview answered with a
file outside its folder), SEC-007 (one origin for every Pages site of
an account), SEC-008 (every ask rule names only the Bash tool),
SEC-009 (a page can register a second worker). Low and Info: SEC-010
to SEC-015. Closed: SEC-003, SEC-005. The main session checked the
settings and that the owner's account has no Pages site.

The owner answered, each with the recommendation: the threat model
agreed for Phases 0 to 2 with three risks accepted by name (Q24,
#23); the repository in an organisation of the project's own (Q22,
#21); sessions on a token for this repository only (Q23, #22). Open:
the organisation's name (Q27), a content security policy (Q25), a
fork's workflow (Q26). The fixes are tasks: 0.39 to 0.42 before CI,
SEC-011 and SEC-015 with 0.14, SEC-007's worker scope with 0.15,
SEC-009 and SEC-010 with 3.6.

Not checked by anyone: a browser against the findings, the tools'
own code, what the PC's git and `gh` credentials can reach.

Told to the owner and kept out of the repository (principle 9): a
registry token in the user's npm settings on this PC, which any tool
run here can read.

### 0.13 The GitHub repository, and the first push

2026-12-12, on the owner's word and by the owner's hand (Q30). The
owner required two-factor authentication in the organisation, then
created the empty public repository `visual-grammar/visual-grammar`.
The session checked both with `gh api` (`two_factor_requirement_enabled`
true; public, size 0) and added the remote; `git ls-remote` showed no
ref. Every commit's author and committer address was the noreply one.

The first push was refused: "the receiving end does not support this
repository's hash algorithm". The owner had created the repository
with SHA-256; the local history is SHA-1, and git cannot push between
the two. GitHub's documentation, read the same day, says the
algorithm cannot be changed after creation and SHA-256 repositories
are in public preview. The owner recreated the repository with SHA-1
(Q31), and the session read `object-format=sha1` from it, no ref, and
the ruleset again.

The owner pushed from their own login (`! git push -u origin main`).
Evidence: GitHub's `refs/heads/main` is `6f133b4`, the local `main`;
GitHub holds 6 commits and 141 files, the number git tracks here, none
under `dist/`, `node_modules/` or `topics-research/`. The ruleset
"Restrict deletions" is active on the default branch: deletion and
force pushes blocked, no one may bypass it.

Not checked: CI (none yet, 0.14); the public site (0.15).

### 0.39 The project's GitHub organisation

2026-12-12. The owner created `visual-grammar` and wrote "added
https://github.com/visual-grammar" (Q27). GitHub's public API, read
the same day without a login: type Organization, created
2026-12-12T19:31:08Z, no repository; `visual-grammar.github.io`
answers 404, so nothing is on the origin yet. Read as the owner with
`gh api`: the Free plan, members' base permission read, two-factor
authentication not yet required. The Actions settings could not be
read: the session's login lacks the organisation-admin scope, and it
was not widened (#22). Recommended to the owner and not yet seen
done: require two-factor authentication; allow fine-grained tokens
with approval and restrict classic ones; Actions read-only, unable to
approve pull requests, GitHub's own actions only (SEC-015, 0.14).

### 0.41 The ask rules in every shell tool, for `.claude/` and all of `gh`

2026-12-12. The owner chose to have the session write the new
`.claude/settings.json` and approved the edit. Each `Bash(...)`
rule, in ask and in deny, has a `PowerShell(...)` twin;
`Edit(/.claude/**)` replaces the rule for the settings file alone;
the inputs rule is anchored at the project (`Edit(/.ai/inputs/**)`);
`gh` asks as a whole. The rules were checked first against Claude
Code's documentation of the same day: a Bash rule does not cover the
PowerShell tool; `/` anchors at the session's starting folder; Edit
rules cover Write; ask beats allow; ask rules still prompt in auto
mode.

Evidence: the file as committed; a `gh --version` run after the
change, which no rule asked for before, waited about 13 minutes
before it ran, as a prompt would; the `security` agent read the new
file against the old one and closed SEC-008. Not tried: each other
rule, since each would ask the owner.

Left: SEC-018, what the rules still miss (`git.exe`, `node -e`,
`git credential fill`, writes under `.git/` and `~/.claude/`); no
list of rules is complete, and the token (0.40, SEC-004) is the
bound.

### 0.42 The build and the preview refuse links and other hosts

2026-12-12, on the owner's word ("let's do this fix before the CI").
The build stops at any entry under `src/` that is neither a plain
file nor a folder, naming it (`tools/build.ts`, `listFiles`). The
preview server compares real paths and serves nothing a link takes
out of its folder, and answers 403 to a request whose `Host` is not
`127.0.0.1` or `localhost` with its own port (`tools/serve.ts`,
`staysInside`, `hostAllowed`). A repository test holds that git
tracks no link (`trackedLinks`, `tests/helpers/repo.ts`), tried on a
throwaway repository with the link written into git's index
(`tests/repo/links.test.ts`), so it needs no right to make links.

Evidence:

- Five new unit tests in `tests/unit/tools.test.ts`: a file link and
  a folder junction stop the build; `staysInside`; `hostAllowed`;
  over HTTP, a forged `Host` gets 403 and both links get 404 without
  the secret's text. With each fix undone by hand, all five failed;
  restored, all passed.
- `npm test`, exit 0: types and lint clean; Vitest 19 files, 637
  passed, coverage 95.01/94.75/96.06/94.14; Playwright 269 passed, 33
  skipped by design, 0 failed. The real site builds: no link under
  `src/`.
- The `security` agent tried the fix in a scratch folder outside the
  repository (short names, letter case, `\\?\` paths, `dist/` as a
  junction, a link in a parent folder; `LOCALHOST`, `[::1]`, `127.1`,
  no `Host`) and closed SEC-006 and SEC-013 in
  [security.md](security.md); principle 12 now holds.

Left: a file swapped for a link between the check and the read was
served once in 740 tries, by someone who can already write `dist/`;
the CI checkout without kept credentials (0.14, SEC-015). Found on
the way: SEC-016 (the bundler can read a file outside `src/`; 0.44,
before 0.15) and SEC-017 (submodules; with 0.14).

### 0.43 A content security policy in every page

2026-12-12 to 13, on the owner's word ("yes let's start implement
0.43").
Every page under `src/` opens its `<head>` with the policy proposed
in SEC-002, as a `<meta>`, before `<meta charset>`: principle 13 asks
for it first, and a policy in a `<meta>` governs only what follows
it. The pages are copied as they are; the build does not write it.

Evidence:

- Built-site tests (`tests/site/dist.test.ts`): on every page the
  first four lines are the doctype, `<html>`, `<head>` and the policy,
  word for word; no other `http-equiv`; the character set within the
  first 1024 bytes; and the policy is the one security.md states.
  With the policy taken out of the pages, the four page tests failed;
  with a comment put before it in one page, that page's test failed.
- Every browser test now fails on anything the policy blocks: an
  init script in `tests/e2e/fixtures.ts` turns each
  `securitypolicyviolation` event into a console error. With
  `'unsafe-inline'` taken out of `style-src` for the trial, 24 of the
  27 tests of `pages.spec.ts` failed in the three engines, on the
  pages' and the shell's inline style.
- `tests/e2e/csp.spec.ts`, on every page in Chromium, Firefox and
  WebKit: an inline script written in by page script does not run; a
  script, an image and a request for `example.invalid` are refused,
  each with its event. Chromium reports a refused request and then
  its failure, named `csp`; the other two report none. With the
  policy taken out, all twelve failed.
- `folder.spec.ts` passes in Chromium: from a folder, `'self'` still
  lets the pages load their files.
- `npm test`, exit 0: types and lint clean; Vitest 19 files, 642
  passed, coverage 95.01/94.75/96.06/94.14; Playwright 281 passed, 33
  skipped by design, 0 failed.
- The `security` agent tried the policy in a scratch copy, in the
  same three engines, with a second local server as the other host:
  it is in force from its line on, page script cannot loosen or
  remove it, the CSS ways out are refused, and the site works under
  it from a folder in Firefox and WebKit too. It closed SEC-002 in
  [security.md](security.md); principle 13 now holds.

Left, found by that re-check: a worker a page starts runs under no
policy, since GitHub Pages sends no headers (SEC-019, Medium, to
decide before the template, 1.19); a navigation, a window or WebRTC
reaches another host (SEC-021); Firefox sends the request for an
image a page's own `srcset` names elsewhere (SEC-020); a `.css` or
`.map` file can run as a script (SEC-022); both of the last two for
the built-site tests (1.20). Also: framing (accepted, #23); inline
style stays allowed (SEC-001).

### 0.44 The build loads no file from outside `src/`

2026-12-13, on the owner's word ("yes", to starting it). Every
script of the site is bundled with the same options,
`scriptOptions(src)` in `tools/build.ts`, which carry a plugin for
esbuild: before the bundler loads any file into a script, the plugin
compares its real path with the real path of `src/` and, if it lies
outside, stops the build with "<path> is outside src/". It refuses
too a file in `topics-research/` and any file under `src/` that
names a source map, which the bundler would otherwise read wherever
it lies; and the options name the project's `tsconfig.json`, so the
bundler reads no other, whose `extends` could name any file (SEC-023,
SEC-024, found by the re-check below and fixed in this task). A
refused file is not read, and the bundler writes nothing of it; the
build stops with the error, and what it had written before is left
in `dist/`. `staysInside`, the preview server's
check of real paths (0.42), moved into the build so that both share
it.

Evidence:

- Eleven unit tests in `tests/unit/tools.test.ts`, bundling with the
  build's own options in folders made for them: a text file and a
  module inside the folder are bundled; refused are a text file
  outside by a relative path, any file read as text
  (`with { type: "text" }`), a JSON file, a file by its full path, a
  package, a file a junction leads out to, a file in
  `topics-research/` and a file naming a source map; a
  `tsconfig.json` in the folder whose `extends` names a file outside
  is not read. A check of the tools' text holds that every bundle
  starts from those options and that only they set `plugins`; an
  override written another way would pass it. With each
  guard undone in turn, its tests failed (eight without the plugin);
  restored, all passed.
- The site itself still builds: no script of it imports anything
  from outside `src/`.
- `npm test`, exit 0: types and lint clean; Vitest 19 files, 653
  passed, coverage 95.08/94.83/96.16/94.22; Playwright 281 passed, 33
  skipped by design, 0 failed.
- The `security` agent tried the fix twice in a scratch copy, 55
  cases and then 44, each against a control without it: every kind
  of import, Windows path tricks, `src/` spelled other ways, the
  real `build()` with planted imports. It found SEC-023 and SEC-024,
  fixed here, then closed them and SEC-016 in
  [security.md](security.md); principle 12 holds in full. `dist/`
  is byte for byte as before the task.

Left: a refused import of a whole folder outside names its files in
the build's log (SEC-025, Info, before 3.5); the resolver still
reads a `package.json`, whose targets go through the plugin; a
change to the project's own `tsconfig*.json` is obeyed, so review
reads it; CI's checkout without kept credentials and a deploy of the
tested `dist/` (SEC-015, 0.14 and 0.15).

### 0.15 Publish

2026-12-13. Written in `.github/workflows/ci.yml`: for a push to
`main` only, the step straight after `npm test` uploads `dist/` with
`actions/upload-pages-artifact` 5.0.0, and a job `deploy`, needing
`test`, gives it to `actions/deploy-pages` 5.0.1 in the `github-pages`
environment, with `pages: write` and `id-token: write`, no checkout and
no command; a run on `main` is never cancelled. Both actions' tags were
read with `git ls-remote` (lightweight, `v5` on the same commits) and
their `action.yml` at those commits: the upload is a composite action
whose one nested action, `upload-artifact` 7.0.0, is pinned by commit,
so the organisation's rule of pinned actions lets it run; it leaves out
dot-files, so `.nojekyll` is not published.

Evidence so far:

- Repository tests hold the deploy job's shape, the upload's place
  and the only two write rights; a built-site test holds that no
  address in a page, a style sheet or the manifest's icons starts at
  the root. Broken nine ways (the deploy job checking out, running a
  command, running on every event; the upload on every event; a build
  between the tests and the upload; `main` cancelled halfway;
  `contents: write` in the deploy job; `pages: write` in the test job;
  a page naming `/index.html`), each failed its own test, one test
  each; restored.
- `dist/` copied under a `/visual-grammar/` folder and served on this
  machine, then walked in Chromium from the home page by its links:
  all four pages reached, no link leaving the folder, no console
  error, no failed request, the worker's scope `/visual-grammar/`, the
  manifest read from the folder.
- `npm test`, exit 0: Vitest 19 files, 682 passed, coverage
  95.08/94.84/96.16/94.22; Playwright 284 passed, 35 skipped by
  design.
- After the security reading's changes (docs, comments and a test's
  name), `npm test` failed once at one WebKit test, whose browser
  closed before it could open a page; the same test file run ten
  times in WebKit passed (110 passed, 60 skipped by design), and
  `npm test` again: exit 0, Vitest 682 passed, coverage unchanged,
  Playwright 284 passed, 35 skipped.
- `security` read the change the same day (security.md, "The reading
  of 2026-12-13 (0.15)"): nothing to change before the push. It
  opened two Low findings: a pull request's copy of the workflow can
  join the `pages` group and cancel a deploy (SEC-030), and the
  upload takes the build the browser tests ran on, while the
  built-site tests read the one before it (SEC-031); and it found the
  new tests would still pass a deploy job given a container, a
  service or a self-hosted runner (SEC-027). All three wait for 3.11.
  It wrote out the environment's settings, and the owner's choice of
  a reviewer for each deploy (D8, Q35).

The owner pushed the branch and set Pages and the environment the
same day. Read back through GitHub's API: Pages `build_type`
`workflow`, public, HTTPS enforced, no custom domain; one environment,
`github-pages`, with `custom_branch_policies` true,
`protected_branches` false, `can_admins_bypass` false, one branch
policy, `main`, of type `branch`, and no rule but that one (no
reviewer, no wait timer: Q35).

Pull request #1 (`task-0.15` into `main`), opened at the owner's word:
run 49132361990 passed with the upload and the deploy skipped (0.14).
The owner pushed `main` at `88b49dc`, which GitHub took as the merge
of #1. Run 49133594012 passed at its first attempt:

- `test`: token `Contents: read`, `Metadata: read`; Vitest 19 files,
  682 passed, coverage 95.08/94.84/96.16/94.22; Playwright 284
  passed, 35 skipped; the upload step ran: artifact `github-pages`,
  61,680 bytes.
- `deploy`, 14 s: token `Metadata: read`, `Pages: write`, nothing
  else; deploy-pages found the run's one artifact, created the Pages
  deployment for `88b49dc` with the OIDC token masked in the log, and
  reported success; the environment's address
  `https://visual-grammar.github.io/visual-grammar/`.

At the public address, the same day:

- Every file of `dist/` fetched: all 16 answered 200 and are, byte for
  byte (SHA-256), the files of the local build of the same commit, on
  Windows; `.nojekyll` answers 404, left out by the upload. So the
  build gives the same files on the PC and on CI's Linux (SEC-031).
- Headers: `Cache-Control: max-age=600`, `Strict-Transport-Security`,
  `Access-Control-Allow-Origin: *`, no `X-Content-Type-Options`
  (SEC-022); plain HTTP answers 301 to HTTPS.
- Opened in Chrome: the home page, then English by its card's link,
  the tenses page, Arabic, and home again by the bar's link, which
  led to `/visual-grammar/index.html`. Each drew, in the dark theme,
  and after the theme button in the light one, which the next page
  kept; the tenses page drew its timeline. "Install as an app" was
  offered. The worker's scope was `/visual-grammar/`, its script
  `sw.js`, and it controlled the page; its cache held every page, the
  shell, the style sheet, the tenses script, the manifest and the
  icons. Every link on the home page stayed under `/visual-grammar/`;
  no request went to another host; reloaded with the console
  watched, no page logged an error.

Proved: a push to `main` that passes CI publishes the tested site, by
the job that alone may write to Pages, and every page works at the
public address, under `/visual-grammar/`. Hence `[x]`.

Not shown: the public site in Firefox, Safari or on a phone; offline
at the public address (the browser tests show it on the preview); the
app installed (0.24). Left: SEC-030, SEC-031 and SEC-027's new items
with 3.11; SEC-015's points after the deploy, for `security` to
close from this record.

### 0.14 CI

2026-12-13. The owner chose CI and publishing before the token, and
to push them from their own login (Q32: "CI first, then the token
tomorrow"). Written: `.github/workflows/ci.yml`, the whole of
`npm test` on every push to `main` and every pull request, and
`.github/workflows/screenshots.yml`, by hand only, which takes the
Linux screenshots and gives them back as an artifact
([infra.md](infra.md) § CI). The three actions are GitHub's own,
pinned by commit; the commits were read from each action's tags with
`git ls-remote`, and each one's `action.yml` was read for its inputs
the same day.

Evidence so far:

- Repository tests hold the workflows as text (read-only, no secret,
  no `pull_request_target`, pinned actions, no kept token, one-line
  commands naming no event text, `npm ci --ignore-scripts`, the whole
  history). With the token kept, an action pinned by tag and a
  command naming a pull request's title, four failed; with
  `contents: write`, one failed.
- Also new: no submodule and no `.gitmodules` (SEC-017), tried on a
  throwaway repository; the packages with install scripts are
  esbuild and fsevents (SEC-011).
- Both files parse as YAML. `npm test`, exit 0: Vitest 19 files, 671
  passed, coverage 95.08/94.83/96.16/94.22; Playwright 281 passed, 33
  skipped by design. After the reading below: types, lint and Vitest
  again, 673 passed, coverage unchanged; the browser tests were not
  run again, since nothing they read had changed.
- The `security` agent read both workflows, the pinned actions'
  `action.yml` and checkout's handling of its token at the pinned
  commits: nothing to change before the push. Taken from its
  recommendations: Node 26.15.0, the security release of 2026-12-09
  (SEC-028); `npx --no`, so that npx fetches nothing (a test holds
  it); the submodule test, which refused `submodules: false` too; the
  set-up in the docs as `npm ci --ignore-scripts` (SEC-011). Left for
  3.11, before 3.5: SEC-026, SEC-027, SEC-029.
- The owner chose GitHub's own actions, pinned (Q33, D7). The same
  day, at the owner's word and in the owner's browser, the
  organisation's Actions policy was changed from every action to
  "Allow actions created by GitHub" alone, with "Require actions to
  be pinned to a full-length commit SHA", and saved. Seen on the
  organisation's page: the token "Read repository contents and
  packages permissions"; pull requests not created or approved by
  workflows; fork approval GitHub's default, for first-time
  contributors (Q26 open). The repository's page shows the same,
  greyed out where the organisation decides.
- The owner pushed `a816dc0`. CI's first run, 2026-12-13 08:55 UTC
  (run 49089691208, ubuntu-24.04 image 20261129.29.1), failed in
  `npm test` at one unit test, before the browser tests:
  `/..%5c..%5csecret` stayed inside the served folder on Linux, where
  a backslash is a letter in a file name, and the test wanted it
  refused, as on Windows, where it is a separator. Not a leak: the
  path named a file inside the folder. Fixed in `tools/serve.ts`: a
  request path holding a backslash is refused on every system. A new
  test, failing on Windows without the fix and passing with it, holds
  it beside the old one, which failed on Linux.
- From the run's log, the points `security` asked to be read: the
  token "Contents: read, Metadata: read"; checkout set its sign-in in
  a temporary file and removed it, with the file, before its step
  ended, before any of the repository's code ran; Node 26.15.0 from
  GitHub's `actions/node-versions` release; `npm ci --ignore-scripts`
  added 156 packages, the lock's others being for Windows and macOS,
  and found no advisory; the browsers from `cdn.playwright.dev`
  (Chromium 160.0.8195.19, Firefox 162.0, WebKit 27.2), with Ubuntu's
  packages for them from apt. With nothing in `playwright-report/` or
  `test-results/`, no artifact was kept.
- The owner pushed `568063b`. The second run (49092422737): Vitest
  674 passed; Playwright 262 passed, 33 skipped, 19 failed. Seventeen
  were the screenshots, with no Linux set yet. The other two, in all
  three engines: the tenses page scrolled sideways at 320 px. Linux's
  system font is wider than Windows's Segoe UI, and the row of three
  view tabs, which does not wrap, no longer fit. With Verdana, about
  as wide as DejaVu Sans, or with every letter a tenth wider, Windows
  showed the same 4 to 10 px. Fixed in the page's own style: below
  361 px the tabs have less padding, and the row may wrap rather than
  leave the window. A new test widens every letter by a tenth on all
  four pages at 320 px; on Windows it failed in all three engines
  without the fix and passed with it. `npm test`, exit 0: Vitest 674,
  Playwright 284 passed, 35 skipped, with no Windows screenshot
  changed. One run before it stopped at a timeout in
  `tests/repo/drift.test.ts`, whose git calls ran some forty times
  slower than in CI; it passed alone and in the next full run, and is
  not touched by the change.
- The owner pushed `6042c3d`. The third run (49094199510): the plain
  320 px test passed on Linux, so the tabs fit, but the new test
  failed in all three engines. On Linux it widened DejaVu Sans, which
  is already wider, and two tables of the tenses page then left the
  window, since a cell cannot be narrower than its longest word.
  Measured as letter spacing, DejaVu Sans is about .065 em a letter
  wider than Segoe UI. Fixed in the page's style: below 361 px a word
  may break inside a table cell. The test now spaces letters by .15
  em: on Windows it failed in all three engines without that fix and
  passed with it. With DejaVu Sans, which happens to be on the
  owner's PC, all four pages fit at 320 px up to .2 em more, in all
  three engines. `npm test`, exit 0: Vitest 674, Playwright 284
  passed, 35 skipped, no Windows screenshot changed. Seen in passing:
  the page's padding for table cells below 421 px is overridden by
  the rule after it, so it never applies; left as it is, for the
  designer.
- The owner pushed `8eb0166`. The fourth run (49096591834): Vitest
  674 passed; Playwright 268 passed, 35 skipped, and 16 failed, all
  of them screenshots, with no Linux set to compare. At the owner's
  word, "Screenshots for Linux" was started with `gh workflow run`
  (run 49097583296, on `8eb0166`, every step passed). Its artifact
  held sixteen PNG files and nothing else, named as the Windows set.
  Each was looked at: every page, the card, settings, the phone
  drawer and the six tones whole and readable in DejaVu Sans, nothing
  clipped or overlapping, the Arabic drawn. Home, the card and
  settings are taller than on Windows (917, 1199 and 486 px against
  900, 1178 and 472), the wider font wrapping more lines. Committed
  to `tests/e2e/__screenshots__/linux/`.

- The owner pushed `504f03a`, with the Linux set. The fifth run
  (49098449454): Vitest 674 passed; Playwright 283 passed, 35
  skipped by design, and one failed. All sixteen screenshots passed.
  The failure: in Firefox, `page.goto` of `arabic/index.html` waited
  30 s for the load event and gave up, in "no page scrolls sideways
  at 600 px". Its trace, from this push to `main` and read as data
  only, shows no request for that page at all, and its snapshot is
  still the English page. The same test passed in that run in
  Chromium and WebKit, in Firefox in the run before, and in 105
  repeats of the narrow tests in Firefox on the PC. Playwright has
  closed reports of rare Firefox navigations that never settle on
  GitHub Actions (microsoft/playwright#44261, #42183; the first said
  to be fixed in a coming Firefox build, the same with or without a
  service worker). The owner chose to rerun the job, record the hang
  and add no retry (Q34; B.9).
- At the owner's word the failed job was rerun (`gh run rerun
  --failed`). Attempt 2 of run 49098449454, on `504f03a`, passed:
  Vitest 19 files, 674 passed; Playwright 284 passed, 35 skipped by
  design (the phone projects and the Chromium-only specs), none
  failed, none flaky.

Proved: on GitHub's Ubuntu 24.04, a push to `main` runs
`npm ci --ignore-scripts` and the whole of `npm test`, types, lint,
unit with coverage, DOM, built-site, repository and the browsers in
three engines, and it passes; the token may only read; checkout keeps
no sign-in; the Linux screenshots are kept and compared.

A pull request's run, seen 2026-12-13: pull request #1 (`task-0.15`
into `main`), run 49132361990, passed at its first attempt. Its log:
the token `Contents: read`, `Metadata: read`; Vitest 19 files, 682
passed, coverage 95.08/94.84/96.16/94.22; Playwright 284 passed, 35
skipped by design. The upload to Pages was skipped and the deploy
job did not run; GitHub lists no artifact for the run and no
deployment for the repository. Hence `[x]`.

Not shown: a pull request from a fork (3.5, Q26). Nor does a green
run show that a page looks right beyond its screenshots.

Found by CI, and fixed: a backslash read apart by Windows and Linux in
the preview's paths; the tenses page too wide at 320 px in Linux's
wider font, at its tabs and then its tables. Left: SEC-015's settings
and log points are recorded above for `security` to close what it
can; SEC-026, SEC-027 and SEC-029 with 3.11; the Firefox hang with
B.9.

### 0.34 The inputs held to their first commit

2026-12-12. `drift` in `tests/helpers/repo.ts` asks git which commit
first added each file under a folder (`--diff-filter=A`, renames
counted as a delete and an add) and compares the file on disk, byte
for byte, with what that commit added; it also lists the files added
and gone, and says when the history is cut short. The repository
test applies it to `.ai/inputs/` and fails on any change, committed
or not, on any input gone, on a shallow clone, and if fewer than five
inputs were checked.

The check was seen to fail without an input being touched:
`tests/repo/drift.test.ts` builds a repository in a temporary folder
and finds, in turn, a change not committed, the same change
committed, a new input held only once committed, an input deleted,
an input renamed, and a shallow clone; and passes when the words are
put back. Its commits carry their own name and address; no setting
of the machine is read or changed.

Run: `npx vitest run tests/repo`, 2 files, 96 tests passed; the type
checker and the linter, nothing. CI must fetch the whole history
(infra.md § CI, 0.14).

### 0.10 The repository and its first commit

2026-12-12, on the owner's word, given in this session's first
message: once the tests passed, the licence files, then `git init`
on `main` with the noreply address for this repository only, then
the first commit of the TypeScript project. `git init -b main`; the
repository's own `user.email` is the account's GitHub noreply
address, read from `gh api user`; the name is git's global one.
Before staging, `git status` listed 138 files and none of `dist/`,
`coverage/`, `node_modules/`, the test reports or `topics-research/`.
Just before it, `npm test` again, exit 0: types and lint, nothing;
Vitest, 17 files, 621 tests passed, coverage 94.97, 94.81, 96.03 and
94.08; Playwright, 269 passed, 33 skipped, 0 failed. The first commit
is the one that holds this line. Nothing is pushed: there is no
remote (0.13).

### 0.45 The sixth request recorded

2026-12-13. `inputs/input-006.md` holds the request verbatim and is
indexed in [README.md](README.md). It names two of the owner's other
projects as the model; both were read on this PC for how they do it,
and nothing of theirs was copied. desk-dock asks its service worker
for a new worker when the page comes back into view and every hour
while in view, and shows "A new version is ready" with Reload, as a
toast and in its settings beside the version. waypoint has no
worker: it fetches its own page past the cache and reads the build's
stamp from it, every five minutes while in view.

Two questions were put with options and a recommendation, and both
answered with the recommendation: Q36 (a number raised by hand with
the build's commit; the button for every newer build) and Q37 (the
button stays until pressed or closed). They are decision #25,
proposed, with three points left for the architect (0.46).

Checked: `npx vitest run tests/repo`, every test passing.

### 0.40 The session token

2026-12-14 to 2026-12-18. Marked `[~]`: built and seen working, but
the token's value reached a session's transcript and is to be
regenerated, and that it cannot approve a deploy is to be tried at
the first deploy that waits.

Asked: Q38 (where the token lives: the project's
`.claude/settings.local.json`, the recommendation), Q39 (every deploy
waits for the owner's approval), Q40 (ask rules for the token's
variable and file) and Q41 (the owner's stored login loses
`delete_repo`); each answered with the recommendation.

Found first, 2026-12-14: on the owner's PC git reaches github.com
through `gh auth git-credential` (the owner's own git settings), and
`gh` held only the owner's login, a classic token reaching every
repository of the account, with `delete_repo` and `workflow`. Every
session's push went through it.

Made by the owner, 2026-12-18: a fine-grained token, resource owner
the organisation, this repository only, Contents, Issues and Pull
requests read and write, Metadata read, nothing else; expiring
2027-12-19 (the `GitHub-Authentication-Token-Expiration` header). The
owner pasted it into `.claude/settings.local.json` as
`env.GH_TOKEN`, and set "Required reviewers" on `github-pages`.

Seen in a session the same day, the token never printed:

- `gh auth status`: the active login is `GH_TOKEN`; the stored login
  is inactive. The session took the variable without a restart.
- `gh auth git-credential get` hands git a token beginning
  `github_pat_` (the prefix alone was printed).
- 403 "Resource not accessible by personal access token" for the
  repository's secrets, webhooks and Actions settings, each naming
  the permission wanted (`secrets`, `repository_hooks`,
  `administration`).
- `git push -u origin task-0.40` succeeded with the token; the branch
  was `main`'s commit, so no CI ran.
- A probe branch whose one change was a comment line in
  `.github/workflows/ci.yml`, made in a scratch worktree, was refused:
  "refusing to allow a Personal Access Token to create or update
  workflow `.github/workflows/ci.yml` without `workflow` scope". No
  remote branch was made; the worktree and the local branch were
  removed.
- The environment through the API: `can_admins_bypass: false`; the
  branch policy `main`; `required_reviewers` with one user,
  `prevent_self_review: false`.

Found on the way: when the owner saved the token, Claude Code showed
the session the file's new contents, because that session had
created the file. The value is in that session's transcript, on the
PC and sent to Anthropic (security.md SEC-033). The fix is the
owner's: regenerate the token with no session open, paste it, and
land 0.40 from a new session. `usage.md` § The session token now says
to paste with no session open.

Tests added in `tests/repo/repo.test.ts`: the secret scan knows a
fine-grained token, held to samples built in the test; every hit of
every scan is printed by its first 11 characters alone; no scan
reads a file git ignores (`ignoredBy`, SEC-034);
`.claude/settings.local.json` ignored
and not tracked; the tracked `.claude/settings.json` sets no
environment, and holds the rules of Q40.

Read by `security` on 2026-12-18 (security.md § The reading of
2026-12-18 (0.40)): SEC-004 narrowed, not closed, since the stored
login is still on the PC; SEC-033 and SEC-034 new; D3 built; D8 (b).

Seen 2026-12-19, at the first deploy after 0.40 (run 50475769050,
commit `74a4dc4`): `deploy` waited for its reviewer once `test` had
passed. Asked to approve it with the token (`POST
.../pending_deployments`, the environment's id read without a token,
the comment calling it a probe), GitHub answered 403, "Resource not
accessible by personal access token", naming `deployments=write`; the
deploy still waited. GitHub's `current_user_can_approve` said true,
which is the owner as reviewer, not the token. The owner approved it
the same day and it went live at 10:27:50 UTC; each deploy since
has gone live on the owner's approval (0.52).

Not shown: `delete_repo` gone from the stored login; the regenerated
token (on 2026-12-19 the token still expired at 2027-12-19 18:04:24
UTC, the one whose value leaked).

Left: regenerate the token; drop `delete_repo`; before Phase 3,
whether the stored login leaves the PC (Q41); renew the token before
2027-12-19; delete the remote branch `task-0.40` once landed.

### 0.54 Sessions on their own way to `main`

2026-12-18. Marked `[~]`: written and tested, waiting on the owner's
change to `.claude/settings.json` and on the first pull request to go
the whole way.

Asked: Q42 (sessions push branches, open pull requests and move
`main` once CI passes) and Q43 (ask only what is costly to undo),
each answered with the recommendation. Rules 2 and 10 of `CLAUDE.md`,
conventions.md §§ 0 and 5, the `commit`, `land-task` and `ask`
skills, the `devops` agent and decision #13 say so.

`security` read the proposed rules before they were applied (the
reading of 2026-12-18 (Q42, Q43)) and wrote a tighter version: git's
shortened options, `push -d`, `gh api -f` without a space, `git -c`,
`gh pr merge`, `gh pr checkout` and `gh run download` asked. It found
SEC-035: a session started where `.claude/settings.local.json` is
not, such as a worktree, has the shared rules and no token, and would
push with the owner's own login unasked.

Built for it: `tools/session-guard.ts`, a `PreToolUse` hook for both
shell tools, refusing a push or a `gh` command when the session holds
no fine-grained token, and always refusing the probe word. Seen
2026-12-18: `echo session-guard-probe` refused in Bash and in
PowerShell; `gh --version` let through in this session. 33 tests in
`tests/unit/session-guard.test.ts`, the script run as Claude Code
runs it among them.

The rules a session may not loosen itself: the owner applies
`settings.final.json` (`security`'s rules and the hook). Repository
tests hold the list, a twin in each shell for every rule but the
words only one shell has, and the hook; checked against the final
file before it was applied.

Also in conventions.md § 5: the repository tests pass before every
push; a pull request touching a file that holds the rules (the
settings, the workflows, the repository and site tests and their
helpers, the guard, the build, the packages and the tools'
configurations) waits for the owner; a deploy request carries the
compare link; only the owner merges anyone else's pull request.

After the owner applied the file, `security` asked for more, done
the same day: edits to the guard, and shell commands naming it, are
asked; the list of files holding the rules is the one above. The
owner's user settings and this project's local settings turn no hook
off (the user file read for that key alone; the local file, which
no session reads, is 131 bytes, room for the token's line alone).

Decided: `main` moves by fast-forward and a push, not `gh pr merge`,
so that commits keep their hashes and GitHub marks the pull request
merged, as PR #1 was; `gh pr merge` stays asked.

Checked, after the owner applied the file: `npm test` exit 0;
Vitest 20 files, 724 passed, coverage 95.11/94.89/96.24/94.25;
Playwright 284 passed, 35 skipped by design. Two runs before it
failed on the coverage floor (lines, then functions), each for the
guard's own script entry, which the tests run only in a child
process; the entry was cut to one line and the floor left as it is.

The first pull request taken the whole way, 2026-12-19: the session
pushed `session-autonomy` and opened PR #2 unasked; its CI passed
(run 50406040412, `test` 3m35s, `deploy` skipped); since it changes
the rules, `main` waited for the owner's word, given on 2026-12-19;
the repository tests passed (131), `main` was fast-forwarded to
`74a4dc4` and pushed, and GitHub marked PR #2 merged. The deploy then
waited for the owner (see 0.40).

Open: Q44, a ruleset on `main` requiring CI's check, before Phase 3.

Not shown: a refusal in a real session without the token; the deploy
of `74a4dc4` approved and live.

### 0.46 How a page learns of a newer release

2026-12-19. `architect`, one pass. Settled in
[design-decisions.md](design-decisions.md) #25 and the planned parts
of architecture.md (§ The build, § The app, § What is kept) and
infra.md (§ The app): the build stamps `{ version, commit }` from
`package.json` and `GITHUB_SHA` (`null` in a local build) into the
shell and into `release.json`; the shell fetches that file
`no-store`, never through the worker, after load, when shown again
and hourly in view; Refresh is `update()`, at most ten seconds for
the new worker, a `reload` fetch of the page's own files, then
`location.reload()`; the worker fetches `reload` at install and
`no-cache` for each answer (SEC-032's fix); a closed notice is kept
in a fifth key, `vg-release-closed`. Asked: Q45, answered the same
day with the recommendation; #25 accepted.

Not shown: whether GitHub's own cache changes `release.json` and the
shell together at a deploy (0.52); a navigation copied with
`no-cache` in the three engines (the browser tests, 0.51).

### 0.47 Security weighs the timed request

2026-12-19. `security`, one pass: security.md § The reading of
2026-12-19 (0.47), against the Fetch and Service Worker texts. The
content security policy needs no change. Opened SEC-036 (Info, what
the host learns), SEC-037 (Low, the shell's reading of the file and
the key) and SEC-038 (Low, the worker's `no-cache` copy and its
tests). SEC-032 closes once 0.51 is built and read again. Musts for
the build: the worker never keeps or answers `release.json`, off the
build's offline list with a site test, and answers only under its
own scope; a request that cannot be copied with `no-cache` falls
back to the request itself, never to the stored copy, and the newest
page test also runs in Firefox; the shell's check of the file and
the key, with a 1 KB cap and exact patterns, and `fetch` in one
module only, held by lint and a repository test.

### 0.48 The release line and the refresh notice, designed

2026-12-19. `designer`, one pass: design.md § The release and the
refresh notice, (planned): the words of every state, settings and the
notice side by side; where the notice sits (between the panes, under
an open drawer's backdrop, above a phone's bottom edge); focus order,
Escape, one polite announcement; mirroring in Arabic; reduced motion;
contrast in both themes and every tone, computed, not measured in a
browser; hidden in print. Only `settings.png` changes among the
screenshots, its stamp fixed in the test.

Decided (by the designer): an ink-on-paper notice that keeps the same
colours in every tone, not a dark pill needing new colours; "Close"
as a word, since the shell has no close icon.

Decided, folding in 0.46: no "Checking…" state; no "Refresh failed"
state, since Refresh always loads the page again and a page still on
the old release shows the notice again; a local build asks nothing,
since its own commit is `null` and no release can be told newer; a
closed notice stays closed on the next page (Q45).

Decided: 0.46 to 0.51 go to `main` in one pull request, with the
notes of 2026-12-19 for 0.40 and 0.54, so that the owner approves one
deploy, not one for each reading; the branch `task-0.46` began from
those notes.

### 0.49 The build stamps a release

2026-12-19. `tools/build.ts` reads `package.json`'s version and
`GITHUB_SHA` (`releaseOf`, `currentRelease`) before it empties
anything, so a malformed stamp leaves the folder as it was; it gives
`{ version, commit }` to the shell's bundle as `__RELEASE__` and
writes it, one line, to `release.json`, which `offlineFiles` leaves
off the worker's list (security's first must, in part: the worker's
own refusal comes with 0.51). `src/shell/main.ts` alone reads the
constant and hands it to `startShell`, which keeps it as
`shell.release` (`src/shell/release.ts`). The build says
"release 0.0.0, a local build" or "commit <7 digits>"; seen both
ways on the PC, with `GITHUB_SHA` set by hand to the branch's
commit.

Tests: unit, every malformed version and commit refused, the version
read from `package.json`, the whole build into a temporary folder with
a commit, and a malformed commit leaving that folder as it was; built
site, `release.json` one line with the version and CI's commit (none
locally), off the worker's list, the same stamp in the shell, and
only the shell's entry naming the constant; `.json` is now a kind of
file the site holds, scanned for other hosts like the rest; DOM, the
shell keeps the release it was given.

`build()` takes the folder to build into, so that it is tested whole:
the first `npm test` failed on the line floor (93.99%), the new lines
being inside `build()`, which ran only in the test setup.

Checked: `npm test` exit 0: typecheck, lint; Vitest 20 files, 744
passed, coverage 96.9/95.02/97.02/96.42; Playwright 284 passed, 35
skipped by design.

### 0.50 Settings shows the release

2026-12-19, built by `frontend` with 0.51, since the status line
needs the check. Settings has a Version section
(`src/shell/version.ts`): the release line, the number and the
short commit or "local build", each isolated left to right; under
it what the last check found ("Up to date.", "A new version is
ready." with Refresh, a local build, a file, offline, or no
answer), as design.md § The release and the refresh notice draws
it. A local build and a page opened from a file ask nothing.

Tests: DOM, the section in every status, the line for a published
and a local build, Refresh shown only for a newer release; unit,
`firstStatus` and `nextStatus`, no answer never taking away a
release already found; screenshots `settings.png` (changed: the new
section) and `settings-ready.png`, both on a build the test makes
with a set number and commit (`tests/e2e/releases.ts`), so a new
version or commit changes no picture. Looked at both pictures.

Decided: `build()` also takes a release to stamp, held to the same
rules as `package.json`'s and CI's, so that a browser test can serve
two builds; no other picture shows the release.

### 0.51 A page asks for a newer release

2026-12-19. The check (`src/shell/release.ts`, the one shell module
that calls `fetch`, held by `eslint.config.js` and a repository
test): `release.json` under the site's root with `no-store`, no
cookie, no referrer, no redirect, an end after ten seconds; the body
read to at most 1 KB, then exact patterns, nothing of it put on the
page. It goes after load, on return to view and hourly in view,
never twice in a minute. A newer release floats the notice at the
bottom of the page column with Refresh and Close; one polite
announcement; Escape inside closes it and hands focus to settings;
it is inert under an open drawer and not printed. Closed, the
commit is kept in `vg-release-closed`, which the `storage` event
carries to other tabs and which is removed once the page is up to
date. Refresh: the worker's `update()`, at most ten seconds; at most
twenty of the page's own files fetched again with `reload`, at most
ten seconds; then the page loads again. The worker answers only
under its own scope, never `release.json`, asks each answer with
`no-cache` (falling back to the request as it came, never to the
kept copy), installs with `reload`, and keeps only the root and the
files of its list.

Tests: unit, hostile files (an HTML page, an array, a megabyte,
upper-case hex, 41 digits, `__proto__`), the request's options, the
cap, the timing, Refresh's order and limits, the worker's scope,
modes and fallback; DOM, the notice, the key and the `storage`
event, the keyboard; browser, two builds served in turn: the notice
within the hour and Refresh bringing the new shell in, a page opened
after a deploy running the new shell though the browser's cache
holds the old (SEC-032), a host still behind, closing across tabs
and pages, the keyboard, the place on desktop and phone, print, and
the accessibility rules; screenshots of the notice in light and
dark, on a phone, and under the drawer. Looked at all four.

Decided: offline.spec runs in Firefox too, where Playwright runs the
worker, so the newest-page test holds there (SEC-038); the two tests
that switch the worker's network off are tagged `@network-off` and
left out in Firefox, where Playwright cannot do that. The browser
test of a page opened after a deploy skips WebKit, whose Playwright
build runs no worker, and says so in its own text. 0.49's site test
now finds `release.json` once in `sw.js`, where the worker refuses
it.

Not shown: within one tab Chromium may run an old shell from its
memory past the worker for a page opened in the host's ten minutes;
Refresh mends it (architecture.md § The app). Speech from a screen
reader; GitHub's own cache (0.52). Nothing opened by hand: the six
pictures were looked at instead, at 1440 by 900 light and dark and
at 390 by 800.

Reviewed: `security` read 0.50 and 0.51 as built, once, the same
day (security.md § The reading of 2026-12-19 (0.50, 0.51)): SEC-032,
SEC-037 and SEC-038 closed, with the worker's scope (SEC-007) and
list (SEC-012); no new finding. SEC-036 stays in view (Info): its
later step, a check on return to view only after ten minutes, is not
built; #25 keeps one minute. The memory cache above is written into
T9; a page module that imports `release.ts` is added to SEC-010's
list for 3.6.

Checked: `npm test` exit 0: typecheck, lint; Vitest 21 files, 819
passed, coverage 97.17/95.56/96.57/97; Playwright 322 passed, 36
skipped by design (one more: the WebKit skip). The six screenshots
exist for Windows only until "Screenshots for Linux" is run on the
branch; CI compares with those.

PR #3's first CI run (50490853498) failed the five new pictures,
missing for Linux, and one place test in Firefox: the gap under the
notice measured 1.007 px off, the notice caught in its 0.2 s rise.
The test now waits for the rise to end before measuring, its
allowance unchanged; 20 runs in each engine passed, and `npm test`
again exit 0 with the same counts.

### 0.52 Two builds at the public address

2026-12-19. CI gives the build its commit: after the
deploy of `87d1367` (run 50499626785, live at 15:09:56 UTC),
`release.json` at the public address read version 0.0.0 and commit
`87d13670ecfd…`; after the deploy of `5dc87dc` (run 50504798676,
live at 16:34:48 UTC), version 0.1.0 and commit `5dc87dc7813d…`,
the full forty digits each time. GitHub served it with HTTP 200,
`Cache-Control: max-age=600` and `Age: 0` a minute after the deploy;
the shell asks it with `no-store`, past the browser's cache.

In Chrome, a page of the public site opened at `87d1367` read
"0.0.0 · commit 87d1367" and "Up to date." in settings, under the
worker (scope `/visual-grammar/`). Before its next check it was
loaded again by hand, after the second deploy, on the home page; it
ran the new shell, "0.1.0 · commit 5dc87dc" and "Up to date.", the
notice hidden. So a page opened after a deploy got the new build;
the notice and Refresh in a page left open were not seen.

Decided: a page compares commits only (`isNewer`), so the deploy of
this note's own commit is the next build; the page now at `5dc87dc`
stays open to see it offered and refreshed. The installed app is
the owner's to try, on their device.

Seen: the deploy of `03a0b32` (run 50513712787) went live at
18:05:56 UTC, on the owner's approval. The page left open at
`5dc87dc`, loaded 93 minutes before, had asked for `release.json`
four times (as it loaded, then 12, 88 and 93 minutes in, on its
returns to view and its hour); at the last it showed the notice, "A
new version is ready", Refresh and Close, at the bottom of the home
page, and settings said "A new version is ready." beside "0.1.0 ·
commit 5dc87dc". Refresh pressed: the page loaded again (navigation
`reload`) on the new shell, "0.1.0 · commit 03a0b32" and "Up to
date.", the notice hidden, under the worker, whose one cache now
held thirteen files.

GitHub's cache, read two minutes after the deploy: `release.json`,
`assets/shell.js` and `sw.js` all carried the deploy's
`Last-Modified`, 18:05:50 GMT, and `max-age=600`; `release.json` was
a hit 76 s old at the edge, the other two misses, and `shell.js`
named commit `03a0b32`. So at that edge the two files were new
together. GitHub's `ETag` is the deploy's time and the file's size
in hexadecimal (`6b26b221-48` for `release.json` at `5dc87dc`,
`6b26c77e-48` at `03a0b32`), so every file's changes with every
deploy, whether the file changed or not.

Not shown: the installed app (the owner's, on their device); an edge
other than the one that answered; whether a deploy empties GitHub's
cache everywhere at once. If not, a page that Refresh brought back
on the old shell shows the notice again (#25).

Closed 2026-12-25: the owner saw the notice and Refresh in the
installed app, on a desktop and on an iPhone (0.24), and called it
all good.

### 0.53 When the release number is raised

2026-12-19. [conventions.md](conventions.md) § 5 says when the
number is raised and by whom, [usage.md](usage.md) § Raise the
release number how; `package.json` and `package-lock.json` say 0.1.0,
written by `npm version 0.1.0 --no-git-tag-version --ignore-scripts`,
which changed the three version lines and nothing else.

Decided: the first number is 0.1.0: the first release to show one,
with a 0 in front while no page is reviewed. Decided: the owner says
when a release deserves a name, a session proposing it at a
phase's end; it is raised alone in a small pull request, since a
change to `package.json` waits for the owner's word anyway, rather
than in every task's pull request, which would make each of those
wait. The middle number counts new pages, languages and features,
the last fixes alone; 1.0.0 is the owner's to call.

Checked: `npm test` exit 0 on the third run: typecheck, lint; Vitest
21 files, 819 passed, coverage 97.17/95.56/96.57/97; Playwright 322
passed, 36 skipped by design. The first run failed one repository
test on time: `tests/repo/drift.test.ts`, "holds a new input only
once it is committed", took 8.5 s against Vitest's 5 s, though all
seven pass alone in about 5 s, three times over. The second failed
ten browser tests in Firefox and WebKit on time, with Firefox
reporting its graphics failing, in 7.1 minutes against the usual
three; the ten passed when run again. Neither touches this change.
The drift test's time is left as it is, since `tests/repo/` holds
rules: to weigh, with the owner's word, if it fails again.

### 0.23 The shell's design review

2026-12-19. Fifty pictures of the local build, Chromium on Windows
at scale 1: the tenses page at 1600, 1440, 1280 and 1024 px wide
and on a 390 px phone, light and dark, with the panes open, compact,
hidden and as drawers, settings open, the keyboard's focus, a
hovered topic, and the home page on the phone; each of the six tones
with the panes open on a light page, compact on a dark one, and as
the phone's drawer. `designer` looked at all of them and at the
kept screenshots, read the shell's styles, and reported once; it
changed nothing.

Measured: the text of the top bar and the left pane on Plain and on
every tone, in both themes, at 1600 (both panes open), 1440 (the
left pane compact; a row hovered) and 390 (the drawer). Each text's
colour, with its opacity, was laid over the pixels its glyphs cover,
read from a second picture with the text hidden; the lowest ratio
of each tone is in [design.md](design.md) § Colour tones. Every
text reached 4.5:1; the lowest was 5.45:1, on Plain light. The
path's "/" separators, hidden from screen readers, measured 2.13:1
on Plain light and 3.2 to 3.8:1 on the tones. The scripts were run
once from the session's scratchpad and are not kept.

Found: axe-core does not judge text on a tone. On Slate teal and on
Aurora its contrast rule left fifteen of the chrome's texts
"incomplete", the reason `bgGradient`, and judged none of them; on
Plain it passed all thirty-three. The accessibility test fails on a
violation only, so it holds nothing on a tone; the unit test
`tone-contrast.test.ts` and this measurement do (design.md § Tokens,
its "(to verify, 0.23)" settled).

The review's findings, most important first: the compact right
rail had lost its chevron, hidden with the heading's text, leaving
an empty button in the tab order; the focus ring on the current
language chip took the chip's own colour and could not be seen; in
the compact topics pane the current topic and a hovered one looked
the same; the rail's ticks were under 3:1 and their targets 13 px
tall; settings offered the two panes' states on a phone, where they
do nothing; the pressed choice in settings was barely marked; the
path's separators faded and its focus ring touched them; an open
drawer's shadow fell on the top bar. Its verdict: the shell's design
accepted with those eight fixed.

Fixed the same day by `frontend` (`src/shell/css.ts`, `shell.ts`):
the heading's words alone are put away in the compact rail, so its
chevron shows, its ring drawn inside the button; the focus ring
takes the ink of what it sits on; the current topic carries a 3 px
bar of the chrome's ink at its inline start, open and compact; the
ticks are `--ink-2` (5.45:1 and 7.17:1, worked out), `--ink` hovered
and `--ink` 4 px thick current, each link 24 px tall, the rail
scrolling with no scroll bar; settings offers the panes' states only
from 1280 px, in a group each, kept in the document; the pressed
choice is bold; the slashes at 80%; the path's link on 2 px of
padding the margin takes back, with 6 px corners and its ring at no
offset; an open drawer's shadow clipped off the bar.

Decided: the path's link has 2 px of padding, not the designer's
4 px: with 4 px the ring, rendered, crossed the slashes. Decided: the
rail has no scroll bar, since Windows' would take 17 of its 30 px;
it scrolls by wheel and by focus. Decided: a hovered tick and the
current one are both `--ink`, told apart by thickness (3 and 4 px):
a hover is under the pointer and passes, and its name shows as the
tooltip. Not done, as the designer graded them: a firmer edge on
settings and the notice in dark (optional); Ember's glow (1.3); the
tooltips drawn by the shell (1.4); the home page's drawing, after
1.1; the language list past six languages (Phase 3); "Contribute"
(Q46).

Tests: DOM, the rail's chevron shown with the heading's words put
away and the button opening the pane, and each pane's choice in its
group, on a topic page wide and narrow, a language page and the home
page; unit, the slashes at 3:1 on the plain chrome and every colour
of every tone, and under it at the old .55; browser, in the three
engines, the current topic's bar (open, compact, right to left) and
none on a hovered row, the rail's chevron, ring and opening, the
ticks' height, colours and 3:1, the rail scrolling a far entry into
view at 1440 by 360, the ring's colour on the current chip (Plain
light, dark, Slate teal) and in the right pane and settings (Ember),
the path's ring clear of the slashes with nothing moved, the panes'
groups shown at 1280 and hidden at 1279 and 390, the pressed choice
bold, and the bar's pixels unchanged as each drawer opens. With the
old `css.ts` put back, the sixteen new browser tests failed in
Chromium.

Pictures: eighteen of the twenty-one Windows screenshots taken again
with `--update-snapshots=all`, each change being under the 1% that
fails a picture; `frontend` looked at each as before, after and
difference, and I looked at the compact rail on Slate teal,
settings and the phone's drawer: the chevron back, the ticks darker
at a 24 px pitch, the current bar, the bold choices. PR #7's CI
passed with the old Linux pictures (374 passed, 36 skipped), each
change being under 1%; the owner then ran `screenshots.yml` on the
branch (run 50528531339), which changed the same eighteen and left
the three others byte for byte. Their changed pixels lie in the bar,
the left pane and the rail alone, at most 0.59% of a picture; I
looked at each of the eighteen.

Checked: `npm test` three times on this code, the PC busy. The
third, `frontend`'s, exit 0: typecheck, lint; Vitest 21 files, 831
passed, coverage 97.17/95.54/96.57/97; Playwright 374 passed, 36
skipped by design. The first, mine, exit 1 on one unchanged test in
Firefox (`narrow.spec.ts`, four pages opened in turn): the worker
"encountered an unexpected error" answering `apple-touch-icon.png`;
fifteen runs of it alone passed. That is 0.55, not this change. The
second, exit 1 in 7.3 minutes against the usual four, Firefox
reporting its graphics failing: four tests ran out of time, none of
them new; the four passed when run again. The contrast measured
again on the fixed build: the text's numbers unchanged, the slashes
as in design.md § Colour tones.

### 0.55 The worker's error in Firefox

2026-12-19, open. Seen once, in a full `npm test` for 0.23: in
Firefox, `narrow.spec.ts`'s test of four pages at 320 px with wider
letters took 15.4 s against about 2, and its watch caught "Failed to
load `assets/icons/apple-touch-icon.png`. A ServiceWorker intercepted
the request and encountered an unexpected error", from `sw.js`. No
process of Firefox reported a fault in that run. Its trace was lost:
the next run empties `test-results/`.

Tried, none of which brought it back: that test alone, fifteen
times; forty times with ten workers at once; a script opening the
four pages in turn in Firefox under the worker, ninety-six times
waiting for each page to load and ninety-six leaving each page as
soon as it began. Firefox gives other words when the worker's answer
rejects ("rejected with") or is an error response ("passed an Error
Response"), so `respond()` (`src/sw-core.ts`), which falls back to
the kept copy and then to an error response, is not shown to be at
fault. The icon is linked by the shell at run time
(`src/shell/shell.ts`), and Firefox fetches an `apple-touch-icon` with
its own icon loader rather than as the page's own request; a load of
that kind cut short, or a body failing midway under load, would give
these words. Neither is shown.

Next: if it comes again, copy its trace out of `test-results/`
before running anything, and read when the request began against
the worker's install and claim and the page's navigations.

2026-12-20, a second sight, in CI on PR #9 (run 50624821597, first
attempt): in Firefox, `narrow.spec.ts`'s "no page scrolls sideways at
768 px" ran out of its 30 s in `page.goto('arabic/index.html')`. Its
trace was kept from the run's report. The home page and the English
page loaded in turn as usual, the English page's files answered in no
time, as from the worker; then the navigation to the Arabic page began
and no request for it was ever recorded, nor any later event. The
second attempt passed. This is not the apple-touch-icon error of
2026-12-19, but it fits the same place: a navigation the worker takes
and never answers. `respond()` goes to the network first with no time
limit, so a fetch that hangs inside the worker holds the page until
the test's time runs out. Next: whether a time limit on the worker's
network fetch, falling back to the kept copy, ends both.

A third sight on 2026-12-20, in CI on PR #11 (run 50649002460, first
attempt), the same test at 1024 px: the same third navigation, to
`arabic/index.html`, never answered; its trace is kept in the
scratchpad. The re-run failed on another test (below, 1.2), then
passed.

2026-12-20, by `frontend`, in Firefox 162 on Windows, with a copy of
the built worker that reported its install, activation, claim and
each fetch to a scratch server able to hold any request:
- In Firefox, Playwright records a request the worker handles only
  once the worker answers it, and a trace writes a request only when
  it finishes; so "no request" in the CI traces means only "no
  answer", not "never asked".
- A request held at the server, with the worker's fetch of the page
  waiting on it, gives the CI picture exactly. So does an activation
  held long: Firefox queues the worker's fetch events while it
  activates.
- About 710 runs of the four pages on the old worker hung none: 400
  under load on two browsers, and 311 sweeping the third navigation's
  start across the end of install, activation and claim.
- The error of 2026-12-19 came back once in the 400: the worker
  answered `icon-192.png` as the next `goto` began, Firefox dropped
  the load (`NS_BINDING_ABORTED`) and logged it as the worker's
  error. A load the page gave up, not a fault of the worker; the
  test's console watch fails on it.
- Linux was not tried: WSL here has neither Node nor Firefox's
  libraries.

Not shown: which request hung in CI, or why. Fixed anyway, against
what can be: the worker waits four seconds for the network to begin
its answer, then answers with the kept copy and stops the request; a
request with no copy waits as long as the network takes
([design-decisions.md](design-decisions.md) #25). That ends a hang
in the network, the server, or a stalled copy; it cannot end a stuck
activation, where no fetch reaches the worker. So if a 30 s hang
comes back, activation is what is left: then move `clients.claim()`
out of the activate event's wait, and turn on Firefox's own worker
log, which needs `playwright.config.ts`.

Tests: unit, with fake timers and a fetch that never settles, the
copy served at 4000 ms and not at 3999, the request stopped and
nothing of it kept, a property over every delay; these fail on the
old logic. A browser test (`@network-off`, Chromium, where Playwright
can hold the worker's own fetch) holds one page's answer for ever:
on the old worker `page.goto` runs out, the CI symptom; on the new
the page opens from the copy in 4.5 s. In Firefox, with the scratch
server holding the Arabic page, the new worker served the copy at
4.0 s; the old ran out. `sw.js` went from 1,914 to 2,389 bytes.

`security` read the change the same day (SEC-039, Low): the wait
widens a risk the owner had accepted for offline readers only, now
accepted by name (D9, Q52); a request the page gave up before the
worker read it went out anyway, and a stuck store could hold up the
network's answer past the wait. `frontend` fixed both, each with a
unit test that fails on the code before, and gave SEC-038's test its
path back to the engine refusing the copy. `sw.js` is 2,489 bytes.

The test half, by `tester`, 2026-12-20: the watch that fails a
browser test on any console error now forgives one, Firefox's own
words for a load the page gave up (`NS_BINDING_ABORTED`), naming this
site's `sw.js`, once per such load; every other error still fails
(`tests/e2e/fixtures.ts`). Waiting for such loads instead was set
aside: a page hears nothing when an icon's load ends, so the wait
would be a guessed time on every test, and it would cover only
`open()`. Firefox logs the error only once the worker has begun its
answer, so the worker's new wait does not remove it. Tests:
`watch.test.ts`, seven, five mutations of the rule each caught; and
`watch.spec.ts`, Firefox, which holds an icon's body at its own
server, goes to the next page, and sees the error logged and the
watch pass; with the old watch it fails with the message of
2026-12-19. In Chromium the held icon never reached the page, so the
test is skipped there with its reason; WebKit runs no worker here.

Found on the way: two runs of the suite at once, one per agent in
the same worktree, broke each other (a build empties `dist/`, a 404
for `sw.js`; Vitest holds `coverage/`), and the browser tests' fixed
port would let a run in another worktree test this one's build (B.10).
Three tests ran close to their limits under that load: two unit tests
at 5 s and WebKit's `release.spec.ts:108` at 30 s (B.11). No limit was
raised.

Checked: `npm test`, `frontend`'s run, exit 0: Vitest 21 files, 847
passed, coverage 96.91/95.16/96.73/96.61; Playwright 402 passed, 36
skipped. `narrow.spec.ts` in Firefox, ten times over with four
workers: 160 passed.

Checked again on the whole change, 2026-12-20, by the main session,
with nothing else running in the tree: `npm test` exit 0; Vitest 22
files, 857 passed; coverage 96.92/95.18/96.76/96.62; Playwright 403
passed, 38 skipped (the skips are the engines each test names), in
4.4 min.

Marked `[~]` 2026-12-20: the error of 2026-12-19 is explained and
fails no test, shown on purpose by `watch.spec.ts`; the hang is
guarded against but its cause is not shown, and only CI has ever
shown it. Ticked once ten runs of CI pass with no Firefox page left
unanswered; if one hangs again, the activation is what is left (above)
and B.9 follows.

Ticked 2026-12-27: ten have passed, pull requests #12 to #16 and `main`
after each. Three more runs, two of #15 and one of #16, failed on other
faults (1.8, 1.4), with no page left unanswered. The cause of the hang
is still not shown; B.9 stays for the day it comes back.

It came back on 2026-12-31, in CI on PR #19 (run 52950466804): the same
test of `narrow.spec.ts` at 768 px in Firefox, now over seven pages, sat
its 30 s in `page.goto('english/tenses.html')`; the same test at the other
widths took 1.4 to 1.9 s. The worker's four seconds had not ended it, so
by the reasoning above the activation is what is left. B.9 is due, on a
branch of its own.

## Phase 1

### 1.1 Tenses: the brief, the language review, the site's spelling

2026-12-19, by `linguist-english`, checked by the main session.

The brief, [languages/english/tenses.md](languages/english/tenses.md):
the scope, the system, each of the twelve forms (form, meaning, uses,
its own examples, signal words, traps), the forms beside the twelve,
the exceptions, what a drawing of each form may claim, the terms, the
simplifications and where the page says them, the sources. Decided:
it was written from the grammar, not from the page as the task's line
says, so that the review measured the page against something the page
had not shaped; [content.md](content.md) § States says so now.
[languages/english.md](languages/english.md) gained the variety's
detail, five terms and the standing sources, each marked *(1.1)*.

The review, in the same file under `## Review 2026-12-19`: every
sentence of the page and every line of its script read; the page seen
in eight pictures at 1440 px, light, shell hidden. Verdict: changes
needed, thirty findings and two small ones, each with its place, its
reason and the exact replacement. The most serious: *will* after
*when* and *if* given with no exception, though a reported question
and *will* as "be willing" take it; *for*, *today* and *this week*
given to the present perfect alone; the shift back in reported speech
given as a rule; the present simple's summary leaving out states now;
a hard end, a dot or a label in four timelines saying more than the
words. Findings 8 and 21 concerned the two views removed under Q47
and fall with them.

The spelling: the owner chose British (Q15). The linguist found no
word of the page's prose to change; *traveled* and *gotten* are shown
as American forms on purpose. The linguist's brief in
`.claude/agents/linguist-english.md` says so. The scope: British and
American only (Q48); conditionals, wishes and reported speech only
where a past form carries no past time (Q49); the twenty common
irregular verbs and one line on British and American forms (Q50).

Decided, by the linguist, copied from the brief's § Decided here: the
examples the review passes are adopted as they stand; punctuation
stays as it is, already the British kind, and times stay *6:40* and
*9 p.m.*; examples may lean British in their words (*parcel*,
*cinema*); the card heading "Watch out" stays and "Use it for" becomes
"Used for".

Checked by me: the brief's headings and the review's findings read;
the findings I could judge without a reference grammar (*will* in a
reported question, *for* and *this week* with the past simple, the
optional shift back) agree with English as I know it;
`npx vitest run tests/repo`, 3 files, 135 passed.

Not shown: no human has read the brief or the review (decision #10);
six usage points are marked **(unreviewed)** in the brief, among them
*Are you wanting …?* as British speech and *gone* for repeated visits
in American English; the reference grammars were named from what is
known of them, not opened page by page. The page is not called
reviewed until 1.2's fixes are in, the linguist has looked again and
the owner has read it.

### 1.2 The tenses page: what its review found

2026-12-19, the first part. The originality check of 1.1, by
`designer`: of the fourteen images in `english/topics-research/`,
two are tense charts. The page's "Arrow sketch" view followed one of
them almost point for point: coloured bands with the times turned
sideways, lined paper, two by two boxes per time, one shape per
aspect (a straight arrow, a V, a slope, a hatched wedge) on a line
with three ticks, the same order, and the verb *write* in the same
sentence patterns, underlined. The note of 2026-12-12 that its
drawings and sentences were the project's own did not hold. The
"Patterns" view's grid, aspects by times, is the table most charts
share, but every cell drew the same four shapes and its legend
taught them. The "Timeline" view resembles neither chart. I looked
at the sketch, the patterns and the chart side by side and saw the
same.

Decided by the owner, the same day: both views come off the page at
once, Patterns until it is redrawn in the page's own marks (the
designer's proposal, for later in 1.2). The designer also found the
sketch claiming more than the grammar: it drew the present simple as
one arrow at now beside a habit.

Removed by `frontend` the same day: the two views, their tabs,
arrows, counter and dots, the sentence that introduced three views,
their markers and hatch patterns, their style, and the code and data
only they used (`sketchSvg`, `iconSvg`, `SHAPES`, the `sk`, `write`
and `vf` fields, `tenseAt`, the board and patterns markup). The
built page went from 39,253 to 29,878 bytes, its script from 29,015
to 20,962. Decided: the carousel went too, since with one view it
would have left a tab, two dead arrows and a "1 / 1"; a Patterns
view brings it back if it needs one. Decided: the timeline's own
sentence leads the section, as the grid's does. Decided: the check
that the built script carries nothing of the views sits in the DOM
test, reading its source map, since a minified name would pass
unseen and `tests/site/` holds rules.

Tests: unit, each module exports only what is used and each tense
only the fields the cards and timelines read; DOM, the overview as
the timeline alone and nothing of the views on the page or in the
built script; browser, one overview with no carousel in three
engines, the keyboard stopping only at the twelve rows. Seventeen
of the new tests fail on the old code. Coverage fell under the
functions floor with the removed code; two tests of uncovered
failure paths were added rather than the floor lowered
([testing.md](testing.md) § Coverage). Ten Windows pictures taken
again and looked at; I looked at the tenses page in light: the
timeline alone under its heading.

Checked: `npm test`, `frontend`'s second run, exit 0: Vitest 21
files, 776 passed, coverage 96.82/95.01/96.66/96.51; Playwright 377
passed, 36 skipped. Its first stopped at the functions floor. Mine:
`npm run test:unit`, 21 files, 776 passed, the same coverage.

Not shown: the public site, until the deploy; a screen reader. The
repository's history keeps the code that drew the two views; no
image of the chart was ever in it. The removal went live on
2026-12-20 (commit 94d09a8), the owner approving the deploy; its
Linux pictures came from `screenshots.yml` (run 50624498172), and
its CI passed on a second attempt after a Firefox timeout recorded
under 0.55.

2026-12-20, the second part: the review's fixes.

The words, by `frontend` from the review as written: every finding
except 8, 21 and the third part of 15, which concerned the removed
views. Every "Now:" text was found exactly in the page; none was
placed by meaning. Decided: the lines of findings 28 and 29 go last
in their cards' Watch out. Of section B, only the words went in
first: finding 9's label and finding 10's start and end texts.

The marks, by `designer`, then the linguist's words on them (§
Follow-up 2026-12-20 in the brief), then `frontend`. The past
continuous's "short event" dot became a ring, and no dot has a
second size. Fading ends where the start or end is not stated (the
present continuous at both ends, both perfect continuous forms after
their ring). The pale bar of the present simple, worked out at 1.45:1
in light, became a thin bar at full strength. A span, a hairline over
the dot ending at the ring, says "at some time in this stretch" on
the three perfects. Rings are named "moment"; a ring at now has no
label, and every continuous, perfect and perfect continuous form has
one. The linguist refused a span on the future simple, which has no
ring, and put the dot's claim into words: "After now, often at a
stated time." The three older points from the removal were fixed: a
focused row has a 2 px outline, the head runs on two lines below
520 px so NOW no longer runs into FUTURE at 320 px, and smooth
scrolling and the tooltip's fade stop under reduced motion.

Patterns: the designer found a view of its own would repeat the
timeline and the grid; the owner chose drawings in the grid (Q51).
Each of its twelve cells carries its form's small timeline, and the
linguist's caption says that the simple row is the exception.
Decided: the caption follows the grid's own sentence, which stays,
since one says how to read the grid and the other what its drawings
show.

Decided, after seeing the narrow pictures: a fading end never
crosses the now line unless its mark reaches now, so in a narrow
drawing a past form does not seem to run into the present. A mark
wholly before now has its later fade cut 1 px short of the line, one
wholly after now its earlier fade; a cut piece is shortened, or left
out under 1 px; a mark that ends at now keeps its fade (the present
perfect continuous, where the fade is its "may go on"). Decided by
`frontend`, for the designer to overturn: the three new legend
icons drawn in the existing frame; `contain:inline-size` on the
grid's drawings, without which a drawing set its cell's minimum
width and the table overflowed its panel; the kind keeps its name
`band`; the present simple's card picture taken in light, where the
thin bar is faintest; `settings.png` kept, its bottom two rows being
the page behind the panel.

The second review, by the linguist (§ Second review 2026-12-20):
every finding of the review and the follow-up closed as worded;
each drawing claims no more than the brief allows; the legend and
the caption say what the marks show; the fade rule accepted, since a
shortened fade keeps its broken shape. Two new findings, both
applied: the present continuous's arrangement use says "(future
meaning)" again, which the follow-up had dropped; the past group's
note no longer says that everything in it is over.

The designer's review of the build (design.md § The build, reviewed):
the build matches the design mark by mark, each mark distinct at both
sizes in both themes, none claiming more than the brief. Two findings,
both fixed: on a focused perfect row the span and the link ran into
the 2 px focus ring, so the compact span sits 10 px above the axis
and the link's curve is shallower, each 2.25 px clear; the legend's
icons are hidden from screen readers. Decided: the past simple's dot
keeps "finished event", true of an event and passed by the second
review. Open, not designed: on a 320 px phone the grid shows no
drawing until scrolled sideways; the timeline above shows all twelve.

Tests, written first: 20 failed on the old words and 45 on the old
marks. A DOM block holds the review, the follow-up and the second
review phrase by phrase (what each removed absent, what each added
present, the new wrong sentences struck); unit tests hold the
labels, the data's rules for spans, rings and fades, and every
drawing pinned at the page's widths and, as a property, at any
width; browser tests in three engines hold the focus outlines,
reduced motion, the head at 320 px and the grid scrolling in its
panel. Three pictures added (the overview at 320 px, the grid, the
present simple's card). I looked at the grid, the overview at 320 px
and the present perfect card, light and dark.

Checked: `npm test`, `frontend`'s last run, after the designer's two
fixes and the second review's two strings, exit 0: Vitest 21 files,
838 passed, coverage 96.85/95.11/96.67/96.54; Playwright 401 passed,
36 skipped. Mine: after the two strings, the three tenses test
files, 212 passed, with the new test failing without them, and the
23 Windows pictures unchanged.

Not shown: the Linux pictures, until `screenshots.yml` runs; Firefox
and WebKit by eye; a screen reader; contrast measured in a browser
(1.3, where the designer worked out every light past and present
mark under 3:1); the owner's reading (decision #10), which the page
needs before it is called reviewed: the page as built, the brief's
review, follow-up and second review, and above all the calls of
variety and register (*shall*, *gotten*, *didn't used to*, the shift
in reported speech, *I'm loving it*, *if I were / was*).

Landed 2026-12-20 (commit 1ee8206), the owner approving the deploy.
CI found two faults of the new tests on the way, both fixed: the
grid's redraw was held by a drop of 20 px that Linux's wider fonts
do not give (the table stops at its least width sooner), now by the
cell itself, the strip drawn again to its new width, which fails with
the redraw switched off; and two tests that narrow the window
measured the page before the strips were drawn again for it, once
failing in WebKit on Linux, now waiting until every strip fits its
box (72 of 72 over eight repeats in three engines).

**Against Cambridge and Oxford**, 2026-12-27, the owner's "yes" to the
check the prepositions page had (1.8). Two readers who had not written
the page. The twenty irregular verbs are right and no struck-out form is
standard English; two spelling rules gave wrong forms when followed
(*fixxing*, *videoes*), some lines were more absolute than the
dictionaries, and some main uses were missing. The owner was shown the
list with its new wording and approved it. A third reader then found
seven more lines that no longer agreed, changed too. All of it, with
what no dictionary settles, is in the brief (§ Check against Cambridge
and Oxford). Both were read as search summaries, not as pages.

Decided (Q43): this went on the branch of the prepositions page, so that
one run takes the Linux pictures of both. The old words and the new are
held by a test.

Ran on Windows: typecheck and lint clean; Vitest 26 files, 1255 passed,
coverage 97.41/95.71/97.76/97.14; Playwright, first run 522 passed, 38
skipped, **6 failed**, all in Firefox and all out of time (testing.md,
§ Time limits); second run, nothing changed, 528 passed, 38 skipped.
Three Windows pictures renewed and looked at. The exceptions, the grid
and two cards were looked at wide in light, and the grid, the exceptions
and one card at 375 px in dark: no sideways scroll.

**The owner's reading**, 2026-12-27, of the page in the preview as it
stands at 3c81523. Asked whether the drawings make sense, whether
anything is confusing or too much, and whether any English sounds wrong,
the owner wrote: "it looks good". With no finding of the linguist open,
the page is **reviewed** (decision #10). The calls of variety and
register were on the page they read, not asked about one by one; none
was overturned.

The Linux pictures of both pages came in one run (1.8).

### 1.3 Contrast of every colour pair

Measured 2026-12-20 by `tester`, in Chromium 160 at scale 1, with
axe-core 4.14.1 and the pixels of the pictures, on `dist/` from main
1ee8206: home, English, Arabic and tenses, light and dark, at 1440
and 390 px, the whole page; the shell in six views on each tone and
Plain; hover and focus, the tooltip, settings and the notice; the
tenses page with the shell blocked. 5,426 axe passes, no violation,
1,268 it could not judge, each measured from the pixels instead (on
the nodes axe did judge, the two agree, median 0.00, largest 0.17).
No text fails anywhere. What failed, under 3:1: the light past and
present on the tenses page (2.88, 2.54), as marks, swatches, bullets
and a target card's outline; every fading piece in both themes; the
legend's fainter pieces; the axis; the compact pane's planned icons
at half strength (2.07, 2.58); the time swatches on the pressed
filter in dark; and the pressed filter's focus ring, the browser's,
the colour of its fill (1.00, invisible in the pictures). Two lows
of 0.23 were taken while the drawer still slid in: Aurora 6.73 and
Graphite 8.11 are right, both passing. The tones leave the page
alone, every colour and every picture. The full report and its
scripts are kept outside the repository, in the session's scratchpad.

The designer chose the fixes the same day (design.md § Tokens,
§ Tenses → Contrast, The filters, § The shell): light `--past`
`#ea580c` and `--present` `#00957a`, at least 3.24 on every ground;
the fading end redrawn, not raised: three pieces at full strength,
shorter and further apart, so its meaning rests on its broken shape;
the legend's icons in full ink; the axis kept as the frame, not held
to 3:1; a 2 px ring of the page's ink round a focused filter, and a
ring of `--surface` round a pressed filter's swatch; "Compact" in
the chrome's ink when hovered; a `--ink-2` edge on the search box.
Decided (Q43, for the owner to overturn): the compact pane no longer
draws planned topics; they are not controls, and there the icon was
their only sign; the open pane, the drawer and the language page
still show them. Decided: Ember's glow sitting under the page is not
a contrast fault, so it stays an open point outside 1.3. The
linguist keeps the name "Fading end" (*fade*, to disappear little by
little; the words after the dash carry the meaning).

Built 2026-12-20 by `frontend` on the branch `task-1.3`, every figure
of the designer's matching the code. Decided by `frontend`: a piece
is kept or dropped by its width as drawn, rounded, so a piece of
exactly 2 px is not lost to rounding; `.fold`'s `!important` gave way
to a more specific selector. Tests: `tenses-contrast.test.ts`, new,
works every ratio out from the page's tokens (light past 3.236 and
present 3.422 at their lowest, on the wash) and the distance between
the three times for normal sight and three kinds of colour blindness
(present and future under tritanopia the closest, 15.0 against a
floor of 12), and finds no opacity in any drawing or icon; the
drawing's pieces, the legend's icons, the compact pane, the search
box's edge, the filters' focus and the swatch's ring in the unit, DOM
and browser tests. On the old code 30 of them fail. Pictures: nine
renewed and two new (`filters-focus-*`), Windows set, each looked at
by `frontend` and the three that matter by the main session.

Checked: `npm test` (by `frontend`) exit 0; Vitest 22 files, 876
passed; coverage 96.86/95.11/96.67/96.55; Playwright 430 passed, 36
skipped (each a skip the specs already had).

The designer looked at the pictures on 2026-12-25 and found two faults
that held 1.3 open and two that did not (design.md § The build of
1.3, reviewed). At 320 px a fade cut to one piece read as a second
short bar: past continuous, and future continuous mirrored. In the
three perfect continuous forms the ring hid the fade's first gap, so
at full strength the bar seemed to run on past its ring, which 1.3
itself had brought in. The legend's Thin bar icon looked like a row
of dots. Up to 900 px wide the overview's NOW stood 6 px off its
line, older than 1.3. Decided (Q43, for the owner to overturn): with
under 17 px of room a fade is two short pieces, 3 and 2 px, and no
piece is ever cut; a bar's fade is counted from the edge of a ring at
its end; the icon's bar is longer; the head's 12 px margin goes.

`frontend` built the four by 2026-12-26, every figure as the designer
worked it out. Tests: the 19 rows of design.md's table, the ring at a
bar's end, and a property over the twelve forms at any width from 140
px (every fade at least two pieces, each shorter, none cut, none over
a ring or across now); the icon; the head over its line at 320, 390
and 800 px in three engines. On the code before, 24 of them fail.
Seven Windows pictures renewed, compared pixel by pixel: only what was
meant to change did. The main session looked at the twelve strips at
320 px and the overview at 800.

Checked, on the branch with `main` merged in (0.55's worker and
watch): typecheck and lint clean; Vitest 23 files, 917 passed;
coverage 96.94/95.23/96.79/96.64; Playwright 441 passed, 38 skipped,
none added.

The linguist looked at the renewed pictures on 2026-12-26 and accepted
all ten forms that have a fade, with nothing to fix before publishing:
even where the past perfect continuous's last piece all but touches
the now line at 320 px it says no more than its card, "It may have
gone on after". "Fading end" stays. The brief's paragraph on fades is
corrected.

Linux pictures, 2026-12-27: the owner ran "Screenshots for Linux" on
the branch (run 52097396011, at 9f0dce6); nine changed and two are
new, the same eleven as on Windows, each looked at by the main
session. With them 1.3 is closed. Not shown: a real phone, print,
forced colours, a screen reader (1.4).

Found, for 1.4: between 521 and 900 px wide the overview's name
"Present perfect continuous" runs about 5 px over the start of its
axis, older than 1.3.

On 2026-12-25 `node_modules` and Playwright's browsers were gone from
the PC, the cause not known; both were installed again from the
pinned versions. A run of 468 failures that day was the missing
browsers and says nothing of the code.

### 1.4 Keyboard and screen reader

Begun 2026-12-27, on a branch of its own from 1.7's. Three of the faults
found on the way here are mended, each with a test that failed first:

- **Escape hides the overview's tooltip** (WCAG 1.4.13) and leaves the
  focus where it is. It comes back once the mouse or the focus has left
  that row: a mouse that only trembles does not bring it back.
- **A focused word of the map, or cell of the tenses grid, shows whole**
  in a narrow window. A browser scrolls to a focused thing only when
  none of it shows: at 320 px 8 of the grid's 12 cells were cut, by up
  to 154 of 188 px, and 7 of the map's 17 words, in Chromium and
  Firefox alike.
- **The overview's longest name keeps off its axis** between 521 and
  900 px.

Decided (Q43): each page wires its own panel, eight lines written twice,
until 1.9 says what topic pages share. Only a focus the browser rings
moves the panel, so that nothing slides away under a mouse's click.

Ran on Windows: typecheck and lint clean; Vitest 26 files, 1262 passed,
coverage 97.48/95.81/97.79/97.20; Playwright 549 passed, 38 skipped, no
picture changed. Looked at in Chromium: the overview at 700 px in light
and 521 px in dark, and *past* focused in the map at 320 px. The focus
was given by the test, not by pressing Tab, in all three engines.

Then, the same day, the last two:

- **The tenses page prints whole.** Its grid was 829 px wide on a sheet
  that has 676. From the dark theme its cards came out black, and the
  bar the page has for itself was printed, its links of no use there:
  the shell's style brought it back, which nothing asked for. Seen in a
  PDF of the page, drawn wide and printed, as a reader would.
- **The names of the icons** in the bar and the compact panes are drawn
  by the shell (`src/shell/tip.ts`), and come for the keyboard and under
  a finger too (design.md § The shell).

`shell.js` went 460 bytes over its 40,000 with that. The limit stands:
the comments of its style sheets, 1.2 kB, no longer ship, and it is
39,266 bytes.

Decided (Q43): the overview's own tooltip stays as it is. It follows the
mouse, so the mouse cannot move onto it, which WCAG 1.4.13 asks for; what
it says is also on the tense's card, one click away.

Ran on Windows: typecheck and lint clean; Vitest 27 files, 1277 passed,
coverage 97.46/95.09/97.91/97.33; Playwright 567 passed, 38 skipped, no
picture changed. The browser tests ran in two parts with five workers
each: with ten, the machine ran short of memory and the run was stopped.
Looked at in Chromium: the names beside a topic, the language and a tick
of the rail, and under Settings, in light, dark and one tone; and the
printed sheets. Set in Verdana, wide as Linux's fonts are, the grid
still fits its sheet. The finger that holds is shown by the DOM tests
alone: no real touch was tried.

CI then failed on `4e9d901`, in nine tests of one kind: in Linux's fonts
the overview's longest name ran 21 px over its axis, 230 px or not, at
every width above 520 px, as at the public address until this is
published. The printed page had been tried in a wide font here, the
overview had not. Its name column now grows to its longest name, and the
test widens the page's letters itself, so it fails on any system: seen
to fail without the change and to pass with it, in three engines.
Found on the way: WebKit tells the page's ResizeObserver nothing when a
script changes the names alone, and the strips keep their old drawing. A
font or letters changed for the whole page, a new window size and a
scroll all redraw them, so no reader meets it.

Ran on Windows: typecheck and lint clean; Vitest 1277 passed, coverage
as above; Playwright 570 passed, 38 skipped, no picture changed. Firefox
needed three runs: with five workers four tests timed out, then four
others, as its window opened or closed and not on what they test; with
three workers all 162 passed. The same 48 tests took 59 s with the
change and 64 s without, so it is not the cause.

Published 2026-12-27: pull request #16 passed on `802bce3`, 570 tests
and 38 skipped, and so did `main`; the owner approved the deploy. No
Linux picture failed: they end above the overview's names. Opened at the
public address: the tenses page at 1440 px in Chromium, Firefox and
WebKit, it and the prepositions page in WebKit at an iPhone's size, and
the home page in Chromium. No error, no other host, no sideways scroll;
the gear's name comes on Tab and goes with Escape; with wide letters the
overview's names keep 22 px from the axis; set for print from the dark
theme, the cards are white, the bar is gone and the grid ends 21 px
inside the sheet.

Closed 2026-12-31. The owner followed a list of six steps with
VoiceOver on an iPhone, at the public address, and said all of it was
as described: the top bar; the topics menu, with "planned" beside the
other two; the legend, its words alone; the filters, saying which is
pressed; the drawing of the past simple, its start and end; the first
drawing of *on*. And before that, without VoiceOver, the gear's name
under a finger that holds. Not heard: NVDA, a desktop, the refresh
notice's status (design.md § The release and the refresh notice).

### 1.5 Prepositions: the brief

2026-12-26, by `linguist-english`, on the scope the owner set on
2026-12-25 (Q53 to Q55): [the brief](languages/english/prepositions.md),
forty prepositions of place, movement and time in seven groups, 23 of
them with a time use; one table that orders the core (point, surface,
space against where, where to, where from, which way, when); 26 pairs
and sets that are confused; how place carries to time and where that
breaks; thirteen British and American differences, most with counts
from Google Books Ngrams, which is print and not speech. For each
preposition it says what a drawing must show and must not suggest.

The main session read the scope, the system, the forty, the pairs, the
exceptions, the varieties and the page's order, and checked by script
that each of the forty has its relation, its drawing note and at least
three examples. The Cambridge, Oxford Learner's and Merriam-Webster
sites refused the linguist's tool and no reference grammar was opened,
so five points are marked to verify, listed at the brief's end.

Decided by the linguist (Q43, for the owner to overturn): the page
says "the thing" and "the landmark"; its headwords are *towards*,
*around* and *until*; the captions keep one scene, a ball and a box;
its examples lean British in their words.

The owner was asked to read the brief before anything is drawn. Their
answer, 2026-12-26: "i need to see the page, tell me when its ready".
Taken to mean: go on to the drawings and the page, on a branch and not
published, and the owner reads there. So 1.6 and 1.7 follow, 1.5 stays
`[~]`, and the page is not called reviewed until that reading
(decision #10). They read it on 2026-12-27 and found it good (1.8),
which closes 1.5. The brief's two questions are built as the linguist
recommends, for the owner to overturn on the page: number uses (*over
fifty people*) go to the Quantity page with one pointer line, and the
page says "more common in American English" without the counts.

Checked: documents only; `tests/repo` 136 passed.

### 1.6 Prepositions: the drawing vocabulary

2026-12-27, by `designer`, from the brief: design.md § Prepositions.
One set of marks for place, movement and time, all 108 scenes given by
coordinates, the page's layout, its legend and its text alternatives.
One new colour, `--thing`, a violet; its contrasts were worked out
twice, by hand and by script, and agree. `linguist-english` then read
every scene from its numbers and all the words: six scenes, six
phrases, two captions, the legend and the text alternatives were
changed, and eight cards got a time line of their own, since "Time:
none in everyday English" was true of nine and not of seventeen.

Decided (Q43, for the owner to overturn): the thing is violet, since
the three time colours would have said past, present or future; no
filters, the glance being the index; no motion.

### 1.7 Prepositions: build the page

2026-12-27, by `frontend`: `src/english/prepositions.html` with its
script and data, the topic in the site map, four test files, five new
pictures. Compared by script with the design's tables, one scene
differs, `onto.m`, and the table now follows it.

Ran on Windows: typecheck and lint clean; Vitest 26 files, 1253
passed, coverage 97.42/95.81/97.77/97.14; Playwright 515 passed, 38
skipped, **1 failed**: `release.spec.ts`, "closed, it stays away for
that release", in WebKit, which reached its 30 s limit after a reload.
It fails without this change too: 10 of 30 repeats at 5377a2b, 7 of 30
here. Its cause was found the same day (1.8, below).

Looked at by the builder: every section wide, some light and some
dark; the narrow layouts at 320 and 390 px; print as shown on screen;
the forty in Firefox and WebKit. By the main session: every scene on a
sheet, then the map, the pairs, place to time and the varieties at
1440 px, the pairs in dark, the map at 390 px. No sideways scroll and
no error in the console.

Not shown: the Linux pictures (to take with every snapshot renewed: a
change under the 1% tolerance, such as a "planned" tag gone, passes
unseen); a real phone, a screen reader, paper.

### 1.8 Prepositions: the reviews

2026-12-27, on the page as built at 153c6a9.

**Language**, by `linguist-english`: changes needed, 45 points, each
with its exact words, recorded in the brief (§ Review 2026-12-27). No
drawing was wrong. Seven rules were wrong as stated, most of them in
the brief before the page: "no preposition" before *last* and *next*
(but *since last week*); a morning taken for "a longer period"; "both
in one sentence is rare" of *for* and *since*. *Underneath*,
*beneath*, *inside of*, *on Christmas* and *see you Monday* came in,
now that a dictionary or a count settles them. All 45 are applied, by
script, each old text found exactly once.

**General**, by `reviewer`: no security fault, no loosened test. Fixed:
on paper the map lost its last column, the times; the first drawing
fell to 112 px a scene in windows 442 to 465 px wide; without scripts
the page did not say why it was empty; the documents that still said
one topic page; three tests that did not hold what they said. Each
fault of the page has a test now.

Decided (Q43): the map's *from* takes the drawing without a goal
(`x.from-open`), as the word alone names none. The copy of the colour
formulas in the page's test stays until the template (1.9) and is held
to known answers. *Between, among* stands alone in its row, which
follows the brief's order. The page prints on about fifty sheets, a
card being half a page: a print sheet is B.5.

Found, for 1.4: tabbing along the map in a narrow window leaves the
focused word mostly outside its panel, and so does the grid of the
tenses page; the tenses grid is cut on A4 as the map was (829 px in
676).

**Dictionaries**, the same day, at the owner's request ("let's review
againest camberage or oxford dictineries or english language rules,
does all comply?"): three readers who had not written the page, each a
part. One statement was wrong (*off* has a use in time), some thirty
lines were looser or stricter than Cambridge or Oxford, and no
struck-out form was standard English. All applied; the list, the
sources and what they leave open are in the brief (§ Check against
Cambridge and Oxford). Both sites refuse the page reader: their entries
were read as search summaries. A fourth reading, of the changed lines
alone, changed three more.

Ran on Windows after all of it: typecheck and lint clean; Vitest 26
files, 1254 passed, coverage 97.41/95.71/97.76/97.14; Playwright 525
passed, 38 skipped, 3 failed, one new test in each browser that looked
for the no-script line in a way the tool passes over: the line shows,
the test was corrected, and its file then passed whole, 66 of 66. The
WebKit time-out of 1.7 is gone: the trace's pictures of two open tabs
slowed that browser on Windows, and are no longer taken there
(testing.md).

**The owner's reading**, 2026-12-27, of the page in the preview as it
stands at c756032: "prepositions is good"; and, asked whether the
drawings make sense at first sight, whether anything is confusing or
too much, and whether any English sounds wrong: "all good". With no
finding of the linguist open, the page is **reviewed** (decision #10).
The choices marked for the owner to overturn were on the page they
read; none was overturned.

The Linux pictures, 2026-12-27, from the owner's run of
`screenshots.yml` on 12f5a12: 31, of which five are new, all of this
page, and eighteen changed. The main session looked at the 23, the
changed ones beside the old or on sheets: the topic is no longer
"planned" in the pane, on the home page and on the language page; the
tenses page has its new words. In the tenses grid two examples now break
over two lines, the first column having grown with its words; nothing is
cut.

CI on pull request #15 (996ddcf) then failed four browser tests, on two
faults of the pages that only Linux's wider fonts show. The new words of
the tenses grid had widened its first column until every drawing stood at
its least, so none could narrow with the window; they now wrap at 250 px,
and the drawings are wider than before on Windows too. The words "the
end" under *towards the end* stood 0.8 px outside their drawing in
Firefox: the whole drawing moved 4 units left, to where *near the end*
stands. No test was loosened. Both faults were seen again on Windows with
the pages set in Verdana, a font about as wide, and were gone after.
Ran on Windows after both: typecheck and lint clean; Vitest 1255 passed,
the coverage as above; Playwright 531 passed, 38 skipped.

CI on 1df10b3 then failed on two kept pictures alone: the grid, meant to
change, and the present perfect's card, 1 px less high, standing at
another fraction of a pixel under a grid less high. The owner's second
run of `screenshots.yml` renewed three pictures, looked at beside the
old: every example of the grid is on one line again.

Landed 2026-12-27 by pull request #15 (bbce00b): CI passed, 531 browser
tests and 38 skipped; the owner said yes to moving `main`, four files
that hold rules having changed, and approved the deploy. Then opened at
the public address, whose `release.json` names that commit: the
prepositions page in Chromium and Firefox at 1440 px and in WebKit at
390 px, the tenses page in Chromium and WebKit, the home page in
Chromium. Forty tiles and 238 scenes, the new words of the tenses grid,
no error, no request to another host, no sideways scroll. That closes
1.7 and 1.8: the page is **published**.

Not shown: a real phone, a screen reader, paper; the dictionaries' own
pages.

### 1.9 What topic pages share, and the template

2026-12-31, on decision #26. `src/assets/topic.css` (9.0 kB, budget 10)
holds the colours in both themes and on paper, the type, the panels, the
table, the cards and the notes; and, since the Quantity and Conjunctions
designs both ask for them, the small scenes, the tiles, the legend in
clusters and the lists of the prepositions page. The two pages lost
those lines and keep the style of what they draw. `wirePanels`, the same
in both scripts, is one module, `src/topic/panels.ts`, bundled into
each.

**Nothing a reader sees changed.** The computed style of every element
of both pages, 1,921 and 5,071 of them with their `::before`, was
compared with the build before, at 1440 px light and dark, 700 and 400
px light, 320 px dark, and printed from the dark theme at 676 px, at the
first move and again at the second: no difference. Hover, focus and
target were compared by reading the rules.

Decided (Q43): the template is a document,
[topic-template.md](topic-template.md), and not a folder of empty files.
A page that nobody opens drifts from the real ones; the head is what
must be the same, and a test compares the document's with every page's.
A command that writes the files is weighed after the dry run (3.7).
Topic tests are named by language and topic
(`english-tenses-data.test.ts`), since Arabic has a tenses page too. The
colour formulas, copied in two tests, are one helper held once to known
answers. The browser tests take their pages from the site map.

Held by `tests/unit/topic-style.test.ts`; each of five faults planted in
a page or a style, one at a time, failed it: a colour set by a page, a
shared token set again, a token nobody sets, a head that is not the
template's, and an ink of the home page that is not the topic pages'.

Ran on Windows: typecheck and lint clean; Vitest and the browsers as
under 1.20. The kept pictures did not change.

### 1.20 The addresses and the scripts of a built page

2026-12-31. The built-site tests read every attribute that holds an
address, `srcset` and its kin included, and a page may load the shell,
its own script and one style sheet, and nothing else. `security` read
the first version and got past it on paper six ways: an attribute with
no space before it, a host hidden behind `../`, `@import` and
`image-set` with bare words, entities, a script tag inside another's
`title`, an `<iframe srcdoc>`; and the second version twice, by a tab or
a line's end inside an address, which a browser drops. So the tests now
say how an address may be written, not how it may not; compare script
and link tags whole; and refuse frames, `<base>`, objects and forms.
Forty-two forms planted in a page's markup are each caught by a test of
their own, so the checks cannot loosen unseen. SEC-020 and SEC-022 are
closed.

Ran on Windows: typecheck and lint clean; Vitest 29 files, 1342 passed,
coverage 97.44/95.05/97.89/97.32; Playwright, in three parts, 570
passed, 38 skipped.

### 1.21 The drawings in contrast mode

2026-12-31. Found by the general review of Conjunctions (1.17), and older
than it: with a dark contrast theme on the computer and Light chosen on
the site, the ink of every drawing was #191919 on black, so boxes, walls
and the words inside a drawing were nearly gone. The other way round, a
dark theme on a light ground, was the same.

`topic.css` now gives the drawings the colours of the computer's ground;
nothing changes for a reader without contrast mode. The key of the three
times on the tenses page had lost its colours there and has them again.

Held in the browsers on every topic page, dark and light ground, with the
opposite theme chosen and with none: ink at 4.5:1 and marks at 3:1 or
more. The test failed in the four opposite cases without the change.
Chromium and the phone: 8 of 8 each. Firefox: 4, the light ground only,
since its emulation keeps a white ground when it says dark, on an empty
page too. WebKit has no such mode. The unit test holds the four copies of
the colours equal. Looked at: Prepositions and Tenses in Chromium, both
grounds.

Not checked: a real contrast theme on a computer **(to verify)**; it was
emulated. The axis stays faint there, as it is in both themes.

### 1.19 Workers under the policy

2026-12-31. A page may start any file of the site as a worker, and a
worker is held by no policy (SEC-019), so a contributed page could run
another host's code out of the policy's sight. Tried in a scratch copy
of the built site, in Chromium, Firefox and WebKit, at the root and
under `/visual-grammar/`: `worker-src` with a fixed list, the site's
`sw.js` at its public address and at `127.0.0.1` on any port.

| `worker-src` | The site's own worker | A page's `Worker`, `SharedWorker` | Another service worker |
|---|---|---|---|
| `'self'`, as now | starts | both run (WebKit's shared one gave no answer) | not refused by the policy |
| The list | starts | refused | refused |

Recommended: the list, the same line in every page, so that the build
writes nothing into a page. It costs two things: the line changes with
the site's address (B.4), and a preview at `localhost`, not at
`127.0.0.1`, has no offline copy. The other ways: the build writes one
address into each page, and then a page's source and its built file
differ; or a word list in the linter alone, which a computed name passes
(SEC-010).

The owner, 2026-12-31 (Q59): only the site's own worker. Built the same
day. The line names two addresses, not three: nothing on this PC serves
the site under `/visual-grammar/`. A browser test holds in the three
engines that the site's worker is registered and that a page's `Worker`,
its `SharedWorker` and a second service worker are refused; a built-site
test holds the line, and that the address is the one
[infra.md](infra.md) states.

`security` reviewed it the same day and closed SEC-019
([security.md](security.md)). SEC-009 stays open for the shell's sweep of
other workers. Two findings are new and not of this change: SEC-040, a
window opened on a file that carries no policy, read and not tried, for
3.6; SEC-041, three tool packages `npm audit` names, which nothing here
reaches with a stranger's input.

Ran on Windows: typecheck and lint clean; Vitest 29 files, 1343 passed,
coverage 97.44/95.05/97.89/97.32; Playwright in three parts, 573
passed, 38 skipped; no kept picture changed.

After the deploy of `fa72b7f`, the same day, at the public address in
Playwright's Chromium, Firefox and WebKit: the site's worker is
registered, a page's `Worker` and a second service worker are refused,
and no error is logged on load; in Chromium a page opened with the
network off. Not shown: an installed app on a real device after it.

### 1.10 Quantity: the brief

2026-12-31, by `linguist-english`:
[quantity.md](languages/english/quantity.md), twenty-eight words by what
the amount is measured against, eggs beside milk, articles only where
they count (Q56). Read through by the main session: each card has its
meaning, uses, traps and what its drawing must and must not say. No
question in it is costly to undo. The owner reads the finished page
(Q58), so the brief stays **(unreviewed)** until then. Five points it
could not settle are in its last section, for the language review
(1.13): Cambridge and Oxford refuse the page reader, so their entries
were read as search summaries; some of Longman's pages opened.

### 1.14 Conjunctions: the brief

2026-12-31, by `linguist-english`:
[conjunctions.md](languages/english/conjunctions.md), thirty words by
the link they make, in one scene, and six linking adverbs (Q57). Read
through and left **(unreviewed)** as the one above; its five open points
are for 1.17.

### 1.11 Quantity: the drawing vocabulary

2026-12-31, by `designer`, with that of Conjunctions beside it:
[quantity](drawings/english-quantity.md) and
[conjunctions](drawings/english-conjunctions.md), each with its marks, a
table of every word's scene as data, the page, the legend, what a screen
reader hears and what a test can hold. No new colour in either. Each was
read by the linguist of its brief, who settled the words and asked for
two marks to change; all four are changed: *unless* now shows the
ordinary course too, *before* and *after* have the open span of *before
six*, *every* and *each* mark an egg with a dot and not a bar, and a
number line for counted things starts at zero.

Decided (Q43): the drawings of a new topic have a file of their own under
`.ai/drawings/`, as design.md is past 2,000 lines.

Not shown: nothing has been seen drawn, and every distance is
arithmetic. The changed marks are looked at again by the linguist on the
built page (1.13, 1.17).

### 1.15 Conjunctions: the drawing vocabulary

2026-12-31: designed, read and changed with that of Quantity; the
evidence is under 1.11.

### 1.12 Quantity: the page

2026-12-31, by `frontend` from the brief and the drawings:
`src/english/quantity.html` with its script. A first drawing from none to
all, twenty-eight words at a glance in six groups, a map by meaning,
countable or not, the forms and agreement, a card for each word, the sets
that are confused, the lines beside a number, British and American. A
change to shared code came with it: a word the keyboard reaches in a wide
table is not left under the first column, which stays in sight.

Joined with Conjunctions on one branch, so that the owner runs the Linux
pictures once and approves one deploy. All four English topics are ready
now, so the tests of how a planned topic looks take a site map with one
topic planned, or the Arabic page.

What the pages share grew with the third and the fourth: the rules they
had copied from one another are in `topic.css`, 9,949 bytes of its
10,000, and the keys, the legend, the two varieties and the filling of a
page in `src/topic/parts.ts`. Every element's computed style was compared
before and after on the four pages, wide, narrow, dark and printed: the
same, but for the tenses page, where a heading now stays with what
follows it on paper and a jump to a group stops 20 px higher.

Decided (Q43): the headings of the map, the confused words, the varieties
and the closing note are those of its sister pages.

Run on the joined branch: types and lint clean; 1931 unit, DOM, built-site
and repository tests, coverage 98 / 95.47 / 98.8 / 97.99; browsers, 845
passed: Chromium and phone 354, WebKit and iPhone 249, Firefox 242. The 62
skipped name their reason. Eleven new Windows pictures, each looked at.

First run on GitHub (PR #19, 52950466804): 823 passed, 22 failed. Eleven
had no Linux picture yet, and six pictures of the chrome are older than
the two topics in its menu. Four were two faults of the tests, shown by
Linux's wide font: one counted the boxes round the words as lines, on two
cards with no jug; one took Firefox's box of a letter, a pixel larger on
each side, for the letter. Both measure the letters now, in Verdana too,
and the faults they are there for were planted again and caught in all
three engines. The page did not change. The last is Firefox's hang (0.55).

Second run (52952366425): 828 passed, 17 failed, the pictures alone. The
owner ran "Screenshots for Linux" (52957729592) at the same commit: 11 new
pictures and 16 changed, each looked at. The changed ones show the two
topics in the menus and on the home page, and the dash in the key of
Prepositions. On the tenses page the heads *past* and *now* stand 20 to 40
px further right than before: that is the change of 2026-12-27 to its name
column (802bce3), made after the last Linux pictures and too small for the
tolerance; the public page and this one place them alike.

For the next time pictures are taken: the cards of *each* and *while* are
nearly as high as the tests' window, so their pictures miss the last 5 to
25 px, which a reader sees; the window should be higher. And at 320 px in a
wide font "(whichever)" on the card of *any* breaks before its last letter;
it should break after "which".

A correction to the message of 213246a, which says that the repository
tests passed, 162: in the run before that commit one of them, the drift
test's new input, ran past its 5 s on a busy computer (161 passed), and the
commit was made all the same. Run again alone, all 162 passed. It is one of
the tests of B.11.

### 1.13 Quantity: the reviews

2026-12-31. `linguist-english` read the page twice: 68 findings, twenty
of them wrong statements, then eleven more on what the corrections had
said too broadly; all 79 are built word for word, no finding is open, and
all twenty-eight drawings were true to their words. The gravest: a rule
on *of* that its own table contradicted, *whole milk* and *all day*
missing from the forms, and good English struck out (*the half of the
cake*, *many peoples*).

`designer` looked at the page as built, asked for seventeen changes and
confirmed them. `reviewer`, who had not seen the page, found nothing that
must be fixed; tabbed through the wide tables of this page and of
Prepositions at four widths in Chromium and Firefox; and planted nine
faults, of which the tests caught six. The three are caught now: a phrase
of the map without a drawing that leads to the wrong card (two), and a
first column that lets the phrases show through. Mended with them: a dash
for "cannot stand" has words for a screen reader, and a long word on a
card stays in its column in a wide font.

Every scene, number line and pair is built again by a test from the
tables of the drawings file and compared; 28 wrong pictures were caught.

**The owner's reading**, 2026-12-31, of the page in the preview as it
stands at d780ecd. Asked whether the drawings make sense at first sight,
whether anything is confusing or too much, and whether any English sounds
wrong, the owner wrote: "all good". With no finding of the linguist open,
the page is **reviewed** (decision #10). The points that rest on the
linguist alone were on the page they read, not asked about one by one;
none was overturned.

**Published** 2026-12-31 at ffa6b8f, approved by the owner; the evidence is
under 1.18. For the first
right-to-left page (2.5): `kept` in `src/topic/panels.ts` takes the
column that stays to be at the left. Not checked: a real screen reader, a
printed sheet by eye.

### 1.16 Conjunctions: the page

2026-12-31, by `frontend`: `src/english/conjunctions.html` with its
script. Six pairs in the first drawing, thirty words at a glance in five
groups, a map, how the sentence is built, a card for each word, the words
that are confused, linking adverbs (Q57), where the pattern breaks,
British and American. Run with Quantity: the evidence is under 1.12.

Decided (Q43): in the map each row of time draws its own word's line,
since one shared picture was untrue of *before*; *unless* is labelled
"Except in one case".

### 1.17 Conjunctions: the reviews

2026-12-31. `linguist-english` read the page twice: 67 findings and five
more, twelve of them wrong statements, all 72 built word for word, none
open. A part of the sentence is now "true", "not true" or "open", and no
longer "so", which is one of the thirty words.

`designer` asked for ten changes and confirmed them, and had the first
key stand in columns. `reviewer`, who had not seen the page, found all 42
scenes as the design's tables have them, and nothing that must be fixed.
Of twelve faults they planted seven passed every test, all of them wrong
pictures: the tests held the states of a scene and not its parts. Every
scene is held to every column of the tables now, and those seven and 21
more were caught. The drawings in contrast mode, which that review found,
are 1.21; a struck example, which a screen reader reads as if it were
right, on all four pages, is 1.22.

**The owner's reading**, 2026-12-31, of the page in the preview as it
stands at d780ecd. Asked whether the drawings make sense at first sight,
whether anything is confusing or too much, and whether any English sounds
wrong, the owner wrote: "all good". With no finding of the linguist open,
the page is **reviewed** (decision #10). That its labels say "true / not
true" was pointed out before they read. The points that rest on the
linguist alone were on the page they read, not asked about one by one;
none was overturned.

**Published** 2026-12-31 at ffa6b8f, approved by the owner; the evidence is
under 1.18. Small and left as it
is: on paper a row with a very long card may break across two sheets, on
Prepositions too; in the map at 320 px the column "Also" is out of sight
until it is scrolled to. Not checked: a real screen reader, a printed
sheet by eye.

### 1.18 Phase exit

2026-12-31. The owner has read all four pages, each when it was finished:
Tenses and Prepositions on 2026-12-27 (1.1, 1.8), Quantity and
Conjunctions today (1.13, 1.17). Changed on the first two since: keyboard,
print and contrast mode, the dash in the key of Prepositions, its drawing
of *towards the end* moved a little to the left, and no word of what they
teach.

**Published** 2026-12-31 at ffa6b8f (run 52990136277), approved by the
owner. Opened at the public address the same day in Chromium, Firefox
and WebKit at 1440 px: the seven pages one after another, as many
drawings in each browser as in the others, no file missing, no request
to another host, the worker active. Firefox logged two icons given up as
the next page opened, the known message of 0.55. The first load in
Chromium took 8 s, and 0.15 to 0.26 s six times after that; not
explained, and not seen again. Not opened there: a phone.

The exit in plan.md: four topic pages published, each with a brief, the
linguist's review with no open finding, the owner's reading, and the
checks. The colours of the two new pages are measured by their drawing
tests (3:1 for the marks) and by axe (the text), in both themes.

Left for Phase 2: what the topic pages share is to be weighed again with
2.3 (#26); `topic.css` has 19 bytes left of its 10,000, so an Arabic page
that needs more there needs that budget settled first.

### 1.22 A struck example says that it is wrong

2026-12-31. A screen reader read *I have car* as if it were right; the line
through it was all that said otherwise. One rule in `topic.css`,
`s::before{content:""/"wrong: "}`, says it before every struck example on
the four pages, 209 in the source. The eye sees nothing new and no line
moves.

Read by the main session, all 199 different ones: each is wrong, or
wrong for the meaning the page gives beside it (*I'll be back after ten
minutes*, from now). One, *because tired*, is used in informal speech,
and the page says so in the same line. None is struck for being rare,
formal or of another variety; content.md has that as a rule now.

Decided (Q43): a text alternative in the style and not words in the pages,
since it cannot be forgotten on a new page, stays out of a copied sentence
and of a search in the page, and costs 32 bytes. A browser too old for it
(before 2024) says nothing, as until now.

Held by `a11y.spec.ts` on every topic page: the rule's text on each
struck example in Chromium, Firefox, WebKit and the phone project (the
iPhone one does not run that file), and in Chromium that the browser's
own accessibility tree has it as many times as there are examples.
Without the rule it failed, tried on Tenses and Quantity in Chromium and
Firefox. Not checked: a real screen reader **(to verify)**; the owner
heard the pages with VoiceOver before this (1.4).

Run on the PC: types and lint clean; 1931 unit, DOM, site and repository
tests, coverage 97.88 / 95.47 / 98.67 / 97.88. All browsers together: 853
passed, 10 failed, 63 skipped, the ten all in Firefox within one stretch of
Tenses and Quantity, where the browser ran out of time opening and closing
its own windows. Firefox again by itself: 247 passed, 14 skipped. What
stalled it on the PC was not found.

### B.9 The page load that hangs in Firefox

2026-12-31, by the main session, after two of the day's five runs on GitHub
failed on it (52950466804, 52961407367), the second the run of `main` that
was to publish Quantity and Conjunctions.

**The cause.** The worker's activation waited for `clients.claim()`. In
Firefox a claim made while a page is loading sometimes never ends; the
worker then never becomes active, and Firefox holds every page of the
site until it is. So the next page never opens, nor does it when it is
opened again. Caught twice on GitHub, each time with the steps the
worker itself sent: "claim begins" as the second page was arriving, and
no "claim ends"; in the first, which told more, no end of the activation
either, and no request for the third page. A reader could have met it on
a first visit; none has said so.

**The mend** (`src/sw.ts`): the claim is made as before and not waited for.

**What was measured** on GitHub, first visits of three to five pages:

| Worker | 52964810256, at random | 52966999484, at random | 52970455531, claim lined up with a page's arrival |
|---|---|---|---|
| As it was | 1 of 105 hung | 0 of 240 | 1 of 164 |
| Does not wait | 0 of 105 | 0 of 240 | 0 of 164 |
| Claims nothing | 0 of 105 | not tried | 0 of 171 |

So 2 of 509 against 0 of 509: by the counts alone that could be chance
(both of two hangs fall to the old worker one time in four). What the
mend rests on is the two recordings and the test below. With the mended
worker no claim was left unended in the 404 visits that recorded it, so
a page opening past a claim that Firefox itself lost was not seen; it
may be that the two waited for each other, and that the claim cannot be
lost now **(to verify)**.

**The guard.** `takeover.spec.ts` gives the worker a claim that never ends.
With the old worker the next page did not open within 10 s, in Chromium and
in Firefox; with this one it does. Playwright's WebKit runs no worker.

Tried on Windows and never hung: 76 visits lined up and some 70 at random
with the old worker, and a page opened inside a window of 400 ms between the
activation and the claim, in three engines.

Decided (Q43): the worker goes on claiming, rather than claim nothing,
which did as well: what a page open on the first visit still asks for
then goes through the worker, as #25 has it. The measurement was in
`claim-measure.spec.ts` at b927a3e, and is taken out.

Run with the mended worker: types and lint clean; 1931 unit, DOM, site and
repository tests, coverage 97.88 / 95.47 / 98.67 / 97.88; on GitHub the whole
suite twice, the measurement in it: 855 and 856 browser tests passed.

## Session log

### 2026-12-12

Done: 0.1 to 0.7 and 0.18 to 0.22. The first shell was built and
opened in Chrome before the second input arrived; the plan was then
written around what exists. The third input replaced that shell the
same day; the fourth changed how the site describes itself.

Also checked: a search of every page, script and style for another
host found none (the only addresses in the code are a comment's
example and the test for `http:`); every relative link in the docs
resolved.

Not done: nothing is in git; nothing is published; no check is
automated; no agent or skill has run.

Carries over: the owner's look at the site and the plan (0.8); the
design review of the rebuilt shell (0.23); installing the app (0.24);
Q4 to Q7 before the repository; the language review of the tenses
page (1.1), which was drawn before any brief. The browser used for
the preview still holds the site's service worker and cache for the
preview's address.

### 2026-12-12, second session

Done: 0.9 and 0.17, and the `file://` part of 0.8. The four
repository questions (Q4 to Q7) were asked in one go and each answered
with the recommendation; they became decisions #14 to #17. Q17 (the
holder named in the licence files) was found and recorded, with task
0.25 for the files.

Also: the tenses page's lead still says "the places learners trip
up", against decision #11, and its "Arrow sketch" view (added before
the plan existed) follows the layout of a chart in
`english/topics-research/`: time bands down the side, two by two
boxes, arrows on a past-present-future line. Its drawings and
sentences are the project's own, but the layout is close. Both are
for the language review and the general review (1.1).

Not done: the owner's look (0.8); the licence files (0.25); nothing
is in git or published.

Carries over: 0.8, then Q17 and 0.25, then 0.10 on the owner's word;
0.23 and 0.24 can run alongside.

### 2026-12-12, third session

The owner gave the fifth input and, near the end, said that this
session is for planning and the building goes on in another. A good
part of the building had been done by then; this entry is the
handover.

Done: 0.26 to 0.29 and 0.32. In progress: 0.30, 0.31, 0.33. The
evidence and the counts are above.

What the next session does, in order:

1. `npm install` is done and the three browsers are downloaded.
   Start with `npm run typecheck` and `npm run lint` (both clean at
   the end of this session) and `npm run test:unit`.
2. 0.35: the slow tests. Split or mark as slow the WebKit tone test
   in `tests/e2e/shell.spec.ts`; give the 512 px icon tests in
   `tests/unit/icons.test.ts` the time they need or a smaller
   drawing. Then repeat the browser suite until nothing is
   intermittent.
3. 0.36: `npm run test:visual:update`, and look at every picture.
4. 0.37: read the coverage table and set the floor in
   `vitest.config.ts`.
5. 0.38: `npm test` from start to end, then open `npm run preview`
   in a browser and go through the site by hand. Then tick 0.30,
   0.31, 0.11.
6. 0.33: read the changed docs through once, then tick it.

Small things found and left:

- The header comment of `src/site-data.ts` names
  `tests/unit/site-data.test.ts`; the file is `site.test.ts`.
- The browser tests keep their own list of pages, and the site-map
  tests their own list of languages ([testing.md](testing.md)).
- From the tenses conversion, kept as they were: the tense lookup is
  a plain object, so an id such as `constructor` would be found; two
  formulas have double spaces; the grid and the cards word three
  formulas differently (for the linguist, 1.1); arrow keys anywhere
  inside the carousel switch the view, also on a link inside it; the
  tooltip is referenced by no row.

For the owner, not yet asked (each needs `/ask` before it is built
on):

- A contribution's tests and script now run when `npm test` runs.
  The docs agent wrote the review order so that only CI's run counts
  until `security` has read the change. That is a change of process
  nobody has confirmed (3.8).
- `tester` was added to the roles in contributing.md.
- Nobody owns `tsconfig*.json` and `eslint.config.js` yet.

Not done: no screenshot kept; no coverage floor; `npm test` never
green from start to end; the built site not opened by hand since the
rewrite; no CI; no design review (0.23); no security review of the
worker or of the tools (0.12); the app not installed on a device
(0.24); nothing in git, nothing published.

Carries over: the list above; then 0.8, Q17 and 0.25, and 0.10 on
the owner's word.

### 2026-12-12, fourth session

The owner asked to start building, in this order once the tests
pass: the licence files with their name, `git init` on `main` with
the noreply address for this repository only, and the first commit.

Done: 0.35 to 0.38, which let 0.30, 0.31 and 0.11 close; 0.33 after a
read-through by the `reviewer` agent; 0.25 (Q17 and Q20 answered with
the recommendation); 0.10. The header comment of `src/site-data.ts`
now names `site.test.ts`.

Found: the WebKit tone test was long, not stuck; a screenshot had
the shell's bar across a card, and the comparison was too loose to
see it; the preview's address test held nothing; CI would have
retried a failing browser test. Each is fixed, with the evidence
above.

Not done: the owner's look (0.8); the design review (0.23); the app
on a device (0.24); the security review (0.12); 0.34, which the
repository now allows.

Carries over: Q21 (where a contribution may run before `security`
has read it), needed by 3.8. From the third session's list: the
browser tests' own list of pages, the tenses conversion notes for
1.1, and the tooltip that no row names.

### 2026-12-13, planning the sixth input

Done: 0.45. The sixth input is recorded, indexed and planned:
decision #25 (proposed), Q36 and Q37 answered, tasks 0.46 to 0.53,
two feature rows, the status in plan.md and CLAUDE.md. Nothing was
built: no file under `src/`, `tools/` or `tests/` changed.

Found while planning, for 0.46: the shell is served under one name
and the worker fetches through the browser's own cache, so whether a
reload just after a release always brings the new shell is not
known; the same may hold for the worker's first copy of a release.
Written into #25 as to verify.

Chosen without asking, because the input says "just like
desk-dock": the times a page asks (as it opens, back in view,
hourly while in view). Named in #25 with waypoint's five minutes as
the alternative.

Also found: overview.md's table of decisions stops at #20; #21 to
#24 are missing from it. #25 was added; the four are for the next
`docs-sync`.

Not done: everything from 0.46 on.

Carries over: 0.40 next, by the owner's order (Q32); 0.46 to 0.48
can go alongside, each by its own agent (architect, security,
designer), before anything is built.
