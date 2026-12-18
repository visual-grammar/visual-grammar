---
name: ask
description: Put a question to the owner the way this project does it - directly, with the viable options side by side and one recommended - then record the question, the answer and the resulting decision. Use whenever work meets a doubt, a choice between viable options, or something only the owner can know; for /ask; and when a task marked "(Qn)" comes up.
---

# Ask

Never build on a guess (`.ai/conventions.md` § 0).

1. **Is it the owner's to answer?** First check `.ai/questions.md`
   (the Answer column may already be filled), `.ai/design-decisions.md`
   and the inputs. A fact that can be looked up or tried is looked up
   or tried, not asked. A point of grammar goes to the language's
   linguist first; it reaches the owner when it is a choice (a
   variety, a convention, a scope) or when the owner is the native
   speaker who can settle it. A choice with one sensible answer is
   made, and said. A small, reversible choice (wording, a layout
   detail, how a test is built, a name, the order of work) is made,
   and written with its reason under the task in `.ai/tasks-notes.md`
   as "Decided:" (Q43). What is costly to undo is asked:
   architecture, what a page claims about a language, scope, anything
   outward.
2. **Shape it.** One question, one decision. Two to four options that
   are really different, each with what it gives and what it costs in
   plain words. Put the recommended one first and mark it
   "(Recommended)", with the reason. If a recommendation rests on a
   claim not yet proved, say so.
3. **Ask directly**, with the question tool, so the owner answers
   in a click. The question must make sense on its own: the owner may
   see only it. Batch questions that are needed now (up to four);
   keep the rest for when their task comes.
4. **Record.** In `.ai/questions.md`: if new, the next `Qn` (never
   reused) with its options, the recommendation and the task that
   needs it. When answered, move it to Answered with the date and the
   owner's own words if they wrote any.
5. **Decide.** An answer that settles something expensive to reverse
   becomes an entry in `.ai/design-decisions.md`, **(accepted)**, or
   updates one. An answer about a language's conventions goes into
   that language's file under `.ai/languages/`. Remove "(Qn)" from
   the tasks it unblocked and bring the plan in line (the `plan`
   skill).
6. **While waiting,** carry on with whatever does not depend on the
   answer.

A question no task needs yet is not asked now: write it in
questions.md with its recommendation so it is ready.
