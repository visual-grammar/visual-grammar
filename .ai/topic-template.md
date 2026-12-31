# A new topic page

The files of a new page and what goes into each, for whoever builds
one: the owner, a session or a contributor. The routine around it, from
the brief to the reviews, is the `new-topic` skill; the rules the page
keeps are [architecture.md](architecture.md) § The contract a topic
page keeps. Written 2026-12-31 (1.9) from the two pages that existed.
The prepositions page is the model to read beside it: the tenses page
is older, and has a bar and a theme button of its own that a new page
does not need.

## The page

`src/<language>/<topic>.html`. Its first lines are these, word for word
but for the capitals; a test compares them with every topic page
(`tests/unit/topic-style.test.ts`).

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'; worker-src https://visual-grammar.github.io/visual-grammar/sw.js http://127.0.0.1:*/sw.js; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TITLE — A Visual Guide</title>
<meta name="description" content="DESCRIPTION">
<link rel="stylesheet" href="../assets/topic.css">
<style>
STYLE
</style>
<!-- site shell: adds the left pane and remembers the theme -->
<script src="../assets/shell.js" data-lang="LANGUAGE" data-topic="TOPIC"></script>
</head>
```

Then the body: a `<main>` with these parts, each a `section.block` with
an `id` and an `h2`, which makes it a line of the right pane. A topic
may need fewer or other ones; its brief says which.

| Part | Classes of `topic.css` it uses |
|---|---|
| The idea, with the system in one line | `.hero`, `h1`, `.lead` |
| Everything at a glance, with its legend | `.panel`, `.cluster` with `.legend`, `.keys`; `.glance`, `.tile-group`, `.tiles`, `.tile` with `.cap` |
| The map or grid: a meaning, then the word | `.panel` with `.scroll`, `table.mx`, `.foot` |
| Each item | `.group`, `.group-h`, `.cards`, `.card` with `.eyebrow`, `.formula`, `.sum`, `.scenes`, `.uses`, `.also`, `.chips`, `.watch` |
| What is confused, the exceptions, the varieties, the terms | `.notes`, `.note`, `.note.wide`, `.lines`, `.both`; `.breaks`; `.points` |
| A small drawing, wherever it stands | `.scene`, with `.use` and `.phrase` under it; shapes take `.th`, `.ik`, `.fr`, `.ax`, `.tn`, `.sf`, or the first four with `-l` for a line |

The containers the script fills stand empty with an `id`; the headings,
the lead and the notes are in the HTML, so that the page says something
before its script runs. The last line of the body loads the page's own
script: `<script src="TOPIC.js"></script>`.

## The style

`src/assets/topic.css` holds what topic pages share (decision #26): the
colours in both themes and on paper, the type, the panels, the table,
the cards, the notes, the tiles and the frame of a small drawing. The
page's own `<style>` holds the rest: how its drawings are coloured and
laid out, and where it differs.

- It names colours and sets none. A new colour is a token of
  `topic.css`, once per theme and once for paper, with its contrast in
  [design.md](design.md) and a test that holds it.
- It repeats no rule of `topic.css`. What two pages need the same moves
  there.
- It sets what paper needs: what may not be cut by a page's end.

## The script

| File | What is in it |
|---|---|
| `<topic>.ts` | Imports `init` from `<topic>/page.ts` and calls it |
| `<topic>/data.ts` | What the page says, typed, from the brief and nothing else |
| `<topic>/draw.ts` | Drawings as functions of the data: numbers in, SVG text out |
| `<topic>/markup.ts` | The HTML of the parts the script fills, as functions of the data |
| `<topic>/page.ts` | `init`: fills the containers, throws if one is missing, wires what a reader does |

A panel that scrolls sideways is wired with `wirePanels` from
`src/topic/panels.ts`, so that the word the keyboard reaches shows
whole. The keys, the legend and the points of two varieties are built by
`src/topic/parts.ts`, and its `fill` puts a page's parts in place. A
module there is bundled into each page that imports it.

## The tests

Named by language and topic, since Arabic has a tenses page too:

| File | What it holds |
|---|---|
| `tests/unit/<language>-<topic>-data.test.ts` | The data is whole ([testing.md](testing.md) § What a new topic page brings with it) |
| `tests/unit/<language>-<topic>-draw.test.ts` | The drawings: what touches, what stands apart, its colours at 3:1 |
| `tests/dom/<language>-<topic>-page.test.ts` | The page with its real HTML and script |
| `tests/e2e/<language>-<topic>.spec.ts` | What a reader does on it, and what needs layout |

`tests/helpers/colour.ts` works out contrast and colour blindness;
`tests/helpers/topic.ts` gives a page's whole style and its tokens. The
tests that open or read every page find the new one in the site map by
themselves.

## The last line

The topic's `href` in `src/site-data.ts`. From then on the page is in
the panes, the worker's list and the tests.
