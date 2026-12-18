---
name: land-task
description: Record a finished Visual Grammar task - decide its mark from the evidence, tick it in tasks.md, write the evidence in tasks-notes.md, move the feature rows and the status lines, then commit. Args - the task number, e.g. 1.5. Use when a task is done, or for /land-task.
---

# Land a task

Act as the `project-manager` agent. The argument is the task number.

1. **Read** the task's line in `.ai/tasks.md`, its phase in
   `.ai/plan.md`, the phase's section in `.ai/tasks-notes.md`, and the
   change that does the work.
2. **Decide the mark from the evidence**, not from the effort:
   - `[x]` only if what the task says was really shown: the page was
     opened and seen, `npm test` ran and passed with nothing skipped,
     the review is recorded with no open finding, the owner read it.
     A passing run shows that the code does what its tests say; it
     does not show a review, a look or a reading.
   - `[~]` if it is done here but waits on something outside it (the
     owner's reading, an answer to a question, a human reviewer).
   - Otherwise it stays `[ ]`: stop and say what is missing.
3. **tasks.md.** Change the mark and nothing else. The file holds
   only tasks: no date, pointer or note is added to the line.
4. **Evidence.** In `.ai/tasks-notes.md`, under `### <number> <name>`
   in the phase's section: the date; what was run and what it printed
   (for `npm test`, each part and its real counts, and the coverage);
   what was opened, in which browser, at which widths and themes, and
   what was seen; who reviewed; what it proved; what it did not;
   anything it found.
5. **Features.** Move the rows this task builds in `.ai/features.md`.
   A topic's cell moves one state at a time (planned, briefed, drawn,
   reviewed, published), and to "reviewed" only as `.ai/content.md`
   § States allows. Mirror it in the language's file under
   `.ai/languages/`.
6. **Other owning docs.** A proved or disproved "(to verify)"
   replaced; a contrast measured into design.md; a decision accepted
   or superseded; a finding closed in security.md by the security
   agent; a test added or changed in what it holds, into testing.md.
   Run `/docs-sync` if unsure.
7. **Status.** "Where things stand" in plan.md and the status line in
   `CLAUDE.md`, dated; in `CLAUDE.md`, one line for a fact worth not
   rediscovering if the task found one (conventions.md § 4). No
   narrative in CLAUDE.md.
8. **Commit** with `/commit`, subject `Close <number>: <what>`, on
   the task's branch, and push the branch.
9. **To `main`** (conventions.md § 5, Q42), unasked: open a pull
   request into `main` (`gh pr create`, its body ending with the
   attribution line the session provides); watch its CI
   (`gh pr checks --watch`); if it fails, fix it on the branch, run
   `npx vitest run tests/repo`, and push again. If the pull request
   changes a file holding the rules (conventions.md § 5), stop and
   ask the owner. Once it passes and `main` has not moved,
   fast-forward `main` to the branch (`git merge --ff-only`) and
   `git push origin main`; if `main` has moved, bring the branch up
   to date and wait for CI again. Then watch `main`'s run: its deploy
   waits for the owner's approval (Q39), which a session never gives.
   Say that it is waiting, with the link comparing the last deployed
   commit with the waiting one.

Report: the task, its mark and why, each doc changed, the pull
request, and what still needs the owner, the deploy's approval first.
