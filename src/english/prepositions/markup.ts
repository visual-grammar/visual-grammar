/* English prepositions: the parts of the page that are made from the
   data, as HTML text.

   Pure functions: data in, a string out. The strings in the data are
   authored, constant HTML and are written as they are. page.ts puts
   each result into its place in prepositions.html. */
import { GROUPS, MAP_COLUMNS, USES, WORDS, says } from './data.ts';
import type { Figure, Idea, Key, MAP_ROWS, Pair, Point, Preposition, VARIETIES } from './data.ts';
import { iconSvg, sceneSvg, timeLineSvg } from './draw.ts';
import { scene } from './scenes.ts';
import type { SceneId, TimeLine } from './scenes.ts';

/* ---------- a scene ---------- */
/** A scene where the words beside it say what it shows: hidden from a screen reader. */
const drawn = (id: SceneId): string => `<span class="scene" data-scene="${id}">${sceneSvg(scene(id))}</span>`;
/** A scene that says itself what it shows: its use, then its sentence. */
const told = (id: SceneId): string =>
  `<span class="scene" data-scene="${id}" role="img" aria-label="${WORDS.use[scene(id).use]}: ${says(id)}">${sceneSvg(scene(id))}</span>`;

/* ---------- the first drawing ---------- */
export const firstHtml = (words: readonly { word: string; scene: SceneId }[]): string =>
  words.map(w => `<li>${drawn(w.scene)}<b>${w.word}</b></li>`).join('');
export const timeLineHtml = (t: TimeLine): string => `<div class="time-line" role="img" aria-label="${t.says}">${timeLineSvg(t)}</div>`;

/* ---------- the legend ---------- */
export const keysHtml = (keys: readonly Key[]): string =>
  keys.map(k => `<span>${iconSvg(k.icon)}<span><b>${k.name}</b> — ${k.means}</span></span>`).join('');
export const legendHtml = (clusters: readonly { name: string; keys: readonly Key[] }[]): string => clusters.map(c => `
<section class="cluster">
  <h3>${c.name}</h3>
  <div class="legend">${c.keys.map(k => `<div>${iconSvg(k.icon)}<span><b>${k.name}</b> — ${k.means}</span></div>`).join('')}</div>
</section>`).join('');

/* ---------- the forty at a glance ---------- */
const tileHtml = (p: Preposition): string =>
  `<li><a class="tile" href="#${p.id}">${drawn(p.glance)}<b>${p.word}</b> <span class="cap">${p.caption}</span></a></li>`;
export const fortyHtml = (all: readonly Preposition[]): string => GROUPS.map(g => {
  const words = all.filter(p => p.group === g.id);
  return `
<div class="tile-group">
  <h3 class="group-h">${g.name} <small>${words.length}</small></h3>
  <ul class="tiles">${words.map(tileHtml).join('')}</ul>
</div>`;
}).join('');

/* ---------- the map by meaning ---------- */
export function mapHtml(rows: typeof MAP_ROWS): string {
  const head = MAP_COLUMNS.map(c => `<th scope="col">${c.ask}${c.part === undefined ? '' : ` <small>${c.part}</small>`}</th>`).join('');
  const row = (r: (typeof MAP_ROWS)[number]): string => `<tr><th scope="row">${r.seenAs}</th>`
    + r.cells.map(c => `<td>${c.map(w => `<a href="#${w.to}">${drawn(w.scene)}<b>${w.word}</b></a>`).join('')}</td>`).join('') + '</tr>';
  return `<thead><tr><th scope="col">${WORDS.landmarkIs}</th>${head}</tr></thead><tbody>${rows.map(row).join('')}</tbody>`;
}

