---
name: docs-sync
description: Bring Visual Grammar's .ai/ documentation back in line with the site after a change - find stale statements, update the owning docs and the features table, check that tasks.md is still only tasks, check links and line width. Never edits input files. Use for /docs-sync or before a commit that changed behaviour.
---

# Docs sync

1. **What changed.** `git diff main...HEAD --stat` plus the working
   tree (before the repository exists: the files changed this
   session). Map each changed path to its owning doc
   (`.ai/README.md`, "Who owns what"):
   - `src/shell/`, `src/assets/site.css` to architecture.md § The
     shell as built, and design.md if the look moved;
   - `src/site-data.ts` to architecture.md § The site map,
     features.md § The topics and the language's file under
     `.ai/languages/`;
   - `src/sw.ts`, `src/sw-core.ts` to architecture.md § The app,
     infra.md § The app and security.md;
   - a topic page or its script to its brief, the language's file,
     features.md, and design.md if a mark changed;
   - a new language folder to README.md, features.md, usage.md;
   - `tests/`, `vitest.config.ts`, `playwright.config.ts` to
     testing.md: a kind of test added or removed, what a test holds,
     the coverage floor, what no test shows;
   - `tools/`, `package.json`, the lock file, `.github/`,
     `.gitignore`, `src/.nojekyll` to architecture.md § The build,
     infra.md and usage.md; a new tool or a changed version to
     security.md as well;
   - `.claude/agents/`, `.claude/skills/` to conventions.md § Agents,
     README.md "Who owns what" and CLAUDE.md's last section.
2. **Find stale text.** In each owning doc, search for the names the
   change touched (files, fields, classes, attributes, commands).
   What the site no longer does is rewritten; what is newly built
   loses its **(planned)**; what a run proved loses its
   **(to verify)** and gains what was run, dated; what a linguist
   reviewed loses its **(unreviewed)**.
3. **Status.** A finished task is landed with `/land-task`, not here.
   Check that plan.md's "Where things stand" and CLAUDE.md's status
   line are true and dated.
4. **Never touch `.ai/inputs/`.** If the site now differs from an
   input, that is a finding to report, not a doc to fix.
5. **Check.** `npx vitest run tests/repo` checks that every relative
   link in a document resolves, that prose is within 80 columns, that
   `.ai/tasks.md` holds only tasks, each numbered once and each tick
   with its evidence in tasks-notes.md, that the inputs are formed
   and indexed, and that nothing private is written anywhere. It
   builds `dist/` as it starts. For what no test sees, by eye:
   - no line of `.ai/tasks.md` carries evidence, a pointer or a date;
   - no page is called reviewed or published that is not;
   - every date is absolute (YYYY-MM-DD);
   - every command a document names is one `package.json` has;
   - `CLAUDE.md` is still short.
6. **Report** each doc changed and why, and any divergence between an
   input and the site.
