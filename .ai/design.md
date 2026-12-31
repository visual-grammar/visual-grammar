# Design

The look of Visual Grammar: the principles, the tokens, the shell's
anatomy and the drawing vocabulary of each topic. Status: the shell and
the tones were built on 2026-12-12. The tenses vocabulary was redrawn
from its brief's review for 1.2: designed, built and reviewed by the
designer from pictures on 2026-12-20, its two small findings fixed the
same day (§ Tenses). The prepositions vocabulary and page were designed
for 1.6, and built for 1.7 and published on 2026-12-27
(§ Prepositions). The other vocabularies are **(planned)**.
The release line in settings and the refresh notice were designed on
2026-12-19 and built the same day (§ The release and the refresh
notice). The designer reviewed the shell on 2026-12-19 and its eight
findings were fixed the same day (0.23). The contrast of every colour
pair, text and marks, in both themes and every tone, was measured by
`tester` on 2026-12-20 (1.3): no text fails. What did fail was given its
fix here, and `frontend` built each fix the same day: the light time
colours (§ Tokens), the fading end and the pressed filter's swatches (§
Tenses → Contrast), the filters' focus ring (§ Tenses → The filters),
and the compact pane's planned topics (§ The shell).
`english-tenses-contrast.test.ts` works the new ratios of the time colours out
from the page's own tokens and agrees with the figures here to rounding;
they were not measured again in a browser. The designer looked at the
new pictures on 2026-12-25 and accepted them, but for four things, which
`frontend` put right by 2026-12-26: a fade with little room before now,
a fade that starts under a ring, the legend's thin bar, and the place of
the overview's NOW on a narrow window (§ Tenses → The build of 1.3,
reviewed). What the automated rules hold is said under Tokens.

## Principles

1. **The picture comes first.** A page opens on its drawing, not on a
   paragraph. Words name what the drawing shows.
2. **One vocabulary per topic, with its legend.** A mark means one
   thing everywhere on a page, and across languages for the same
   topic where the grammar allows. The legend is on the page, next to
   the first drawing that uses it.
3. **Colour means something or is absent.** The page is ink on
   paper. Colour is kept for what a drawing has to tell apart (past,
   present, future), and never carries a meaning alone: shape,
   position or a label carries it too. A colour tone, the reader's
   choice, paints the chrome around the page and never the page
   (§ Colour tones).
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

The values in use, as written in `src/assets/topic.css`, which every
topic page loads (#26), in `src/assets/site.css` for the generated
pages, and in the shell (`src/shell/css.ts`). A test holds the first two
to the same values (`tests/unit/topic-style.test.ts`).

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
| `--past` | `#ea580c` | `#e76624` | Past, in a drawing |
| `--present` | `#00957a` | `#00a888` | Present, in a drawing |
| `--future` | `#257de0` | `#338ced` | Future, in a drawing |
| `--thing` | `#7c3aed` | `#9670f5` | What a word places or moves, what it says how much there is of, and us, in a drawing (§ Prepositions; [drawings/](drawings/english-quantity.md)) |

The three time colours are written in the tenses page only
(`src/english/tenses.html`, once for light and twice for dark), and
`--thing` in the prepositions page only, the same way.

Type: the system UI font, 16 px on 1.55; headings tight, with
negative tracking; small capitals-style labels at 10.5 to 12 px with
wide tracking. Corners: 14 px on cards and panels, 8 px on controls,
full on pills.

Contrast: text must reach 4.5:1 (large text 3:1); marks, icons,
focus rings and an edge that is a control's only sign, 3:1. Every
pair was measured on 2026-12-20 by `tester` in Chromium (1.3), from
the built pages' computed colours and from their pixels, on every
page, in both themes and every tone. No text failed anywhere; the
lowest measured, 4.95:1, was the hovered "Compact" on Plain light,
which has taken the chrome's ink since (§ The shell). What failed,
and its fix, is said where it is drawn: the tenses marks and
swatches (§ Tenses → Contrast), the filters' focus ring (§ Tenses →
The filters), the compact pane's planned icons and the settings'
pressed choice (§ The shell). The compact rail's ticks, worked out
in 0.23, measured as worked out: 5.45:1 light and 7.17:1 dark; the
current tick, `--ink` on the page, is 16.70:1 and 17.12:1, worked
out (none was current when pictured).

The tokens that colour text and marks, against the three grounds
they lie on. The wash is composited exactly over the surface (each
channel 244.0 in light and 38.8 in dark), as `tester` did for the
marks; rendered text on the wash measured up to 0.15 higher. The
light `--past` and `--present` are new since the measure: their
ratios are worked out with the WCAG formula, by hand and by the unit
test below, which agree. The rest were measured where something is
drawn on that ground; worked out the same way, and agreeing with the
measure wherever both exist: `--ink` and `--axis` on the page,
`--future` on the light wash, and the dark time colours on the page
and the wash.

| Token | Theme | On `--surface` | On `--page` | On `--wash` | Held to |
|---|---|---|---|---|---|
| `--ink` | light | 17.58 | 16.70 | 15.99 | 4.5 (text), 3 (ring, legend) |
| | dark | 15.29 | 17.12 | 13.03 | |
| `--ink-2` | light | 5.74 | 5.45 | 5.22 | 4.5 (text), 3 (span, link, now line) |
| | dark | 6.40 | 7.17 | 5.46 | |
| `--axis` | light | 1.78 | 1.69 | 1.62 | none: a frame (§ Tenses → Contrast) |
| | dark | 1.89 | 2.12 | 1.61 | |
| `--past` | light | 3.56 | 3.38 | 3.24 | 3 |
| | dark | 5.29 | 5.93 | 4.51 | |
| `--present` | light | 3.76 | 3.57 | 3.42 | 3 |
| | dark | 5.82 | 6.52 | 4.96 | |
| `--future` | light | 4.13 | 3.92 | 3.75 | 3 |
| | dark | 5.12 | 5.73 | 4.36 | |

Until 2026-12-20 the light past was `#f47230` and the light present
`#00b894`: 2.88 and 2.54 on the surface, 2.62 and 2.31 on the wash,
under 3:1. A unit test, `tests/unit/english-tenses-contrast.test.ts`, works
the time colours and `--ink-2` out from the page's own tokens in
both themes and fails when a change brings one under 3:1 (§ Tenses →
Contrast says against which grounds).

Since 2026-12-12 a browser test runs the accessibility rules of
axe-core, its contrast rule among them, on every page in both themes
and on the chrome in every tone, and fails on any violation
([testing.md](testing.md)). That rule judges text. It says nothing
about a mark in a drawing, and text on a gradient, as on a tone, it
leaves "incomplete" and never judges: on 2026-12-19 it left fifteen
of the chrome's texts on Slate teal and on Aurora so, the reason
`bgGradient`, and passed all thirty-three on Plain (0.23). Text on a
tone is therefore worked out by a unit test,
`tests/unit/tone-contrast.test.ts`: white text, white at 72% and
the 12% wash against every colour each tone's gradient passes
through, at 4.5:1, the plain chrome's ink in both themes, and the
path's slashes at 3:1; and it was measured from the pixels in 0.23,
and again with every other pair in 1.3.

**Contrast mode** (`forced-colors: active`, as Windows' contrast themes
set it). The browser paints text, grounds and edges in the computer's own
colours and leaves a drawing as it is. So the tokens follow the computer's
ground, dark or light, and not the theme chosen in settings; the light
ground takes the colours of paper. A swatch that says which colour is
which keeps its own (`forced-color-adjust: none`).

## The shell

Built 2026-12-12 ([architecture.md](architecture.md) § The shell as
built), from the third input: a top bar with settings and theme, the
topics on the left, the page's own sub-topics on the right, and both
panes able to fold away. The designer reviewed every state from
fifty pictures on 2026-12-19 and accepted it with eight fixes, made
the same day (0.23; [tasks-notes.md](tasks-notes.md) § 0.23).
Screenshots of the pages, settings, every tone and a phone with its
drawer are kept and compared by a test; a picture that changes is a
claim about the look and is reviewed like one
([testing.md](testing.md) § Screenshots).

Wide, both panes open (from 1560 px they start so; from 1280 px the
right one starts compact):

```
+---------------------------------------------------------------+
| [=] Visual Grammar / English / Tenses          [:=] [o] [≡]   |
+----------------+-------------------------------+--------------+
| LANGUAGE       |                               | ON THIS PAGE |
| (English)(عربي) |                               | At a glance  |
|                |   the page                    | The grid     |
| ENGLISH        |                               | In detail    |
| # Overview     |                               |   Past simple|
|▎- Tenses       |                               |   ...        |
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
| EN |                                                       | <|
| #  |   the page                                            | -|
|▎-  |                                                       | -|
| .  |                                                       | =|
| >  |                                                       | -|
+----+-------------------------------------------------------+--+
 56 px                                                      30 px
```

Narrow: only the top bar; each pane is a drawer opened from its
button in the bar, its shadow on the page side only.

- **Top bar.** Left: the button that folds the left pane, the site's
  name (home), the language and the topic as a path, its slashes in
  secondary ink at 80%. Right: the button that shows or hides the
  right pane, the theme button (it steps system, light, dark, and its
  icon shows which), settings.
- **Left pane.** Open: language chips, then the topics with icon and
  name; the current page has the washed row in bold and a 3 px bar
  of the chrome's ink at its inline start (a logical inset, so it
  mirrors right to left); a hovered row has the wash alone. A planned
  topic is grey with a "planned" tag and is not a link. The current
  language's chip is filled with ink. "Compact", at the pane's foot,
  is in secondary ink, and takes the chrome's ink when hovered, as
  every other control of the chrome does (built 2026-12-20, 1.3;
  until then it kept its secondary ink on the hover's wash, 4.95:1
  on Plain light, the lowest text measured). Compact: a
  badge with the language's code, a link to the home page, then
  icons only, each with its name drawn beside it (**Names**, below);
  the current icon keeps its bar. A topic with no icon of its own
  shows its first letter.
- **Planned topics in the compact pane** are not drawn (decided by
  the designer and built 2026-12-20, 1.3). Until then they were faded
  to half strength: 2.07:1 on Plain light and 2.58:1 on Plain dark,
  under the 3:1 of an icon, and 3.22 to 3.33:1 on the tones
  (measured, 1.3). WCAG's exemption for an inactive control did not
  reach them: a planned topic is not a control, but a span with no
  role that takes no focus, and in the compact pane its icon was the
  only sign of it, a graphic held to 3:1. Raised to full
  `--c-ink-2` it would pass (5.45:1 light, 7.17:1 dark, about 6.7:1
  or more on a tone), but then only its shade would tell it from the
  topics that open, and that step is itself under 3:1 in dark
  (2.39:1) and on a tone: lightness alone, which principle 3 rules
  out. The compact pane is the reader's
  minimal, noise-free choice (input-003); it keeps what can be
  opened. The open pane, the drawer and the language page still list
  every planned topic with the word "planned". In the compact pane a
  screen reader had no words for them either, their label and tag
  being hidden **(to verify)**. For the owner to overturn (Q43); if
  so, the fallback is the icon in full `--c-ink-2` inside a dashed
  1 px ring of the same ink, the dash saying "not yet" as on the home
  page's "Add a language".
- **Right pane.** Open: the page's sections, their parts indented.
  Compact: the chevron that opens it again, then a tick per entry,
  each a 22 by 24 px target, long for a section and short for a part,
  in `--ink-2`, `--ink` when hovered, `--ink` and 4 px thick when
  current, with its name drawn beside it (**Names**, below); the rail
  scrolls,
  with no scroll bar, when the window is too short. Hidden: nothing
  is left on screen but the button in the bar.
- **Settings**, a panel under its button: Theme (System, Light, Dark);
  Colour tone; Topics pane (Open, Compact) and On this page (Open,
  Compact, Hidden), offered only from 1280 px, where the panes dock;
  App (Install when the browser offers it, otherwise a line on its
  menu); Version (built 2026-12-19, 0.50). The pressed choice is
  bold (650) and in `--ink`, the others regular in `--ink-2`: that
  is the state's sign, as the shell marks what is current, and the
  label meets its fill at 17.58:1 light and 15.29:1 dark. Its raised
  `--surface` fill on the `--wash` track, 1.10:1 light and 1.15:1
  dark (measured, 1.3), is a second, quiet cue, kept as it is and
  given no edge (decided 2026-12-20, 1.3). WCAG 1.4.11 asks 3:1 of
  what is needed to identify a state, and the weight and the ink
  identify it, the weight by shape, not by colour; forced colours
  drop the fill and keep the weight. An edge dark enough for 3:1
  would be a dark line round the choice, as loud as the focus ring
  and taken for it.
  "Contribute" is not drawn while `site.repo` is empty (Q46).
