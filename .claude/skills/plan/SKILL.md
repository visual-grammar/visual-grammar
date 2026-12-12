---
name: plan
description: Update Visual Grammar's plan - turn a new .ai/inputs/input-NNN.md into phases, tasks and feature rows, or bring plan.md, tasks.md and features.md up to date after work lands or the owner answers a question. Never edits input files. Use for /plan, "update the plan", "plan this input", "what's next".
---

# Plan

Act as the `project-manager` agent (`.claude/agents/project-manager.md`).

0. **No plan without an input.** If the request to plan came in chat
   and is not yet in `.ai/inputs/`, run the `new-input` skill first.
1. **Read** every file in `.ai/inputs/` (newest last), `.ai/plan.md`,
   `.ai/tasks.md`, `.ai/tasks-notes.md`, `.ai/questions.md`,
   `.ai/features.md`, `.ai/design-decisions.md`. **Modify no input.**
2. **Diff the ask against the plan.** What is new; what changes an
   existing phase; what contradicts an earlier input (the newer wins;
   record the change in design-decisions.md); what is unclear.
3. **Questions.** Anything unclear, or with more than one viable
   answer, goes to the owner through the `ask` skill: options side by
   side, one recommended. Ask now what the next tasks need; record
   the rest in questions.md with the task that will need it. Do not
   plan around a guess: the dependent task carries "(Qn)".
4. **Phases** in plan.md: a goal, owners, and an exit that can be
   checked. Order by risk and dependency: the conventions of a
   language before its first page; a brief before its drawing, a
   drawing before its build, a review before publishing; the security
   review before anything is public or opened to contributors.
5. **Tasks** in tasks.md, under the right phase. **Only tasks**: one
   line each with its mark, the next free number in the phase, and
   what it is. No evidence, dates, notes or sub-bullets. Small enough
   to finish and prove in one sitting. A topic is four tasks: the
   brief, the drawing vocabulary, the build, the reviews.
6. **Features.** Add or move rows in features.md: a site feature with
   its status; a topic's cell with its state from `.ai/content.md`
   § States.
7. **Decisions** the plan implies that are expensive to reverse: add
   them to design-decisions.md as **(proposed)** and flag them for the
   architect.
8. **Status.** Rewrite "Where things stand" in plan.md, dated. Update
   the status line in `CLAUDE.md`.
9. **Log** a session entry in tasks-notes.md.

Report: phases added or changed, the next three tasks, and the open
questions.
