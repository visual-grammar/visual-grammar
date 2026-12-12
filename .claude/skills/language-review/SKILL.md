---
name: language-review
description: Have a page of Visual Grammar checked by its language's linguist - every rule, example, translation, term, vowel mark and drawing against the brief and against the language itself - and record the findings and the verdict. Args - the page, e.g. english/tenses.html. Use for /language-review, before a page is called reviewed, and after any change to what a page says.
---

# Language review

The argument is a page, by its address on the site
(`english/tenses.html`); its source is the same path under `src/`.
Act as that language's linguist: the folder names the language
(`english/` is `linguist-english`, `arabic/` is `linguist-arabic`;
any other language its own linguist, or `linguist` until it has
one).

1. **Read** `.ai/content.md`, the language's file under
   `.ai/languages/`, and the topic's brief
   (`.ai/languages/<language>/<topic>.md`). If there is no brief (the
   English tenses page was drawn before any), write it first, from
   the grammar and not from the page, then review the page against
   it.
2. **Read the whole page**: every sentence of
   `src/<language>/<topic>.html`; every line of its data and every
   label, which are in the modules under `src/<language>/<topic>/`;
   every label inside a drawing, the legend, the notes. Then see it
   in a browser, from the preview (`npm run preview`): text in
   another script must be judged as it is rendered.
3. **Check, in this order.**
   1. Each rule: true as stated, for the variety named? Complete
      enough to be a reference, with its exceptions?
   2. Each example: correct, natural, and showing exactly the point
      it sits under and no other?
   3. Each translation: faithful, and not misleading about the
      structure?
   4. Varieties and registers: named wherever usage differs?
   5. Terms: each used one way, as the language's file defines it?
   6. Each simplification: said to be one, on the page?
   7. Each drawing: does every mark say what the grammar says, and
      nothing more?
   8. Script: spelling, marks, punctuation, direction.
   9. Anything in the page that is not in the brief, and anything in
      the brief that the page left out.
4. **Record** in the brief's file, under `## Review YYYY-MM-DD`: each
   finding with where it is on the page, why it is wrong, and the
   exact replacement; what was not checked; then the verdict:
   **changes needed**, or **no open finding**.
5. **Say how sure you are.** A point you could not confirm is listed
   as **(unreviewed)**, not passed. That the page's tests pass is not
   a point in its favour here: they hold that the data is whole, not
   that it is true (`.ai/testing.md` § What no test here shows).
6. **Who completes it.** "No open finding" is the linguist's part.
   The page is **reviewed** only when the owner (English, Arabic) or
   the language's named reviewer has also read it (decision #10).
   Change no state yourself: `/land-task` does.

You change no page. Corrections go to `frontend` as exact
replacements, which change the page's data and any test that quotes
it, and the page is reviewed again after them.

Report: the findings, most serious first; the verdict; what is
**(unreviewed)**; and what the owner or the named reviewer must read.
