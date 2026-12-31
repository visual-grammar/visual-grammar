/* English conjunctions: the page itself.

   init() fills the containers conjunctions.html leaves empty and wires
   the map's panel. What is written comes from markup.ts and draw.ts; this
   file only touches the page. The drawings are scaled by the page's
   style, so nothing is measured and nothing is drawn again. */
import { ADVERBS, ADVERB_FIGURES, CONJUNCTIONS, FIRST, FIRST_KEYS, LEGEND, MAP, PAIRS, VARIETIES } from './data.ts';
import { adverbsHtml, cardsHtml, figuresHtml, firstHtml, keysHtml, legendHtml, mapHtml, pairsHtml, thirtyHtml, varietiesHtml } from './markup.ts';
import { wirePanels } from '../../topic/panels.ts';

/** What each container of the page holds. */
const PARTS: Readonly<Record<string, () => string>> = {
  'first-pairs': () => firstHtml(FIRST),
  'first-keys': () => keysHtml(FIRST_KEYS),
  legend: () => legendHtml(LEGEND),
  tiles: () => thirtyHtml(CONJUNCTIONS),
  'map-table': () => mapHtml(MAP, CONJUNCTIONS),
  cards: () => cardsHtml(CONJUNCTIONS),
  sets: () => pairsHtml(PAIRS),
  'adverb-figures': () => figuresHtml(ADVERB_FIGURES),
  'adverb-points': () => adverbsHtml(ADVERBS),
  'variety-points': () => varietiesHtml(VARIETIES),
};

/** Starts the page: fills it and wires the map's panel.
    Throws if the document is not conjunctions.html: a part it needs is missing. */
export function init(doc: Document = document): void {
  for(const [id, html] of Object.entries(PARTS)){
    const el = doc.getElementById(id);
    if(!el) throw new Error(`conjunctions: the page has no #${id}`);
    el.innerHTML = html();
  }
  wirePanels(doc);
}
