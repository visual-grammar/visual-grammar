# Conventions

The working discipline every agent and every session follows. Where
this file and a habit disagree, this file wins; where this file and an
input disagree, the input wins. Carried from the owner's Flint
repository and adapted
([inputs/input-002.md](inputs/input-002.md)).

## 0. Inputs lead, and uncertainty is asked about

- The files in `.ai/inputs/` are the first source of truth. The plan,
  the tasks, the architecture and the design are derived from them.
- **Ask what is costly to undo** (Q43, 2026-12-18): architecture,
  what a page claims about a language, scope, anything outward or
  hard to reverse. Ask the owner directly, with the options side by
  side and one recommended, and wait for the answer before building
  on it. The question and its answer go in
  [questions.md](questions.md); the answer becomes a decision. The
  `ask` skill is the routine.
- **Decide what is small and reversible**: wording, a layout detail,
  how a test is built, a file's name, the order of work within a
  task. Write each such choice and its reason under the task in
  [tasks-notes.md](tasks-notes.md), as "Decided:", so that the owner
  can overturn it. A doubt about which kind a choice is goes to the
  owner.
- A question that no task needs yet is written in questions.md with
  its recommendation and asked when its task comes up.

## 1. Inputs are immutable

- `.ai/inputs/input-NNN.md` is a request **as given**: the owner's
  words, spelling and order. It is not edited, reformatted or
  corrected, not even a typo.
- A new request is a new file with the next three-digit number. The
  `new-input` skill records it and hands it to `plan`.
- When an input is unclear, the question goes to the owner and the
  answer is recorded in questions.md; it is never folded back into the
  input.
- When a newer input contradicts an older one, the newer wins and the
  change is recorded as a decision. The older file still does not
  change.
- `.claude/settings.json` makes any edit under `.ai/inputs/` ask
  first. Tests hold that the inputs are numbered without a gap, formed
  alike and each listed in the index, and that each is as the commit
  that first added it, with none gone (0.34; `drift` in
  `tests/helpers/repo.ts`).

## 2. The rest of `.ai/` tells the truth

- A document describes what **is**. Anything not built is marked
  **(planned)**; a decision no code depends on yet is **(proposed)**;
  a claim about a browser, GitHub or a tool that has not been proved
  here is **(to verify)** with the task that will prove it.
- The same holds for a language: a rule or an example no linguist has
  checked is **(unreviewed)**, and a page is "reviewed" only as
  [content.md](content.md) defines it.
- Every status is dated, absolutely (`2026-12-12`).
- A change that alters behaviour updates its doc in the same commit.
- Superseded decisions stay, with a **Superseded by** line.
- Prose wraps at 80 columns; tables, code blocks, and the one-line
  tasks in tasks.md, may run longer. Relative links must resolve.
  `npx vitest run tests/repo` checks both.
- [testing.md](testing.md) is one of these documents: a test that is
  added, removed or changed in what it holds is recorded there.

## 3. Tasks

- **[tasks.md](tasks.md) holds only tasks.** A heading per phase and
  one line per task: its mark, its number, what it is. No evidence, no
  dates, no discussion, no legend.
- Marks: `[ ]` open; `[x]` done, on evidence; `[~]` done here and
  waiting on something outside the task, which tasks-notes names.
- Numbers are `phase.task` (`2.4`; `B.3` in the backlog) and are never
  reused. A new task takes the next free number in its phase.
- A task is small enough to finish and prove in one sitting. If it is
  not, it is split.
- **Evidence goes in [tasks-notes.md](tasks-notes.md)**, under the
  task's number: what was run, what was seen, what it proved and what
  it did not. A box is ticked on evidence, never on belief. "Written",
  "opened in a browser", "reviewed by the linguist", "read by the
  owner" and "published" are different words.
- The `land-task` skill ticks a task, writes its evidence, moves the
  feature rows and the status lines, and commits.

## 4. Root files

- `CLAUDE.md` is the short version loaded every session: what the
  project is, where it stands, the non-negotiables, the facts worth
  not rediscovering. It stays short; detail lives in `.ai/`.
- `README.md` is for a person opening the repo. `CONTRIBUTING.md`
  **(planned, 3.2)** is for a person who wants to add to it.

## 5. Commits

Through the `commit` skill, once the repository exists (0.10).

- Work is committed on a branch once its checks pass (Q42,
  2026-12-18, which widened Q28). The way to `main`, unasked: push
  the branch, open a pull request into `main`, watch its CI and fix
  what fails; once it passes, fast-forward `main` to the branch and
  push `main`, which keeps the commits as they are and marks the pull
  request merged on GitHub. The deploy then waits for the owner's
  approval (Q39). A task lands (the `land-task` skill) on that path.
- Before every push, `npx vitest run tests/repo` passes: what is
  pushed stays public, even on a branch that is later dropped
  (security.md SEC-035).
- A pull request that changes a file holding the rules waits for the
  owner's word before `main` moves, green or not: anything under
  `.claude/` or `.github/`, `tests/repo/`, `tests/helpers/`,
  `tests/site/`, `tests/setup/`, `tests/e2e/fixtures.ts`,
  `tests/e2e/csp.spec.ts`, `tools/session-guard.ts`,
  `tools/build.ts`, `tools/serve.ts`, `package.json`,
  `package-lock.json`, a tool's configuration (every `tsconfig*.json`,
  `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`),
  `.gitignore`, `CLAUDE.md`, this file or [security.md](security.md).
