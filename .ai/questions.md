# Questions for the owner

Every question, doubt or choice between viable options goes to the
owner, with the options and a recommendation, before anything is built
on it ([conventions.md](conventions.md) § 0). This file is the record:
a question is added here when it is found, asked directly when a task
needs it, and its answer becomes a decision in
[design-decisions.md](design-decisions.md). The owner may write an
answer in the Answer column at any time.

A number is never reused.

## Answered

| Q | Question | Options (recommended first) | Answer | Became |
|---|---|---|---|---|
| Q1 | Where do the agents and skills live? The second input says `./.ai`; Flint keeps them in `.claude/`, the only place Claude Code loads them from. | Same as Flint: agents and skills in `.claude/`, everything else in `.ai/`; everything in `.ai/`; `.ai/` plus a copy in `.claude/` | 2026-12-12: same as Flint (the recommendation) | #1 |
| Q2 | What is the project called? | Visual Grammar; decide later | 2026-12-12: Visual Grammar | #2 |
| Q3 | In which language are the explanations on a page written? | English first, examples in the language itself; in the language itself; both, switchable | 2026-12-12: English first (the recommendation) | #3 |
| Q4 | What is the repository called, and is it public? GitHub Pages on a free account serves only public repositories (to verify, 0.13). | `ramymagdy-rm/visual-grammar`, public from the first push; the same, private until Phase 0's exit, then public; another name | 2026-12-12: `visual-grammar`, public (the recommendation) | #14 |
| Q5 | Under which licence are the code and the content offered? Contributors must know before they give anything. | MIT for the code and CC BY-SA 4.0 for the text and drawings; MIT and CC BY 4.0 (no share-alike); MIT for everything; all rights reserved until Phase 3 | 2026-12-12: MIT + CC BY-SA 4.0 (the recommendation) | #15 |
| Q6 | The research images in `english/topics-research/` are other people's charts. What happens to them? | Stay on the PC, kept out of git (`.gitignore` does this since 2026-12-12); deleted once each topic is drawn; committed to a private repository | 2026-12-12: stay on the PC, out of git (the recommendation) | #16 |
| Q7 | Topic files are named how? The tenses page is `english/english-tenses.html`. | `<language>/<topic>.html`, so the page becomes `english/tenses.html` before anything is published; keep the present name and let each page choose | 2026-12-12: `<language>/<topic>.html` (the recommendation); the tenses page renamed the same day | #17 |
| Q16 | The third input names where the colour tones come from, and the owner said nothing about that device may enter the project. How is the input recorded? | Verbatim except that passage, its place marked; all of it verbatim; verbatim but kept out of git | 2026-12-12: leave that part out (the recommendation) | `inputs/input-003.md`; security.md principle 9 |
| Q18 | TypeScript must be compiled, and decision #4 said the repository is the site. Where does the compiled JavaScript live? | Built into `dist/`, never committed, published by CI; committed beside its source; no build, JavaScript checked through JSDoc types | 2026-12-12: built into `dist/` (the recommendation) | #18 |
| Q19 | Does TypeScript reach inside topic pages, whose script was inline? | Yes: a topic is a page and its typed, tested script; shell only, topic pages staying single files of plain script | 2026-12-12: yes, every page (the recommendation) | #19 |
| Q17 | Who is named as the copyright holder in the licence files (MIT and CC BY-SA 4.0 each name one)? | The owner's name as they want it shown publicly, since one person started the project and a named holder is the clearest; "The Visual Grammar contributors"; the owner's GitHub handle | 2026-12-12: "Ramy Ezzat" (the recommendation) | #15 |
| Q20 | How are the two licences laid out in the repository? | `LICENSE` holding MIT alone, so GitHub reads it, and `LICENSE-CONTENT` holding a notice of what it covers and then the CC BY-SA 4.0 legal code word for word; a `LICENSES/` folder in the REUSE layout; both in one `LICENSE` | 2026-12-12: `LICENSE` + `LICENSE-CONTENT` (the recommendation) | #15 |
| Q22 | Where does the public site live? Every GitHub Pages site of one account shares one origin: storage, the offline cache and the service worker (security.md SEC-007, D2). | A GitHub organisation made for the project, so the origin is its alone; the owner's account, keeping no other Pages site there that runs anyone else's script; a custom domain | 2026-12-12: a new GitHub organisation (the recommendation) | #21 |
| Q23 | How do agent sessions reach GitHub for this project (security.md SEC-004, D3)? | A fine-grained token for this repository only, with an expiry, and no workflows, administration, secrets or Pages; no credential, the owner pushes; the owner's own login behind the ask rules, as now | 2026-12-12: a token for this repository only (the recommendation) | #22 |
| Q24 | Does the owner agree the threat model in security.md for Phases 0 to 2, to be read again at 3.8, accepting three risks by name: the shell cannot protect itself from a page beside it; other sites may frame the pages; an offline copy of a page fixed since runs until the reader is online (D1, D6)? | Agree and accept all three; agree, not every risk; not yet | 2026-12-12: agree, accepting all three (the recommendation) | #23 |
| Q25 | Do the pages carry a content security policy (security.md SEC-002, D4)? | In every page now, as a `<meta>` policy held by a built-site test; with the topic template (1.9); none, relying on review and the tests | 2026-12-12: in every page now (the recommendation) | #24 |
| Q27 | What is the project's GitHub organisation called (#21)? | `visual-grammar`, matching the repository, so the site is `visual-grammar.github.io/visual-grammar/` (the name was free on 2026-12-12); `visualgrammar`; another name | 2026-12-12: `visual-grammar` (the recommendation); the owner created it: "added https://github.com/visual-grammar" | #21 |
| Q28 | CLAUDE.md said "no commit unless asked" while the `land-task` skill commits each finished task; two commits were made without being asked. How do commits work? | Each landed task committed locally on a branch merged into `main`, never pushed without the owner's word; ask before every commit | 2026-12-12: each landed task committed locally (the recommendation); the two commits stay | CLAUDE.md rule 10; [conventions.md](conventions.md) § 5 |
| Q29 | Add the ask rules SEC-018 proposes: edits under `.git/` and `~/.claude/`, `git credential`, `git send-email`, `git.exe` and `gh.exe` by full name, in both shell tools? | Add them now; the owner edits; not now | 2026-12-12: add them now (the recommendation) | `.claude/settings.json`; [security.md](security.md) SEC-018 |
| Q30 | A fine-grained token can name only a repository that exists, and how a session holds one is not designed (0.40). How does the first push happen? | The owner creates the empty repository on github.com and pushes it from this session with `! git push`; the owner creates the repository and the token, then a session pushes with it; the session creates and pushes with the owner's login | 2026-12-12: the owner creates and pushes (the recommendation) | 0.13; [security.md](security.md) SEC-004 |
| Q31 | The repository was first created with SHA-256 and the local history is SHA-1; git cannot push between them, and GitHub's SHA-256 repositories are in public preview, without word on Actions or Pages. Which algorithm? | SHA-1, recreating the empty repository; SHA-256, converting the local history | 2026-12-12: SHA-1, "let's keep sha-1. i have recreated the repo" | #14 |

