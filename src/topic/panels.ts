/* A panel wider than the window, a table or a map, scrolls sideways in its own box
   (`.scroll`, assets/topic.css). Every topic page that has one wires it here; the
   code is bundled into the page's own script, so the shell stays the only shared one. */

/** The room left beside a focused word for its ring, which lies outside it, in px. */
const RING_ROOM = 4;

/** Brings the word the keyboard reaches wholly into its panel: a browser
    lets it be once any part of it shows. A mouse's focus moves nothing,
    so that no word slides away under a click. */
export function wirePanels(doc: Document): void {
  doc.querySelectorAll('.scroll').forEach(panel => panel.addEventListener('focusin', e => {
    if(!(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
    const word = e.target.getBoundingClientRect(), box = panel.getBoundingClientRect();
    const before = box.left + RING_ROOM - word.left, after = word.right - (box.right - RING_ROOM);
    if(before > 0) panel.scrollLeft -= before; else if(after > 0) panel.scrollLeft += after;
  }));
}
