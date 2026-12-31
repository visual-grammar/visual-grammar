# Usage

How to set up, preview the site, add a topic, add a language and
check a change. Owned by `devops`. Status as of 2026-12-12: the
set-up, the build and the preview were run on the owner's PC, and
`npm test` passed there from start to end
([tasks-notes.md](tasks-notes.md), 0.27 to 0.38). The two "add"
routines are written from how the build and the shell work: each was
done once by hand for English and Arabic before the move to
TypeScript, and neither has been followed again since
**(to verify, 1.7 and 4.1)**.

## Set up, once

Node 24 or later. From the repository's root:

```
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
```

The first installs the tools, exactly as the lock file names them,
running none of their install scripts, which npm 11 would otherwise
run ([infra.md](infra.md), security.md SEC-011). The second
downloads the browsers the browser tests drive; it is needed before
the first `npm test` or `npm run test:e2e`, and not for a build or a
preview.

## Preview

```
npm run preview
```

builds `src/` into `dist/` and serves `dist/` at
`http://127.0.0.1:8765/`, on this machine only. Stop it with Ctrl+C.
It answers only an address that names it (`127.0.0.1` or
`localhost`, with the port; the offline copy works at the first only,
#24); any other gets "Not this host". A build
that stops with "is not a plain file or folder" found a link under
`src/`: replace it with the file itself. One that stops with "is
outside src/" found a script importing a file from elsewhere: move
the file under `src/`. "Is in a folder that is never published"
means an import from `topics-research/`; "names a source map", a
`sourceMappingURL` comment, which no file under `src/` may carry. A
browser test that fails with "blocked by the content security
policy" names what a page asked for that the policy refuses: a
script or style from another host, an inline script, a request
elsewhere. The page is changed; a change to the policy is a decision
(#24).

```
npm run dev
```

does the same and builds again whenever a file under `src/` changes;
reload the page to see the change. `npm run build` builds and serves
nothing.

`dist/index.html` opened straight from the folder also works: the
pages draw and their links hold with no server (a browser test holds
this in Chromium; the owner's own look is 0.8). The app's install and
its offline copy need the server.

The preview registers the site's service worker in the browser for
that address. It asks the network first, so a rebuilt file shows on
reload.

## Add a topic

The `new-topic` skill is the full routine: a brief, a design, the
page, its tests, the reviews. The mechanical part, for English
prepositions as the example, and file by file in
[topic-template.md](topic-template.md):

1. `src/english/prepositions.html`: the page's markup and style, with
   no inline script and no inline handler. It keeps the contract in
   [architecture.md](architecture.md). Its first four lines are those
   of `src/english/tenses.html`, the fourth being the content
   security policy, copied unchanged: a test compares it.
2. In its `<head>`, the line that loads the shared `topic.css`, its own
   style, then the one line that loads the shell (below). At the end of
   its `<body>`, the line that loads its own built script.
3. `src/english/prepositions.ts`: the page's script, in strict
   TypeScript, with its modules in `src/english/prepositions/`: the
   data it shows, typed; the code that draws it; the wiring to the
   page. The build makes it `english/prepositions.js`.
4. Its tests, four files ([testing.md](testing.md) § What a new topic
   page brings with it): the data, the drawing code, the page, and
   what a reader does on it.
5. In `src/site-data.ts`, one line: give that topic its `href`,
   `href: 'english/prepositions.html'`.
6. In `tests/e2e/fixtures.ts`, add the page to `PAGES`, the list of
   pages the browser tests open. As of 2026-12-12 that list is
   written by hand; the unit and built-site tests take the page from
   the site map.
7. `npm test`.

The two lines of step 2:

```html
<script src="../assets/shell.js" data-lang="en" data-topic="prepositions"></script>
<script src="prepositions.js"></script>
```

The shell line is written exactly so, on one line, `data-lang` before
`data-topic`: a test compares it with the site map. The page then
appears in the left pane, on the language page and on the home page.
`src/english/tenses.html`, `tenses.ts` and `tenses/` are the pattern
until there is a template (1.9).

## Add a language

The `new-language` skill is the full routine. The mechanical part:

1. Copy `src/english/index.html` to `src/<language>/index.html`;
   change `data-lang`, the `<title>`, the description and the line
   shown without JavaScript.
2. In `src/site-data.ts`, add a block to `languages`: `code`, `name`,
   `native`, `path`, `blurb`, and its `topics`, each without an
   `href` until its page exists.
3. Two tests name the languages and the pages by hand, as of
   2026-12-12, and are changed with them: the list of languages in
   `tests/unit/site.test.ts`, and `PAGES` in `tests/e2e/fixtures.ts`.
4. `npm test`.

Nothing is added for the offline copy: the build gives the worker the
list of files.

## Change the site's name

`name` and `tagline` in `src/site-data.ts`, the `<title>` of
`src/index.html` and of each language's `index.html`, and `name` and
`short_name` in `src/manifest.webmanifest`. Then `npm test`: the
screenshots show the name, so expect them to differ and renew them
(below).

## Change the app's icon

Edit `tools/make-icons.ts` and run it:

```
node tools/make-icons.ts
```

It needs nothing installed and writes the four icons to
`src/assets/icons/`. Then build.

## Raise the release number

When the owner says a release deserves a name
([conventions.md](conventions.md) § 5), on a branch of its own:

```
npm version 0.2.0 --no-git-tag-version --ignore-scripts
```

It writes the number into `package.json` and `package-lock.json`
together, makes no tag and runs no script. Then `npm test`: the
built site's test checks that `release.json` carries the new number,
and `npm run build` prints it. CI adds the commit. The number has
been 0.1.0 since 2026-12-19 (0.53).

## Check

```
npm test
```

runs everything, in order, and stops at the first part that fails:
the types, the linter, the unit, DOM, built-site and repository tests
with coverage, then the browser tests. [testing.md](testing.md) says
what each part holds.

| Part alone | Command |
|---|---|
| Types | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit, DOM, built site, repository, with coverage | `npm run test:unit` |
| Only the repository's rules: links, line width, `tasks.md`, the inputs | `npx vitest run tests/repo` |
| Browsers | `npm run test:e2e` |
| Renew the screenshots, after a change that is meant to be seen | `npm run test:visual:update` |

After renewing screenshots, look at every picture that changed
before keeping it.

On GitHub, CI runs `npm test` on every push to `main` and every pull
request ([infra.md](infra.md) § CI); its result is on the commit and
under Actions. It compares screenshots with the Linux set in
`tests/e2e/__screenshots__/linux/`. To renew that set: Actions,
"Screenshots for Linux", "Run workflow"; download its artifact,
`screenshots-linux`; look at every picture; copy those to keep into
that folder and commit them.

A push to `main` that passes CI publishes the site once the owner
approves it: the deploy job waits, and the run's page under Actions
shows "Review deployments", where the owner ticks `github-pages` and
approves (since 2026-12-18, Q39). The job then puts on GitHub Pages
the `dist/` that the browser tests ran on, at
`https://visual-grammar.github.io/visual-grammar/` ([infra.md](infra.md)
§ Hosting). A pull request's run is checked and deploys nothing; what
bounds a pull request that changes the workflow itself is in
[security.md](security.md) SEC-026 and SEC-030. Nothing else
publishes the site, and nothing needs to be built or uploaded by
hand.

Still by hand, because no test judges it:

1. Open what changed in the preview and look at it: wide and narrow,
   light and dark, on a tone, each pane open, compact and hidden. The
   tests say that it works; they do not say that it looks right or
   that a drawing says what the rule says.
2. No input file changed: `npx vitest run tests/repo` holds each to
   the commit that first added it.
3. Say what was not checked.

## The session token

Agent sessions reach GitHub with a fine-grained token for this
repository only, not the owner's login ([infra.md](infra.md) § Agent
sessions and GitHub; #22). The owner makes and renews it; a session
never sees it typed into chat.

1. On github.com, the owner's Settings, Developer settings, Personal
   access tokens, Fine-grained tokens, Generate new token (or, to
   renew, the token's page and "Regenerate token", which keeps its
   settings).
2. Resource owner: `visual-grammar`. Repository access: only
   `visual-grammar/visual-grammar`. Repository permissions: Contents,
   Issues and Pull requests read and write; Metadata read, which
   GitHub adds. Nothing else, and no organisation permission. An
   expiry: the organisation allows at most 366 days.
3. In an editor, never in a session's chat, put it in
   `.claude/settings.local.json`:
   `{ "env": { "GH_TOKEN": "<the token>" } }`. Git ignores the file.
   Do it with no session open: a session that has read or written
   the file is shown its new contents.
4. In a new session, `gh auth status` names `GH_TOKEN` as the active
   login.

A change to a workflow under `.github/workflows/` is refused to the
token: the owner pushes it from their own terminal.
