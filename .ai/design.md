# Design

The look of Visual Grammar: the principles, the tokens, the shell's
anatomy and the drawing vocabulary of each topic. Status as of
2026-12-12: the shell, the tones and the tenses vocabulary are built;
the other vocabularies are **(planned)**. No contrast in this file has
been measured by a person and no ratio is recorded (0.23, 1.3); what
the automated rules hold is said under Tokens.

## Principles

1. **The picture comes first.** A page opens on its drawing, not on a
   paragraph. Words name what the drawing shows.
2. **One vocabulary per topic, with its legend.** A mark means one
   thing everywhere on a page, and across languages for the same
   topic where the grammar allows. The legend is on the page, next to
   the first drawing that uses it.
3. **Colour means something or is absent.** The site's own chrome is
   ink on paper. Colour is kept for what a drawing has to tell apart
   (past, present, future), and never carries a meaning alone: shape,
   position or a label carries it too.
4. **Whole first, then parts.** Every topic shows all of its items at
   a glance before any one in detail, so a reader sees the system.
5. **Calm and noise free.** No decoration, no motion that does not
   explain something; motion stops under `prefers-reduced-motion`.
   Everything around the page can be made smaller or put away.
6. **Both themes, any width, and paper.** Each page is checked light
   and dark, wide and on a phone, and prints usefully.
7. **Honest about limits.** A simplification is labelled as one on the
   page.

## Tokens

The values in use, as written in `src/assets/site.css`, in the shell
(`src/shell/css.ts`) and in the tenses page
(`src/english/tenses.html`). They are repeated in each of those three
places (decision #7; Q8).

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--page` | `#f9f9f9` | `#0b0b0b` | The page behind everything |
| `--surface` | `#ffffff` | `#191919` | Cards and panels |
| `--ink` | `#191919` | `#efefef` | Text; the chosen item |
| `--ink-2` | `#666666` | `#9c9c9c` | Secondary text, labels |
| `--grid` | `#e7e7e7` | `#303030` | Hairlines inside a panel |
| `--axis` | `#c2c2c2` | `#474747` | Axes; a card's hover border |
| `--border` | `rgba(11,11,11,.10)` | `rgba(255,255,255,.10)` | Card and pane borders |
| `--wash` | `rgba(11,11,11,.045)` | `rgba(255,255,255,.06)` | Hover and current-item fill |
| `--past` | `#f47230` | `#e76624` | Past, in a drawing |
| `--present` | `#00b894` | `#00a888` | Present, in a drawing |
| `--future` | `#257de0` | `#338ced` | Future, in a drawing |

Type: the system UI font, 16 px on 1.55; headings tight, with
negative tracking; small capitals-style labels at 10.5 to 12 px with
wide tracking. Corners: 14 px on cards and panels, 8 px on controls,
full on pills.

Contrast: no ratio is recorded. 1.3 measures every text and mark pair
in both themes and records the numbers here; text must reach 4.5:1,
marks and large text 3:1.

Since 2026-12-12 a browser test runs the accessibility rules of
axe-core, its contrast rule among them, on every page in both themes
and on the chrome in every tone, and fails on any violation
([testing.md](testing.md)). That rule judges text. It says nothing
about a mark in a drawing, and whether it can judge text that sits
on a gradient, as on a tone, is **(to verify, 0.23)**. Text on a tone
is therefore worked out by a unit test,
`tests/unit/tone-contrast.test.ts`: white text, white at 72% and
the 12% wash against every colour each tone's gradient passes
through, at 4.5:1, and the plain chrome's ink in both themes. Both
tests are a floor under the text, not the measurement 1.3 asks for.

## The shell

Built 2026-12-12 ([architecture.md](architecture.md) § The shell as
built), from the third input: a top bar with settings and theme, the
topics on the left, the page's own sub-topics on the right, and both
panes able to fold away. No designer has reviewed it (0.23).
Screenshots of the pages, settings, every tone and a phone with its
drawer are kept and compared by a test; a picture that changes is a
claim about the look and is reviewed like one
([testing.md](testing.md) § Screenshots).

Wide, 1280 px and more, both panes open:

```
+---------------------------------------------------------------+
| [=] Visual Grammar / English / Tenses          [:=] [o] [≡]   |
+----------------+-------------------------------+--------------+
| LANGUAGE       |                               | ON THIS PAGE |
| (English)(عربي) |                               | At a glance  |
|                |   the page                    | The grid     |
| ENGLISH        |                               | In detail    |
| # Overview     |                               |   Past simple|
| - Tenses    <  |                               |   ...        |
| . Prepositions |                               | Exceptions   |
|     [planned]  |                               |              |
| < Compact      |                               |              |
+----------------+-------------------------------+--------------+
     264 px                                           240 px
```

Both panes compact; the right one can also be hidden completely:

```
+---------------------------------------------------------------+
| [=] Visual Grammar / English / Tenses          [:=] [o] [≡]   |
+----+-------------------------------------------------------+--+
| EN |                                                       | -|
| #  |   the page                                            | -|
| -< |                                                       | =|
| .  |                                                       | -|
| >  |                                                       |  |
+----+-------------------------------------------------------+--+
 56 px                                                      30 px
```

Narrow: only the top bar; each pane is a drawer opened from its
button in the bar.

- **Top bar.** Left: the button that folds the left pane, the site's
  name (home), the language and the topic as a path. Right: the
  button that shows or hides the right pane, the theme button (it
  steps system, light, dark, and its icon shows which), settings.
- **Left pane.** Open: language chips, then the topics with icon and
  name; the current page has the washed row in bold; a planned topic
  is grey with a "planned" tag and is not a link. Compact: a badge
  with the language's code, then icons only, each with its name as a
  tooltip; planned topics faded. A topic with no icon of its own
  shows its first letter.
- **Right pane.** Open: the page's sections, their parts indented.
  Compact: a tick per entry, long for a section and short for a part,
  with its name as a tooltip; the current one is ink. Hidden: nothing
  is left on screen but the button in the bar.
- **Settings**, a panel under its button: Theme (System, Light, Dark);
  Colour tone; Topics pane (Open, Compact); On this page (Open,
  Compact, Hidden); App (Install).
- **Keyboard.** The bar's buttons, then the left pane, are first in
  the tab order. A drawer is `inert` until opened; opening moves
  focus into it; Escape closes it, or the settings panel, and returns
  focus to its button.
- A topic page's own bar is hidden inside the shell
  (`data-vg-standalone`).

### Colour tones

Built 2026-12-12. The theme decides the page: light or dark. A tone,
chosen separately, colours the chrome only, the top bar and the left
pane, as the themes of Slack do; the page keeps the theme's paper.
On a tone the chrome's text is white, in light and in dark alike.

| Tone | Painted as |
|---|---|
| Plain | The page's own colour; no tone |
| Aurora | Glows of violet `rgba(109,40,217,.50)`, teal `rgba(6,148,162,.45)` and green `rgba(16,185,129,.22)` on `#0b0f19` |
| Slate teal | `#0f2027` to `#1b3540` to `#2c5364`, at 160° |
| Nordic night | `#0a1628` to `#11264a` to `#1b3a66`, top to bottom |
| Ember | A glow of orange `rgba(234,88,12,.35)` on `#17141f` to `#2a1730` to `#3d1d24`, at 135° |
| Forest | `#0c1a14` to `#12301f` to `#1d4430`, at 165° |
| Graphite | A faint white glow on `#1c1f24` to `#121417`, top to bottom |

The gradient is fixed to the window, so the bar and the pane show one
continuous surface. On a tone: text `#ffffff`, secondary text white
at 72%, hover and current fill white at 12%, borders white at 14%.
The contrast of that text on every colour of each tone is worked out
by a unit test and reaches 4.5:1; no person has measured it in a
browser (0.23). See Tokens for what the automated tests do and do not
show.

Open points for the designer: every state of the compact panes; the
tick rail's small targets; whether a tone should tint anything on the
page; the home page has no drawing on it, which breaks principle 1;
the language chips will not scale past a handful of languages.

## Home and language pages

Built 2026-12-12. The home page: a heading and a lead, an "Install as an
app" button when the browser offers it, "Why pictures" (the aim, in two
short paragraphs), then the languages, with a search box once there are
nine or more. A language page: a heading, a lead, the topics. Cards sit
in a grid, each at least 300 px wide. A language card shows the name in
the language itself, how many topics are ready, and each topic with its
icon. A topic card shows an icon, the title (with the native title
beside it when there is one), one sentence and either "Open" or
"Planned". A planned card has no fill.

