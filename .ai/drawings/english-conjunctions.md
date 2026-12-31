# English conjunctions: the drawings

Owned by `designer`. Written 2026-12-31 for task 1.15, from the brief
([../languages/english/conjunctions.md](../languages/english/conjunctions.md)).
The principles, the tokens and the shell are in
[../design.md](../design.md); its § Prepositions is the model for the
method, and this page keeps its frame, its line widths and its two
colours.

Status, 2026-12-31: built on a branch for 1.16, not published. The
linguist read the design (§ Read by the linguist, 2026-12-31) and then the
page with its drawings (the brief, § Language review, 2026-12-31): the
captions, the legend and what a screen reader hears are settled, and the
thirty drawings are true to their words, *unless*, *before* and *after* as
changed among them. The designer reviewed the built page (§ Design review,
2026-12-31); the ten changes asked for are built, and were looked at again
the same day in pictures. Every number below is the page's. The owner read
the page on 2026-12-31, and it is reviewed (1.17).

**What a reader should see at a glance:** two parts, whether each is
true, and what joins them; and that *because* and *so* are one picture,
with the word at the other end.

## In short

- One scene: **the weather** on the left, in ink; **us** on the right, in
  colour. It rains or it is dry; we are in the house or outside it.
- A part is **full** (it is true), a **broken outline** (it is open) or
  an outline **crossed out** (it is not true).
- Between the parts stands one **link** mark: a line, a fork, an arrow,
  an arrow at a wall, an arrow through a broken wall, or ≠.
- In time, the two parts are two rows, over and under one line of time.
- **The word stands at its own part**, tied to it by a short upright.

## Colour

No new token. `--ink` is the weather, the house, the link and the word.
`--thing` is **us**: the figure, the umbrella, and our row on a line of
time. `--ink-2` is the span and now; `--axis` is the line of time.

On the prepositions page `--thing` is what is placed, moves or happens;
here it is we who are in, go out or act. The three time colours are not
used. Every pair is already measured or worked out in design.md (§ Tokens;
§ Prepositions → Colour), on the surface and on the wash; the lowest is
`--thing` on the dark wash, 4.23:1.

**Without colour**, us is the figure, the umbrella or the lower row; the
weather is the cloud, the sun, the thermometer or the upper row.

## The parts

Every part is drawn in its own numbers, centred on x 0, with y as in the
scene; a scene gives its centre.

| Part | Means | Drawn as | Outer edges |
|---|---|---|---|
| `rain` | It rains; it is wet | A cloud, `M-11 35A7 7 0 0 1 -11 21A10 10 0 0 1 8.6 20.2A7.5 7.5 0 1 1 10.5 35Z`, and three lines of rain 2.5 thick, `M-8 39.5L-11 49M1 39.5L-2 49M10 39.5L7 49` | x −18.9 to 18.9, y 11.7 to 50.3 |
| `dry` | It is dry | A sun: a disc, centre (0, 32), radius 8; eight rays 2.5 thick from radius 12 to 17, at every 45° | x and y 17 from its centre: y 15 to 49 |
| `cold` | It is cold | A thermometer: `M-4.5 39V16.5A4.5 4.5 0 0 1 4.5 16.5V39A7.5 7.5 0 1 1 -4.5 39Z`; three scale ticks 2 thick, `M8 18H12M8 25H12M8 32H12` | x −8.4 to 12, y 11.1 to 53.4 |
| `in` | We are in: we stay in, go in, get home | The house at 0, the figure at (0, 50.6) | x −14 to 14, y 15 to 54 |
| `out` | We are out: we go out, stay out, walk home | The figure at (−16, 53.1), the house at 10, empty | x −23.9 to 24, y 15 to 54 |
| `umbrella` | We have an umbrella: we take one, or borrow one | A canopy, `M-17 33A17 17 0 0 1 17 33Q11.3 28 5.7 33Q0 28 -5.7 33Q-11.3 28 -17 33Z`; a tip and handle 2.5 thick, `M0 16V12M0 30V46A4 4 0 0 1 -8 46` | x −17.9 to 17.9, y 12 to 51.3 |

```
house    M-12.75 52.75V30.6L0 16.2L12.75 30.6V52.75Z
figure   M-7 0V-4C-7 -9 -4.6 -11.6 -2.6 -13.2A4.5 4.5 0 1 1 2.6 -13.2
         C4.6 -11.6 7 -9 7 -4V0Z            moved to (x, b), b its foot
```

- **The house** is the frame of `in` and `out`, always whole, in `--ink`:
  a line 2.5 thick, joins round, no fill. It has no state; the figure has.
  It is the prepositions page's see-through box with a roof: a space with
  an inside.
- **The figure** is one shape, a head on shoulders, 14 wide and 21.4 high.
  One figure stands for "we". In the house its foot is on the floor, 3.6
  clear of each wall; outside it is 4 clear of the house.
- **In and out differ by shape**: a figure within an outline, or an empty
  outline with a figure before it. Outside is always the side nearer the
  weather, so that an arrow meets the figure before the house.
- **Rain and dry differ by shape**: a cloud with lines under it, or a disc
  with rays. Never a cloud with nothing under it.

### The three states

| State | On the page | The shape | Lines inside it | Never to be confused with |
|---|---|---|---|---|
| Stated | it is true | Filled, and lined in the same colour | Whole | |
| Open | it is open | No fill; the line broken, dashes 3 and 2 | Broken, dashes 3 and 2 | Denied: it has no cross, and its line is broken |
| Denied | it is not true | No fill; the line whole | Whole | The wall, one upright; open |

- **The cross** over a denied part: `M-16 21L16 45M16 21L-16 45`, 3 thick,
  ends round, in `--ink`, over the same path 6 thick in `--surface`, so
  that it is cut out of the part. It is wider than high: so it leaves the
  tube of the thermometer soon and passes over its bulb, not through it.
- **A denied part keeps only the lines the cross misses**: of the rain the
  middle line, of the scale the ticks at y 18 and 32. A cut end of a line
  says nothing.
- The line is 1.75 centred on the shape's edge in all three states, so the
  silhouette never changes size. No state is paler than another.
- **Dashes close evenly** by `pathLength`: cloud 95, sun 50, canopy 90,
  figure 65; in the small size cloud 55, sun 30, canopy 50, figure 45. The
  small figure's dashes are so a little under 3 and 2, or its head is no
  longer round.
- The rays of a small open sun are whole: each is shorter than a dash and
  its gap. Its disc is broken.
- `cold` is drawn stated and denied only. Stated: filled, with a slot in
  `--surface` (x −1.5, y 16.5, 3 by 17.5, corners 1.5) as the empty glass
  over a low column. Denied: the outline, and in it the column in ink, a
  line 3 thick `M0 45V36` and a disc, radius 4, at (0, 45).
- A broken line says "not stated" here as a broken end does on the tenses
  and prepositions pages.

## The links

The link stands between the parts, in `--ink`, 2.5 thick. A line and an
arrow are always whole: with *if* the parts are open, the link is not.

A **wall** is an upright 3.5 thick and always means **no way through**. A
**broken wall** is a wall that is open, as a part is: there only if the
part over it comes. It is an outline 7 wide, no fill, a line 1.5 inside
its edges, dashes 3 and 2; twice as thick as a wall, so that the way is
seen to pass through it whole.

