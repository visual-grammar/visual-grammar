# Tasks

## Phase 0: Foundation

- [x] 0.1 Record the first two requests as `inputs/input-001.md` and `inputs/input-002.md`
- [x] 0.2 Ask the three shaping questions; record the answers (Q1 to Q3)
- [x] 0.3 Build the shell: the site map, the left pane, the home page, the English and Arabic language pages; put the tenses page inside it
- [x] 0.4 Write the `.ai/` doc set
- [x] 0.5 Define the agent team in `.claude/agents/`
- [x] 0.6 Write the skills in `.claude/skills/`
- [x] 0.7 Write `CLAUDE.md`, `README.md`, `.gitignore` and `.claude/settings.json`
- [x] 0.18 Record the third and fourth requests as `inputs/input-003.md` and `inputs/input-004.md` (Q16)
- [x] 0.19 Rebuild the shell: a top bar with settings; the left pane of topics and a right pane of the page's sub-topics, each open or compact, the right one also hidden
- [x] 0.20 The look: a theme of system, light or dark, and six colour tones for the top bar and the left pane
- [x] 0.21 The home page states the aim and has a language search for a long list; the site installs as an app with an offline copy
- [x] 0.22 Write "a reference, not a course" into the docs and the language agents
- [x] 0.23 Design review of the rebuilt shell: every state of both panes and of settings; measure the text contrast on every tone
- [x] 0.24 Install the app on a desktop and on a phone; read it with no connection
- [x] 0.8 The owner looks at the site and the plan; open the site from a folder on disk; record corrections
- [x] 0.9 Settle the repository: its name and visibility, the licences, the research images (Q4 to Q6)
- [x] 0.17 Settle how topic files are named; rename the tenses page if chosen (Q7)
- [x] 0.26 Record the fifth request as `inputs/input-005.md`; ask how TypeScript is built and whether it reaches topic pages (Q18, Q19)
- [x] 0.27 Move the source under `src/` and build it into `dist/`: the build, the preview server, the configuration
- [x] 0.28 Rewrite the shell, the site map, the service worker and the icon tool in strict TypeScript
- [x] 0.29 Move the tenses page's script into typed modules: its data, its drawing code, its wiring
- [x] 0.30 Unit, property, DOM, built-site and repository tests, with a coverage floor
- [x] 0.31 Browser tests in Chromium, Firefox and WebKit and at phone size: behaviour, offline, from a folder, accessibility rules, screenshots
- [x] 0.32 Fix what the tests found in the shell, the worker and the tenses page
- [x] 0.33 Add the `tester` agent and `testing.md`; bring the docs, the agents and the skills in line with TypeScript and the tests
- [x] 0.35 Find why the tone test stalls in WebKit, and repeat the browser suite until no test is intermittent
- [x] 0.36 Keep a first set of screenshots for Windows, each one looked at
- [x] 0.37 Set the coverage floor from a full run
- [x] 0.38 Run `npm test` from start to end with nothing failing, and open the built site in a browser by hand
- [x] 0.34 Test that no input file changed since its first commit (needs 0.10)
- [x] 0.25 Add the licence files, MIT for the code and CC BY-SA 4.0 for the text and drawings, before the first push (Q17)
- [x] 0.10 `git init` on `main`; the first commit
- [x] 0.11 One command, `npm test`, runs every check: types, lint, the code, the built site, the repository's own rules, the browsers
- [x] 0.12 Security review of the shell, the service worker and the hosting plan; the threat model agreed with the owner
- [x] 0.39 The owner creates the project's GitHub organisation (Q22)
- [x] 0.41 The owner extends the ask rules to every shell tool, to `.claude/` and to the other `gh` commands (SEC-008)
- [x] 0.13 Create the GitHub repository and push
- [x] 0.42 The build and the preview refuse links and other hosts; a repository test that git tracks no link (SEC-006, SEC-013)
- [x] 0.43 A content security policy first in every page, held by a built-site test; every page still works under it (Q25, SEC-002)
- [x] 0.44 The build refuses a page script that reads a file outside `src/` (SEC-016)
- [x] 0.14 CI: `npm ci` and `npm test` on every push and pull request; keep a set of screenshots for CI's own system
- [x] 0.15 Publish: a workflow builds `dist/` and deploys it to GitHub Pages; open every page at the public address
- [x] 0.45 Record the sixth request as `inputs/input-006.md`; ask what the version is and how the refresh button behaves (Q36, Q37)
- [x] 0.46 The architect settles how a page learns of a newer release, that a refresh is sure to get it past every cache, and where "closed" is remembered (#25)
- [x] 0.47 Security weighs a request the site makes on a timer: what the host learns, the policy, the worker; before it is built (#25)
- [x] 0.48 Design the version line in settings and the refresh button: every state, both themes, every tone, a phone, an open drawer, print
- [x] 0.49 The build stamps a release: the number from `package.json` and the commit, into the shell and into one small file; local builds say so; with tests
- [x] 0.50 Settings shows the release, and "Up to date" or "A new version is ready" with Refresh; with tests
- [x] 0.51 A page asks for a newer release as it opens, back in view and hourly in view; the floating button, Refresh and close; unit, DOM, browser, accessibility and screenshot tests
- [x] 0.52 CI gives the build its commit; publish two builds and see the button and the refresh at the public address, in a browser and in the installed app
- [x] 0.53 Say in `usage.md` and `conventions.md` when the release number is raised and by whom; set the first number
- [~] 0.54 Sessions push their branches, open pull requests and move `main` once CI passes, behind a guard that needs the session token; small choices decided and written down (Q42, Q43)
- [~] 0.40 A fine-grained token for this repository only, and sessions using it instead of the owner's login (Q23)
- [x] 0.55 The worker's error in Firefox under the whole suite's load: why a request fails between two pages, and the fix, so no test fails sometimes
- [ ] 0.16 Phase exit: the site is public and checked; the owner has looked

## Phase 1: English

- [x] 1.1 Tenses: write the brief from the page as drawn; language review; settle the site's spelling
- [x] 1.2 Tenses: fix what the review found
- [x] 1.3 Measure the contrast of every colour pair in both themes; fix what fails
- [x] 1.4 Keyboard and screen-reader pass on the shell and the tenses page
- [x] 1.5 Prepositions: the brief
- [x] 1.6 Prepositions: the drawing vocabulary
- [x] 1.7 Prepositions: build the page
- [x] 1.8 Prepositions: language review and general review; publish
- [x] 1.19 Workers under the policy: the architect weighs a `worker-src` naming the site's `sw.js` alone, then the owner decides (SEC-019, SEC-009, #24)
- [x] 1.20 The built-site tests read `srcset` and allow only the shell's script and the page's own (SEC-020, SEC-022)
- [x] 1.21 The drawings of a topic page stand out in the computer's contrast mode, whatever theme is chosen
- [ ] 1.22 A struck wrong example says that it is wrong to a screen reader, on every topic page
- [x] 1.9 Decide what topic pages share, from two real pages; write the topic template
- [x] 1.10 Quantity: the brief
- [x] 1.11 Quantity: the drawing vocabulary
- [x] 1.12 Quantity: build the page
- [~] 1.13 Quantity: language review and general review; publish
- [x] 1.14 Conjunctions: the brief
- [x] 1.15 Conjunctions: the drawing vocabulary
- [x] 1.16 Conjunctions: build the page
- [~] 1.17 Conjunctions: language review and general review; publish
- [~] 1.18 Phase exit: the owner reads all four pages

## Phase 2: Arabic

- [ ] 2.1 Settle the Arabic conventions: the variety, vowel marks, transliteration, translations (Q9, Q10)
- [ ] 2.2 Map Arabic's own grammar onto the four topics: what each page covers and what it is called
- [ ] 2.3 Design a page that mixes two writing directions: examples, labels inside drawings, the timeline's direction (Q11)
- [ ] 2.4 Make the shell work right to left: Arabic text in the panes, and a right-to-left page
- [ ] 2.5 Tenses: the brief
- [ ] 2.6 Tenses: the drawing vocabulary
- [ ] 2.7 Tenses: build the page
- [ ] 2.8 Tenses: language review and general review; publish
- [ ] 2.9 Prepositions: the brief
- [ ] 2.10 Prepositions: the drawing vocabulary
- [ ] 2.11 Prepositions: build the page
- [ ] 2.12 Prepositions: language review and general review; publish
- [ ] 2.13 Quantity: the brief
- [ ] 2.14 Quantity: the drawing vocabulary
- [ ] 2.15 Quantity: build the page
- [ ] 2.16 Quantity: language review and general review; publish
- [ ] 2.17 Conjunctions: the brief
- [ ] 2.18 Conjunctions: the drawing vocabulary
- [ ] 2.19 Conjunctions: build the page
- [ ] 2.20 Conjunctions: language review and general review; publish
- [ ] 2.21 Phase exit: the owner reads all four pages as a native speaker

## Phase 3: Open to contributors

- [ ] 3.1 Say on the site which licence covers which part of a page
- [ ] 3.2 Write `CONTRIBUTING.md` for people, from `contributing.md` (Q12, Q13)
- [ ] 3.3 Issue templates and a pull-request template
- [ ] 3.4 Code of conduct (Q14)
- [ ] 3.11 A pull request's own copy of the workflows: its green counts only when it changes no workflow, configuration or test of the rules; nobody opens its artifact before the safety step; the workflow tests as allow-lists; CI's tests and its upload on one build (SEC-026, SEC-027, SEC-029, SEC-030, SEC-031)
- [ ] 3.5 CI for a pull request from a fork: the check runs with no secret and no write access
- [ ] 3.6 Extend the tests to everything a contributed page must keep: the contract in `architecture.md`, no window opened by a page, no worker but the site's (SEC-040, SEC-009)
- [ ] 3.7 Dry run: a fresh session adds a topic from `CONTRIBUTING.md` alone; fix what it trips on
- [ ] 3.8 Security review of the path a contribution takes
- [ ] 3.9 The owner invites contributors
- [ ] 3.10 Phase exit

## Phase 4: More languages

- [ ] 4.1 Take the first contributed language through `/new-language` and `/contribution-review`
- [ ] 4.2 Correct `contributing.md` and `CONTRIBUTING.md` from what 4.1 showed
- [ ] 4.3 Phase exit: a third language has a page marked reviewed

## Backlog

- [ ] B.1 Search across topics
- [ ] B.2 Pages explained in the language itself
- [ ] B.3 One topic in two languages, side by side
- [ ] B.4 A custom domain
- [ ] B.5 Print sheets for each topic
- [ ] B.6 Practice exercises
- [ ] B.7 Mutation testing, to measure the tests themselves
- [ ] B.8 A performance budget measured in a browser, beyond file sizes
- [ ] B.9 If a Firefox page load hangs in CI again: find its cause, or move to the Playwright whose Firefox fixes it (Q34)
- [ ] B.10 Let two runs of the suite share a machine: the browser tests' port set per run, the build swapped into `dist/` whole
- [ ] B.11 Three tests near their time limit under load: make them cheaper, or give each a limit with its reason