Topic icons, 24 px line drawings: tenses, a dot and a bar on an axis;
prepositions, a dot above a box; quantity, three rising bars;
conjunctions, two rings joined by a line.

## Drawing vocabularies

### Tenses

Built in the English tenses page, before this document: the markup
and style in `src/english/tenses.html` (first named
`english-tenses.html`), the marks drawn by
`src/english/tenses/draw.ts` from the data in `data.ts`. No linguist
has yet checked that each mark says what the tense means (1.1), and
no test can.

On one axis with **now** in the middle:

| Mark | Means |
|---|---|
| Dot | One complete event |
| Bar | An action that lasts |
| Fading end | Not finished, or the edge is not stated |
| Ring | The moment being talked about |
| Small dots | It repeats (a habit) |
| Dashed link | It matters at that later moment |

As a sketch, one shape per aspect, sliding along past, present,
future:

| Shape | Aspect | Means |
|---|---|---|
| Straight arrow | Simple | The whole event, at one moment |
| V | Continuous | In progress around that moment |
| Slope | Perfect | Completed before that moment |
| Wedge | Perfect continuous | Going on up to that moment |

Orange is past, green present, blue future; the row's label says the
same in words.

### Prepositions, quantity, conjunctions

**(planned)** Designed with the `design` skill when each topic's brief
exists (1.6, 1.11, 1.15), and again for Arabic where the grammar
differs (2.6, 2.10, 2.14, 2.18).

### Mixed directions

**(planned, 2.3)** How Arabic examples sit inside English prose, how
labels inside a drawing are set, and which way a timeline runs (Q11).
