# Design

The look of Visual Grammar: the principles, the tokens, the shell's
anatomy and the drawing vocabulary of each topic. Status: the shell
and the tones were built on 2026-12-12. The tenses vocabulary was
redrawn from its brief's review for 1.2: designed, built and
reviewed by the designer from pictures on 2026-12-20, its two small
findings fixed the same day, and the contrast of its marks left to
1.3 (§ Tenses). The other vocabularies are **(planned)**. The release
line in settings and the refresh notice were designed on 2026-12-19
and built the same day (§ The release and the refresh notice). The
designer reviewed the shell on 2026-12-19 and its eight findings were
fixed the same day (0.23). The chrome's text on every tone was measured then
(§ Colour tones); every other pair waits for 1.3, and what the
automated rules hold is said under Tokens.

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

Contrast: text must reach 4.5:1, marks and large text 3:1. The
chrome's text on Plain and on every tone was measured on 2026-12-19
(§ Colour tones, 0.23); 1.3 measures every other text and mark pair
in both themes and records the numbers here. Worked out from the
tokens, not measured: the compact rail's ticks, `--ink-2` on the
page, 5.45:1 light and 7.17:1 dark (0.23).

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
path's slashes at 3:1; and it was measured from the pixels in 0.23.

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
  language's chip is filled with ink. Compact: a badge with the
  language's code, a link to the home page, then icons only, each
  with its name as the browser's tooltip (`title`); the current icon
  keeps its bar; planned topics faded. A topic with no icon of its
  own shows its first letter.
- **Right pane.** Open: the page's sections, their parts indented.
  Compact: the chevron that opens it again, then a tick per entry,
  each a 22 by 24 px target, long for a section and short for a part,
  in `--ink-2`, `--ink` when hovered, `--ink` and 4 px thick when
  current, with its name as the browser's tooltip; the rail scrolls,
  with no scroll bar, when the window is too short. Hidden: nothing
  is left on screen but the button in the bar.
- **Settings**, a panel under its button: Theme (System, Light, Dark);
  Colour tone; Topics pane (Open, Compact) and On this page (Open,
  Compact, Hidden), offered only from 1280 px, where the panes dock;
  App (Install when the browser offers it, otherwise a line on its
  menu); Version (built 2026-12-19, 0.50). The pressed choice is
  bold (650), as the shell marks what is current; its fill is 1.3's.
  "Contribute" is not drawn while `site.repo` is empty (Q46).
- **Keyboard.** The bar's buttons, then the left pane, are first in
  the tab order. A drawer is `inert` until opened; opening moves
  focus into it; Escape closes it, or the settings panel, and returns
  focus to its button. The focus ring is 2 px in the ink of what it
  sits on, never the control's own colour: the chrome's ink in the
  bar and the left pane, `--ink` in the right pane, settings and the
  notice; drawn inside the button in the compact rail, and at no
  offset, on 2 px of padding with 6 px corners, on the path's link.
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
| Aurora | 6.73:1 | "العربية", white at 72%, in the drawer |
| Slate teal | 6.74:1 | "Compact", white at 72% |
| Nordic night | 6.81:1 | "Compact" |
| Ember | 9.14:1 | "planned", in the drawer |
| Forest | 7.55:1 | "Compact" |
| Graphite | 8.11:1 | "Language", in the drawer |

The path's slashes, hidden from screen readers and judged as marks
at 3:1, measured 2.13:1 on Plain light at 55%; at 80% since 0.23,
3.58:1 on Plain light, 4.92:1 on Plain dark and 4.98 to 6.54:1 on
the tones, measured again after the fix, the text's numbers above
unchanged.

Settled in 0.23: a tone tints nothing on the page. The page is where
colour means past, present and future, and Aurora's green and Ember's
orange are close to `--present` and `--past`.