The arrow is `lm-go` of the prepositions page: its marker, its tip 3 past
the end of the path. A left part is centred at x 24, but `in` at 18 and
the small rain of `stops` at 36. On the right `rain` and `cold` are at 94,
`dry` at 93, `in` at 102, `out` at 92, `umbrella` at 96.

| Link | Mark | Means | Numbers | Holds |
|---|---|---|---|---|
| `together` | A line, both ends alike | The two go together. No order | `M40 36H70` | No head, so not the arrow; 4 clear of the thermometer, 5 of the cloud |
| `on-top` | The line goes up a step | Together, and the second counts more | `M40 44H55V28H70`; the right part 8 higher | No head |
| `choice` | A fork: a stem that splits into two arms | One of them, not yet chosen | `M50 54V50Q50 42 38 42M50 50Q50 42 62 42` | No heads; the same reach to each side, 6 clear |
| `one` | The fork, and a wall between the parts | One of them, and not both | `choice`, and a wall x 48.25, y 8, 3.5 by 20: the wall of `against`, at its height | The wall ends 14 over the arms, so that neither a third arm nor the letter Ψ is seen |
| `leads` | An arrow | Leads to | To `in`, `M46 42H81`; to `out`, `M46 42H61`; to `umbrella`, `M46 28H71` | The tip 4 clear of the part |
| `degree` | A wedge that rises to an upright, and the arrow from there | So much that it leads to | A triangle (46, 54), (59, 54), (59, 26); the upright x 59, y 20, 2.5 by 36; `M61.5 42H81` | The arrow starts at the upright |
| `against` | An arrow whose tip touches a wall before the house, which is empty | You would expect it to lead there, and it does not | `M46 18H77`; a wall x 80, y 8, 3.5 by 20 | No part is crossed; the wall 4.5 clear of the house; the arrow passes 8 over the figure |
| `stops` | An arrow from the edge of the frame to a part, through a broken wall that stands under the other part | The second is true in the ordinary course; only the first would stop it | `M4 42H61`; a broken wall x 32.5, y 27, 7 by 27; the left part small (0.55), centred at 36, its y 12 at 2 | The arrow is whole and begins 21 left of the rain, at no part; the wall 3.9 under the rain and in line with it; the tip at 64, 4 clear of the figure |
| `differs` | ≠, two level lines and a slash | The two are not alike. No surprise, no direction | `M50 29H70M50 37H70M56 44L64 22` | 7 clear each side |

```
because                 although                 unless
  ▟██▙                    ▟██▙ ─────────▸▌ ╱╲            (╌╌)
  ▟███▙          ╱╲       ▟███▙        ● │  │            ┌╌┐       ╱╲
  ╱ ╱ ╱ ──────▸ │● │      ╱ ╱ ╱       ▟█▙│  │      ──────╎─╎────▸◌│  │
    │           └──┘        │            └──┘            └╌┘    ╎ ╎──┘
 because                 although                         │
                                                        unless
```

With `stops` the rain, its wall, the stem and the word stand in one
column. The rain is small and higher here alone: at its usual size and
place the arrow would begin at it, and say that rain leads to going out.

## The word at its part

**The stem**: an upright 1.5 thick in `--ink` that ties the word to the
part it stands with. The word is 11 units, weight 650, in `--ink`.

- **In a link scene** the word stands under its part. The stem is at the
  part's centre, y 56 to 64 (y 48 to 64 under a part on a step; at x 36,
  under the rain's wall, with `stops`); the word's baseline is y 75. The
  word is centred on the stem, but on the left a word of six characters or
  more, spaces counted, starts at x 2: a wide font would push it out of the
  frame. *Unless* stays centred, in its column.
- **In a time scene** the word stands at its part's row: over the weather's
  row, baseline y 11, the stem from y 3 down to the row's mark at y 27; or
  under our row, baseline y 75, the stem from the mark at y 51 to y 77.
  The stem's x is **the moment the word names**: where the rain starts, its
  left edge is the bar's; where it stops, its right edge is; else it is
  centred on a bar's x or a ball. The word is beside the stem, 3 clear, on
  the side the table gives. The stem of `after.2` runs from its ball over
  the span's hairline, which it crosses at a right angle.
- A **double** word (*both … and*) has a word and a stem at each part.
- So *because* and *so* have the same marks, and only the stem and the
  word move. No drawing holds both words of such a pair.

## Time

One line of time, x 4 to 116 at y 39, as on the prepositions page. **The
weather's row lies on it, ours hangs under it.** Nothing in time has an
arrowhead but the line itself.

| Mark | Drawn as | Means |
|---|---|---|
| Weather's bar | y 27 to 37, in `--ink` | It rains (or is dry) from here to here. **Its ends are the weather's events**: rain starts at the first, stops at the last |
| Our bar | y 41 to 51, in `--thing` | We are in, or out, from here to here |
| Ball | A disc, radius 5, at y 46, in `--thing` | One event of ours |
| Broken end | Two pieces at the bar's height, 6 and 4 long after gaps of 3 and 4 | That end is not stated |
| Open bar | No fill, a line 1.5 inside its edges, dashes 3 and 2 | It may never be |
| Span | A hairline 1.5 at y 54 in `--ink-2`, under a ball; a closed end is an upright from y 41 to 54; an open one breaks up, as a bar's does | At some time in this stretch; the word does not say when |
| Now | Dotted, y 15 to 55, "now" over it at baseline 11, in `--ink-2` | Now. *Since* only |

Bars have corners of 2, not the prepositions page's 4: two bars must be
seen to end at the same moment.

**Nothing in a row reaches the arrowhead.** It takes x 108 to 116 and
stands 2.5 into both rows, so a bar and its pieces end at x 107 at the
latest, and a bar with a broken later end at x 90.

**A span closes where it does on the prepositions page.** At the moment
itself where the moment counts (*once*, *by the time*), and 8 clear of it
where it does not (*before*, *after*, as in *before six*, *after six*).
How clear says nothing, nor does the ball's place in the span. A ball with
no span is at a known moment: *when*, *as soon as*. *In case* has none
either: it is not a word about when.

**Small parts say what a row is.** Each row has one part, drawn at 0.55:
over the weather's bar, with its y 12 at 2; under our mark, its y 12 at
56 (so y = 56 + (y − 12) × 0.55). Its centre is in the table. Half-widths:
`rain` 10.4, `dry` 9.4, `in` 7.7, `out` 13.2, `umbrella` 9.9. A part of an
open bar is itself open.

**The hard four**, by what stands after the moment. The rain stops at x 50
in *after*, *as soon as*, *once* and *until*, always.

```
after                     as soon as                once
 ☁    │ after             ☁    │ as soon as         ☁    │ once
 ┄▬▬▬▬▬                    ┄▬▬▬▬▬                    ┄▬▬▬▬▬
 ──────────────────▸       ──────────────────▸       ──────────────────▸
         │      ●               ●                         │      ●
         └────────┄             ⌂                         └──────────┄
                ⌂                                                ⌂
 some time later,          edge to edge              at some time from the
 short or long                                       moment itself on

before
                 before │ ☁
                        ▬▬▬▬┄
 ─────────────────────────────▸
            ●        │
 ┄───────────────────┘
          ⌂
 some time earlier, short or long
```

*When* has the ball centred on the moment itself: its middle at the edge
where the rain starts.

## The scenes

Every scene is one SVG, `viewBox="0 0 120 80"`, scaled by CSS alone. ★ is
the scene at the glance. "As" gives a reference, never a copy: the marks
are the other scene's, the word its own. L and R are the left and right
part; an open part has `?`, a denied one `×`.