## Open

| Q | Question | Options (recommended first) | Needed by | Answer |
|---|---|---|---|---|
| Q8 | Once two topic pages exist, what do they share? | The colour and type tokens in one stylesheet, drawing code staying in each page; nothing but the shell, as now; tokens and a small drawing library | 1.9 | |
| Q9 | Which Arabic does the site draw? | Modern Standard Arabic; Modern Standard with notes on Egyptian usage; a spoken dialect as its own language later | 2.1 | |
| Q10 | How are Arabic examples marked for a reader who is learning? | Full vowel marks on every example and an English translation under it, no transliteration; the same plus a transliteration that can be switched on; vowel marks only where a word would be misread | 2.1 | |
| Q11 | On an Arabic page, which way does a timeline run? The explanations are in English, the examples in Arabic. | Left to right, as on the English pages, while the explanations are English; right to left; each page decides | 2.3 | |
| Q12 | How do contributions arrive? | Pull requests from forks, each reviewed before the owner merges; proposals as issues that the team then builds; both | 3.2 | |
| Q13 | For a language the owner does not speak, who vouches for a page? | A named human reviewer who knows the language, credited on the page, besides the linguist agent; the linguist agent alone; two contributors agreeing | 3.2 | |
| Q14 | Does the project adopt a code of conduct? | The Contributor Covenant; none; one written for the project | 3.4 | |
| Q21 | A contribution's tests and build run whenever `npm test` runs, so they are a stranger's code on whoever runs them. Before `security` has read a contribution, where may it run? | Only in CI, in the fork's sandbox with no secret and no write access, as contributing.md now proposes; also on a reviewer's PC once the diff has been read by eye; anywhere, relying on the review that follows | 3.8 | |
| Q26 | When does a workflow run for a pull request from a fork (security.md T13, D5)? | Only after the owner approves it, for every outside contributor; after approval for a first-time contributor only; at once | 3.5 | |
| Q15 | Which spelling does the site's own English prose use? | American, since the code already spells that way, with British forms named where the grammar differs; British | 1.1 | |
