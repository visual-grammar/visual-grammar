# Project documentation

Documentation set for **Visual Grammar**: a static website, hosted on
GitHub, that shows the grammar of spoken languages as pictures:
tenses, prepositions, quantity, conjunctions. It is a graphical
reference, not a course. English and Arabic come first; other
languages come from contributors. The files in
[inputs/](inputs/) hold the owner's requests as they were given and are
**never edited**; a new request is a new file. Everything else
describes the project as it is or, where marked **(planned)** or
**(proposed)**, as it is intended to be, and is kept current with the
site.

As of 2026-12-27 the site has a home page, an English and an Arabic
language page, two topic pages (English tenses and prepositions, both
reviewed and published) and the shell around them
(a top bar, two panes that fold, themes and colour tones), and can be
installed as an app. Everything that runs is strict TypeScript, built
from `src/` into `dist/`; tests of every kind are written, and
`npm test` passes from start to end. All of it is on the owner's PC
and in the public repository visual-grammar/visual-grammar on GitHub
(2026-12-12); the site is published at
https://visual-grammar.github.io/visual-grammar/ since 2026-12-13,
by CI. The docs, the agent team and the skills exist. Sessions reach
GitHub with a token for this repository only (0.40). Next: the sixth
input's design tasks ([plan.md](plan.md)).

| Document | Contents |
|---|---|
| [overview.md](overview.md) | What Visual Grammar is, what is decided, what is open |
| [questions.md](questions.md) | Every question for the owner, with its options, the recommendation, the answer and the task that needs it |
| [architecture.md](architecture.md) | The files, the three kinds of page, the site map, the shell, the app, the contract a topic page keeps |
| [topic-template.md](topic-template.md) | A new topic page, file by file: its head, its parts, its style, its script, its tests |
| [design-decisions.md](design-decisions.md) | Numbered decisions with rationale, cost and alternatives |
| [plan.md](plan.md) | Phases, each with a goal, owners and a checkable exit |
| [tasks.md](tasks.md) | The tasks, and only the tasks |
| [tasks-notes.md](tasks-notes.md) | The evidence behind each tick, and the session log |
| [features.md](features.md) | What the site does, and which topic exists in which language |
| [design.md](design.md) | The look: principles, tokens, the shell's anatomy, the colour tones, the drawing vocabulary of tenses and prepositions |
| `drawings/` | The drawing vocabulary of each later topic, a file each: [quantity](drawings/english-quantity.md), [conjunctions](drawings/english-conjunctions.md) |
| [content.md](content.md) | What a topic page contains, how it is written, how its claims are checked |
| [languages/english.md](languages/english.md) | English: the variety, the terms, the topics and their state |
| [languages/arabic.md](languages/arabic.md) | Arabic: the variety, the script rules, the topics and their state |
| [contributing.md](contributing.md) | How a contribution travels from an idea to the site, and who checks what |
| [security.md](security.md) | Assets, trust boundaries, threats, principles, the findings register |
| [testing.md](testing.md) | Every kind of test, the commands, what a new topic page brings, and what no test shows |
| [infra.md](infra.md) | The build, hosting, the app, CI |
| [usage.md](usage.md) | How to preview the site, add a topic, add a language |
| [conventions.md](conventions.md) | The working discipline: inputs, docs, tasks, commits, checks, agents |
| [inputs/input-001.md](inputs/input-001.md) | First request (2026-12-12): a page with a left pane around the tenses page, a page listing languages, and the idea: a static GitHub-hosted site of drawn grammar, English and Arabic first, contributors after |
| [inputs/input-002.md](inputs/input-002.md) | Second request (2026-12-12): the agent team (language experts, frontend, architect, project manager, devops, security, designer, contributions), the skills, all planning as markdown in `.ai/`, prompts kept as untouched input files as in Flint |
| [inputs/input-003.md](inputs/input-003.md) | Third request (2026-12-12): the aim on the home page and a language search later; a top bar with settings and theme; the page's sub-topics in a right pane; both panes able to fold; light, dark, system and colour tones like Slack's; the site installable as an app |
| [inputs/input-004.md](inputs/input-004.md) | Fourth request (2026-12-12): the site is a graphical reference for case studies and questions of usage, not a way to teach a language |
| [inputs/input-005.md](inputs/input-005.md) | Fifth request (2026-12-12): the language is TypeScript, and the whole project is covered by tests of every kind |
| [inputs/input-006.md](inputs/input-006.md) | Sixth request (2026-12-13): the release's version shown in settings, and a refresh button floating at the bottom when a newer release is live, the site asking for one all the while, as the owner's desk-dock and waypoint do |

Documents created when their area starts: a brief per topic,
`languages/<language>/<topic>.md`, by that topic's first task; a file
per new language, `languages/<language>.md`, by the `new-language`
skill.

## Who owns what

| Document | Owner agent |
|---|---|
| plan.md, tasks.md, tasks-notes.md, features.md | project-manager |
| overview.md, questions.md, conventions.md, README.md | project-manager |
| architecture.md, design-decisions.md | architect |
| architecture.md § The shell as built | frontend |
| design.md, `drawings/` | designer |
| content.md | linguist (the language lead) |
| languages/english.md and the briefs under languages/english/ | linguist-english |
| languages/arabic.md and the briefs under languages/arabic/ | linguist-arabic |
| languages/ for any other language | that language's linguist; `linguist` until it has one |
| contributing.md, and `CONTRIBUTING.md` at the root (planned, 3.2) | contributions |
| security.md | security (it writes nothing else) |
| testing.md | tester |
| infra.md, usage.md | devops |
| inputs/ | the owner, and nobody else |

`reviewer` owns no document: it reports and fixes nothing.
