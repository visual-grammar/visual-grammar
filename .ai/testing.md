# Testing

What is tested, with what, and what no test here can show. Owned by
`tester`. Status as of 2026-12-12: every kind of test in this file
is written, and `npm test` passed from start to end on the owner's
PC (0.38), with the screenshots for Windows kept (0.36) and the
coverage floor set (0.37). The counts of each run are in
[tasks-notes.md](tasks-notes.md) under 0.30, 0.31 and 0.35 to 0.38.
Since 2026-12-13 it also passes in CI on GitHub's Linux (0.14).

The fifth input asks that the whole project be "covered with all kind
of tests" and "tested as much as possible"
([design-decisions.md](design-decisions.md) #20).

## One command

```
npm test
```

runs, in this order, and stops at the first that fails:

| Step | Command | Fails when |
|---|---|---|
| Types | `npm run typecheck` | Any file under `src/`, `tools/` or `tests/` has a type error. Strict, with unchecked index access and exact optional properties on |
| Lint | `npm run lint` | A rule of ESLint or typescript-eslint (strict, type-checked) is broken; or code under `src/` uses `eval`, a cookie, `document.write`, or a way to make a request; `fetch` only in `src/shell/release.ts` and the worker (SEC-037) |
| Unit, DOM, site, repository | `npm run test:unit` | A Vitest test fails, or coverage falls under its floor |
| Browsers | `npm run test:e2e` | A Playwright test fails in any engine |

## The kinds of test

| Kind | Where | What it holds |
|---|---|---|
| Unit | `tests/unit/` | Every pure function: the site map's rules, the theme's modes, the tones, the panes' starting states, which sub-topic is current, the language search, the service worker's answers (only under its scope, never `release.json`, `reload` at install and `no-cache` for each answer, a request it cannot copy sent as it came, a copy only of the files of its list), the release check (`release.test.ts`: `release.json` read against hostile files, a 1 KB cap before parsing, the request's options, the comparison, Refresh's steps, scope and limits, what settings says after each answer), the build's rules and its refusal of a link to a file or a folder and of any file a script imports from outside its source folder (by any path, a junction or a package), from a folder never published, or that names a source map, and its reading no TypeScript settings but the project's, the release it stamps, or one a test gives it, and every malformed version or commit that stops it, the preview server, the one address it listens on, the hosts it answers and the links it refuses, the icon tool, each topic page's data and drawing code, and the contrast of text on every colour tone's gradient and on the plain chrome in both themes, and of the path's slashes, a mark of 3:1 (`tone-contrast.test.ts`, 0.23); the sessions' guard, which commands reach GitHub and which it refuses without a fine-grained token, its probe word, what it reads of a tool call, and the script itself run as Claude Code runs it, with and without a token (`session-guard.test.ts`, SEC-035); the worker's wait for the network: four seconds, then the kept copy and the request stopped, with no copy the network however late, an answer begun in time as before, the page's own giving up followed, before or after the worker reads the request, a store slow to look in or stuck holding up no answer of the network's, and a property over every delay (0.55, SEC-039); the tenses marks after the language review (1.2): seven kinds, one size of dot, a span over exactly one dot ending at a ring and only on the perfects, no small dot or label at a ring at now, one ring for each continuous, perfect and perfect continuous form and none for the simple, the perfect's span and the perfect continuous's bar over the same stretch, the thin bar and the span drawn to size, every form pinned full and compact, a fading end never crossing now unless its bar does, a compact span and link 2 px clear of a focused row's ring; the tenses data's labels, "base form" never "base verb", no doubled space The browser tests' watch (`watch.test.ts`, 0.55): a console error fails a test unless it is Firefox's, word for word, from this site's `sw.js`, for a load the page itself gave up (`NS_BINDING_ABORTED`), forgiven once per load given up; the same words for an address not given up, from another worker or script, or with anything changed, added or left out, still fail. The tenses page's colours (`english-tenses-contrast.test.ts`, 1.3): every time colour and `--ink-2` at 3:1 or more on the surface, the page and the hover's wash, in both themes, worked out from the shared tokens; the pressed filter's swatch ring; the three times told apart for normal sight, protanopia, deuteranopia and tritanopia (CIE76, at least 12); no opacity in any drawing or legend icon. The fades (`english-tenses-draw.test.ts`, 1.3): every row of design.md's table; at any width from 140 px at least two pieces, each shorter than the last, none cut, none over a ring or across now. The prepositions page's data (`english-prepositions-data.test.ts`, 1.7): forty words in seven groups, 23 of them with a scene of time, the nine with no use in time and the eight with a line of words only, each by name; every reference to a scene resolved; only `<b>`, `<s>` and links within the page inside a string. Its scenes (`english-prepositions-draw.test.ts`, 1.7): contact is exactly 0, close 3, apart 6 or more, each for the words it belongs to; an arrow's tip clear of its ring, no ring for *towards*; every mark inside the view box; "now" only where a word needs it; its colour against every ground, against ink, and told apart under the three colour blindnesses. What topic pages share (`topic-style.test.ts`, 1.9): each colour set in `topic.css` alone, dark written twice the same, paper as light, the home page's the same values; a page loads it before its own style, sets no colour, repeats no shared rule, and opens as [topic-template.md](topic-template.md) says. The colour formulas are held to known answers once (`colour.test.ts`). |
| Property | inside `tests/unit/` | Rules stated for all inputs and tried on generated ones (fast-check): the current sub-topic is always one that is shown and has passed the line; the search finds any part of a name; `release.json` gives a release that matches the patterns, or nothing, whatever its text, and every release the build writes reads back The watch forgives only Firefox's words for loads given up, once each, whatever the other errors say (0.55). |
| DOM | `tests/dom/` | The shell and each page's script, run against a simulated document (happy-dom): what is drawn, what a click does, what is stored, focus, `inert`, the install offer, the release the shell was started as, the release in settings and the refresh notice in every state (when a page asks and when not, Close and the device's key, another tab's `storage` event, Escape, focus, the one polite status, Refresh busy in both places, the notice inert under a drawer, nothing of `release.json` on the page), that text from the site map is never taken as markup, and the compact rail's chevron shown while the heading's words are put away, each pane's choice in settings in a group of its own (0.23); the tenses page's overview as the timeline alone, with nothing left of the two views removed on 2026-12-19 (Q47), their carousel, style or markers, on the page or in its built script and source map; the tenses page holding its language review phrase by phrase (1.2: the phrases the review and its follow-up removed absent, those they added present, the new wrong sentences struck, "Used for" on every card), the legend's eight marks and words, its icons hidden from screen readers and its words not, and each grid cell's own drawing (Q51) |
| Built site | `tests/site/` | `dist/` as a host would serve it: every page of the site map and no other; each a whole document, opening its head with the site's content security policy, as security.md states it, and no other `http-equiv`; every address resolves, in whatever attribute and quoting it is written, `srcset` and its kin too (1.20, SEC-020), and none starts at the root, so that the site holds in a folder, as under `/visual-grammar/` on Pages; no inline script or handler; no script but the shell and the page's own, and one style sheet of the site (1.20, SEC-022); no other host named anywhere; no path of the building machine; the manifest and its icons; the worker's list equals the files; `release.json`, one line, with `package.json`'s version and CI's commit (none locally), off the worker's list, and the same stamp in the shell, read by its entry alone; size budgets |
| Repository | `tests/repo/` | The documents' links; `tasks.md` holding only tasks, each numbered once, each tick with its evidence; inputs numbered, formed and indexed, and each as the commit that first added it, none gone, on a history that is not cut short (the check itself tried on a repository made for it, `drift.test.ts`); no link and no submodule tracked by git, and no `.gitmodules` (tried the same way, `links.test.ts`); the packages with install scripts, the two that were read; every workflow read-only, without secrets or `pull_request_target`, using only GitHub's own actions pinned by commit, checking out without keeping the token, with one-line commands naming no event text, and installing with `npm ci --ignore-scripts`; in `ci.yml`, the only write rights `pages` and `id-token`, in a deploy job that runs for a push to `main` alone, after the tests, in the `github-pages` environment, never cancelled halfway, checking nothing out and running no command, and given the `dist/` uploaded in the step straight after `npm test`; nothing private in any file (no private address, local machine name, personal path, e-mail or secret, a fine-grained GitHub token included, the pattern itself held to samples built in the test, and every hit named by its first characters alone); no file git ignores read by any scan (SEC-034); the sessions' own settings, `.claude/settings.local.json`, where the session token lives, ignored by git and not tracked; the tracked `.claude/settings.json` setting no environment, asking before `env`, `printenv` and any command naming `GH_TOKEN` or the token's file, and refusing the Read tool on that file (0.40, Q40); leaving a plain push and `gh` reading GitHub unasked, and asking or refusing every other push and `gh` command the list names (Q42); every rule for one shell with its twin for the other; the guard run before every command of either shell (SEC-035); source that is TypeScript only, with no suppressed error and no `any`; each file under `src/` read for a request (`XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `importScripts`; `fetch` outside the worker and `src/shell/release.ts`, which the lint rule is held to as well), a cookie, `indexedDB`, `eval`, storage outside the shell's store, or the worker named outside the shell; tools pinned and none shipped |
| Browser | `tests/e2e/` | The built site, served on this machine, in Chromium, Firefox and WebKit at desktop size and at the size of two phones: every page opens with no console error, no failed request, no request to another host and nothing blocked by the content security policy; the panes in every state; settings; the look; the keyboard; print; scripts off; each topic page's own controls; no page wider than the window from 320 px up, nor at 320 px with every letter spaced .15 em wider, well past the gap between the system fonts of Windows and of GitHub's Linux; the shell's marks (0.23): the current topic's bar, open, compact and right to left, the rail's ticks 24 px tall at 3:1 and the rail scrolling, the focus ring in the ink of what it sits on, the path's ring clear of its slashes, the panes' states offered only from 1280 px, the pressed choice bold, and a drawer's shadow kept off the bar; on the tenses page, a focused row or grid cell outlined 2 px in ink, smooth scrolling and the tooltip's fade off under reduced motion, NOW clear of PAST and FUTURE at 320 px, and the grid scrolling inside its panel at 320 and 390 px with each drawing fitting its cell (1.2) The watch's one forgiveness (`watch.spec.ts`, Firefox, 0.55): an icon the worker has begun to answer, its rest held by the test's own server, given up as the page goes to another, is reported by Firefox as given up and logged as the worker's error, and fails no test. |
| The policy enforced | `tests/e2e/csp.spec.ts` | Chromium, Firefox and WebKit, on every page: an inline script written in by page script does not run, and a script, an image and a request for another host are refused before they leave; a page can start no `Worker`, `SharedWorker` or second service worker, and the site's own is registered (1.19) |
| Offline | `tests/e2e/offline.spec.ts` | Chromium and Firefox: one visit keeps the whole site; online, the newest page wins over the kept one. Chromium alone, where Playwright can switch the worker's network off or hold its requests (tagged `@network-off`): every page opens with the network off; a page never kept leads home; a page whose network never answers opens from the kept copy after the worker's wait (0.55) |
| The release | `tests/e2e/release.spec.ts` | Chromium, Firefox and WebKit, on two builds the test makes and serves itself with `max-age=600` and an `ETag`, as Pages does (`releases.ts`): an open page learns of a new release within the hour (Playwright's clock) and Refresh brings it in; the check carries no cookie or referrer and the worker keeps no copy of it; a page opened after a deploy runs the new shell past the browser's cache (Chromium, Firefox: a worker runs); a host still behind loads once and offers it again; closed, it stays away in another tab and on the next page while settings offers Refresh; the keyboard; where it sits; a phone and a drawer; print; the accessibility rules with it shown and in settings |
| From a folder | `tests/e2e/folder.spec.ts` | Chromium: `dist/` opened with no server draws and links |
| Accessibility rules | `tests/e2e/a11y.spec.ts` | axe-core, WCAG 2.1 A and AA: every page in both themes, the chrome on every tone, settings open, a drawer open, panes compact; and the colours of the drawings on every topic page in contrast mode, on a dark and a light ground, against the theme chosen (not in WebKit, which has none; in Firefox only the light ground, since Playwright's Firefox keeps a white one); and "wrong:" before every struck example, in Chromium as it reaches the browser's own accessibility tree. Contrast included, for text on a plain colour; text on a tone's gradient is worked out by `tone-contrast.test.ts` instead |
| Screenshots | `tests/e2e/visual.spec.ts` | Chromium: pages, a tense card, settings up to date and with a new version ready, the refresh notice wide in both themes, on a phone and under its drawer, every tone, both panes compact on a tone, a phone with its drawer, the tenses overview at 320 px, the grid with its drawings, the present simple's card, the top of the prepositions page, its forty in both themes, the card of *over* and, at 320 px, of *in*, the top of the quantity and the conjunctions pages, their words at a glance in both themes, the lines beside a number, the cards of *each* and *while* and, at 320 px, of *any* and *in case*, compared with the pictures kept in `tests/e2e/__screenshots__/`. Settings and the notice are taken on a build stamped by the test, so a new version or commit changes no picture |
| Security rules | spread over the above | No request leaves the site (browser); no other host in the built files (site); the content security policy first in every page (site), obeyed by each engine (browser); no cookie, no storage beyond five keys, the fifth only a full commit (unit, DOM, browser); `release.json` asked with no cookie, referrer or query, read to 1 KB and to exact patterns, nothing of it shown (unit, DOM, browser); `fetch` in one module of the shell (lint, repository); the preview server serves nothing outside its folder, nothing a link takes out of it, and nothing to a request for another host (unit); the build stops at a link and git tracks none (unit, repository); the build loads no file from outside `src/`, from `topics-research/` or that names a source map into a script, and reads no TypeScript settings but the project's (unit); the worker touches only this site's caches, answers only under its scope, never `release.json`, and keeps only the files of its list (unit) |
| Weight | `tests/site/` | The shell under 40 kB, `site.css` under 8 kB, `topic.css` under 10 kB, the worker under 3 kB, a topic page with its script under 160 kB |

## Coverage

`npm run test:unit` measures which lines of `src/` and `tools/` the
Vitest tests run; the report is written to `coverage/`. The floor in
`vitest.config.ts`, under which the run fails, was set on 2026-12-12
from a full run (0.37): statements 94%, branches 94%, functions 96%,
lines 94%, each the figure of that run rounded down (94.96, 94.81,
96.01, 94.07). It is raised when coverage rises and never lowered to
let a change in. When the two tenses views were removed (Q47), well
tested code went with them and functions fell to 95.92%; two tests
of failure paths nothing covered were added instead, the worker
answering when its cache will not open or keep a copy, and an
over-long `release.json` whose stream will not cancel: 96.82,
95.01, 96.66, 96.51 on 2026-12-19.

The browser tests are not counted in it. What only they exercise:
`src/sw.ts` and `src/shell/main.ts`, which are a few lines each.

## What a new topic page brings with it

Its script comes with its tests ([architecture.md](architecture.md),
contract 10):

1. `tests/unit/<language>-<topic>-data.test.ts`: the data is whole. Every item
   has every field; ids are unique; every reference has its target;
   every mark lies on its axis; the markup inside strings is the
   small set the page uses, and closed.
2. `tests/unit/<language>-<topic>-draw.test.ts`: the drawing code, as
   functions; and every scene held, part by part, to the tables of its
   file under `.ai/drawings/`, read by the test and not copied into it.
   On the conjunctions page the states alone were held at first, and
   seven of twelve wrong pictures planted by the review passed (1.17).
3. `tests/dom/<language>-<topic>-page.test.ts`: the page, with its real HTML.
4. `tests/e2e/<language>-<topic>.spec.ts`: what a reader does on it.

The built-site tests, the style tests and the browser tests that open
every page read the site map, so they pick a new page up with no change
(1.9, 2026-12-31). The tests of how a planned topic looks take a site
map with one topic planned, not the site's own (1.13). A new language is
added to the lists in `tests/unit/site.test.ts`, written by hand on
purpose: they say what the map should hold.

## Screenshots

Kept per operating system, because each draws text differently, in
`tests/e2e/__screenshots__/<system>/`. The first set, for Windows
(`win32/`, sixteen pictures), was taken and each picture looked at
on 2026-12-12 (0.36). The set for CI's Linux (`linux/`, the same
sixteen) is taken by the workflow `screenshots.yml`, by hand, and
comes back as an artifact. The first was taken on 2026-12-13 (run
49097583296), and each picture was looked at before it was committed
(0.14). It is drawn in DejaVu Sans, wider than Segoe UI, so three of
its pictures are taller than their Windows twins.
On 2026-12-19 (0.51) `settings.png` gained the Version section and
five pictures were added (`settings-ready.png`, `notice-light.png`,
`notice-dark.png`, `notice-phone.png`, `notice-phone-drawer.png`):
twenty-one for Windows, each looked at; the Linux six were taken by
`screenshots.yml` the same day (run 50498793665) and looked at.
On 2026-12-19 (0.23) eighteen of the twenty-one were taken again
for the design review's fixes, with `--update-snapshots=all`, since
each change was under the 1% that fails a picture; each was looked
at, and CI passed with the old Linux set, so the comparison alone
would not have caught the current topic's bar, the ticks, the bold
choice, the ring's colour or the drawer's shadow; the browser tests
above hold them. The Linux eighteen were taken again by
`screenshots.yml` (run 50528531339) and looked at.
On 2026-12-19 (Q47) ten Windows pictures were taken again when the
tenses page lost its tabs, arrows and two views, each looked at; the
Linux eleven were taken by `screenshots.yml` (run 50624498172). On
2026-12-20 (1.2) the review's words and the new marks changed the
tenses pictures again and three were added (the overview at 320 px,
the grid, the present simple's card), each looked at; the Linux set
follows from `screenshots.yml`.
After a change that is meant to be seen:
`npm run test:visual:update`, then look at every picture that
changed before keeping it. A changed picture is a claim about the
look and is reviewed like one.

A picture fails when more than 1% of its pixels changed, a pixel
counting as changed when its colour moved by more than 0.05 on
Playwright's scale (`playwright.config.ts`). Playwright's own 0.2
let a near-black bar drawn across a dark card pass unseen; 0.05
caught it. `--update-snapshots` rewrites only a picture that fails,
so a picture kept wrong is rewritten with `--update-snapshots=all`.

## Time limits and retries

No test is retried, here or in CI: a test that sometimes fails is
fixed (`playwright.config.ts`). A browser test has 30 s. Two kinds
of test are given more, because their work is the point of them and
they came near the limit under the whole suite's load (0.35): the
accessibility rules, 60 s (`a11y.spec.ts`), since axe reads every
node of the tenses page in 18 to 23 s in Firefox and WebKit; and the
icon tests that draw at 512 px, 30 s (`icons.test.ts`), about 2 s
each under coverage alone. The colour tones are one browser test
each, since six in one test ran past 30 s in WebKit.

Now and then in CI, from 2026-12-13 to 2026-12-31, a Firefox page load
never finished, always the third page of a first visit. It was the
site's fault and not the runner's: the worker waited for a claim that
never ended (B.9). `takeover.spec.ts` makes such a claim on purpose, in
Chromium and Firefox. No test is retried; a load that hangs again is
looked into, not run again until it passes.

2026-12-19 (0.55): in Firefox, a load the worker had begun to
answer, given up when a test went to the next page, was logged as
the worker's error. The watch forgives exactly that error for
exactly that load (`fixtures.ts`), and `watch.spec.ts` brings it
about on purpose.

2026-12-27: in WebKit on Windows, the test that holds two tabs open
(`release.spec.ts`, the notice closed) ran out of its 30 s in 50 of 60
repeats with ten workers, with no step hanging: every step was slow.
Playwright's WebKit there takes the trace's pictures of every open tab
all the time, and with two tabs at 1700 x 900 one round trip to a page
took 200 ms, not 3. On Windows its trace is now kept without the film
strip; the page's state at each step stays (`playwright.config.ts`).
Known and rare after it: 1 of 120 repeats with ten workers hung on a
click, waiting for an animation frame. WebKit on Windows, on a busy
machine, sometimes draws a frame seconds late, on a bare page with no
script and one tab too (11 of 7,879 reloads later than 3 s with ten
browsers, none of 2,581 with one). Chromium and Firefox did not. It
is not the site's; only fewer browsers at once made it rarer.

The same day one whole run on Windows was slow in Firefox from end to
end (a test took 8 s, by the median, and the run 7.4 minutes) and six
Firefox tests ran out of time, four of them on the prepositions page.
Nothing failed for another reason. The next run, with nothing changed,
passed (6 s, 6.5 minutes); no other program was taking much of the PC
then. What slowed the first is not known: it was not measured. What is
known is where there is little room: the accessibility rules on the
prepositions page take 30 to 36 s of their 60 in Firefox and 33 to 39 in
WebKit, in a run that passes. If they run out again, the page is to be
read by section, not the limit raised.

Two runs of the suite at once break each other: each build empties
`dist/`, Vitest holds `coverage/`, and the browser tests' server is
on a fixed port (4173) that a second run reuses, from another
worktree too, testing the other tree's build (2026-12-20, 0.55).
Run one at a time, until the port can be set per run (B.10).

## What no test here shows

- **Whether the grammar is right.** A test can say that every tense
  has three example forms; it cannot say that an example is natural
  or a rule true. That is the linguist's review and the owner's
  reading ([content.md](content.md), decision #10).
- **Whether a drawing says what the rule says.** Same.
- **Accessibility beyond the rules a machine can run.** No screen
  reader has read the site (1.4).
- **Real devices.** The phone sizes are emulated; Safari is
  Playwright's WebKit build, not Safari. The owner installed the
  app on a desktop and an iPhone and read it offline, by hand, on
  2026-12-25 (0.24); no test runs there.
- **The public address.** The pages were opened there once, in
  Chrome, after the first deploy (0.15); no test runs against it.
- **The tests themselves.** No mutation testing yet (B.7).

## Running parts

```
npx vitest run tests/unit/site.test.ts        one file
npx vitest tests/dom                          watch a folder
npx playwright test --project=chromium        one engine
npx playwright test tests/e2e/a11y.spec.ts    one file, every engine
npx playwright show-report                    the last browser run, with traces of failures
```

The first browser run needs the browsers:
`npx playwright install chromium firefox webkit`.
