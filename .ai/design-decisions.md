# Design decisions

Every decision that is expensive to reverse, numbered. An entry is
**(proposed)** until the owner accepts it; **(accepted)** with the
date and the question that settled it; **(built)** when the code
already rests on it and the owner has not yet ruled on it. Superseded
entries stay, with a **Superseded by** line. A number is never reused.

## 1. Agents and skills in `.claude/`, everything else in `.ai/`

**(accepted, 2026-12-12, Q1)**

- **Decision.** The agent team is in `.claude/agents/`, the skills in
  `.claude/skills/`. Inputs, the plan, the tasks and every description
  are markdown in `.ai/`.
- **Why.** Claude Code loads subagents and `/` skills only from
  `.claude/`. The second input asks for them in `./.ai` and also for
  "same as flint"; Flint keeps them in `.claude/`. The owner chose.
- **Cost.** Two folders instead of one.
- **Alternatives.** Everything in `.ai/` (not loaded by itself); a copy
  in both (two to keep in step).

## 2. The name is Visual Grammar

**(accepted, 2026-12-12, Q2)**

- **Decision.** The working name is Visual Grammar. It is written once
  in the site, as `name` in `assets/site-data.js`, and in the titles of
  the three generated pages.
- **Cost.** None found. Whether the name is free as a domain or is
  someone's mark has not been looked up (to verify, before B.4).
- **Revisit.** Before a custom domain (B.4).

## 3. Explained in English first

**(accepted, 2026-12-12, Q3)**

- **Decision.** Every language's pages are explained in English, with
  the examples in the language itself. The site's own interface is
  English.
- **Why.** One language of explanation means one review path and one
  layout direction while there are few pages.
- **Cost.** A reader with no English is not served. An Arabic page
  mixes two writing directions (Q10, Q11).
- **Alternatives.** Each language explained in itself; both, with a
  switch.
- **Revisit.** B.2, pages explained in the language itself.

## 4. A static site, with nothing from another host

**(amended 2026-12-12 by #18: the site is now built; what follows is
what still holds)**

- **Decision.** The site is static files: HTML, CSS and scripts that
  a browser runs with no server behind them and nothing loaded from
  another host. No framework. Nothing a reader's browser runs comes
  from a package.
- **Why.** The first input asks for a static GitHub-hosted site that
  others will add to. Nothing at run time means nothing a third party
  can change under the readers.