Open points for the designer: the home page has no drawing on it,
which breaks principle 1, and on a phone its languages start about
650 px down; the designer proposes the languages above "Why
pictures" and, above them, a small still excerpt of the tenses
timeline with its legend, once 1.1 settles the tenses brief. The
language chips will not scale past about six, two rows; past that,
one button with the current language's native name opening a list
in the pane, native and English names, with a filter (Phase 3).
Ember's orange glow sits under the page, so on a desktop its chrome
shows no orange, though its swatch does (1.3). The compact panes'
tooltips are the browser's `title`, never shown on focus or touch
(1.4). Whether iOS Safari joins the bar and the pane into one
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
and under the backdrop when a drawer is open. Ratios are computed
from the token values with the WCAG formula (2026-12-19). No one has
measured them in a browser (1.3). They hold in all seven tones.

| Pair | Light | Dark | Target |
|---|---|---|---|
| Message, number: `--ink` on `--surface` | 17.6:1 | 15.3:1 | 4.5 |
| Refresh label: `--surface` on `--ink` | 17.6:1 | 15.3:1 | 4.5 |
| Commit, notes, Close: `--ink-2` on `--surface` | 5.7:1 | 6.4:1 | 4.5 |
| Close and settings Refresh hovered: `--ink` on `--wash` over `--surface` | 16.0:1 | 13.0:1 | 4.5 |
| Focus ring and Refresh's fill against the panel: `--ink` on `--surface` | 17.6:1 | 15.3:1 | 3 |
| The panel's edge: `--border` against `--page` | 1.2:1 | 1.5:1 | none |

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
| Fading end | The end of a bar, a thin bar or a span broken into three pieces, each shorter and fainter | The edge is not stated: not finished, or the start not given | Small dots (round, even, at full strength); a hard end, which says the edge is there |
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
  later end: a hard start (as built; no form uses it).
