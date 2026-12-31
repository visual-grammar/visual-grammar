# Security

Assets, trust boundaries, threats, principles and the findings
register. Owned by `security`, which writes nothing else.

Status as of 2026-12-20: the main session wrote a first version, and
the security review of 0.12 read the shell, the service worker, the
tenses page, the build and its tools, the lock file, the hosting plan
and the agents' guard rails on 2026-12-12 and rewrote this file. What
was run and what was only read is at the end, with the re-checks of
0.42, 0.43 and 0.44. **The threat model is agreed for Phases 0 to 2**
(2026-12-12, Q24, decision #23), to be read again at 3.8. Principle 12
holds since SEC-006 was fixed and re-checked (0.42). Principle 13
holds since 0.43, re-checked the same day (SEC-002, closed): every
page carries the policy, and Chromium, Firefox and WebKit obey it,
from a server and from a folder. Since 1.19 (2026-12-31, Q59) it lets
a page start no worker but the site's own (SEC-019, closed). It does
not reach a navigation or WebRTC (SEC-021), nor a window a page opens
on a file of the site that carries no policy (SEC-040). Since 0.44,
re-checked on 2026-12-13 (SEC-016, SEC-023 and SEC-024, closed), the
build refuses every file a script would load from outside `src/` or
from `topics-research/`, and every file that names a source map, and
the bundler reads no TypeScript settings but the project's own. A
refused glob import still names, in the build's log, the files of the
folder outside that it matched (SEC-025).
On 2026-12-13 `security` read the first workflows (0.14) and the
deploy (0.15) before the owner pushed them. Both ran on GitHub the
same day: CI for pushes to `main` and for a pull request, and the
deploy once, for `88b49dc`. Read again on 2026-12-14 from the runs'
logs, GitHub's API and the public address (§ The reading of
2026-12-14 (after 0.15)): each job's token is what the file asks
for; the `github-pages` environment takes `main` alone, and no
administrator can bypass it; no secret exists; and the 16 published
files are, byte for byte, a build of that commit made on the PC.
SEC-011, SEC-015 and SEC-017 are closed. What SEC-015 left is now SEC-026's:
a fork's run approved only for a first-time contributor (D5), and
whether Pages refuses a deploy from a job that names no environment
(to verify). A pull request's copy of the workflow can still cancel
a deploy (SEC-030), and the built-site tests read the build before
the one published (SEC-031). Pages sends no `X-Content-Type-Options`,
so a file of another type still runs as a script (SEC-022), and its
`max-age=600` may let a new worker keep a file of the build before
(SEC-032, to verify). On 2026-12-18 `security` read task 0.40 before
it lands (§ The reading of 2026-12-18 (0.40)): sessions reach GitHub
with a fine-grained token for this repository alone, kept in the
ignored `.claude/settings.local.json`, and every deploy waits for the
owner's approval (D3, D8 (b)). GitHub refused the token the
repository's secrets, hooks and Actions settings, and a push that
changed a workflow. The same day the rules came to ask before a
command that names the token or its file, or prints the environment
(Q40), and the text scans stopped reading files git ignores (SEC-034,
closed). Left: the owner's own login, still stored on the PC, which a
command can reach around the token in ways no rule names (SEC-004,
narrowed, `delete_repo` to be dropped, Q41; SEC-018); and the token's
value, which reached a session's transcript and Anthropic and is to
be regenerated (SEC-033). Q42, which stops asking for pushes and
lets sessions merge on green, was read the same day before the owner
applies it; what must come first is in SEC-035. On 2026-12-19
`security` read decision #25 as the architect settled it (0.46) and
the designer drew it (0.48), before 0.49 to 0.51 build it (§ The
reading of 2026-12-19 (0.47)): a request the site makes to itself on
a timer, a fifth key, and the worker asking past the browser's
cache. The policy needs no change; three things must come with the
build (SEC-036 to SEC-038, opened), and SEC-032 closes once it is
built as designed. The same day `security` read 0.50 and 0.51 as
built, uncommitted (§ The reading of 2026-12-19 (0.50, 0.51)):
SEC-032, SEC-037 and SEC-038 are closed, the worker's scope (SEC-007)
and list (SEC-012) came with them, and SEC-036 stays in view. On
2026-12-20 `security` read 0.55's change to the worker, uncommitted on
`task-0.55-fix` (§ The reading of 2026-12-20 (0.55)): it waits four
seconds for the network to begin its answer, then answers from its
copy. No one who can delay the host gains by it. But the copy now
answers an online reader on a slow line, which widens T9's accepted
risk and SEC-007's poisoned copy, and a page that gave up first no
longer stops the request (SEC-039, Low, opened; D9 for the owner).

## What is protected

| Asset | Why it matters |
|---|---|
| The readers | A page runs script in their browser. Some of them may be children |
| The site's origin | Everything served from it can read and write what the origin stores, use the permissions a reader granted it, and speaks in the project's name. On GitHub Pages the origin is `https://<owner>.github.io`, shared by every Pages site of the account (SEC-007) |
| The repository and its history | The site is built from it; a bad commit is a bad publication |
| The build | What the tools write into `dist/` is what readers get; the tools run with the rights of whoever builds |
| The machines that build | The owner's PC and CI's runners hold credentials (git, GitHub, the package registry) and files that every tool, test and install script run there can read |
| The owner's GitHub account and tokens | They can change everything else. Two are on the PC: the owner's own login, stored for `gh` and git, which reaches every repository of the account; and, since 0.40, the session token, this repository only, which can push `main` (SEC-004, SEC-033) |
| The contributors' trust | Their work is credited and not altered silently |
| The truth of what is shown | A reference that is wrong is harm of a quieter kind; [content.md](content.md) guards it |

## Trust boundaries

1. **A contributed page is code from a stranger** that will run in
   every reader's browser on the site's origin, beside every other
   page. This is the main boundary. The shell is not a wall against
   it: they share one document (SEC-014).
2. **The site map** is data that the shell turns into the menus of
   every page.
3. **Anything from another host**: a script, font, image, style or
   request would let a third party change or watch the site.
4. **CI on a pull request** runs with whatever the workflow grants,
   on code the contributor controls, and with the workflow as the
   pull request wrote it: a `pull_request` run takes its workflow from
   the merge commit (SEC-026). What a fork's run is given is capped by
   GitHub (a read-only token, no secret), not by the file.
5. **An agent session** on the owner's PC can run commands, through
   every shell tool it has. Since 0.40 (2026-12-18) it reaches GitHub,
   by the ordinary path, with the session token, this repository only,
   which is in the environment of every command it starts; the
   owner's own login is still stored on the PC, and a command can
   reach it around the token (SEC-004, SEC-008, SEC-018). From Phase 3
   it will also read strangers' text.
6. **The service worker** sits between every page and the network for
   the whole site, and keeps copies that outlive a visit. So would any
   other worker registered on the site (SEC-009).
7. **The tools.** Twelve packages, and everything they depend on in
   turn, are installed from the npm registry to build and test the
   site (decision #18). Their code runs on the machine that builds,
   with that person's rights, and later in CI. One of them, the
   bundler, writes every script a reader runs. None of their own code
   is meant to reach a reader.
8. **Other sites on the same origin.** A project site on GitHub Pages
   lives at `https://<owner>.github.io/<repository>/`. Every Pages
   site of that account shares the origin: its storage, its offline
   caches, the permissions a reader granted; and the account's own
   site can put a worker over all of them. Their code is not this
   project's, and this project's pages can reach theirs (SEC-007).
9. **A contribution's tests, configuration and tools** run with the
   rights of whoever runs `npm test`: in CI, and on a reviewer's PC. A
   configuration file (`eslint.config.js`, `vitest.config.ts`,
   `playwright.config.ts`) is code as much as a test is (Q21).
10. **(built 2026-12-19, #25, 0.49 to 0.51) The release file.** `release.json`
    is data that every published shell fetches from the host for as
    long as it runs, old copies in installed apps included, years
    after the build that wrote them. Only the deploy writes it; what
    a shell does with it is SEC-037's.

## Principles

1. **Nothing loads from another host at run time.** No CDN, font
   service, analytics, embed or remote image. A page, script or style
   that names another host is not merged (decision #4). The tools
   that build and test the site are another matter: they come from a
   registry onto the builder's machine and never into a reader's
   browser. Principle 11 is theirs.
2. **Contributed script is read, line by line, before it is merged,
   and so are its tests and any configuration it changes.** It is
   read as source, the TypeScript under `src/`; the minified file in
   `dist/` is not what is reviewed. A page needs script only to draw
   and to switch views. Refused: script that reads or writes any
   storage (`localStorage`, `sessionStorage`, `indexedDB`, `caches`,
   cookies); registers a service worker or starts a worker; builds a
   request or loads anything by address; opens a window, navigates,
   or makes a form or a frame; asks for a permission (notifications,
   location, camera); reaches outside its own page into `#vg-shell` or
   another page's data; builds markup from anything but constants of
   its own modules; or cannot be read.
3. **Data is put on the page as text.** The shell sets the site map's
   strings with `textContent`; the only markup it builds from a
   string is its own constant icons. A value read back from storage
   is used only when it is one of the values the shell knows.
   (Built 2026-12-19, #25, 0.51: the fifth key, read back or heard in a
   `storage` event, is used only when it is 40 lowercase hex digits;
   nothing read from `release.json` is put on the page, as text or as
   markup, SEC-037.)
4. **No secret is in the repository**, and the site needs none. The
   one secret in the working folder, the session token, is in
   `.claude/settings.local.json`, which git ignores; tests hold that
   git ignores it and tracks it not, and that the tracked settings set
   no environment (0.40).
5. **CI gives a pull request nothing** (CI written 2026-12-13, 0.14,
   and the deploy, 0.15, each run on GitHub the same day; the
   settings read back through GitHub's API on 2026-12-14; forks 3.5
   planned; how each item was shown: SEC-015, closed; what is left:
   SEC-026, SEC-027, SEC-030, SEC-031):
   - triggers: a push to `main`, and `pull_request`; never
     `pull_request_target` or `workflow_run` on a contributor's code;
     a workflow by hand (`workflow_dispatch`) only for what needs no
     right (the screenshots);
   - the workflow's token reads only (`contents: read`); the deploy
     job alone has `pages: write` and `id-token: write`, runs only for
     a push to `main` and after the tests (`needs: test`), and deploys
     through the `github-pages` environment, limited to `main`;
   - only GitHub's own actions, every one pinned by its full commit,
     the commit checked against the action's tag;
   - checkout with `persist-credentials: false`, and the whole
     history (`fetch-depth: 0`), which the inputs test needs;
   - `npm ci --ignore-scripts`, on a Node version written down;
   - no cache restored, in any job, and no text of an issue or a pull
     request written into a `run:` line;
   - the deploy publishes the very `dist/` the tests ran on, not a
     build made after them (SEC-016; the built-site tests still read
     the build before it, SEC-031); the job that deploys runs none of
     the repository's code: no checkout, no `run:`, no container or
     service, only GitHub's action, on a runner of its own;
   - no run of `main` is cancelled halfway: on `main` a newer run
     waits (a pull request's own copy can name the same groups,
     SEC-030);
   - in the settings: workflows read-only by default and unable to
     approve pull requests; only actions created by GitHub, pinned by
     commit (D7); a fork's workflow runs only after approval (D5, open:
     on 2026-12-14 the setting was GitHub's default, for first-time
     contributors only);
     `main` cannot be force-pushed or deleted; Pages built by "GitHub
     Actions"; the `github-pages` environment deploys from the branch
     `main` alone, administrators cannot bypass it, every deploy waits
     for the owner's approval (D8 (b), read back 2026-12-18), and it
     holds no secret or variable; no cloud or other service trusts
     this repository's OIDC tokens.
6. **The site keeps only display choices** on a reader's device:
   the theme, the tone and the state of the two panes, and an offline
   copy of its own files. No cookie, no identifier, no form, and no
   permission asked of the reader. (Built 2026-12-19, #25, 0.51: a fifth key,
   `vg-release-closed`, the commit of a release whose notice the
   reader closed, the same for everyone who closed it; and one
   request of the site's own, for `release.json`, to itself, with no
   cookie, no referrer and nothing in its address, when a page opens,
   comes back into view, and hourly while in view, SEC-036.)
7. **Nothing outward without the owner's word**: no push, no
   publication, no change to a repository's settings. Since
   2026-12-18 GitHub holds publication too: every deploy waits for
   the owner's click (D8 (b)).
8. **Agents do not change their own guard rails.**
   `.claude/settings.json` asks before a push, a tag, a remote, a
   change to git's settings, any `gh` command, and an edit to an
   input, to `.github/` or to anything under `.claude/`, and denies a
   force push; since Q40 (2026-12-18) it also asks before a command
   that names `GH_TOKEN` or the token's file, `env`, `printenv` or
   PowerShell's `Env:`, and denies reading the token's file (SEC-018,
   SEC-033); changing it is the owner's. Q42 (decided 2026-12-18, not
   applied when read) stops asking for a push of a branch or of
   `main` and for most of `gh pr`, `gh run` and `gh api` reads; what
   must come with it is in SEC-035. Since the same day a hook,
   `tools/session-guard.ts`, refuses a push or a `gh` command in a
   session that holds no session token (SEC-035). Since 0.41 its rules name
   both shell tools (SEC-008). No rule is a wall (SEC-018): what a
   session can do outward is bounded by the credentials it can reach.
   Since 0.40 that is the session token by the ordinary path, and
   still the owner's stored login for a command that steps around the
   token (SEC-004).
9. **Nothing about the owner's own devices or network is written into
   the repository**: no host name, address, account or path outside
   it. The owner said so on 2026-12-12; one passage of the third
   input was left out for this reason (Q16).
10. **One service worker, the site's own.** `sw.js`, built from
    `src/sw.ts` and `src/sw-core.ts`, handles only the site's own
    `GET` requests, network first. It reads and writes only the cache
    of its own build, and deletes only older caches whose name starts
    with `vg-`. No page registers another worker. Since 0.51
    (2026-12-19) it answers only addresses under its own scope
    (SEC-007), keeps a copy only of the site's root and the files on
    its list, without their query (SEC-012), neither keeps nor
    answers `release.json`, and asks the network past the browser's
    cache, `reload` at install and `no-cache` for each answer, a
    request it cannot copy so going as it came (SEC-032, SEC-038).
    Since 0.55 (2026-12-20, uncommitted when read) it waits four
    seconds for the network to begin its answer; past that it answers
    from its copy, if it has one, and stops the request, and a request
    with no copy waits for the network as long as it takes (SEC-039).
    Since 1.19 (2026-12-31) every page's policy refuses any other
    worker. (Proposed: the shell removes any other worker registered
    under the site, SEC-009.)
11. **Tools are few, pinned, and kept out of the site.** Every tool
    is a dev dependency at an exact version, with a lock file; the
    package has no run-time dependency. A new tool, or a new version
    of one, is a decision for the architect and a reading for
    `security` before it is installed, as below. Install scripts stay
    off: npm 12 keeps them off on the PC, and CI installs with
    `npm ci --ignore-scripts` (0.14; in every run since 2026-12-13,
    as its logs show; SEC-011).
12. **(SEC-006, 0.42; SEC-016, 0.44) Only plain files are built and
    served, and a script is built from `src/` alone.** A link under
    `src/`, symbolic or a junction, or anything else that is not a
    plain file or folder, fails the build; git tracks no link
    anywhere in the repository; and the preview server serves nothing
    whose real path leaves its folder. Since 0.44 the bundler loads
    into a script no file whose real path leaves `src/` or passes
    through `topics-research/`, however it is imported and however
    its path is spelled; it refuses a file that names a source map,
    which it would otherwise read from anywhere; and it reads the
    project's own `tsconfig.json` and no other (SEC-016, SEC-023,
    SEC-024).
