/* English prepositions: the page itself.

   init() fills the containers prepositions.html leaves empty and wires
   the map's panel. What is written comes from markup.ts and draw.ts; this file only touches the
   page. The drawings are scaled by the page's style, so nothing is
   measured and nothing is drawn again. */
import { BREAKS, FIRST, FIRST_KEYS, IDEAS, LEGEND, MAP_ROWS, PAIRS, PREPOSITIONS, VARIETIES } from './data.ts';
import { breaksHtml, cardsHtml, firstHtml, fortyHtml, ideasHtml, keysHtml, legendHtml, mapHtml, pairsHtml, timeLineHtml, varietiesHtml } from './markup.ts';
import { TIME_LINE } from './scenes.ts';

/** What each container of the page holds. */
const PARTS: Readonly<Record<string, () => string>> = {
  'first-words': () => firstHtml(FIRST),
  'first-line': () => timeLineHtml(TIME_LINE),
  'first-keys': () => keysHtml(FIRST_KEYS),
  legend: () => legendHtml(LEGEND),
  tiles: () => fortyHtml(PREPOSITIONS),
  'map-table': () => mapHtml(MAP_ROWS),
  cards: () => cardsHtml(PREPOSITIONS),
  sets: () => pairsHtml(PAIRS),
  ideas: () => ideasHtml(IDEAS),
  'break-notes': () => breaksHtml(BREAKS),
  'variety-points': () => varietiesHtml(VARIETIES),
};

/* ---------- a panel that scrolls sideways ---------- */
/** The room left beside a focused word for its ring, which lies outside it. */
const RING_ROOM = 4;
/** Brings the word the keyboard reaches wholly into its panel: a browser
    lets it be once any part of it shows. A mouse's focus moves nothing,
    so that no word slides away under a click. */
function wirePanels(doc: Document): void {
  doc.querySelectorAll('.scroll').forEach(panel => panel.addEventListener('focusin', e => {
    if(!(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
    const word = e.target.getBoundingClientRect(), box = panel.getBoundingClientRect();
    const before = box.left + RING_ROOM - word.left, after = word.right - (box.right - RING_ROOM);
    if(before > 0) panel.scrollLeft -= before; else if(after > 0) panel.scrollLeft += after;
  }));
}

/** Starts the page: fills it and wires the map's panel.
    Throws if the document is not prepositions.html: a part it needs is missing. */
export function init(doc: Document = document): void {
  for(const [id, html] of Object.entries(PARTS)){
    const el = doc.getElementById(id);
    if(!el) throw new Error(`prepositions: the page has no #${id}`);
    el.innerHTML = html();
  }
  wirePanels(doc);
}