- **A fading end stays in its time.** It never crosses the now line
  unless its mark reaches now. A mark wholly before now has its
  later fade stopped 1 px short of the line, one wholly after now
  its earlier fade; a piece the stop cuts is shortened, or left out
  under 1 px. A mark that reaches now keeps its fades: after the
  present perfect continuous's ring the fade is its "it may go on".
  Past the line a fade would say that a past action may reach the
  present, or a future one begin before it, which neither form
  says. It cuts only in a strip whose axis is shorter than about
  250 px (the grid's cells, the overview on a phone), where a fade's
  24 px is a large share of the axis: the later fade of the past
  continuous and of the past perfect continuous, the earlier fade of
  the future continuous. Wide, the same fades end short of the line,
  so the rule makes a narrow strip say what a wide one says. A
  shortened fade keeps its broken shape. Decided by the main session
  on 2026-12-20 after the narrow pictures; accepted by the designer
  the same day.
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
| A bar 14 long and 4 high, with three fading pieces each side, 4, 3 and 2 long | **Thin bar** — not limited in time: it holds now, and often in general |
| A bar 24 long and 12 high, with three fading pieces after it | **Fading end** — not finished, or the edge is not stated |
| Four small dots | **Small dots** — it repeats (habit) |
| A ring, radius 6, 2 px | **Ring** — the moment it is seen from |
| A hairline 4 px from the top, fading in from the left in three pieces and ticking down at its end, over a dot | **Span** — at some time in this stretch; the form does not say when |
| A dashed curve | **Dashed link** — it matters at that later moment |

In 46 px the thin bar's fades take more than half of its icon,
where on a strip they are short beside a long bar. The icon keeps
what tells the mark apart, thin and fading at both ends, and its
name says the rest; accepted as built (2026-12-20).

Heard: each icon has `aria-hidden="true"` (built 2026-12-20, after
the review below), so that a screen reader hears the words alone
("Dot — one complete event"); a DOM test holds the attributes. What
a screen reader really says is **(to verify, 1.4)**.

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
| Fading pieces | 7, 5 and 3 long, 3 apart, at 55, 34 and 18%; 24 px in all | The same; stopped short of now (§ How the marks combine) |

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

**A fade near an end of the axis runs past it.** The fading pieces
are a fixed 24 px, and positions are shares of the axis. In a strip
whose axis is under 400 px, a fade that starts near an end of the
axis runs past that end: the present simple's at both ends and the
past perfect's span; in narrower strips also the past continuous's
start and the future continuous's end, and at 320 px the present
perfect's span and the future perfect continuous's end. At 320 px it
runs up to 17 px past, and some faintest pieces (the present
simple's, the past continuous's, the future continuous's) fall
partly or wholly outside the strip; the present simple keeps, at
each end, its first piece and part of its second. It claims nothing,
the axis's ends being its frame and not a time, and a fade keeps its
broken shape while its first piece is there. Accepted (2026-12-20).

#### Contrast

Worked out on 2026-12-20 from the token values with the WCAG
formula, against `--surface`, a faded piece laid over it at its
opacity; **(to verify)** in a browser (1.3).

| Mark | Light | Dark | Target |
|---|---|---|---|
| Past marks, `--past` | 2.88:1 | 5.30:1 | 3 |
| Present marks, `--present` | 2.54:1 | 5.82:1 | 3 |
| Future marks, `--future` | 4.13:1 | 5.12:1 | 3 |
| Ring, `--ink` | 17.6:1 | 15.3:1 | 3 |
| Span, link, now line, `--ink-2` | 5.7:1 | 6.4:1 | 3 |
| First fading piece, a time's colour at 55%: past; present; future | 1.79; 1.70; 2.08:1 | 2.44; 2.61; 2.41:1 | 3 |
| The span's first fading piece, `--ink-2` at 55% | 2.30:1 | 2.84:1 | 3 |
| Axis, `--axis` | 1.78:1 | 1.89:1 | See below |
| The retired pale bar, `--present` at 38% | 1.45:1 | 1.87:1 | 3 |

In light, every past and present mark is under 3:1, the old ones as
much as the new: the tokens are 1.3's. The thin bar, being thin,
needs it most. The fading pieces are fainter by design, and the
first, which carries the broken shape, is under 3:1 in both themes;
in light, for past and present, no opacity can bring it to 3:1
while the full colour is itself under 3:1. This weighs more than a
faint mark usually does: a fade that cannot be seen leaves a hard
end, which says the opposite (the edge is there), and the faintest
pieces are likely lost on paper.
For 1.3: darken the light time colours, then raise the first piece
until it reaches 3:1 against `--surface` in both themes, keeping the
three steps fainter one by one; worked out for dark, the first piece
at 75% gives 3.50, 3.80 and 3.42:1 (past, present, future). The axis
is the frame: a mark's time is read against the now line and the
head's words, not against the axis; whether it counts as a graphical
object that needs 3:1 is for 1.3 to decide.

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
   138 px name  the strip: 128 px at 320, 198 px at 390
```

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
  goes to the card. Escape does not hide the tooltip: for 1.4
  (WCAG 1.4.13).
- **Heard.** Each row is a link named by its form and its example;
  the strips are hidden. A card's drawing is an image named by its
  Starts and Ends. The legend's words are heard, its icons hidden
  (§ The legend).
- **The head on a phone.** Built 2026-12-20: below 520 px it runs on
  two lines, NOW over the now line, then PAST at the start and
  FUTURE at the end. On one line at 320 px NOW and FUTURE overlapped
  by about 6 px (worked out from the CSS). The second line also
  keeps them apart under larger text.
- **Motion.** Built 2026-12-20: under `prefers-reduced-motion` the
  page jumps to a card at once and the tooltip comes and goes
  without its fade.
- **Print.** The tooltip and the filters are hidden; the strips
  print, and their shapes carry the meaning without colour, but for
  the fading pieces, which may be lost on paper (§ Contrast).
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
icons not hidden from screen readers (§ The legend). For 1.3: the time colours
and the fading pieces under 3:1 (§ Contrast). Open: on a 320 px
phone the grid shows no drawing until scrolled sideways (§ Patterns:
drawings in the grid); whether it should is a narrow layout of its
own, not designed here.

#### Directions

Every mark is defined by its earlier and its later end, not by left
and right: a span fades at its earlier end and ticks at its later; a
link runs from the earlier to the later. A timeline that runs the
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

### Prepositions, quantity, conjunctions

**(planned)** Designed with the `design` skill when each topic's brief
exists (1.6, 1.11, 1.15), and again for Arabic where the grammar
differs (2.6, 2.10, 2.14, 2.18).

### Mixed directions

**(planned, 2.3)** How Arabic examples sit inside English prose, how
labels inside a drawing are set, and which way a timeline runs (Q11).
