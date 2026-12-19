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
    icons/                    the app's icons, drawn by tools/make-icons.ts
  english/
    index.html                the English page: its topics
    tenses.html               a topic page: markup and style
    tenses.ts, tenses/        that page's script: data, drawing, wiring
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

**(planned, #25, 0.49; settled 2026-12-19)** The release stamp. The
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
| Topic | `english/tenses.html` | itself: its markup, and its own script | Top bar, left pane, right pane |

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
| `store.ts` | The four display choices on the reader's device |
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
tone, the state of each pane, and the app's install button.

**The left pane**, on a language's pages: a chip per language, then
"Overview" and the language's topics. Open, 264 px with labels;
compact, 56 px with icons only.

**The right pane**, on a topic page: the page's sub-topics, read from
its headings. Every `h2` and `h3` inside `<main>` that has an `id`, or
is the first heading of a `section` or `article` that has one, becomes
an entry; a page with fewer than two has no right pane. Open, 240 px;
compact, a 30 px rail of ticks; hidden, nothing. The entry whose
section is under the top bar is marked current. Before it moves, an
entry sends the event `vg:navigate` on `document`, with the target's
`id` in `detail`, so a page that hides parts of itself can show the
target first.

**Room for the page.** The shell adds one small style to the
document: a top margin on `<body>` for the bar, side margins as wide
as the docked panes, and a rule hiding anything marked
`data-vg-standalone`.

| Viewport | Panes |
|---|---|
| 1280 px and wider | Docked; `<body>` has margins for them. The right pane starts open from 1560 px, compact below |
| Narrower | Both are drawers, `inert` until opened from the top bar, over a dimmed page; Escape or the dimmed area close them |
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
  visit. It answers the site's own `GET` requests from the network
  and keeps what it got; only when the network fails does it answer
  from the copy. A reader who is online gets no page older than the
  browser's own cache holds: the host lets it keep a file ten
  minutes, and the worker asks through that cache (security.md
  SEC-032). **(planned, #25, 0.51)** It asks past it: each file of
  the list at install with `cache: 'reload'`, each answer with
  `cache: 'no-cache'`; then a reader who is online never gets an old
  page.
- A page that was never kept, asked for offline, sends the reader to
  the home page.
- The cache is named `vg-` and a hash of the build's files. A new
  build is a new cache; at activation the worker drops the older
  `vg-` caches and no other, because sites on one host share their
  caches.
- "Install as an app" shows on the home page and in settings when the
  browser offers installation (`beforeinstallprompt`); elsewhere
  settings says where the browser keeps its own install command.

- **(planned, #25, 0.49 to 0.52; settled 2026-12-19, 0.46)** The
  release.
  - Settings shows the running release, from `__RELEASE__`: its
    number and commit, or that it is a local build (0.50).
  - A page served over `http` or `https` fetches `release.json`
    after `load`, when it is shown again, and hourly while in view,
    never twice in a minute, with `cache: 'no-store'`,
    `credentials: 'omit'`, `referrerPolicy: 'no-referrer'` and
    `redirect: 'error'`. The worker does not answer that address.
    A file that fails or does not match the shape counts as no
    answer. A page opened from a folder asks nothing.
  - When the live `commit` is not `null` and differs from the
    running one, the button floats, unless the reader closed it for
    that commit (`vg-release-closed`); settings offers Refresh
    either way (0.51).
  - Refresh: `update()` on the site's registration, then up to ten
    seconds for its new worker to be active (it already skips
    waiting and claims the pages); the page's own address and its
    scripts and style sheets from the site fetched again with
    `cache: 'reload'`, at most twenty and ten seconds; then
    `location.reload()`. If the host was behind and the page still
    runs the old release, the button shows again; only a press
    reloads.
  - The worker is registered with `updateViaCache: 'none'`.
  - Whether a deploy empties the host's own cache at once, so that
    `release.json` and the shell change together: to verify, 0.52.

To verify: installing on a phone, on iOS, and under a
`/<repository>/` path (0.15, 0.24).

## What is kept on a reader's device

Four display choices in `localStorage`: `vg-theme`, `vg-tone`,
`vg-left`, `vg-right`. And the offline copy of the site's own files.
Nothing else: no cookie, no identifier, nothing sent anywhere. Tests
hold this.

**(planned, #25, 0.51)** A fifth key, `vg-release-closed`: the
commit of the release whose floating button the reader closed. It
is used only when it is 40 hex digits, and removed at the first
check that finds the running release live, so it exists only while
the reader runs a release older than one they closed. It names a
public commit, the same for every reader. `sessionStorage` stays
empty. The tests that hold four keys (unit, DOM and browser) then
hold five. What is sent: the request for `release.json`, to the site
itself, with no cookie, no referrer and nothing in its address.

## The contract a topic page keeps

1. Two files in its language's folder: `<topic>.html`, its markup and
   style, and `<topic>.ts`, its script, with any modules in a folder
   `<topic>/` (#19). The HTML loads the built script with
   `<script src="<topic>.js"></script>`, and carries no inline script
   and no inline handler.
2. In `<head>`, after its own style:
   `<script src="../assets/shell.js" data-lang="…" data-topic="…"></script>`,
   and a matching `href` for that topic in the site map.
3. It loads nothing from another host: no script, style, font, image
   or request ([security.md](security.md)). Its `<head>` opens with
   the site's content security policy, copied unchanged from another
   page, under which the browser refuses what the page would load or
   fetch from elsewhere; not a worker it starts, a navigation or
   WebRTC (#24, 0.43; security.md SEC-019, SEC-021).
4. Its content is inside `<main>`, and each sub-topic is an `h2` or
   `h3` with an `id`, or the first heading of a `section` or `article`
   with one. That is its list in the right pane.
5. It lays itself out in whatever width `<body>` has, down to 320 px,
   and fixes nothing to the top or the sides of the window.
6. A bar of its own (its name, its sections, a theme button) is marked
   `data-vg-standalone`: the shell hides it and shows its own.
7. It styles both themes: light and dark from `prefers-color-scheme`,
   overridden by `data-theme="light"` or `"dark"` on `<html>`.
8. If it hides parts of itself, it listens for `vg:navigate` and shows
   the target.
9. It gives `#vg-shell` no style, registers no service worker, and
   keeps nothing in `localStorage`.
10. Its script is strict TypeScript: what it shows is typed data,
    apart from the code that draws it, and both have tests
    ([testing.md](testing.md)).
11. It prints without the shell and reads without colour
    ([design.md](design.md)).

## What does not exist

No search across topics, no translation of the interface, no
analytics, no cookies, no server, no account.

## Tests, checks and hosting

[testing.md](testing.md) and [infra.md](infra.md). CI runs for every
push to `main` and every pull request (0.14); the site is published
at https://visual-grammar.github.io/visual-grammar/ (0.15,
2026-12-13).
