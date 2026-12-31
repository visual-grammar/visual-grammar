# CLAUDE.md

Guidance for Claude Code working in this repository.

## What this is

**Visual Grammar**: a static website, to be hosted on GitHub Pages,
that shows the grammar of spoken languages as pictures: tenses,
prepositions, quantity, conjunctions. It is a graphical reference for
people who understand a thing more easily once it is drawn, for case
studies and questions of usage. It is not a course. English and Arabic
come first; other languages come from contributors. Built by the agent
team in `.claude/agents/`.

**This file is the short version and stays short.** Detail lives in
`.ai/`.

## Where things stand

2026-12-31: **Phase 1** (English), with Phase 0's last items. The site
has a home page, an English and an Arabic language page, the four
English topic pages (tenses, prepositions, quantity, conjunctions) and
the shell around them: a top bar with settings, a left pane of topics, a
right pane of the page's sub-topics, both able to fold, themes and
colour tones, and an installable app with an offline copy. Everything
that runs is strict TypeScript under `src/`, built into `dist/` (#18,
#19). `npm test` passes from start to end (0.38), with a coverage floor
and screenshots for Windows (#20). The licence files name Ramy Ezzat
(0.25). The repository is public at `visual-grammar/visual-grammar` on
GitHub since 2026-12-12 (0.13), pushed by the owner; the site is
published at https://visual-grammar.github.io/visual-grammar/ by CI for
every push to `main` that passes, once the owner approves it (0.15,
Q39). The security review is done and the threat model agreed (0.12);
the build and the preview refuse links and other hosts (0.42); the ask
rules cover every shell tool (0.41); every page carries a content
security policy the browsers are tested to obey (0.43); the build loads
no file from outside `src/` into a script (0.44). CI passes on GitHub
for every push to `main` and every pull request (0.14). Sessions reach
GitHub with a fine-grained token for this repository only, `GH_TOKEN` in
the ignored `.claude/settings.local.json`; it cannot push a workflow
change, and every deploy waits for the owner's approval (0.40, #22).
Settings shows the release, stamped by the build into `release.json`,
and a page offers Refresh when the site serves another build (input-006,
#25; 0.49 to 0.51, 2026-12-19); the number is 0.1.0, raised when the
owner says (0.53); seen at the public address in Chrome, and in the app
installed on a desktop and an iPhone (0.52, 0.24). Sessions push their
branches, open a pull request and move `main` once its CI passes, behind
a guard that refuses a push without the token (0.54, Q42); small choices
are decided and written down (Q43). The designer reviewed the shell and
its eight findings were fixed (0.23). The tenses page has a brief and
the linguist's review (1.1); two overview views close to another's chart
came off it (Q47); the review's fixes are built and looked at again,
with drawings in its grid (1.2, Q51); the owner has read it, so it is
reviewed (2026-12-27). The worker answers from its copy when the network
has not begun within four seconds (0.55, Q52). The colours were measured
and mended (1.3). The prepositions page is built, reviewed and read by
the owner; it and the changed tenses page are published (1.5 to 1.8).
The keyboard's faults and the printed page are mended and published, and
the owner heard the pages with VoiceOver (1.4). Topic pages share one
style file and a new one has its template (1.9,
#26). A page can start no worker but the site's own (1.19, Q59).
Quantity and Conjunctions are built (1.12, 1.16), reviewed and read by
the owner (1.13, 1.17); drawings suit the computer's contrast mode
(1.21). All four are live, so Phase 1 is done (1.18). Next: Phase 2,
Arabic, from Q9 and Q10 (2.1); 0.40 and 0.54 end once the token is
regenerated. See `.ai/plan.md`.

## Read these before changing anything

| Question | Doc |
|---|---|
| The rules of work | `.ai/conventions.md` |
| What was asked for | `.ai/inputs/` |
| What are we building, in what order? | `.ai/plan.md`, `.ai/tasks.md` |
| What is open for the owner? (read the Answer column before asking) | `.ai/questions.md` |
| How was a task proved? | `.ai/tasks-notes.md` |
| How does it fit together? What must a topic page keep? | `.ai/architecture.md` |
| What is tested, how, and what no test shows? | `.ai/testing.md` |
| Why is it like this? | `.ai/design-decisions.md` |
| How it looks: tokens, the shell, the tones, the drawings | `.ai/design.md` |
| What a page says and how it is checked | `.ai/content.md`, `.ai/languages/` |
| How others contribute | `.ai/contributing.md` |
| Threats, principles, findings | `.ai/security.md` |
| Hosting, the build, the app, how to run things | `.ai/infra.md`, `.ai/usage.md` |
| What goes into each file of a new topic page? | `.ai/topic-template.md` |
| Which feature and which topic is built? | `.ai/features.md` |

## Non-negotiables

1. **Files in `.ai/inputs/` are never changed.** They are the owner's
   requests as given and the first source of truth. A new request is a
   new numbered file (`/new-input`); the plan and tasks derive from
   them.
2. **Ask what is costly to undo, directly, with recommended options**
   (`/ask`). Architecture, what a page claims about a language, scope,
   anything outward or hard to reverse goes to the owner before it is
   built on. A small, reversible choice is made, with its reason
   written in `.ai/tasks-notes.md` under the task, for the owner to
   overturn (Q43). Check `.ai/questions.md` first.
3. **`.ai/tasks.md` holds only tasks.** One line each. Evidence, dates
   and notes go in `.ai/tasks-notes.md`. A box is ticked on evidence.
4. **The rest of `.ai/` tells the truth.** Unbuilt is **(planned)**;
   an unproved claim is **(to verify)**; text no owner or linguist has
   read is **(unreviewed)**. Dates are absolute.
5. **Nothing from another host.** No page, script or style loads or
   calls anything outside the site: no CDN, font, analytics or embed.
   Nothing a reader's browser runs comes from a package: every
   dependency is a tool, pinned to an exact version.
6. **A topic page keeps the contract** in `.ai/architecture.md`: a
   page and its typed script, with their tests. The shell is the
   only shared script, `src/assets/topic.css` the only shared style.
7. **A reference, not a course.** A page shows how a language works;
   what it says comes from that language's linguist's brief, and no
   page is called reviewed without the linguist and a human who knows
   the language (decision #10).
8. **Nothing is copied.** Other people's charts are for looking at
   only; `topics-research/` folders stay out of git.
9. **Nothing about the owner's own devices or network enters the
   repository**: no host name, address, account or outside path.
10. **Only a task's own way to `main` goes outward unasked** (Q42).
    Work is committed on a branch once its checks pass; the session
    pushes the branch, opens a pull request, and once that pull
    request's CI passes, fast-forwards `main` and pushes it. Every
    deploy waits for the owner's approval (Q39). Anything else
    outward needs the owner's word: a repository setting, a workflow
    change, a tag, a comment or issue, a deleted branch, anything
    outside GitHub.
11. **Strict TypeScript, and a test with every change to behaviour.**
    No `any`, no suppressed error, no skipped test, no lowered
    coverage floor to let a change in. `dist/` is never edited or
    committed.

## Commands

```
npm ci --ignore-scripts   # once; Node 24 or later
npm run preview        # build, then serve dist/ at http://127.0.0.1:8765/
npm run dev            # the same, rebuilding when src/ changes
npm run build          # src/ -> dist/
npm test               # types, lint, unit and DOM and site and repository tests, browsers
npm run typecheck      # or: lint, test:unit, test:e2e, each alone
npm run test:visual:update   # after a change that is meant to be seen
node tools/make-icons.ts     # only when the icon changes
```

The first browser run needs
`npx playwright install chromium firefox webkit`. See
`.ai/testing.md`.

## Skills

`/new-input`, `/plan`, `/ask`, `/land-task`, `/docs-sync`, `/commit`,
`/design`, `/new-topic`, `/new-language`, `/language-review`,
`/contribution-review`.