- **Cost.** No templating: what pages share is shared by a script at
  run time (#5). The home and language pages are drawn by script and
  are empty without it, apart from a fallback link.
- **Was.** Until the fifth input this decision also said "no build
  step and no dependency: the repository is the site". #18 replaced
  that part.
- **Alternatives.** A static site generator (Eleventy, Astro, Jekyll):
  real templates, a larger toolchain.

## 5. One shell, added by a script, inside a shadow root

**(built, 2026-12-12; rebuilt the same day for input-003)**

- **Decision.** `assets/shell.js` draws everything around a page: a
  top bar on every page, the left pane of topics on a language's
  pages, and the right pane of a topic page's own sub-topics. A page
  asks for it with one `<script>` tag that names its language and
  topic. All of it lives in one shadow root. Both panes can be open
  or compact, and the right one hidden.
- **Why.** The first input asks for a parent page that contains the
  tenses page and lists it in a left pane; the third for a top bar,
  a right pane of sub-topics, and panes that fold. Drawing them into
  each page gives that picture while every topic keeps its own
  address, its own scroll, its own print layout and its in-page
  links. The shadow root keeps a topic page's styles out of the shell
  and the shell's out of the page: the tenses page styles `nav`, `a`,
  `ul` and `table` for the whole document.
- **Cost.** A page without the script tag has no shell. The shell
  needs JavaScript. Its styles sit in a string inside the script. A
  page owes the shell three things: headings with ids, a mark on its
  own bar, and an answer to `vg:navigate`
  ([architecture.md](architecture.md) § The contract).
- **Alternatives.** A parent page with the topic in an iframe: no line
  added to a topic page, but one address for all topics unless
  routing is written, a frame that scrolls inside the page, and
  awkward printing and phone behaviour. A build step that wraps each
  page: ruled out by #4 when this was decided; #18 has since brought
  a build, so it is open again and has not been weighed.

## 6. One site map feeds every menu

**(built, 2026-12-12)**

- **Decision.** `assets/site-data.js` lists the languages and, for
  each, its topics. The home page, each language page and the left
  pane are drawn from it. A topic with an `href` exists; one without
  is shown as planned.
- **Why.** Adding a page is one line; no list is kept in two places.
- **Cost.** It is a script, not JSON, so that it loads from a file on
  disk without a server; a mistake in it breaks every menu at once
  (the check in 0.11 is planned to catch that).
- **Alternatives.** A list written into each page; a JSON file fetched
  at run time (does not load from `file://`).

## 7. A topic page is self-contained

**(built, 2026-12-12; amended the same day by #19; Q8 may change what
is shared)**

- **Decision.** A topic page carries its own markup, style, data and
  drawing code. The only thing it takes from the site is the line
  that loads the shell. Since #19 it is two files, the page and its
  script, not one.
- **Why.** The tenses page was made this way and works alone. A page
  that depends on nothing else is the easiest thing to contribute, to
  review and to reason about.
- **Cost.** The tokens and any drawing code are repeated in each page
  and can drift apart.
- **Alternatives.** A shared stylesheet of tokens; a shared drawing
  library.
- **Revisit.** 1.9, with two real pages to compare (Q8).

## 8. The reader's display choices, remembered on their device

**(built, 2026-12-12)**

- **Decision.** The theme is system, light or dark: `data-theme` on
  `<html>`, absent for the system's. The tone is `data-tone` (#12).
  Each pane's state is kept too. All four are in `localStorage`
  (`vg-theme`, `vg-tone`, `vg-left`, `vg-right`). The shell watches
  the two attributes, so a page's own theme button and the shell's
  are the same switch.
- **Cost.** A page must style both themes from `data-theme` and
  `prefers-color-scheme`, as the tenses page does. These four values
  and the offline copy (#13) are all the site keeps on a reader's
  device.

## 9. The working method, carried from Flint

**(accepted, 2026-12-12, input-002)**

- **Decision.** Requests are recorded verbatim as immutable input
  files; the plan and tasks derive from them; `tasks.md` holds only
  tasks and their evidence is in `tasks-notes.md`; a team of agents
  each owns its documents; questions go to the owner with recommended
  options ([conventions.md](conventions.md)).
- **Why.** The second input asks for it: "same as flint project".
- **Cost.** Each change touches its docs as well as the site.

## 10. Reviewed means a linguist, and a person where the owner cannot judge

**(proposed; Q13)**

- **Decision.** A page is marked reviewed only after its language's
  linguist agent has checked every rule and example against the brief
  and no finding is open. For English and Arabic the owner's own
  reading completes it. For any other language a named person who
  knows it must also have read the page.
- **Why.** A wrong rule drawn clearly is worse than no drawing. An AI
  review catches much and is not a native speaker.
- **Cost.** A page in a new language waits for a person.
- **Alternatives.** The linguist agent alone; two contributors
  agreeing.

## 11. A graphical reference, not a course

**(accepted, 2026-12-12, input-004)**

- **Decision.** The site shows how a language works, as pictures, for
  someone studying a case or settling a question of usage. It does
  not set out to teach a language: no lessons in order, no exercises,
  no levels.
- **Why.** The fourth input says so. The third gives the reason for
  pictures: some people understand a thing more easily once it is
  drawn; the home page says this.
- **Cost.** A page is judged as a reference: true, complete within
  its stated scope, quick to consult. The linguists are briefed as
  describers of the language, not as teachers.
- **Revisit.** B.6, practice exercises, would be a new input.

## 12. Colour tones on the chrome only

**(built, 2026-12-12, input-003)**

- **Decision.** Besides the theme, a reader may choose a tone: Plain,
  Aurora, Slate teal, Nordic night, Ember, Forest or Graphite. A tone
  colours the top bar and the left pane and nothing else, as the
  themes of Slack colour its sidebar; the page keeps the theme's
  paper, and the drawings keep their colours. The palette is the
  owner's own ([design.md](design.md) § Colour tones).
- **Why.** The third input asks for tones "similar as slack". Keeping
  them off the page keeps every drawing's colours meaning what the
  legend says.
- **Cost.** Seven looks of the chrome to keep readable, in two
  themes. The contrast of their text is worked out by a unit test
  against every colour of each gradient; no person has measured it
  (0.23).
- **Alternatives.** A tone that also tints the page or its accents.

## 13. Installable, with an offline copy

**(built, 2026-12-12, input-003; amended the same day with #18: the
worker, not the shell, now keeps every published file at install,
from a list the build writes; the cache is named by a hash of the
build and written nowhere by hand; the worker drops only its own
older caches; a page never kept leads to the home page. Where the
text below differs, this note holds)**

- **Decision.** The site is a web app a reader can install: a
  manifest, icons, and one service worker that asks the network first
  and falls back to a kept copy. The shell copies every page of the
  site map into that copy.
- **Why.** The third input asks that people can "download it as an
  app" for quick access. A manifest alone gives the icon; the worker
  makes the app open without a connection.
- **Cost.** A service worker stands between every page and the
  network: a new trust boundary ([security.md](security.md), SEC-005).
  The offline copy grows with the site: every page is fetched once on
  a first visit. The cache's name is written in two files.
- **Alternatives.** A manifest with no worker (installable in some
  browsers, nothing offline). A native wrapper (a build, and stores).
- **Revisit.** When the site map has more pages than a visitor should
  be made to fetch.

## 14. The repository is `visual-grammar`, public from its first push

**(accepted, 2026-12-12, Q4)**

- **Decision.** The repository is `visual-grammar` under the owner's
  GitHub account, public from the first push. Nothing is created or
  pushed without the owner's word (0.13). **Amended 2026-12-12
  (Q31):** its history uses SHA-1, which cannot be changed after the
  repository is created; SHA-256 repositories on GitHub are in public
  preview, without word on Actions or Pages. **Amended by #21:** its home
  is the project's own organisation. **Amended 2026-12-18 (Q42):**
  sessions push task branches and move `main` through a pull request
  whose CI passed, with the session token (#22); creating, setting
  and publishing stay the owner's.
- **Why.** The site is meant to be public and to take contributions,
  and GitHub Pages on a free account serves public repositories (to
  verify, 0.13).
- **Cost.** Everything committed is public from the first push, with
  its history: the docs, the agents, the inputs. Nothing private may
  ever be committed ([security.md](security.md), principle 9). The
  site sits under `/visual-grammar/`, where it works (seen
  2026-12-13, 0.15).
- **Alternatives.** The same name, private until Phase 0's exit;
  another name.

## 15. MIT for the code, CC BY-SA 4.0 for the text and drawings

**(accepted, 2026-12-12, Q5)**

- **Decision.** Scripts, styles, markup and tools are offered under
  MIT; the text and the drawings under CC BY-SA 4.0. The licence files
  are in the repository from the first push (0.25), since it is
  public from then (#14). Every contributor offers their work under
  both.
- **The files (Q17, Q20, 2026-12-12).** `LICENSE` holds the MIT
  licence alone, so that GitHub reads it; `LICENSE-CONTENT` opens
  with a notice of what it covers and then gives the CC BY-SA 4.0
  legal code word for word. Both name Ramy Ezzat as the holder.
- **Why.** MIT is written for software; CC BY-SA is written for text
  and pictures, lets anyone reuse a drawing with credit, and keeps
  what is derived from it as open.
- **Cost.** A topic page is one file that holds both code and content
  (#7), so which licence covers which part must be said plainly
  (3.1). Share-alike keeps the drawings out of closed material. The
  files name a holder (Q17).
- **Alternatives.** MIT and CC BY 4.0, with no share-alike; MIT for
  everything; all rights reserved until Phase 3.

## 16. The research images stay on the owner's PC

**(accepted, 2026-12-12, Q6)**

- **Decision.** Other people's charts, gathered for looking at, live
  in `topics-research/` folders that `.gitignore` keeps out of the
  repository. They are never committed, published or copied from.
- **Why.** They are other people's work ([content.md](content.md)).
- **Cost.** The repository does not back them up. Whether git really
  ignores them is seen at the first commit (0.10).
- **Alternatives.** Deleting each topic's images once it is drawn;
  a private repository for them.

## 17. A topic page is `<language>/<topic>.html`

**(accepted, 2026-12-12, Q7)**

- **Decision.** A topic page is named after its topic, in its
  language's folder: `english/tenses.html`, later
  `english/prepositions.html` and `arabic/tenses.html`. The file's
  name is the topic's `id` in the site map.
- **Why.** The folder already names the language; one rule means a
  contributor never has to choose, and a page's address can be
  guessed.
- **Cost.** The tenses page was renamed from
  `english/english-tenses.html` on 2026-12-12, before anything was
  published. Once published, an address is not changed again.
- **Alternatives.** Keeping the old name and letting each page choose.

## 18. TypeScript, built into `dist/`

**(built, 2026-12-12, input-005, Q18)**

- **Decision.** Everything that runs is written in strict TypeScript:
  the shell, the site map, the service worker, every topic page's
  script, the tools and the tests. The source is under `src/`;
  `npm run build` writes the site to `dist/`, which is never
  committed. CI builds it and publishes it (0.14, 0.15).
- **Why.** The fifth input: "make the language typescript". Types
  catch a whole class of mistake before a reader meets it, and typed
  data lets a page's examples and marks be checked as data.
- **Cost.** The repository is no longer the site: a preview needs a
  build, and so does a contributor, who now needs Node and
  `npm install`. Twelve tool packages are installed, each a party to
  trust ([security.md](security.md)); none of their code reaches a
  reader. Publishing needs a workflow and not only a branch.
- **Alternatives.** Compiled files committed beside their source (the
  repository stays the site, every change shows twice); JavaScript
  checked through JSDoc types (no build, and not TypeScript).
- **Kept from #4.** Nothing from another host, no framework, no
  server.

## 19. A topic page is a page and its script

**(built, 2026-12-12, input-005, Q19)**

- **Decision.** A topic is `<topic>.html`, its markup and style, and
  `<topic>.ts`, its script, with modules in a folder `<topic>/`: the
  data it shows, typed; the code that draws it; the wiring to the
  page. The HTML carries no inline script.
- **Why.** The fifth input says the whole project. With the data
  apart from the drawing, a test can say that every tense has its
  three example forms, that every mark lies on the axis, that every
  link has its target.
- **Cost.** A contributor writes TypeScript and runs the build; the
  first input's "others will add to it" gets a higher step
  (3.2 must make it easy; a page template, 1.9). A page is no longer
  one file that opens by itself: it needs its built script.
- **Alternatives.** Topic pages left as single files of plain script,
  tested only from outside.

## 20. Every kind of test that fits, and one command

**(written, 2026-12-12, input-005; passing from start to end on the
owner's PC since 2026-12-12, with the coverage floor set and the
Windows screenshots kept: 0.35 to 0.38. The tools and the thresholds
are the main session's choice: proposed)**

- **Decision.** `npm test` runs, in order: the type checker; the
  linter; unit tests of every pure function, with properties where a
  rule can be stated; tests of the shell and of each page against a
  simulated document; tests of the built site as files; tests of the
  repository's own rules (links, the tasks file, the inputs, what
  must never be committed); and browser tests in Chromium, Firefox
  and WebKit and at phone size: behaviour, the offline copy,
  accessibility rules, and screenshots. Coverage is measured and has
  a floor. The list, and what no test can show, is in
  [testing.md](testing.md).
- **Why.** The fifth input: "covered with all kind of tests … tested
  as much as possible".
- **Cost.** The suite is code to keep. The browser tests need three
  browser downloads. Screenshots are kept per operating system and
  must be looked at when they change. A green run says nothing about
  whether the grammar is right: that stays with the linguists (#10).
- **Tools.** Vitest and happy-dom, fast-check, Playwright, axe-core,
  ESLint with typescript-eslint, esbuild. Each pinned to an exact
  version.
- **Revisit.** Mutation testing, to measure the tests themselves
  (B.7).

## 21. The site's own GitHub organisation

**(accepted, 2026-12-12, Q22)**

- **Decision.** The repository lives in a GitHub organisation made
  for the project, not under the owner's account, so that the site's
  origin, `https://<organisation>.github.io`, is the project's alone.
  The organisation is `visual-grammar` (Q27, created 2026-12-12), so
  the site will be `https://visual-grammar.github.io/visual-grammar/`.
  Amends #14: the repository
  is still `visual-grammar`, public from its first push; its home is
  the organisation.
- **Why.** Every Pages site of one account shares one origin: what it
  stores, the offline cache, the permissions a reader grants, and a
  worker at its root ([security.md](security.md) SEC-007, T11).
  Moving later strands installed apps, offline copies and saved
  choices, which belong to an origin.
- **Cost.** An organisation to create and guard, the owner's (0.39).
- **Alternatives.** The owner's account, keeping no other Pages site
  there that runs anyone else's script; a custom domain (B.4).

## 22. Sessions reach GitHub with a token for this repository only

**(accepted, 2026-12-12, Q23)**

- **Decision.** Agent sessions reach GitHub with a fine-grained token
  for this repository only: contents, pull requests and issues; no
  workflows, administration, secrets or Pages; with an expiry. The
  owner creates it and keeps it out of the repository; sessions do not
  use the owner's own login for this project. A session is given it
  as `GH_TOKEN` in the project's `.claude/settings.local.json`, which
  git ignores; `gh` and, through `gh`, git use it before the owner's
  stored login (2026-12-14, Q38; built 2026-12-18, 0.40). Every
  deploy waits for the owner's approval, which the token cannot give
  (to verify at the first deploy that waits; Q39; security.md D8).
  The ask rules also guard the token's file and its variable (Q40).
- **Why.** The owner's login reaches every repository of the account,
  with the right to delete them; the ask rules are not a wall
  (SEC-008), and from Phase 3 sessions read strangers' text (T14).
- **Cost.** A token to renew when it expires; workflows, settings and
  Pages stay the owner's own to change; a click for every deploy; the
  token in plain text in an ignored file; the owner's login still
  stored on the PC (security.md SEC-004).
- **Alternatives.** No credential within a session's reach, the owner
  pushing; the owner's login behind the ask rules. For where the
  token lives: a second Windows account for sessions; the token alone
  on the PC (Q38). For the deploy: a rule that `main` takes changes
  only through a pull request; no gate (Q39).

## 23. The threat model, agreed for Phases 0 to 2

**(accepted, 2026-12-12, Q24)**

- **Decision.** The assets, trust boundaries, principles and threats
  in [security.md](security.md) hold for Phases 0 to 2 and are read
  again at 3.8, before contributors are invited. Principle 12 stays
  proposed until SEC-006 is fixed; principle 13 was accepted with
  Q25 (#24). Three risks
  are accepted by name: the shell cannot protect itself from a page
  it runs beside (SEC-014); other sites may show the pages in a
  frame; the offline copy of a page fixed since keeps running until
  the reader is online (T9).
- **Why.** The review of 0.12 found nothing Critical or High; the
  three risks come with any static site whose pages run beside a
  shared script, on a host that sends no headers.
- **Cost.** The accepted risks stay listed and are read again at 3.8.
- **Alternatives.** Agreeing with some risks not accepted; reading
  the model again before agreeing.

## 24. Every page carries one content security policy

**(accepted, 2026-12-12, Q25)**

- **Decision.** Every page carries the same content security policy
  as a `<meta>` element first in its `<head>`, allowing only the
  site's own scripts, styles, images, connections, worker and
  manifest, and inline style; a built-site test holds it on every
  page (0.43). The policy is in [security.md](security.md) SEC-002.
- **Why.** GitHub Pages sends no headers. The checks that keep other
  hosts out are word lists a page's script can talk round (SEC-010);
  a policy is the one check every reader's browser makes, whatever a
  page's script looks like.
- **Cost.** A topic page keeps to the policy: no inline script, no
  file from another host, which the contract asks already. A
  `<meta>` policy cannot forbid framing (accepted, #23). Found when
  it was built (0.43): it binds what a page loads and fetches, not a
  worker the page starts, a navigation or WebRTC, so review stays
  the control for those (security.md SEC-019, SEC-021).
- **Alternatives.** With the topic template (1.9); none.

## 25. The site says which release it is, and offers the next

**(proposed, 2026-12-13, input-006, Q36, Q37; the way a page learns
of a newer release, and how a refresh is sure to get it, are for the
architect: 0.46)**

- **Decision.** A release is a build that was published. It has a
  number, kept in `package.json` and raised by hand when a release
  deserves a name, and the commit it was built from; settings shows
  both (Q36). The build writes both into the shell and into one
  small file of the site. A page that stays open asks the site for
  that file when it opens, when it comes back into view and every
  hour while it is in view, as the owner's desk-dock does; when the
  file names another build than the one running, a small button
  floats at the bottom of the page, "A new version is ready" with
  Refresh. It stays until pressed or closed, and closed it does not
  come back for that release; settings goes on offering the refresh
  (Q37). Refresh brings in the new release and loads the page again.
- **Why.** The sixth input. A page kept open, or an installed app,
  can show an old release for days; a reader who reports a fault
  needs to say which release they saw.
- **Cost.** The first request the site makes of its own accord. It
  goes to the site itself and sends nothing, which the content
  policy allows (`connect-src 'self'`), but the host can now tell
  that a page stays open: `security` weighs it before it is built
  (0.47). Somebody must raise the number, or it says nothing. The
  commit of every build is shown to every reader; the repository is
  public, so it tells nothing new.
- **Open for the architect (0.46).** Three things. *How a page
  learns*: a small file fetched past every cache, as waypoint reads
  its own page (works in every browser, with or without the
  worker); or the service worker's own check for a new worker, as
  desk-dock does (no new request of the page's own, but nothing
  where no worker runs). *Whether Refresh gets the new release*: the
  shell is served under one name, the host lets a browser keep it
  for some minutes, and the worker fetches through the browser's
  cache, so a reload just after a release could bring the old shell
  back and the button with it (to verify). *Where "closed" is
  remembered*: every other page the reader opens is fetched anew and
  so is the new release already, which may make memory in the page
  enough; a fifth key on the device would change
  [architecture.md](architecture.md) § What is kept on a reader's
  device, and its tests.
- **Not in it.** No list of what changed, no notification outside
  the page, no check from a page opened from a folder, where there
  is no site to ask.
- **Alternatives.** The number alone, the button only when it
  changes; the date and commit with no number (Q36). A button shown
  for a few seconds; one that cannot be closed (Q37). A check every
  five minutes, as waypoint does: its pages are consoles in view all
  day, a reference page is not.

## A note on older entries

Decisions #2, #5, #6 and #15 were written before #18 and #19 and
name files as they were then: `assets/site-data.js` is now
`src/site-data.ts`, compiled into the shell; `assets/shell.js` is
built from `src/shell/`; "the check in 0.11" is `npm test`; and a
topic page is two files, not one. The decisions themselves stand.
