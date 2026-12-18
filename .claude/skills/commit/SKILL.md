---
name: commit
description: Commit the current work in Visual Grammar's house style - run npm test, make sure no input file, secret, research image or built file is included, write a subject and an evidence body, commit on a branch, push the branch. Never force-pushes or moves main. Use when the user says commit, /commit, or asks to save work to git.
---

# Commit

Follow `.ai/conventions.md` § 5 and § 6.

0. **Is there a repository?** If `git status` says there is none, stop
   and say so: `git init` is task 0.10 and is the owner's to start.
1. **Look.** `git status`, `git diff`, `git diff --staged`, and
   `git log --oneline -5` for recent style.
2. **Branch.** If on `main` and the change is not a small doc fix,
   create a branch first (`git switch -c <short-kebab-topic>`) and
   tell the user. The repository's very first commit goes on `main`.
3. **Guard.**
   - Any existing file under `.ai/inputs/` modified or deleted? Stop.
     Inputs are never changed; a new input is a new file.
   - Any secret? `.env*`, keys, tokens in the diff, anything under
     `.local/`. Stop.
   - Anything under a `topics-research/` folder, or an image that is
     someone else's work? Stop.
   - A page or script that names another host? Stop
     (`.ai/security.md`, principle 1).
   - Anything a tool wrote: `dist/`, `coverage/`, `node_modules/`,
     `playwright-report/`, `test-results/`? Never committed.
     `.gitignore` names them; if one shows in `git status`, stop and
     find out why.
   - A new package or a changed version in `package.json` or
     `package-lock.json`? Only with the decision behind it
     (`.ai/security.md`, principle 11). The two files change
     together or not at all.
   - An `.only`, a `.skip` that does not say why in its own text, an
     `@ts-ignore`, an `eslint-disable`, a lowered coverage floor or a
     raised tolerance in the diff? Stop.
4. **Checks.** Run `npm test` before committing: the types, the
   linter, the unit, DOM, built-site and repository tests with
   coverage, then the browsers (`.ai/testing.md`). A change to
   documents alone needs only `npx vitest run tests/repo`. If a part
   fails, stop and report its output. A check that could not run is
   reported as not run, never as passed. Screenshots that changed
   were looked at, each one, before they are staged.
5. **Docs.** If behaviour changed, the owning `.ai/` doc changes in
   the same commit; if not, say so and offer `/docs-sync`. Check that
   `.ai/tasks.md` still holds only tasks.
6. **Stage** by path (`git add <paths>`), never `git add -A` blindly.
7. **Message.**
   - Subject: imperative, about 70 characters at most, what changed.
     A finished task: `Close <number>: <what>`.
   - A blank line, then prose wrapped at 72: why; what was checked and
     how (which tests were added, which pages were looked at, at
     which widths and themes, who reviewed the language); what was
     not; what carries over.
   - Last line of the body: `Checks: ...` with each part's result
     and its real counts.
   - End with the attribution trailer the session provides.
   Write the message to a file in the session's scratchpad, never
   inside the repo, and commit with `git commit -F <absolute path>`.
8. **Commit** and show `git log --oneline -1`.
9. **Push the branch** (`git push -u origin <branch>`), unasked
   (conventions.md § 5, Q42), once `npx vitest run tests/repo` has
   passed on what is committed. Never force-push, push a tag, delete a
   remote branch or push a workflow change (the token refuses it; the
   owner pushes those). `main` moves only through the `land-task`
   path: a pull request whose CI passed.
