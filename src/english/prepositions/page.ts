/* English prepositions: the page itself.

   init() fills the containers prepositions.html leaves empty and wires
   the map's panel. What is written comes from markup.ts and draw.ts; this
   file only touches the page. The drawings are scaled by the page's style, so nothing is
   measured and nothing is drawn again. */
import { BREAKS, FIRST, FIRST_KEYS, IDEAS, LEGEND, MAP_ROWS, PAIRS, PREPOSITIONS, VARIETIES } from './data.ts';
import { breaksHtml, cardsHtml, firstHtml, fortyHtml, ideasHtml, keysHtml, legendHtml, mapHtml, pairsHtml, timeLineHtml, varietiesHtml } from './markup.ts';
import { TIME_LINE } from './scenes.ts';
import { wirePanels } from '../../topic/panels.ts';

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
