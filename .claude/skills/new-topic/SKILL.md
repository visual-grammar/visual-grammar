---
name: new-topic
description: Take one topic of one language from nothing to a reviewed page in Visual Grammar - the linguist's brief, the designer's drawing vocabulary, the frontend build with the page's script and its tests, the language review and the general review - in that order. Args - the language and the topic, e.g. "english prepositions". Use for /new-topic or any "let's draw / add the X page for Y" request.
---

# New topic

The arguments are a language and a topic. Each numbered step is one
task in `.ai/tasks.md`; do the step whose task is next, land it with
`/land-task`, and stop for the owner where a step says so.

0. **Where it stands.** Read the topic's row in `.ai/features.md` and
   in `.ai/languages/<language>.md`, its tasks in `.ai/tasks.md`, and
   the open questions that name it. If the language has no section
   yet, run `/new-language` first. If the request is new scope (a
   topic no input asks for), run `/new-input` first.
1. **Brief.** As that language's linguist (`linguist-english`,
   `linguist-arabic`, or `linguist` for any other): write
   `.ai/languages/<language>/<topic>.md` as `.ai/content.md` § The
   brief sets out. Questions for the owner go through `/ask`. The
   topic's state becomes **briefed**. **Stop: the owner reads the
   brief** before anything is drawn.
2. **Drawing vocabulary.** `/design` for this topic, from the brief.
   The linguist reads the result: does each mark say what the grammar
   says, and no more?
3. **Build.** As `frontend`, from the topic template (planned, 1.9;
   until then from the tenses page), keeping the contract in
   `.ai/architecture.md`:
   - `src/<language>/<topic>.html`: the markup and style, the one
     line that loads the shell, and the line that loads the page's
     own built script. No inline script.
   - `src/<language>/<topic>.ts`, with its modules in
     `src/<language>/<topic>/`, in strict TypeScript: the content as
     typed data, the drawings as functions of it, the wiring to the
     page.
   - Its tests, four files (`.ai/testing.md` § What a new topic page
     brings with it): `tests/unit/<topic>-data.test.ts`,
     `tests/unit/<topic>-draw.test.ts`,
     `tests/dom/<topic>-page.test.ts`, and a file in `tests/e2e/`
     for what a reader does on the page. The `tester` agent helps
     where a test cannot reach.
   - The topic's `href` in `src/site-data.ts`, and the page in
     `PAGES` in `tests/e2e/fixtures.ts`, the list of pages the
     browser tests open.

   The state becomes **drawn**.
4. **Check** as `.ai/usage.md` § Check: `npm test`, all of it,
   passing, with nothing skipped and no floor lowered. The new page
   adds pictures to the screenshot tests only if a test names it;
   look at every picture that is new or changed. Then open the page
   in the preview (`npm run preview`): wide and narrow, light and
   dark, each tone, both panes open and folded. The tests do not
   judge the look or the grammar.
5. **Language review.** `/language-review <page>`. Fix what it finds
   (the linguist gives exact replacements; `frontend` applies them)
   and review again until no finding is open.
6. **General review.** The `reviewer` agent on the change, its tests
   included; the `designer` compares the page to the vocabulary;
   `security` if the page's script does anything the tenses page's
   does not.
7. **The owner reads it.** For English and Arabic this completes the
   review (decision #10); for another language the named reviewer
   does. The state becomes **reviewed**.
8. **Publish**: commit with `/commit`; pushing is the owner's word.
   Once it is at the public address and opened there, the state is
   **published**.

Never skip the brief, even for a topic that seems simple: a rule
written from memory while coding is the mistake this order exists to
prevent.

Report: the step done, the topic's state, what the reviews found, and
what waits for the owner.
