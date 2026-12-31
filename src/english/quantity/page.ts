/* English quantity: the page itself.

   init() fills the containers quantity.html leaves empty and wires the
   panels that scroll. What is written comes from markup.ts and draw.ts;
   this file only touches the page. The drawings are scaled by the page's
   style, so nothing is measured and nothing is drawn again. */
import { AGREEMENT, COUNTED, FIRST_KEYS, KINDS, LEGEND, MAP_ROWS, MEANINGS, NUMBERS, NUMBER_KEYS, PAIRS, QUANTITY, SAME_EGGS, STEPS, SURPRISES, UNITS, VARIETIES } from './data.ts';
import { cardsHtml, countedHtml, formHtml, glanceHtml, keysHtml, legendHtml, mapHtml, numbersHtml, pairsHtml, sameEggsHtml, stepsHtml, tableHtml, varietiesHtml } from './markup.ts';
import { wirePanels } from '../../topic/panels.ts';

/** What each container of the page holds. */
const PARTS: Readonly<Record<string, () => string>> = {
  'first-steps': () => stepsHtml(STEPS),
  'same-eggs': () => sameEggsHtml(SAME_EGGS),
  'first-keys': () => keysHtml(FIRST_KEYS),
  legend: () => legendHtml(LEGEND),
  tiles: () => glanceHtml(QUANTITY),
  'map-table': () => mapHtml(MAP_ROWS),
  counted: () => countedHtml(COUNTED),
  kinds: () => tableHtml(KINDS),
  surprises: () => tableHtml(SURPRISES),
  meanings: () => tableHtml(MEANINGS),
  units: () => tableHtml(UNITS),
  'form-table': () => formHtml(QUANTITY),
  'agreement-table': () => tableHtml(AGREEMENT),
  cards: () => cardsHtml(QUANTITY),
  sets: () => pairsHtml(PAIRS),
  'number-lines': () => numbersHtml(NUMBERS),
  'number-keys': () => keysHtml(NUMBER_KEYS),
  'variety-points': () => varietiesHtml(VARIETIES),
};

/** Starts the page: fills it and wires its panels.
    Throws if the document is not quantity.html: a part it needs is missing. */
export function init(doc: Document = document): void {
  for(const [id, html] of Object.entries(PARTS)){
    const el = doc.getElementById(id);
    if(!el) throw new Error(`quantity: the page has no #${id}`);
    el.innerHTML = html();
  }
  wirePanels(doc);
}
