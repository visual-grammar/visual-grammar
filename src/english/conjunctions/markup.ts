/* English conjunctions: the parts of the page that are made from the
   data, as HTML text.

   Pure functions: data in, a string out. The strings in the data are
   authored, constant HTML and are written as they are. page.ts puts
   each result into its place in conjunctions.html. */
import { GROUPS, SAME_DRAWING, WORDS, captionHtml, linkName, says, statesLine } from './data.ts';
import type { ADVERBS, Conjunction, FIRST, Figure, Key, Pair, Use, VARIETIES, Wish } from './data.ts';
import { iconSvg, lineOfTimeSvg, sceneSvg } from './draw.ts';
import { scene } from './scenes.ts';
import type { SceneId } from './scenes.ts';

/* ---------- a scene ---------- */
/** A scene where the words beside it say what it shows: hidden from a screen reader. */
const drawn = (id: SceneId): string => `<span class="scene" data-scene="${id}">${sceneSvg(scene(id))}</span>`;
/** A scene that says itself what it shows. */
const told = (id: SceneId): string => `<span class="scene" data-scene="${id}" role="img" aria-label="${says(id)}">${sceneSvg(scene(id))}</span>`;
const phrase = (html: string): string => `<span class="phrase">${html}</span>`;

/* ---------- the first drawing ---------- */
export const firstHtml = (pairs: typeof FIRST): string => pairs.map(p => `
<li><ul class="two">${p.pair.map(id => `<li>${drawn(id)}${phrase(captionHtml(id))}</li>`).join('')}</ul>${p.one ? `<p class="one">${WORDS.oneLink}</p>` : ''}</li>`).join('');

/* ---------- the legend ---------- */
export const keysHtml = (keys: readonly Key[]): string =>
  keys.map(k => `<span>${iconSvg(k.icon)}<span><b>${k.name}</b> — ${k.means}</span></span>`).join('');
export const legendHtml = (clusters: readonly { name: string; keys: readonly Key[] }[]): string => clusters.map(c => `
<section class="cluster">
  <h3>${c.name}</h3>
  <div class="legend">${c.keys.map(k => `<div>${iconSvg(k.icon)}<span><b>${k.name}</b> — ${k.means}</span></div>`).join('')}</div>
</section>`).join('');

/* ---------- the thirty at a glance ---------- */
const tileHtml = (c: Conjunction): string =>
  `<li><a class="tile" href="#${c.id}">${drawn(c.id)}<b>${c.word}</b> <span class="cap">${scene(c.id).caption}</span></a></li>`;
export const thirtyHtml = (all: readonly Conjunction[]): string => GROUPS.map(g => {
  const words = all.filter(c => c.group === g.id);
  return `
<div class="tile-group">
  <h3 class="group-h">${g.name} <small>${words.length}</small></h3>
  <ul class="tiles">${words.map(tileHtml).join('')}</ul>
</div>`;
}).join('');

/* ---------- the map by meaning ---------- */
export function mapHtml(wishes: readonly Wish[], all: readonly Conjunction[]): string {
  const word = (id: SceneId): string => `<a href="#${id}"><b>${all.find(c => c.id === id)?.word ?? ''}</b></a>`;
  const picture = (w: Wish): string => w.icon ? iconSvg(w.icon) : w.words.slice(0, 1).map(id => lineOfTimeSvg(scene(id).marks)).join('');
  const row = (w: Wish): string => `<tr><th scope="row"><span class="wish">${picture(w)}<span>${w.say}</span></span></th><td>${w.words.map(word).join('')}</td>`
    + `<td class="too">${w.also.map(a => `<span>${a}</span>`).join('')}</td></tr>`;
  return `<thead><tr>${[WORDS.youWantToSay, WORDS.theWord, WORDS.also].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>`
    + `<tbody>${wishes.map(row).join('')}</tbody>`;
}

/* ---------- the cards ---------- */
const useHtml = (u: Use): string => `<li>${u.name ?? ''}${u.examples.map(e => `<span>${e}</span>`).join('')}</li>`;
/** A part of a card under its small heading, a line for each entry; nothing where it has none. */
const partHtml = (name: string, entries: readonly (string | undefined)[]): string => {
  const said = entries.filter(e => e !== undefined);
  return said.length ? `
  <div>
    <h5>${name}</h5>
    <ul class="also">${said.map(e => `<li>${e}</li>`).join('')}</ul>
  </div>` : '';
};
export function cardHtml(c: Conjunction): string {
  const group = GROUPS.find(g => g.id === c.group)?.name ?? '';
  return `
<article class="card" id="${c.id}">
  <header>
    <div class="eyebrow">${group}</div>
    <h4>${c.word}</h4>
    <p class="way"><span class="formula">${WORDS.way[c.way]}</span>${c.form ? ` ${c.form}` : ''}</p>
    <p class="sum">${c.says}</p>
    <p class="states">${statesLine(c)}</p>
  </header>
  <div class="drawn">
    <ul class="scenes">${c.scenes.map(id => `<li>${told(id)}<span class="use">${linkName(id)}</span>${phrase(captionHtml(id))}</li>`).join('')}</ul>${c.drawn === undefined ? '' : `
    <p>${c.drawn}</p>`}
  </div>
  <ul class="uses">${c.uses.map(useHtml).join('')}</ul>${partHtml(WORDS.tense, [c.tense])}${partHtml(WORDS.register, [c.register])}${partHtml(WORDS.oftenWith, [c.oftenWith])}${partHtml(WORDS.beside, c.beside)}
  <div class="watch">
    <h5>${WORDS.watch}</h5>
    <ul>${c.traps.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>
</article>`;
}
/** Every card, in a section for each group. */
export const cardsHtml = (all: readonly Conjunction[]): string => GROUPS.map(g => {
  const words = all.filter(c => c.group === g.id);
  return `
<section class="group" id="${g.id}">
  <h3 class="group-h">${g.name}</h3>
  <div class="cards">${words.map(cardHtml).join('')}</div>
</section>`;
}).join('');

/* ---------- the pairs ---------- */
/** A drawing over the brief’s sentence for the set, or over its own caption. */
export const figuresHtml = (figures: readonly Figure[]): string =>
  figures.map(f => `<li>${told(f.scene)}${phrase(f.text ?? captionHtml(f.scene))}</li>`).join('');
/** A note for each set; one with three figures takes the whole width. */
export const pairsHtml = (pairs: readonly Pair[]): string => pairs.map(p => `
<article class="note${p.figures && p.figures.length > 2 ? ' wide' : ''}">
  <h3>${p.words}</h3>
  <p>${p.difference}</p>${p.figures ? `
  <ul class="scenes figures">${figuresHtml(p.figures)}</ul>` : ''}${p.compare ? `
  <ul class="lines">${p.compare.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}${p.alike ? `
  <p>${SAME_DRAWING}</p>` : ''}${p.note === undefined ? '' : `
  <p class="both">${p.note}</p>`}
</article>`).join('');

/* ---------- linking adverbs ---------- */
export const adverbsHtml = (all: typeof ADVERBS): string => all.map(a => `
<div>
  <h3>${a.conjunction}, ${a.adverb}</h3>
  <p>${a.joined}</p>
  <p>${a.apart}</p>
</div>`).join('');

/* ---------- British and American ---------- */
export const varietiesHtml = (points: typeof VARIETIES): string => points.map(v => `
<div>
  <h3>${v.name}</h3>
  <p><strong>${WORDS.british}</strong> ${v.british}</p>
  <p><strong>${WORDS.american}</strong> ${v.american}</p>
</div>`).join('');
