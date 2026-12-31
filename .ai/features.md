# Features

What the site does, and which topic exists in which language. A row
moves only with a ticked task ([tasks.md](tasks.md)). Status: **built**
(on the owner's PC), **published** (at the public address),
**planned**.

## The site

| Feature | Status | Task | Note |
|---|---|---|---|
| Home page: the aim, and the languages | built 2026-12-12 | 0.3, 0.21 | Drawn from the site map |
| Language search on the home page | built 2026-12-12 | 0.21 | Appears from nine languages; tried with the threshold lowered |
| A page per language listing its topics | built 2026-12-12 | 0.3 | English, Arabic |
| Top bar with the path, theme and settings | built 2026-12-12 | 0.19 | On every page |
| Left pane: a language's topics | built 2026-12-12 | 0.3, 0.19 | Open or compact, the current page marked with a bar; a drawer below 1280 px; design reviewed 2026-12-19 (0.23) |
| Right pane: the page's sub-topics | built 2026-12-12 | 0.19 | Open, compact or hidden; read from the page's headings; marks the current one; the compact rail's targets 24 px tall, design reviewed 2026-12-19 (0.23) |
| Planned topics shown as planned | built 2026-12-12 | 0.3 | A topic without an `href` |
| Theme: system, light, dark, remembered | built 2026-12-12 | 0.3, 0.20 | |
| Colour tones for the top bar and left pane | built 2026-12-12 | 0.20 | Six, and Plain; text contrast worked out by a unit test and measured from the pixels on 2026-12-19, lowest 6.73:1 on a tone (0.23) |
| Installable app | built 2026-12-12 | 0.21 | Chrome on the PC offered to install it; installed by the owner on a desktop and an iPhone, 2026-12-25 (0.24) |
| Offline copy | built 2026-12-12 | 0.21, 0.31 | A browser test reads every page with the network off, in Chromium; read offline in the installed app on a desktop and an iPhone by the owner, 2026-12-25 (0.24) |
| Works with no server, from a folder | built 2026-12-12 | 0.8, 0.31 | The built `dist/`, not `src/`; a browser test opens it from disk in Chromium |
| Right-to-left layout of the shell | planned | 2.4 | |
| Written in strict TypeScript, built into `dist/` | built 2026-12-12 | 0.27 to 0.29 | The shell, the site map, the worker, the tenses page, the tools |
| One command runs every check | built 2026-12-12 | 0.11, 0.38 | `npm test`; passes from start to end on the owner's PC, and in CI on GitHub since 2026-12-13 (0.14). See [testing.md](testing.md) |
| Unit, property, DOM, built-site and repository tests | built 2026-12-12 | 0.30, 0.37 | Coverage floor 94% of statements and branches, 96% of functions, 94% of lines |
| Browser tests in three engines and at phone size | built 2026-12-12 | 0.31, 0.35, 0.36 | Behaviour, offline, from a folder, accessibility rules; screenshots kept for Windows; none failed over three runs of the whole suite |
| Inputs checked against their first commit | built 2026-12-12 | 0.34 | A repository test; fails on a shallow clone, so CI fetches the whole history |
| CI | built 2026-12-13 | 0.14 | `npm test` on GitHub's Ubuntu for every push to `main` and every pull request, both seen 2026-12-13 |
| Public address | built 2026-12-13 | 0.15 | https://visual-grammar.github.io/visual-grammar/, deployed by CI for each push to `main` that passes, once the owner approves it (since 2026-12-18, Q39); every page opened there in Chrome |
| Session token | built 2026-12-18 | 0.40 | Sessions reach GitHub with a fine-grained token for this repository only, from the ignored `.claude/settings.local.json`; refused secrets, settings and workflow changes |
| "Contribute" links | planned | 0.13 | Appear when the site map's `repo` is set |
| Topic template | built 2026-12-31 | 1.9 | One shared style file (#26) and [topic-template.md](topic-template.md), every file of a page and what goes in it; a test compares its head with every topic page's |
| Licence files | built 2026-12-12 | 0.25 | MIT in `LICENSE`, CC BY-SA 4.0 in `LICENSE-CONTENT` |
| `CONTRIBUTING.md`, templates, the licences said on the site | planned | 3.1 to 3.4 | |
| The release's number and build in settings | built 2026-12-19 | 0.49, 0.50, 0.53 | #25; a number raised by hand, and the commit; "Up to date" or "A new version is ready" with Refresh; 0.1.0 since 2026-12-19, raised when the owner says ([conventions.md](conventions.md) § 5) |
| A refresh button when a newer release is live | built 2026-12-19 | 0.46 to 0.48, 0.51, 0.52 | #25; asked as the page opens, back in view and hourly; stays until pressed or closed; tried with two builds served on the PC, and at the public address in Chrome on 2026-12-19, and in the installed app by the owner on 2026-12-25 (0.52) |
| Search across topics | backlog | B.1 | |

## The topics

Each cell is the page's state as [content.md](content.md) § States
defines it: planned, briefed, drawn, reviewed, published.

| Topic | English | Arabic |
|---|---|---|
| Tenses | published; reviewed 2026-12-27, when the owner read it, and that version live the same day. Drawn 2026-12-12, before any brief; briefed after it and reviewed by the linguist 2026-12-19; the review's fixes built 2026-12-20 (1.2), its grid drawn (Q51); its overview the timeline alone since 2026-12-19, two views close to another's chart removed (Q47) | planned (2.5 to 2.8) |
| Prepositions | published 2026-12-27: drawn (1.7), reviewed by the linguist and read by the owner the same day (1.8) | planned (2.9 to 2.12) |
| Quantity | published 2026-12-31: drawn that day (1.12), from its brief of the same day (1.10); reviewed twice by the linguist that day, no open finding, and read by the owner the same day, so reviewed; published the same day (1.13) | planned (2.13 to 2.16) |
| Conjunctions | published 2026-12-31: drawn that day (1.16), from its brief of the same day (1.14); reviewed twice by the linguist that day, no open finding, and read by the owner the same day, so reviewed; published the same day (1.17) | planned (2.17 to 2.20) |