- When a deploy waits, the session gives the owner the link that
  compares the last deployed commit with the one waiting (the
  repository's address, then `/compare/<deployed>...<waiting>`), so
  that the owner approves what they have seen.
- The release number in `package.json` (#25) is raised when a release
  deserves a name, and the owner says when: a session proposes it
  when a phase ends or the owner asks, and raises it alone in a small
  pull request, which waits for the owner's word as any change to
  `package.json` does. The middle number counts new pages, languages
  and features, and sets the last back to 0; the last counts fixes
  alone. The first stays 0 until the owner calls 1.0.0. A change no
  reader sees (documents, tests, tools, CI) raises nothing. Every
  build also shows its commit, so builds that share a number are
  still told apart. How: [usage.md](usage.md) § Raise the release
  number.
- Only the owner merges a pull request from anyone else (Phase 3).
- Work on a branch; the very first commit goes on `main`.
- Subject: imperative, under about 70 characters ("Add the English
  prepositions page", "Close 1.1: tenses page reviewed").
- Body: why; what was checked and how; what was not; what carries
  over. Plain prose wrapped at 72. Last line `Checks: ...`.
- One logical change per commit. Docs travel with their page.
- Never commit secrets, `.env` files, anything under `.local/`, or the
  research images under `topics-research/`.
- Never commit what a tool writes: `dist/`, `coverage/`,
  `node_modules/`, `playwright-report/`, `test-results/`. `.gitignore`
  names them. The lock file and the screenshots kept under
  `tests/e2e/__screenshots__/` are source and belong in a commit.
- Never force-push, rewrite what is pushed, delete a remote branch,
  push a tag, change a workflow or skip hooks unless the owner asked;
  a workflow change is pushed by the owner, since the session token
  cannot. Commits end with the attribution trailer the session
  provides.

## 6. Checks

A change is ready to commit when every check that applies passes.
One command runs the automated ones, in order: `npm test` (decision
#20). [testing.md](testing.md) says what each part holds and what no
test can show. It runs on the owner's PC and, since 2026-12-13, in
CI for every push to `main` and every pull request (0.14,
[infra.md](infra.md)).

| Check | Command | Applies to |
|---|---|---|
| Types | `npm run typecheck` | any change to a `.ts` file or to a `tsconfig` |
| Lint | `npm run lint` | the same, and the lint configuration |
| Unit, DOM and built-site tests, with the coverage floor | `npm run test:unit` | any change under `src/`, `tools/` or `tests/` |
| The repository's rules: links, line width, `tasks.md`, the inputs, nothing private, tools pinned | `npx vitest run tests/repo` (a part of `npm run test:unit`) | every change, a change to documents included |
| Browsers: behaviour, offline, from a folder, accessibility rules, screenshots | `npm run test:e2e` | any change a reader could meet: `src/`, the build, the worker |
| All of the above | `npm test` | any change to code, a tool, a configuration or a tool's version |
| Screenshots renewed, and every changed picture looked at | `npm run test:visual:update` | a change that is meant to be seen |
| Seen by a person in a browser: wide and narrow, light and dark, on a tone, panes open and folded | by hand | a change to the look or to a drawing; no test judges either |
| Language review, as [content.md](content.md) defines it | the `language-review` skill | any change to what a page says |
| No input changed since the commit that first added it | `npx vitest run tests/repo` | every commit |

A change to documents alone needs the repository's rules and nothing
else. A change to behaviour comes with its tests in the same change
(section 8).

A check that did not run is reported as not run, never as passed. No
test is skipped, no rule switched off, no type error suppressed, no
tolerance raised and no coverage floor lowered to let a change in.

## 7. Agents

The team is in `.claude/agents/`
([design-decisions.md](design-decisions.md) #9); each agent owns the
docs listed in [README.md](README.md). An agent that needs a change
outside its area says so and hands off. Decisions that are expensive
to reverse go through the architect and are written down before they
are coded. `reviewer` and `security` report; they fix nothing. A
linguist decides what a page says; `designer` decides how it is
drawn; `frontend` builds it, with its tests. `tester` owns the tests
and [testing.md](testing.md), and says what a green run does and does
not show. No agent commits, pushes or ticks a task: the main session
does, through the skills.

## 8. The site's code

- HTML, CSS, SVG and strict TypeScript, under `src/`, built into
  `dist/` by `npm run build` (decisions #4, #18). No framework;
  nothing a reader's browser runs comes from a package; no file
  fetched from another host.
- TypeScript is strict: no `any`, no suppressed error (no
  `@ts-ignore`, `@ts-expect-error` or `eslint-disable`), and no
  JavaScript file under `src/`, `tools/` or `tests/`. A test holds
  this.
- Every change to behaviour comes with its tests, in the same change
  (decision #20). Logic is kept apart from the page so that a test
  can reach it.
- The tools are dev dependencies at exact versions. Adding one, or
  changing a version, is a decision for the architect and a reading
  for `security` ([security.md](security.md), principle 11).
- A topic page keeps the contract in
  [architecture.md](architecture.md) § The contract a topic page keeps.
- Text that comes from data is put on the page as text, never as
  markup, unless the data is a constant in the page's own script.
- Colour is never the only carrier of a meaning; every picture has a
  legend; both themes are checked ([design.md](design.md)).
- Every run of text in another language carries its `lang`, and its
  `dir` when the script runs the other way.

## 9. Language

- What a page says comes from a brief written by that language's
  linguist, never from memory while coding
  ([content.md](content.md)).
- Nothing is copied: no sentence, table or drawing from a book, a
  site or the research images. Sources are consulted and named.
- A simplification is said to be one, on the page.

## 10. Security

The principles are in [security.md](security.md). In daily work: a
contributed page is someone else's code running in every reader's
browser, so it is read before it is merged; nothing loads from another
host at run time; a tool is a party to trust and is added only by
decision; no secret goes into the repository; a Critical finding is
told to the owner at once and fixed at once.
