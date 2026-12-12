---
name: new-language
description: Add a language to Visual Grammar - its folder and language page, its block in the site map, its file in .ai/languages/, and its own linguist agent - after settling its variety, script and who vouches for it. Args - the language. Use for /new-language or any "let's add Spanish / Turkish / ..." request, from the owner or for a contributor's language.
---

# New language

The argument is the language. Nothing is drawn here: this makes the
place a topic can be added to (`/new-topic`).

1. **Scope.** A language no input names is a new input
   (`/new-input`), unless it comes from a contributor through
   `/contribution-review`.
2. **Settle the basics**, with `/ask` where the owner must choose:
   - its English name, its name in itself, its language tag (`es`,
     `tr`, `zh-Hans`), its writing direction;
   - the variety drawn (which Spanish, which Chinese) and the
     register;
   - how its examples are written: script, marks, transliteration,
     translation;
   - **who vouches for it**: a named person who knows the language,
     if the owner does not (decision #10). Without one, pages can be
     drawn and can never be called reviewed; say so.
3. **The language's file.** As `linguist`: write
   `.ai/languages/<language>.md` in the shape of `english.md`: the
   variety, the script rules, the terms, and the four topics in the
   language's own terms: what each covers there, what its grammar
   calls it, where the English label misleads. Every line the stand-in
   could not confirm is **(unreviewed)**.
4. **Its linguist.** Write `.claude/agents/linguist-<language>.md` in
   the shape of `linguist-english.md` and `linguist-arabic.md`: the
   same duties, with this language's variety, script, typical
   confusions and review checklist. Say in it who the human reviewer
   is.
5. **The site.** As `frontend`:
   - copy `src/english/index.html` to `src/<language>/index.html`;
     change `data-lang`, the `<title>`, the description and the line
     shown without JavaScript;
   - add the language's block to `src/site-data.ts`: `code`, `name`,
     `native`, `path`, `blurb`, and its topics with titles in both
     languages and no `href`;
   - change the tests that name the languages and the pages by hand:
     the list of languages in `tests/unit/site.test.ts`, and `PAGES`
     in `tests/e2e/fixtures.ts`.

   Nothing is added for the offline copy: the build gives the service
   worker its list of files.
6. **Check** as `.ai/usage.md` § Check: `npm test`, all of it,
   passing; the screenshots of the home page will differ, so renew
   them and look at each. Then open the home page, the new language
   page and one existing topic page in the preview
   (`npm run preview`): the language shows in each list; for a
   right-to-left script, its name is set in its own direction.
7. **Docs.** As `project-manager`: a row in `.ai/README.md` (the
   table and "Who owns what"), a column in `.ai/features.md` § The
   topics, the phase and tasks in `.ai/plan.md` and `.ai/tasks.md`
   (four tasks per topic), and the new linguist agent in
   `.ai/README.md`'s "Who owns what".

Report: the files created, what is **(unreviewed)**, who vouches for
the language, and the questions for the owner.
