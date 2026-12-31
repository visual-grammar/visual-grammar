# Architecture

Status as of 2026-12-12: everything in this file is built and was run
on the owner's PC, except what is marked **(planned)** or
**(to verify)**. The site was rewritten in TypeScript that day for
the fifth input (#18 to #20); the evidence is in
[tasks-notes.md](tasks-notes.md) under 0.26 to 0.32.

## The files

```
src/                          the site's source
  index.html                  the home page: the aim, the languages
  manifest.webmanifest        what makes the site installable as an app
  .nojekyll                   no Jekyll for a site served from a branch; not uploaded (infra.md)
  site-data.ts                the site map: languages and their topics
  sw.ts, sw-core.ts           the service worker, and its logic apart from it
  shell/                      the shell: the look, the bar, the panes, the generated pages
    main.ts                   its entry
  assets/
    site.css                  styles of the generated pages
    topic.css                 what every topic page shares: colours, type, panels, cards, notes (#26)
    icons/                    the app's icons, drawn by tools/make-icons.ts
  topic/                      small modules a topic page's script may import (panels.ts, parts.ts)
  english/
    index.html                the English page: its topics
    tenses.html               a topic page: markup, and the style of what it draws
    tenses.ts, tenses/        that page's script: data, drawing, wiring
    prepositions.html         the second topic page, laid out the same way
    prepositions.ts, prepositions/  its script; its scenes in scenes.ts, apart from the words
    quantity.*, conjunctions.*  the third and the fourth, the same way
    topics-research/          reference images, never in git, never built (#16)
  arabic/
    index.html                the Arabic page: its topics, all planned
tools/
  build.ts                    src/ -> dist/
  serve.ts, dev.ts            a preview server for this machine only
  make-icons.ts               draws the icons; no dependency
tests/
  unit/  dom/                 the code, piece by piece (Vitest)
  site/  repo/                the built site, and the repository itself (Vitest)
  e2e/                        the site in real browsers (Playwright), and its kept screenshots
  helpers/  setup/            what the tests share; the build before a Vitest run
package.json                  the commands and the tools, each at an exact version
tsconfig*.json                strict TypeScript: the site and tools, and the worker apart
eslint.config.js              the lint rules
vitest.config.ts              the Vitest suites and the coverage floor
playwright.config.ts          the browsers, the sizes, the screenshot threshold
LICENSE, LICENSE-CONTENT      MIT for the code; CC BY-SA 4.0 for the text and drawings
dist/                         the built site; never committed
.ai/                          this documentation
.claude/                      the agents and the skills
```

## The build

`npm run build` (`tools/build.ts`) writes the site to `dist/`
([design-decisions.md](design-decisions.md) #18):

1. Every file under `src/` that is not TypeScript is copied as it is.
   A folder named `topics-research` is never copied. Only plain files
   and folders are read: a link, or anything else, stops the build,
   since a link would publish whatever it points at (0.42).
2. `src/shell/main.ts` is bundled into `assets/shell.js`.
3. A `.ts` file beside an `.html` file of the same name is that
   page's script: `english/tenses.ts` becomes `english/tenses.js`.
   Its modules live in a folder of the same name.
4. `src/sw.ts` becomes `sw.js`, last, because the build gives it the
   list of every other published file and a cache name made from
   their contents.

**Built 2026-12-19 (0.49, #25).** The release stamp. The
build reads `version` from `package.json` (three numbers, or it
stops) and the commit from `GITHUB_SHA`, which GitHub Actions sets
for every step (40 lowercase hex digits, or it stops); without that
variable it is a local build and the commit is `null`. It gives
`{ version, commit }` to the shell's bundle as the constant
`__RELEASE__`, and writes the same, one line of JSON, to
`release.json` at the root of `dist/`, which is not on the worker's
list. No date is stamped, so the same commit builds the same site.

Each script is one classic file (no module is loaded at run time),
minified, with a source map beside it. A script may load only files
under `src/`, none in `topics-research/`, and none that names a
source map: an import of anything else, by any path or link, stops
the build before it is read, since the bundler would publish it. The
bundler reads the project's own `tsconfig.json` and no other (0.44).
The bundler is esbuild; the tools are run by Node itself, which reads
TypeScript. Nothing a reader's browser runs comes from a package:
every dependency is a tool ([security.md](security.md)).

What is published is `dist/` and nothing else.

## Three kinds of page

| Kind | Example | Drawn by | Shell parts |
|---|---|---|---|
| Home | `index.html` | the shell, from the site map | Top bar |
| Language | `english/index.html` | the shell, from that language's topics | Top bar, left pane |
| Topic | `english/tenses.html` | itself: its markup and its own script, over the shared `topic.css` | Top bar, left pane, right pane |

A page says which it is on its one shell tag: `data-page="home"`;
`data-lang`; or `data-lang` and `data-topic`.

## The site map

`src/site-data.ts` exports `SITE`, typed as `Site`:

| Field | Meaning |
|---|---|
| `name`, `tagline`, `intro` | The site's name and the home page's heading and lead |
| `why` | The home page's statement of the aim: a `title` and paragraphs of `text` |
| `repo` | The repository's address. Empty until it exists (0.13); when set, "Contribute" links appear |
| `searchFrom` | The home page shows its language search from this many languages (9) |
| `languages[]` | One entry per language, in the order shown |
| `.code` | The language tag (`en`, `ar`), used as `lang` and to match a page's `data-lang` |
| `.name`, `.native` | The English name and the name in the language itself |
| `.path` | The language's folder, with its trailing slash |
| `.blurb` | The lead on the language page |
| `.topics[]` | `id`, `title`, optional `native` title, `desc`, and `href` from the site's root |

A topic with an `href` is linked everywhere. A topic without one is
listed as planned and links nowhere. Every string is put on the page
as text, never as markup.

The map is compiled into the shell, so the shell is one script. Its
rules are code (`validateSite` in `src/shell/site.ts`): codes are
language tags and unique, a path is one folder, an `href` is
`<path><id>.html` and never leaves the site, `repo` is empty or a
GitHub address. The tests run them against the map and against the
files that exist.

## The shell as built

`src/shell/`, bundled into `assets/shell.js`, loaded in `<head>`.
Everything it draws is inside the shadow root of one element,
`#vg-shell`, the first child of `<body>` (#5).

| Module | Holds |
|---|---|
| `main.ts` | The entry: reads the page's tag, starts the shell |
| `shell.ts` | `startShell`: the look, the app, the pane state, the bar, the panes, settings |
| `pages.ts` | The home and language pages |
| `site.ts` | Reading the site map, and its rules |
| `look.ts` | The theme's modes and the tones |
| `panes.ts` | The panes' sizes and starting states |
| `toc.ts` | A page's sub-topics, and which one is current |
| `dom.ts` | The element builder and the icons |
| `store.ts` | The four display choices on the reader's device, and the closed release |
| `release.ts` | A release; reading `release.json`; Refresh's steps. The one module of the shell that may `fetch` (#25, security.md SEC-037) |
| `version.ts` | The release in settings, the refresh notice, the one polite status, and when a page asks |
| `tip.ts` | The names of the controls that show only an icon: when they come, when they go, and where |
| `css.ts` | The two style sheets, as text |

**The look.** Before the page is drawn it reads the reader's choices
from `localStorage` and sets them on `<html>`: `data-theme` (`light`,
`dark`, or absent for the system's), and `data-tone` (a tone's id, or
absent). It watches both attributes, saves each change and copies it
into the shell, so a page's own theme button and the shell's are one
switch (#8). A tone colours the top bar and the left pane only (#12).

**Where it is.** The site's root is taken from the script's own
address, one level above `assets/`. Every link is built from that
root, so pages work at any depth, and from a folder on disk. On
GitHub Pages the site sits under `/<repository>/`, and links built
this way hold there (seen 2026-12-13, 0.15).

**The top bar**, on every page, 48 px, fixed: a button for the left
pane, the site's name, the language and the topic as a path; then a
button for the right pane, a theme button that steps through system,
light and dark, and a settings button. Settings holds the theme, the
tone, the state of each pane (offered only from 1280 px, where the
panes dock, and kept in the document below it, 0.23), the app's
install button, and the release (Version, built 2026-12-19, 0.50).

**The left pane**, on a language's pages: a chip per language, then
"Overview" and the language's topics. Open, 264 px with labels;
compact, 56 px with icons only. The current page's row carries a
3 px bar of the chrome's ink at its inline start, open and compact
(0.23).

**The right pane**, on a topic page: the page's sub-topics, read from
its headings. Every `h2` and `h3` inside `<main>` that has an `id`, or
is the first heading of a `section` or `article` that has one, becomes
an entry; a page with fewer than two has no right pane. Open, 240 px;
compact, a 30 px rail of ticks, each entry a 24 px tall link, the
rail scrolling with no scroll bar when the window is too short and
keeping its chevron to open the pane again (0.23); hidden, nothing.
The entry whose section is under the top bar is marked current.
Before it moves, an entry sends the event `vg:navigate` on
`document`, with the target's `id` in `detail`, so a page that hides
parts of itself can show the target first.

**Room for the page.** The shell adds one small style to the
document: a top margin on `<body>` for the bar, side margins as wide
as the docked panes, and a rule hiding anything marked
`data-vg-standalone`. While the refresh notice shows, `<html>` carries
`data-vg-notice` and `--vg-notice-h`, and gets a bottom scroll padding
and `<body>` a bottom padding of the notice's height and twice its
gap; not in print (0.51).

| Viewport | Panes |
|---|---|
| 1280 px and wider | Docked; `<body>` has margins for them. The right pane starts open from 1560 px, compact below |
| Narrower | Both are drawers, `inert` until opened from the top bar, over a dimmed page; Escape or the dimmed area close them; a drawer's shadow falls on the page only, clipped off the bar; settings do not offer the panes' states (0.23) |
| Print | The shell is not printed; the margins are removed |

A right-to-left layout of the shell is **(planned, 2.4)**.

**The generated pages.** With `data-page="home"` the shell fills
`<main id="app">` with the heading, the aim, and a card per language;
with only `data-lang`, a card per topic. The language search is built
and appears from `searchFrom` languages. Without JavaScript both
pages show one fallback link.

## The app

The site can be installed and read with no connection (#13).

- `manifest.webmanifest` names the app, its icons and its start page.
  The shell adds the `<link rel="manifest">`, the icon links and the
  `theme-color` to every page, so pages carry none of it.
- `sw.js` is the service worker, registered by the shell when the site
  is served over `http` or `https`. At install it keeps every
  published file, so the whole site is there offline after one
  visit. It answers the site's own `GET` requests under its own
  scope from the network, and keeps a copy only of the site's root
  and the files of its list, stored without their query. It answers
  from the copy when the network fails, or has not begun to answer
  within four seconds (`NETWORK_WAIT_MS`), and then stops that
  request; a request with no copy waits for the network as long as
  it takes (**built 2026-12-20, 0.55**, #25). It never answers
  or keeps `release.json`. **Built 2026-12-19 (0.51).** It asks past
  the browser's cache: each file of the list at install with
  `cache: 'reload'`, each answer with `new Request(req, { cache:
  'no-cache' })`, revalidated with the host; a request the engine
  will not copy so goes as it came, never to the kept copy
  (SEC-038). A page opened online after a deploy, in a tab of its
  own, runs the new shell (browser test, Chromium and Firefox).
  Within one tab Chromium reuses a fresh script from its memory
  cache without asking the worker (seen 2026-12-19), so a page
  opened there within the host's ten minutes can run the old shell;
  its check then offers Refresh.
- A page that was never kept, asked for offline, sends the reader to
  the home page.
- The cache is named `vg-` and a hash of the build's files. A new
  build is a new cache; at activation the worker drops the older
  `vg-` caches and no other, because sites on one host share their
  caches.
- "Install as an app" shows on the home page and in settings when the
  browser offers installation (`beforeinstallprompt`); elsewhere
  settings says where the browser keeps its own install command.

- **Built 2026-12-19 (0.50, 0.51; settled 2026-12-19, 0.46)** The
  release (`src/shell/release.ts`, `src/shell/version.ts`).
  - Settings shows the running release, from `__RELEASE__`: its
    number and short commit, or that it is a local build, and under
    it what the last check found (0.50).
  - A page served over `http` or `https` from a published build
    fetches `release.json` after `load`, when it is shown again
    (`visibilitychange`, and `pageshow` from the back-forward
    cache), and hourly while in view, never twice in a minute nor
    two at once, with `cache: 'no-store'`, `credentials: 'omit'`,
    `referrerPolicy: 'no-referrer'` and `redirect: 'error'`, given
    up after ten seconds. Known offline, it asks nothing. The body
    is read to at most 1 KB, then parsed inside `try`: a plain
    object whose `version` matches `^\d+\.\d+\.\d+$` (at most 32
    characters) and whose `commit` is `null` or matches
    `^[0-9a-f]{40}$`; anything else counts as no answer. Nothing of
    the file is put on the page. A local build and a page opened
    from a folder ask nothing.
  - When the live `commit` is not `null` and differs from the
    running one, the notice floats, unless the reader closed it for
    that commit (`vg-release-closed`, or in this page where storage
    is refused); settings offers Refresh either way (0.51). Another
    tab's closing reaches this one through the `storage` event.
  - Refresh: `update()` on the site's registration, only when its
    scope is the site's root, then up to ten seconds until no worker
    of it is installing or waiting (it already skips waiting and
    claims the pages); the page's own address and its scripts and
    style sheets under the site's root fetched again with
    `cache: 'reload'` and no referrer, read whole, at most twenty
    and ten seconds; then `location.reload()`. If the host was
    behind and the page still runs the old release, the notice
    shows again; only a press reloads (browser test).
  - The worker is registered with `updateViaCache: 'none'`.
  - `fetch` appears in `release.ts` alone among the shell's modules,
    held by `eslint.config.js` and `tests/repo/repo.test.ts`.
  - Whether a deploy empties the host's own cache at once, so that
    `release.json` and the shell change together: at the one edge
    read two minutes after a deploy, both were new (0.52); every
    edge at once is not shown.

Installed under the `/<repository>/` path, on a desktop and on an
iPhone, by the owner on 2026-12-25 (0.15, 0.24).

## What is kept on a reader's device

Four display choices in `localStorage`: `vg-theme`, `vg-tone`,
`vg-left`, `vg-right`. And the offline copy of the site's own files.
Nothing else: no cookie, no identifier, nothing sent anywhere. Tests
hold this.

**Built 2026-12-19 (0.51, #25).** A fifth key, `vg-release-closed`:
the commit of the release whose floating notice the reader closed.
It is used only when it is 40 lowercase hex digits, in the store and
in the `storage` event alike, and removed at the first check that
finds the running release live, so it exists only while the reader
runs a release older than one they closed. It names a public commit,
the same for every reader. `sessionStorage` stays empty. The unit and
DOM tests hold five keys, the fifth a full commit; the browser test
of closing holds that it is the only key a close adds. What is sent:
the request for `release.json`, to the site itself, with no cookie,
no referrer and nothing in its address; and each answer of the
worker, now revalidated with the host.

## The contract a topic page keeps

1. Two files in its language's folder: `<topic>.html`, its markup and
   the style of what it draws, and `<topic>.ts`, its script, with any
   modules in a folder `<topic>/` (#19). The HTML loads the built
   script with `<script src="<topic>.js"></script>`, and carries no
   inline script and no inline handler.
2. In `<head>`, the shared style, then its own, which sets no colour
   and repeats no shared rule (#26); after them
   `<script src="../assets/shell.js" data-lang="…" data-topic="…"></script>`,
   and a matching `href` for that topic in the site map.
3. It loads nothing from another host: no script, style, font, image
   or request ([security.md](security.md)). Its `<head>` opens with
   the site's content security policy, copied unchanged from another
   page, under which the browser refuses what the page would load or
   fetch from elsewhere, and any worker but the site's own (1.19); not
   a navigation or WebRTC (#24, 0.43; security.md SEC-021).
4. Its content is inside `<main>`, and each sub-topic is an `h2` or
   `h3` with an `id`, or the first heading of a `section` or `article`
   with one. That is its list in the right pane.
5. It lays itself out in whatever width `<body>` has, down to 320 px,
   and fixes nothing to the top or the sides of the window.
6. A bar of its own (its name, its sections, a theme button) is marked
   `data-vg-standalone`: the shell hides it and shows its own.
7. It holds in both themes: `topic.css` sets the colours, light and dark
   from `prefers-color-scheme`, overridden by `data-theme="light"` or
   `"dark"` on `<html>`, and the page names them.
8. If it hides parts of itself, it listens for `vg:navigate` and shows
   the target.
9. It gives `#vg-shell` no style, registers no service worker, and
   keeps nothing in `localStorage`.
10. Its script is strict TypeScript: what it shows is typed data,
    apart from the code that draws it, and both have tests
    ([testing.md](testing.md)).
11. It prints without the shell and reads without colour
    ([design.md](design.md)).

What goes into each file: [topic-template.md](topic-template.md).

## What does not exist

No search across topics, no translation of the interface, no
analytics, no cookies, no server, no account.

## Tests, checks and hosting

[testing.md](testing.md) and [infra.md](infra.md). CI runs for every
push to `main` and every pull request (0.14); the site is published
at https://visual-grammar.github.io/visual-grammar/ (0.15,
2026-12-13).