### Link scenes

| Scene | L | Link | R | Word at L | Word at R | Caption |
|---|---|---|---|---|---|---|
| `and` ★ | cold | together | rain | | and | It was cold and it was raining. |
| `both-and` ★ | As `and` | | | both | and | It was both cold and wet. |
| `not-only` ★ | cold | on-top | rain | not only | but also | It was not only cold but also wet. |
| `nor` ★ | cold × | together | rain × | | nor | It wasn't cold, nor was it wet. |
| `neither-nor` ★ | As `nor` | | | neither | nor | It was neither cold nor wet. |
| `or` ★ | in ? | choice | out ? | | or | We can stay in or go out. |
| `either-or` ★ | in ? | one | out ? | either | or | We'll either stay in or go out. |
| `but` ★ | rain | against | out | | but | It was raining, but we went out. |
| `yet` ★ | As `but` | | | | yet | It was raining, yet we went out. |
| `although` ★ | As `but` | | | although | | Although it was raining, we went out. |
| `though` ★ | As `but` | | | though | | We went out, though it was raining. |
| `even-though` ★ | As `but` | | | even though | | We went out even though it was raining. |
| `whereas` ★ | rain | differs | dry | | whereas | Saturday was wet, whereas Sunday was dry. |
| `because` ★ | rain | leads | in | because | | We stayed in because it was raining. |
| `so` ★ | As `because` | | | | so | It was raining, so we stayed in. |
| `so-degree` ★ | rain | degree | in | so | that | It rained so hard that we stayed in. |
| `so-that` ★ | umbrella | leads | out ? | | so that | We borrowed an umbrella so that we could go out. |
| `if` ★ | rain ? | leads | in ? | if | | If it rains, we'll stay in. |
| `unless` ★ | rain ? | stops | out ? | unless | | We'll go out unless it rains. |
| `while.2` | As `whereas` | | | | while | Saturday was wet, while Sunday was dry. |
| `as.2` | As `because` | | | as | | As it was raining, we stayed in. |
| `since.2` | As `because` | | | since | | Since it was raining, we stayed in. |
| `so.2` | As `so-that` | | | | so | We borrowed an umbrella so we could go out. |

For the pairs and the adverbs alone:

| Scene | L | Link | R | Word at L | Word at R | Caption |
|---|---|---|---|---|---|---|
| `x.whereas` | As `whereas` | | | | whereas | It was raining here, whereas it was dry in Leeds. |
| `x.even-if` | rain ? | against | out | even if | | We'll go out even if it rains. |
| `x.if-umbrella` | rain ? | leads | umbrella ? | if | | Take an umbrella if it's raining. |
| `x.however` | As `but` | | | | however | It was raining. However, we went out. |

Every caption, here and in § Time scenes, is the brief's word for word.

### Time scenes

`a b` are the ends of a bar or span; `<` breaks the earlier end, `>` the
later. "At" is the centre of the small part. The stem is at the moment
named; l and r, the side of it the word is on. "Says" is what a screen
reader hears, after "On a line of time,".

| Scene | The weather's row | At | Our row | At | Word: row, stem, side | Caption | Says |
|---|---|---|---|---|---|---|---|
| `when` ★ | rain `46 72 >` | 62 | ball 46 | in 46 | when: weather, 46, l | When it started to rain, we went in. | the rain starts, and at that time we go in |
| `when.2` | rain `60 76 >` | 76 | bar `28 88 <>` | out 58 | when: weather, 60, l | When it started to rain, we were out. | the rain starts at a moment while we are out |
| `while` ★ | rain `30 90 <>` | 75 | bar `47 73 <>` | in 60 | while: weather, 60, l | We had lunch indoors while it was raining. | the rain lasts, and during it we are in |
| `as` ★ | rain `32 88 <>` | 60 | bar `32 88 <>` | out 78 | as: ours, 60, l | It rained as we walked home. | the rain and our walk home go on side by side |
| `before` ★ | rain `76 90 >` | 92 | span `24 68 <`; ball 46 | in 34 | before: weather, 76, l | We got home before it started to rain. | we get home, and some time later the rain starts |
| `before.2` | rain ? `76 102` | 92 | span `24 68 <`; ball 46 | in 34 | before: weather, 76, l | We'll get home before it rains. | we get home; later there may be rain, or not |
| `after` ★ | rain `24 50 <` | 34 | span `58 96 >`; ball 88 | out 88 | after: weather, 50, r | We went out after it stopped raining. | the rain stops, and some time later we go out |
| `after.2` | As `before` | | | | after: ours, 46, r | It started to rain after we got home. | As `before` |
| `until` ★ | rain `24 50 <` | 34 | bar `22 50 <` | in 36 | until: weather, 50, r | We stayed in until it stopped raining. | we are in up to the moment the rain stops |
| `since` ★ | rain `38 54 >`; now 90 | 54 | bar `38 90 >` | in 64 | since: weather, 38, l | We've been indoors since it started to rain. | we are in from the start of the rain up to now |
| `as-soon-as` ★ | rain `24 50 <` | 34 | ball 55 | out 55 | as soon as: weather, 50, r | We went out as soon as it stopped raining. | the rain stops, and at once we go out |
| `once` ★ | rain `24 50 <` | 34 | span `50 96 >`; ball 74 | out 74 | once: weather, 50, r | Once it stopped raining, we went out. | the rain stops, and at some time from then on we go out |
| `as-long-as` ★ | dry ? `28 92` | 82 | bar ? `28 92` | out ? 60 | as long as: weather, 68, l | We'll stay out as long as it's dry. | our being out lasts as long as the dry weather, and no longer; both are open |
| `in-case` ★ | rain ? `76 102` | 92 | ball 34 | umbrella 34 | in case: weather, 76, l | We took an umbrella in case it rained. | we take an umbrella; later there may be rain, or not |
| `x.by-the-time` | rain `21 44 <` | 28 | span `21 44 <`; ball 31 | in 31 | by the time: weather, 44, r | By the time it stopped raining, we were home. | we get home at some time up to the moment the rain stops |

In *before*, *before.2* and *after.2* the small house stands left of its
ball, so that the stem of *after* has room and nothing else moves. In
*by the time* the rain stops at 44 and not at 50: the longest word on a
line of time then ends inside the frame in a wide font.

**Painted in this order**: the line of time, now; houses; links; parts;
bars, balls; spans; the cross over its cut; stems; words.

## The hard cases

| Case | What is drawn |
|---|---|
| *and* | A plain line, both ends alike, both parts level. A row must have a left; the words say that it is no order |
| *or*, *either … or* | Both figures open, a fork with two equal arms and no heads. *Either* adds the wall between them: not both |
| *unless* beside *if* | *If*: the arrow begins at the open rain and leads to "in". *Unless*: an arrow that begins at no part leads to "out", the ordinary course, and passes a broken wall under the open rain, which would shut it. The wall is there or not, and the arrow has another start and another end |
| *in case* beside *if* | *If*: an arrow, no time. *In case*: a line of time, the umbrella first and full, the rain later and open, no arrow |
| *so that* beside *so* | The same arrow. After *so* the figure is full; after *so that* it is a broken outline |
| *as long as* beside *if* | Two open bars of one length, one under the other: our staying out ends where the dry weather ends |
| *as soon as*, *when*, *after*, *once* | Edge to edge; centred on the moment; in a span that closes 8 clear of the moment, 33 from it; in a span that begins at the moment itself |
| *before* | The ball in a span that closes 8 short of the rain. The rain is full on the glance, and open in the second scene, where it may never come |
| *not only* | A step up, and no cross: nothing is denied |
| *against* | The rain full, we outside and full, the house empty with the arrow stopped before it. Nothing is crossed |

