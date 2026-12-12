---
name: new-input
description: Record a new request from the owner as .ai/inputs/input-NNN.md, verbatim, add it to the doc index, and hand off to /plan. Never alters an existing input file. Use whenever the owner asks for something new to be planned or built - "let's add ...", "let's make ...", "I want the site to ..." - including a new request sent while another is being planned, and when the user says /new-input.
---

# New input

1. **Number it.** List `.ai/inputs/input-*.md`; the new file is the
   next number, three digits (`input-003.md`).
2. **Content.**
   - If the owner already wrote the file, do not change a character.
   - If the request came in chat, write it **verbatim**: their words,
     their spelling, their order, their line breaks. Above it go only
     a one-line `#` heading they would recognise
     (`# Input 003: ...`), a line saying who gave it, how and on which
     date, and a rule. Do not summarise, correct, translate or
     restructure.
   - One request, one file. A second request that arrives while the
     first is being planned gets the next number; it is never appended
     to the first.
   - Not an input: an answer to a question (that goes in
     `.ai/questions.md`), a bug report on work in progress, a
     correction to how a task was done, a correction to a page's
     grammar (that goes to the linguist).
3. **Never modify an existing input file**, not even to cross-reference
   the new one. If the new request contradicts an older one, the newer
   wins and the change is recorded as a decision; both files stay as
   they are.
4. **Index.** Add a row to the table in `.ai/README.md`, linking the
   file by its path under `inputs/`, with the request's ordinal, its
   date and a short description, in the shape of input-001's row.
5. **Hand off.** Run the `plan` skill to absorb the input into the
   plan, the tasks and the features table.

Report the file created, the index row, and the plan changes.