- **Names** of the controls that show only an icon: the bar's buttons,
  the compact panes' rows, a pane's chevron (built 2026-12-27, 1.4;
  until then the browser's `title`, which comes for a mouse alone). One
  small box in `--surface` on `--ink`, as the overview's tooltip, 8 px
  under a button of the bar, or beside a row on the side with room,
  always inside the window. It comes when a mouse has rested 350 ms,
  at once on Tab, and while a finger holds; not for a focus the shell
  gives back, as when settings close. It goes with the mouse, the
  focus, a click or Escape, and the mouse may move onto it (WCAG
  1.4.13). A screen reader does not hear it: the control has the name.
- **Keyboard.** The bar's buttons, then the left pane, are first in
  the tab order. A drawer is `inert` until opened; opening moves
  focus into it; Escape closes it, or the settings panel, and returns
  focus to its button. The focus ring is 2 px in the ink of what it
  sits on, never the control's own colour: the chrome's ink in the
  bar and the left pane, `--ink` in the right pane, settings and the
  notice; drawn inside the button in the compact rail, and at no
  offset, on 2 px of padding with 6 px corners, on the path's link.
  Measured in 1.3: 13.16:1 or more on Plain and 10.90:1 or more on
  every tone. A topic page's own controls keep the same rule
  (§ Tenses → The filters).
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
by a unit test and reaches 4.5:1 (see Tokens for what the automated
tests do and do not show), and was measured on 2026-12-19 (0.23):
in Chromium on Windows at scale 1, each text of the top bar and the
left pane laid, with its opacity, over the pixels its glyphs cover,
at 1600 by 900 with both panes open, at 1440 by 900 with the left
pane compact and with a row hovered, and in the 390 px drawer. On a
tone light and dark gave the same numbers, since the chrome does not
change with the theme. The lowest of each:

| Tone | Lowest | Where |
|---|---|---|
| Plain, light | 5.45:1 | the language in the path, `--ink-2` |
| Plain, dark | 7.17:1 | the same |
| Aurora | 6.73:1 | "العربية", white at 72%, in the drawer as it slides in; settled, 7.49:1 |
| Slate teal | 6.74:1 | "Compact", white at 72% |
| Nordic night | 6.81:1 | "Compact" |
| Ember | 9.14:1 | "planned", in the drawer |
| Forest | 7.55:1 | "Compact" |
| Graphite | 8.11:1 | "Language", in the drawer as it slides in; settled, 8.43:1 |

Aurora's and Graphite's lows were caught mid-slide: 0.23 pictured
the drawer 300 ms after opening it, while it still slid over another
part of the gradient. 1.3 ran 0.23's script again on the same build
and got 6.73 and 8.11 again; with reduced motion, the drawer
settled, 7.49 and 8.43. Both pass, and the lower, seen for a moment
as the drawer opens, is kept as the low (corrected 2026-12-20). The
other tones measured again within 0.1 in the same views, Slate teal
6.83. Outside 0.23's views, the hovered "Compact" measured lower,
5.10:1 on Slate teal and 5.11:1 on Nordic night, since it kept its
secondary ink on the wash; since 2026-12-20 it takes the chrome's
ink when hovered (§ The shell).

The path's slashes, hidden from screen readers and judged as marks
at 3:1, measured 2.13:1 on Plain light at 55%; at 80% since 0.23,
3.58:1 on Plain light, 4.92:1 on Plain dark and 4.98 to 6.54:1 on
the tones, measured again after the fix, the text's numbers above
unchanged, and again in 1.3 (the tones 4.98 to 6.57:1).

Settled in 0.23: a tone tints nothing on the page. The page is where
colour means past, present and future, and Aurora's green and Ember's
orange are close to `--present` and `--past`. Confirmed in 1.3: in
each theme and every tone, every computed colour of the tenses page
and every picture of it, slice by slice, is Plain's. The light
`--past` since 1.3, `#ea580c`, is the very orange of Ember's glow;
that changes nothing while the tone stays off the page.

Open points for the designer: the home page has no drawing on it,
which breaks principle 1, and on a phone its languages start about
650 px down; the designer proposes the languages above "Why
pictures" and, above them, a small still excerpt of the tenses
timeline with its legend, once 1.1 settles the tenses brief. The
language chips will not scale past about six, two rows; past that,
one button with the current language's native name opening a list
in the pane, native and English names, with a filter (Phase 3).
Ember's orange glow sits under the page, so on a desktop its chrome
shows no orange, though its swatch does (open: not a contrast fault,
so outside 1.3). Whether iOS Safari joins the bar and the pane into one
surface, since it ignores `background-attachment: fixed`: the owner
found the app all good on an iPhone on 2026-12-25 (0.24), with no
closer look at that join.

### The release and the refresh notice

**Built 2026-12-19 (0.50, 0.51); designed the same day in 0.48, from
input-006, Q36, Q37 and decision #25.** The architect's answers of
2026-12-19 (0.46, #25) are folded in. Built as written, but for what
"As built" lists at the end of this section. No designer has looked
at it in a browser; the pictures below were looked at by `frontend`,
and by the designer in 0.23, who found the notice sound.

**Purpose.** Settings says which release the reader has open, so that
a fault can be reported against it, and whether a newer one is out.
When a newer one is found, a small notice floats at the bottom of the
page with Refresh. It stays until pressed or closed. Once closed it
does not come back for that release, and settings goes on offering
Refresh (Q37). A later release than the one closed brings it back.
It has no colour, no icon and no motion beyond its entrance: the
words carry every state.

#### The words, state by state

| State | Settings, under "Version" | The notice | Heard, once |
|---|---|---|---|
| First check not answered yet | The release line; the status line empty, keeping its height | None | Nothing |
| A release, up to date | `0.4.0 · commit 3f9c2ab`, then "Up to date." | None | Nothing |
| A newer release is ready | The release line, then "A new version is ready." [Refresh] | "A new version is ready" [Refresh] [Close] | "A new version is ready. Refresh is at the bottom of the page and in Settings." |
| The notice closed | As above: settings still offers Refresh | None, until a later release | Nothing |
| Refreshing | [Refreshing…], not pressable | [Refreshing…], not pressable | "Refreshing." |
| A local build (asks nothing) | `0.4.0 · local build`, then "A local build, not a release: nothing to check." | None | Nothing |
| Opened from a file | The release line, then "Opened from a file: there is no site to check." | None | Nothing |
| Offline | The release line, then "Offline: could not check for a new version." | None | Nothing |
| Check failed while online | The release line, then "Could not check for a new version." | None | Nothing |

- **No "Checking…" state.** A check is one small request. A word
  that flashes on every visit is noise. The status line keeps its
  last answer until the next one comes. Checks run after the page
  loads, when it is shown again and hourly while in view (#25).
- **No "Refresh failed" state.** Refresh always ends by loading the
  page again (#25); if the host still serves the old release, the new
  page finds it so and the notice comes back.
- **The release line.** The number exactly as in `package.json`, with
  no "v". A middle dot, hidden from screen readers. Then "commit" and
  the first seven characters of the commit, in lower case, as git
  shortens it. The line is plain, selectable text, not a link, with no
  date (Q36) and no full commit. If a build knows no commit, the line
  shows the number alone. The number is in `--ink` at the panel's
  control size; the rest is in `--ink-2` at its note size, with
  tabular figures, in the shell's own font (no monospace face is
  added).
- **The new release's number is not shown.** The notice is for every
  newer build (Q36), and most builds keep the number, so "0.4.0 is
  ready" would often name the number already running.
- The ellipsis is the single character "…". All text is in sentence
  case. Settings' notes end with a full stop, as its notes do today;
  the notice's one line has none.

#### Settings

A last section, "Version", after App. It uses the panel's own `h3`,
`.note`, `.stack` and `.btn`. Refresh here is the ordinary outlined
`.btn`, the same weight as Install. It sits on the status line's row
and wraps under it if the panel is narrow.

```
| APP                                |
| [v Install as an app] [Contribute] |
|                                    |
| VERSION                            |
| 0.4.0 · commit 3f9c2ab             |
| A new version is ready.  [Refresh] |
+------------------------------------+
```

#### The notice

Wide, both panes open. It is centred on the page column, between the
docked panes at their current widths (open, compact or hidden; on the
home page, the whole width):

```
+----------------+--------------------------------------------------+------------+
| topics         |  the page                                        | ON THIS    |
|                |                                                  | PAGE       |
|                |   +------------------------------------------+   |            |
|                |   | A new version is ready  [Refresh]  Close |   |            |
|                |   +------------------------------------------+   |            |
|                |                                                  |            |
+----------------+--------------------------------------------------+------------+
                        float gap above the window's bottom edge
```

Narrow: as wide as its content, never wider than the window less the
side inset each side. At 390 px it holds one line, as above. Narrower,
the message wraps first. Below about ten characters' width for the
message, the two buttons drop to a second line at the end (320 px
drawn):

```
+----------------------------------------+
| [=] Visual Grammar / Tenses  [:=][o][≡]|
+----------------------------------------+
|  the page                              |
|                                        |
| +------------------------------------+ |
| | A new version is ready             | |
| |                   [Refresh]  Close | |
| +------------------------------------+ |
+----------------------------------------+
   float gap + safe-area inset above the bottom edge
```

A phone with a drawer open: the notice stays in place under the
drawers' backdrop. It is dimmed and `inert`, so neither a finger nor
the keyboard reaches it, and it is back as soon as the drawer closes.
Settings, when open, lies above it.

```
+-----------------------------+--------+
| topics drawer (toned)       |/ dim //|
|                             |////////|
|                             |//+-----|
|                             |//| A n…|  <- under the backdrop, inert
+-----------------------------+--+-----+
```

- **Anatomy.** A panel: `--surface`, a 1 px `--border`, the corner of
  cards and panels, and the settings panel's shadow. The shell's text
  size. The message is in `--ink` and takes the free width. Refresh
  has the `.btn` shape, filled `--ink` with its label in `--surface`.
  It also has a transparent 1 px border, so that forced colours (high
  contrast) still draw its edge. Its minimum width fits
  "Refreshing…", so the button does not jump when the word changes.
  Close has the `.btn` shape with no fill or border, its label in
  `--ink-2`. Gaps are the `.stack` gap.
- **Stacking.** Fixed, above the page and the docked panes, below the
  top bar, the backdrop, the drawers and settings: a layer of its own
  between the panes (40) and the bar (60).
- **Room.** While the notice shows, `<html>` gets a bottom scroll
  padding and `<body>` a bottom padding, each equal to the notice's
  height plus twice the float gap. The page's last line can then
  scroll clear of it, and a focused link is never hidden under it
  (WCAG 2.4.11). Both go when the notice goes, and in print.
- **States.** *Hidden*: no newer release; closed for this release;
  opened from a file; a local build; print. *Shown*: as drawn.
  *Hover*: Refresh's label is underlined and its fill is unchanged (a
  wash would not show on ink). Close gets the `--wash` fill and an
  `--ink` label. *Focus*: a 2 px `--ink` ring, offset 2 px, on both
  buttons. It is set as `--ink` and not as the shell's
  `currentColor`, which on Refresh is the surface colour and would
  vanish against the panel. *Refreshing*: the word changes, with
  `aria-disabled="true"`. Colours stay the same: the word says it,
  and no greyed-out text drops below 4.5:1.

New measures, as constants beside the pane sizes in
`src/shell/panes.ts`:

| Measure | Value | Why |
|---|---|---|
| Float gap | 16 px, plus `env(safe-area-inset-bottom)` | Clear of the bottom edge and a phone's home bar |
| Side inset | 10 px | The settings panel's inset from the window's edge |
| Rise | 8 px | The entrance's travel |
| Layer | 50 | Between the docked panes (40) and the bar (60) |

#### Keyboard, screen reader, motion

- **Focus order.** The notice is a region named "New version" in the
  shell's shadow root, after the right pane and settings. The shell
  stands first in `<body>`, so the notice comes before the page's own
  content: the bar, the left pane, the right pane, then Refresh, then
  Close. Its appearance never moves focus. In settings, Refresh is
  the last stop.
- **Keys.** Enter or Space presses either button. Escape closes the
  notice when focus is inside it, and never from elsewhere: Escape
  already closes settings and drawers. A notice closed from the
  keyboard sends focus to the settings button, where Refresh is still
  offered. Closed with a pointer, it moves no focus.
- **Heard.** One polite status (`role="status"`), visually hidden. It
  sits in the shell's shadow root from the start, so that it is in
  the accessibility tree before any text arrives. The visible notice
  is not itself live, and buttons are never read as part of an
  announcement. The status speaks once per release found, not on each
  later check, and not at all for a release whose notice was closed.
  Refresh is described by the message (`aria-describedby`), so
  tabbing to it reads "Refresh, button, A new version is ready". The
  Close button's name is "Close the notice", which begins with its
  visible word. In settings, the release line reads "Version, heading;
  0.4.0 commit 3f9c2ab". Whether a status inside a shadow root is
  spoken by NVDA and VoiceOver is **(to verify)**: axe-core cannot
  show it.
- **Motion.** The notice comes in with a fade and a rise, on the
  drawers' transition, and leaves at once. Under
  `prefers-reduced-motion` it just appears. Refreshing has no
  spinner: the word is the state.

#### Directions

The notice and the line use logical properties only (inline start
and end, `gap`). On a right-to-left page they mirror. The notice's
order runs message, Refresh, Close from the inline start, so on an
Arabic page the message sits at the right and Close at the left. The
notice stays centred on the page column wherever the panes are, so it
does not move (the shell's right-to-left layout: 2.4). In the release
line, the number and the commit are each isolated with `dir="ltr"`,
so they never reorder inside right-to-left text. The line still runs
number, then commit, from the inline start. The words stay English
until the shell has an interface in another language, which no task
plans.

```
right to left:   +------------------------------------------+
                 | Close  [Refresh]  A new version is ready |
                 +------------------------------------------+
```

#### Tones, themes, contrast

Tones change nothing here. Settings and the notice are on the theme's
paper in every tone, as settings is today, and the notice never
overlaps the toned chrome: it is centred between the docked panes,
and under the backdrop when a drawer is open. The ratios were worked
out from the token values with the WCAG formula on 2026-12-19, and
measured in Chromium on 2026-12-20 (1.3), the same in all seven
tones. They agree to rounding, but for the panel's edge, measured
with its shadow under it (worked out: 1.2 and 1.5).

| Pair | Light | Dark | Target |
|---|---|---|---|
| Message, number: `--ink` on `--surface` | 17.58:1 | 15.29:1 | 4.5 |
| Refresh label: `--surface` on `--ink` | 17.58:1 | 15.29:1 | 4.5 |
| Commit, notes, Close: `--ink-2` on `--surface` | 5.74:1 | 6.40:1 | 4.5 |
| Close and settings Refresh hovered: `--ink` on `--wash` over `--surface` | 15.99:1 | 13.16:1 | 4.5 |
| Focus ring and Refresh's fill against the panel: `--ink` on `--surface` | 17.58:1 | 15.29:1 | 3 |
| The panel's edge: `--border` against `--page` | 1.07:1 | 1.36:1 | none |

The panel's edge is as soft as the settings panel's. It is a
container, not a control: the shadow and the ink Refresh mark it. In
dark the shadow barely shows, so whether the notice stands out
enough over the tenses page's cards is to be judged on the new
screenshots.

#### Print and screenshots

- **Print.** Hidden. The whole shell already is (`#vg-shell`), and
  the bottom room added for the notice is removed.
- **Screenshots.** Of the kept pictures, only `settings.png` should
  change: it gains the Version section. Its stamp must be fixed in
  the test (a set number and commit), and its status settled before
  the picture is taken, or the picture changes with every commit.
  No other kept picture may show the notice. New pictures, proposed
  for 0.51: the notice on the tenses page wide, in light and in dark;
  on a 390 px phone; the same phone with the topics drawer open over
  it; settings in the "ready" state.

**Not in it.** A "Check now" button, a list of what changed, the new
release's number, an icon (the shell has no close or refresh icon, and
this design adds none: Close is a word), colour, a spinner.

**As built (2026-12-19).** In `src/shell/version.ts`, its styles in
`src/shell/css.ts`, its measures in `src/shell/panes.ts`. Where the
design left a choice, or two lines differed:

- A local build's line is `0.4.0 · local build`, as the table has it,
  not the number alone.
- A local build and a page from a file each ask nothing; a local
  build opened from a file says it is a local build.
- Known offline (`navigator.onLine` false), the page asks nothing and
  says "Offline: …". A check that gets no answer after a newer
  release was found keeps "A new version is ready."; after "Up to
  date." it says it could not check.
- Refresh's least width is `11ch` and its padding, which holds
  "Refreshing…" in the system fonts seen; not measured per font.
- A close is "from the keyboard" when its click has no pointer behind
  it (`detail` 0).
- The pictures kept: `settings.png` (up to date) and, new,
  `settings-ready.png`, `notice-light.png`, `notice-dark.png`,
  `notice-phone.png` and `notice-phone-drawer.png`, all taken on a
  build stamped `0.4.0` and commit `3f9c2ab…` by the test. At 390 px
  the notice holds one line, as drawn. In dark, the panel's edge over
  the tenses page's cards is soft, as foreseen; it reads by its
  shadow and the light Refresh (to be judged by the designer).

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

The search box, not shown before nine languages, has an edge that is
the field's only sign, and so is held to 3:1: 1 px of `--ink-2`,
5.45:1 against the page in light and 7.17:1 in dark (worked out;
built 2026-12-20, 1.3, in place of a `--border` edge at 1.18 and
1.49:1). Its placeholder, `--ink-2` on `--surface`, is 5.74:1 and
6.40:1.

Topic icons, 24 px line drawings: tenses, a dot and a bar on an axis;
prepositions, a dot above a box; quantity, three rising bars;
conjunctions, two rings joined by a line.

## Drawing vocabularies

### Tenses

Built in the English tenses page: the markup and style in
`src/english/tenses.html` (first named `english-tenses.html`), the
marks drawn by `src/english/tenses/draw.ts` from the data in
`data.ts`. The page was drawn before this document. The linguist's
brief of 2026-12-19 says what a drawing of each form may claim, and
its review found marks that said more than the grammar (findings 9
to 13) and the rings named three ways (31)
([languages/english/tenses.md](languages/english/tenses.md)). The
designer answered them on 2026-12-20 for 1.2, from the code and the
kept pictures; the linguist gave the words the same day (the brief's
Follow-up 2026-12-20), and `frontend` built it the same day. The
designer reviewed the build on 2026-12-20 from pictures and the
code, not in a browser (§ The build, reviewed). What follows is the
vocabulary as built on 2026-12-20; a change not yet built is marked
**(planned)**. No test can say that a mark says what a form means:
that is for the linguist, in each review.

#### The marks

One axis, with **now** in the middle and a dotted line through it. A
full drawing (a card) names the axis PAST, NOW and FUTURE under it;
a compact strip (a row of the overview) has no words and no
arrowheads.

| Mark | What it is | Means | Never to be confused with |
|---|---|---|---|
| Dot | A filled circle on the axis, in the time's colour, edged with a 2 px stroke of `--surface`; one size | One complete event, at that time | The ring (hollow, in ink); small dots (smaller, several) |
| Bar | A thick rounded bar on the axis, in the time's colour | An action that lasts | The thin bar (4 px, against the bar's 14, or 10 in a strip) |
| Thin bar | A bar 4 px thick on the axis, in the time's colour, at full strength | Not limited in time: it holds now, and often in general | The bar (its thickness); the axis (grey, 1.5 px, end to end, with an arrowhead) |
| Fading end | The end of a bar, a thin bar or a span broken into three pieces at the mark's own height and full strength, each shorter and further out: 6, 4 and 2 px long after gaps of 3, 4 and 5 px (§ Contrast). **Planned (1.3):** where little room is left before now, two pieces (§ How the marks combine) | The edge is not stated: not finished, or the start not given | Small dots (round, larger, evenly spaced, edged with the surface); the dashed link (even dashes on a curve under the axis); a hard end, which says the edge is there |
| Small dots | Small circles evenly spaced along the axis, in the time's colour, none on now | It repeats (a habit) | The dot (one, larger); a fading end |
| Ring | A hollow circle on the axis: a 2 px `--ink` ring filled with `--surface` | The moment it is seen from: a past moment, now or a future moment | The dot (filled, in colour) |
| Span | A hairline in `--ink-2` above the axis, over one dot; its earlier end fades, its later end is a short tick down to a ring | The dot under it happens at some time in this stretch; the form does not say when | The thin bar (on the axis, in colour); the dashed link (dashed, curved, under the axis); the axis |
| Dashed link | A dashed curve in `--ink-2` under the axis, from a dot to a ring; in full size an arrowhead at the ring | What happened at the dot matters at the ring | The span (solid, straight, above the axis) |

Retired on 2026-12-20 (1.2): the pale bar, the present simple's band
at 38% of its time's colour, and the big dot, the past continuous's
"short event". The pale bar was in no legend; read by the legend it
said "a bar with fading ends", an action that lasts. It also lay at
1.45:1 on the surface in light and 1.87:1 in dark (worked out from
the tokens): a mark under 3:1 by design, and likely lost on paper
(finding 12). The big dot was a second size of dot that no legend
named (finding 11). With it gone the dot has one size.

#### How the marks combine

- The marks of the situation (dot, bar, thin bar, small dots and
  their fading ends) take the colour of the form's time: orange
  past, green present, blue future. The frame and the structure
  (axis, now line, ring, span, link) are in ink or secondary ink.
  The row's label and the group's heading say the time in words.
- A hard end says the edge is there; a fading end, that it is not
  stated. Each means the same on a bar, a thin bar and a span. A
  span with no fading start begins with a tick down, the twin of its
  later end: a hard start (as built; no form uses it). A fading end
  says it by its broken shape, never by faintness: every piece is at
  its mark's full strength (§ Contrast).
- **A fading end stays in its time.** It never crosses the now line
  unless its mark reaches now. A mark wholly before now has its
  later fade stopped 1 px short of the line, one wholly after now
  its earlier fade. A mark that reaches now keeps its fades: after
  the present perfect continuous's ring the fade is its "it may go
  on". Past the line a fade would say that a past action may reach
  the present, or a future one begin before it, which neither form
  says. The stop is met only in a strip whose axis is shorter than
  about 250 px (the grid's cells, the overview on a phone), where a
  fade's 24 px is a large share of the axis: by the later fade of the
  past continuous and of the past perfect continuous, and the earlier
  fade of the future continuous. Wide, the same fades end short of
  the line, so the rule makes a narrow strip say what a wide one
  says. Decided by the main session on 2026-12-20 after the narrow
  pictures; accepted by the designer the same day.
- **A fade is never cut** (built 2026-12-26, 1.3; decided by the
  designer 2026-12-25). Cut, it can be left with one piece, and one piece at
  the bar's height and full strength is a short bar standing after a
  long one, not an end breaking up. Instead a fade is drawn in whole
  pieces that suit its room, the distance from where it starts to its
  stop. With 24 px or more, or no stop, it is whole: three pieces.
  From 17 px, its first two, 6 and 4 long after gaps of 3 and 4.
  Under 17 px, the **short fade**: 3 and 2 long after gaps of 2 and
  3, 10 px in all. A piece that does not fit whole is not drawn. So at
  every width the page is made for a fade has at least two pieces,
  each shorter and further out, and says the same: the edge is not
  stated. The figures are under § Sizes.
- **A fade that starts under a ring is counted from the ring's edge**
  (built 2026-12-26, 1.3; decided by the designer 2026-12-25). The three
  perfect continuous bars end at the middle of a ring, which hides
  the fade's first gap and part of its first piece. While that piece
  was pale it still read as fading; at full strength what is left of
  it joins the bar, which then seems to run on past its moment, 9 px
  in a strip, where the form says "up to now" or "until then".
  Counted from the ring's outer edge, 5.5 px from its middle in a
  strip and 7 in a card, the first gap shows, the bar ends at its
  ring, and what may come after stands clear of it. It holds for a
  bar and a thin bar, not for a span, which lies above its ring.
- A dot at a place on the axis says its time is fixed (the brief).
  Where the form does not fix it, the dot is under a span
  (finding 13).
- A ring marks the moment of every form seen from one: the
  continuous, the perfect and the perfect continuous, in each time;
  at now for the present ones, as the brief's "reference moment:
  now" (the linguist's Follow-up 5). The simple forms have none: the
  brief needs none for the past and future simple, and the present
  simple's now is the now line. A ring at now has no label, since
  the axis's NOW names that place; elsewhere it is labelled "past
  moment" or "future moment" (31; Follow-up 1).
- A span is over one dot and ends at a ring. A dashed link runs
  from a dot to a ring, the earlier to the later.
- In each time the perfect and the perfect continuous are drawn
  over the same stretch, so that the two can be compared: an event
  at some time in it, or the activity over it.
- Small dots leave now empty: a habit is not said to be happening as
  one speaks.
- Each aspect keeps its marks in all three times and the time moves
  them, except the simple: "simple" does not mean the same in each
  time (the brief), so the present simple is drawn otherwise. The
  future perfect forms reach back before now, as the brief says
  they may.
- A past form with no past time (an unreal condition, a wish,
  politeness, reported speech) is never drawn on the axis, where its
  place would be false. The page says it in words.
- Words on a drawing are the linguist's. They name a mark's role
  ("in progress", "past moment"), never a rule.

#### The legend, as on the page

Built 2026-12-20. Above the overview, four to a row when wide and
one to a row when narrow, then the three colour keys under a
hairline. Each icon is drawn in `--ink` in a frame 46 by 18 px; the
name is in `--ink`, the words in `--ink-2`. The words are the
linguist's (the brief's Follow-up 2026-12-20, 1 to 3). The three
new icons were drawn by `frontend`, this table having given them in
words only; accepted as drawn.

| Icon, as drawn | Words |
|---|---|
| A dot, radius 6.5 | **Dot** — one complete event |
| A bar 38 by 12 | **Bar** — an action that lasts |
| A bar 12 long and 4 high, with three fading pieces each side, 4, 3 and 2 long and 2, 2 and 3 apart outwards. **Planned (1.3):** a bar 26 long with the short fade each side | **Thin bar** — not limited in time: it holds now, and often in general |
| A bar 20 long and 12 high, then three fading pieces, 6, 4 and 2 long after gaps of 3, 4 and 5, as on a strip | **Fading end** — not finished, or the edge is not stated |
| Four small dots | **Small dots** — it repeats (habit) |
| A ring, radius 6, 2 px | **Ring** — the moment it is seen from |
| A hairline 4 px from the top, fading in from the left in three pieces, 4, 3 and 2 long and 2, 3 and 3 apart outwards, and ticking down at its end; a dot under its middle | **Span** — at some time in this stretch; the form does not say when |
| A dashed curve | **Dashed link** — it matters at that later moment |

Every icon is in full `--ink`, 17.58:1 light and 15.29:1 dark (built
2026-12-20, 1.3; until then the fading pieces were pale, the faintest
at 1.46:1). The three icons with a fade, in the 46 by 18 frame, every
rect and circle `class="lg"`, nothing with an opacity:

```
Thin bar    rects at y 7, height 4: x 0 w 2, x 5 w 3 (rx 1);
            x 10 w 26 (rx 2); x 38 w 3, x 44 w 2 (rx 1)
Fading end  rects at y 3, height 12: x 1 w 20 (rx 4); x 24 w 6, x 34 w 4 (rx 2); x 43 w 2 (rx 1)
Span        rects at y 3.25, height 1.5, rx .75: x 12 w 4, x 6 w 3, x 1 w 2;
            the path M18 4H41V10 (stroke currentColor, 1.5); the dot at cx 29.5, cy 12, r 4.5
```

**The thin bar's icon was redrawn** (built 2026-12-26, 1.3; decided
2026-12-25). With its pieces pale the 12 px bar was plainly the
mark. In full ink the picture shows a dash between six near-square
dots, close to the Small dots two entries on, in the one place where
the marks are taught. With the short fade each side, 3 and 2 long
after gaps of 2 and 3, the bar is 26 of the 46 px and the icon reads
as what it names: a thin bar, breaking up at both ends.