**What no drawing says**, besides the brief's list: that *or* may allow
both; that we take the umbrella because of the rain that may come, with
*in case*; that the first word of a double comes early in speech. The card
says each.

## The page

From `topic.css`, as it is: `.hero`, `.panel`, `.legend`, `.keys`,
`.scroll` with `.mx`, `.foot`, `.group`, `.group-h`, `.cards`, `.card` and
its parts, `.also`, `.notes`, `.note`, `.lines`, `.both`, `.breaks`,
`.points`; for the drawings `.scene`, `.scenes`, `.use`, `.phrase`, the
colour classes `.th .ik .fr .ax .tn .sf` and their `-l`, and `.lb`; for the
glance `.cluster`, `.glance`, `.tile-group`, `.tiles`, `.tile`, `.cap`. A
word in a drawing is `.lb .lb-w`, "now" `.lb .lb-2`.

The page's own `<style>` holds the rest: `.first`, with its pairs; what
`.foot` needs here; the map's column widths; and the wider scene of a card
and a note (below).

| # | `id` | Heading | Holds |
|---|---|---|---|
| 1 | | English conjunctions, drawn (`h1`) | The brief's line; six pairs |
| 2 | `thirty` | Thirty conjunctions at a glance | The legend; five groups |
| 3 | `map` | The map: what do you want to say? | Nineteen wishes, each with its word |
| 4 | `build` | How the sentence is built | Three notes, no drawing |
| 5 | `each` | Each conjunction | Thirty cards in five groups |
| 6 | `pairs` | Words that are often confused | A note per set |
| 7 | `adverbs` | However, therefore: linking adverbs | One drawing; six pairs in words |
| 8 | `breaks` | Where the pattern breaks | Notes |
| 9 | `varieties` | British and American English | `.points` |
| 10 | `note` | A note on terms, and what is left out | Notes |

The right pane lists the nine `h2` and the five groups, `h3`. A card's
heading is an `h4`, which the shell does not list.

**The scene's box.** `.scene` is at most 180 px wide, as in `topic.css`,
and 220 in a card or a note. A tile's picture is 120 px wide at the least,
so one unit is one pixel or more, and its parts stand in the upper 60 px.

**1. Six pairs.** A panel: a list of six, in the brief's order (*and,
or*; *because, so*; *although, but*; *if, unless*; *before, after*;
*when, until*), each a list of two scenes side by side, 12 px apart,
with their captions under them at 13 px, the word in bold. The three
that are one link (*because, so*; *although, but*; *before, after* with
`after.2`) have a line under both: **One link, two ends.** Pairs to a
row by the panel's own width: 1; 2 from 580 px; 3 from 860; gap 28 px
between pairs. Then `.keys` with five, in columns of 360 px or more as
on the quantity page: In, Full, Broken outline, Arrow, Stem. Not Cloud,
which has the very same picture as Full: the captions say that it rains,
and the key is for what they do not say.

```
1440: three pairs to a row                            320: one pair
+---------------------------------------------------+ +-----------------+
| [and]  [or]     [because] [so]   [although] [but] | | [and]    [or]   |
| caption ..      caption   ..     caption    ..    | | caption  ..     |
|                 One link, two    One link, two    | | [because] [so]  |
| [if] [unless]   [before] [after] [when]   [until] | | caption  ..     |
| caption ..      caption  ..      caption  ..      | | One link, two ..|
|---------------------------------------------------| | ...             |
| keys                                              | | keys            |
+---------------------------------------------------+ +-----------------+
700: two pairs to a row, three rows
```

**2. The thirty.** The legend panel, then one panel with the five groups
and their counts (7, 6, 4, 4, 9), tiles as on the prepositions page: the
scene, the word in bold, the caption at 13 px. Seven to a row at 1440,
four at 700, two at 320, by the prepositions page's rule. The word is in
the drawing too, at its part: the bold one names the tile, the small one
says where the word stands.

**3. The map.** `table.mx` in `.scroll`, one row for each of the brief's
nineteen, no whole scenes: they are on the screen before. Columns: *You
want to say*, a row heading with its mark, 170 px at the least; *The
word*, links, 100 px at the least; *Also*, words as links with the
brief's remark, 180 px at the least. At 320 px the first two are whole and
the third scrolls in; `wirePanels` as on the others.

The marks of the first ten rows are the legend's icons: line, crossed
cloud, fork, arrow at a wall, ≠, arrow (four times: reason, result, aim,
one case), broken wall. **The arrow is one on purpose.** Those four rows
are one link; what differs is whether each part is true, and the line
under the table says that. Four arrows would say that there are four
links.

The other nine have **the line of time of their own word**: the rows of
its scene as they stand, bars, ball, span and now, without the small
parts, the stem, the word and the name of now. It is
`viewBox="3 26 114 30"`, 114 by 30 px, so a mark has the size it has in a
scene and in the legend; the now line starts at y 27. The row's first word
gives the scene: `as-long-as`, `in-case`, `when`, `while`, `before`,
`after`, `as-soon-as`, `until`, `since`. Nothing is drawn twice by hand,
and each is true because its scene is.

```
wide: the mark beside the words            320: over them
+----------------------------+--------+    +----------------+--------+
| ─────▸           The reason| because|    | ──●───▬▬▬ ┄▸   | before |
| ──●──────▬▬▬ ┄▸  Earlier   | before |    | Earlier        |        |
|                  than that |        |    | than that      |        |
+----------------------------+--------+    +----------------+--------+
```

The mark and the words stand in one box, `.wish`, `display:flex;
flex-wrap:wrap; align-items:center; gap:4px 12px`; a 46 px icon has
68 px after it, so that the words start in one column.

**4. How it is built.** Three `.note`s, *Between*, *Either order*,
*Double*: the usual name, the words, what it does, whether a part can
stand alone, the order, the comma, as `.lines`; then the brief's points in
a `.note.wide`. The brief gives the order and the comma to the words, so
nothing is drawn.

**5. The card.** Under what the word says stands one line made from the
data, so that the states are in words too: *The part it stands with is
open; the other is true.*

```
+--------------------------------------------------+
| TIME                                             |
| while                                            |
| [Either order]                                   |
| During the time that something lasts. What       |
| follows while is what lasts.                     |
| Both parts are true.                             |
|--------------------------------------------------|
|  scene `while`            scene `while.2`        |
|  IN TIME                  DIFFERENCE             |
|  We had lunch indoors ..  Saturday was wet, ...  |
|--------------------------------------------------|
| · uses, each with its examples                   |
| CLOSE IN MEANING  whilst: the same; more formal  |
| ▌ WATCH OUT  ...                                 |
+--------------------------------------------------+
scenes: repeat(auto-fill, minmax(min(100%, 180px), 1fr)); one to a row
at 320 px, two in a card of 470
```

The small label under a scene is its second use, or its link, and "In
time" for every line of time, *in case* and *as long as* too: it names
what is drawn, and the line over the word names the group. Under *unless*
it is "Except in one case", from the brief's map: "Leads to", over an
arrow that passes the rain, would read as if rain led to going out.

Two scenes: *when*, *before*, and the second links of *while*, *as*,
*since*, *so*. The second link of *as long as* has no scene of its own:
its one picture serves both, and the card says so. All others have one.

