---
name: design
description: Design a piece of Visual Grammar against .ai/design.md - either the drawing vocabulary of a topic (the marks that turn its grammar into a picture) or a piece of the interface (a pane, the top bar, a card, the settings). Args - what to design. Use for /design or any "design the prepositions drawings / the right pane / the home page" request.
---

# Design

Act as the `designer` agent (`.claude/agents/designer.md`). Read
`.ai/design.md`, `.ai/content.md`, `.ai/overview.md` and the inputs
first. For a topic, read its brief
(`.ai/languages/<language>/<topic>.md`); if there is none, stop: the
brief comes first (`/new-topic`).

## A topic's drawing vocabulary

1. **Frame it.** One sentence: what a reader should see at a glance
   that a paragraph cannot show.
2. **The marks.** The smallest set that draws every item in the
   brief. For each: what it is, what it means in the grammar, what it
   must not be confused with.
3. **Test it on the hard cases**: the brief's exceptions, its most
   confusable pair, its longest item. Sketch each in ASCII. If a case
   cannot be drawn honestly, change the vocabulary, not the grammar;
   if the grammar itself is unclear, ask the linguist.
4. **The whole at a glance**: how all items sit in one picture, and
   the grid or map a reader chooses from.
5. **The legend**, as it will appear on the page.
6. **Across languages.** Is there a vocabulary for this topic in
   another language? Keep its marks where the grammar is the same;
   where it differs, say what changes and why.
7. **Without colour, on paper, on a phone, right to left.** What
   carries each meaning when the colour is gone; how it prints; the
   narrow layout; where labels in another script sit.
8. **Tokens.** List those used. A new one goes in design.md's table
   with both theme values and its measured contrast.
9. **Accessibility.** The text alternative of each drawing: what it
   says, not what it looks like.

## A piece of the interface

1. **Frame it.** What the reader is trying to do, and from where.
2. **Flow.** Numbered steps, with the way out and the way back.
3. **States.** Each named and described: ordinary, empty, planned,
   current, hover, focus, open, compact, hidden, no JavaScript.
4. **Layout.** An ASCII sketch wide and narrow.
5. **Interaction.** Mouse, touch, keyboard (every action reachable,
   the focus order, what Escape does). Motion, and what replaces it
   under reduced motion.
6. **Quiet.** The page is the product: what is the least this piece
   can show, and can the reader fold it away?
7. **Tokens and accessibility**, as above.

## Then

- **Write it** as a section in `.ai/design.md`, marked **(planned)**
  until built. Edit no input file.
- **Hand off** a short brief to `frontend`: what to build, the states
  to cover, and what to look at when it is built.