Heard: each icon has `aria-hidden="true"` (built 2026-12-20, after
the review below), so that a screen reader hears the words alone
("Dot — one complete event"); a DOM test holds the attributes. The
owner heard the words alone with VoiceOver on an iPhone, 2026-12-31
(1.4).

#### The twelve, as drawn

Positions are 0 to 100 on the axis, now at 50. Words in quotation
marks are the drawing's labels, shown in a card only. All twelve
built 2026-12-20.

| Form | Drawn as | From |
|---|---|---|
| Past simple | A dot at 24, "finished event" | As before 1.2 |
| Past continuous | A bar from 12 to 40, both ends fading, "in progress"; a ring at 26, "past moment" | 11: the ring for the big dot; the bar centred on it |
| Past perfect | A span from 6, fading, to the ring at 36, "past moment"; a dot at 21, "earlier event"; a link from it to the ring | 13: the span, and the brief's "the time need not be known" |
| Past perfect continuous | A bar from 6 to the ring at 36, "lasting until then", fading after it; the ring "past moment" | 10: the fading end; the bar from 6 |
| Present simple | A thin bar from 6 to 94, both ends fading; small dots at 12, 27, 42, 58, 73 and 88; "repeats · not limited in time" | 12: the thin bar for the pale bar; the label, Follow-up 12 |
| Present continuous | A bar from 36 to 64, both ends fading, "in progress"; a ring at now | 10: the fading start; the ring (Follow-up 5); the bar centred on now |
| Present perfect | A span from 20, fading, to the ring at now; a dot at 35, "at some time"; a link to the ring | 13: the span; 31: the ring unlabelled (Follow-up 1) |
| Present perfect continuous | A bar from 20 to the ring at now, fading after it, "up to now" | 9: the label; the ring (Follow-up 5) |
| Future simple | A dot at 76, "will happen" | As before; the span refused (Follow-up 6) |
| Future continuous | A bar from 62 to 90, both ends fading, "in progress"; a ring at 76, "future moment" | As before 1.2 |
| Future perfect | A span from 36, fading, to the ring at 86, "future moment"; a dot at 61, "done"; a link to the ring | 13: the span; 31: the label |
| Future perfect continuous | A bar from 36 to the ring at 86, "lasting until then", fading after it; the ring "future moment" | 10: the fading end |

The perfect continuous forms keep a hard start. Their central use is
how long, from a start that *for* or *since* gives; the brief allows
a start "stated or not", and a picture shows the central use (its
simplification 3); the linguist agreed (Follow-up 7). The future
simple keeps its dot at a place, though the brief gives it only
"after now": the simple aspect views an event as a whole at its own
time, often given (*tomorrow*). The linguist refused a span from now
(Follow-up 6): a span ends at a ring, and the future simple has no
moment it is seen from, so a span would add a claim the form does
not make. What the dot claims is said in words instead: the card's
Starts reads "After now, often at a stated time."

#### Tried on the hard cases

The present perfect has the most uses. Its picture draws the result
now and experience: a span whose start fades, as *ever* has none.
News would be a short span just before now; a state up to now, a bar
from a hard start to the ring at now; a period not over (*this
week*), a span with a hard start over small dots. The vocabulary has
the marks for each, and the page draws the central use and says so.
The future perfect as an assumption about the past (*he'll have
found it*) lies inside its span, which reaches back before now. Uses
that leave the axis are not drawn: the present perfect in a time
clause about the future, the present simple for a timetable or a
story. A past form with no past time is never drawn.

#### Sizes