/* ---------- the cards ---------- */
/** An entry for each use that has examples, and for time also where there is none. */
function usesHtml(p: Preposition): string {
  return USES.map(use => {
    const examples = p.examples.filter(e => e.use === use);
    if(!examples.length && use !== 'time') return '';
    return `<li>${WORDS.use[use]}${(examples.length ? examples.map(e => e.text) : [WORDS.noTime]).map(t => `<span>${t}</span>`).join('')}</li>`;
  }).join('');
}
export function cardHtml(p: Preposition): string {
  const group = GROUPS.find(g => g.id === p.group)?.name ?? '';
  return `
<article class="card" id="${p.id}">
  <header>
    <div class="eyebrow">${group}</div>
    <h4>${p.word}</h4>
    <span class="formula">${p.seenAs}</span>
    <p class="sum">${p.relation}</p>
  </header>
  <ul class="scenes">${p.scenes.map(id => `<li>${told(id)}<span class="use">${WORDS.use[scene(id).use]}</span><span class="phrase">${scene(id).phrase}</span></li>`).join('')}</ul>
  <ul class="uses">${usesHtml(p)}</ul>
  <div>
    <h5>${WORDS.oftenWith}</h5>
    <div class="chips">${p.oftenWith.map(w => `<span class="chip">${w}</span>`).join('')}</div>
  </div>${p.also.length ? `
  <div>
    <h5>${WORDS.also}</h5>
    <ul class="also">${p.also.map(a => `<li>${a}</li>`).join('')}</ul>
  </div>` : ''}
  <div class="watch">
    <h5>${WORDS.watch}</h5>
    <ul>${p.traps.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>
</article>`;
}
/** Every card, in a section for each group. */
export const cardsHtml = (all: readonly Preposition[]): string => GROUPS.map(g => {
  const words = all.filter(p => p.group === g.id);
  return `
<section class="group" id="${g.id}">
  <h3 class="group-h">${g.name}</h3>
  <div class="cards">${words.map(cardHtml).join('')}</div>
</section>`;
}).join('');

/* ---------- the pairs ---------- */
const figureHtml = (f: Figure): string => `<li>${told(f.scene)}<b>${f.words}</b><span class="phrase">${f.text}</span></li>`;
/** A note for each set; one with three figures takes the whole width. */
export const pairsHtml = (pairs: readonly Pair[]): string => pairs.map(p => `
<article class="note${p.figures && p.figures.length > 2 ? ' wide' : ''}">
  <h3>${p.words}</h3>${p.difference ? `
  <p>${p.difference}</p>` : ''}${p.figures ? `
  <ul class="scenes figures">${p.figures.map(figureHtml).join('')}</ul>` : ''}${p.compare ? `
  <ul class="lines">${p.compare.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}${p.both === undefined ? '' : `
  <p class="both"><strong>${WORDS.bothRight}</strong> ${p.both}</p>`}${p.note === undefined ? '' : `
  <p class="both">${p.note}</p>`}
</article>`).join('');

/* ---------- from place to time ---------- */
export const ideasHtml = (ideas: readonly Idea[]): string => ideas.map(i => `
<article class="note idea">
  <h3>${i.name}</h3>
  <ul class="scenes figures">${[i.place, i.time].map(s => `<li>${drawn(s.scene)}<span class="phrase">${s.phrase}</span></li>`).join('')}</ul>${i.under === undefined ? '' : `
  <p>${i.under}</p>`}
</article>`).join('');
const pointsHtml = (name: string, points: readonly Point[]): string => `
<div class="note">
  <h4>${name}</h4>
  <ul class="lines">${points.map(p => `<li><strong class="point">${p.name}</strong> ${p.text}</li>`).join('')}</ul>
</div>`;
export const breaksHtml = (b: { time: readonly Point[]; place: readonly Point[] }): string =>
  pointsHtml(WORDS.inTime, b.time) + pointsHtml(WORDS.inPlace, b.place);

/* ---------- British and American ---------- */
export const varietiesHtml = (points: typeof VARIETIES): string => points.map(v => `
<div>
  <h3>${v.name}</h3>
  <p><strong>${WORDS.british}</strong> ${v.british}</p>
  <p><strong>${WORDS.american}</strong> ${v.american}</p>
</div>`).join('');