13. **(SEC-002, Q25, #24) The browser holds principle 1 too.**
    Every page carries the same content security policy as the first
    element of its `<head>`, and a built-site test holds it. Held
    since 0.43. It binds what a page loads and fetches and, since 1.19
    (2026-12-31, Q59), which worker it starts: `worker-src` names the
    site's own `sw.js` alone, at its public address and at
    `127.0.0.1` (SEC-019, closed). It does not bind a navigation or
    WebRTC (SEC-021), nor a window on a file that carries no policy
    (SEC-040). The line changes with the site's address (B.4).

## How a change to a tool is read

(proposed, 2026-12-12) For principle 11 and T10. Before a new tool or
a new version is installed:

1. The diff of `package-lock.json`: every package added, removed or
   changed, its version, that it comes from the npm registry with an
   integrity hash, and whether it has an install script.
2. For each: who published that version and when. A version less than
   seven days old waits; a taken-over release is usually found within
   days.
3. For esbuild, which writes what readers run, the package's own diff
   between the two versions (`npm diff`), read for anything that
   reaches the network, or the file system outside the build.
4. `npm audit`.
5. `dist/` built before and after: the same, or every difference
   explained.

What is found goes into the register below.

## What the tests hold

Since 2026-12-12 several principles are held by tests, run by
`npm test` ([testing.md](testing.md)). A passing run is not a review;
what each check misses was read in 0.12 and is noted here.

| Principle | Held by |
|---|---|
| 1, nothing from another host | The built-site tests: no file of `dist/` names another host. The browser tests: no page makes a request that leaves the site. The linter and a repository test: no `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` under `src/`, and no `fetch` outside the worker. All three are lists of words and of hosts written as names: an address written as numbers, or built from pieces, passes them (SEC-010). Since 1.20 (2026-12-31) the built-site tests also read the addresses a page or a style writes, in `src`, `href`, `xlink:href`, `srcset`, `imagesrcset`, `poster`, `data`, `action`, `formaction`, `ping`, `background` and `url()`: each must be a place on the page or a file by plain names, and a page's must exist; and no page or style holds `//`, a backslash, `http:`, `https:` or an entity but four. So a host written as numbers fails there, in every attribute and spelling tried (SEC-020, closed). Since 0.43 the browser itself refuses, on every page, a script, style, font, image, media, frame, object, request or form for another host, however its address is written (principle 13, the row below); what it does not reach is in SEC-021 and SEC-040. Since 0.51 (2026-12-19): `fetch` also in `src/shell/release.ts`, and in no other file of the shell or of a page, held by the lint rule and a repository test that names the three files (SEC-037, closed); a page module that imports that module reaches `fetch` without naming it (SEC-010) |
| 2, what a page's script may do | In part. The linter and a repository test refuse `eval`, `new Function`, `document.cookie`, `document.write`, `indexedDB`, storage outside the shell's store and the word `serviceWorker` outside the shell. The built-site tests refuse an inline script or handler in a page as written, not in markup a script adds later. Since 1.19 the browser refuses a page any worker but the site's own (principle 13). Not held: `caches`, windows, navigation, permissions, and any name reached by computing it (SEC-010). Reading the script stays a person's work |
| 3, data as text | DOM tests: text from the site map, and hostile strings put in its place, are never taken as markup; a stored theme or tone that is not a known one is dropped |
| 4, no secret | A repository test, by pattern: no key, token or written-out password. A pattern finds only what it knows. Since 0.40 it knows a fine-grained token (`github_pat_`), tried on samples built from pieces; the text scans read no file git ignores, `.claude/settings.local.json`, which holds the session token on the PC, among them, and every scan prints a hit as its file and first 11 characters (SEC-034, closed); other tests hold that git ignores that file and tracks it not, that the tracked `.claude/settings.json` has no `env` key, and that it holds Q40's rules, as text. Read 2026-12-18: `git check-ignore` answers for a path that does not exist, as in CI |
| 5, CI gives a pull request nothing | Since 0.14 (2026-12-13), repository tests read each workflow as text: `permissions:` then `contents: read` at the top, and no `: write`, `write-all` or `secrets.`; no `pull_request_target` or `workflow_run`; every `uses:` an `actions/` action at 40 hex digits; one `persist-credentials: false` per checkout, and no `submodules:`; every line that starts `run:` one line, without `${{`; every npm install written exactly `npm ci --ignore-scripts`; `fetch-depth: 0` and `run: npm test` in `ci.yml`. They are lists of words. Tried 2026-12-13 with their own regular expressions, copied into a scratch script: both workflows pass, and so do sixteen variants that each break a rule, among them a command on the line after `run:`, a step written `{ … }`, a quoted key or `"write"`, `actions/github-script` with event text in its `script:`, `actions/cache`, an `issue_comment` trigger, `npm cit`, `npm rebuild`, `npx` of a package and any 40 hex digits as a pin (SEC-027); `submodules: false`, which then failed though meant to pass, passes since 0.14 changed the check (`repo.test.ts:234` at `88b49dc`). Since 0.15 (written 2026-12-13): in `ci.yml` the only write rights are `pages` and `id-token`, in the deploy job's own `permissions:`, and every `: write` is a `key: write` line; the deploy job needs `test`, carries the exact `if:` for a push to `main`, names the `github-pages` environment and the group `pages` with `cancel-in-progress: false`, holds no `run:`, `checkout`, `upload` or `cache`, and uses `actions/deploy-pages` alone; the step after `run: npm test` is the one upload, of `dist/`, with the same `if:`; the workflow's `cancel-in-progress` is the expression that spares `main`, and none is `true`. A built-site test: no address in a page, a style sheet or the manifest's icons starts with `/`. Tried 2026-12-13 with their regular expressions copied into a scratch script: the file passes; another environment's name, an `if:` with `always()` and `pages: write` in the test job each fail; a deploy job given a `container:` or `services:` image or `runs-on: self-hosted`, an `id-token: "write"` in the test job, `include-hidden-files: true`, and a third job joining the group `Pages` with `cancel-in-progress: ${{ true }}` each pass (SEC-027). They hold the workflows of `main`: a pull request's run uses its own copy of the workflow and of these tests (SEC-026). No test sees GitHub's settings; `security` read them back through GitHub's API on 2026-12-14 (§ The reading of 2026-12-14 (after 0.15)). Reading every workflow stays a person's work |
| 6, only display choices | DOM and browser tests: no cookie, and nothing in `localStorage` beyond the four keys. The offline caches and permissions are not checked. Since 0.51 (2026-12-19): five keys, the fifth only ever 40 lowercase hex digits, in the store and in a `storage` event; the release request's options held by unit and DOM tests (SEC-036, SEC-037) |
| 9, nothing of the owner's devices or network | A repository test: no private address, local machine name, personal path or e-mail in any file. A built-site test: no path of the building machine in `dist/` |
| 10, one worker | Unit tests: the worker answers only this site's own `GET` requests, never serves from another site's cache, and drops only earlier `vg-` caches. Since 0.51 (2026-12-19): only under its own scope, never `release.json`, copies only of listed files, `reload` at install and `no-cache` for each answer, and a request it cannot copy sent as it came (SEC-007, SEC-012, SEC-032, SEC-038); browser tests, in Chromium and Firefox: online, the newest page and not the kept one, and a page opened after a deploy, in a tab of its own, runs the new shell. Since 0.55 (2026-12-20, read uncommitted; run alone by `security`, 28 passed): unit tests of the wait, with fake timers: the copy at 4,000 ms and not at 3,999, the request stopped and nothing of it kept, with no copy the network however late, an answer begun in time taken as before, `no-cache` and no timer left, the page's own giving up followed, and a property over delays; a browser test, in Chromium alone (`@network-off`), a request held for ever and the page opened from the copy. "Online, the newest page" now holds for a network that begins to answer within the wait. Not held: a page that gave up before the worker read its request (SEC-039 (3)); the wait in Firefox, tried by hand by `frontend`; which build the copy served is of (SEC-039 (1)). Not held either: Chromium's memory cache within one tab (T9); WebKit, where Playwright runs no worker |
| 11, the tools | A repository test: every tool at an exact version, no run-time dependency. Since 0.14 another: the packages of the lock marked with an install script are exactly esbuild and fsevents, the two read (SEC-011); it reads the lock's flag, which npm writes from each package. Since 0.44 the build itself refuses any file outside `src/` that a script would load, a package's code with it: a unit test holds it for a package in a `node_modules` beside the source folder, and the others for files of the machine. The built-site test of source maps stays behind it: every source lies under `src/`, which also fails a bundle made without the build's options. The built-site tests: size budgets, so that code arriving unasked would show |
| 12, only plain files | Unit tests: the build stops at a link to a file and at a junction to a folder; the preview server refuses both, without the target's text, and `staysInside` tells them from a plain path. A repository test: git tracks no link (mode 120000) anywhere, the check itself tried on a repository made for it (`links.test.ts`). Since 0.44, unit tests of `scriptOptions`, each in a folder of its own: a file outside it, imported as text, as JSON, as any file `with { type: "text" }`, by a relative or a full path, through a junction inside it, or as a package from a `node_modules` beside it, stops the bundle with nothing written; so does a file under `topics-research/` (SEC-024) and a file that names a source map elsewhere (SEC-023); a `tsconfig.json` in the folder whose `extends` names a file outside is not read (SEC-023); a file inside is bundled. They test the options, not `build()`, which was read to use them for the shell, the page scripts and the worker (`tools/build.ts:138-157`), and tried with an import planted in each. A text test holds that every `esbuild(` call under `tools/` spreads `common`, made by `scriptOptions(SRC)`, and that `plugins:` is written once: a list of words, which `common.plugins = []`, or `tsconfig:` set after the spread, would pass; reading the tools stays a person's work. Since 0.14 a repository test: git tracks no submodule (mode 160000) and there is no `.gitmodules` at the root, the check tried on a throwaway repository, staged and committed (SEC-017). Not held: the names a refused glob import prints (SEC-025). A hard link is a plain file to the file system, and git cannot carry one |
| 13, the policy | The built-site tests, on every page of `dist/`: the first four lines are the doctype, `<html …>`, `<head>` and the policy word for word; no other `http-equiv`; the character set within the first 1024 bytes; and the policy the one SEC-002 states. The browser tests, in Chromium, Firefox and WebKit: the shared fixture fails any test on a `securitypolicyviolation` event, so every page it opens keeps working under the policy, and `csp.spec.ts` holds that each engine refuses an inline script written in by page script, and a script, an image and a request for another host. Since 1.9 (2026-12-31) the pages the browser tests open (`PAGES`) come from the site map, whose pages a built-site test holds equal to those of `dist/`, so a new page is opened in every engine. Since 1.19 (2026-12-31) `csp.spec.ts` also holds, in each engine, that the site's worker is registered and that a page's `Worker`, its `SharedWorker` and a second service worker are refused; and a built-site test holds that `sw.js` is the only file of that name and that the public address in the policy is the one [infra.md](infra.md) states. The checks for other hosts and addresses read a page without that one policy, taken out word for word and once, so any other full address still fails. Not held: the `<html>` tag may carry any attribute (a `style` there, before the policy, was tried, and its image refused); a window on a file without the policy (SEC-040); Firefox's request for an image a page's own `srcset` names, which the built-site tests refuse since 1.20 in every spelling tried (SEC-020, closed); navigation and WebRTC (SEC-021); a file of another type run as a script, which the built-site tests refuse since 1.20 in a page's markup (SEC-022, closed) but not when a page's script makes the tag (SEC-010) |

The preview server (`tools/serve.ts`) listens on the local address
only, serves nothing outside `dist/` by its path or by its real path,
and answers only a request whose `Host` is `127.0.0.1` or `localhost`
with its own port. Unit tests hold it: the address `listenLocal`
uses, that no tool starts a server another way, every path that would
lead outside the folder, a link to a file or to a folder outside it,
and a forged `Host` (SEC-006, SEC-013, 0.42). A link that appears in
`dist/` between the check and the read can still be read; only
someone who can already write there can put one there.

## Threats

| # | Threat | Today | Answer |
|---|---|---|---|
| T1 | A contributed page carries script that steals, tracks, mines, redirects, asks for permissions in the site's name, or plants a second worker | Not possible yet: no contributors. The shell cannot defend itself against a page (SEC-014); the word-list checks can be talked round (SEC-010); a planted worker could outlive the page, and serve its pages without the policy (SEC-009); since 0.43 the browser refuses what a page loads from elsewhere, and since 1.19 (2026-12-31) any worker but the site's own (SEC-019, closed), but not a navigation (SEC-021), nor what a page does through a window on a file without the policy (SEC-040) | Principle 2, every line read; the review order in [contributing.md](contributing.md); a policy the browser enforces (principle 13); the shell's sweep of other workers (SEC-009); the tests extended to the whole contract (3.6); the review of the path (3.8) |
| T2 | A page loads a third-party resource that later changes | No page does. The built-site and browser tests hold it for hosts written as names; since 0.43 every engine refuses it on every page however the address is written (principle 13), except through a window on a file without the policy (SEC-040); Firefox still sends, without using the answer, the request for an image a page's own `srcset` names, which the built-site tests refuse since 1.20, a host written as numbers too (SEC-020, closed) | Principles 1 and 13; `worker-src` narrowed (1.19); every address a page writes checked (1.20); no window opened by a page (SEC-040) |
| T3 | A string in the site map is rendered as markup | The shell uses `textContent`; DOM tests hold it with hostile strings; the map's rules check every `href` and `repo` | Principle 3; the tests; review |
| T4 | A workflow leaks a token, runs a stranger's code with write rights, or lets a fork publish | Two workflows (0.14), run on GitHub since 2026-12-13 for pushes to `main` and for a pull request: read-only, GitHub's own actions pinned by commit (which the organisation's settings require), no token kept on disk (checkout's sign-in removed before its step ended), no event text in a command; no secret exists, in the repository, the environment or the organisation (read 2026-12-14). The deploy job (0.15) has run once, on 2026-12-13, for `88b49dc`: alone with write rights (its log: `Metadata: read`, `Pages: write`; the test job's `Contents: read`, `Metadata: read`), after the tests, running GitHub's action alone on a runner of its own, through the `github-pages` environment, which takes the branch `main` alone and no administrator can bypass (read 2026-12-14). A pull request's run skipped the upload and the deploy (run 49132361990). A fork's run cannot publish whatever its copy says: GitHub turns its writes to reads and gives it no OIDC token. A pull request runs its own copy of the workflows (SEC-026): from a branch of this repository that copy is not capped, and whether Pages refuses its deploy if it names no environment is to verify (SEC-026); it can name `main`'s concurrency groups (SEC-030); the tests that hold them can be talked round (SEC-027); what is uploaded is what the test job's code left (SEC-031) | Principle 5, as listed; every workflow read by `security`; the organisation's Actions settings (D7); the `github-pages` environment limited to `main`, and every deploy approved by the owner (D8) |
| T5 | The owner's account or a token is taken, or used beyond what was meant | Outside the repository. Since 0.40 (2026-12-18) sessions reach GitHub with a fine-grained token for this repository only (Contents, Issues and Pull requests; GitHub refused it the secrets, the hooks, the Actions settings and a workflow change), and no deploy goes out without the owner's click (D8 (b)). The owner's own login, a classic token that reaches every repository of the account, with `delete_repo` and `workflow`, is still stored on the PC: inactive in sessions, but within reach of a command that steps around the token in a way no rule names (SEC-004, SEC-018); `delete_repo` is to be dropped (Q41). The session token's value reached a session's transcript and Anthropic (SEC-033). Since 0.41 the guard rails name both shell tools (SEC-008) | The owner's: two-factor sign-in; the session token (D3, built); every deploy approved by the owner (D8); the token regenerated (SEC-033); the stored login off the PC, or narrowed, before Phase 3 (SEC-004); the rules of SEC-018 |
| T6 | A look-alike of the site is published elsewhere | The site is public since 2026-12-13 (0.15). Anyone can copy it, and any site may read its files (`Access-Control-Allow-Origin: *`, seen 2026-12-14) | Out of reach; the licence and the name are the only handles |
| T7 | A contribution copies protected material | The research images are other people's work. Since 0.44 the build also stops at a script that would load one into itself (SEC-024, closed) | They stay out of git (#16) and out of `dist/` (the build skips them, and refuses them to a script; tests hold both); originality is a review step |
| T8 | A wrong rule is shown as fact | Both topic pages, tenses and prepositions, are reviewed since 2026-12-27, and those versions published the same day | Decision #10; [content.md](content.md) |
| T9 | A bad file, once cached, keeps being served | Network first. This site sends `Cache-Control: max-age=600` on every file (seen 2026-12-14). Since 0.51 (2026-12-19) the worker asks past the browser's cache, `reload` at install and `no-cache` for each answer, so a reader online waits on no `max-age` (SEC-032, closed), and a copy it cannot make goes as the request came, never to the kept copy because of that (SEC-038, closed). Since 0.55 (2026-12-20, read uncommitted) the worker waits four seconds for the network to begin its answer, then answers from its copy, when it has one, and stops the request: so a reader online is served from the network when the host begins to answer within four seconds, and otherwise from the worker's copy, which is the file of the worker's own build, of a later build read since a deploy, or whatever a script of the origin wrote there. Someone who can delay the host's answers gains nothing that cutting them did not already give: the same copy, sooner (SEC-039). Except: within one tab Chromium reuses a script still fresh in its memory cache without asking the worker, so a page opened there within the ten minutes can run the shell of the build before, whose own check then offers Refresh, which mends it (seen by `frontend` 2026-12-19, not tried by `security`); and where no worker runs (Playwright's WebKit; Safari to verify, 0.52) the browser's cache may answer for ten minutes, which Refresh's own fetch past it covers. An open page learns of a newer build from `release.json` and floats Refresh. Offline, the copy of a page fixed since still runs, with the origin's rights, until the reader is online; since 0.55 also online, on a network slower than the wait, until it answers in time or the reader's worker is replaced (the next page opened starts that check, by the specification; not tried). The release check floats Refresh when the stale file is the shell, and not when a page or its script of the build before runs beside the new shell (SEC-039 (1), D9). Any script of the origin, other Pages sites included, can write into the copy (SEC-007), which since 0.55 is served online too, after the wait, whatever its address (SEC-039 (2)); copies are kept only of listed files, without their query (SEC-012). Whether GitHub's own cache serves a deploy's files new at once: to verify, 0.52; if not, the notice shows again after Refresh | Principle 10; a new cache name every build, the older ones dropped when the new worker takes over; the worker's scope and list (SEC-007, SEC-012); its requests past the browser's cache (SEC-032); the release check and Refresh (#25, built 0.51); the wait's wider reach accepted by name, or not (D9, SEC-039) |
| T10 | A tool package, or one it depends on, is taken over or replaced: it changes the built site, or runs code on the builder's machine or in CI | Limited by: exact versions and a lock file of 208 packages, all from the npm registry with an integrity hash; no dependency shipped to readers; the built site tested for other hosts, its sources and its size. Two packages have install scripts, kept off on the PC by npm 12 and, in CI, by `npm ci --ignore-scripts` (in every run since 2026-12-13) on the npm 11 that comes with Node 26.15.0, which would run them (SEC-011). The test browsers are downloaded outside the lock file, and checked by nothing but TLS and their size (SEC-011, SEC-028). Not limited: a tool still runs with the builder's rights whenever it is used, and nobody here has read the tools' code. Known faults in three of the packages, none of which reaches a reader: SEC-041 | Principle 11; the reading above; `npm ci --ignore-scripts` in CI (0.14, run) and in the set-up for a person (SEC-011, closed) |
| T11 | Another site on the same origin reads or changes what this site keeps, or this site's pages harm it | D2 chose an organisation of the project's own (#21): the origin is `https://visual-grammar.github.io`. On 2026-12-14 this site was its only Pages site, with nothing at the root, but any member can make another (SEC-007). (Since 0.51, 2026-12-19: a fifth key, which such a site could read, and write to hide the floating notice for one release; settings still offers Refresh. The release request sends no cookie such a site might set. The worker answers only under its own scope) | D2; the worker's scope (0.51); values from storage checked before use |
| T12 | A file of the building machine or of CI's runner is published, printed in a public log, or served by the preview | Since 0.42 a link under `src/` stops the build, git may track none, and the preview serves nothing whose real path leaves `dist/` (SEC-006, closed). Since 0.44 the build also stops at any file outside `src/` that a script would load, however it is imported (SEC-016, closed), and at a file that names a source map; and the bundler reads the project's own `tsconfig.json` alone, so neither can have it read a file elsewhere and print a line of it in its log (SEC-023, closed). A refused glob import still names, in the log, the files of the folder outside it matched; CI's log of a public repository is public (SEC-025). CI's checkout keeps no token on disk (0.14; its logs since 2026-12-13 show the sign-in removed before the step ended); code in the job can still read the job's token from the runner's memory, which is why that token only reads (SEC-015, closed). The site published on 2026-12-13 is, file for file, a build of its commit made on the PC (2026-12-14), and holds no `://` at all | Principle 12; the build's check, and behind it the source-map test (SEC-016, SEC-023); a refusal that names no file outside (SEC-025); checkout without kept credentials, and the deploy of the tested build (principle 5, SEC-015) |
| T13 | A contribution's tests, configuration or tools run on a reviewer's PC, or in CI, before anyone has read them | No contributors yet. But the repository is public, and since 2026-12-13 CI runs on every pull request: a fork's pull request runs its own copy of the workflow and its own tests on GitHub's runners, with their network: after approval for a first-time contributor (the repository's setting, read 2026-12-14: `first_time_contributors`, GitHub's default), at once for one who has had a change merged before (D5 open). Its green is its own claim (SEC-026); a failed run's artifact is its own output, which opened on the PC would run there (SEC-029). Run on the PC from a session, a contribution's code would also find the session token in its environment (0.40), beside the owner's stored login, which any program of the owner's can read (SEC-004) | Q21: read before run, and CI only; approval before a fork's workflow runs, given after the reading (D5, SEC-026); no secret in CI; a pull request's artifact not opened before review (SEC-029) |
| T14 | Text in a contribution (a pull request, an issue, a comment in code) gives instructions to the agent session that reads it, which then acts with the owner's credentials | Not possible yet; the `contributions` agent will read strangers' text. Since 0.40 a session's credential is the session token: with it such a session could push `main` and branches and write issues and pull requests in the owner's name, through `curl` or `node` and the variable as well as `git` and `gh` (SEC-018); it could not publish (D8 (b)), change a workflow or a setting. Around the token the owner's stored login reaches everything (SEC-004). Under Q42 it would push and merge with no ask at all (SEC-035) | Ask rules for git's and gh's outward commands in both shell tools (SEC-008, closed), and for the ways out they still miss: writes into `.git/`, the stored credential, fetches and connectors (SEC-018); the session token (D3, built 0.40); every deploy approved by the owner (D8); the owner's stored login off the PC, or narrowed, before then (SEC-004); before Phase 3, a session that reads strangers' text under the asks of before Q42, or without a shell (SEC-035); the owner merges a stranger's pull request |
| T15 | The site's own requests tell the host more than which pages were read: when a reader's tab is open and in view, and every page view | (built 2026-12-19, #25, 0.51) The host is GitHub, which already sees each reader's address, browser and every page fetched. The release check adds a request with no act of the reader's: after a page loads, on each return to view (at most once a minute), and hourly while in view, in installed apps too; the worker's `no-cache` makes every page view a request, where today the browser's cache answers some silently for ten minutes. Nothing goes to another host; no cookie, referrer, identifier or page address is sent with the check (SEC-036) | Principles 1 and 6; the request's options, held by a unit test; a longer floor between checks on return to view (SEC-036, later) |

## Accepted risks

The owner accepts a risk by name; it is then listed here with the
date. Each is read again at 3.8.

- 2026-12-12 (Q24): the shell cannot protect itself from a page it
  runs beside (SEC-014).
- 2026-12-12 (Q24): other sites may show the site's pages in a frame.
- 2026-12-12 (Q24): the offline copy of a page fixed since keeps
  running until the reader is online (T9).
- 2026-12-20 (D9 (a), Q52): on a network that has not begun to
  answer within four seconds, an online reader may get a file of the
  build before, or a page of one build beside the shell of the
  other, until the network answers in time or their worker is
  replaced; the release check offers Refresh only when the stale
  file is the shell (T9, SEC-039).

## Findings

Severity: **Critical**, harm to readers or to the account is possible
now, and the owner is told at once; **High**, to fix before anything
more is published; **Medium**, to fix before the step named; **Low**,
a defence in depth; **Info**, a fact to keep in view. A finding is
never deleted; it is closed with the date and how.

| # | Date | Severity | Finding | State |
|---|---|---|---|---|
| SEC-001 | 2026-12-12 | Info | The tenses page builds its markup with `innerHTML` from data constants of its own. Safe while the data is the page's; it becomes a way in if that data ever comes from outside. Since the move to TypeScript the same day the data is `src/english/tenses/data.ts`, the strings are built in `markup.ts` and set in `page.ts`, and a unit test holds the markup inside the data to a small closed set. Re-checked 2026-12-12 (0.12): every value written into markup by `markup.ts` and `draw.ts` is a constant of `data.ts`, a number or a literal; `page.ts` sets `innerHTML` only from them (`page.ts:39-43, 56, 89, 118`) and looks up ids read from the page only through `tenseById`. `draw.ts:144` writes an inline `style` attribute, which a policy must allow (SEC-002). The prepositions page does the same since 2026-12-27 (1.7): one `innerHTML` in its `page.ts`, set only from constants of its `data.ts` and `scenes.ts`, the markup in its data held by a unit test; read by `reviewer` | Open; a rule for topic pages is due with the template (1.9) |
| SEC-002 | 2026-12-12 | Medium | No content security policy. GitHub Pages sets no headers; a `<meta>` policy could still forbid every other host. When found, pages used inline script and style; since the same day no page carries an inline script or handler (a built-site test holds it). Weighed in 0.12, and raised from Low: the word-list checks can be talked round (SEC-010), and a policy is the one check every reader's browser makes, whatever a page's script looks like. Proposed, first in every `<head>`, and as it stands since 1.19 (2026-12-31; until then `worker-src 'self'`): `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'; worker-src https://visual-grammar.github.io/visual-grammar/sw.js http://127.0.0.1:*/sw.js; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'`. Inline style stays allowed: the pages, the shell's shadow root and `draw.ts` use it. A `<meta>` policy cannot forbid framing or navigation. Whether a page opened from a folder still loads its scripts under `'self'`: to verify, by the folder test | Closed 2026-12-12 (0.43), re-checked by `security` the same day. Every page under `src/` opens its `<head>` with the policy above, before `<meta charset>`, and a built-site test holds it word for word on every page of `dist/`; every browser test fails on anything it refuses, and `csp.spec.ts` holds that each engine enforces it. Tried in a scratch copy outside the repository, in Playwright's Chromium 160, Firefox 162 and WebKit 27.2: the four pages drew with no violation from a local server and from a folder, where the policy is enforced too; every kind of element tried in a page's markup (style sheet, script, preloads, prefetch, preconnect, icon, manifest, image, `<picture>`, image input, video, audio, object, embed, frame, SVG image, ping, form) and every way tried in CSS, `'unsafe-inline'` notwithstanding (`@import`, `@font-face`, backgrounds, cursors, list and border images, masks, filters, `clip-path`, `content`, `image-set()`, SVG paint, `<image>`, `<feImage>` and `<use>`, a `style` attribute), was refused before any request left, but for Firefox's `srcset` (SEC-020); a `style` with an image on `<html>`, before the policy, was refused; script that removed the policy, changed it, put a looser one before it, or rewrote the document with `document.open` loosened nothing; an empty or `srcdoc` frame, and an `about:blank` or `blob:` window, took the policy with them; a page served offline by the site's worker kept it. The policy before `<meta charset>` costs nothing: it is plain ASCII with no `charset=` in it, and the declaration stays within the first 1024 bytes. Left: framing (accepted, Q24), navigation and WebRTC, which a `<meta>` policy does not reach, and no report of a violation ever reaches the owner (SEC-021); workers (SEC-019); a planted worker, which serves pages without the policy (SEC-009); Firefox's `srcset` (SEC-020); a file of another type run as a script (SEC-022); inline style (SEC-001). Since 1.19 (2026-12-31) `worker-src` names the site's own `sw.js` alone (SEC-019, closed) |
| SEC-003 | 2026-12-12 | Low | `src/english/topics-research/` (first `english/topics-research/`) holds other people's images inside the folder that will become the repository | Closed 2026-12-12 (0.12): the first commit tracks no file under it (`git ls-files`), `git check-ignore` names the `.gitignore` rule that keeps it out, and the build skips it (a built-site test holds it) |
| SEC-004 | 2026-12-12 | Medium | Agent sessions on this PC would reach GitHub with the owner's own credentials. Raised from Info in 0.12: rules are not a wall (SEC-008), and from Phase 3 a session reads strangers' text that may carry instructions (T14); what such a session can do is whatever those credentials allow, across every repository of the account | Open, narrowed 2026-12-18 (0.40), read by `security` that day on `task-0.40`, uncommitted. Before: D3 (#22), task 0.40, before any session pushes: the owner makes the first push (0.13) from their own login (Q30). It is also the bound on what the rules miss (SEC-008, SEC-018). Done in 0.40: sessions reach GitHub with a fine-grained token whose resource owner is the organisation, for this repository alone (Contents, Issues and Pull requests read and write, Metadata read, nothing else; expires 2027-12-19), set as `GH_TOKEN` in the ignored `.claude/settings.local.json` (Q38); `gh` puts it before its stored login, and git, whose helper for github.com is `gh`, pushes with it. Seen by the main session that day, not by `security`: `gh auth status` names `GH_TOKEN`; GitHub answered 403 for the secrets, the hooks and the Actions permissions, naming the permission each lacked; it refused a push whose one change was a line of `ci.yml`, which the stored classic token, with `workflow`, would have made, so git did use the session token. Left: (1) the owner's classic login (`repo`, `workflow`, `delete_repo`, `gist`, `read:org`) is still stored for `gh` on the PC, and the owner is an administrator and the deploy's one reviewer. A command that drops the variable reaches it. As first read, no rule asked for `env -u GH_TOKEN gh …` or `env -u GH_TOKEN git push` (`env` is not among the wrappers Claude Code strips, so in auto mode the classifier judged them, and `gh repo delete` escaped its deny this way), the same inside `sh -c`, `cmd /c` or `node -e`, or PowerShell reading the Windows credential store, as any program of the owner's can. Asked then: `gh auth switch` and `gh auth token` (`gh *`), `GH_TOKEN= gh …` (an ask rule matches past a leading assignment), `git credential …` and `git -c … push`. Since Q40 (2026-12-18) every form that names `env`, `printenv`, `GH_TOKEN` or PowerShell's `Env:` is asked too; what is still not asked is in SEC-018 (8). With that login a session could push a workflow, approve its own deploy, remove the reviewer or the ruleset, and delete any repository of the account. So the token bounds what a session does by mistake, not what one does when it steps around the rules (SEC-018). Before any session reads strangers' text (Phase 3, T14), the owner's choice: (a) recommended, the stored login off the PC, signed in only when the owner needs it, or kept in another Windows account than the sessions' (Q38's other options); (b) narrowed: at least `delete_repo` dropped, which leaves the rest; (c) accepted by name. Answered 2026-12-18 (Q41): (b) now, the owner dropping `delete_repo` from their own terminal (`gh auth refresh … --remove-scopes delete_repo`), not yet seen done; (a) decided before Phase 3. Without `delete_repo` the login still pushes workflows, approves deploys, and changes the environment and the ruleset. To verify once done: the stored login's scopes, read by the owner in their own terminal, without `delete_repo`; and whether the token it replaces stays good at GitHub, which matters less once it is off the PC. Under Q42 (2026-12-18), a session whose shared rules load without the token would push and merge with this login unasked (SEC-035 (4)), which makes (a), or a hook that refuses a push without the token, due before Q42 applies. The hook was built the same day, `tools/session-guard.ts`; what it leaves is in SEC-035. (2) The token's value reached a transcript (SEC-033) |
| SEC-005 | 2026-12-12 | Low | The service worker and the offline copy were added without a security review. To check: what a cached copy of a since-fixed page can still do offline. Changed the same day, with the build: the shell no longer writes to the cache; the worker keeps the build's own list of files at install, reads only its own cache, deletes only older `vg-` caches, and answers a page it never kept, asked for offline, with a redirect to the home page. Still to check: that redirect, and the list the build gives the worker | Closed 2026-12-12 (0.12): the redirect goes only to the home page of the worker's own scope, a constant no request can steer (`sw-core.ts:52`); the list is every file of `dist/` but source maps, the worker and names starting with a dot, and a built-site test holds it equal to the files (`build.ts:57-59`); the built `sw.js` matches its source. A cached page fixed since keeps running offline, with the origin's rights, until the reader is online (T9, proposed for acceptance in D6). What remains is SEC-007, SEC-009 and SEC-012 |
| SEC-006 | 2026-12-12 | Medium | `tools/build.ts:29-34, 71-74`; `tools/serve.ts:44-47`. The build copies a symbolic link under `src/` into `dist/` as a link to its absolute target (`readdir` does not count it as a folder, and `cp` keeps links), and the preview server follows it. Tried in 0.12 in a scratch folder outside the repository, with Node 26: the copy was a link, and `createStaticServer` answered 200 with the contents of a file outside its folder. GitHub's `upload-pages-artifact` archives with `tar --dereference`, so in CI the target itself would be published. An attacker (1) adds, in a pull request, `src/english/notes.png` as a link to `../../.git/config`, where `actions/checkout` keeps the job's token unless told not to, or to any other file of the runner; (2) the link shows in review as a one-line file and is missed; (3) on merge the deploy job publishes the target at a public address. On the PC, a link makes `npm run preview` serve any file the owner can read | Closed 2026-12-12 (0.42), re-checked by `security` the same day. The build stops at any entry that is neither a plain file nor a folder (`build.ts:36-37`); the server compares real paths before it reads (`serve.ts:42-45, 63`); a repository test holds that git tracks no link (`trackedLinks`, `tests/helpers/repo.ts`), tried on a throwaway repository. Tried again in a scratch folder outside the repository, on Windows with Node 26: the build stopped at a file link, a folder link and a junction, at the end of a path or in a parent folder; the server answered 404, without the target's text, for each, also by 8.3 short name, with the path in other letter case, and with its root spelled in capitals, as `\\?\` or through a junction. A link committed in a throwaway repository is checked out, with links off, as a plain file holding the path it points at, which the build copies as text and which harms no one; with links on it is a link and the build stops; `trackedLinks` names it both ways. Left: CI's checkout without kept credentials, with principle 5 and SEC-015 (0.14); a race, in which a file swapped for a link between the check and the read was served once in 740 requests, and which needs someone who can already write `dist/`; a hard link, built as the file it is, which git cannot carry; the bundler (SEC-016); submodules (SEC-017) |
| SEC-007 | 2026-12-12 | Medium | [infra.md](infra.md) § Hosting; `src/sw-core.ts:33-36`. On GitHub Pages the site's origin is `https://<owner>.github.io`, shared by every Pages site of the account. Any of them can read and write the four `vg-` keys, write into the `vg-` cache the worker serves offline (a browser test does exactly that from page script, `tests/e2e/offline.spec.ts:58-61`), and use permissions a reader granted to the origin; the account's own site can register a worker over the whole origin. It works both ways: a hostile page here reaches those sites. The worker answers any address of the origin, not only its own scope, so it would keep copies of other sites' files a page asked for. Limited today: the shell uses a stored value only when it is a known one (DOM tests hold it), and a poisoned copy is served only offline | Open. D2, before 0.13, since the repository's home is the address; then the worker answers only addresses under `registration.scope`, with a unit test (0.15). D2 chose an organisation of the project's own (#21). 0.15, read 2026-12-13, does not bring the worker's scope; GitHub's API showed that day one repository in the organisation, with Pages off, and nothing at `https://visual-grammar.github.io/`, so no other site shares the origin yet. Due now before any other Pages site in the organisation, its own `visual-grammar.github.io` above all, or with SEC-012's change to the worker, whichever comes first; until then the organisation creates no other Pages site. Read 2026-12-14 through GitHub's API: one member, one repository, this one, now with Pages on; no repository `visual-grammar.github.io`, and its address answers 404. The organisation lets members create Pages sites, so what holds this is the rule above, not a setting. Read 2026-12-19 with #25 (§ The reading of 2026-12-19 (0.47)): 0.51 changes the worker, and its `handles` must learn the scope anyway to leave `release.json` alone, so the scope check is due with 0.51, in the same line, with its unit test. The fifth key, `vg-release-closed`, is the origin's too: another Pages site could read it, which tells that this reader closed the notice of a given release (the cache names already tell that the reader came, and with which build), and write it, which hides the floating notice for one release, settings still offering Refresh; the shell uses it only as 40 lowercase hex digits. The release request omits credentials, so no cookie another site sets on the origin goes with it. Built 2026-12-19 (0.51), read by `security` that day, uncommitted: `handles` answers a `GET` only under `registration.scope` and never `release.json` (`src/sw-core.ts:47-56`, `src/sw.ts:13, 26`); unit tests "answers nothing outside its own scope, where another site of the origin lives (SEC-007)" and "never answers release.json, with or without a query" (`tests/unit/sw-core.test.ts:81, 90`). Tried on the source in a scratch script: a sibling path (`/visual-grammarx/`), `%2e%2e/` and `a/../release.json` are refused. The fifth key reads and `storage` events are held to the pattern (SEC-037). What stands: the origin is shared, so no other Pages site is made in the organisation. Read 2026-12-20 (0.55): "a poisoned copy is served only offline" no longer holds. The worker answers from its copy also when the network has not begun to answer in four seconds, whatever was written there under any address of its scope, on its list or not (tried on `respond()` under Node: an entry not on the list, answered online after 4,009 ms), so such a site's writes reach online readers on a slow line (SEC-039 (2)) |
| SEC-008 | 2026-12-12 | Medium | `.claude/settings.json`. Every ask and deny rule names the Bash tool. Claude Code writes rules for its PowerShell tool as `PowerShell(...)`; sessions on this PC run where PowerShell is the main shell (whether they have that tool: to verify). In auto mode, a `git push`, `gh repo create` or `gh api` run through PowerShell would be judged by the classifier instead of asked of the owner. Also: `.claude/agents/` and `.claude/skills/` have no ask rule (in auto mode a write there goes to the classifier); `gh gist create`, `gh pr edit`, `gh repo fork` and `gh ruleset` are not named; `Edit(.ai/inputs/**)` is read from the session's current folder, unlike the rules anchored with `/`. Claude Code's documentation says these rules are not a security boundary: `node -e` can run `git push` | Closed 2026-12-12 (0.41), re-checked by `security` the same day by reading the new file against the committed one, with Claude Code's documentation of that day; no rule was tried, since each would ask the owner. Each `Bash(...)` rule, in ask and in deny, has its `PowerShell(...)` twin; `Edit(/.claude/**)`, anchored at the project, covers the agents, the skills and `settings.local.json`; the inputs rule is anchored; `gh` asks as a whole; `git * push*` covers `git -C . push` and `git -c ... push`. By the documentation, ask rules still prompt in auto mode, Edit rules cover Write, a leading variable or a wrapper such as `timeout` does not dodge an ask rule, and no allow rule elsewhere beats one. A `gh --version` run after the change waited about 13 minutes, as a prompt would (whether the owner saw one: to verify). D3, the token, stays with SEC-004 (0.40). What the file still leaves is SEC-018 |
| SEC-009 | 2026-12-12 | Medium | `src/shell/shell.ts:112-114`; `tests/repo/repo.test.ts:153`. Any script of the site can register any other `.js` file of the site as a second service worker. A page's own `english/<topic>.js`, written to act as a worker when it has no document, can be registered with the scope `english/`: for every English page it is chosen over the site's worker (the longer scope wins), sees every request, and can serve a changed shell. It stays after the page is removed, since a failed update does not drop a worker in at least some browsers (to verify, 3.8). The repository test refuses the word `serviceWorker` outside the shell; `navigator['service' + 'Worker']` passes it. Shown 2026-12-12 (0.43), in a scratch copy, that it also undoes principle 13: in Chromium, Firefox and WebKit a worker registered from page script, under the page's policy, fetched another host at install, then answered a page of its scope with the policy taken out and a script from another host put in, which ran. A worker takes no policy from a page's `<meta>` (SEC-019) | Open, narrowed 2026-12-31 (1.19), read by `security` that day: under every page's policy the browser refuses to register any worker but the site's `sw.js`, held by a browser test in the three engines (SEC-019, closed). A page that registers `sw.js` itself under a narrower scope gets a worker whose list names files that are not there, so its install fails (read, not tried). The policy acts when a worker is registered and removes none that is there. None should be: every page published so far is the project's own and registers `sw.js` alone. Left, two ways round, by a document of the site without the policy: a window on another file (SEC-040), and a page's copy rewritten in the cache, which the worker serves offline or on a slow line (SEC-007, SEC-039). Due before 3.9, with 3.6: the shell's sweep below, since a worker once planted outlives the page. As first asked: on every page the shell unregisters any registration under the site's root whose script is not the site's `sw.js`, with a DOM test (3.6); review. Or, in the browser: SEC-019's `worker-src` naming the site's own `sw.js` alone, under which the same registration was refused in all three engines |
| SEC-010 | 2026-12-12 | Low | `eslint.config.js:22-35`; `tests/repo/repo.test.ts:148-154`; `tests/site/dist.test.ts:104`; `tests/e2e/fixtures.ts:22`. The checks that hold principles 1 and 2 are word lists. They do not name `caches`, `navigator.storage`, `window.open`, an assignment to `location`, `new Image`, `import()`, `Worker`, `SharedWorker`, `BroadcastChannel`, `postMessage`, `RTCPeerConnection`, `WebTransport`, `Notification` or the other permission prompts, nor any name reached by computing it. The host check misses an address written as an IP number, or built from pieces at run time. The browser tests compare a request's address with the site's by its first characters, so an address with a user part before another host, or the same host on a longer port, passes. None of these is used under `src/` today (searched 2026-12-12) | Open; 3.6: for page modules an allow-list, not a deny-list (`no-restricted-globals`, `no-restricted-properties`, and `no-restricted-syntax` for computed members of `window`, `self`, `globalThis`, `navigator`, `document`, and for `import()`); IP numbers in the host check; `new URL(u).origin === origin` in the fixture; and SEC-002, closed 2026-12-12 (0.43): the browser now refuses what a page loads from another host however its address is written, and a browser test fails on what it refuses; what the policy does not reach (SEC-019, SEC-021) leaves `Worker`, `SharedWorker`, `location`, `open`, `RTCPeerConnection` and a `meta` made by script to this list. Read 2026-12-19 (0.51): a page module may import any module of `src/shell/`, which no rule refuses, and `src/shell/release.ts` exports `askRelease` and `refetch`, which make requests; `/\bfetch\b/` and the lint rule do not see `refetch` or an import of it (tried on the regular expression). The policy still bounds them to the site's own host, as it does `new Image`. Add to 3.6's list: a page module imports nothing from `src/shell/`. Added 2026-12-31, from SEC-022 at its closing: a `<script>` that a page's script makes, which the policy lets run any file of the site, a `.css` too. Since 1.19 (2026-12-31) the browser refuses `Worker` and `SharedWorker` in a page; `open`, and a link or form with a `target`, matter more, since they lead to a document without the policy (SEC-040) |
| SEC-011 | 2026-12-12 | Low | `package-lock.json`; [infra.md](infra.md) § CI. Two packages in the lock have install scripts: esbuild 0.28.2 (`postinstall`: `node install.js`) and fsevents 2.3.3 (macOS only, optional). npm 12, used here, keeps install scripts off unless allowed, which is why they did not run; npm 11, which Node 24 (the lowest version `engines` allows) ships with, runs them by default (to verify, 0.14). CI on Node 24 would run esbuild's script with the job's rights. The test browsers are downloaded by `npx playwright install` from Microsoft's servers, outside the lock file. `npm audit` knew no vulnerability on 2026-12-12 | Closed 2026-12-14, re-checked by `security` (at the end): CI installs with the flag, and has since 2026-12-13; every set-up document, and the brief of the agent that is to write `CONTRIBUTING.md`, say `npm ci --ignore-scripts`; CI's Node is written down; a repository test holds the two packages with install scripts. The PC's Node is SEC-028's; the browsers' download, checked by its size alone, stays in T10. Asked for: `npm ci --ignore-scripts` in CI and in the contributor's set-up; CI's Node version written down; a repository test that the packages with install scripts are the two read here. Done in 0.14, written 2026-12-13 and read by `security` the same day: both workflows install with `npm ci --ignore-scripts`, on Node 26.14.0, written down; a repository test holds that the lock's packages marked with an install script are exactly esbuild and fsevents. The flag carries the weight in CI: the npm that Node 26.14.0 bundles is 11.21.3 (Node's index of releases, read 2026-12-13), which runs install scripts by default; the PC's is 12.0.2. Read in the installed packages: esbuild's run-time code downloads nothing (only `install.js`, which stays off, can), and `@esbuild/linux-x64` 0.28.2 is in the lock with its integrity hash; `npm test` starts no install script; `npx playwright` is the bin of the locked `@playwright/test` 1.66.0, though in CI npx would fetch a missing package from the registry without asking. Playwright downloads the browsers from `cdn.playwright.dev`, then `playwright.download.prss.microsoft.com`, over HTTPS, following redirects, and checks only their size against `Content-Length`: no hash (`playwright-core/lib/coreBundle.js`). `--with-deps` runs `apt-get update` and `apt-get install -y --no-install-recommends` of Playwright's list as root, from the runner's sources, each signed by its archive and none pinned, so the packages' own scripts run as root on a runner thrown away after the job; the job's code has sudo there anyway, so this widens trust (Ubuntu's archives) and not reach. Unpinned fonts can also change the Linux screenshots between runs. Left: the set-up for a person still says `npm install` ([usage.md](usage.md) § Set up, `README.md`, `CLAUDE.md`, [contributing.md](contributing.md)), which with Node 24's npm 11 runs esbuild's script: `npm ci --ignore-scripts` there too (`devops`, before 3.2); `npx --no playwright install …` in both workflows, so that npx fetches nothing; Node 26.15.0 (SEC-028); and CI's first run, read for the flag holding. Read again 2026-12-14: CI has run with the flag since 2026-12-13 (run 49133594012: `npm ci --ignore-scripts`, 156 packages, no advisory, then `npx --no playwright install`, on Node 26.15.0); `README.md`, `CLAUDE.md`, [usage.md](usage.md) and [contributing.md](contributing.md) say `npm ci --ignore-scripts`, and both workflows `npx --no`. Left then: [infra.md](infra.md) § What there is to run, "`npm install`, once" (`devops`). Mended the same day, uncommitted, and read: it says "`npm ci --ignore-scripts`, once", and `git grep` finds `npm install` in no set-up document. Left then: `.claude/agents/contributions.md:25`, the brief of the agent that is to write `CONTRIBUTING.md` (3.2), gave the set-up as "Node, `npm install`, the test browsers"; a guide written from it would have a contributor on Node 24's npm 11 run esbuild's script. Mended the same day at the owner's word, uncommitted, and read: it says "Node, `npm ci --ignore-scripts`, the test browsers". The PC's Node is SEC-028's. Decision #18's cost and line 43 of the same brief name `npm install` too, as what a contributor needs or what runs a contribution's code; both are true and tell no one to use it |
| SEC-012 | 2026-12-12 | Low | `src/sw-core.ts:40-44`; `tools/build.ts:57-59`. The worker keeps a copy of every same-origin `GET` it answers, under its full address with the query string, though it looks copies up without it. Each new query string is a new copy: links that carry tracking parameters, or a page's script asking for `?1`, `?2` and on, grow a reader's offline copy without limit until the next build. And every file under `src/` is kept on every reader's device at the first visit; the size budgets hold four files, not the whole | Open; with the next change to the worker: keep a copy only of an address on the build's list (and `./`), stored without its query; a built-site budget on the total of the list. Read 2026-12-19: that change is 0.51 (#25), so this is due with it. The shell links every page by its file name (`index.html`, never a folder) and the manifest starts at `./index.html`, so the list and `./` cover every address the site itself asks for. Refresh's refetch of the page's own address, with any query it carries, would otherwise add a copy per query. Built 2026-12-19 (0.51), read by `security` that day, uncommitted: `keptAt` keeps a copy only of the root and the files of the list, under the address without query or fragment (`src/sw-core.ts:66-75, 81-84`); unit test "keeps a copy only of the root and the files of its list, without the query (SEC-012)" (`tests/unit/sw-core.test.ts:116`). Tried on the source: `index.html?a=1` is kept as `index.html`; `INDEX.html`, `english/%74enses.html` and `release.json` are not kept. Left: a built-site budget on the list's total. Read 2026-12-20 (0.55): the wait looks the copy up with the same `match(req, { ignoreSearch: true })` as the offline path, in this build's cache alone; that cache holds only the root and the listed files, without query, so a request with a query gets the listed file and nothing else, unless a script of the origin wrote there (SEC-039 (2)). Nothing new is kept: a request the wait stops leaves nothing in the cache (unit test; tried under Node) |
| SEC-013 | 2026-12-12 | Info | `tools/serve.ts:41-58`. The preview server answers whatever `Host` a request names, so a web page the owner visits while it runs can, by pointing its own name at the local address, read what it serves. Today that is the built site, which will be public; with SEC-006, any file the owner can read | Closed 2026-12-12 (0.42), re-checked by `security` the same day. `hostAllowed` (`serve.ts:49-51, 56-60`) answers 403, before any file is touched, to a request whose `Host` is not exactly `127.0.0.1` or `localhost` with the socket's own port; a unit test holds it, over HTTP too. Tried over a raw socket: another name, the address without a port or with another, `127.1`, `0x7f.1`, `[::1]`, `LOCALHOST`, `localhost.` and no `Host` at all were refused (HTTP/1.1 without one gets Node's own 400); only the two names with the port were answered. With two `Host` lines Node keeps the first; a browser can neither send two nor choose its own. Allowing `localhost` is safe: a browser sends it only for a page of that very origin, and a page elsewhere cannot take the name. The server listens directly, with nothing in front, so the socket's port is the one asked for; a forwarded port fails closed |
| SEC-014 | 2026-12-12 | Info | `src/shell/shell.ts:368`. The shell is not a boundary against a page it runs beside. Its shadow root is open, and a closed one would not help, since both share the document: a hostile page can rewrite the bar's links, cover the bar with its own, fire a made-up `beforeinstallprompt` so that "Install as an app" runs its code, or set `data-theme` and `data-tone` (the shell keeps only known values). What the shell does hold: the map's strings as text, stored values checked before use, the map's addresses checked by its rules | Open; nothing to fix in code: review is the control (principle 2). Proposed for acceptance (D6) |
| SEC-015 | 2026-12-12 | Low | [infra.md](infra.md) § CI and § Hosting. The plan names read-only permissions, no secret, pinned actions and a deploy job for `main`. It leaves out: checkout without kept credentials; the `github-pages` environment limited to `main`; approval before a fork's workflow runs; the repository's default token read-only and unable to approve pull requests; no cache in the deploy job; no event text in a `run:` line; the whole history for the inputs test. Without them: a pull request title holding a shell command runs it in CI if a step writes the title into a `run:` line; a stranger's tests run on GitHub's runners, with their network, before anyone has read them | Closed 2026-12-14 (after 0.15), re-checked by `security` (§ The reading of 2026-12-14 (after 0.15)): every item it asked for is written, has run on GitHub, and the settings it needs were read back. Waiting on a setting, now seen through GitHub's API: the `github-pages` environment, made 2026-12-13 before the first deploy, has `can_admins_bypass: false`, `deployment_branch_policy` with `protected_branches: false` and `custom_branch_policies: true`, one branch policy, `main`, of type `branch`, and no rule but `branch_policy` (no reviewer, no wait timer: D8, Q35), and no secret or variable; Pages `build_type: workflow`, HTTPS enforced, no custom domain; the default token `read`, unable to approve pull requests; only GitHub's own actions, pinned by full commit (D7); no secret or variable in the repository, nor any of the organisation's shared with it. Waiting on the first deploy, now seen: run 49133594012, a push to `main` at `88b49dc`, passed; the test job's token `Contents: read`, `Metadata: read`, its checkout with `persist-credentials: false` and `submodules: false`, its sign-in removed before the step ended, Node 26.15.0 with no cache restored, and the upload straight after `npm test` (16 files, no dot-file, 61,680 bytes); the deploy job's token `Metadata: read`, `Pages: write` and nothing else, its one step `deploy-pages` at the pinned commit, the OIDC token masked, "Reported success!", one deployment, from `main`, for `88b49dc`. Pull request #1's run (49132361990) had the same read-only token, skipped the upload and the deploy, and left no artifact or deployment. The site answers 200 for all 16 files, byte for byte the PC's build of `88b49dc`, and its headers are in SEC-022 and T9. Moved to SEC-026, which already asks for D5 (a): the approval of a fork's run for every outside contributor (D5, Q26; on 2026-12-14 the repository's setting was `first_time_contributors`), and whether Pages refuses a deploy from a job that names no environment, which GitHub's documentation does not settle and only a branch of this repository could try. What follows is its history. Principle 5's list, written into the workflows (0.14, 0.15, 3.5) and read by `security` when they are. Since 2026-12-13 it also carries what SEC-016 left: checkout without kept credentials, and a deploy that publishes the very `dist/` the tests ran on. Done in 0.14, written 2026-12-13 (`ci.yml`, `screenshots.yml`) and read by `security` the same day: (1) checkout without kept credentials: `persist-credentials: false` in both; checkout 7.0.1 then removes its auth in a `finally` before the step ends (`src/git-source-provider.ts` at the pinned commit); (2) no event text in a `run:` line: each command is one line and none holds `${{`; the one expression, `github.ref` in the concurrency group, reaches no shell; (3) the whole history: `fetch-depth: 0` in `ci.yml`; the screenshots need none; (4) pinned actions: checkout, setup-node and upload-artifact, all GitHub's, each at the commit of its tag (7.0.1, 7.2.0, 7.0.2), checked with `git ls-remote` on 2026-12-13: lightweight tags, with `v7` on the same commits; (5) read-only token: `contents: read` for the whole workflow, so every other scope is none, and no job asks for more; (6) triggers: a push to `main` and `pull_request`, the screenshots by hand only; (7) no cache: setup-node's `package-manager-cache: false` (at 7.2.0 its cache is on by default once `package.json` names npm as its package manager, which it does not yet; the input keeps it off if it ever does), no `actions/cache`, nothing restores one. Held by text tests that can be talked round (SEC-027), and on `main` only (SEC-026). The concurrency group is the ref, and a pull request's is `refs/pull/<n>/merge`, so it cannot cancel `main`'s run. The settings, seen 2026-12-13 on the organisation's Actions page and again on the repository's, where the organisation's choice shows greyed out and cannot be widened: the default token "Read repository contents and packages permissions"; "Allow GitHub Actions to create and approve pull requests" off; only actions created by GitHub ("Allow actions created by GitHub", Marketplace creators off, no other action named), with "Require actions to be pinned to a full-length commit SHA" (D7, set that day), which binds a pull request's own copy of a workflow as no test can. Still open: a fork's run approved for every outside contributor (D5, Q26); the setting is GitHub's default, "Require approval for first-time contributors". Left to 0.15: the `github-pages` environment limited to `main`; the deploy job alone with `pages: write` and `id-token: write`, for a push to `main` only; that job runs none of the repository's code, since code in a job can read the job's token from the runner's memory (the way of the tj-actions compromise, 2025-03), and a step after it runs whatever it left in place of a pinned action; no cache there; it publishes the `dist/` the tests ran on, uploaded after `npm test` with no build between; and it is not cancelled halfway, as today a later push to `main` cancels the run before it (`cancel-in-progress`). Left to 3.5: SEC-026, SEC-029. Read for 0.15 on 2026-12-13, uncommitted on `task-0.15` (§ The reading of 2026-12-13 (0.15)), against that list: (1) only the deploy job has `pages: write` and `id-token: write`, at its own level, so its token has no `contents`; the test job keeps `contents: read` and no `id-token`, so no OIDC token can be asked for there; (2) it runs for a push to `main` only, after `test` has passed (`needs: test` and the `if:`), and the upload step has the same `if:`; (3) it checks nothing out and runs no command. Its one step is `actions/deploy-pages` 5.0.1, pinned. That action asks for an OIDC token, which `@actions/core` masks with `setSecret` before the action prints its request. It then finds this run's `github-pages` artifact and gives its id to the Pages API (`src/internal/api-client.js` at the pinned commit). It never downloads or opens the site. It runs on a runner of its own, so nothing the test job left in `$GITHUB_ENV`, in `$GITHUB_PATH` or in a process reaches it; (4) no cache in either job; (5) the step straight after `npm test` hands `dist/` to `upload-pages-artifact` 5.0.0, whose one nested action is `upload-artifact` 7.0.0, pinned by commit, with no build between; but the built-site tests read the build before it (SEC-031); (6) no run of `main` cancels another: the workflow's `cancel-in-progress` is false on `main`, and the deploy job's group `pages` waits; a newer pending run replaces an older pending one, which has not started. A pull request's copy can still name the same groups (SEC-030). Done as written: (1) to (4), and (6) for `main`'s own runs; (5) for the browser tests. Waiting on a setting: the `github-pages` environment, which GitHub's API showed did not exist on 2026-12-13, limited to the branch `main`, with administrators unable to bypass it (the settings are in § The reading of 2026-12-13 (0.15); D8). Until it is, a branch of this repository whose copy of `ci.yml` asks for both rights and drops the `if:` could deploy from its pull request. A fork's run cannot, whatever its copy says: GitHub turns a fork's writes to reads, and `id-token` has no read. Whether Pages refuses a job that names no environment: to verify. Waiting on the first deploy: its log, the site at its address and its headers (SEC-022, T9). The tests of 0.15 did not bring SEC-027's allow-lists |
| SEC-016 | 2026-12-12 | Low | `tools/build.ts:91-93`; `tests/site/dist.test.ts:114-118`. The bundler reads whatever file a page's script imports, wherever it lies, and writes its content into the published script: a `.txt` or `.json` file by default, any file at all with `with { type: 'text' }`, by a relative or an absolute path. Tried 2026-12-12 (0.42) in a scratch folder, with the build's own options: all four ways were inlined. An attacker (1) adds to a page module `import c from '../../.git/config' with { type: 'text' }`, used where it looks like data; (2) the build runs on CI's runner, whose checkout keeps the job's token in that file unless told not to, or on the PC, where any file the builder can read will do; (3) the deploy publishes it inside `english/<topic>.js`. Held today by one test written for packages: the source-map test refuses any bundled source outside `src/`, and failed all four. It guards a deploy only if the deploy runs after it, on the same build | Closed 2026-12-13 (0.44), re-checked by `security` the same day. Every script is bundled with `scriptOptions(SRC)`, whose plugin (`onlyFrom`, `tools/build.ts:71-80`) is asked before esbuild loads any file, and stops the build unless the file's real path lies under the real path of `src/`; the file is not read, and that bundle writes nothing. `build()` uses it for the shell, the page scripts and the worker (`build.ts:138-157`); unit tests hold it. Tried in a scratch copy outside the repository, on Windows with Node 26 and esbuild 0.28.2, 55 cases, each built with the build's options and again without the plugin: static, dynamic, `require`, `export *` and glob imports; `with { type }` text, JSON and bytes; CSS `@import` and `url()`; a `browser` field, tsconfig `paths` and `baseUrl`, a package from `node_modules`, a `?query` suffix; paths relative, full with either slash, `\\?\`, UNC through `\\localhost\C$`, by 8.3 short name or in other letter case; a junction and a file link inside `src/`; `src/` itself through a junction, in capitals, by short name, as `\\?\`, and named in NFC, NFD or Arabic. Each was refused, with nothing of the file written; without the plugin each that esbuild could read was published. `new URL(…, import.meta.url)`, `import.meta.resolve`, type-only imports, a triple-slash reference and a `data:` import read nothing; `file://`, a trailing dot, `::$DATA` and `nul` do not resolve. The repository's own `build()`, on a copy of `src/` with an import planted in a page module, the shell or the worker, stopped each time with nothing of the file in `dist/`; on the true `src/` its `dist/` was identical, byte for byte, to that of `main`. The source-map test stays, behind the build's check. Left: two reads esbuild makes without asking the plugin (SEC-023) and `topics-research/` (SEC-024), both closed the same day; the names a refused glob import prints (SEC-025); other files under `src/` that git does not carry, which only a PC holds; a hard link, which git cannot carry; a file swapped for a link between the check and the read, which needs someone who can already write `src/`; checkout without kept credentials and the deploy of the tested build, now SEC-015's (0.14, 0.15). In review, every import of a file that is not `.ts`, and every `with {`, is still read |
| SEC-017 | 2026-12-12 | Info | `tests/helpers/repo.ts` (`trackedLinks`). The other entry git tracks that is not a plain file, a submodule (mode 160000, with `.gitmodules`), is not refused. Tried 2026-12-12 (0.42) in a throwaway repository: `trackedLinks` does not name it, and a plain clone leaves an empty folder, which the build passes. Harmless while no checkout fetches submodules (`actions/checkout`'s default: to verify, 0.14). With `submodules: true`, or a clone with `--recurse-submodules`, part of the site would be built from another repository, which review sees as one line naming a commit | Closed 2026-12-14 (at the end). Fixed in 0.14 (written 2026-12-13), to close once CI had run on GitHub with it. Asked for: the same repository test refuses mode 160000 and a `.gitmodules` file; the checkout leaves `submodules` off. Done: `trackedSubmodules` (`tests/helpers/repo.ts`) names every entry of mode 160000, and a repository test refuses any, and a `.gitmodules` at the root; `links.test.ts` tries the check on a throwaway repository, staged and committed (read by `security`; the main session ran it). `actions/checkout` 7.0.1 leaves submodules off unless asked (`submodules`, default `false`, in its `action.yml` at the pinned commit, read 2026-12-13), and neither workflow asks. The text test meant to let `submodules: false` pass refuses it too (SEC-027), which costs nothing today. Closed 2026-12-14, re-checked by `security`: CI has run with the fix on GitHub since 2026-12-13; in run 49133594012 the checkout's inputs show `submodules: false`, and `tests/repo/repo.test.ts` (111 tests), which holds `trackedSubmodules` empty and no `.gitmodules`, and `links.test.ts` (4) passed. 0.14 also mended the text test: at `88b49dc` it is `/submodules:(?!\s*false\b)/` (`repo.test.ts:234`), which lets `submodules: false` pass and refuses any other value |
| SEC-018 | 2026-12-12 | Low | `.claude/settings.json`, as of 0.41. What its rules still miss, read against Claude Code's documentation of 2026-12-12 and not tried: (1) the same program in another form: `git.exe push`, git or `gh` by full path, inside `sh -c`, `pwsh -c` or `cmd /c`, or started by `node -e` (the documentation says so of paths and `sh -c`); (2) outward ways not named: `git credential fill`, which prints the stored GitHub credential for `curl`, `Invoke-WebRequest` or `node` to use on GitHub's API, and `git send-email`; (3) writes into `.git/`, by the Edit or Write tool or by a shell command: `.git` is a protected path, prompted by default but left to the classifier in auto mode, and an alias or a hook written there (`core.hooksPath`, `pre-commit`) makes a later `git commit`, which nothing asks, push; (4) `~/.claude/`, where hooks and servers for every session live, likewise left to the classifier; (5) the WebFetch tool and every connector (MCP server) a session has, ways out that no rule names; (6) the deny of a force push misses `git push origin +main`, `--mirror` and `--delete`, which are only asked. From Phase 3 a session that reads a stranger's instructions (T14) could take any of these; what it then reaches is SEC-004's: since 0.40 the session token by the ordinary path, and the owner's stored login for a command that steps around the token | Open; the owner's (principle 8). Added 2026-12-12 (Q29), in both shell tools: `Edit(/.git/**)`, `Edit(~/.claude/**)`, `git credential*`, `git * credential*`, `git send-email*`, `*git.exe *`, `*gh.exe *`. `main` protected on GitHub 2026-12-12 (0.13): the ruleset "Restrict deletions" blocks deletion and force pushes on the default branch, with no one able to bypass it. Before Phase 3: ask for WebFetch and for each connector's tools in a session that reads strangers' text. No list is complete: the token (D3) is the bound. Read again 2026-12-18 (0.40), from the settings and Claude Code's documentation of that day; nothing tried. Two more: (7) the session token is in the environment of every command a session starts (the `env` setting reaches "every session and the subprocesses Claude Code starts from it", by the documentation), so `curl`, `Invoke-RestMethod` or `node` with the variable use it past every rule: they can push to `main` through GitHub's contents API, merge a pull request, delete a branch, or write issues, which `git push` and `gh` do only behind their ask rules; (8) a command that drops the variable reaches the owner's stored login: `env -u GH_TOKEN gh …` and `env -u GH_TOKEN git push` match no rule, since `env` is not among the wrappers Claude Code strips, and in auto mode go to the classifier; so do the `sh -c`, `cmd /c` and `node -e` forms of (1), and PowerShell reading the Windows credential store. `GH_TOKEN= gh …` is asked, an ask rule matching past a leading assignment. So "the token is the bound" holds for the ordinary path and for (7); around the token the bound is the stored login, until it leaves the PC (SEC-004). Added the same day at the owner's word (Q40), read by `security` against the file and held by a repository test: ask for `Bash(env)`, `Bash(env *)`, `Bash(*/env *)`, `Bash(printenv*)`, `Bash(*/printenv*)`, `Bash(*GH_TOKEN*)` and `Bash(*settings.local.json*)`, and for `PowerShell(*Env:*)`, `PowerShell(*env:*)`, `PowerShell(*GH_TOKEN*)` and `PowerShell(*settings.local.json*)`; deny `Read(/.claude/settings.local.json)`. Now asked, by the documentation's matching, not tried: `env -u GH_TOKEN gh …` and `… git push`, by `env` or by its path; `env -i …`; `unset GH_TOKEN; gh …`; `GH_TOKEN= gh …`; `sh -c`, `cmd /c` or `node -e` text that names `GH_TOKEN`; `Remove-Item Env:GH_TOKEN` and `$env:GH_TOKEN = …`; `echo $GH_TOKEN` and `printenv`. Still not asked: code that drops the variable without naming it (`'GH_' + 'TOKEN'`, a child given an empty environment, `ProcessStartInfo` in PowerShell); a script written first, by the Edit tool, then run, or an npm script; PowerShell or `node` reading the Windows credential store; and printing the environment by `set`, `export -p` or `node -p process.env`, which auto mode's classifier blocks by default for a live credential. Those stay (1)'s class: no list is complete. (9), read 2026-12-18 (Q42) in Claude Code's documentation, not tried: it reads `.claude/settings.json` from the session's own folder, and on Windows the local settings beside it, so a session started in a subfolder has none of these rules and no token, and reaches GitHub with the stored login; a session in a worktree has the rules and no token (SEC-035 (4)). Sessions start at the repository's root |
| SEC-019 | 2026-12-12 | Medium | Every page, line 4: `worker-src 'self'`. A worker takes its policy from the headers of its own script, never from the page's `<meta>`, and GitHub Pages sends none: a dedicated or shared worker that a page starts from any `.js` file of the site runs under no policy at all. Tried 2026-12-12 (0.43) in a scratch copy, in Chromium, Firefox and WebKit: from the tenses page, `new Worker` and `new SharedWorker` on a file of the site each ran `importScripts` of a script from another host and a `fetch` to it, with no violation; a worker from a `blob:` address was refused. An attacker (1) writes a page whose own `english/<topic>.js`, when it finds no `document`, loads a script from another host (a tracker, a miner) and keeps a connection to it, and which otherwise starts itself as a worker, by a computed name (`self['Wor' + 'ker']`) that no word list names (SEC-010); (2) the page passes review; (3) every reader's browser runs the third party's code with the reader's address for as long as the page is open, and the worker can read and write the origin's offline copy (`caches`) and send on whatever the page hands it. For this, "the browser holds principle 1" does not hold | Closed 2026-12-31 (1.19, Q59), re-checked by `security` the same day. Every page's policy says `worker-src https://visual-grammar.github.io/visual-grammar/sw.js http://127.0.0.1:*/sw.js`, one line for all, held by the built-site tests. The main session tried it in Chromium, Firefox and WebKit, at the root and under `/visual-grammar/`: the site's worker started, and a page's `Worker`, `SharedWorker` and second service worker were refused; `csp.spec.ts` holds it (18 passed; read, not run, by `security`). The local address opens nothing in the published site: a worker's script must be of the page's own origin whatever the policy says, and `worker-src` governs nothing else. The site's `sw.js`, started as another kind of worker, does nothing: it reads `self.registration.scope` first, which only a service worker has, and stops there (the built file, tried under Node with a stand-in for each kind: a `TypeError`, before it touched a cache, the network or an event). Lost: at any other address, `localhost` and a fork's own Pages site among them, there is no offline copy; and with a new address (B.4) the line must change, which a test ties to [infra.md](infra.md). Seen at the public address after the deploy, 2026-12-31, in the three engines: the site's worker registered, the others refused (tasks-notes § 1.19). Left: SEC-009's sweep, and a window on a file without the policy (SEC-040). As first asked: fix before 3.9, the architect's choice: (a) recommended: `worker-src` names the site's own worker by its full address, for the published site and for the preview's and the tests' own, written into each page by the build or listed in the one policy; tried in the three engines, the site's `sw.js` still registered and every other worker, dedicated, shared or service, was refused. Its cost: the policy names an address, which the host check must then allow, and changes with the address (B.4). (b) Meanwhile, `Worker` and `SharedWorker` refused under `src/` by the linter and a repository test, then the allow-list of SEC-010 (3.6); review reads for both. (a) also refuses SEC-009's planted worker in the browser |
| SEC-020 | 2026-12-12 | Low | `tests/site/dist.test.ts:24-29` (`references`). Firefox (Playwright's build of 162; release Firefox: to verify) sends the request for an image that a page's own markup names on another host by `srcset`, by `<source srcset>` in a `<picture>`, or by `<link rel="preload" imagesrcset>`, though the policy refuses the load and reports it. Tried 2026-12-12 (0.43) in a scratch copy: three times in three for each, with the site's origin as `Referer`; the image is not shown. Chromium and WebKit send nothing, and Firefox sends nothing for the same markup written in by script, nor for a plain `src`: a preload that does not ask the policy, by the look of it. An attacker (1) writes in a page `<img srcset="//203.0.113.7/p.png 1x" alt="">`: an address written as numbers passes the built-site host check (SEC-010), and the test that every address of a page names a file of the site reads only `src`, `href` and `url()`; (2) every Firefox reader of the page tells that host their address and when they read it. Today only the browser tests' Firefox run would catch it, through the violation the refused load also reports, and only on the pages listed in `PAGES` | Closed 2026-12-31 (1.9, 1.20), re-checked by `security` the same day, in three readings. `PAGES` comes from the site map, so Firefox's run opens every page. In `tests/site/dist.test.ts`, `references` reads `srcset`, `imagesrcset`, `poster`, `data`, `action`, `formaction`, `ping`, `xlink:href` and `background` too, in any letter case and quoting; `ADDRESS` lets an address be only a place on the page or a relative path of plain names; `UNREADABLE` refuses, anywhere in a page or a style, `//`, `http:` and `https:`, with or without white space inside them, a backslash, `@import`, `image-set(` and every entity but `&amp;`, `&lt;`, `&gt;` and `&nbsp;`; strings planted one by one hold them. The first version passed `srcset` straight after a closing quote, a quoted text that swallowed the true attribute, and `http://203.0.113.7/../../tenses.html`, whose host the joining of paths folds away; all three fail now. Tried by `security` on strings, under Node, with the test's own functions beside a small tokenizer written after the HTML standard, and not in a browser: of 300,000 strings aimed at it, 115,151 named another host. The second version let 10,802 of them by, none by `srcset`, the one way Firefox sends: a browser drops a tab or a line break inside an address, so `/`, tab, `/203.0.113.7/p` is `//203.0.113.7/p`, and a quoted ` srcset="tenses.html ` could swallow the attribute that held it. Since `UNREADABLE` allows for the white space, and a `srcset` candidate is kept whole but for its `1x` or `100w`, none passes, and the five pages and two style files of `src/` do. Left: an address a page's script writes, which the policy refuses and for which Firefox sends nothing. Whether to tell Mozilla is the owner's to say |
| SEC-021 | 2026-12-12 | Info | What a `<meta>` policy does not reach. Shown 2026-12-12 (0.43) in a scratch copy: after load, page script sent the reader to another host, with data in the address, by setting `location`, by `window.open`, and by a `<meta http-equiv="refresh">` it wrote, in Chromium, Firefox and WebKit, with no violation; in Chromium an `RTCPeerConnection` sent STUN packets to an address the page chose (Firefox sent none to a local address, and WebKit's build has no WebRTC: to verify). No directive of this policy covers them. A `<meta>` policy cannot carry `frame-ancestors`, `sandbox` or a report address, so no violation in a reader's browser ever reaches the owner, and an address for reports would itself be another host | Open; the controls are principle 2's reading and SEC-010's allow-list (3.6), which is to name `location`, `open`, `RTCPeerConnection` and a `meta` made by script. Framing is accepted (Q24). Through a window it opens on a file of the site without the policy, a page can also load and run what the policy refuses it (SEC-040) |
| SEC-022 | 2026-12-12 | Low | `script-src 'self'` runs any file of the site as a script when the browser does not refuse its type. Tried 2026-12-12 (0.43) in a scratch copy, in Chromium, Firefox and WebKit: a `.css`, a `.map` and an `.html` file holding script each ran from a `<script src>` tag, served as the preview serves them, without `X-Content-Type-Options: nosniff`; a `.png` did not. Whether GitHub Pages sends `nosniff`: to verify (0.15). An attacker (1) puts the page's real code in `english/<topic>.css`, written as script between CSS comments, and loads it with a second `<script src>`; (2) a reviewer reads the `.css` as a style sheet; (3) it runs as script on every reader's copy of the page, under the policy but unread. The built-site tests ask that a page load the shell once and its own script, not that it load nothing else | Closed 2026-12-31 (1.20), re-checked by `security` the same day. `badLoads` (`tests/site/dist.test.ts`) compares every `<script>` and `<link>` tag of a page whole, but for `data-` names after a closing quote, with the only ones it may have: the shell's, on a topic page its own `.js`, and its one style sheet; another tag, one twice or one missing is a fault, and so is `<iframe`, `<frame`, `<object`, `<embed`, `<base`, `<form` or `srcdoc` anywhere (`FRAMES`). Strings planted one by one in the prepositions page hold it. The first version passed `<script title='<script src="prepositions.js"></script>' src="prepositions.css"></script>`, and a `srcdoc` frame whose script tag was written with entities; both fail now. Tried by `security` on strings, under Node, with the test's own function beside a small tokenizer written after the HTML standard, and not in a browser: of 1,500,000 pages ending in random pieces of tags, 10,697 would have run a `.css`, and none passed. The new shared files, `src/assets/topic.css` and `src/topic/panels.ts`, name no address, and the module writes no markup. Left: a `<script>` that a page's script makes at run time, now on SEC-010's list (3.6); and in review every file in a page's folder is still read as code. History. As first asked: with 1.9 or 3.6, a built-site test that the only `<script>` tags of a page are the shell's and, on a topic page, its own `.js`, and that a `.css` file is named only by `<link rel="stylesheet">`; in review, every file in a page's folder is read as code, whatever its name. On 2026-12-13 GitHub Pages sent no `X-Content-Type-Options` for another Pages site, `pages.github.com` (a page and an SVG file), so what was shown with the preview should hold there; on this site to verify after the first deploy. Seen 2026-12-14: this site sends none either, on any of its 16 files (pages, scripts, maps, the style sheet, the manifest, the icons; it has no SVG), nor any other header a page could lean on, and `.css` comes as `text/css`. Tried the same day in Playwright's Chromium 160, Firefox 162 and WebKit 27.2: the site's own `assets/site.css`, fetched from Pages by a `<script>` tag, was parsed as a script (a `SyntaxError`, where a refusal for its type would have fired the tag's `error`); and on the site's address, every request answered by Playwright and none sent out, a `.css` holding script, served with the very headers Pages sent for `site.css`, ran under the site's policy with no violation. So it holds on this host. Pages lets a site set no header, and a `<meta>` cannot give `nosniff`: what is left is the built-site test above and review |
| SEC-023 | 2026-12-13 | Low | `tools/build.ts:56-82`. Two reads skip the check of 0.44, because esbuild makes them itself, not by loading a module: (1) a `tsconfig.json` or `jsconfig.json` in any folder under `src/` governs the files beneath it, and the file its `extends` names is read from anywhere; (2) a comment `//# sourceMappingURL=` (or `//@`, or `/*# … */` in CSS) in any script or style under `src/` has the file it names read from anywhere, since the build makes source maps. Tried 2026-12-13 (0.44), in a scratch copy, with the build's own options: on a file that is not JSON, the build stops and esbuild's error prints the whole line where JSON failed, with its path: a planted `https://someone:ghp_…@github.com` came out whole, from line 1 and from line 3. From a real source map elsewhere, its `sources` and `names` were written into the published `.map`; from a file shaped as a tsconfig, its `jsxFactory` into the script. A refused glob import, ``import(`../../${x}`)``, names in its errors every file of the folder outside. An attacker (1) ends a page module with `//# sourceMappingURL=` and a path, through `../`, to a file of the runner or the PC whose first line holds a secret (a stored credential, a key); it reads as tooling noise; (2) CI builds the pull request; (3) the run fails, and its public log shows that line. Bounded: GitHub masks in logs only the secrets it knows of; no secret is meant to be in CI (principle 4); a fork's workflow runs after approval (D5) and after principle 2's reading; on the PC the log stays on the PC. The built-site tests refuse a `.json` copied into `dist/`, and a source outside `src/` in a map, but run after the build, once the log is written | Closed 2026-12-13 (0.44), re-checked by `security` the same day. `scriptOptions` names the project's `tsconfig.json` (`tools/build.ts:98`), so esbuild looks for no other; its `extends` is the project's own `tsconfig.base.json`. The plugin refuses any file under `src/` whose text holds `sourceMappingURL` (`build.ts:62-68`), before esbuild reads it. Unit tests hold both. Tried in a scratch copy, each case also without the fix: a `tsconfig.json` or `jsconfig.json` in the folder or in a folder beneath, extending a file outside, was not read, and a tsconfig's `paths` and `jsxFactory` no longer applied; `//#`, `//@` and `/*# */` comments in a script, `/*# */` in CSS, after a byte-order mark or bytes that are not UTF-8, in a module or the entry, were refused, where without the fix the line of the file named was printed or a real map's `sources` and `names` published. esbuild follows no comment in a file loaded as text, in a template literal, in a `data:` module, written with an escape or built from two strings: tried without the fix, none was read. The repository's `build()` refused a page module ending in such a comment, built past a `tsconfig.json` in `src/english/` without reading what it extends, and printed nothing of either file; the site's `dist/` stayed identical to that of `main`. Left: a refused glob import names, in the log, every file of the folder outside it matched (SEC-025); `package.json` files, which the resolver reads without the plugin, but which only point at files that then pass through it (a malformed one under `src/` prints its own text); a change to the project's `tsconfig*.json`, which esbuild obeys and review reads |
| SEC-024 | 2026-12-13 | Info | `tools/build.ts:56-66`. The check of 0.44 lets a script load any file under `src/`, including what git does not carry: `topics-research/`, other people's images (#16), and whatever else `.gitignore` keeps out there. Tried 2026-12-13: a JSON file under `topics-research/` was bundled into the script; an image would be, `with { type: "bytes" }`. Only on a PC that holds such files: CI's checkout has none, and there the import does not resolve. The built-site test of research images reads file names only | Closed 2026-12-13 (0.44), re-checked by `security` the same day. The plugin refuses a file whose real path inside `src/` passes through a folder of `NOT_PUBLISHED` (`tools/build.ts:62-68`); a unit test holds it. Tried in a scratch copy, each case also without the plugin: a file of `topics-research/` imported directly, from a nested `a/topics-research/b/`, through the folder's name in capitals or its 8.3 short name, through a junction to it, and an image `with { type: "bytes" }`, were refused, where without it each was bundled; `topics-research-notes/` was not; the repository's `build()` refused a page module importing one. Left: other files under `src/` that git does not carry, which only a PC holds and CI cannot build |
| SEC-025 | 2026-12-13 | Info | `tools/build.ts:71-80`. A refused glob import still names files outside `src/` in the build's log. The refusal prints the path of the file it refused, and for ``import(`../../${x}`)`` esbuild asks it about every file of that folder in turn. Tried 2026-12-13 (0.44), in a scratch copy: eight errors named the eight files of a folder outside, none of their contents. An attacker puts such an import in a pull request; CI's public log of the failed run lists a folder of the runner by name. With a refusal that names no file outside, tried in the same copy, the log showed the import eight times and no name | Open; with the next change to the build, or before 3.5: for a file outside `src/`, the refusal leaves out its path (esbuild shows the import that led there), with the unit tests' messages to match |
| SEC-026 | 2026-12-13 | Low | `.github/workflows/ci.yml:11`; [contributing.md](contributing.md) § The path, step 6.2. A `pull_request` run takes its workflow from the merge commit (`GITHUB_SHA`), so a pull request runs its own copy of `ci.yml`, of `package.json`'s scripts, of the configurations and of the tests that hold the workflows: its check says what the pull request made it say. A fork's run still gets a read-only token and no secret, whatever its copy asks; it does get GitHub's runner, its network and sudo, up to six hours a job, whatever `timeout-minutes` says on `main`. An attacker (1) opens a pull request that adds a page and changes the test step to a command that exits 0, or `vitest.config.ts` to include no file; (2) the check "CI / test" shows green; (3) review's step 2, "CI's run of `npm test` passed", counts it before step 3 has read a line. Or (1) the same pull request, once its run is approved, mines or attacks other hosts from GitHub's runner, in the project's name | Open; before 3.5, for the review (`contributions`, the owner): a pull request's green counts only if it changes nothing under `.github/`, nor `package.json`, the lock file, a configuration file, `tests/setup/`, `tests/helpers/` or `tests/repo/`; otherwise those are read first. A fork's run is approved only after its tests and configuration are read (Q21; D5 (a)). The organisation's Actions settings (D7) bind a pull request's copy of a workflow; the text tests do not. Since 2026-12-14 it also carries what SEC-015 left at its closing. (1) D5: on 2026-12-14 the repository's setting, read through GitHub's API, was `first_time_contributors`, so a contributor who has had one change merged runs at once; (a) is due before 3.5. (2) A pull request from a branch of this repository, or a push to one, is not capped as a fork's is: its copy of `ci.yml` gets whatever rights it asks for. If its deploy job names `github-pages`, the environment's rule refuses any ref but `main` (2026-12-14). If it names no environment, whether the Pages API refuses it: to verify. GitHub's documentation does not say. deploy-pages' README calls protecting the environment "not required" for a site built by Actions, and its rule that a deploy come from the source branch is for a site built from a branch. The action at the pinned commit passes the API's refusal on and decides nothing itself. Not tried, since it needs a push. Bounded by who may push a branch: on 2026-12-14, one collaborator, the owner, as admin; no deploy key, no app installed; the organisation's default permission `read`. The session token of 0.40 is planned without the workflows permission; D8 is read again then. Read again 2026-12-18 (0.40): the token has no workflows permission, and GitHub refused its push of a branch whose one change was a line of `ci.yml` (seen by the main session), so a session cannot put such a copy on a branch through it; the owner's stored login can (SEC-004). Every deploy through `github-pages` now waits for the owner (D8 (b)); a job that names no environment would skip that wait as well as the branch rule, if Pages takes its deploy, which is still to verify |
| SEC-027 | 2026-12-13 | Low | `tests/repo/repo.test.ts` ("the workflows"). The tests read the workflows as text, as lists of words. Tried 2026-12-13 by applying their regular expressions, copied, to variants of `ci.yml` in a scratch script; each of these passed all six checks: `run:` with its command on the next line, naming `${{ github.event.pull_request.title }}`; a step written `{ run: … }`; `"uses": someone/action@main`; `actions/github-script`, pinned, with event text in its `script:` (GitHub's own action, which runs the code it is given, with the job's token); `actions/cache`; an `issue_comment` trigger, which runs `main`'s workflow on anyone's comment with the repository's secrets; `contents: "write"` at a job's level; `${{ secrets['X'] }}`; `npm cit` and `npm rebuild`, which run install scripts; `npx` of a package not in the lock; a `persist-credentials: false` that is only a comment; and any 40 hex digits as a pin, which ties the commit to no release (whether GitHub still serves a commit pushed to a fork of an action under the action's own name: to verify). And `submodules: false`, meant to pass, fails, since `\s*` gives back the space before `(?!false)`. The careless friend: a well-meant change adds a step that greets each pull request through `actions/github-script`, with its title in the script; the tests pass; on a trigger that carries the token, a title runs as code | Open; with 0.15, when the deploy brings these tests their next change, or before 3.5 (`tester`, `devops`). Allow-lists instead of deny-lists: the keys under `on:` exactly those of each file; the actions exactly the names in use, each at a commit the test lists, changed only after `git ls-remote` of the action's tags; `${{` on no line but the concurrency group's and known `if:` lines; no flow mapping, no quoted key, no line ending in `run:`; a permission's value only `read` or `none`, however quoted; the only npm commands `npm ci --ignore-scripts` and `npm test`, and `npx` only as `npx --no playwright`; and `/submodules:\s*(?!false\b)\S/`. Review reads every workflow, whatever the tests say (principle 5). 0.15 changed these tests on 2026-12-13 without the allow-lists. Tried the same way, they also pass: a deploy job given a `container:` or `services:` image, which runs a registry's code on the job's runner beside its token (the organisation's rule names actions and reusable workflows, not images: to verify); `runs-on: self-hosted`; a quoted `"write"` in the test job; and a third job joining the group `pages` (group names are not case-sensitive) with `cancel-in-progress` written as an expression. Add to the list: no `container:`, `services:` or `self-hosted` in any workflow; `concurrency` groups only those written; and the manifest's `start_url` and `scope` held relative, as its icons now are. Before 3.5. Seen 2026-12-14: the check of `submodules` was mended by 0.14 (`/submodules:(?!\s*false\b)/` at `88b49dc`), so that item of the list is done; the rest stands, with 3.11 |
| SEC-028 | 2026-12-13 | Low | `.github/workflows/ci.yml:34`, `.github/workflows/screenshots.yml:26`; the owner's PC. Node 26.14.0, written into CI as the PC's version, was followed on 2026-12-09 by the security release 26.15.0: four High fixes, twelve Medium and one Low, in HTTP/2, TLS, HTTP, crypto, `net`, the proxy and the permission model, with llhttp, undici and OpenSSL updated (Node's advisory of December 2026, read 2026-12-13). Little of it reaches this project: no server here faces anyone but the PC, and the packages are held by the lock's hashes. What leans on TLS alone is the browser download (SEC-011), and two of the fixes weaken a client's check of a server's certificate in particular set-ups (CVE-2026-144276, CVE-2026-144277); no path here is known to meet them. Also: CI's npm is the one Node bundles, 11.21.3, the PC's 12.0.2, so "the PC's version" holds for Node and not for npm | Open; before 0.15, the architect's: CI and the PC move to 26.15.0 or the latest 26 release, read as principle 11 asks of a tool (its notes, its date); the written version is checked against Node's security releases whenever a workflow changes and at each phase exit. Read 2026-12-13 (0.15): both workflows write 26.15.0, so the site that is published is built on it; the PC is still on 26.14.0 ([infra.md](infra.md) § CI). The PC no longer holds back 0.15, and it is still to follow. Seen 2026-12-14: the run that published the site used `node: v26.15.0` (its log); the PC still answers v26.14.0 |
| SEC-029 | 2026-12-13 | Low | `.github/workflows/ci.yml:46-54`. When a run fails, `playwright-report/` and `test-results/` are kept for seven days, for anyone signed in to GitHub to download. From an honest run they hold the site's own pages, screenshots and traces, and the tests' source and output; no secret exists for them to hold, and hidden files are left out. From a pull request they hold whatever its code wrote there, since the run is the pull request's own (SEC-026). An attacker (1) opens a pull request whose tests fail on purpose and write a `playwright-report/index.html` of their own, or a shortcut or a program named like a trace; (2) the owner, or a session, downloads the artifact to see why the run failed, and opens it with `npx playwright show-report` or a double click; (3) the stranger's script runs in the owner's browser on a local address, before anyone has read the pull request, free to show a GitHub sign-in page of its own or to send requests to services on the PC; or the program runs. Meanwhile the file is offered from the project's own Actions page | Open; before 3.5, the owner's and `contributions`': an artifact of a pull request not yet past review's safety step is neither downloaded nor opened on the PC (Q21's "read before run" covers what the code wrote, as well as the code), and the review skill says so. Or, decided with 3.5: keep the report only for runs that are not from a fork |
| SEC-030 | 2026-12-13 | Low | `.github/workflows/ci.yml:20-22, 82-84`. A concurrency group is the repository's, whatever workflow or event names it, and its name is not case-sensitive (GitHub's documentation of concurrency, read 2026-12-13). At most one member runs at a time; a newly queued member cancels the one already pending, and with `cancel-in-progress` true it also cancels the one running. `main` waits for itself, but a pull request's run takes its own copy of the workflow (SEC-026), which can name `main`'s groups: `ci-refs/heads/main`, or `pages`. An attacker (1) opens a pull request whose copy of `ci.yml` gives a job `concurrency: { group: pages, cancel-in-progress: true }` and a long sleep; (2) once its run starts (after approval for a first-time contributor, at once for one who has had a change merged: D5), the deploy of `main` then running is cancelled, and any that queues meanwhile is replaced; (3) a fix to a page does not reach readers, and nothing tells the owner but a cancelled run. deploy-pages asks the Pages API to cancel its deployment when it is stopped (`src/index.js` at the pinned commit), so the site already published stays as it was (that Pages serves the last deployment that finished: to verify). Whether a fork's run may join a group of the base repository: to verify, 3.5 | Open; nothing in the file can bind a copy of it. Before 3.5: a fork's run approved only after any change of its under `.github/` is read (D5 (a), SEC-026); after each merge the owner checks that `main`'s run deployed, from the environment's latest deployment, which names the merged commit |
| SEC-031 | 2026-12-13 | Low | `playwright.config.ts:25-29`; `tests/setup/build.ts`; `.github/workflows/ci.yml:47-55`. `npm test` builds `dist/` twice: Vitest's global setup builds it for the built-site tests, then Playwright's web server builds it again (`--build`; in CI it never reuses a server). The upload takes the second build, which only the browser tests have used. The built-site tests read the first, and they are the ones that check its files: no other host named, the policy word for word, no inline script, no path of the machine, every source under `src/`. The two builds are twins only because the build gives the same output each time, which was shown on the PC (0.44) and not in CI. Further, what the test job's code leaves behind acts in the upload step: a process still running after `npm test`, or a line written to `$GITHUB_ENV` or `$GITHUB_PATH` (a `NODE_OPTIONS`, a `tar` earlier in the path). It can change `dist/`, or the archive, before the upload. A link put into `dist/` after the build's last listing, which stops at one, would be archived as its target (`tar --dereference`, SEC-006). Someone who has taken over a tool (T10), or had test code merged, (1) leaves a process that waits for the browser tests to end; (2) it rewrites a page of `dist/` without its policy line, or with an inline script; (3) the upload publishes it, and no test has read it. Bounded: only `main`'s code and the locked tools run there, and both can already change the site through the build; the deploy job's token never sits on that runner | Open; later, before 3.5 (`tester`, `devops`): in CI the browser tests serve the `dist/` that Vitest built, with no second build (`screenshots.yml` then builds first), so that every test reads the build that is published. The rest is T10's and review's: the test job's code decides what is uploaded. Seen 2026-12-14: the 16 files run 49133594012 published were, byte for byte (SHA-256), those of a build of `88b49dc` made on the PC, on Windows, in a scratch copy (cache name `vg-fb704b476516` in both). So for that run the build gave on CI's Linux what it gives on Windows, and nothing changed `dist/` between the browser tests and the upload. It does not show that the run's first build, the one the built-site tests read, was the same: it was not kept. Nor does it guard a later run, since the check was made by hand, after the deploy |
| SEC-032 | 2026-12-14 | Low | `src/sw-core.ts:21, 40`; `src/sw.ts:15`; this site's `Cache-Control: max-age=600` (T9). The worker asks with the browser's default cache mode, at install (`cache.addAll` of the build's list) and for each answer (`fetch(req)`), so while a file is fresh in the browser's own cache, up to ten minutes on this host, the network is not asked. After a deploy, a reader who loaded a file in the ten minutes before and whose browser installs the new worker within them may have the new build's cache filled with that file of the build before; activation then drops the older cache. Online, network first mends each file once it is stale, but only as it is asked for again; offline, the old file is served under the new build's name until the reader opens it online again, or the next build. Read against the Fetch and Service Worker specifications, not tried (to verify in a browser). It gives an attacker nothing the bad build did not; its cost is that a fix takes longer to reach an offline reader than T9 accepts, and that a page can run beside a script of another build. The careless friend: a page whose policy line was lost, fixed within minutes, stays without it in some readers' offline copies | Closed 2026-12-19 (0.51), re-checked by `security` the same day on `task-0.46`, uncommitted. Install asks each address of the list `new Request(u, { cache: 'reload' })` (`src/sw-core.ts:32-35`); each answer goes `new Request(req, { cache: 'no-cache' })` (`src/sw-core.ts:60-62, 78-80`), with SEC-038's fallback; the shell registers with `updateViaCache: 'none'` (`src/shell/shell.ts:119`). Tests: "asks for every file at install past the browser's cache, at its full address under the scope (SEC-032)" and "asks the network for each answer revalidated with the host (SEC-032)" (`tests/unit/sw-core.test.ts:49, 97`); the registration's options (`tests/dom/shell.test.ts:584`); "a page opened after a deploy runs the new shell, though the browser's cache still holds the old one (SEC-032)" (`tests/e2e/release.spec.ts:66`), in Chromium and Firefox, on two builds served with `max-age=600` and an `ETag` by `tests/e2e/releases.ts`, a server on the local address that uses no Playwright routing. Tests read, not run by `security`. Left, not this finding's (T9): Chromium reuses a fresh script from its memory cache within one tab, past the worker, so the test opens a tab of its own, and the old shell's check offers Refresh; WebKit and Safari without a worker; GitHub's own cache (0.52). History: Open; with the next change to the worker, with SEC-012 (`frontend`): install asks with `new Request(u, { cache: 'reload' })` and the answer with `cache: 'no-cache'`, with a unit test that both carry that mode. Read 2026-12-19: #25 takes the fix as asked (0.51), with `updateViaCache: 'none'` at registration. Against the specifications, as published that day: `cache.addAll` copies each request with no init, so `reload` holds (Service Workers, `addAll`); `no-cache` is a conditional request whenever the browser holds a copy (Fetch, the cache modes); the worker's own `sw.js` is already asked `no-cache` unless the registration says "all" (Update's fetch hook), so `'none'` changes nothing but the imported scripts, which `sw.js` has none of. To close: built so, with the unit test, with SEC-038's fallback, and re-checked by `security`. What it leaves is not this finding's: GitHub's own cache after a deploy (0.52, T9) |
| SEC-033 | 2026-12-18 | Medium | `.claude/settings.local.json`, not read by `security`. When the owner pasted the session token into the file, which the main session had created, Claude Code showed that session the file's new contents. So the token's value is in that session's transcript, a file on the owner's PC outside the repository, and was sent to Anthropic; it stays good until the token is regenerated or expires (2027-12-19). Whoever obtains that copy (1) pushes a commit to `main` or a branch through GitHub's API, or writes issues and pull requests in the owner's name; (2) the owner pushes the next change on top and approves the deploy of a `main` that holds the stranger's commit too, since D8 (b) is worth what the owner reads first. Bounded: the token cannot publish without the owner's click, change a workflow, a setting or a secret, or force-push or delete `main` (the ruleset); the copy on the PC gives a program of the owner's nothing it lacks, since it can read the stored login. Read 2026-12-18 without signing in: no push to the repository since `5bc65ba` on 2026-12-14 but the session's own `task-0.40`, at that commit; no tag, release, issue or comment since 2026-12-13 | Open; the owner's, before 0.40's landing push and before any deploy is approved: "Regenerate token" on the token's page, which keeps its settings and makes every copy of the old value worthless, the transcript's included; the new value pasted in an editor with no session open in this folder, as [usage.md](usage.md) § The session token now says; then the landing from a new session, so that D8's probe tries the token that stays. Added 2026-12-18 at the owner's word (Q40): `Read(/.claude/settings.local.json)` denied in `.claude/settings.json`, which by Claude Code's documentation also stops the Edit and Write tools there, creating the file included, and the shell commands it recognises, such as `cat`; and an ask before any command that names the file or `GH_TOKEN`, or prints the environment by `env` or `printenv` (SEC-018). Deleting the old transcript is optional once the value is dead. To close: the owner's word that it was regenerated, and a refused request from a new session naming the same permissions |
| SEC-034 | 2026-12-18 | Low | `tests/repo/repo.test.ts:10-13, 111-119`. The text scans read every file under the folder but those of `NOT_OURS`, files git ignores included: `.local/`, `.vscode/` and `.idea/` are read, and `.env` is skipped only because of its name's ending. A hit is reported as its file and the whole match. 0.40 leaves `.claude/settings.local.json` out by name. Should a token ever lie in another ignored file the scans read, (1) `npm test` fails at the secret scan; (2) its report prints the token whole; (3) a session that ran it has the token in its transcript, as in SEC-033. The careless friend: the owner keeps a copy of the token in a note under `.local/` while renewing it | Closed 2026-12-18 (0.40), re-checked by `security` the same day, uncommitted. Asked for: scan only the files git could carry; report a hit by file, line and kind, never the match. Done: `ignoredBy` (`tests/helpers/repo.ts`) lists what git ignores with `git ls-files --others --ignored --exclude-standard --directory -z`, and the scans read nothing it names, a whole ignored folder included; a tracked file is never ignored, so every file git carries is still read. A test holds that the settings file is among the ignored where it exists and absent from what the scans read, and that `.claude/settings.json` is not ignored. The secret scan prints a hit as its file and the match's first 11 characters: tried on made-up hits, built from pieces, a fine-grained token printed `github_pat_` and nothing of its secret part, a classic one its first seven characters of 36. Run here: that `git ls-files` command, which named the settings file, `coverage/`, `dist/`, `node_modules/`, `playwright-report/`, `topics-research/` and `test-results/`. Not run: the suite (the main session's run: 128 passed). Left then: the other scans printed a hit whole, and the e-mail pattern matches a token written into an address's user part (`https://x:<token>@github.com`), tried on a made-up one. Mended the same day, uncommitted, and read: the shared `scan` (`tests/repo/repo.test.ts:113-124`) prints every scan's hit as its file and the match's first 11 characters, then "…"; its `allow` checks still see the whole match. So a token inside an address prints as `github_pat_…`, or seven characters of a classic one |
| SEC-035 | 2026-12-18 | Medium | `.claude/settings.json` as proposed for Q42 ("branches and PRs, merge on green"), read before the owner applies it. Sessions would push branches and `main` and open pull requests unasked, and merge into `main` by a fast-forward push once their own pull request's CI passes. (1) Every pushed commit is public at once and stays so: a pull request's `refs/pull/<n>/head` keeps it after the branch is gone, and `main` cannot be rewritten (the ruleset); the scans for a secret or a private detail run in CI, after the push. (2) Nothing in GitHub ties `main` to a green run: no check is required, so "on green" is the session's word; and the run is the branch's own claim, with its own tests, configurations and `package.json` (SEC-026 (1)). Not its workflows, which the token cannot change, so the run reads only, deploys nothing and keeps to its own concurrency group: SEC-026 (2) and SEC-030 do not open through it. (3) The owner's click on the deploy becomes the only reading of what sessions merged (D8). (4) Where the shared rules load without the token, a session pushes and merges unasked with the owner's stored login: in a worktree on Windows, where Claude Code looks for the local settings beside the session's own `.claude/settings.json` (its documentation; not tried), or when it skips a local file it finds broken. (5) From Phase 3 (T14), a session that follows a stranger's text would push and merge with no ask, and could merge a stranger's pull request with `gh pr merge`, fetch one with `gh pr checkout`, or download its artifact (SEC-029). Gaps in the proposed rules, read against Claude Code's documentation and not tried: `git push -d`; long options abbreviated, which git accepts (`--del`, `--mir`, `--al`, `--ta`); `gh api -ftitle=…`, with no space, which posts; `git -c credential.helper=!…`, which runs a program inside a push no longer asked. The rules are a list of what to ask, since an allow rule cannot carve an exception out of an ask, so a new `gh` subcommand starts unasked. With no allow rule added, a push still prompts in Manual mode; the loosening works through auto mode's classifier. The repository test that expects `gh *` among the asks fails on the proposed file | Open; the owner's and `devops`'. Before Q42 applies: (a) the stored login off the PC (SEC-004 (a)), or a PreToolUse hook in `.claude/settings.json` that refuses `git push` and `gh` when `GH_TOKEN` is unset, with a test, so that (4) fails closed; (b) the repository's rules (`npx vitest run tests/repo`) pass on the PC before every push a session makes, written into the skills; (c) the version `security` gave the main session on 2026-12-18: the gaps above asked (`* -d*`, `*--de*`, `*--mi*`, `*--al*`, `*--ta*`, `gh api *-f*` and `*-F*`, `git -c *` and `git * -c *`), and `gh pr merge`, `gh pr checkout` and `gh run download` asked, which Q42's fast-forward merge does not need; (d) the repository test changed with the file, to hold the new lists. Recommended with it: a ruleset rule on `main` requiring CI's `test` check, so that GitHub holds "on green" (by GitHub's description a commit must first pass on another ref; whether a fast-forward push of the pull request's head then passes: to verify; the owner's own pushes would go through a branch too); merge on green only for a pull request that changes nothing under `.github/` or `.claude/`, nor `package.json`, the lock, a configuration file, `tests/setup/`, `tests/helpers/` or `tests/repo/`, which the owner reads first; a deploy asked for with the comparison from the last commit deployed. Before Phase 3: a session that reads strangers' text works under the asks of before Q42, or without a shell; a stranger's pull request is merged by the owner alone ([contributing.md](contributing.md) § The path, step 7). Read again 2026-12-18, after the main session built (a), (b) and (d), uncommitted. (a): `tools/session-guard.ts`, a PreToolUse hook for both shell tools in `.claude/settings.json`, live that day beside the rules of before Q42, refuses with exit 2 a push or a `gh` command when `GH_TOKEN` does not begin `github_pat_`; 32 unit tests, the script spawned with and without a token; the main session saw its probe word refused in both shells and `gh --version` let through. Tried here on its matcher: `git push` by `-C`, by full path, inside `sh -c` or `node -e`, and `gh` by path, `.exe` or after `&`, are caught; `git send-pack`, a name built from pieces (`$g push`, `'g'+'h'`) and an npm script are not. It does not judge a command that drops the variable itself (`env -u GH_TOKEN …`), which Q40's asks are for; it does not tell this token from another fine-grained one; it lets the command through whenever it cannot run, since only exit 2 refuses: no `node`, a crash, a hook shell without `$CLAUDE_PROJECT_DIR`, or `disableAllHooks` in the local or user settings; and it lies outside `.claude/`, so a session edits it unasked and the next command runs the edit. Not shown: a refusal in a session truly without the token. (b): [conventions.md](conventions.md) § 5 and the `land-task` skill: the repository's rules before every push; a pull request that changes a file holding the rules waits for the owner; the comparison with every deploy request; others' pull requests merged by the owner alone. Their list of such files leaves out `package.json` and the lock (a new tool is principle 11's decision and reading, and merged on green CI and the next `npm ci` install it), the configuration files, `tests/setup/`, `tests/helpers/` (whose `walk` and `ignoredBy` the scans use), `tests/site/`, `tests/e2e/fixtures.ts` and `csp.spec.ts`, and `tools/build.ts` and `tools/serve.ts`, which hold principles 1, 12 and 13. (c) and (d): the settings for the owner to apply are `security`'s version and the hook, held rule for rule by the repository test. The ruleset is Q44, open, before Phase 3; a bypass for the owner would likely free the session token too, which acts as the owner (to verify), so none, or one for pull requests alone. Still due before Q42 applies: an ask for `Edit(/tools/session-guard.ts)`, or the script moved under `.claude/`, with its test; the list of files holding the rules widened as above; the owner's word that the local settings hold no `disableAllHooks`. Read again the same day, uncommitted: the shared settings in the working copy now hold `security`'s rules exactly, the hook, and asks for `Edit(/tools/session-guard.ts)`, `Bash(*session-guard.ts*)` and `PowerShell(*session-guard.ts*)`, which the repository test holds; `disableAllHooks` is in neither the user's settings (searched for that word alone) nor a user local file, which does not exist, and the project's local file, unread, is 131 bytes, too few for the token's line and that key together; [infra.md](infra.md) says the guard lets a command through when it cannot run. [conventions.md](conventions.md) § 5's list now adds `tests/helpers/`, `tests/site/`, `tools/build.ts`, `package.json`, the lock and the tools' configurations; it still leaves out `tests/setup/`, `tests/e2e/fixtures.ts` and `csp.spec.ts`, `tools/serve.ts` and `tsconfig.base.json`, to add with the next change to that list. Q44's options now say no bypass. Left in SEC-035: the guard's limits above, by nature; that list's remainder; the ruleset (Q44) and the conditions for Phase 3 |
| SEC-036 | 2026-12-19 | Info | Decision #25 as settled (0.46), [architecture.md](architecture.md) § The app, planned for 0.51. What the host learns, read from the design, not tried. The check is a `GET` of `release.json` from the site to itself, with no cookie, no `Referer` and nothing in its address; it carries what every request carries: the reader's address, `User-Agent`, `Accept-Language`, the `Sec-Fetch-*` headers. It goes after a page loads, on each return to view (at most once a minute), and hourly while in view, in installed apps too. So GitHub, who already sees every page fetched, also sees when a tab of the site is open and in view, at a minute's grain, with no act of the reader's: over days, from the address and browser, when a person sits at the page. With the worker's `no-cache` every page view becomes a request too, mostly answered "not modified", where today the browser's cache answers some silently for ten minutes; those requests carry the host's own `ETag` back, as they do today once a file is stale, which adds nothing against a host that serves the scripts anyway. The worker's copy of a request names the worker, not the page, as `Referer` (the Fetch Standard resets a copied request's referrer to its client's; by the Referrer Policy spec, not read: to verify), which tells the host less than today. Nothing goes to another host (principle 1) and nothing identifies a reader (principle 6). The careless friend: a later change that "checks more often", or adds the page's address to the request "for statistics" | Open; to keep in view. Later, not before 0.51: a check on return to view only when the last was ten minutes ago or more; [architecture.md](architecture.md) § What is kept on a reader's device to name the worker's revalidations among what is sent; a unit test that the release request carries `no-store`, `omit`, `no-referrer` and `error`, and an address with no query. Read 2026-12-19 (0.51), uncommitted: the unit test is there, "goes past the browser's cache, with no cookie, no referrer, no redirect, to a constant address (SEC-036)", which holds the frozen options exactly and the address `release.json` with no query, and "is asked with those options and an end, and answers the release", which holds what `askRelease` passes (`tests/unit/release.test.ts:112, 120`); a DOM test holds the four options as the shell sends them (`tests/dom/shell.test.ts:634`), and a browser test no `Cookie` or `Referer` on any check (`tests/e2e/release.spec.ts:50-53`). [architecture.md](architecture.md) now names the worker's revalidations among what is sent. Left: the ten-minute floor on return to view; the code keeps one minute (`src/shell/version.ts:47-49`) |
| SEC-037 | 2026-12-19 | Low | Decision #25, planned for 0.51: the shell's reading of `release.json`, and of the fifth key. Only the deploy writes the file: a page cannot, nor another site of the origin, nor the worker's copy, since the worker never answers it, nor a page's own worker (SEC-009) unless it already controls that page; whoever can change the file through the build can change `shell.js` as well. So the check is against a broken file and for the old shells, which keep reading the file for years. The design counts a file that is not `ok`, not JSON or not of the shapes as no answer, and shows nothing of it (not the new number). It sets no size, and does not say that nothing of the file may reach the page. The careless friend: (1) a later build writes the file another way, or a hand-made one is published, large, an array, or with a long `commit`; (2) every open shell, on phones too, reads and parses the whole body each hour; (3) a long string that passes a loose check lands in `vg-release-closed`, storage the origin shares (SEC-007), or a `version` reaches the page when a later change shows it. Also: this is the first `fetch` in the shell, which the lint rule and `tests/repo/repo.test.ts:252` refuse outside the worker today; widening the exception to all of `src/shell/` would let any shell module, or a page that imports one, make requests unseen | Closed 2026-12-19 (0.51), re-checked by `security` the same day on `task-0.46`, uncommitted, each point against the code: `fetch` in `src/shell/release.ts` alone of the shell (`eslint.config.js:17-19, 47-55`, the global and `window`, `self`, `globalThis`; `tests/repo/repo.test.ts:252`, now any `fetch` word, and `:256` "asks the network from one module of the shell, which the lint rule holds too", which names the three files); the address `new URL('release.json', root)` and the frozen options of #25 (`release.ts:18, 36-41, 84-86, 112-116`); the body read through a stream and dropped past 1 KB before it is parsed, then counted again in bytes (`release.ts:90-109, 61`); `JSON.parse` in `try`, a plain object not an array, own fields only, `version` at most 32 characters of `^\d+\.\d+\.\d+$`, `commit` `null` or `^[0-9a-f]{40}$`, compared with `!==`, other fields dropped (`release.ts:60-76`); nothing of the file on the page: settings shows the running release, the notice and the status constant text (`version.ts:86-91, 134-147`); only a commit so checked stored (`version.ts:153, 185-191`); the stored key and a `storage` event's value used only when they match (`version.ts:121-124, 221-225`; `shell.ts:317`). Tests: "refuses %s" over 20 hostile files, among them an HTML 404 page, an array, a megabyte, upper-case hex, 41 digits and a `__proto__` field, and "refuses anything over 1 KB before it is parsed, counted in bytes" (`tests/unit/release.test.ts:33-71`), two property tests (`:73, 83`), "reads at most the cap of a body, and stops reading a longer one" (`:153`); DOM tests "counts a hostile release.json as no answer, and shows nothing of it", "goes when another tab closes it, and only for a full commit of the release it shows", "stays away on a page opened later … a key that is not a full commit is not used" and five keys (`tests/dom/shell.test.ts:693, 849, 866, 447`). Tried on the source: a BOM, Arabic-Indic digits and a NUL in `version` are refused; a repeated `version` takes the last, which then must match. Left: a page module that imports this module reaches `fetch` without naming it, the policy bounding it to the site (SEC-010). History: Open; must come with 0.51 (`frontend`): `fetch` allowed in one named shell module only (`eslint.config.js`, `tests/repo/repo.test.ts:252`), at the constant address `release.json` under the site's root, with the options of #25; the body read as text and refused above 1 KB before it is parsed; `JSON.parse` inside `try`; a plain object, not an array; `version` a string of at most 32 characters matching `^\d+\.\d+\.\d+$`, `commit` `null` or a string matching `^[0-9a-f]{40}$`, compared exactly; unknown fields ignored; nothing of the file put on the page; only a matching `commit` stored; the stored key, and a `storage` event's, held to the same pattern; unit tests with hostile files (an HTML 404 page, an array, a megabyte, upper-case hex, a commit of 41 digits, a `__proto__` field) |
| SEC-038 | 2026-12-19 | Low | `src/sw-core.ts:64-80`, as #25 plans to change it (0.51); `tests/unit/sw-core.test.ts:105-122`; `tests/e2e/offline.spec.ts`; `playwright.config.ts:35, 40`; `tests/e2e/shell.spec.ts:242`. The answer becomes `fetch(new Request(req, { cache: 'no-cache' }))`. The Fetch Standard makes such a copy of a navigation a same-origin request, and the architect leaves "to verify in the three engines" to the browser tests "as they navigate through the worker". They cannot: (1) written inside the present `try`, a copy that an engine refuses throws, and the `catch`, which stands for "offline", answers from the copy kept at install, so every page still opens and every test passes; (2) the one test that an online reader gets the newest page, not the kept one, runs in Chromium alone, Playwright's WebKit runs no worker, and the unit tests fake a navigation as a plain object, which a real `Request` constructor refuses too, only on the offline path. In such an engine every navigation would be answered from the install's copy until the next worker: a fixed page reaches its readers late, T9's delay by another route, with nothing seen | Closed 2026-12-19 (0.51), re-checked by `security` the same day on `task-0.46`, uncommitted. `revalidating` makes the copy inside its own `try` and gives back `req` when the engine refuses it (`src/sw-core.ts:60-62`); `respond` calls it before its `try`, whose `catch` alone reads the kept copy (`:77-90`). Unit test "sends a request it cannot copy as it came, to the network and never to the kept copy (SEC-038)" (`tests/unit/sw-core.test.ts:105`), whose request is not a real `Request`, so the copy truly throws. "online, a reader always gets the newest page, not the kept one" (`tests/e2e/offline.spec.ts:57`) now runs in Firefox too (`playwright.config.ts:33-39`; only the two tests tagged `@network-off` left out), where a copy the engine makes but then fails to send would fall to the kept copy and fail it; tests read, not run by `security`. Left: Safari by hand, with 0.52 (T9). Read again 2026-12-20 (0.55), uncommitted: still met. The copy, now given the wait's signal, is made inside `revalidating`'s own `try` (`src/sw-core.ts:62-70`); a request the engine will not copy goes as it came, the one request sent (tried under Node with a `Request` the constructor refuses). The wait may answer such a request from the copy, as any other, but cannot stop it: its late answer is dropped, not kept. The unit test's request has no `signal`, so in `respond` it now reaches the fallback at `req.signal`, a line before the copy is made; the fallback holds either way. History: Open; must come with 0.51 (`frontend`, `tester`): a request that cannot be copied falls back to `req` as today, never to the kept copy, with a unit test whose copy throws; "online, a reader always gets the newest page" runs in Firefox too, where Playwright runs the worker; Safari by hand at 0.52 |
| SEC-039 | 2026-12-20 | Low | `src/sw-core.ts:59-77, 92-118` (0.55, uncommitted on `task-0.55-fix`). The worker now waits `NETWORK_WAIT_MS`, four seconds, for the network to begin its answer, then answers from its kept copy, if it has one, and stops the request. So the copy, which until now answered only a network that failed, answers an online reader whenever the host is slow to begin. Someone who can delay the host's answers on the reader's network gets nothing that cutting them did not already give: the same copy, from the same cache, sooner; the wait sends no second request, and none past `no-cache` but SEC-038's. What it widens: (1) the build before. After a deploy, until the reader's worker is replaced, a slow request gets that worker's file; and the copy of a fresh answer, kept in the background as before, puts the later build's files into the same cache. So a page can run beside a shell of the other build. The release check compares the shell alone: a stale shell floats Refresh; a page or its script of the build before, beside the new shell, is offered nothing and runs until reloaded. The careless friend: (a) a page's broken or hostile script is fixed and deployed; (b) a reader on a slow line opens that page in the minute before their worker is replaced, after the shell was read since the deploy; (c) the old script runs, with no notice, for as long as the tab stays open. The risk accepted on 2026-12-12 (Q24) names an offline reader only. The code's and #25's "the copy is this build's own file" holds within a build only. (2) A poisoned copy, which SEC-007 found served only offline, now answers online too: whatever any script of the origin wrote into this build's `vg-` cache, under any address of the scope, on the list or not (tried: an entry not on the list, answered after 4,009 ms with the network silent). Who can write there: another Pages site of the organisation (none, by SEC-007's rule), or a page's own script, which principle 2 refuses and no test holds (SEC-010); such a script can already plant a worker that serves anything, always (SEC-009). (3) A page that gave up its request before the worker read it no longer stops the request. Firefox holds fetch events while a worker activates (0.55's notes; the specification has every engine wait so), which is when it can happen. The listener added to `req.signal` hears no abort already past, and the copy no longer inherits the page's signal. Tried under Node: the old code sent the request already aborted; the new sends it live and answers from the network. One request to the site's own host, its answer kept if listed: waste, not a way in | Open. (3) with this change (`frontend`): in `revalidating`, after the listener, `if (req.signal.aborted) stop.abort();`, or `signal: AbortSignal.any([req.signal, stop.signal])`, with a unit test whose page signal is aborted before `respond` is called (the first, tried on a scratch copy: the request goes out aborted, as before 0.55, and every other case tried answers as without it). (1) The owner's (D9): accept by name that a file fixed since may answer an online reader whose network has not begun to answer within four seconds, until it answers in time or their worker is replaced, with Refresh offered only when the stale file is the shell (recommended); or ask the architect for a check of the page's own build. With either, the comment at `src/sw-core.ts:74` and #25's 0.55 paragraph say what the copy can be (`frontend`, the main session). (2) With SEC-010's allow-list (3.6): `caches` refused under `src/` outside the worker, by the lint rule and a repository test; SEC-007's rule, no other Pages site in the organisation, stands |
| SEC-040 | 2026-12-31 | Medium | Every file of the site that is not a page: `assets/site.css`, the scripts, the icons, `release.json`. The policy is a `<meta>` in each page, and GitHub Pages sends none as a header (SEC-022), so a window opened on such a file is a document of the site's origin under no policy at all; an `about:blank` or `blob:` window takes the opener's (SEC-002), a file from the host does not. Read in the HTML and CSP standards for 1.19, not tried in a browser (to verify). An attacker (1) writes a page that, on a reader's click, calls `open('../assets/site.css')`, by a computed name (SEC-010), and keeps the handle; (2) from the page adds to that window a `<script>` from another host, or calls its `fetch`, or its `navigator.serviceWorker.register` on the page's own `.js`; (3) the third party's code runs with the origin's rights while the window is open, or a planted worker stays (SEC-009). It needs a click and shows a window, and a reviewer who misses it. Older than 1.19, which does not widen it | Open; no header can be set on Pages, so before 3.9: 3.6's allow-list refuses `open` to a page's script, and a built-site test refuses `target` and `rel="opener"` in a page's markup (no page has either today); the shell's sweep (SEC-009) takes away what a planted worker gains; a trial in the three engines says whether it is as read; review (principle 2 already refuses a window) |
| SEC-041 | 2026-12-31 | Low | `package-lock.json`. `npm audit` names three packages, all under tools: `ws` 8.23.2 (High; two denials of service, fixed in 8.23.4), under happy-dom; `minimatch` 11.0.12 (Moderate; three, all fixed in 11.0.25) and its `@isaacs/nonrecursive-glob-match` 1.1.0 (Moderate, fixed in 1.1.11), under eslint and typescript-eslint. Nothing here reaches them with a stranger's input: happy-dom uses `ws` only when a test opens a `WebSocket`, and none does; `minimatch` reads the patterns of the project's own configuration. None is shipped to a reader. A contribution's test or configuration could reach them, to hang the run that already runs its code (T13). Playwright and Vite carry socket code inside their own files, which `npm audit` does not see | Open; with the next change to a tool, read as principle 11 asks. No pinned tool need move: happy-dom 21.0.4 is the newest and takes `ws` `^8.21.0`, so the lock alone changes. `ws` 8.23.4, published 2026-12-18, is past the seven days: `npm update ws`. The other two wait: their fixed versions are of 2026-12-25, and `minimatch` had six more releases by 2026-12-29. Not `npm audit fix`, which would take the newest of each |

## For the owner

Decisions the threat model waited on, each with options; the
recommended one is first. Once answered they go to
[questions.md](questions.md) and the answers here. Answered
2026-12-12, each with the recommendation: D1 and D6 (Q24, #23), D2
(Q22, #21: an organisation of the project's own), D3 (Q23, #22: a
token for this repository only), D4 (Q25, #24: a policy in every
page now). D7 answered 2026-12-13 (Q33: (a), GitHub's own actions,
pinned) and set the same day. D8 answered 2026-12-13 (Q35: (a), no
approval step) and set the same day. Both read back through GitHub's
API on 2026-12-14. D8 answered again 2026-12-14 (Q39: (b), every
deploy approved by the owner), set by 2026-12-18 and read back that
day; D3 built 2026-12-18 (0.40, Q38). Open: D5 (Q26), due before
3.5; on 2026-12-14 the setting was GitHub's default, (b). D9
(2026-12-20, SEC-039) answered the same day (Q52: (a), accepted by
name).

- **D1. The model.** Agree the assets, boundaries, principles and
  threats above for Phases 0 to 2, to be read again at 3.8; or ask
  for changes.
- **D2. The origin** (SEC-007, T11). (a) A GitHub organisation made
  for the project, so the origin is the project's alone; (b) the
  owner's account, keeping no other Pages site there that runs anyone
  else's script; (c) a custom domain (B.4): an origin of its own, at
  the cost of a domain and a DNS account to guard. Moving later
  strands installed apps, offline copies and choices, which belong to
  an origin. Decided before 0.13.
- **D3. Sessions and GitHub** (SEC-004, T5, T14). (a) A fine-grained
  token for this repository only: contents, pull requests and issues;
  no workflows, administration, secrets or Pages; with an expiry;
  (b) no GitHub credential within a session's reach, the owner
  pushes; (c) the owner's own credentials, guarded by the ask rules,
  as now. Decided before 0.13. Built 2026-12-18 (0.40): (a), as the
  owner made it: resource owner the organisation, this repository
  only, Contents, Issues and Pull requests read and write, Metadata
  read, nothing else, expiring 2027-12-19; held as `GH_TOKEN` in the
  ignored `.claude/settings.local.json` (Q38). The owner's own login
  stays stored on the PC, which (b) and Q38's other options would
  not leave: SEC-004. Its value reached a transcript: SEC-033.
- **D4. A content security policy** (SEC-002). (a) In every page now,
  held by a built-site test, before 0.15; (b) with the topic template
  (1.9); (c) none, relying on review and the tests.
- **D5. A fork's workflow** (T13, Q21). (a) Runs only after approval,
  for every outside contributor; (b) after approval for a first-time
  contributor only (GitHub's default, and the repository's setting,
  `first_time_contributors`, read through the API on 2026-12-14);
  (c) at once. A fork's run that is not held for approval also gets
  the reach of SEC-026 and SEC-030 at once.
- **D6. Risks to accept by name.** (i) The shell cannot protect
  itself from a page it runs beside (SEC-014); (ii) other sites may
  show the site's pages in a frame: GitHub Pages sends no header
  against it and a `<meta>` policy cannot forbid it, and the pages
  hold nothing a click could change but display choices; (iii) the
  offline copy of a page fixed since keeps running until the reader
  is online (T9). Recommended: accept all three.
- **D7. Which actions may run** (SEC-015, SEC-026, SEC-027). (a) In
  the organisation's Actions settings, only actions created by
  GitHub, and "Require actions to be pinned to a full-length commit
  SHA": GitHub then refuses any other in every run, a pull request's
  own copy of a workflow included; (b) any action, as GitHub allows
  unless told otherwise, with the text tests and review alone. Set
  2026-12-13 to (a), before the first push: the organisation had
  allowed every action, with the pinning box already ticked.
- **D8. Who says a build goes out** (SEC-015, T5, T14). The
  `github-pages` environment is limited to the branch `main` in any
  case. (a) No "Required reviewers": a push to `main` that passes CI
  publishes, so the push is the owner's word for both, while only the
  owner pushes, from their own login; read again before 0.40 gives a
  session a token that can push to `main`, when (b), or a rule that
  `main` takes changes only through a pull request, is due. (b)
  "Required reviewers" naming the owner, with "Prevent self-review"
  left off, since the owner is the only reviewer: every deploy waits
  in GitHub for the owner's approval, which a token without the
  deployments permission cannot give (to verify, 0.40), at the cost of
  a second step for every publication. Recommended: (a) now, then (b)
  or the rule on `main` with 0.40. Answered 2026-12-13 (Q35): (a);
  the environment has no reviewer, read back through the API that day
  and again on 2026-12-14, when its only rule was the branch policy
  `main`. Read again with 0.40, with SEC-026's question of a deploy
  from a job that names no environment. Answered again 2026-12-14
  (Q39): (b). Read back 2026-12-18 through GitHub's API, also without
  signing in: rules `branch_policy` (`main`) and `required_reviewers`,
  one reviewer, the owner, of type User, `prevent_self_review` false;
  `can_admins_bypass` false. The run of 2026-12-14 for `5bc65ba`
  deployed four seconds after its tests, with an empty review
  history, so on 2026-12-18 no deploy had yet waited; the first will
  be 0.40's landing push. What it holds: no build goes out without the
  owner's click, whoever pushed `main`, and a re-run of an older run
  waits too. What it does not hold: the token still pushes `main` and
  branches, with the ask rules or past them (SEC-018 (7)); each push
  to `main` runs CI's test job, with that commit's code, on GitHub's
  runner and its network, and that job's code decides what is
  uploaded (SEC-031); the click is worth what the owner reads first,
  so a deploy is approved only for a commit the owner has seen, read
  against the last one deployed; the owner's stored login, a reviewer
  and an administrator, can approve or remove the rule (SEC-004); a
  job that names no environment (SEC-026). That the session token
  cannot approve: to verify, by the probe at the landing push (§ The
  reading of 2026-12-18 (0.40)).
- **D9. The worker's wait** (SEC-039, T9; 0.55, decided by the main
  session on 2026-12-20 for the owner to overturn). Since 0.55 the
  worker answers from its copy when the network has not begun to
  answer within four seconds; before, it waited for as long as the
  network took, and in CI a page waited out a test's 30 s, the cause
  not shown. The risk accepted on
  2026-12-12 (D6 (iii)) names an offline reader. (a) Accept by name,
  beside it: on a network that slow, an online reader may get a file
  of the build before, or a page of one build beside the shell of
  the other, until the network answers in time or their worker is
  replaced (the next page they open starts that check); the release
  check floats Refresh when the stale file is the shell, not when it
  is a page or its script. (b) The same, and a check of the page's
  own build, so that a stale page is offered Refresh too: a stamp in
  every page or a message from the worker, the architect's to
  design, a change to every page or a second shared mechanism. (c)
  No wait, as before 0.55: a request the network never begins to
  answer holds the page for ever. Recommended: (a); the time in which
  it can happen is short, the file is one the site published, and no
  attacker gains by it. **Answered 2026-12-20 (Q52): (a)**, listed
  under Accepted risks.

## The review of 2026-12-12 (0.12)

Read, line by line: `src/shell/*.ts`, `src/site-data.ts`, `src/sw.ts`,
`src/sw-core.ts`, `src/english/tenses.ts` and
`src/english/tenses/*.ts`; every page under `src/`, for every
address-bearing attribute and style, and the manifest; `tools/*.ts`;
`package.json`, `eslint.config.js`, the TypeScript, Vitest and
Playwright configurations, `.gitignore` and `.claude/settings.json`;
and the tests this file leans on: `tests/repo/repo.test.ts`,
`tests/site/dist.test.ts`, `tests/unit/sw-core.test.ts`,
`tests/unit/tools.test.ts`, `tests/e2e/fixtures.ts`,
`tests/e2e/offline.spec.ts` and the hostile-string tests in
`tests/dom/`. The built `sw.js` was read against its source.

Run: `npm ls --all`; `npm audit`; a summary of the lock file (208
packages, all from the npm registry with an integrity hash, all dev,
two with install scripts); npm's settings for install scripts;
`git ls-files` and `git check-ignore` for the research images; a
search of `src/` for the interfaces in SEC-010; and, in a scratch
folder outside the repository, a symbolic link through the build's
copy and through `createStaticServer` (SEC-006). Read in their own
documentation: GitHub's `upload-pages-artifact`, and Claude Code's
permission rules and modes.

Not checked: `npm test` and the browser suites were not run, since
they rebuild `dist/` (the last full run is under 0.38 in
[tasks-notes.md](tasks-notes.md)); no page was opened by hand; the
tools' own code beyond their manifests; what the git and `gh`
credentials on the PC can do; whether sessions here have a PowerShell
tool; GitHub's behaviour for Pages, environments and forks (0.13 to
0.15, 3.5); how each browser treats a worker whose script has gone
(SEC-009).

## The re-check of 2026-12-12 (0.42)

Read: the change of 0.42 to `tools/build.ts`, `tools/serve.ts`,
`tests/unit/tools.test.ts`, `tests/helpers/repo.ts`,
`tests/repo/repo.test.ts` and `tests/repo/links.test.ts`; also
`tools/dev.ts`, the Playwright and Vitest configurations, Vitest's
global setup and the source-map test.

Run, in a scratch folder outside the repository, on Windows with
Node 26, against the repository's own `listFiles`,
`createStaticServer` and `trackedLinks`: the build's walk over a file
link, a folder link and a junction, at the end of a path and in a
parent folder, over a hard link, and from a root that is itself a
junction; the server, over a raw socket, with each `Host` named in
SEC-013, and with paths through links, by 8.3 short names, in other
letter case, with encoded separators, device names, `\\?\` and
stream names, its root spelled three ways; a file swapped for a link
while it was asked for; the build's removal of a `dist/` that is a
link (the link goes, its target stays); a link and a submodule entry
committed in a throwaway repository and cloned with links off and
on; and esbuild, with the build's options, on four imports of a file
outside `src/` (SEC-016). In the repository: the 117 tests of
`tests/unit/tools.test.ts` and `tests/repo/`, under a configuration
of their own without the global setup, since that setup rebuilds
`dist/`. The scratch folder was removed.

Not checked: `npm test` and the browsers (the main session ran
them); a Linux or macOS file system, where CI will run and a junction
is a plain link; how `actions/checkout` treats links and submodules
(0.14).

The same day, SEC-008 was re-checked after 0.41: `.claude/settings.json`
read against the committed version, and Claude Code's documentation of
permissions and of permission modes read as it stood. Nothing was run:
each rule, tried, would have asked the owner, and no `gh` or
`git push` command was to be run.

## The re-check of 2026-12-12 (0.43)

Read: the change of 0.43 (`git diff main`): the four pages, whose
change under `src/` is the policy's line alone; the built-site test
of the policy; the fixture's violation listener; `csp.spec.ts`; and
`playwright.config.ts`, every spec's import of the fixture, and the
absence of `bypassCSP` anywhere. Also `src/shell/shell.ts`,
`src/shell/dom.ts`, `src/sw.ts`, `src/sw-core.ts`, `tools/build.ts`
and `tools/serve.ts` for what they load, and the docs the main
session changed for 0.43. `package.json` and the lock file are
unchanged.

Run, in a scratch folder outside the repository, on a build of a copy
of `src/` and `tools/`, served by the repository's own
`createStaticServer` on ports of its own, in Playwright's Chromium
160, Firefox 162 and WebKit 27.2, with a second local server on
another port standing in for another host and logging every request
and connection, and a local UDP port standing in for a STUN server:
the four pages, for violations; a page holding one of each element
that loads, after the policy; a `style` on `<html>`, before it;
removing, changing and adding a policy from script, and
`document.open`; the ways in CSS; frames and windows; navigation;
WebSocket, EventSource, `sendBeacon` and `import()`; dedicated,
shared, `blob:` and service workers; WebRTC; `srcset` and its kin,
three times each, by markup and by script; the built site from a
folder, in all three engines, with the folder test's steps and the
probes; the site's worker offline, in Chromium; a `worker-src`
naming the site's `sw.js` alone; and files of other types loaded as
scripts. Nothing outside this machine was reached. The scratch folder
was removed.

Not checked: `npm test` and the repository's own browser tests (the
main session ran them; its note under 0.43 in
[tasks-notes.md](tasks-notes.md) records the result); the built-site
tests against pages changed for the purpose, which were only read;
release Firefox and Safari, as against Playwright's builds; DNS
prefetching, which a local server cannot see; GitHub Pages' own
headers (0.15).

## The re-check of 2026-12-13 (0.44)

Read: the change of 0.44 (`git diff main`): `tools/build.ts`, whose
plugin comment was reworded during the re-check with no change to
its code; `tools/serve.ts`, which now takes `staysInside` from the
build; and the six new tests in `tests/unit/tools.test.ts`. Also
`tools/dev.ts`, Vitest's global setup, the built-site tests and the
TypeScript configurations, and the docs the main session changed for
0.44. `package.json` and the lock file are unchanged. `src/` holds no
`tsconfig.json`, `jsconfig.json`, `package.json` or
`sourceMappingURL`.

Run, in a scratch folder outside the repository, on Windows with
Node 26, with a copy of the changed tools and of esbuild 0.28.2: 55
cases of a script reaching a file outside its folder, each built
with `scriptOptions` and again with no plugin, the output and every
message esbuild printed searched for a marker; what esbuild prints
for a `tsconfig.json`, a `jsconfig.json` and a source map naming a
file elsewhere; the root spelled other ways and reached through a
junction; the repository's own `build()` on a copy of `src/`, with
an import planted in a page module, the shell and the worker; and
the built site of `main`, of 0.44 and of 0.44 with SEC-023's two
fixes, compared file by file. Nothing outside this machine was
reached. The scratch folder was removed, its junctions first.

Not checked: `npm test`, and the new unit tests run as tests: each
of their cases was built in the scratch folder instead, with and
without the plugin (the main session's run is under 0.44 in
[tasks-notes.md](tasks-notes.md)); a Linux or macOS file system,
where CI will build; a `subst` drive; the race between the check and
the read; esbuild's own code, as against its behaviour; which files
of GitHub's runners hold a secret on a line SEC-023 could print
(0.14).

The same day, after the main session fixed SEC-023 and SEC-024
within 0.44, read again: `tools/build.ts` (`pathInside`, `refusal`,
the `tsconfig` named in `scriptOptions`) and the five new tests in
`tests/unit/tools.test.ts`. Run, in a new scratch folder outside the
repository, with a copy of the tools as they then stood: 44 cases,
each built with `scriptOptions` and again without the plugin and
the named `tsconfig`, its output and printed log searched for a
marker (SEC-016's ways again, every form of source-map comment, a
`tsconfig.json`, `jsconfig.json` or `package.json` under the folder,
and `topics-research/` reached every way above); a glob import; the
repository's `build()` on copies of `src/` with each kind of plant,
its whole log searched; a refusal without the path, for SEC-025;
and the site's `dist/` of `main` and of 0.44, identical byte for
byte. The scratch folder was removed, its junctions first. Not
checked, beyond the above: `npm test`, and the five tests run as
tests.

## The reading of 2026-12-13 (0.14)

The first workflows, read on branch `task-0.14` before the owner
pushes them (Q32). Nothing in them is closed until CI has run on
GitHub.

Read, line by line: `.github/workflows/ci.yml` and
`.github/workflows/screenshots.yml`; the new tests in
`tests/repo/repo.test.ts` ("the workflows", the install scripts, the
submodules), `tests/repo/links.test.ts` and `tests/helpers/repo.ts`,
which reach no network and commit only in a repository of their own;
`package.json`, unchanged, and the lock's sources; the Playwright and
Vitest configurations; and the docs changed for 0.14. At GitHub, at
the pinned commits: the `action.yml` of checkout, setup-node and
upload-artifact, and checkout's `git-source-provider.ts` and
`git-auth-helper.ts`. In the installed packages: Playwright 1.66.0's
download and `install-deps` code, and esbuild 0.28.2's run-time and
install code. In documentation: GitHub's pages on Actions settings
for a repository and for an organisation and on the events that
start a workflow, GitHub Security Lab's article on pull requests from
forks, Node's index of releases and its advisory of December 2026.

What holds, as written: a pull request's run reads only, holds no
secret and keeps no token on disk; every action is GitHub's, pinned
to the commit of the tag it names; no command carries event text; no
install script runs; no cache is restored; the history is whole for
the inputs test; no submodule can be fetched; the screenshots are
taken by hand, by someone with write access, and come back as an
artifact to be looked at; the browser tests' other host,
`example.invalid`, never resolves, so a failing policy sends nothing
out. A pull request's concurrency group is its own ref, so it cannot
cancel `main`'s run. What is left is in SEC-011, SEC-015, SEC-017 and
the four findings opened today, SEC-026 to SEC-029, all Low.

Run: `git ls-remote --tags` of the three actions; a summary of the
lock (208 packages, each from the npm registry with an integrity
hash, `@esbuild/linux-x64` among them); a search of the workflows for
characters outside ASCII (only `§`) and for carriage returns (none:
`.gitattributes` keeps LF, which the tests' `\n` needs); and, in a
scratch folder, the six checks of "the workflows", their regular
expressions copied, on both files (both pass) and on sixteen variants
(SEC-027). Nothing went outward but reading.

Not checked: `npm test`, Vitest, Playwright and the build, not run
here (the main session's run is under 0.14 in
[tasks-notes.md](tasks-notes.md)); any run on GitHub, since none has
happened, so whether the checkout, the flag, the browser download and
the tests behave there as read; the organisation's and the
repository's settings, which only the owner can see; whether GitHub
still serves a fork's commit under an action's name; what the actions
do beyond their `action.yml` and checkout's code for credentials; the
browsers' content.

For the owner, each a setting: in the organisation's Actions
settings, only actions created by GitHub, pinned by full commit (D7,
set 2026-12-13); the workflow token read-only, and workflows unable
to create or approve pull requests (GitHub's defaults, seen set the
same day); approval for every outside contributor's run (D5, Q26,
still open). After the first run its
log is read for the checkout, the install and the download, and
`security` closes what it can.

## The reading of 2026-12-13 (0.15)

The deploy, read on branch `task-0.15`, uncommitted, before the owner
turns Pages on and pushes it. Nothing in it is closed until it has
deployed.

Read, line by line: `.github/workflows/ci.yml` (`git diff main`), and
`screenshots.yml`, unchanged; the new tests in "the workflows" of
`tests/repo/repo.test.ts` and in `tests/site/dist.test.ts`;
`package.json`, unchanged; the Playwright and Vitest configurations,
Vitest's global setup, `tools/build.ts` (what it writes, its source
maps, the worker's list) and the `--build` of `tools/serve.ts`; the
manifest; and the docs the main session changed for 0.15. At GitHub,
at the pinned commits: the `action.yml` of `upload-pages-artifact`
and of `deploy-pages`; deploy-pages' `src/` (`index.js`,
`internal/context.js`, `internal/deployment.js`,
`internal/api-client.js`) and its README; and, in its bundle, the
call that masks the OIDC token. In GitHub's documentation: how to
manage environments and their reference, the permissions of
`GITHUB_TOKEN` and what a fork's run gets, concurrency, the Pages
publishing source and custom workflows, the allowed-actions setting,
and the permissions the Pages API asks for.

What holds, as written: SEC-015's items (1) to (4), and (6) for
`main`'s own runs; (5) for the browser tests, not the built-site
tests (SEC-031). The deploy job's token can make and cancel a Pages
deployment. By GitHub's table, changing the Pages site itself (its
domain, or removing it) asks for more than `pages`. Only GitHub's
action holds that token, and it never opens the site's files.

A pull request. A fork's: GitHub turns every write its copy asks for
into a read, and `id-token` has no read, so no copy of `ci.yml` gets
it `pages: write` or an OIDC token; and an environment limited to
`main` refuses its ref, `refs/pull/<n>/merge`, since a rule is
matched against the run's `GITHUB_REF`. What it can do is run its
code on GitHub's runner (SEC-026) and cancel a deploy of `main`
through a shared group (SEC-030). A branch of this repository, pushed
by someone with write access: its copy is not capped, so a copy that
drops the `if:` and asks for both rights gets them. With the
environment limited to the branch `main`, a job that names
`github-pages` fails before its first step. Whether Pages refuses a
job that names no environment is not settled here.
deploy-pages' README says the OIDC token's ref is checked by the
Pages API, and that protecting the environment is "not required" but
"highly recommended". So the bound is who may push to this
repository: today the owner alone. The session token of 0.40 is
planned without the workflows permission, which GitHub asks for any
push that changes a workflow, so a session could not write such a
copy. A re-run of an earlier run of `main` publishes that commit
again: someone with write access can roll back, but no one else can.

The artifact: the upload archives `dist/` with `tar --dereference
--hard-dereference`, leaving out every name that starts with a dot.
`dist/` held, as read that day: four pages, `site.css`, `shell.js`,
`tenses.js` and `sw.js`, each script with its map, four icons, the
manifest, and `.nojekyll`. The maps carry the paths under `src/` and
the names, with no source text (`sourcesContent: false`) and no path
of the machine. Nothing in them is not already in the public
repository. `.nojekyll` is left out, and a site deployed from an
artifact does not need it; the worker's list leaves dot-files out
too, so its install asks for nothing missing. Pages sends
`Access-Control-Allow-Origin: *` (seen on another Pages site), so any
site can read these files; they are public. `--dereference` matters
only for a link that someone puts into `dist/` after the build: the
build empties `dist/`, writes plain files, and ends by listing it,
which stops at a link (principle 12). What runs after that is the
test job's code (SEC-031).

Run: `git ls-remote --tags` of both actions and of `upload-artifact`
(lightweight tags, each action's `v5` on the commit pinned; the
nested pin is `upload-artifact`'s 7.0.0); GitHub's API, without
signing in,
for the organisation's repositories (one, Pages off), the
repository's environments (none) and its last runs; the response
headers of the site's address (404, from Pages, with Pages' own
policy) and of `pages.github.com`; a listing of `dist/` as it stood,
and its three source maps; and, in a scratch folder, the new tests'
regular expressions, copied, on `ci.yml` and nine variants.
Nothing went outward but reading.

Not checked: `npm test`, Vitest, Playwright and the build, not run
here, since a full run was going on (the main session's run is under
0.15 in [tasks-notes.md](tasks-notes.md)); any run of the deploy, or
of a pull request, on GitHub; whether Pages refuses a job that names
no environment; whether a fork's run joins a group of the base
repository; whether a cancelled deployment leaves the last one
served; this site's own headers, since it is not served yet; the
owner's settings; deploy-pages' bundle beyond the masking call;
`upload-artifact` 7.0.0's code.

For the owner, in this order, before the merge that first deploys
(pushing the branch and opening the pull request deploys nothing,
and can come first):

1. Settings, Pages: under "Build and deployment", "Source": "GitHub
   Actions". No custom domain.
2. Settings, Environments: open `github-pages` if GitHub made it,
   otherwise "New environment", `github-pages`, "Configure
   environment". In the "Deployment branches" dropdown choose
   "Selected branches and tags"; then "Add deployment branch or tag
   rule", "Ref type" "Branch", the name pattern `main`, "Add rule".
   No other rule: no tag, no wildcard, no `refs/pull/*/merge`. Not
   "Protected branches only": with no branch protection rule, which
   this repository does not have (it has a ruleset), every branch may
   deploy (whether GitHub counts the ruleset: to verify). Deselect
   "Allow administrators to bypass configured protection rules", then
   "Save protection rules". "Wait timer" off. "Required reviewers":
   D8, off for now; if on, the owner, with "Prevent self-review" off.
   No environment secret and no environment variable.
3. `security` then reads the environment through GitHub's API,
   without signing in, before the merge: `deployment_branch_policy`
   with `custom_branch_policies` true and `protected_branches` false,
   `can_admins_bypass` false, and one branch policy, `main`, of type
   `branch`.
4. After the first deploy: its log; every page at
   `https://visual-grammar.github.io/visual-grammar/`; the headers,
   for `X-Content-Type-Options` (SEC-022) and `Cache-Control` (T9);
   and the environment's deployments, each from `main`.

## The reading of 2026-12-14 (after 0.15)

What the first deploy left open, read from the record of 0.14 and
0.15 in [tasks-notes.md](tasks-notes.md) and checked against GitHub
and the public address. Nothing was pushed, set, re-run or posted.

Read: the logs of `main`'s run 49133594012, at `88b49dc`, and of
pull request #1's run 49132361990, as data, for the tokens, the
checkout, the installs, the upload and the deploy; `ci.yml` at
`88b49dc`; `src/sw.ts` and `src/sw-core.ts`, for how the worker asks
the network; deploy-pages' `src/internal/` at its pinned commit, for
what it does with a refusal. In GitHub's documentation: custom
workflows for Pages, the publishing source, and deploy-pages' README.

Run: GitHub's API without signing in, for the environment, its branch
policies, the runs, their jobs and artifacts, the deployments and
their statuses, and the pull requests. With `gh api`, reading only:
the Pages site; the secrets and variables of the environment, of the
repository and of the organisation shared with it; the Actions
permissions, the token's default, the allowed actions and the
approval of a fork's run; the rulesets; the collaborators, the
organisation's members, settings and installed apps; deploy keys.
`curl` of each of the 16 published files with its headers, of
`.nojekyll`, of a missing page, of the organisation's own Pages
address, and of the site over plain HTTP. In a scratch folder:
`88b49dc`, taken with `git archive` and built with the repository's
own build and tools, its files compared by SHA-256 with those
fetched; a search of the fetched files for `://`; and, in Playwright's
Chromium 160, Firefox 162 and WebKit 27.2, the two trials of SEC-022.
The scratch folder was removed.

What it showed: what the record of 0.15 says. Each job's token is
what the file asks for, the environment takes `main` alone with no
bypass, no secret exists, and the site is the build of its commit.
Two things the record does not say, neither against it: the run's
artifact is gone, since the upload keeps it a day
(`retention-days: 1`), so its size and id now stand only in the log;
and Pages' API still names a source branch, `main` at `/`, which a
site built by a workflow does not use. Each job's log also reports
"Cache mode: write"; no step saves or restores a cache (principle 5),
and SEC-027's allow-list is to keep it so. On every file:
`Cache-Control: max-age=600`, `Strict-Transport-Security:
max-age=31556952`, `Access-Control-Allow-Origin: *`; no
`X-Content-Type-Options`, no policy or framing header. HTTP answers
301 to HTTPS; `.nojekyll` answers 404.

Closed: SEC-011, SEC-015 and SEC-017. SEC-011's last two lines, in
[infra.md](infra.md) and `.claude/agents/contributions.md`, were
mended the same day, uncommitted, the second at the owner's word,
and read; `git grep` then found `npm install` only where it is
forbidden or described. Changed: SEC-007, SEC-022, SEC-026 (what
SEC-015 left), SEC-027, SEC-028 and SEC-031; T4, T6, T9, T10, T11,
T12 and T13; principles 5 and 11; D5 and D8. Opened: SEC-032, Low.

Not checked: whether Pages refuses a deploy from a job that names no
environment (SEC-026), which needs a push; whether a fork's run can
join a group of the base repository, and whether Pages keeps serving
the last deployment that finished (SEC-030); SEC-032 in a browser;
the public site by hand, offline, or on a phone (the main session
opened it in Chrome, 0.15); `npm test`, not run; the organisation's
settings beyond what the API shows; whether any service outside
GitHub trusts this repository's OIDC tokens.

Still open, for the owner: D5 (Q26), a setting, before 3.5; the PC's
Node (SEC-028); SEC-007, before any other Pages site in the
organisation. None of it holds back what is published today.

## The reading of 2026-12-18 (0.40)

Task 0.40, read on branch `task-0.40`, uncommitted, before it lands.
Nothing was pushed, set, approved or posted; no credential was read
or printed, and no `gh` command was run.

Read: the change to `tests/repo/repo.test.ts` (`git diff`), with
`walk` and `git` in `tests/helpers/repo.ts`; `.gitignore`;
`.claude/settings.json`; Q38 and Q39 in [questions.md](questions.md);
and, as they stood that day, the parts on the session token of
[infra.md](infra.md), [usage.md](usage.md) and decision #22 in
[design-decisions.md](design-decisions.md), which the main session
was writing. In Claude Code's documentation: the permission rules
(the wrappers it strips, leading assignments, what a rule does not
match, Read rules, the local settings file), the permission modes
(protected paths, auto mode) and the `env` setting. In GitHub's: the
review of pending deployments, and the permission a fine-grained
token needs for each endpoint.

Not read: `.claude/settings.local.json`, by the main session's rule;
known only by its size, 131 bytes, which fits `env.GH_TOKEN` alone.
The owner is to confirm it holds nothing else: a `hooks`,
`defaultMode` or `permissions` key there would apply to every session
in this folder. Taken from the main session and not seen by
`security`: `gh auth status`, what `gh auth git-credential` hands
git, the three 403s, the push of `task-0.40`, the refused push of a
workflow change, and the token's settings and expiry.

Run: GitHub's API without signing in, with neither variable set, for
the `github-pages` environment and its branch policies; the
repository's events, branches, tags, releases, issues, comments and
pull requests; its last runs, the review history and jobs of run
49389062169, and its deployments. `git branch -a` and `git log` here.

What it showed: the environment as D8 now reads; no deploy has yet
waited for approval; nothing new on GitHub since 2026-12-14 but
`task-0.40`, at `main`'s commit, left by the main session's push test
and to be deleted once 0.40 lands. The new tests do what they say,
with the gap in SEC-034.

The probe of D8 (planned, at the landing push): `POST
.../actions/runs/{id}/pending_deployments` with the token, before the
owner approves. It is sound if the token alone sends it (`gh auth
status` naming `GH_TOKEN` just before, in the same shell); if the
deploy job is waiting at that moment; if the body is whole:
`environment_ids` holding the id of `github-pages`, which a read
without signing in gives, since the token, without the Actions
permission, cannot list pending deployments; `state: approved`; a
comment that says it is a probe; and if the headers are kept
(`gh api -i`). Expected: 403 "Resource not accessible by personal
access token", with `X-Accepted-GitHub-Permissions` naming
`deployments=write`, where GitHub's table puts this endpoint. A 404 or
a 422 shows nothing and is not counted. Should it succeed, it approves
the very deploy the owner was about to approve, in the owner's name: a
loud failure that costs nothing more. It shows that this token, then,
cannot approve through REST. It does not show: GraphQL's
`approveDeployments`, to be tried the same way or left to verify; a
regenerated token, which GitHub says keeps its settings, so regenerate
first (SEC-033) and probe the token that stays; the owner's stored
login, which can approve, a classic token with `repo` held by a
reviewer (SEC-004); or what the owner reads before the click.

The owner's own commands. The `env` setting reaches "every session
and the subprocesses Claude Code starts from it", so a `! git push`
or `! gh …` the owner types in a session acts as the token (by the
documentation; not tried). That narrows what a slip there can do. A
push that changes `.github/workflows/` is refused, and goes from the
owner's own terminal; so do re-running a job, approving a deploy and
changing a setting, which need the browser or the owner's login.
GitHub names the owner for either credential, since a fine-grained
token acts as its user, so the history does not tell a session's push
from the owner's. `env -u GH_TOKEN git push`, which would push a
workflow from a session through the stored login, is the very way
round the token of SEC-018 (8).

Changed: the status above; the owner's tokens among the assets;
boundary 5; principles 4, 5, 7 and 8; principle 4's row of what the
tests hold; T4, T5, T13 and T14; SEC-004, narrowed; SEC-018, two ways
out added; SEC-026; D3 and D8. Opened: SEC-033, Medium, and SEC-034,
Low, closed later the same day.

In documents others own, not changed here: [infra.md](infra.md)
§ Hosting and decision #22 state as a fact that the token cannot
approve a deploy; until the probe it is to verify, as infra.md's own
§ Agent sessions and GitHub says.

Not checked: the probe, not yet possible; GraphQL; `npm test`, not
run (the new tests were read); the token's page and its settings;
whether the auto-mode classifier would stop `env -u GH_TOKEN`, which,
tried, would reach the stored login; whether Claude Code shows a
change to a file a session only read, as it did to one it made;
whether hooks and local connectors get the variable, as the
documentation's words imply; the organisation's audit log, and
whether it tells a token's acts from the owner's.

Later the same day the owner answered Q40, add the rules now, and
Q41, drop `delete_repo` now. Read: `.claude/settings.json` as the
main session changed it; `ignoredBy` in `tests/helpers/repo.ts`; and
the tests changed in `tests/repo/repo.test.ts` (`git diff`). Run:
the `git ls-files` command `ignoredBy` uses, which named the settings
file among the ignored; and, on made-up hits built from pieces, the
secret scan's mask and the e-mail pattern. Not run: the suite (the
main session's run of `tests/repo`: 128 passed); any rule, since
each would ask the owner. Changed: SEC-004, SEC-018 and SEC-033, by
the rules added and by Q41; principle 8; principle 4's row; T5.
Closed: SEC-034; the print path left in it, mended in the shared
`scan` the same day, read. Not yet seen: the
stored login without `delete_repo`.

Before 0.40 lands: the token regenerated and pasted with no session
open, and the landing done from a new session (SEC-033); the two
claims above marked to verify; at the landing push, the probe, then
the owner's approval of a commit the owner has read. Not holding it
back, each with its own step: `delete_repo` dropped and seen, and
whether the stored login leaves the PC, before Phase 3 (SEC-004);
the ways round the rules that no list names (SEC-018).

## The reading of 2026-12-18 (Q42, Q43)

The owner decided on 2026-12-18 that sessions may push task branches
and open pull requests without asking, watch CI, and merge into
`main` by a fast-forward push once their pull request's CI passes,
the deploy still waiting for the owner's click (Q42); and that
sessions decide small, reversible choices themselves, record each,
and ask only what is costly to undo (Q43). The main session wrote the
settings for Q42 for the owner to apply, since agents do not change
their own guard rails (principle 8). Read here before the owner
applies them. Nothing was applied, pushed or run against GitHub.

Read: the proposed file, rule by rule, against `.claude/settings.json`
as it stood; the test that holds the settings in
`tests/repo/repo.test.ts`; `ci.yml`'s triggers and the deploy job's
conditions; and, in Claude Code's documentation, how rules match
(wrappers, leading assignments, the order deny, ask, allow) and where
it reads each settings file (the shared one from the session's own
folder; on Windows the local one beside it). Run: a comparison of the
two files' rules, and the writing of a version of them, both in a
scratch folder outside the repository.

What the token bounds, whatever the rules say: no workflow, setting,
secret, release or deploy approval; `main` neither deleted nor
force-pushed (the ruleset). What Q42 changes is in SEC-035: pushes
public and permanent before any check, `main` moved on the session's
own word of green, the owner's click the one reading left, the
owner's login used unasked wherever the token is missing, and, from
Phase 3, all of it at a stranger's word. A pull request from a branch
of this repository runs `main`'s workflows, since the token cannot
change them: read-only, no deploy, its own concurrency group. SEC-026
(2) and SEC-030 stay as they were; SEC-026 (1), the run's green as
the branch's own claim, now applies to the sessions' own pull
requests.

Q43 changes no setting. Read with the principles, these stay costly
to undo and so are asked: a new tool or a new version (principle 11,
read by `security` before it is installed); a change to the guard
rails (principle 8); a risk accepted, which only the owner does, by
name; anything public in the project's name beyond what Q42 allows;
and a merge into `main`, which no one can take back from its history,
as Q42 states it and no further.

Changed: principle 8, T14, SEC-004 and SEC-018 ((9), sessions started
outside the root). Opened: SEC-035, Medium.

Before Q42 applies: SEC-035 (a) to (d), that is, a session without
the token cannot push with the owner's login; the repository's rules
pass before every push; the rules of `security`'s version; and the
test changed to hold them. Recommended with it: CI's `test` check
required on `main`, merge on green only where no rule-holding file
changed, and every deploy asked for with its comparison.

Later the same day the main session built (a), the hook
`tools/session-guard.ts`, wired into the shared settings at once;
wrote (b) and the three recommended habits into
[conventions.md](conventions.md) § 5 and the `land-task` skill;
and made the settings for the owner, `security`'s rules with the
hook, held by the repository test ((c), (d)). The ruleset became
Q44, open. Read: the script, the names of its 32 tests, the hook in
the shared settings, the settings for the owner against `security`'s
version (the same rules), the test of the settings, and the changes
to conventions.md and the skill. Run: the script's matcher on
fourteen commands: ten caught, two of them harmless false alarms (a
message that says "push", `echo GH`), and four that would reach
GitHub let through. Still due before Q42 applies, in
SEC-035: an ask for an edit of the guard, a longer list of the files
that hold the rules, and the owner's word on `disableAllHooks`.

Then all three were done, and read: the asks for the guard's file,
held by the repository test; `disableAllHooks` set nowhere that the
main session could read, and no room for it beside the token in the
project's local file; the list in conventions.md § 5 longer, short
of `tests/setup/`, the browser tests' fixture and `csp.spec.ts`,
`tools/serve.ts` and `tsconfig.base.json`. The shared settings in the
working copy are `security`'s rules with the hook and those asks.
Before this branch's pull request moves `main`, on the owner's word
since it changes files that hold the rules, nothing more is due from
SEC-035. What SEC-033 asked still holds: the session token
regenerated before the deploy is approved, then the probe of D8
while it waits.

Before Phase 3: a session that reads strangers' text works under the
asks of before Q42, or without a shell; `gh pr merge`, `gh pr
checkout` and `gh run download` asked in every session; a stranger's
pull request merged by the owner alone; the owner's stored login off
the PC, or accepted by name (SEC-004).

Not checked: any rule tried, since each would act or ask; how auto
mode's classifier treats a push to `main`; whether a ruleset's
required check lets a fast-forward push through; whether Claude
Code's own worktrees and subagents get the `env` setting; GitHub's
keeping of a pull request's refs, taken from its documentation.

## The reading of 2026-12-19 (0.47)

Decision #25 as the architect settled it (0.46) and the designer drew
it (0.48), read on branch `task-0.46`, uncommitted, before 0.49 to
0.51 build it. Nothing of it is built. Nothing was built, run in a
browser, pushed or posted.

Read: #25 in [design-decisions.md](design-decisions.md), by
`git diff`; the planned parts of [architecture.md](architecture.md)
§ The build, § The app and § What is kept on a reader's device;
[infra.md](infra.md) § The app; [design.md](design.md) § The release
and the refresh notice. Against them, as they stand: `src/sw.ts`,
`src/sw-core.ts`, `src/shell/main.ts`, `src/shell/store.ts`, the
store, the links and the registration in `src/shell/shell.ts`, the
manifest, `tools/build.ts`, `eslint.config.js`, the request check in
`tests/repo/repo.test.ts:250-253`, the list check in
`tests/site/dist.test.ts:184-188`, the fake requests of
`tests/unit/sw-core.test.ts`, `tests/e2e/offline.spec.ts`, and the
engines each spec runs in (`playwright.config.ts`,
`tests/e2e/shell.spec.ts:242`). `package.json` and the lock are
unchanged: #25 adds no tool.

Run: the Fetch Standard and Service Workers, as published on
2026-12-19, downloaded into a scratch folder and searched as text;
`grep` of the code above. Nothing else.

**The architect's claims, against the specifications.**

- A navigation copied with an init becomes a same-origin request:
  true. The `Request` constructor, "If init is not empty", sets mode
  "navigate" to "same-origin", unsets the reload- and
  history-navigation flags, sets the referrer to "client" and empties
  the referrer policy. The redirect mode stays the navigation's
  "manual", so a redirect comes back opaque, which a navigation may
  take. That every engine does so is the architect's own "to verify";
  the browser tests, as planned, cannot show it (SEC-038).
- `updateViaCache: 'imports'` already asks for `sw.js` past the
  browser's cache: true in effect. Update's fetch hook asks it
  `no-cache`, revalidated, whenever the mode is not "all"; `'none'`
  adds only imported scripts, of which `sw.js` has none.
- `update()` resolves before the new worker has installed: true.
  Install resolves the job once the worker is installing, so the wait
  of up to ten seconds is needed; a script identical byte for byte
  resolves with no new worker.
- `reload` holds through `cache.addAll`: true. It copies each request
  with no init.
- `release.json`, not answered by the worker, goes out `no-store`,
  "as if there is no HTTP cache at all": true for the browser.
  GitHub's own cache is outside every mode (0.52).
- Not claimed, and worth knowing: `getRegistration(root)` returns the
  registration with the longest scope that the root starts with. With
  none of the site's own, a worker over the whole origin, another
  site's (SEC-007), is the one Refresh would update.

**What the host learns** (SEC-036, Info). The check tells GitHub
nothing about a reader that a page view does not, but tells it when
a tab is open and in view, without the reader doing anything, at a
minute's grain; `no-cache` makes every page view a request. No
cookie, referrer, page address or identifier goes with the check,
and nothing goes to another host.

**The policy.** No change. `connect-src 'self'` allows the check and
Refresh's refetches, all of the site, from the published site, the
preview and the tests; from a folder nothing is fetched. `update()`
is the browser's own fetch of `sw.js`; the worker's requests are
under no page's policy, as before (SEC-019). If the site later moves
to a domain of its own (B.4), old shells ask an address that
redirects to another host: `redirect: 'error'` and the policy both
refuse it, so old shells fall silent rather than follow.

**A hostile or broken `release.json`** (SEC-037, Low). Only the
deploy writes it, and whoever can change it can change the shell, so
the check guards against a broken file and protects the old shells,
which read it for years. The design already shows nothing of it.
What it lacks: a size limit before parsing, exact patterns, nothing
of the file on the page as a rule, and `fetch` allowed in one module
of the shell rather than in the shell.

**The fifth key and other sites on the origin** (SEC-007). Another
Pages site could read it, learning that this reader closed the
notice of a given release, which the cache names nearly tell
already, and write it, hiding the floating notice for one release
while settings still offers Refresh. Bounded by the 40-hex check.
It is no identifier: the same value for everyone who closed that
release. Principle 6 now names it, planned.

**The worker.** T9: a reader online no longer waits on the host's
`max-age`, an open page is told, and Refresh fetches the new build;
the host's own cache is to verify at 0.52, and the notice coming back
after Refresh covers it. SEC-032 closes once 0.51 is built as
designed, with its unit test and SEC-038's fallback, and re-checked.
SEC-012 and SEC-007's scope were dated "with the next change to the
worker", which 0.51 is; `handles` must learn the scope anyway to
leave `release.json` alone, so they come in the same change.

**The extra requests.** Every answer of the worker becomes a
conditional request, every page view a few round trips, mostly "not
modified"; after each deploy every file comes whole once (its `ETag`
changing with each deploy: to verify, 0.52). A cost in speed on a
slow network and in what the host sees (SEC-036), not a way in.

**Refresh's refetches.** At most twenty addresses and ten seconds,
then `location.reload()` on the reader's press only, so nothing
loops. The addresses come from the page's own markup, which a page
controls, but a page could fetch them itself, and the policy refuses
any other host; through the worker the page's `reload` is turned to
`no-cache`, which reaches the host all the same. Nothing here gives a
hostile page more than it has.

Changed: the status above; boundary 10, new; principles 3, 6 and 10;
the rows of principles 1 and 6 in what the tests hold; T9 and T11;
T15, new; SEC-007, SEC-012 and SEC-032. Opened: SEC-036, Info;
SEC-037 and SEC-038, Low. Closed: none.

**Must come with the build**, each small:

1. The worker neither keeps nor answers `release.json`: left off the
   list by `tools/build.ts` (today's `offlineFiles` would keep it),
   with a built-site test naming it; refused by `handles` in
   `src/sw-core.ts`, which in the same change answers only under its
   scope (SEC-007) and keeps copies of listed files only (SEC-012),
   with unit tests. 0.49 and 0.51.
2. In `src/sw-core.ts`, a request that cannot be copied with
   `no-cache` falls back to `req`, never to the kept copy; "online, a
   reader always gets the newest page" runs in Firefox too
   (`tests/e2e/offline.spec.ts`, `playwright.config.ts`); Safari by
   hand at 0.52 (SEC-038). 0.51.
3. The shell's check of `release.json` and of the fifth key, as
   SEC-037 lists it, with `fetch` allowed in that one module
   (`eslint.config.js`, `tests/repo/repo.test.ts:252`). 0.51.

Each of these changes a file that holds the rules, so its pull
request waits for the owner's word ([conventions.md](conventions.md)
§ 5).

Later, none holding a task back: a check on return to view only after
ten minutes (SEC-036); a unit test of the release request's options
(SEC-036); Refresh's refetch limited to addresses under the site's
root, without credentials or referrer; Refresh updating a
registration only when its scope is the site's root and its worker
the site's `sw.js` (SEC-009); the worker raising only `default` and
`force-cache` to `no-cache`, leaving a `no-store` or `reload` request
as asked; the check aborted after ten seconds, never two at once;
`startShell` holding the release it is given to the build's patterns,
with a DOM test of hostile strings; at 0.52, the published
`release.json`'s headers read, and that it comes with no redirect;
B.4 to say that old shells fall silent under a new domain.

Not checked: any browser, so every claim above is from the
specifications and the code, not tried; the Referrer Policy
specification, for the referrer of the worker's copies; Safari;
GitHub's cache and what GitHub keeps of its requests; the code of
0.49 to 0.51, not written.

## The reading of 2026-12-19 (0.50, 0.51)

The release in settings (0.50) and the check, the notice and the
worker's change (0.51), read on branch `task-0.46`, uncommitted,
against what SEC-032, SEC-036, SEC-037 and SEC-038 asked. Nothing
was committed, pushed or posted.

Read: `git diff` of `src/shell/shell.ts`, `store.ts`, `css.ts`,
`panes.ts`, `src/sw-core.ts`, `src/sw.ts`, `tools/build.ts`,
`eslint.config.js`, `playwright.config.ts`, `tests/repo/repo.test.ts`,
`tests/site/dist.test.ts`, `tests/unit/sw-core.test.ts`,
`tests/unit/tools.test.ts`, `tests/e2e/offline.spec.ts`; whole, the
new `src/shell/release.ts`, `src/shell/version.ts`,
`tests/unit/release.test.ts`, `tests/e2e/releases.ts`, and the first
105 lines of `tests/e2e/release.spec.ts`; in `tests/dom/shell.test.ts`
the release's tests named above; [architecture.md](architecture.md)
§ The app and § What is kept on a reader's device, and
[infra.md](infra.md) § The app, on the memory cache. `package.json`
and the lock are unchanged; `fast-check` was there before.

Run: a scratch script outside the repository that imports
`src/sw-core.ts` and `src/shell/release.ts` under Node and tries
`handles`, `keptAt`, `parseRelease` and `readCapped` on hostile
input; `/\bfetch\b/` on an import of `refetch`. Not run: the suite,
which the main session is running, nor any browser; so every test
named above was read, not seen to pass.

**Met.** SEC-032, SEC-037 and SEC-038, point by point, closed with
their evidence; SEC-036's unit test; SEC-007's scope and SEC-012's
list, built in the same change, each with what it leaves.

**The memory cache.** `frontend` reports that within one tab
Chromium reuses a shell script still fresh in its memory cache
without asking the worker, so a page opened there within the host's
ten minutes runs the shell of the build before; Refresh mends it.
Weighed, not tried: no finding. It is T9's delay, narrowed to one
tab, one engine and ten minutes; the old shell's own check finds the
new commit and offers Refresh; and it gives an attacker nothing,
since only the deploy writes either build. Written into T9, and as
what SEC-032 leaves.

**The import.** A page module may import `src/shell/release.ts`,
and its `askRelease` and `refetch` make requests that neither word
list sees. The policy bounds them to the site's own host, as it
bounds `new Image`: SEC-010's class, added to its list for 3.6.

**Of the later list of 2026-12-19 (0.47).** Done: the unit test of
the request's options; Refresh's refetch only under the site's root,
with no referrer; Refresh updating only a registration whose scope
is the root; the check aborted after ten seconds, never two at once.
Not done, none holding 0.51 back: the ten-minute floor on return to
view (SEC-036); Refresh checking that the registration's worker is
the site's `sw.js` (SEC-009); the worker turning only `default` and
`force-cache` to `no-cache` (it turns all, Refresh's `reload`
included, which costs nothing known); `startShell` holding its
release to the patterns, which reaches the page only as text; at
0.52, `release.json`'s published headers and that it comes with no
redirect, and Safari (SEC-038).

Changed: the status above; boundary 10; principles 3, 6 and 10; the
rows of principles 1, 6 and 10 in what the tests hold; T9, T11, T15;
SEC-007, SEC-010, SEC-012 and SEC-036. Opened: none. Closed: SEC-032,
SEC-037 and SEC-038.

Not checked: any browser, so the memory cache, Firefox's run of the
worker and the e2e tests are the main session's word; Safari;
GitHub's cache; the rest of `tests/e2e/release.spec.ts`, the screen
shots, and the CSS of the notice, read only for addresses (none).

## The reading of 2026-12-20 (0.55)

The worker's wait for the network (0.55), read on branch
`task-0.55-fix` in its own worktree, uncommitted, against principle
10, T9, SEC-007, SEC-012, SEC-032 and SEC-038, #25 and
[architecture.md](architecture.md) § The app. Nothing was committed,
pushed or posted, and nothing changed but this file.

Read: `git diff` of `src/sw-core.ts`, `tests/unit/sw-core.test.ts`
and `tests/e2e/offline.spec.ts`, and each of them whole, with
`src/sw.ts`; the registration (`src/shell/shell.ts:119`); the check's
limits in `src/shell/release.ts`; the engines in
`playwright.config.ts`; #13 and #25, its paragraph on the wait
included, in [design-decisions.md](design-decisions.md);
[architecture.md](architecture.md) § The app, the offline row of
[testing.md](testing.md), and 0.55 in
[tasks-notes.md](tasks-notes.md), as the main session has them,
uncommitted. `package.json` and the lock are unchanged: no tool.

Run:
- A scratch script outside the repository that imports the changed
  `src/sw-core.ts` under Node 26.14.0 and calls `respond()` with
  Node's own `Request`, `Response` and `AbortController`, a fake
  store, and a network that honours the request's signal: a page
  that gave up before; one that gives up during the wait, with no
  copy; a network that never answers, with a copy; a `Request` the
  constructor refuses (a `Proxy`), never answered; a store whose
  `open` never settles, the network answering at 5 s; an answer in
  time; the options of the request sent; an entry not on the list,
  asked with the network silent. The same script against the
  committed `sw-core.ts`, and against a scratch copy with the one
  line SEC-039 (3) asks for.
- `tests/unit/sw-core.test.ts` alone, by Vitest with a configuration
  in the scratch folder that has no global setup, so that no build
  was written into the shared tree: 28 passed.
- The Service Workers specification, downloaded into the scratch
  folder and searched as text for Handle Fetch.

Not run: the suite, any browser; the browser test of the wait was
read, not run (`frontend`'s run: Vitest 847 passed, Playwright 402,
[tasks-notes.md](tasks-notes.md) 0.55).

**Someone who can delay the host** gains nothing. What the wait
serves is the worker's own cache, which they cannot choose; cutting
the line already gave the same copy, through the offline path; and
within one connection to the host they cannot tell `release.json`
from a page to let one through. If anything, delay pins a reader to
an old worker less well than cutting: the browser's own fetch of
`sw.js`, which no worker answers, still gets through.

**Stale files after a deploy** (SEC-039 (1), D9). By the
specification, every navigation the worker handles starts a check
for a new `sw.js` (Handle Fetch's "shouldSoftUpdate"), past the
browser's cache (`updateViaCache: 'none'`); the new worker keeps its
whole list with `reload`, skips waiting, claims the pages and drops
the old cache. Until then a slow request gets the old worker's copy,
and the background copy of each fresh answer puts the new build's
files into the old cache, so builds mix. The release check
(`release.json`, which the worker never answers, given up after ten
seconds) compares the running shell's commit alone. A stale shell
floats Refresh: `update()` brings the new worker, and Refresh's
refetches, which go through the old worker if it is still there, may
be answered from its copy again, after which the notice shows again
(#25, step (5)); nothing loops. A stale page beside a new shell is
offered nothing.

**The abort and the signal.** Nothing leaks: the timer is cleared on
both paths, the network's rejection is caught (no unhandled
rejection in any trial), and the listener on `req.signal` is `once`
and lives with the request. One request per answer, `no-cache`, with
the page's credentials, mode, redirect and headers, and its referrer
reset to the client's as before (SEC-036). The page's cancel is
followed when it comes during the wait (unit test; tried) and lost
when it came before (SEC-039 (3)). No request passes `no-cache` but
SEC-038's, whose late answer the wait cannot stop and does not keep.

**The match** (SEC-012). The same `ignoreSearch` lookup in the same
cache as offline: the root and the listed files, without query, and
nothing else unless a script of the origin put it there (SEC-039
(2)).

**`release.json`** stays unhandled: `handles` and its unit test are
unchanged, and the wait never sees it.

Noted for `frontend`, none a way in:
- Past the wait, `respond` waits on the store before it looks at the
  network again, so a store that never settles holds an answer the
  network gave (tried: the network at 5 s, still no answer at 9 s);
  before 0.55 the store was read only once the network had failed.
  Racing the copy's lookup with the network's answer would end it.
- An old worker still answering after the new one dropped its cache
  makes that cache again, empty, when it opens it, as its background
  copy already could: a `vg-` cache no worker reads, dropped at the
  next activation.
- The unit test of SEC-038's fallback now reaches it at `req.signal`,
  its request having none; a request with a signal whose copy the
  constructor refuses, as tried here, would hold the engine's path.

Changed: the status above; principle 10; the row of principle 10 in
what the tests hold; T9; SEC-007, SEC-012 and SEC-038; D9, new.
Opened: SEC-039, Low. Closed: none.

**Before 0.55 goes out:** SEC-039 (3), the one line with its unit
test, in the same change. D9 is the owner's and can follow; until it
is answered, the accepted risks do not cover the wait. This file
holds the rules ([conventions.md](conventions.md) § 5), so the pull
request that carries it waits for the owner's word. Nothing Critical
or High.

Not checked: any browser, so whether Chromium, Firefox and Safari
abort a fetch event's request when the page gives up, run the wait
as the unit tests do, and start the update check on a navigation
answered from the copy, is the specification's and `frontend`'s word;
Linux; GitHub's cache.
