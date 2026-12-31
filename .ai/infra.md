# Infrastructure

The build, hosting, the checks and CI. Owned by `devops`. Status as
of 2026-12-14: the site is built and tested on the owner's PC and
in CI. Its history is public at
https://github.com/visual-grammar/visual-grammar since 2026-12-12
(0.13): SHA-1, `main` guarded against deletion and force pushes by
a ruleset. CI runs `npm test` for every push to `main` and every
pull request (0.14, § CI), and a push to `main` that passes is
published at https://visual-grammar.github.io/visual-grammar/
(0.15, since 2026-12-13, § Hosting).

## What there is to run

The site is built ([design-decisions.md](design-decisions.md) #18):
the source is under `src/`, and `npm run build` writes what a reader
gets to `dist/`, which is never committed
([architecture.md](architecture.md) § The build).

| Needed | For |
|---|---|
| Node 24 or later | Everything: Node runs the tools, which are TypeScript, as they are |
| `npm ci --ignore-scripts`, once | The twelve tools in `package.json`, each at an exact version, with `package-lock.json` |
| `npm run build` | `src/` to `dist/` |
| `npx playwright install chromium firefox webkit`, once | The browsers of the browser tests |

The tools are dev dependencies only: typescript, esbuild, vitest,
@vitest/coverage-v8, happy-dom, fast-check, @playwright/test,
@axe-core/playwright, eslint, @eslint/js, typescript-eslint and
@types/node. None of their code reaches a reader's browser
([security.md](security.md), principle 11). On the owner's PC
(2026-12-12) npm did not run esbuild's install script, and esbuild
built the site all the same.

Python is no longer used: the preview server and the icon tool are
Node scripts under `tools/`.

The build stops at a link under `src/`, and git may track none: a
link would publish whatever it points at, on this PC or on CI's
runner (0.42). It stops too at a script that imports a file from
outside `src/`, which the bundler would write into the published
script (0.44). The preview server listens on this machine only,
serves nothing whose real path leaves `dist/`, and answers only a
request that names it (`127.0.0.1` or `localhost`, with its port),
so a web page that points its own name at this machine reads
nothing (0.42).

`.nojekyll` is kept in `src/` and copied into `dist/`. It tells
GitHub Pages not to run Jekyll on a site served from a branch; the
site is deployed by a workflow instead, which runs no Jekyll, and the
upload leaves the file out (§ Hosting).

## Hosting

**(published 2026-12-13, 0.15; decisions #14, #21)** At
`https://visual-grammar.github.io/visual-grammar/`.
The repository in a GitHub organisation of the project's own,
`visual-grammar` (0.39, created 2026-12-12), so that the site's
origin is its alone. GitHub Pages, from a GitHub Actions workflow and
not from a branch. In `ci.yml`, for a push to `main` only: the step
straight after `npm test` hands the `dist/` the browser tests ran on
(the built-site tests read the build before it, the same file for
file; one build for both is due before 3.5, SEC-031) to
`actions/upload-pages-artifact` (5.0.0, pinned by commit), with no
build between; then the job `deploy`, once `test` has passed, gives
it to `actions/deploy-pages` (5.0.1). That job alone may write to
Pages (`pages: write`, `id-token: write`); it checks nothing out and
runs no command, so no code of the repository runs beside its token.
It deploys through the `github-pages` environment, and it is never
cancelled halfway: on `main` a newer run waits. The upload leaves out
files whose names start with a dot, so `.nojekyll` is not published;
a site deployed by Actions does not need it. The repository holds the
source; `dist/` is never in it.

- The site will sit at
  `https://visual-grammar.github.io/visual-grammar/`. The shell builds
  every link from its own script's address, and every address in a
  page is relative, which a test holds. Served from a
  `/visual-grammar/` folder on this machine, every page was reached by
  its links and the worker took that folder as its scope; at the
  public address too, in Chrome, after the first deploy (2026-12-13).
- GitHub Pages on a free account is understood to serve only public
  repositories (to verify, 0.13).
- GitHub Pages is on with "GitHub Actions" as its source, and the
  `github-pages` environment takes `main` alone, administrators unable
  to bypass it: the owner's settings, read back through the API
  2026-12-13. Since 2026-12-18 (0.40, Q39) every deploy also waits
  for the owner's approval ("Required reviewers", the owner alone,
  self-review allowed), read back through the API that day; no deploy
  has waited yet, and that the session token cannot give the approval
  is to verify at the first that does (§ Agent sessions and GitHub).
- No custom domain (B.4). With one, the worker's address in every page's
  policy changes too (#24); a test ties it to the address above.

## The app

Built 2026-12-12 ([architecture.md](architecture.md) § The app).
`manifest.webmanifest` and `sw.js` sit at the root of `dist/` so that
the worker's scope is the whole site. The icons in
`src/assets/icons/` are drawn by `node tools/make-icons.ts`, which
has no dependency and is run by hand: it is a tool for whoever
changes the icon, not a step of the build.

The offline cache is named by the build: `vg-` and a hash of every
published file, given to the worker when it is built. Nobody writes
the name. A build that changes any file has a new name; the worker
of the new build keeps its own copy of the whole site at install and
drops the older `vg-` caches when it takes over. The worker asks the
network first, so a reader who is online gets a published change
with nothing else done. Pages sends `Cache-Control: max-age=600`;
since 0.51 the worker asks past that cache (below).

**The release (#25).** Built 2026-12-19: the stamp (0.49), settings'
release line (0.50), the check and the notice (0.51). The build
stamps `package.json`'s version and the commit into the shell and
into `release.json` ([architecture.md](architecture.md) § The build).
The commit comes from `GITHUB_SHA`, which GitHub Actions sets for
every step, so `ci.yml` does not change for it; both builds of a run
read the same value, and a build on the PC made with the variable
set by hand reproduces a published one. The worker asks past the
browser's cache, `reload` at install and `no-cache` for each answer,
and the shell fetches `release.json` with `no-store`, so `max-age`
no longer delays a release in the browser, except that Chromium
reuses a fresh script from its memory cache within one tab, which
Refresh covers ([architecture.md](architecture.md) § The app). The
browser tests build two releases of their own and serve them with
`max-age=600` and an `ETag`, as Pages does (`tests/e2e/releases.ts`).
Seen 2026-12-19 (0.52): the published `release.json` names the
pushed commit, all forty digits. Two minutes after a deploy, the
edge that answered served `release.json` and `assets/shell.js` new
together (`X-Cache` a hit 76 s old and a miss); whether every edge
is emptied at once is not shown. Every file carries the deploy's
`Last-Modified`, and its `ETag` is that time and the file's size in
hexadecimal, so each file's `ETag` changes with every deploy, the
file changed or not.

A browser that opened the preview keeps the worker for the preview's
address until it is removed in the browser's site settings.

## The checks

`npm test` is the one command ([testing.md](testing.md), decision
#20): the types, the linter, the unit, DOM, built-site and repository
tests with their coverage floor, then the browser tests. It replaces
the check script once planned as `tools/check.mjs` (0.11): every row
that script was to have is now a test.

| The planned check | Now |
|---|---|
| Scripts parse | The type checker and the build |
| The site map is true | Unit tests of the map's rules, against the files that exist |
| Pages load the shell | The built-site tests: each page loads the shell once |
| No other host | The built-site tests and the browser tests |
| The app | The built-site tests: the manifest, the icons, the worker's list and its cache name |
| Docs | The repository tests: links, line width, `tasks.md` |
| Inputs | Numbered, formed, indexed, and each as the commit that first added it (0.34) |

One check still needs a repository: that no input file differs from
the commit that first added it. It cannot be written before
`git init` (0.10); until then `.claude/settings.json` asks before
any edit under `.ai/inputs/`, and a reviewer looks.

A check that cannot run is reported as not run, never as passed.

## CI

Written 2026-12-13 (0.14). It passed on GitHub the same day, after
fixing what its first runs found (run 49098449454). For a pull
request it passed the same day (run 49132361990, pull request #1),
with the token read-only and nothing uploaded or deployed.
`.github/workflows/ci.yml`, on every push to `main` and every pull
request, on GitHub's Ubuntu 24.04:

1. Check out with the whole history (`fetch-depth: 0`; the inputs
   test refuses a shallow clone), without keeping the job's token in
   `.git/config` (`persist-credentials: false`; security.md SEC-006,
   SEC-016) and without submodules (SEC-017).
2. Node 26.15.0, the security release of 2026-12-09, with no cache;
   the owner's PC still runs 26.14.0 and is to follow (SEC-028).
   CI's npm is the one that comes with it, 11.21.3; the PC's is
   12.0.2.
3. `npm ci --ignore-scripts`: the tools from the lock file, none of
   their install scripts run (SEC-011). On the PC the same holds:
   esbuild builds without its script.
4. `npx --no playwright install --with-deps chromium firefox webkit`:
   the browsers, from Microsoft's servers, outside the lock file and
   checked by their size alone (T10); `--with-deps` installs what they
   need from Ubuntu's archives. `--no` keeps npx from fetching any
   package the lock file does not hold.
5. `npm test`. If it fails, the browsers' report and traces are kept
   as an artifact for seven days.

Read-only permissions, no secret, only GitHub's own actions, each
pinned by commit (checkout 7.0.1, setup-node 7.2.0, upload-artifact
7.0.2, read 2026-12-13), every `run:` one line naming no event text
([security.md](security.md), principle 5). Repository tests hold
these rules as text. Since 2026-12-13 the organisation's Actions
settings hold two of them for every run, a pull request's included:
only actions created by GitHub, each pinned to a full commit (Q33);
and the token read-only by default, unable to approve a pull
request. A pull request from a fork gets the same and
nothing more (3.5, Q26). For a push to `main`, after the tests, a
second job deploys the `dist/` they ran on (written 2026-12-13, 0.15,
§ Hosting); it alone may publish.

`.github/workflows/screenshots.yml` takes the screenshots for CI's
own system, by hand only ("Run workflow"), and gives them back as an
artifact; each is looked at before it is committed to
`tests/e2e/__screenshots__/linux/` ([testing.md](testing.md)
§ Screenshots). The first set was committed on 2026-12-13.

## Agent sessions and GitHub

Sessions push a task's branch, open its pull request and move `main`
once that pull request's CI passes, unasked (`CLAUDE.md` rule 10,
Q42, 2026-12-18); every deploy waits for the owner's approval. The
owner applies the matching `.claude/settings.json`, read first by
`security`: it no longer asks before a plain push or `gh` reading
GitHub, and still asks, in both shell tools, before a push that
deletes, mirrors or pushes every ref or tag, `git -c`, a tag, a
remote, git's settings and credentials, `gh pr merge` and every `gh`
command that writes or reaches settings, secrets, issues or releases;
it denies a force push in every form, `+ref` pushes and
`gh repo delete` (0.41, Q40, Q42). A repository test holds the list.

**The guard** (since 2026-12-18, SEC-035). Before every command of
either shell tool, Claude Code runs `tools/session-guard.ts` (a
`PreToolUse` hook in `.claude/settings.json`). It refuses a push or
a `gh` command in a session whose environment holds no fine-grained
token, such as one started in a worktree, where the token's file is
not, so that no session can fall back to the owner's own login
unasked. It always refuses the word `session-guard-probe`, which
shows that it runs: seen refused in both shell tools on 2026-12-18,
with `gh` let through in a session holding the token. A session is
asked before it edits the guard or runs a command naming it. If the
hook cannot run (node missing, hooks turned off), the command runs:
on 2026-12-18 no settings file of the owner's turned hooks off.

**The session token** (since 2026-12-18, 0.40, #22, Q38). Sessions
reach GitHub with a fine-grained token, not the owner's login:

- **What it may do.** Made by the owner with the organisation as its
  resource owner, for this repository only: Contents, Issues and Pull
  requests read and write, Metadata read, nothing else at repository
  or organisation level. It expires on 2027-12-19, and is renewed by
  the owner ([usage.md](usage.md) § The session token).
- **Where it lives.** In `.claude/settings.local.json`, as
  `env.GH_TOKEN`, pasted by the owner. Git ignores the file, and a
  repository test holds that it is ignored and not tracked, that the
  tracked `.claude/settings.json` sets no environment, and that no
  file of the repository holds a token. Claude Code gives the
  variable to every session started in this folder, in both shell
  tools. `gh` puts `GH_TOKEN` before its stored login, and git
  reaches github.com through `gh` (the owner's own git settings), so
  pushes use the token too. No git setting was changed.
- **What it is refused.** Seen 2026-12-18: GitHub answered 403 for
  the repository's secrets, webhooks and Actions settings, naming
  the permission the token lacks; it refused a push whose one change
  was a comment in `ci.yml` ("without `workflow` scope"). A change to
  a workflow is pushed by the owner from their own terminal, which
  keeps the owner's login. A `! git push` typed in a session goes
  through the token.
- **What it cannot do, to verify:** approve a waiting deploy, which
  needs the deployments permission (GitHub's documentation); tried
  at the first deploy after 0.40, before the owner approves it.
- **The rules around it** (Q40). `.claude/settings.json` also asks
  before `env` and `printenv`, any command naming `GH_TOKEN` or
  `settings.local.json`, and, in PowerShell, any naming `Env:`; and
  denies the Read tool on `.claude/settings.local.json`. A repository
  test holds them. No list is complete: a script can still read its
  own environment.
- **What is left.** The owner's own login stays stored on the PC,
  inactive in sessions, without the right to delete a repository
  (Q41, the owner's); whether it leaves the PC is decided before
  Phase 3. What a session could do with it is in
  [security.md](security.md) SEC-004.