Constants in `draw.ts`, not tokens: the page keeps its own (#7). A
strip is drawn at the width of its box, which the page measures, and
drawn again when the box changes (`page.ts`).

| Measure | Full | Compact |
|---|---|---|
| Height; the axis from the top | 134; 62 | 34; 15 |
| Axis inset at each end | 26 | 10 |
| Bar | 14 high, corners 4 | 10 high, corners 4 |
| Thin bar | 4 high, ends rounded | The same |
| Dot; ring; small dot, radius | 7; 6; 5.5 | 5.5; 4.5; 4.5 |
| Span | 1.5 hairline, 12 above the axis; its tick down to 1 above the ring | 10 above the axis, 2 px clear of a focused row's ring |
| Dashed link | 1.5, dashes 4 and 3; from 11 below the axis, its control point 42 below; an arrowhead at the ring | From 8 below, its control point 20 below, so 14 below at its deepest, 2 px clear of a focused row's ring; no arrowhead |
| Fading pieces | 6, 4 and 2 long, after gaps of 3, 4 and 5 from the mark's end outwards, at full strength; 24 px in all; corners `min(2, h/4)`, so 2 on a bar and 1 on a thin bar | The same; a piece that does not fit whole before its stop is left out |
| The short fade | 3 and 2 long, after gaps of 2 and 3; 10 px in all; the same corners; under 17 px of room (§ How the marks combine) | The same |
| A fade's start | Its mark's end; where a ring lies there, the ring's outer edge, 7 further out | The same; 5.5 further out |

A dot and a small dot are edged with a 2 px stroke of `--surface`,
so that one lying on a bar or a thin bar is cut out of it. A ring is
a 2 px `--ink` stroke filled with `--surface`, so that the now line
and a bar stop at its edge. The compact span and link leave both
about 2 px clear of a focused row's ring (§ The overview, Focus).

**The grid's strips do not size their cells.** `.mx td a .tl` has
`contain:inline-size`: the drawing takes no part in its cell's
width, so the cell can narrow and the drawing follow it. Without it
a strip, once drawn, set its cell's least width; when the window
narrowed the cell could not shrink, the strip stayed 235 px wide and
the table overflowed its panel (found by `frontend`, 2026-12-20).

**The fades that meet now or a ring, worked out.** Built 2026-12-26
(1.3), and every row held by `english-tenses-draw.test.ts`. From
the rules in § How the marks combine, in px from the strip's left
edge; each piece is given as its two ends. The overview's strip is
140 px wide in a 320 px window and 210 px in a 390 px one; the grid's
are 168 px on a phone and 194 or 204 px in the kept picture; the page
draws none at 180 px, which the tests use.

| Form, its fade | Strip | Starts at | Stop | Room | Pieces |
|---|---|---|---|---|---|
| Past continuous, later | 140 | 58 | 69 | 11 | 60 to 63, 66 to 68 |
| | 168 | 69.2 | 83 | 13.8 | 71.2 to 74.2, 77.2 to 79.2 |
| | 180 | 74 | 89 | 15 | 76 to 79, 82 to 84 |
| | 194 | 79.6 | 96 | 16.4 | 81.6 to 84.6, 87.6 to 89.6 |
| | 210 | 86 | 104 | 18 | 89 to 95, 99 to 103 |
| Past perfect continuous, later; from its ring | 140 | 58.7 | 69 | 10.3 | 60.7 to 63.7, 66.7 to 68.7 |
| | 168 | 68.8 | 83 | 14.2 | 70.8 to 73.8, 76.8 to 78.8 |
| | 180 | 73.1 | 89 | 15.9 | 75.1 to 78.1, 81.1 to 83.1 |
| | 194 | 78.1 | 96 | 17.9 | 81.1 to 87.1, 91.1 to 95.1 |
| | 210 | 83.9 | 104 | 20.1 | 86.9 to 92.9, 96.9 to 100.9 |
| Future continuous, earlier | 140 | 84.4 | 71 | 13.4 | 79.4 to 82.4, 74.4 to 76.4 |
| | 168 | 101.8 | 85 | 16.8 | 96.8 to 99.8, 91.8 to 93.8 |
| | 180 | 109.2 | 91 | 18.2 | 100.2 to 106.2, 92.2 to 96.2 |
| | 194 | 117.9 | 98 | 19.9 | 108.9 to 114.9, 100.9 to 104.9 |
| | 210 | 127.8 | 106 | 21.8 | 118.8 to 124.8, 110.8 to 114.8 |
| Present perfect continuous, later; from its ring | 140 | 75.5 | none | | 78.5 to 84.5, 88.5 to 92.5, 97.5 to 99.5 |
| | 180 | 95.5 | none | | 98.5 to 104.5, 108.5 to 112.5, 117.5 to 119.5 |
| Future perfect continuous, later; from its ring | 140 | 118.7 | none | | 121.7 to 127.7, 131.7 to 135.7; the third outside the strip |
| | 180 | 153.1 | none | | 156.1 to 162.1, 166.1 to 170.1, 175.1 to 177.1 |

The perfects' spans fade at their earlier end, away from now, and are
never stopped. In a card on a 320 px phone, 234 px wide, the room is
17.2 px for the past continuous, 17.5 for the past perfect continuous
and 20.8 for the future continuous: two whole pieces each. The
tightest room anywhere is the past perfect continuous's 10.3 px at
140 px. Its short fade fits down to a strip of 138 px, a page 318 px
wide with its scroll bar not counted; narrower, which the page is not
designed for, only its first piece is drawn.

**A fade near an end of the axis runs past it.** The fading pieces
are a fixed 24 px, and positions are shares of the axis. In a strip
whose axis is under 400 px, a fade that starts near an end of the
axis runs past that end: the present simple's at both ends and the
past perfect's span; in narrower strips also the past continuous's
start and the future continuous's end, and at 320 px the present
perfect's span and the future perfect continuous's end (from its
ring's edge, at 390 px too). At 320 px it runs up
to 17 px past, and its pieces are seen as far as the strip goes: the
present simple keeps its first two whole at each end, and so does the
future continuous at its end. It claims nothing, the axis's ends
being its frame and not a time, and a fade keeps its broken shape
while two pieces are there. Accepted (2026-12-20, and again from
1.3's pictures, 2026-12-25). In the same strip the present simple's
first and last small dots lie so near its ends that only 2 px of the
thin bar show beyond them, before the fade; the row still reads as a
thin line that carries dots and breaks up at both ends. Accepted.

#### Contrast

Measured on 2026-12-20 by `tester` in Chromium (1.3): the colour,
opacity and ground of every mark read from the page's computed style
and composited, then checked against the screenshots' pixels. What
this section had worked out before agreed with the measure to
rounding. A mark is held to 3:1 against what it lies on: the
surface; the page, for a group heading's swatch and a target card's
outline; the wash of a hovered or focused row or cell; and for a
swatch on the pressed filter, the ring of surface round it. What
failed was fixed the same day. The new figures are worked out from
the tokens with the WCAG formula, by hand and by
`english-tenses-contrast.test.ts`, which agree; the others are measured.

| Mark | Light | Dark | Before 1.3 |
|---|---|---|---|
| A past dot, bar, thin bar or small dot, and their fading pieces; a swatch, a use's bullet, a target card's outline: `--past` on the surface; the page; the wash | 3.56; 3.38; 3.24 | 5.29; 5.93; 4.51 | Light `#f47230`: **2.88**; **2.73**; **2.62** |
| The same in present, `--present` | 3.76; 3.57; 3.42 | 5.82; 6.52; 4.96 | Light `#00b894`: **2.54**; **2.41**; **2.31** |
| The same in future, `--future` | 4.13; 3.92; 3.75 | 5.12; 5.73; 4.36 | The same |
| A time's swatch on the pressed filter, against its ring of `--surface`: past; present; future | 3.56; 3.76; 4.13 | 5.29; 5.82; 5.12 | No ring: against the `--ink` fill, in dark, **2.89**; **2.63**; **2.99** |
| That ring against the `--ink` fill | 17.58 | 15.29 | None |
| Ring; the legend's marks and their fading pieces, `--ink` | 17.58 | 15.29 | The same, but the legend's fainter pieces **1.46** to **2.87** |
| Span and its fading pieces, link, now line, `--ink-2`; on the wash | 5.74; 5.22 | 6.40; 5.46 | The same, but the span's pieces **1.28** to **2.84** |
| Axis and arrowhead, `--axis`; on the wash | 1.78; 1.62 | 1.89; 1.61 | The same: a frame, not held to 3:1 |

Under 3:1 in bold. Every fading piece was pale before 1.3, at 55, 34
and 18% of its mark: a time's colour measured 2.08:1 at the most in
light and 2.61:1 in dark, and 1.19:1 at the least.

**The light time colours were darkened** (2026-12-20). Each kept its
hue and went down until it passed 3:1 on the wash of a hovered row,
its lowest ground: past from `#f47230` to `#ea580c`,
present from `#00b894` to `#00957a`, the same teal with its green and
blue scaled alike. Future, `#257de0`, passes everywhere, 3.75 at its
lowest, and was kept, so that no picture changed more than it must.
The new lowest, 3.24, leaves a little room for the anti-aliasing of
small marks. They stay an orange, a teal and a blue, a step deeper.
Dark is unchanged and passes everywhere, its lowest 4.36 (future on
the wash).

**The three stay apart.** Worked out by hand on 2026-12-20, and by
the test below, which holds every pair at 12 or more: each colour
taken to linear sRGB, passed through the simulation matrices of
Machado, Oliveira and Fernandes (2009) at full severity, and compared
as CIE 1976 ΔE in CIELAB (D65), where about 10 is told apart side by
side. Light: with normal vision every pair differs by about 80 or
more; under deuteranopia past and present by 64, present and future
by 64; under protanopia by 45 and 65; under tritanopia, the rarest,
past by over 100 from either, present and future by 15. Dark,
unchanged: deuteranopia 58 and 63,
protanopia 42 and 66, tritanopia present and future 15. The weakest
pair, present and future under tritanopia, is as far apart in light
as it already is in dark, and nothing rests on it: a mark's time is
also told by its place against the now line, and in words by the
row's label and the group's heading. In grey (print, achromatopsia)
the three light colours are near one shade (luminance 0.24, 0.23 and
0.20), which is why colour never carries the time alone.

**The fading end was redrawn, not raised** (2026-12-20). Its meaning
rests on its broken shape, and now the shape carries it alone: three
pieces at the mark's own height and full strength, each shorter and
further out, 6, 4 and 2 px long after gaps of 3, 4 and 5 px. They had
been 7, 5 and 3 px, 3 px apart and each paler, 24 px in all as now.
Raising the old pieces could not do it. In light, past and present
reach only a little over 3:1 at full strength, even darkened, so no
faded piece of theirs can reach it, and whatever the first piece did,
the second and third would stay under. Faintness is also what paper
loses first, and a fade whose pieces vanish leaves a hard end, which
says the opposite. So no piece is translucent: the fade says "not
stated" by breaking up and thinning out, which holds in print, in
grey and at any contrast.
Each piece keeps its mark's height, so a bar's fade stays a bar's
and a thin bar's a thin bar's. Opaque, the pieces cover the axis,
which shows only in the gaps, a hairline under 2:1 beside pieces of
3:1 or more: the break reads, at both sizes and in both themes (seen
in the pictures, 2026-12-25). Each piece carries the class `fade`, by
which a test finds it; none has an opacity.

- *Short of now.* As first built (2026-12-20), a piece the rule on fades
  cut to under 2 px was left out: narrower, a piece at full strength
  lies across two half-covered pixels at half its contrast. In the
  overview's strip on a 320 px phone the past continuous's later fade
  and the future continuous's earlier one so kept one piece each, 6 px,
  and the past perfect continuous two, 6 and 2.8 px, the first half
  hidden by its ring. The linguist accepted the rule because a fade cut
  short "still has its broken shape" ([the
  brief](languages/english/tenses.md), its second review); in the first
  pictures of 1.3 one piece had not. The short fade (built 2026-12-26,
  1.3) gives it back: no fade is left with one piece at 320 px or more,
  and no piece is ever under 2 px, with nothing cut (§ How the marks
  combine; § Sizes).
- *The present simple*, the hardest drawing: its thin bar's pieces
  are 4 px high with corners of 1, so the middle one, 4 by 4, is a
  rounded square and never a dot; its small dots are round, 9 to
  11 px across and edged with the surface. In its card the pieces
  read as dashes, not as repetition: a third of the dots' height,
  with no edge cut round them, shortening, and past the bar's end,
  where the dots sit on the bar at even steps (seen 2026-12-25).
- *The perfects*: the span's fading start, in full `--ink-2`, is
  three dashes above the axis, shortening outwards; the dashed link
  is an even dash on a curve under the axis. Place, line and rhythm
  tell them apart.
- *On the wash and on paper*: every piece is as strong as its mark,
  3.24:1 at the least in light.

Whether "fading end" still names the mark, now that it thins out
rather than pales, was the linguist's word: it does, since *fade*
is also to disappear little by little, and the words after the dash
carry the meaning (2026-12-20); nothing on the page or in the brief
changes.

**The axis is not held to 3:1** (decided 2026-12-20), and was kept as
it was. It is the frame: a mark's time is read against the now line,
in `--ink-2` at 5.74 and 6.40:1, against the words PAST, NOW and
FUTURE under a card's drawing and in the overview's head, and by the
time named over each of the grid's columns; the arrowhead says in a
shape what those words say. WCAG 1.4.11 asks 3:1 of the parts of a
graphic needed to understand it, and a frame is not one of them.
Raised to 3:1 the axis would show in every fade's gaps as strongly
as the pieces, joining what the fade breaks, and it would come close
to the thin bar, which is told from it by colour and thickness. On
the wash it measures 1.62 and 1.61, still seen as a line.

**The pressed filter's swatch is ringed** (built 2026-12-20): 2 px
of `--surface`, the colour of that button's label, round the swatch
(`box-shadow: 0 0 0 2px var(--surface)`). In dark the swatches met
the pale `--ink` fill at 2.63 to 2.99. Ringed, a swatch meets the
ring (5.12 to 5.82 dark, 3.56 to 4.13 light) and the ring meets the
fill (15.29 dark, 17.58 light). Only the pressed button's swatch is
ringed; elsewhere a swatch lies on the surface or the page, which it
meets at 3:1 or more.

**Held by a test** (2026-12-20).
`tests/unit/english-tenses-contrast.test.ts` reads the shared tokens
in both themes and fails when a time colour falls under 3:1 against
the surface, the page or the wash, or `--ink-2` under 3:1 against
the surface or the wash; when a mark drawn by `timelineSvg`, or a
legend icon, has an opacity; or when two times come within 12 of
each other in ΔE, under normal vision or any of the three
simulations. The fading pieces need no figure of their own, being in
their mark's colour.

#### The overview

**Purpose.** All twelve forms at a glance (principle 4): a row each,
grouped by time, every strip on the same axis, with the form's name
and, from 900 px, an example.

```
wide                                                             built
+--------------------------------------------------------------------+
|                  PAST              NOW            FUTURE   EXAMPLE |
| ■ PAST                                                             |
|   Past simple     ──────●───────────┊──────────────────  I worked  |
|   Past continuous ┄▬▬▬▬▬○▬▬▬▬▬┄     ┊                    I was ... |
|   ...                                                              |
| ■ PRESENT                                                          |
+--------------------------------------------------------------------+
   230 px name     the strip                             330 px example

narrow, below 520 px                                built 2026-12-20
+------------------------------------+
|                         NOW        |
|               PAST          FUTURE |
| ■ PAST                             |
| Past simple   ──●──────┊────────── |
| Past          ┄▬▬○▬▬┄  ┊           |
| continuous                         |
+------------------------------------+
   138 px name  the strip: 140 px at 320, 210 px at 390
```

Between 521 and 900 px the examples go and the names keep their 230 px
(built 2026-12-27, 1.4; at 200 px, the longest name ran 5 px over its
axis). The 230 px are the least: from 521 px up the column grows to its
longest name in the reader's own font, one width for every row, so the
drawings keep one left edge (a CSS subgrid; a browser without it keeps
230 px). In Linux's wider fonts it is some 270 px.

- **Empty.** The page's script draws the overview; before it runs
  the panel is empty (as built).
- **Hover.** The row takes `--wash`, and a tooltip by the pointer
  gives the form's name, Starts and Ends, in `--surface` on `--ink`
  (as built).
- **Focus.** Built 2026-12-20: the wash, and a 2 px `--ink` ring
  inside the row's edge (`outline-offset:-2px`), as the shell's
  ring: the ink of what it sits on. It is inset because the panel
  clips what lies outside it. The tooltip shows under the row. In
  the three perfect rows the ring meets the marks, in both themes:
  the span's hairline runs 1.25 px under the ring's top, and the
  link's curve dipped into its bottom edge, so that in this state the
  span read as part of the ring. Built 2026-12-20: the span 10 px
  above the axis and the link's control point 20 px below it leave
  each about 2.25 px clear (§ Sizes), held by a unit test reading
  the row, ring and strokes from the page's style.
- **Current.** None. A row is a link; the card it leads to is
  outlined in its time's colour when it is the target (as built).
- **Keyboard.** Tab stops at the twelve rows, past to future; Enter
  goes to the card. Escape hides the tooltip and leaves the focus on
  the row; it comes back once the mouse or the focus has left that row
  (built 2026-12-27, 1.4; WCAG 1.4.13).
- **Heard.** Each row is a link named by its form and its example;
  the strips are hidden. A card's drawing is an image named by its
  Starts and Ends. The legend's words are heard, its icons hidden
  (§ The legend).
- **The head on a phone.** Built 2026-12-20: below 520 px it runs on
  two lines, NOW over the now line, then PAST at the start and
  FUTURE at the end. On one line at 320 px NOW and FUTURE overlapped
  by about 6 px (worked out from the CSS). The second line also
  keeps them apart under larger text.
- **The head over its strips** **(built 2026-12-26, 1.3)**. Up to 900 px, NOW
  stood 6 px to the left of the now line it names, and FUTURE ended
  12 px short of the axis (seen at 320 and 390 px, 2026-12-25; older
  than 1.3). One rule gave the strips and the head a 12 px end
  margin; the strips are 100% wide and did not take it, the head did.
  The rule is gone, for both: the strips keep the width they are drawn
  at, 140 px at 320, and the head lies over them, NOW on its line
  (browser test at 320, 390 and 800 px). Giving the strips the
  margin instead would leave them 128 px at 320, too short for the
  short fade.
- **Motion.** Built 2026-12-20: under `prefers-reduced-motion` the
  page jumps to a card at once and the tooltip comes and goes
  without its fade.
- **Print.** The tooltip, the filters and the page's own bar are
  hidden, the light tokens are set whatever the theme, and the grid
  fits a sheet of A4 (built 2026-12-27, 1.4); the strips
  print, and their shapes carry the meaning without colour, the
  fading pieces at full strength like their marks (§ Contrast).
- **Tokens.** `--surface`, `--wash`, `--ink`, `--ink-2`, `--axis`,
  `--grid` and the three time colours; no new one.

#### Patterns: drawings in the grid

**Built 2026-12-20, on the owner's answer (Q51).** The owner had
Patterns removed "until it is redrawn in the page's own marks"
(Q47). As a view of its own it would add nothing: the overview
already draws every form on one axis, and the grid already sets
aspect against time. The one thing neither showed is an aspect's
marks side by side across the three times, which is where the
system is seen, and where the simple row breaks it. That needs no
second view, toggle, tabs or carousel: each of the grid's twelve
cells carries the overview's strip of its form, above its formula
and its example. Nothing in them comes from the research chart:
they are the page's own marks, with no band, arrow, V, slope or
wedge, and in compact size not even the link's arrowhead.

```
+---------------------+------------------+------------------+------------------+
| WHAT DO YOU WANT TO | ■ PAST           | ■ PRESENT        | ■ FUTURE         |
| SAY?                |                  |                  |                  |
+---------------------+------------------+------------------+------------------+
| Simple              | ───●────┊─────── | ┄━●━●━●┊●━●━●━┄  | ───────┊──●───── |
| A fact, a habit, or | verb + -ed / ... | base form (+ -s) | will + base form |
| one complete event  | I worked         | I work           | I will work      |
+---------------------+------------------+------------------+------------------+
| Continuous ...      | ┄▬▬○▬▬┄ ┊        |      ┄▬▬○▬▬┄     |        ┊ ┄▬▬○▬▬┄ |
```

- Each cell stays one link to its card. The strip is the overview's,
  from the same function, hidden from screen readers, so a reader
  hears the formula and the example, as before.
- Wide: the row's words wrap at 250 px, so that the room goes to the
  drawings (built 2026-12-27, 1.8): 223 px at least in a window of
  1700 px, where they had 178, and only 168, their least, in the wider
  fonts of Linux.
- Narrow: the table scrolls sideways in its panel, each cell at
  least 200 px wide and its strip about 170 px at least, which
  `contain:inline-size` lets it narrow to (§ Sizes). Setting the
  row's label above its three cells would leave each strip about
  100 px at 390 px, too small for a span or the present simple's
  small dots, and would need the table's roles set by hand; it is
  not done. At 320 px the grid's first screen shows the row labels
  and only the edge of the past column; its drawings come by
  scrolling sideways, while the overview just above shows all
  twelve. Open (§ The build, reviewed).
- Keyboard, narrow: a cell that takes the focus is brought wholly into
  the panel, its ring too (built 2026-12-27, 1.4). A browser alone
  scrolls only to a cell of which nothing shows.
- States: hover, the wash; focus, a 2 px `--ink` ring at the cell's
  link, at no offset, with its 9 px corners, the marks well clear of
  it; empty, before the script runs, the formula and the example
  alone.
- The legend is the overview's, just above; there is no second one.
- The caption is the linguist's (Follow-up 8). It follows the grid's
  own sentence ("Read down the left column…"), which stays: one says
  how to read the grid, the other what its drawings show (decided by
  the main session, 2026-12-20). It reads: "Each cell carries the
  form's drawing from the overview, on the same axis, with **now** in
  the middle. Across a row each aspect keeps its marks and the time
  moves them. The simple row is the exception: 'simple' does not
  mean the same in each time, so the present simple is drawn
  differently."
- In the perfect and perfect continuous rows the future's stretch is
  longer and reaches back before now, as the brief allows ("may be
  before now", "often before now"): the aspect keeps its marks, and
  the drawing does not pretend that their lengths are the same.
- Kept picture: `grid-light.png`, the grid wide in light.

#### The filters

**Purpose.** Over the cards: show those of one time, or all twelve.
Built before this document and described here in 1.3, when its
focus ring was found missing; the ring, and the one round a pressed
time's swatch, were built on 2026-12-20.

```
wide and narrow alike; the row wraps when it must

 (#All 12#)  ( ■ Past )  ( ■ Present )  ( ■ Future )
  pressed     not pressed: --surface pill, 1 px --border

focus on the pressed one               focus on another
 +----------+                           +----------+
 |(#All 12#)|  ( ■ Past )  ...           |( ■ Past )|  ...
 +----------+                           +----------+
 a 2 px --ink ring, 2 px clear of the pill, round with its ends

a time pressed: its swatch in a 2 px --surface ring
 (#[■] Past#)
```

- **At rest.** A pill: `--surface`, a 1 px `--border`, its label in
  `--ink`; a time's button has its swatch at the inline start, 10 px
  square with 3 px corners, in the time's colour (as built).
- **Pressed.** One at a time, "All 12" when the page opens. Filled
  `--ink`, its label in `--surface` (as built); a time's swatch
  ringed 2 px in `--surface` (§ Contrast).
- **Hover.** The pointer cursor only, as built: no colour changes.
- **Focus.** `outline: 2px solid var(--ink);
  outline-offset: 2px`, pressed or not, in both themes: the page's
  ring, in the ink of what it sits on, which here is the page. Out
  past the pill, it meets the page at 16.70:1 light and 17.12:1
  dark, and the 2 px gap between it and the pill is page too, so it
  stands apart from an `--ink` fill as clearly as from a `--surface`
  one. Before 1.3 the filters had no rule of their own and took the
  browser's ring, which on the pressed button is the fill's own
  colour, 1.00:1 in both themes; and the pressed "All 12" is the
  first filter the keyboard reaches. The notice's
  Refresh, also filled with ink, has the same ring for the same
  reason (§ The notice). The 8 px between the pills leaves 4 px
  between a ring and the next pill.
- **Keyboard.** Tab stops at each filter in turn; Enter or Space
  presses one and releases the others (as built).
- **Heard.** "Filter by time", a group, then each a toggle button,
  pressed or not (`aria-pressed`, as built). The swatch is an empty
  `<i>`: nothing is heard for it, and the label says the time. The
  owner heard it so with VoiceOver on an iPhone, 2026-12-31 (1.4).
- **Tokens.** `--surface`, `--border`, `--ink` and the three time
  colours; the page shows under the ring. No new one.
- **Directions.** On a right-to-left page the swatch moves to the
  label's right, at its inline start; the ring is the same all round.
- **Print.** Hidden, as built.

#### Pictures (1.2)

Changed by 1.2's marks, besides the words `frontend` changed: the
legend (eight entries, the new order) in `tenses-light.png`,
`tenses-dark.png`, `tenses-compact-slate-teal.png`,
`notice-light.png` and `notice-dark.png`; in
`card-present-perfect.png`, the span, the dot at 35, a shorter link
and no label at the ring. Not as this design expected,
`notice-phone.png` did not change: at 390 px the legend lies below
the window. Added: `overview-320-light.png` (the head on two lines,
the spans, the fade rule), `grid-light.png`, and
`card-present-simple-light.png` (the thin bar, taken in light, where
it is faintest).

The compact span and link (§ Sizes) changed only the three perfect
rows of `overview-320-light.png` and of `grid-light.png`, as
expected: the span 1 px lower, the link's curve 6 px deep below its
ends instead of 9. The legend's `aria-hidden` changed no picture.

#### Pictures (1.3)

What 1.3's fixes changed. The Windows set was renewed on 2026-12-20
and 2026-12-26, the Linux set taken on 2026-12-27:

- `tenses-light.png` and `notice-light.png`: the legend's Thin bar,
  Fading end and Span icons, in full ink and the new rhythm; the past
  and present swatches of the keys and of the overview's PAST
  heading, and the past simple's dot, in the new colours.
- `tenses-dark.png` and `notice-dark.png`: the three legend icons
  only. No dark colour changes.
- `tenses-compact-slate-teal.png`: as `tenses-light.png`, and the
  compact pane without its three faded planned icons: under the
  Tenses icon, empty space down to the chevron.
- `card-present-perfect.png` (dark): the span's fading start in full
  `--ink-2` and the new rhythm; nothing else.
- `card-present-simple-light.png`: the thin bar, the small dots, the
  eyebrow's swatch and the use bullets in the new present; both fades
  at full strength in the new rhythm.
- `grid-light.png` and `overview-320-light.png`: every strip, and the
  swatches of the columns' and the groups' headings.

Unchanged: `home-dark.png`, `home-light.png`, `language-dark.png`,
`language-light.png`, `settings.png`, `settings-ready.png`, the six
`tone-*.png`, `phone-drawer.png`, `notice-phone.png` and
`notice-phone-drawer.png` (at 390 px the legend lies below the
window). Added, so that the new ring is held as seen:
`filters-focus-light.png` and `filters-focus-dark.png`, the filters'
row with "All 12" focused from the keyboard. No kept picture shows a
pressed time or a hovered "Compact".

What the four things found on 2026-12-25 changed when built, and
nothing else (Windows set, compared pixel by pixel, 2026-12-26):

- `overview-320-light.png`: the past continuous's later fade and the
  future continuous's earlier one, each two thin pieces in place of
  one; in the three perfect continuous rows the bar ending at its
  ring, and the fade after a gap; in the head, NOW 6 px and FUTURE
  12 px further right.
- `grid-light.png`: the past continuous's later fade, thinner and
  clear of the now line; the three perfect continuous cells, as
  above.
- `tenses-light.png`, `tenses-dark.png`, `notice-light.png`,
  `notice-dark.png` and `tenses-compact-slate-teal.png`: the legend's
  thin bar icon.

#### The build, reviewed (2026-12-20)

`frontend` built the vocabulary on 2026-12-20 as this section gives
it: every mark of the twelve, the thin bar, the span, one size of
dot, the rings at now unlabelled, the eight-entry legend, the focus
ring on the rows, the two-line head, reduced motion and the grid's
drawings. The designer compared it with this section mark by mark
the same day, from the code and from pictures, not in a browser:
the kept `tenses-light.png`, `tenses-dark.png`,
`tenses-compact-slate-teal.png`, `card-present-perfect.png`,
`card-present-simple-light.png`, `grid-light.png` and
`overview-320-light.png`, and `frontend`'s own views of the overview
and the grid at 1440, 390 and 320 px in light and dark, with a
focused row and a focused cell, taken before the fade rule. Every
mark is drawn where and as the tables say, each is told apart from
the others at both sizes and in both themes, and none claims more
than the brief allows.

Choices of the build, accepted: the three new icons as drawn, and
the thin bar's being small (§ The legend); `contain:inline-size`
(§ Sizes); a span with no fading start ticking down at its start,
which no form uses, and the fade rule (§ How the marks combine);
fades running past the axis's ends in narrow strips (§ Sizes). The
present perfect's tick at now lies along the dotted now line and is
not seen apart from it; the span's end still reads, the hairline
stopping at the now line over the ring. Accepted.

Found, and fixed the same day: the span and the link reaching a
focused row's ring (§ The overview, Focus; § Sizes); the legend's
icons not hidden from screen readers (§ The legend). The time
colours and the fading pieces under 3:1 were measured in 1.3 and
fixed there (§ Contrast). Open: on a 320 px phone the grid shows no
drawing until scrolled sideways (§ Patterns: drawings in the grid);
whether it should is a narrow layout of its own, not designed here.

#### The build of 1.3, reviewed (2026-12-25)

The designer looked at the nine renewed Windows pictures, the two new
ones, `frontend`'s enlarged crops of the overview at 320 px and of the
two cards, and its views of the overview, the past continuous card
and the filters at 390 and 1440 px; not at a browser, and not at the
Linux set, not taken then. The colours, the span's fade, the
legend's Fading end and Span, the ring round a focused filter and
round a pressed time's swatch, and the compact pane without its
planned topics are as designed. The present simple's pieces read as
dashes, not as its dots (§ Contrast). Found, each put right by
2026-12-26:

- *Holds 1.3 open.* **One piece is not a fade.** At 320 px the past
  continuous's bar is followed by a single block of its own height
  just before the now line, beside a proper fade at its other end: it
  reads as a second, short bar. The future continuous's start does
  the same, mirrored, and so, by the figures, does the past
  continuous in the grid on a phone. Answered by the short fade
  (§ How the marks combine).
- *Holds 1.3 open.* **A fade under a ring lengthens its bar.** In the
  three perfect continuous forms the bar seems to run on past its
  ring: seen in the strips at 320, 390 and 1440 px, 3.5 px beyond the
  ring's edge; in a card, by the figures, 2 px (no picture of one was
  taken). 1.3 brought this in, by giving the first piece the bar's
  own strength. Answered by counting the fade from the ring's edge
  (§ How the marks combine).
- *Does not.* The legend's thin bar looks like a row of dots
  (§ The legend).
- *Does not, and is older.* On a narrow window the overview's NOW
  stands beside its line (§ The overview).

`frontend` built the four by 2026-12-26 with every figure of § Sizes
as worked out here, and the main session looked at the twelve strips
at 320 px and the overview at 800 px. Seen then, and open: between
521 and 900 px wide the name "Present perfect continuous" ran about
5 px over the start of its axis (older than 1.3; mended 2026-12-27,
1.4). At 320 px
the past perfect continuous's last piece ends 1.3 px before the now
line, clear of it by the rule and close to its dots on a screen of
ordinary density.

#### Directions

Every mark is defined by its earlier and its later end, not by left
and right: a span fades at its earlier end and ticks at its later; a
link runs from the earlier to the later; a fade's pieces are counted
outwards from the end of their mark, or from the edge of a ring that
lies there (§ How the marks combine). A timeline that runs the
other way on an Arabic page (Q11, 2.3) mirrors every mark with its
axis, and the words on a drawing keep their own direction.

#### The views removed

Until 2026-12-19 the overview also had two other views, "Arrow
sketch" and "Patterns", drawing one shape per aspect (a straight
arrow, a V, a slope, a hatched wedge). The designer found the sketch
a near-copy of another person's chart in the research folder, its
bands, boxes, shapes, order and verb, and the patterns drawn in that
chart's shapes; the owner had both removed the same day (1.2). The
page's own vocabulary is the one above. The overview is now the
timeline alone: its sentence, its legend, a row per tense. What
became of Patterns is under "Patterns: drawings in the grid", above.

### Prepositions

Designed on 2026-12-27 for 1.6, from the linguist's brief
([languages/english/prepositions.md](languages/english/prepositions.md)),
and built the same day in 1.7, on a branch: not published. Every scene
was looked at as built; one path changed when it was seen (`onto.m`,
whose arrowhead looked cut off). The contrasts and the distances are
held by tests. The research images were not opened for it.

The page's words here were the designer's proposals. The linguist read
them, and every scene from its numbers, on 2026-12-27, and changed
some; what stands is what they approved. The page itself was reviewed
the same day by the linguist, and read by the owner (1.8).

**What a reader should see at a glance**, which a paragraph cannot
show: where one thing stands to another, and that the same few shapes
(a point, a surface, a space) then place things in time.

#### Colour: the thing

One colour, `--thing`, a violet. It means **the thing**: what is
placed, what moves, what happens, and its way. The landmark is in
`--ink`; what is only the frame is in `--ink-2`. Place, movement and
time have no colour: a label says which, and each looks different
(nothing moves; an arrow; a line of time).

The three time colours are not used. On the tenses page orange, teal
and blue mean past, present and future, *at six* is none of the three
(the brief, § What a drawing may claim, 6), and this page draws lines
of time. So the token is new.

Worked out with the WCAG formula, by hand, 2026-12-27; a mark is held
to 3:1. "Tone" is `--grid` used as a fill (§ The marks).

| Pair | Light | Dark |
|---|---|---|
| `--thing` on `--surface`; `--page`; `--wash` | 5.70; 5.41; 5.18 | 4.97; 5.56; 4.23 |
| `--thing` on the tone | 4.61 | 3.73 |
| `--thing` against `--ink`, where a ball touches or covers a landmark | 3.09 | 3.08 |
| `--ink` on the tone | 14.22 | 11.48 |
| `--ink-2` on the tone | 4.64 | 4.81 |
| The tone on `--surface` | 1.24 | 1.33 |

The tone is not held to 3:1: an inked outline or edge says all that it
says. Told apart as in 1.3 (Machado and others, 2009, full severity;
CIE 1976 ΔE; 12 is the floor), `--thing` against the nearer of
`--ink` and `--ink-2`, which is `--ink-2` every time:

| | Normal | Protanopia | Deuteranopia | Tritanopia |
|---|---|---|---|---|
| Light | 102 | 81 | 80 | 24 |
| Dark | 76 | 65 | 63 | 18 |

**Without colour** (grey print, achromatopsia) the light violet and
`--ink-2` are the same grey. Nothing rests on it: the thing is the
only filled disc, its way is a full line and the frame's way is
dashed, and a landmark is an outline, a slab or a tick.

#### The marks

**The thing**, in `--thing`:

| Mark | What it is | Means | Never to be confused with |
|---|---|---|---|
| Ball | A filled disc, radius 7, no edge round it | The thing, where it is or where it sets out. On a line of time, one event | The ring |
| Path | A full line 2.5 thick with an arrowhead | It moves this way. The way's start is the ball | The dashed way: nobody moves |
| Ring | A hollow disc the size of the ball: radius 6, line 2, no fill | **It gets there.** Drawn only where the word says so | The ball. It is not the tenses page's ring, which is in ink |
| Bar | 10 high on the line of time, corners 4 | It lasts | The day, a thin slab in ink |
| Broken end | Two pieces at the bar's height, 6 and 4 long after gaps of 3 and 4 | That end is not stated. The tenses page's fade, one size of it | Dashes |
| Cover | A line 4 thick laid over a landmark | A thing that covers. *Over* only | |

**The landmark**, in `--ink`:

| Mark | What it is | Means | Never to be confused with |
|---|---|---|---|
| Tick | An upright 2.5 wide across a line; on a line of time, its name under it | A point, in place and in time alike | The now line, dotted |
| Slab | A solid rectangle 3 or 4 thick, level or upright | A surface or a line: shelf, wall, ceiling; a day | The ground, thinner and grey |
| Strip | The tone between two inked edges, running out of the frame | A surface or a line seen from above: a road, a street, the land behind a coast | The tube, which has round ends and no tone |
| Solid box | The tone in an outline 2 thick | The landmark from outside, with a top, sides and an underside. Several alike and scattered: a group | The see-through box |
| See-through box | An outline 2.5 thick, no fill. Open at the top or one side: a space. All four sides: a space with walls that matter. On a line of time: a named stretch | A space with an inside | The solid box |
| Tube | Two level lines joined by an ellipse at each end | A space with two openings | The strip |
| Door | On a face seen from the front, a door with a knob; from above, a step on that side | Its front | |
| Ramp | A solid triangle | A slope | |
| Measure | A thin line with a short tick at each end, its amount under it | A length, with no name and no date | The named stretch |
| Full circle | Radius 37, line 1.5 | A limit all round | The dashed circle |

**The frame**, in `--ink-2`:

| Mark | What it is | Means |
|---|---|---|
| Ground | A line 1.5 thick at y 66. As a **floor**, the line is higher, at y 42, with the tone below it: lower on the tone is nearer | What things stand on |
| Level | A line 1.5 thick from the landmark's top or underside | The landmark's level. *Above* and *below* only |
| Dashed way | 2 thick, dashes 4 and 3, an arrowhead. "Dashed arrow" in the legend | The way there, or the way it came; nothing moves |
| Dashed circle | Radius 37, line 1.5, dashes 4 and 3 | An area whose edge is not stated |
| Span | The tenses page's: a hairline over one ball, a closed end ticking down, an open end breaking up | It happens at some time in this stretch; the word does not say when |
| Now | The tenses page's dotted upright, named "now" above | Now, only where the word needs it |

A box that is up in the air hangs on two thin ropes. They hold it up
and mean nothing, so they are not in the legend.

#### How the marks combine

- **The three kinds of movement word look different.** A *goal* word
  (*to, into, onto*) ends in a ring at its landmark. A *start* word
  (*out of, off*, and *from* unless *to* names the goal) begins with
  the ball at its landmark, and its arrow ends in the open. A *route*
  word passes its landmark (*across, through, past, over*) or follows
  it (*along, around, up, down*), and has no ring. *Towards* has an
  arrow and no ring: it does not arrive.
- **Where the verb makes the movement, the phrase has the verb.** *At*,
  *on*, *in* and *next to* do not say that a thing moves; *arrive* and
  *put* do. So those four phrases are "arriving at …" and "put …", or a
  card would teach that *on* means *onto*.
- **Three distances, and no others.** *Contact*: 0, the ball's edge on
  the landmark's. *Close*: 3 units, for *by*, *beside* and *next to*,
  which do not say whether they touch; the card says that in words.
  *Apart*: 6 or more. One unit is never under one pixel (§ Sizes).
- A ball has no halo, or contact would show as a gap.
- An end that is stated is hard: a full circle, a closed span, a bar's
  square end. One that is not is broken.
- **A span closes at a landmark that counts, and short of one that does
  not.** *By six* closes at the tick, *before six* 8 units short of it:
  that gap says that six itself is out, not that there is a last
  moment before it. A landmark that is a stretch needs no gap: *by
  Friday* closes where Friday ends, *before Friday* where it begins.
- **A name in a drawing is said by every sentence set under it.** Only
  times and amounts are named, and the brief's sentences for those
  scenes use the same ones. A landmark in a place scene has no name,
  since a card, a pair and § From place to time put different
  sentences under one picture.
- **What fills a landmark says how it is seen.** Toned, from outside;
  empty, from within.
- Seen from the side, a scene has the ground. Seen from above, it has
  a strip, a circle, a scatter or a step for a front, and no ground.
  With a floor, it is seen from the front and a little above.
- A dot, a bar, a span, a broken end and the now line mean here what
  they mean on the tenses page. Only their colour differs.
- **Two words with one meaning have one drawing.** *Beside* takes
  *by*'s; the movement of *on*, *in* and *by* takes *onto*'s, *into*'s
  and *past*'s; the place of *past* takes *after*'s. *During lunch* and
  *in May*, *within an hour* and *inside ten minutes* differ in their
  names alone.

#### The hard cases

| Case | How it is solved |
|---|---|
| *at* | The ball is centred on the tick: one place, with nothing to be inside, on top of, or beside. *At six* is the same picture on a line of time |
| *over*, *above* | *Over* crosses from side to side, covers, or is straight above. *Above* has the level line, a gap, and stands past the box's edge |
| *under*, *below* | *Under* has the box as a roof. *Below* has the level line and nothing overhead |
| *in front of*, *behind* | A door shows the front, and the floor makes lower nearer. *Behind* is partly hidden at the side, level with the box, so not "above" |
| *opposite* | A street from above, a box on each side, both steps towards it |
| *by six*, *until six* | *By*: one event under a span closed at the tick. *Until*: a bar that stops at the tick. Both open at the start |
| *in*, *within ten minutes* | The same measure from the same start. *In*: the ball at its far end. *Within*: the ball inside, under a span over all of it |
| *near*, *by*, *next to* | *Near*: a dashed area all round, no side. *By*, *beside*: close at a side. *Next to*: first in a row |
| *up*, *down the road* | The ramp, and a second scene on a level road from above: no slope, the same arrow |
| *on* | The top of a box; then a wall and a ceiling; a wall again in *on, against* |
| *across*, *through*, *along* | *Across* cuts a strip from edge to edge; *along* runs with it; *through* has the landmark round the way |

ASCII sketches of the three hardest:

```
by six                    until six                 above
    ┄──────────┐                                            ●
         ●     │            ┄▬▬▬▬▬▬▬▬▬│             ┌──┐
  ─────────────┼───▸        ──────────┼───▸       ──┤  ├────── level
               │                      │             │  │
              six                    six          ▔▔▔▔▔▔▔▔▔▔▔ ground
```

#### Sizes and coordinates

Every scene is one SVG with `viewBox="0 0 120 80"`, x to the right and
y down. It is scaled by CSS alone (`width:100%; max-width:180px;
height:auto`): no measuring, no `ResizeObserver`. The layouts keep it
at **120 px wide or more**, so one unit is at least one pixel.

All numbers are **outer edges**. A line drawn round a shape is drawn
inside its numbers (inset by half its width), so that contact is
arithmetic: a ball at (60, 29) has its foot at 36, the top of a box
whose y is 36.

| Shorthand | Drawn as |
|---|---|
| `ground` | A rectangle, x 4 to 116, y 66 to 67.5 |
| `floor` | The tone, x 0 to 120, y 42 to 80; a line 1.5 along its top |
| `band x y w h tb` | The tone; edges 2 thick inside it at top and bottom (`tb`), left and right (`lr`), or right only (`r`) |
| `road`; `table`; `street` | `band 0 52 120 26 tb`; `band 0 24 120 28 tb`; `band 44 0 32 80 lr` |
| `surface x y w h`; `wall` | A slab; `surface 100 20 4 46` |
| `block x y w h` | A solid box. `B` is `block 42 36 36 30`; `S` is `block 50 31 20 18` |
| `block … face` | A door on its face: x + 12, y + h − 20, 12 by 20, filled `--surface`, line 1.5; a knob, radius 1, at x + 21, y + h − 10 |
| `… front l`, `front r` | A step outside that side: 4 by 14, centred on it, filled `--surface`, line 1.5 |
| `… hung a b` | Ropes 1.5 wide, `--ink-2`, at x a and b, from y 0 to its top. `H` is `block 38 18 44 24 hung 50 70` |
| `open x y w h` | Three sides, 2.5 thick, no top. `O` is `open 42 36 36 30`. With `right`, the right side is the open one |
| `walls x y w h` | Four sides, 2.5 thick. `W` is `walls 42 36 36 30`. With `door`, the left side stops 10 below its top |
| `tube a b` | Lines 2.5 thick at y 32 and 56 from x a to b; an ellipse 5 by 12 centred on each end, no fill |
| `ramp` | The triangle (12, 65), (108, 65), (108, 22): tone, line 2 centred on it, joins round. A ball's centre lies 8 from its slope |
| `line a b y`; `level y a b` | 1.5 thick, `--ink-2` |
| `tick x y h` | 2.5 wide, centred on (x, y), no name. In a time scene `tick x "name"`: y 44, h 26; the name may be left out |
| `length a b y "amount"` | A line 1.5 thick, end ticks 3 up and down. In a time scene y is 60 |
| `near x y`; `limit x y` | The dashed and the full circle, radius 37 to the middle of the line |
| `ball x y`; `ring x y` | Their centres. `behind`: painted before the landmark |
| `go d`; `lm-go d`; `way d` | A path's `d`: the thing's; the landmark's own, in `--ink`; the dashed way |
| `cover d` | A line 4 thick, ends and joins round |
| `thing-block …` | A box that is the thing: filled `--thing`; its step's line in `--thing` |

Every arrowhead is a `<marker>` 8 long and 8 wide in user units,
`orient="auto"`, `refX="5"`: **its tip lies 3 units past the end of
`d`**. Where a ring follows, the tip stops 3 or 4 short of it.

**A line of time** is in every scene whose name ends in `.t`: the axis
as on the tenses page (`--axis`, 1.5), x 4 to 116 at y 44, its
arrowhead from 108.

| Shorthand | Drawn as |
|---|---|
| `stretch a b "name"` | `walls` from x a to b, y 32 to 56 |
| `day a b "name"` | A slab, x a to b, y 42.5 to 45.5 |
| `now x` | Dotted, y 18 to 60, dashes 2 and 3; "now" above it |
| `bar a b` | y 39 to 49. `<` breaks its earlier end, `>` its later |
| `span a b` | A hairline 1.5 at y 25; a closed end ticks down to 31, where a tick begins. `<` and `>` as for a bar |

Labels are 11 units, weight 600, `--ink`, centred under their mark
with the baseline at y 73; "now" is in `--ink-2`, baseline y 13; the
amount of a `length` in a place or movement scene stands 6 above it.

**Painted in this order**: tone; ground, axis, lines, level, now;
`behind` marks; landmarks; ways and paths; rings; balls, bars, cover;
span and length; labels.

#### The scenes

`.p`, `.m` and `.t` are place, movement and time. A star marks the
scene at the glance, which has the brief's caption. The **phrase** is
the few words under the drawing on the card.

**Point, surface, space**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `at.p` ★ | at the edge | `line 12 72 40`; `tick 72 40 26`; `ball 72 40` | One place; the tick shows 6 above and below the ball. No name: the same picture stands over *at the window* and *at the door* |
| `at.m` | arriving at the edge | The line and tick of `at.p`; `ball 22 40`; `go M22 40H59`; `ring 72 40` | It arrives |
| `at.t` | at six | `tick 60 "six"`; `ball 60 44` | The picture of `at.p` |
| `on.p` ★ | on the box | `ground`; `B`; `ball 60 29` | Contact |
| `on.p2` | on the wall, on the ceiling | `ground`; `surface 20 8 84 3`; `surface 101 8 3 58`; `ball 50 18`; `ball 94 42` | Contact twice, neither on top |
| `on.m` | put on the box | `onto.m` | |
| `on.t` | on Monday | `day 34 86 "Monday"`; `ball 48 35.5` | Rests on the day, as on a shelf |
| `in.p` ★ | in the box | `ground`; `O`; `ball 60 56.5` | Within three sides, not filling them |
| `in.m` | put in the box | `into.m` | |
| `in.t` | in May | `stretch 34 86 "May"`; `ball 50 44` | One moment in it, not all of it |
| `in.t2` | in ten minutes | `now 16`; `length 16 100 60 "ten minutes"`; `tick 100`; `ball 100 44` | At the far end, counted from now |
| `inside.p` ★ | inside the box | `ground`; `W`; `ball 60 56.5` | The place of `in.p`; the walls are the difference |
| `inside.m` | inside the box | `ground`; `W door`; `ball 16 59`; `go M16 59L47 57`; `ring 60 56.5` | In by the door |
| `inside.t` | inside ten minutes | `tick 20`; `tick 96`; `length 20 96 60 "ten minutes"`; `span 20 96`; `ball 56 44` | As `within.t` |
| `outside.p` ★ | outside the box | `ground`; `W`; `ball 92 59` | The walls of `inside.p`; 7 clear |
| `outside.m` | outside the box | `ground`; `W door`; `ball 62 56.5`; `go M62 56.5L32 58.7`; `ring 18 59` | Out by the door |
| `outside.t` | outside office hours | `stretch 40 80 "office hours"`; `ball 20 44`; `ball 100 44` | Before them or after them; 13 clear each side. One ball alone would say *before* |

**Higher and lower**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `over.p` | over the box | `ground`; `B`; `ball 60 18` | Straight above, 11 clear |
| `over.p2` | a cloth over the box | `ground`; `B`; `cover M40 52V34H80V52` | Covers, in contact |
| `over.m` ★ | over the box | `ground`; `B`; `ball 16 59`; `go M16 59Q60 -29 101 47` | From one side to the other; the whole ball clears the box's corners |
| `over.t` | over the weekend | `stretch 34 86 "the weekend"`; `bar 43 77` | Spread through it, short of both ends |
| `above.p` ★ | above the box | `ground`; `level 37 4 116`; `B`; `ball 84 17` | 12 over the level, its middle 6 past the box's edge |
| `above.m` | above the box | `ground`; `level 37 4 116`; `B`; `ball 98 59`; `go M98 59V30`; `ring 98 17` | Up to a higher level, not across |
| `under.p` ★ | under the box | `ground`; `H`; `ball 60 59` | The box is a roof; 10 clear |
| `under.m` | under the box | `ground`; `H`; `ball 14 59`; `go M14 59H100` | Beneath it and on |
| `below.p` ★ | below the shelf | `ground`; `surface 8 26 62 3`; `level 27.5 70 116`; `ball 90 59` | Under the level, not under the shelf |
| `below.m` | below the shelf | As `below.p`, with `ball 90 12`; `go M90 12V46`; `ring 90 59` | From above the level to under it |

**At the side, and with others**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `near.p` ★ | near the box | `near 60 40`; `S`; `ball 81 23` | 6 clear, in the area, at no side |
| `near.m` | near the box | `near 70 40`; `block 60 31 20 18`; `ball 11 40`; `go M11 40H34`; `ring 47 40` | Into the area; 6 short of the box |
| `near.t` | near the end | `tick 92 "the end"`; `ball 74 44` | 10 clear |
| `by.p` ★ | by the box | `ground`; `B`; `ball 88 59` | Close: 3 |
| `by.m` | by the box | `past.m` | |
| `by.t` | by six | `tick 88 "six"`; `span 44 88 <`; `ball 64 44` | At any time up to six, six included |
| `beside.p` ★ | beside the box | `by.p` | |
| `beside.m` | beside the box | `band 0 8 120 58 tb`; `block 20 16 22 18`; `lm-go M42 25H85`; `ball 31 44`; `go M31 44H85` | Both move, level with each other and close: 3 |
| `next-to.p` ★ | next to the first box | `ground`; `block 30 46 20 20`; `block 56 46 20 20`; `block 82 46 20 20`; `ball 20 59` | Beside the first box and not the second; 3 from its neighbour |
| `next-to.m` | put next to the first box | The row of `next-to.p`; `ball 52 16`; `go M52 16Q20 12 20 46`; `ring 20 59` | |
| `against.p` ★ | against the box | `ground`; `B`; `ball 85 59` | Contact at the side, standing on the ground |
| `against.m` | against the box | `ground`; `block 14 36 36 30`; `ball 104 59`; `go M104 59H70`; `ring 57 59` | Up to contact |
| `between.p` ★ | between the boxes | `ground`; `block 14 40 26 26`; `block 80 40 26 26`; `ball 54 59` | 7 and 19 clear: not in the middle |
| `between.m` | between the boxes | `ground`; `block 4 42 22 24`; `block 94 42 22 24`; `ball 60 59`; `go M60 59H81`; `go M60 59H39` | Back and forth |
| `between.t` | between two and four | `tick 30 "two"`; `tick 90 "four"`; `span 30 90`; `ball 52 44` | Both limits, any time between |
| `among.p` ★ | among the boxes | Nine blocks, 13 by 13, at (22, 10), (54, 4), (85, 12), (25, 37), (82, 35), (34, 61), (68, 60), (100, 53), (5, 57); `ball 58 40` | On all sides, in no line |
| `among.m` | among the boxes | The nine; `ball 49 29`; `go M49 29Q70 30 64 44Q60 53 58 64` | Starts and stays in the group; the whole ball would pass |

**Front and back**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `in-front-of.p` ★ | in front of the box | `floor`; `block 42 18 36 34 face`; `ball 60 66` | Nearer, before the door, 7 clear |
| `in-front-of.m` | in front of the box | The same, with `ball 14 66`; `go M14 66H47`; `ring 60 66` | |
| `behind.p` ★ | behind the box | `floor`; `ball 79 39` behind; `block 42 18 36 34 face` | 6 of the ball's 14 hidden; within the box's height |
| `behind.m` | behind the box | `floor`; `ring 59 39` behind; `block 22 18 36 34 face`; `ball 106 39`; `go M106 39H72` | |
| `opposite.p` ★ | opposite the box | `street`; `thing-block 8 26 28 28 front r`; `block 84 26 28 28 front l` | The street between; both fronts to it |

**Start and goal**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `from.p` | two metres from the box | `ground`; `block 8 42 24 24`; `ball 98 59`; `length 32 91 34 "two metres"` | Measured from the box |
| `from.m` ★ | from the box to the wall | `ground`; `block 8 42 24 24`; `wall`; `ball 42 59`; `go M42 59H80`; `ring 93 59` | Starts at its side; *to* names the goal, so a ring |
| `from.t` | from nine | `tick 28 "nine"`; `bar 29.25 76 >` | A known start, an open end |
| `to.p` | to the left of the box | `ground`; `B`; `ball 24 59` | |
| `to.m` ★ | to the wall | `ground`; `wall`; `ball 16 59`; `go M16 59H80`; `ring 93 59` | Reaches it: contact |
| `to.t` | from two to four | `tick 30 "two"`; `tick 90 "four"`; `bar 31.25 88.75` | All of it, tick to tick |
| `towards.p` | facing towards the wall | `surface 100 14 4 52`; `thing-block 20 28 24 24 front r` | The thing's front turned to it |
| `towards.m` ★ | towards the wall | `ground`; `wall`; `ball 16 59`; `go M16 59H62` | No ring; 35 short |
| `towards.t` | towards the end | `tick 92 "the end"`; `span 60 84 <`; `ball 72 44` | Shortly before, not at it |
| `into.m` ★ | into the box | `ground`; `O`; `ball 18 20`; `go M18 20Q60 4 60 43.5`; `ring 60 56.5` | From outside, over the rim, ends inside |
| `into.t` | into the night | `stretch 52 100 "the night"`; `bar 34 76 <>` | Starts before it, ends within |
| `out-of.p` | out of the box | `ground`; `O`; `ball 100 59`; `way M60 56C60 14 100 14 100 46` | It was in, and is not |
| `out-of.m` ★ | out of the box | `ground`; `open 26 14 36 26 right hung 36 52`; `ball 44 30.5`; `go M44 30.5H62Q86 30.5 86 50` | From inside, by the open side, into the open |
| `onto.m` ★ | onto the box | `ground`; `B`; `ball 24 14`; `go M24 14Q60 -6 60 15`; `ring 60 29` | Starts off it, ends in contact |
| `off.p` | off the coast | `band 0 4 40 72 r`; `ball 60 40` | 13 clear of the land |
| `off.m` ★ | off the box | `ground`; `B`; `ball 66 29`; `go M66 29H74Q96 29 96 48` | From contact, ends apart; the box is solid |

**The way there**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `across.p` | across the road | `band 0 26 120 28 tb`; `ball 60 12`; `way M60 76V25` | On the other side |
| `across.m` ★ | across the road | `table`; `ball 60 67`; `go M60 67V13` | From before one edge to beyond the other: a road, since a ball does not start beside a table |
| `through.p` | through the pipe | `tube 26 68`; `ball 104 44`; `way M6 44H91` | At the end of such a way |
| `through.m` ★ | through the pipe | `tube 36 84`; `ball 12 44`; `go M12 44H105` | In at one end, out at the other |
| `through.t` | through the night | `stretch 34 86 "the night"`; `bar 36.5 83.5` | From wall to wall |
| `along.p` | along the shelf | `surface 0 52 120 3`; balls at y 45, x 16, 38, 60, 82, 104 | A row with its length |
| `along.m` ★ | along the shelf | `surface 0 52 120 3`; `ball 20 45`; `go M20 45H97` | The shelf runs on at both ends |
| `around.p` | around the box | `S`; balls at (87, 40), (73.5, 63.4), (46.5, 63.4), (33, 40), (46.5, 16.6), (73.5, 16.6) | Things round a centre, the reverse of `among.p` |
| `around.m` ★ | around the box | `S`; `ball 87 40`; `go M87 40A27 27 0 1 1 83.1 26.1` | Nearly the whole circle |
| `around.t` | around six | `tick 60 "six"`; `span 42 78 <>`; `ball 49 44` | Before or after, both ends open |
| `past.p` | past the box | `after.p` | |
| `past.m` ★ | past the box | `road`; `block 44 22 32 30`; `ball 14 65`; `go M14 65H103` | By its side and beyond; 6 clear |
| `past.t` | past midnight | `tick 36 "midnight"`; `span 44 76 >`; `ball 62 44` | |
| `up.p` | up the slope | `ground`; `ramp`; `ball 77.9 26.7`; `way M18.3 53.4L66 32` | |
| `up.m` ★ | up the slope | `ground`; `ramp`; `ball 27.9 49.1`; `go M27.9 49.1L78 26.7` | Rolls on it: never leaves the slope |
| `up.m2` | up the road | `x.along-road` | Level |
| `down.p` | down the slope | `ground`; `ramp`; `ball 32.7 47`; `way M97 18.1L44.6 41.7` | |
| `down.m` ★ | down the slope | `ground`; `ramp`; `ball 83.6 24.2`; `go M83.6 24.2L32.6 47` | The ramp of `up.m`; only the way is turned |
| `down.m2` | down the road | `x.along-road` | Level |

**When**

| Scene | Phrase | Marks | Holds |
|---|---|---|---|
| `since.t` ★ | since six | `now 84`; `tick 26 "six"`; `bar 27.25 84 >` | From a known point to now, and perhaps on |
| `for.m` | for five metres | `ground`; `ball 16 59`; `go M16 59H97`; `length 16 100 36 "five metres"` | A length, no goal |
| `for.t` ★ | for two hours | `bar 30 90`; `length 30 90 60 "two hours"` | A length, no date, no now |
| `during.t` ★ | during lunch | `stretch 34 86 "lunch"`; `ball 50 44` | A named stretch |
| `until.p` | until the box | `road`; `block 80 22 30 30`; `tick 95 65 14`; `way M14 65H87`; `ball 14 65` | The way stops at it |
| `until.t` ★ | until six | `tick 88 "six"`; `bar 38 86.75 <` | It lasts, and stops at six |
| `before.p` | before the box | `road`; `block 66 22 30 30`; `way M6 65H108`; `ball 44 65` | Reached first |
| `before.t` ★ | before six | `tick 88 "six"`; `span 44 80 <`; `ball 60 44` | The span closes 8 short: six itself is out. How short says nothing |
| `after.p` | after the box | `road`; `block 24 22 30 30`; `way M6 65H108`; `ball 78 65` | Reached next |
| `after.m` | after the box | `ground`; `block 62 44 22 22`; `lm-go M84 55H101`; `ball 20 59`; `go M20 59H49` | It follows; 10 clear |
| `after.t` ★ | after six | `tick 32 "six"`; `span 40 76 >`; `ball 62 44` | The mirror of `before.t`: a little after or long after, six itself out |
| `within.p` | within a metre of the box | `limit 60 40`; `S`; `length 70 97 40`; `ball 39 23` | A limit all round; anywhere up to it |
| `within.t` ★ | within an hour | `tick 20`; `tick 96`; `length 20 96 60 "an hour"`; `span 20 96`; `ball 62 44` | A start, a limit, any time between |

**For the pairs alone**

| Scene | Phrase | Marks |
|---|---|---|
| `x.along-road` | along the road | `table`; `ball 16 38`; `go M16 38H100` |
| `x.below-box` | below the box | `ground`; `H`; `level 41 82 116`; `ball 102 59` |
| `x.from-open` | from the box | `ground`; `block 8 42 24 24`; `ball 42 59`; `go M42 59H95` |
| `x.front-own-side` | in front of the box | `band 22 0 32 80 lr`; `block 84 26 28 28 front l`; `ball 67 40` |
| `x.out-front` | in front of the box | `walls 24 22 48 36 front r`; `ball 92 40` |
| `x.in-the-front` | in the front of the box | `walls 24 22 48 36 front r`; `ball 56 40` |
| `x.on-wall` | on the wall | `ground`; `surface 100 10 4 56`; `ball 93 32` |
| `x.against-wall` | against the wall | `ground`; `surface 100 10 4 56`; `ball 93 59` |
| `x.by-friday` | by Friday | `stretch 66 96 "Friday"`; `span 32 96 <`; `ball 81 44` |
| `x.before-friday` | before Friday | `stretch 66 96 "Friday"`; `span 32 66 <`; `ball 45 44` |
| `x.within-ten` | within ten minutes | `now 16`; `length 16 100 60 "ten minutes"`; `tick 100`; `span 16 100`; `ball 52 44` |

In `x.front-own-side` the street lies beyond the ball, which is on the
box's side of it, 6 clear of each; in `opposite.p` the street lies
between. `x.out-front` and `x.in-the-front` are seen from above, where
a step is a front: from the side it would hang on the wall in mid-air.

**What no drawing says**, and the card says in words, from the brief
(made complete by the linguist, 2026-12-27):

- **Place.** That *at* does not say inside or outside; *on* a line (*a
  house on the coast*); a thing partly *in* another; that *by*,
  *beside*, *next to* and *under* may touch; how far *near* is;
  *between* more than two; being one of a group (*among*); *in front
  of* and *behind* a thing with no front of its own, where the person
  looking decides; an origin (*from Sudan*); a street *off* the square;
  what lies *across* a road from side to side; *along* the landmark but
  beside it; *through* an area with no coming out; *around* a corner,
  and here and there; *within* the walls of a city.
- **Movement.** *Under* as the end of it (*rolled under the sofa*);
  *against* a current; *into* a wall, up to the crash; that the goal
  after *to* may not be reached yet (*I was walking to the station*);
  *for* and a destination (*left for Rome*); that a road need not slope
  to be gone *up* or *down*: from above no slope would show.
- **Time.** *In two hours* as the time a task takes, and *in years*
  after a negative; *by midnight* for what is already so; the clock's
  *ten to six* and *ten past six*; *Monday through Friday*; events
  inside a stretch with *since* (*twice since Monday*); *during* for
  what goes on all through; *not until ten*; that *before* and *after*
  may be by a little or a lot.

#### The page

The parts are the brief's, in its order. From the tenses page, with
their CSS as it is: `.hero`, `.panel`, `.legend`, `.keys`, `.scroll`
and `.mx`, `.group` and `.group-h`, `.cards` and `.card`, `.formula`,
`.uses`, `.chips`, `.watch`, `.notes` and `.note`. Not used: the
timeline's boxes and their measuring, the tooltip, the filters, the
page's own bar.

| # | `id` | Heading | Holds |
|---|---|---|---|
| 1 | | English prepositions, drawn (`h1`) | The brief's sentence for the idea; the first drawing |
| 2 | `forty` | Forty prepositions at a glance | The legend; the forty in seven groups |
| 3 | `map` | The map: ask a question, find the word | The table by meaning |
| 4 | `each` | Each preposition | The form, once; a card each, in seven groups |
| 5 | `pairs` | Words that are often confused | A note per set |
| 6 | `place-time` | From place to time | Twelve ideas, drawn; where the picture breaks |
| 7 | `varieties` | British and American English | Thirteen points |
| 8 | `note` | A note on terms, and what is left out | The brief's notes and its two lines |

**No filters.** The glance is the index, and the right pane lists the
seven groups: filters would be a third way to the same cards.

**The right pane** lists the seven `h2` and the seven groups, whose
`section` has an `id` and an `h3`. A card's heading is an `h4`, which
the shell does not list: forty more entries would bury the fourteen.

**One new component, the scene.** `.scene` is a block with the SVG, no
border, at most 180 px wide. `.scenes` is a grid of them:
`repeat(auto-fill,minmax(min(100%,120px),1fr))`, gap 12 px, 6 px up to
420 px wide.

How 120 px is kept in a 320 px window, whose `main` is 280 px wide
inside its padding and 278 inside a border:

| Where | Padding, up to 420 px | Room | A scene |
|---|---|---|---|
| The first drawing | 8 | 262 | 128, two to a row |
| A tile of the forty | The panel's 8, the tile's 4 at the sides | 262 | 120, two to a row |
| A card; a panel of § From place to time | 14 | 250 | 122, two to a row |
| A pair's note | 16, as on the tenses page | 246 | 120, two to a row |
| The map | 8 in a cell of 136 | | 120, and the table scrolls |

Where a scroll bar takes some of the width, a card's or a pair's
scenes fall to one to a row; a set of three stands two and one. The
order read stays the same. The forty stay two to a row and may then
fall to 112 px, the one place under the floor.

**1. The first drawing.** A panel under the lead: a list of twelve
scenes, each with its word in bold under it, then, under a hairline,
one line of time. No links. In the brief's order: `on.p`, `in.p`,
`under.p`, `over.p`, `next-to.p`, `behind.p`, `in-front-of.p`,
`between.p`, `to.m`, `into.m`, `out-of.m`, `through.m`. Columns by the
panel's own width (`container-type:inline-size`): 2; 3 from 424 px;
4 from 560; 6 from 860, so that twelve always fills its rows.
Under it `.keys` with five, which are where a reader first meets the
page's two terms: **Ball** the thing: what is placed, moves or happens;
**Box, wall or pipe** the landmark: what it is placed by; **Arrow** it
moves this way; **Ring** it gets there; **Bar** it lasts.

```
wide
+--------------------------------------------------------------------+
|   ●                    ┌┐          ●        ●┌┐┌┐┌┐       ┌──┐     |
|  ┌┐        │●│         ●          ┌┐        ▔▔▔▔▔▔▔       │▯ │●    |
|  on         in        under      over       next to      behind    |
|  ┌──┐                  ●→○│      ●⤵         ⊏●⤵           (═●═)→   |
|  │▯ │     ┌┐ ● ┌┐               │○│                               |
|   ●        between    to          into      out of       through   |
| ------------------------------------------------------------------ |
|      before     at      after        now                           |
|  ──────●────────┼────────●───────────┊────▸                        |
|     ┄▬▬▬▬▬▬▬▬▬▬▬│▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬┊┄                            |
|        until   six       since                                     |
+--------------------------------------------------------------------+

320 px: two columns, six rows, then the line of time at 262 px
```

The line of time is one SVG, `viewBox="0 0 260 98"`, at most 420 px
wide: the axis at y 46, x 4 to 256; a tick at x 130 from y 33 to 77;
now at x 216, y 16 to 82, its name at y 12; balls at x 78, 130 and
174 on the axis; bars at y 62 to 72, `52 128.75 <` and
`131.25 216 >`. The words *before*, *at*, *after* stand over their
balls at y 29, *until* and *since* at x 90 and 174, y 90, all in
`--ink` at 650; "six" at x 130, y 90, and "now" are in `--ink-2`.

**2. The forty.** The legend panel, then one panel with the seven
groups, each a `.group-h` heading with its count and a grid of tiles,
`repeat(auto-fill,minmax(min(calc(50% - 3px),146px),1fr))`, gap 6 px.
A tile is one link to its card: the scene, the word in bold, the
brief's caption in `--ink-2` at 13 px. At 1100 px a row holds seven,
so every group is one row; at 390 and 320 px it holds two.

```
| POINT, SURFACE, SPACE  5                                     |
| +----------+ +----------+ +----------+ +----------+ +------  |
| |    ┼     | |    ●     | |          | |  ┌────┐  | |        |
| | ───●     | |  ┌───┐   | |  │  ● │  | |  │ ●  │  | |        |
| |    ┼     | |  │   │   | |  └────┘  | |  └────┘  | |        |
| | at       | | on       | | in       | | inside   | | outs…  |
| | The ball | | The ball | | The ball | | The ball | |        |
| | is at... | | is on... | | is in... | | is ...   | |        |
```

**3. The map.** The tenses grid's table and its hover, focus and
sideways scroll. A cell holds one link for each word, one under the
other: the scene, then the word. The row heading is 92 px wide at
least and a cell 136, so that at 320 px the first drawing is whole on
the first screen.

| | Where? | Where to? | Where from? | Which way? | When? |
|---|---|---|---|---|---|
| a point | `at.p` | `to.m` | `x.from-open` | `past.m` | `at.t` |
| a surface or a line | `on.p` | `onto.m` | `off.m` | `across.m`, `along.m` | `on.t` |
| a space with an inside | `in.p`, `inside.p` | `into.m` | `out-of.m` | `through.m` | `in.t` |

Under it `.foot` has the brief's sentence on the words round the core.

**4. The card.** First a `.note.wide` with the brief's § Form. Then
the seven groups of `.cards`.

```
+--------------------------------------------------+
| HIGHER AND LOWER                                 |
| over                                             |
| [something lower, covered or crossed]            |
| The thing is higher than the landmark and ...    |
|--------------------------------------------------|
|   ●              ▛▀▀▜            ⌒→              |
|  ┌─┐             ▌  ▐          ● ┌─┐             |
| PLACE          PLACE          MOVEMENT           |
| over the box   a cloth over   over the box       |
|  |▬▬▬▬|                                          |
| TIME                                             |
| over the weekend                                 |
|--------------------------------------------------|
| · Place      There's a lamp over the table. ...  |
| · Movement   The cat jumped over the wall. ...   |
| · Time       We painted the kitchen over ...     |
| OFTEN WITH   (the wall) (the fence) ...          |
| ▌ WATCH OUT  ...                                 |
+--------------------------------------------------+
320 px: scenes two to a row, 120 px each; card padding 14 px
```

- The eyebrow is the group; the pill, how the landmark is treated; the
  summary, the brief's Relation; `.uses`, an entry per use with the
  brief's examples; then "Often with", the words named beside it, and
  "Watch out" with the traps. No `.se` boxes and no plus and minus.
- Scenes in the order place, movement, time, each with its use as a
  small label and its phrase. The bullets of `.uses` are in `--ink-2`:
  colour is the thing's.
- The seventeen with no time scene have an entry for time in words,
  from the brief (§ The forty): eight "Time: none in everyday English",
  and nine a line of their own, since *in under an hour*, *behind
  schedule* or *out of season* would make that false.
- `:target`: the 2 px ring in `--ink`.

**5. The pairs.** A `.note` for each set of the brief, in its order:
the words as its heading, the difference, the figures, the brief's
"Both right" where it has one. A figure is a scene with the brief's
sentence under it. Sets of three figures are `.wide`.

| Set | Figures |
|---|---|
| at, on, in (place) | `at.p`, `on.p`, `in.p` |
| at, on, in (time) | `at.t`, `on.t`, `in.t` |
| in, into; on, onto | `in.p`, `into.m`; `on.p`, `onto.m` |
| to, towards | `to.m`, `towards.m` |
| over, above; under, below | `over.m`, `above.p`; `under.p`, `x.below-box` |
| across, over; across, through | `across.m`, `over.m`; `across.m`, `through.m` |
| across, along | `across.m`, `x.along-road` |
| between, among | `between.p`, `among.p` |
| near, by, next to, beside | `near.p`, `by.p` for "by, beside", `next-to.p` |
| in front of, opposite | `x.front-own-side`, `opposite.p` |
| in front of, in the front of | `x.out-front`, `x.in-the-front` |
| on, against | `x.on-wall`, `x.against-wall` |
| from, out of, off | `x.from-open`, `out-of.m`, `off.m` |
| by, until; by, before | `by.t`, `until.t`; `x.by-friday`, `x.before-friday` |
| for, since; for, during | `for.t`, `since.t`; `for.t`, `during.t` |
| in, within | `in.t2`, `x.within-ten` |
| from … to, between … and | `to.t`, `between.t` |
| *get* and *arrive*; not … by, not … until; in, after; on time, in time | Words alone |

**6. From place to time.** Twelve small panels, 270 px at the least:
the idea as heading, then two scenes side by side, place first, with
the brief's two phrases under them. Above them its line that this
helps the eye and does not decide the phrase. In the order of its
table: `at.p`, `at.t`; `on.p`, `on.t`; `in.p`, `in.t`; `from.m`,
`to.t`; `between.p`, `between.t`; `through.m`, `through.t`;
`towards.m`, `towards.t`; `past.m`, `past.t`; `before.p`, `before.t`;
`within.p`, `within.t`; `near.p`, `near.t`; `over.p2`, `over.t`. The
panel of *before* has the brief's line on *after* under its scenes.
Then "Where the picture breaks", two `.note`s of the brief's points,
in time and in place, undrawn.

**7. British and American.** One `.note.wide`: a grid of thirteen
entries, 300 px at the least, each with its point as heading and two
lines that begin with "British" and "American" in bold. Not a table:
three columns of sentences do not fit a phone.

**8. The note.** Three `.note`s: the terms, when the word is not a
preposition, and what is left out, all undrawn.

#### The legend, as on the page

Three clusters, each under a small heading, so that the legend also
gives the colour key. Icons 46 by 18, hidden from screen readers, in
the tokens of their marks.

| Icon | Words |
|---|---|
| | *The thing, in colour* |
| A disc, radius 6.5 | **Ball** — what is placed, moves or happens |
| A line with a head, x 6 to 40 | **Arrow** — it moves this way |
| A ring, radius 5.5, 2 px | **Ring** — it gets there |
| A bar, x 2 to 28, 10 high; pieces at x 31, 6 long, and x 41, 4 long | **Bar** — it lasts; an end that breaks up is not stated |
| | *The landmark, in the colour of the text* |
| A tick, y 1 to 17, on a thin line | **Tick** — a point, in place or in time |
| A slab, x 4 to 42, 3 high | **Thick line** — a surface: a shelf, a wall; on a line of time, a day |
| A strip, x 2 to 44, y 2 to 16 | **Strip** — a surface seen from above |
| A solid box, 20 by 14 | **Solid box** — a landmark seen from outside |
| The same with no tone | **See-through box** — a space with an inside; on a line of time, a stretch with a name |
| A solid box with a door | **Door or step** — its front |
| A line with an end tick each side, x 5 to 41 | **Measure** — a length |
| A circle, radius 7, full | **Circle** — a limit all round |
| | *Around them, in grey* |
| A thin line, x 2 to 44 | **Thin line** — the ground, or the landmark's level |
| The tenses page's span icon, its dot in `--thing` | **Span** — at some time in this stretch; the word does not say when |
| A dashed line with a head | **Dashed arrow** — the way there, or the way it came; nothing moves |
| A circle, radius 7, dashed | **Dashed circle** — an area with no stated edge |
| The dotted upright | **Dotted line** — now |

The clusters follow § The marks, so that a heading's colour is true of
what stands under it: the span is a grey line over a coloured ball, and
the two circles are in two colours. The pipe, the slope and the cloth
have no entry: the words under their scenes name them.

#### States, keyboard, screen readers

- **Empty.** Before the script runs, headings and prose alone.
- **Hover.** A tile or a map link takes `--wash`. Nothing moves.
- **Focus.** 2 px `--ink`, inside the tile's edge
  (`outline-offset:-2px`), as in the tenses overview.
- **Current.** A card that is the target has the `--ink` ring.
- **Keyboard.** Tab stops: the forty tiles, then the map's seventeen
  words, then links in the prose. Enter goes to the card. Nothing is
  shown on hover alone, so Escape has nothing to do.
- **Heard.** A tile is a link named by its word and its caption; a map
  link by its word; their scenes are `aria-hidden`. On a card and in a
  pair a scene is `role="img"`, its `aria-label` the use, then what it
  says: "Place: The ball is on the box." The first drawing's scenes
  and those of § From place to time are hidden, the words under them
  saying it; the line of time is an image: "On one line of time:
  before six, at six and after six; until six, lasting up to it; since
  six, lasting from it to now."

What a scene says is made from its data: the brief's caption if it
has one; else for place "The ball is", for movement "The ball goes",
for time "It happens" (a ball) or "It lasts" (a bar), and the phrase.
Where that does not read, the scene has its own sentence:

| Scene | Says |
|---|---|
| `at.m` | The ball arrives at the edge. |
| `on.m`; `in.m` | The ball is put on the box. The ball is put in the box. |
| `next-to.m` | The ball is put next to the first box. |
| `on.p2` | One ball is on the wall, one on the ceiling. |
| `over.p2` | A cloth lies over the box. |
| `above.m`; `below.m` | The ball rises above the box. The ball drops below the shelf. |
| `near.m`; `against.m` | The ball comes near the box. The ball is pushed against the box. |
| `beside.m` | The box moves along and the ball goes beside it. |
| `between.m` | The ball goes back and forth between the boxes. |
| `towards.p` | A box faces towards the wall. |
| `through.p` | The way to the ball is through the pipe. |
| `along.p`; `around.p` | Balls lie all along the shelf. Balls lie around the box. |
| `for.m` | The ball rolls for five metres. |
| `until.p` | Keep going until the box. |
| `before.p`, `after.p`, `past.p` | On the way, the ball is before / after / past the box. |
| `after.m` | The box moves on and the ball goes after it. |
| `x.from-open` | The ball rolls away from the box. |
| `in.t2`; `x.within-ten` | It happens in ten minutes, counted from now. It happens within ten minutes, counted from now. |
| `outside.t` | It happens before or after office hours, not in them. |
| `over.t` | It is spread over the weekend. |
| `by.t` | It happens by six: at six, or at any time before. |
| `x.by-friday`; `x.before-friday` | It happens by Friday: on Friday, or on a day before. It happens before Friday: on Thursday at the latest. |
| `from.t` | It goes on from nine, with no end stated. |
| `past.t` | It happens some time past midnight. |

#### Themes, paper, motion, directions

- **Dark.** The tokens change and nothing else.
- **Print.** The panels, tiles, cards and notes print, each unbroken
  (`break-inside:avoid`). SVG fills print as they are. Under
  `@media print` the page sets the light tokens whatever the theme, so
  that a reader on dark does not print pale ink on white.
- **Motion.** None, but the smooth scroll to a card, off under
  `prefers-reduced-motion`. A moving ball would add nothing: the ball,
  the arrow and the ring show start, way and goal at once.
- **Right to left (2.6).** Left and right in a place scene are places,
  not reading order: it is never mirrored on an Arabic page. A
  movement scene may be, to run with the reading: x becomes 120 − x,
  labels keep their own direction, and `to.p`, "to the left", stays. A
  time scene follows Q11. The marks stay the same in Arabic, and a
  word that covers two English ones has the scenes of both on one
  card.

#### As data

The scenes are typed data, apart from the words, so that the linguist
reads one file and a test the other. Where a table gives a scene's id
in place of marks (`on.m` is `onto.m`), it is a reference, not a copy:
the marks are the other scene's, the phrase its own.

```
type Use = 'place' | 'movement' | 'time';
interface Scene { id: string; use: Use; phrase: string; says?: string;
                  marks: readonly Mark[] }          // Mark: a union on k,
                                                    // one per shorthand
interface Preposition { id: string; word: string; group: GroupId;
                  seenAs: string; relation: string;
                  scenes: readonly SceneRef[]; glance: SceneRef;
                  caption: string;
                  examples: readonly { use: Use; text: string }[];
                  oftenWith: readonly string[]; traps: readonly string[];
                  also: readonly string[] }
```

#### Pictures

To keep, few: `prepositions-light.png`, the top of the page;
`forty-light.png` and `forty-dark.png`, the seven groups wide, which
hold every glance scene; `card-over-dark.png`, the one card with a
place, a cover, a movement and a time; `card-in-320-light.png`, the
narrowest scenes, with labels.

Changed by the site map alone, once the topic has its `href`: every
picture that shows the English topics pane or the home page, where the
"planned" tag goes, and `tenses-compact-slate-teal.png`, which gains
the Prepositions icon.

### Quantity, conjunctions

Each has a file of its own, as every later topic will (Q43):
[drawings/english-quantity.md](drawings/english-quantity.md) (1.11) and
[drawings/english-conjunctions.md](drawings/english-conjunctions.md)
(1.15), designed on 2026-12-31, read by the linguist, built (1.12, 1.16)
and looked at as built the same day. The four topics are designed again
for Arabic where the grammar differs (2.6, 2.10, 2.14, 2.18).

### Mixed directions

**(planned, 2.3)** How Arabic examples sit inside English prose, how
labels inside a drawing are set, and which way a timeline runs (Q11).
