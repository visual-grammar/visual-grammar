# Security

Assets, trust boundaries, threats, principles and the findings
register. Owned by `security`, which writes nothing else. Status as of
2026-12-12: a **first version by the main session**, written from
reading the code that exists, and brought in line the same day with
the move to TypeScript, a build and tests (decisions #18 to #20). The
security agent has not reviewed the site or this file (0.12), and the
owner has not agreed the model.

## What is protected

| Asset | Why it matters |
|---|---|
| The readers | A page runs script in their browser. Some of them may be children |
| The site's origin | Everything served from it can read and write what the origin stores, and speaks in the project's name |
| The repository and its history | The site is built from it; a bad commit is a bad publication |
| The build | What the tools write into `dist/` is what readers get; the tools run with the rights of whoever builds |
| The owner's GitHub account and tokens | They can change everything else |
| The contributors' trust | Their work is credited and not altered silently |
| The truth of what is shown | A reference that is wrong is harm of a quieter kind; [content.md](content.md) guards it |

## Trust boundaries

1. **A contributed page is code from a stranger** that will run in
   every reader's browser on the site's origin, beside every other
   page. This is the main boundary.
2. **The site map** is data that the shell turns into the menus of
   every page.
3. **Anything from another host**: a script, font, image, style or
   request would let a third party change or watch the site.
4. **CI on a pull request** runs with whatever the workflow grants,
   on code the contributor controls.
5. **An agent session** on the owner's PC can run commands and reach
   GitHub with the owner's credentials.
6. **The service worker** sits between every page and the network for
   the whole origin, and keeps copies that outlive a visit.
7. **The tools.** Twelve packages, and everything they depend on in
   turn, are installed from the npm registry to build and test the
   site (decision #18). Their code runs on the machine that builds,
   with that person's rights, and later in CI. One of them, the
   bundler, writes every script a reader runs. None of their own code
   is meant to reach a reader.

## Principles

1. **Nothing loads from another host at run time.** No CDN, font
   service, analytics, embed or remote image. A page, script or style
   that names another host is not merged (decision #4). The tools
   that build and test the site are another matter: they come from a
   registry onto the builder's machine and never into a reader's
   browser. Principle 11 is theirs.
2. **Contributed script is read, line by line, before it is merged.**
   It is read as source, the TypeScript under `src/`; the minified
   file in `dist/` is not what is reviewed. A page needs script only
   to draw and to switch views. Script that reads or writes
   `localStorage`, registers a service worker, touches
   `document.cookie`, builds a request, opens a window, or writes
   outside its own page is refused.
3. **Data is put on the page as text.** The shell sets the site map's
   strings with `textContent`; the only markup it builds from a
   string is its own constant icons.
4. **No secret is in the repository**, and the site needs none.
5. **CI gives a pull request nothing**: read-only, no secret, no
   `pull_request_target` on a contributor's code; actions pinned by
   commit (planned, 0.14, 3.5). The job that deploys `dist/` is the
   only one with the right to publish, and runs for `main` alone
   (planned, 0.15).
6. **The site keeps only display choices** on a reader's device:
   the theme, the tone and the state of the two panes, and an offline
   copy of its own files. No cookie, no identifier, no form.
7. **Nothing outward without the owner's word**: no push, no
   publication, no change to a repository's settings.
8. **Agents do not change their own guard rails.**
   `.claude/settings.json` asks before a push and before an edit to
   an input; changing it is the owner's.
9. **Nothing about the owner's own devices or network is written into
   the repository**: no host name, address, account or path outside
   it. The owner said so on 2026-12-12; one passage of the third
   input was left out for this reason (Q16).
10. **One service worker, the site's own.** `sw.js`, built from
    `src/sw.ts` and `src/sw-core.ts`, handles only the site's own
    `GET` requests, network first. It reads and writes only the cache
    of its own build, and deletes only older caches whose name starts
    with `vg-`. No page registers another worker.
11. **Tools are few, pinned, and kept out of the site.** Every tool
    is a dev dependency at an exact version, with a lock file; the
    package has no run-time dependency. A new tool, or a new version
    of one, is a decision for the architect and a reading for
    `security` before it is installed.

## What the tests hold

Since 2026-12-12 several principles are held by tests, run by
`npm test` ([testing.md](testing.md)). A passing run is not a review:
0.12 stands.

| Principle | Held by |
|---|---|
| 1, nothing from another host | The built-site tests: no file of `dist/` names another host. The browser tests: no page makes a request that leaves the site. The linter and a repository test: no `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` under `src/`, and no `fetch` outside the worker |
| 2, what a page's script may do | In part. The linter and a repository test refuse `eval`, `document.cookie`, `document.write`, storage outside the shell's store and a worker registered outside the shell. The built-site tests refuse an inline script or handler. Reading the script stays a person's work |
| 3, data as text | A DOM test: text from the site map is never taken as markup |
| 4, no secret | A repository test, by pattern: no key, token or written-out password. A pattern finds only what it knows |
| 6, only display choices | DOM and browser tests: no cookie, and nothing in storage beyond the four keys |
| 9, nothing of the owner's devices or network | A repository test: no private address, local machine name, personal path or e-mail in any file. A built-site test: no path of the building machine in `dist/` |
| 10, one worker | Unit tests: the worker answers only this site's own `GET` requests, never serves from another site's cache, and drops only earlier `vg-` caches |
| 11, the tools | A repository test: every tool at an exact version, no run-time dependency. The built-site tests: size budgets, so that code arriving unasked would show |

The preview server (`tools/serve.ts`) listens on the local address
only and serves nothing outside `dist/`; unit tests hold both: the
address `listenLocal` uses, that no tool starts a server another way,
and every path that would lead outside the folder.

## Threats

| # | Threat | Today | Answer |
|---|---|---|---|
| T1 | A contributed page carries script that steals, tracks, mines or redirects | Not possible yet: no contributors | Principle 2; the review order in [contributing.md](contributing.md); the tests above, extended to the whole contract (3.6) |
| T2 | A page loads a third-party resource that later changes | No page does: the built-site and browser tests hold it | Principle 1; the tests |
| T3 | A string in the site map is rendered as markup | The shell uses `textContent`; a DOM test holds it | Principle 3; the test; review |
| T4 | A workflow leaks a token or lets a fork write | No workflow exists | Principle 5 |
| T5 | The owner's account or a token is taken | Outside the repository | The owner's: two-factor sign-in, a token limited to this repository for sessions (to decide, 0.12) |
| T6 | A look-alike of the site is published elsewhere | Nothing is published | Out of reach; the licence and the name are the only handles |
| T7 | A contribution copies protected material | The research images are other people's work | They stay out of git (#16) and out of `dist/` (the build skips them; a test holds it); originality is a review step |
| T9 | A bad file, once cached, keeps being served | The worker asks the network first and serves a copy only when the network fails | Principle 10; every build has a new cache name, and the worker drops the older copies when it takes over |
| T8 | A wrong rule is shown as fact | The tenses page is not reviewed | Decision #10; [content.md](content.md) |
| T10 | A tool package, or one it depends on, is taken over or replaced: it changes the built site, or runs code on the builder's machine or in CI | Limited by: exact versions and a lock file; no dependency shipped to readers; the built site tested for other hosts and for its size; on the owner's PC npm did not run the packages' install scripts, and the build worked without them. Not limited: a tool still runs with the builder's rights whenever it is used, and nobody here has read the tools' code | Principle 11; `npm ci` in CI, which installs the lock file and nothing else (planned, 0.14); a reading of every change of version before it is installed (planned; 0.12 says how); whether CI can keep install scripts off (to verify, 0.14) |

## Accepted risks

None yet. The owner accepts a risk by name; it is then listed here
with the date.

## Findings

Severity: Critical, High, Medium, Low, Info. A finding is never
deleted; it is closed with the date and how.

| # | Date | Severity | Finding | State |
|---|---|---|---|---|
| SEC-001 | 2026-12-12 | Info | The tenses page builds its markup with `innerHTML` from data constants of its own. Safe while the data is the page's; it becomes a way in if that data ever comes from outside. Since the move to TypeScript the same day the data is `src/english/tenses/data.ts`, the strings are built in `markup.ts` and set in `page.ts`, and a unit test holds the markup inside the data to a small closed set | Open; a rule for topic pages is due with the template (1.9) |
| SEC-002 | 2026-12-12 | Low | No content security policy. GitHub Pages sets no headers; a `<meta>` policy could still forbid every other host. When found, pages used inline script and style, so it would not have stopped injected inline script. Since the same day no page carries an inline script or handler (a built-site test holds it), so a policy that refuses inline script has become possible; pages still carry inline style | Open; to weigh in 0.12 |
| SEC-003 | 2026-12-12 | Low | `src/english/topics-research/` (first `english/topics-research/`) holds other people's images inside the folder that will become the repository | `.gitignore` excludes it since 2026-12-12; decision #16 keeps it on the PC; the build never copies it. Closes when the first commit shows git ignoring it (0.10) |
| SEC-005 | 2026-12-12 | Low | The service worker and the offline copy were added without a security review. To check: what a cached copy of a since-fixed page can still do offline. Changed the same day, with the build: the shell no longer writes to the cache, so the earlier question of which addresses it copied is gone; the worker keeps the build's own list of files at install, reads only its own cache, deletes only older `vg-` caches, and answers a page it never kept, asked for offline, with a redirect to the home page. Still to check: that redirect, and the list the build gives the worker | Open; 0.12 |
| SEC-004 | 2026-12-12 | Info | Agent sessions on this PC would reach GitHub with the owner's own credentials | Open; to decide in 0.12, before 0.13 |