**6. The pairs.** A `.note` for each set, in the brief's order: the words,
the difference, the figures, then the brief's sentences that are not under
a figure as `.lines`, then its note. Three figures make it `.wide`. A
figure has the brief's sentence for that set only where it tells the facts
drawn (*Take an umbrella in case it rains*); else the scene's own caption
(*If it rains, we'll stay in*, and not *If she calls, tell me*).

| Set | Figures |
|---|---|
| because, so | `because`, `so` |
| although, but | `although`, `but` |
| although, whereas | `although`, `x.whereas` |
| even though, even if | `even-though`, `x.even-if` |
| if, when | `if`, `when` |
| if, in case | `x.if-umbrella`, `in-case` |
| when, while, as | `when`, `while`, `as` |
| after, as soon as, once | `after`, `as-soon-as`, `once` |
| until, by the time | `until`, `x.by-the-time` |
| so, so that | `so`, `so-that` |
| either, neither | `either-or`, `neither-nor` |
| because, as, since; but, yet | Words alone, with a line: the drawing is the same |
| because, because of; although, despite; if, whether; unless, if … not; so … that, such … that, too … to; like, as; and, or after a negative | Words alone: a matter of what follows the word, or of a use the scene does not hold |

**7. Linking adverbs.** A panel with two figures side by side, `but` and
`x.however`: the same parts and link. The second has **the full stop**: a
disc, radius 3, in `--ink`, at (48, 72), on the word's line, nearer the
first part, which it closes; close to *however* it would look like the
word's bullet. Under them one line: *The large dot is the full stop: two
sentences, and the same link.* Then `.points`, six entries (*but,
however*, …) with the brief's two sentences each. One drawing serves the
six, since what it shows is the same for all.

**8 to 10.** `.note`s and `.points`, in words, as on the prepositions page.

## The legend, as on the page

Under § 2, in clusters. Icons 46 by 30, hidden from screen readers. A part
is drawn at 0.62, centred at x 23, its y 33 at 15.

| Icon | Words |
|---|---|
| | *Us, in colour* |
| `in` | **In** — we are in: we stay in, go in, get home |
| `out` | **Out** — we are out: we go out, stay out, walk home |
| `umbrella` | **Umbrella** — we have one: we take it, or borrow it |
| | *The weather, in the colour of the text* |
| `rain`; `dry`; `cold` | **Cloud** — it rains, or it is wet. **Sun** — it is dry. **Low thermometer** — it is cold |
| | *What the word says of a part* |
| `rain` stated; open; denied | **Full** — it is true, or is expected to be. **Broken outline** — it is open: the word does not say whether it is true. **Crossed out** — it is not true |
| `M23 3V14`, 1.5; "so" under it, baseline 26 | **Stem** — the word stands with this part |
| | *How the two are linked* |
| `M6 15H40`; the step `M8 22H23V8H38` | **Line** — the two go together. **Step** — they go together, and the second counts more |
| `M23 27V23Q23 15 11 15M23 23Q23 15 35 15` | **Fork** — one of them, not yet chosen |
| A wall x 21.25, y 4, 3.5 by 22 | **Wall** — no way through. Between the two parts: not both |
| `M6 15H37` with its head | **Arrow** — one leads to the other: as a cause, as a condition, or towards an aim. It also stands for a speaker's reason for thinking something |
| `M4 15H33` with its head; a wall at x 36, y 5, 3.5 by 20 | **Arrow at a wall** — you would expect it to lead there; it does not |
| `M2 15H37` with its head; a broken wall x 15, y 3, 7 by 24 | **Broken wall** — the way is free, unless this stops it |
| A triangle (10, 26), (28, 26), (28, 8); an upright x 28, y 3, 2.5 by 25 | **Wedge** — so much that it leads to the other |
| `M13 11H33M13 19H33M19 26L27 4` | **≠** — the two are not alike |
| | *In time* |
| A line at y 15 with its head; an ink bar over it, x 6 to 22, y 3 to 13; a bar of ours under it, x 16 to 32, y 17 to 27 | **Line of time** — the weather over it, us under it |
| A disc, radius 5 | **Ball** — one event of ours |
| A bar x 4 to 29, y 10 to 20; pieces at x 32, 6 long, and x 42, 4 long | **Bar** — it lasts: the rain starts where its bar begins, and stops where it ends. An end that breaks up is not stated |
| A hairline x 14 to 42, y 24, closed at the left up to y 8; a disc, radius 5, at (30, 14) | **Span** — at some time in this stretch; the word does not say when |
| Dotted, y 3 to 27 | **Dotted line** — now |

## Sizes

| Measure | In a link scene | Small, in a time scene and for the rain of `stops` |
|---|---|---|
| Scale of a part | 1 | 0.55 |
| House | 2.5 | 1.5 |
| A part's line | 1.75 | 1.5 |
| Rain, rays, handle | 2.5 | 1.75 |
| Dashes of what is open | 3 and 2 | 3 and 2 |

Lines and dashes are given as seen: a part scaled by a transform has its
line widths divided by the scale. At the smallest, 120 px, the small
figure is 8 by 12 px and the small house 15 by 22.

Seen in Chromium at 120 px, in pictures, 2026-12-31: the small open cloud,
sun and figure read as broken outlines, the figure least well, helped by
its house and its open bar; "even though", "as soon as" and "by the time"
stay inside the frame in a wide font, and a test holds it for the widest
known; the broken wall with the arrow through it reads as a wall in broken
outline; the thermometer reads through its cross; and the wall 14 over the
fork makes no letter with it.

## States, keyboard, screen readers

- **Empty.** Before the script runs, headings and prose alone.
- **Planned.** None on the page.
- **Hover.** A tile or a map link takes `--wash`. Nothing moves.
- **Focus.** 2 px `--ink`, inside a tile's edge (`outline-offset:-2px`).
- **Current.** A card that is the target has the `--ink` ring.
- **Keyboard.** Tab stops: the thirty tiles, the map's words, the links in
  the prose. Enter goes to the card. Nothing is shown on hover alone.
- **Heard.** A tile is a link named by its word and caption, a map link by
  its word, their drawings hidden; so are those of the first panel, whose
  captions say it. On a card, in a pair and under the adverbs a scene is
  `role="img"`, its `aria-label` built from the data:

```
link scene   <L and its state>. <R and its state>. <link>. <word at its part>.
time scene   On a line of time, <says>. <word at its part>.

because      It rains: that is true. We are in: that is true. The first
             leads to the second. "Because" stands with the rain.
if           It is open whether it rains. It is open whether we are in. The
             first would lead to the second. "If" stands with the rain.
unless       It is open whether it rains. It is open whether we are out. We
             go out in the ordinary course; only the rain would stop it.
             "Unless" stands with the rain.
both … and   … "Both" stands with the cold, "and" with the rain.
```

| Data | Said |
|---|---|
| `rain`, `dry`, `cold` | it rains; it is dry; it is cold. "Stands with the rain", "the dry weather", "the cold" |
| `in`, `out`, `umbrella` | we are in; we are out; we have an umbrella. "Stands with us" |
| stated; open; denied | "It rains: that is true"; "It is open whether it rains"; "It rains: that is not true" |
| together; on-top | The two go together; The two go together, and the second counts more |
| choice; one | One of the two, not yet chosen; One of the two and not both, not yet chosen |
| leads, by the states | Both stated: The first leads to the second. Both open: The first would lead to the second. Stated, then open: The first is meant to lead to the second |
| degree | The first reaches a degree that leads to the second |
| against | You would expect the first to lead to our staying in; it does not |
| stops | We go out in the ordinary course; only the rain would stop it |
| differs, in place of the two states | At one time or place it rains, at another it is dry: both are true. The two are not alike |
| `x.however` | Adds: "A full stop stands between them." |

## Themes, paper, motion, directions

- **Dark.** The tokens change and nothing else. A full cloud is then pale
  on dark and an open one dark in a pale line: full is still full.
- **Print.** `topic.css` sets the light tokens; panels, tiles, cards and
  notes are kept whole. The three states differ in black alone.
- **Motion.** None, but the smooth scroll to a card.
- **Right to left (2.18).** A link scene may be mirrored, x to 120 − x, to
  run with the reading; words keep their own direction. A time scene
  follows Q11. The marks stay the same.

## As data

```
type Part  = 'rain' | 'dry' | 'cold' | 'in' | 'out' | 'umbrella';
type State = 'stated' | 'open' | 'denied';
type Link  = 'together' | 'on-top' | 'choice' | 'one' | 'leads' | 'degree'
           | 'against' | 'stops' | 'differs';
interface LinkMarks { k: 'link'; l: [Part, State]; link: Link; r: [Part, State] }
interface TimeMarks { k: 'time'; weather: Row; ours: Row; now?: number }
interface Row  { part: Part; at: number; state: State;    // the small part
                 bar?: Ends; span?: Ends; ball?: number }
interface Ends { a: number; b: number; fl?: true; fr?: true }
type Word  = { text: string; end: 'l' | 'r' }                          // link
           | { text: string; row: 'weather' | 'ours'; x: number; side: 'l' | 'r' };
interface Scene { id: string; words: readonly Word[]; caption: string;
                  says?: string; stop?: true;             // the full stop
                  marks: LinkMarks | TimeMarks }          // or `as`: a scene's id
```

The states and the link of a card's words are read from its scene, not
written twice. Positions come from § The links, not from the data; so do
the small rain and the broken wall, which are what `stops` draws and no
field. A row has a ball, a bar, or a span with its ball; never a span
alone, nor a bar with either.

## What a test can hold

1. A stated part has a fill, no dashes, no cross; an open one no fill and
   dashes; a denied one no fill, no dashes, a cross. No mark has an
   opacity. No time colour is used.
2. The states of each ★ scene are the brief's table of the thirty, but for
   *before*, which has both of its states in two scenes.
3. Denied stands on `nor` and `neither-nor` only.
4. An arrowhead stands in `leads`, `degree`, `against` and `stops` only,
   besides the line of time's own. In `stops` the arrow is whole and
   begins 20 or more left of the rain's left edge.
5. A whole wall stands in `one` and `against` only, a broken one in
   `stops` only. In `against` the arrow's tip is on the wall's edge; in
   `stops` the arrow passes through the wall and beyond it, and the wall
   is centred under the rain, 3 or more clear of it.
6. The weather lies wholly left of us in every link scene that has both,
   and over the line of time in every time scene.
7. A link is 3 or more clear of each part, the arrow's tip included.
8. Scenes joined by "As" have the same marks; only words and stems differ.
9. `as-soon-as`: the ball's left edge is the rain's end. `after`: 20 or
   more past it; `before`: the ball's right edge 20 or more short of the
   rain's start. `when`: the ball's centre is the rain's start. `until`:
   both bars end at one x. `as-long-as`: both ends of both bars agree.
   `while`: our bar lies within the rain's. `as`: the two are equal.
   `since`: our bar runs from the rain's start to now.
10. A span stands in `before`, `before.2`, `after`, `after.2`, `once` and
    `x.by-the-time` only, with one end closed, the other open, and its
    whole ball inside it. It closes at the rain's end in `once` and
    `x.by-the-time`; 8 past it in `after`; 8 short of the rain's start in
    `before` and its two others. Now stands in `since` only.
11. In a time scene no small part overlaps a stem, a word or now.
12. The umbrella stands in `so-that`, `so.2`, `in-case` and
    `x.if-umbrella` only.
13. All marks lie within the frame. Each group has the brief's words.
14. No bar and no piece of one reaches past x 107. In `while` our bar and
    its pieces lie under the whole part of the rain's.
15. Each of the nine rows of time in the map has the bars, ball, span and
    now of its word's scene, and no other marks; no two of the nine are
    alike.
16. No two keys under the first drawing have one picture.

## Tried and rejected

- **One drawing with both words of a pair.** It shows "one link" best, and
  teaches *Because it was raining, so we stayed in*.
- **Colour for the part the word stands with.** The weather would change
  colour from tile to tile, and *because* and *so* would be two pictures.
- **A plus sign for *together*.** Turned a little it is the cross.
- **A snowflake for cold.** It says snow; and a cross over six arms cannot
  be read.
- **A cloud without rain for dry.** Too like the cloud, and like "open".
- **A ball for each event of the weather.** In two rows two balls cannot
  be seen to touch, so *as soon as* fails; an end of a bar can.
- ***Unless* with the rain in its usual place and size.** The arrow to
  "out" would begin at the rain and say that rain leads to going out.
- ***Unless* as a line from the rain into a wall.** Drawn first; it shows
  only what would stop us, and serves *If it rains, we won't go out* too.
- **A ball with no span for *before* and *after*.** Drawn first; it is a
  known moment, and *before six* and *after six* have the span.
- **A pale figure in the house for what was expected (*but*).** A fourth
  state, near to open. The empty house says it.
- **A broken arrow for *if*.** The link is stated; the parts are open.
- **Scenes in the map.** The same drawings twice, one screen apart. The
  line of time alone is a third of a scene, and is what a row of time
  says.
- **One line of time for the seven rows of time in the map.** Built first.
  It says the same of *earlier* and *later*, so it is false of one.
- **Icons of 46 px for the rows of time.** A broken end takes 17 of the
  46, and *before* and *after* need their span: no room for both.
- **A different arrow for each of reason, result, aim and one case.** It
  would claim four links where there is one.

## Decided

Small and reversible, for the owner to overturn.

1. The weather in ink and us in `--thing`; no new token.
2. The frame of the prepositions page, 120 by 80, with the word inside it.
3. One figure for "we".
4. ≠ for a difference: the one mark that is a sign and not a picture.
5. The map without scenes, with the link's icon, or for time the word's
   own line of time.
6. One drawing for the six linking adverbs.
7. *But* for a difference is told in words on its card, and not drawn.
8. *By the time* is drawn, though it has no card: beside *until* it is
   the prepositions page's *by six* and *until six* again.
9. With *unless* the rain is small and stands over its broken wall, at
   x 36: the one link scene where a part changes size and place.
10. In *before* the ball is at 46 and not at 34, with room in its span on
    both sides. The rain and the word are at 76, to clear the arrowhead.
11. An example inside running prose is set in “ ” and has no style of its
    own.

## For the linguist

Where this departed from the brief, and what to read, as the designer
asked it. Each is answered in § Read by the linguist, 2026-12-31.

1. **The figure of *so that* is not the brief's.** *We wouldn't get wet* is
   the absence of something, and no picture shows an absence as an aim.
   Proposed, with the umbrella that *in case* already has: *We took an
   umbrella so that we could go out.* It is wanted in the table of the
   thirty; the brief's sentence can stay in the pair *so, so that*.
2. **The weather's events are the ends of a bar of rain**, not points: the
   rain starts, the rain stops. Our events are points. Does the bar say
   more than the caption does? Its other end is always broken.
3. **The new captions**: `when.2`, `before.2`, `while.2`, `as.2`, `so.2`,
   `x.however`, `x.by-the-time`.
4. **Sun for dry, low thermometer for cold.** The legend says "dry", not
   "sunny".
5. ***Unless* shows what would stop it**; the ordinary course is told in
   words only. (As asked; since changed, and the course is drawn.)
6. ***As long as* is drawn as time**, for the condition too, as the brief
   says: two open bars with no arrow.
7. **The legend's words, and what a screen reader hears.**
8. A set worth adding to the pairs, if you agree: *after, as soon as,
   once*. The drawings differ by one thing.

Questions for the owner: none that is costly to undo.

## Pictures to keep (1.16)

`conjunctions-light.png`, the top; `thirty-light.png` and
`thirty-dark.png`, the five groups wide, which hold every ★ scene;
`card-while-dark.png`, a time and a difference; `card-in-case-320-light.png`,
the narrowest card with open marks. Changed by the site map alone: every
picture with the English topics pane or the home page, where "planned"
goes, and the compact pane, which gains the icon.

## Read by the linguist, 2026-12-31

Read against the brief and against design.md § Prepositions, from the
words and the numbers; nothing has been seen drawn. The brief now has
every caption here, word for word.

**Verdict.** The vocabulary is true: parts, three states and links say
what the words say, and *because* and *so*, *although* and *but*, *before*
and *after* are each one picture, as they should be. **Two marks must
change before the build** (*unless*; *before* with *after*). The words are
corrected above and listed here.

### Marks that must change

1. **`unless`: the ordinary course must be seen.** *We'll go out unless it
   rains* says first that we go out, and then names the one thing that
   would stop it. The drawing has only the second half: its marks would
   serve *If it rains, we won't go out* just as well, which says nothing of
   a dry day. What must be seen: a whole way that leads to "out" and does
   **not** begin at the rain; and the rain, open, as the one thing that
   would shut it. The wall is then itself open, there only if the rain
   comes: a wall in broken outline would say so in the page's own terms.
   Both parts stay open. The legend's line goes with the new mark: **Broken
   wall** — *the way is free, unless this stops it*. With it, *unless*
   leaves the list of what no drawing says, and tests 4 and 5 follow. The
   words for a screen reader are already those of the new mark.
   Changed: a whole arrow from the frame's edge to "out", through a broken
   wall under a small open rain (designer, 2026-12-31).
2. **`before`, `before.2`, `after`, `after.2`: the span is missing.** On
   the prepositions page *before six* and *after six* have a ball under a
   span that is open at its far end and stops short of six: at some time
   in this stretch, the word does not say when. Here the same two words
   have a bare ball and one fixed gap, and on this page a ball with no
   span is a moment that is known. *Before* and *after* say no more of when
   before a clause than before a noun. Give them the same span, closed
   short of the moment. The gap of 33 may stay. *Once* keeps its own, which
   begins at the moment itself; the two will look nearly alike, and in the
   past they mean nearly the same. Tests 9 and 10 follow. *In case* takes no
   span: it is not a word about when.
   Changed: all four have the ball in a span open at its far end and closed
   8 clear of the moment (designer, 2026-12-31).

### Captions replaced

| Scene | Was | Is | Why |
|---|---|---|---|
| `so-that` | We took an umbrella so that we could go out. | We borrowed an umbrella so that we could go out. | The aim and the figures are right. But to take an umbrella is already to be going out, so going out is no longer an aim; to borrow one is not |
| `so.2` | We took an umbrella so we could go out. | We borrowed an umbrella so we could go out. | The same |
| `while` | We stayed in while it was raining. | We had lunch indoors while it was raining. | *Stayed in* means all through the rain; our bar is shorter than the rain's. Lunch lies inside it |
| `as` | As we went out, it started to rain. | It rained as we walked home. | *Started* needs a start, and neither bar shows one. The two now go on together, as drawn |
| `as-long-as` | We'll go out as long as it's dry. | We'll stay out as long as it's dry. | Two stretches of one length: *stay out* lasts, *go out* does not. It holds as a condition and as a time, which this picture serves |
| `before.2` | Let's get home before it rains. | We'll get home before it rains. | A full ball is so, or expected; *let's* is neither |
| `x.by-the-time` | By the time it stopped raining, we'd got home. | By the time it stopped raining, we were home. | *We'd got* is British, *we'd gotten* American; *we were home* is both |

Kept as proposed: `when.2`, `while.2`, `as.2`, `x.however`. All others are
the brief's.

### Words replaced

| Where | Was | Is | Why |
|---|---|---|---|
| Fork | neither is taken | not yet chosen | *Neither* is one of the thirty, and denies both |
| Step | the second comes on top | the second counts more | The brief's words |
| Full | it is so | it is so, or is expected to be | *We'll go out even if it rains* |
| Arrow | a cause, or a speaker's reason | a cause, a condition or an aim; or a speaker's reason | It stands in *if* and *so that* too |
| Wedge | so much that | so much that it leads to the other | The half sentence did not read |
| Bar | where the weather's bar ends, the rain starts or stops | the rain starts where its bar begins, and stops where it ends | A bar has two ends |
| Umbrella | we take one | we have one: we take it, or borrow it | It serves *so that* and *in case* |
| Out | we go out | we are out: we go out, stay out, walk home | It serves *as long as* and *as* |

For a screen reader:

- "We are in: it is open" sounds like an open house, and "We take an
  umbrella: it is open" like an open umbrella. It is now "It is open
  whether we are in".
- *Leads to* is told by the states: *leads to*, *would lead to* (*if*), *is
  meant to lead to* (*so that*). One sentence for all three would have said
  that the rain of *if* comes.
- *Against* says "you would expect", as the legend does. "Would lead to,
  and does not" contradicted itself.
- *Whereas* said that it rains and is dry at once; it now says at one time
  or place, and at another.

### What was asked, and stands

- **Rain as a bar with a hard end.** True. *Started to rain* and *stopped
  raining* name the two ends of a stretch, so the bar says what the caption
  says; its other end is broken. This holds for *when, before, after,
  until, since, as soon as, once* because their captions have *start* or
  *stop*. Rain that may never come (*before.2*, *in case*) is rightly a
  whole open bar.
- ***Until* and *since*** are the prepositions page's *until six* and
  *since six*, with an event for the clock time; *by the time* is its *by
  six*. No conflict.
- ***In case*.** The umbrella first and full, the rain later and open, no
  arrow: right. That we take it because of the rain is not in the picture;
  it is now in the list of what no drawing says.
- ***Although*, *but*.** Right: nothing is denied, and the empty house
  shows what was expected. *But* for a mere difference stays in words.
- ***Or*, *either … or*.** Right. That *or* may allow both is in words.
- **The second links.** *While* as *whereas*, *as* and *since* as
  *because*, *so* as *so that*, *as long as* with one picture for both:
  right.
- **Sun for dry, low thermometer for cold**: right, with "dry" and "cold"
  as the only words for them.
- ***After, as soon as, once*** as a set among the pairs: agreed; it is in
  the brief and in § The page, 6.

## Design review, 2026-12-31

By the designer, for 1.17, from pictures of the built page and its code:
the whole page at 1440 in dark, its first screens at 1440 and 390 in
light, the first panel and the thirty at 700, the thirty, the map and the
pairs at 320, the thirty in a wide font. Not seen: paper, a hovered or a
focused tile, the cards but one below 1440. What is asked for below was
worked out by hand, before it was drawn. This section is the record of the
page as it was then; what came of it is in § How the changes ended.

**Verdict.** The page says what the design says. The thirty, the second
scenes, the legend and the six pairs read at first sight at 120 px, in
both themes; states and links are told apart by shape. It is of one family
with the prepositions page: the same frame, tiles, cards and line of time.
One place is wrong, the marks of time in the map; five are unclear; four
are small.

### Changes asked for

In order of weight. "Wrong" says what is not so; "unclear" makes a reader
stop; "small" is tidiness.

| # | Place | What is seen | The exact change | How grave |
|---|---|---|---|---|
| 1 | Map, the rows of time | One icon seven times, the weather first and us second: beside *Earlier* the wrong way round, beside the others nothing | Nine rows (*as long as, in case* and the seven) get the line of time of their first word's scene: `viewBox="3 26 114 30"`, 114 by 30 px, axis, now from y 27, bars, ball, span; no parts, stem, word or "now". The icons `open-bars` and `ready` go. § The page, 3 | wrong |
| 2 | `nor`, `neither-nor`, the legend's Crossed out | The cross runs down the tube and through the bulb; slivers of the tube stand beside its middle | The cross `M-16 21L16 45M16 21L-16 45`, 3 thick, its cut 6; the denied scale `M8 18H12M8 32H12` | unclear |
| 3 | `either-or` | The wall ends 8 over the arms and continues the stem: Ψ | The wall x 48.25, y 8, 3.5 by 20, was y 10 and 24 high: the wall of `against`. The fork stays | unclear |
| 4 | `while`, `before`, `after.2`, `since`; `before.2`, `in-case` | The last piece of a bar covers the arrowhead; an open bar touches it | The table below | unclear |
| 5 | The key under the first drawing | Cloud and Full, side by side, are one picture | Cloud goes: In, Full, Broken outline, Arrow, Stem. At 1440 the key is then two rows, not three. In the legend both stay, each in its own cluster | unclear |
| 6 | The card of *unless* | "Leads to" under an arrow that passes the rain | "Except in one case", if the linguist agrees; the words are the brief's, from the map | unclear |
| 7 | `x.however` | The full stop is 7 from the word and looks like its bullet | The disc at (48, 72), was (58, 72) | small |
| 8 | The legend's Line of time | Our bar ends against the arrowhead | Our bar x 16 to 32, was 18 to 36 | small |
| 9 | Map, wide | The mark over the words: half of the first column empty, a row 78 px high | The mark beside the words, in `.wish`; over them where there is no room. A row is then about 51 px. § The page, 3 | small |
| 10 | `while` | Our outer pieces reach past the whole part of the rain | In the table below: ours lies under the rain's whole part | small |

The numbers of change 4 (`<` and `>` as in § Time scenes):

| Scene | Built | Asked for |
|---|---|---|
| `while` | rain `24 96 <>`; ours `42 78 <>` | rain `30 90 <>`; ours `47 73 <>`; parts and stem stay |
| `before`, `after.2` | rain `82 97 >`, its part at 98; span `24 74 <`; the stem of *before* 82 | rain `76 90 >`, its part at 92; span `24 68 <`; the stem 76; the ball, the house and the stem of *after* stay |
| `before.2` | rain ? `82 108`, its part at 98; span `24 74 <`; stem 82 | rain ? `76 102`, its part at 92; span `24 68 <`; stem 76 |
| `since` | now 96; ours `38 96 >`; the house at 67 | now 90; ours `38 90 >`; the house at 64 |
| `in-case` | rain ? `82 108`, its part at 98; stem 82 | rain ? `76 102`, its part at 92; stem 76; the umbrella stays |

The last piece then ends at 107, one clear of the head. *When, when.2, as,
after, until, once, as soon as, as long as* and *by the time* were clear
already and do not move.

### How the changes ended

Compared by the designer on 2026-12-31 with the code, and with pictures at
1440, 390 and 320 px, in both themes and in a wide font. All ten are built
as asked.

1. The map's nine rows of time: each has its own word's line, and *Earlier
   than that* shows us earlier. The two old icons are gone.
2. The cross: the thermometer is seen through it, bulb and scale.
3. *Either … or*: a wall over a fork, and no Ψ.
4. The bars: clear of the arrowhead in all six scenes.
5. The first key: five, no two alike. At 1440 px they take four rows and
   not the two foreseen, since each is one after another with no columns.
6. *Unless*: "Except in one case". The linguist finds it true.
7. The full stop: read as one, after the first part.
8. The legend's line of time: clear of its head.
9. The map's marks: beside the words when wide, over them at 390 and 320.
10. *While*: ours lies under the whole part of the rain.

### The builder's changes

| Changed | Answer |
|---|---|
| The cross's cut, 7 to 5 | Corrected: 6, with the flatter cross. At 5 slivers of the tube stay, at 7 too much of the cloud goes |
| A denied part keeps only the lines the cross misses | Agreed, and now a rule. With the new cross the scale keeps two ticks |
| The small open sun has whole rays | Agreed |
| The small figure's dashes, 35 to 45 | Agreed: the head stays round |
| The sun on the right, x 94 to 93 | Agreed |
| *By the time* 6 to the left | Agreed. Beside *until* the rain stops a little sooner; no one compares the two moments |
| Words from six letters start at x 2, *unless* apart | Agreed |
| The bar icon ends at 29 | Agreed |
| *In case* and *as long as* are labelled "In time" | Agreed: the label names what is drawn |

### Looked at, and accepted as it is

- **One arrow for reason, result, aim and "in one case"** in the map. It
  is one link; the line under the table says what differs.
- **An example in running prose in “ ”.** No style of its own. It is
  wanted: "**because** it was raining waits for the rest" cannot be read
  without.
- **The broken wall** of *unless*, with the arrow whole through it, and
  the wedge of *so … that*: neither explains itself, both have the legend
  and a caption.
- **The small open figure** of *as long as*, the least clear part on the
  page. Its house and its bar say the same.
- **A card with one scene** has room to its right, as on the prepositions
  page. A wider scene would make one card's marks larger than another's.
- **"Against" twice on a card**, as its group and as its link.
- ***Unless, if … not*** alone in its row before the wide set: the order is
  the brief's, and filling the gap would change it.
- **The key's words with no dash** after the name, as on the prepositions
  page. (Changed since: the keys of all the topic pages have the dash.)
- **The arrowhead of the line of time** in the pale `--axis`: a frame, held
  to no contrast (design.md § Tokens).

### The build, and the pictures

Changes 2, 3, 4, 7 and 10 are numbers in `draw.ts` and `scenes.ts`; 5, 6
and 8 are one entry each; 1 and 9 are a function for the line of time
alone, a map row with no icon of its own, and `.wish` in place of
`.mx th svg`. The tests follow § What a test can hold, 14 to 16. Of the
pictures to keep, the changes alter these: `conjunctions-light.png`
(*before, after*, the key), `thirty-light.png` and `thirty-dark.png`
(*nor, neither … nor, either … or, in case, while, before, since*),
`card-while-dark.png` and `card-in-case-320-light.png`.

Looked at once built: the crossed thermometer and the wall over the fork,
at 120 px in both themes; the nine rows of the map at 1440, 390 and 320.
Not judged from the pictures: a hovered or a focused tile, paper, a real
phone, a screen reader. The designer ran no test.
