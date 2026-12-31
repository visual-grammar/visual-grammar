/* English quantity: the parts of the page that are made from the data, as
   HTML text.

   Pure functions: data in, a string out. The strings in the data are
   authored, constant HTML and are written as they are. page.ts puts each
   result into its place in quantity.html. */
import { BESIDE, FORM_COLUMNS, GROUPS, MAP_COLUMNS, WORDS } from './data.ts';
import type { Drawn, Figure, Form, Key, MAP_ROWS, NumberLine, Pair, SAME_EGGS, STEPS, Table, Use, VARIETIES, Way, Word } from './data.ts';
import { iconSvg, sceneSvg } from './draw.ts';
import { says, scene } from './scenes.ts';
import type { SceneId } from './scenes.ts';

/* ---------- a scene ---------- */
/** The class of a scene's box: a jug alone is half as wide as the others, so that one unit is as long in both. */
const boxClass = (id: SceneId): string => scene(id).size === 'jug' ? 'scene jug' : 'scene';
/** A scene where the words beside it say what it shows: hidden from a screen reader. */
const drawn = (id: SceneId): string => `<span class="${boxClass(id)}" data-scene="${id}" aria-hidden="true">${sceneSvg(scene(id))}</span>`;
/** A scene that says itself what it shows. */
const told = (id: SceneId, words?: string): string =>
  `<span class="${boxClass(id)}" data-scene="${id}" role="img" aria-label="${says(id, words)}">${sceneSvg(scene(id))}</span>`;
const sizes = (ids: readonly SceneId[]): string => ids.map(id => scene(id).size).join(' ');
/** Eggs with a jug beside them need columns of two and one, or their lines would not meet. */
const eggsAndJug = (ids: readonly SceneId[]): boolean => sizes(ids).startsWith('wide jug');
/** The columns of a card's scenes: equal ones for two boxes and two jugs, else two and one, so that eggs are as large on every card. */
const columns = (ids: readonly SceneId[]): string => sizes(ids).startsWith('wide wide') ? 'equal' : 'eggs-jug';

/* ---------- the first drawing ---------- */
export const stepsHtml = (steps: typeof STEPS): string => `
<span class="some" role="img" aria-label="${WORDS.bracket}"><b aria-hidden="true">${WORDS.some}</b></span>
<ul>${steps.map(s => `<li><span class="pics">${drawn(s.eggs)}${drawn(s.milk)}</span><span class="step-words">${s.words.map(w => `<b>${w}</b>`).join(' ')}</span></li>`).join('')}</ul>`;
export const sameEggsHtml = (same: typeof SAME_EGGS): string => same.map(s => `<li>${drawn(s.scene)}<b>${s.word}</b></li>`).join('');

/* ---------- the legend and the keys ---------- */
export const keysHtml = (keys: readonly Key[]): string =>
  keys.map(k => `<span>${iconSvg(k.icon)}<span><b>${k.name}</b> ${k.means}</span></span>`).join('');
export const legendHtml = (clusters: readonly { name: string; keys: readonly Key[] }[]): string => clusters.map(c => `
<section class="cluster">
  <h3>${c.name}</h3>
  <div class="legend">${c.keys.map(k => `<div>${iconSvg(k.icon)}<span><b>${k.name}</b> — ${k.means}</span></div>`).join('')}</div>
</section>`).join('');

/* ---------- the twenty-eight at a glance ---------- */
/** What stands at the glance: all of a card's drawings but those that are on the card alone. */
export const atGlance = (w: Word): Drawn[] => w.drawn.filter(d => !d.alone);
function tileHtml(w: Word): string {
  const shown = atGlance(w), wide = shown.filter(d => scene(d.scene).size === 'wide').length;
  return `<li data-word="${w.id}"${wide > 1 ? ' class="two"' : ''}><a class="tile" href="#${w.id}"><span class="pics">${shown.map(d => drawn(d.scene)).join('')}</span>`
    + `<span class="words"><b>${w.word}</b>${shown.map(d => ` <span class="cap">${d.text}</span>`).join('')}</span></a></li>`;
}
export const glanceHtml = (all: readonly Word[]): string => GROUPS.map(g => `
<div class="tile-group">
  <h3 class="group-h">${g.name} <small>${g.asks}</small></h3>
  <ul class="tiles">${all.filter(w => w.group === g.id).map(tileHtml).join('')}</ul>
</div>`).join('');

/* ---------- the map by meaning ---------- */
export function mapHtml(rows: typeof MAP_ROWS): string {
  const link = (w: Way): string => `<a href="#${w.to}">${w.scene === undefined ? '' : drawn(w.scene)}<b>${w.text}</b></a>`;
  const cell = (ways: readonly Way[]): string => `<td>${ways.length ? ways.map(link).join('') : WORDS.none}</td>`;
  return `<thead><tr>${MAP_COLUMNS.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>`
    + `<tbody>${rows.map(r => `<tr><th scope="row">${r.want}</th>${cell(r.eggs)}${cell(r.milk)}</tr>`).join('')}</tbody>`;
}

/* ---------- tables of words ---------- */
/** A table with a head for each column and, at the start of each row, the row's own.
    One that stacks is no table to the style of a phone, and some browsers then
    tell a screen reader so: its parts say in words what they are. */
export function tableHtml(t: Table): string {
  const is = (role: string): string => t.stacks ? ` role="${role}"` : '';
  const row = (cells: string): string => `<tr${is('row')}>${cells}</tr>`;
  return `<thead${is('rowgroup')}>${row(t.heads.map(h => h ? `<th scope="col"${is('columnheader')}>${h}</th>` : `<td${is('cell')}></td>`).join(''))}</thead>`
    + `<tbody${is('rowgroup')}>${t.rows.map(r => row(r.map((c, i) => i ? `<td${is('cell')}>${c}</td>` : `<th scope="row"${is('rowheader')}>${c}</th>`).join(''))).join('')}</tbody>`;
}
/** A form as the table writes it: a word that says more on its card is named. */
const formText = (f: Form): string => f === null ? WORDS.none : typeof f === 'string' ? f : `${WORDS.see} <b>${f.see}</b>`;
export const formHtml = (all: readonly Word[]): string => tableHtml({ heads: ['Word', ...FORM_COLUMNS], rows: all.map(w => [w.word, ...w.form.map(formText)]) });

/* ---------- the cards ---------- */
const useHtml = (u: Use): string => `<li>${u.lead ?? ''}${u.examples.map(e => `<span>${e}</span>`).join('')}</li>`;
/** A part of a card under a small heading; nothing where there is nothing to say. */
const part = (name: string, cls: string, items: readonly string[]): string => items.length ? `
  <div>
    <h5>${name}</h5>
    <ul class="${cls}">${items.map(i => `<li>${i}</li>`).join('')}</ul>
  </div>` : '';
export function cardHtml(w: Word): string {
  const beside = BESIDE.filter(b => b.on.includes(w.id)).map(b => `<b>${b.words}</b> — ${b.text}`);
  return `
<article class="card" id="${w.id}">
  <header>
    <div class="eyebrow">${GROUPS.find(g => g.id === w.group)?.name ?? ''}</div>
    <h4>${w.word}</h4>
    <span class="formula">${w.against}</span>
    <p class="sum">${w.meaning}</p>
  </header>
  <ul class="scenes ${columns(w.drawn.map(d => d.scene))}">${w.drawn.map(d => `<li>${told(d.scene)}<b>${scene(d.scene).phrase}</b><span class="phrase">${d.text}</span></li>`).join('')}</ul>
  <div>
    <h5>${WORDS.forms}</h5>
    <dl class="forms">${w.form.map((f, i) => `<div><dt>${FORM_COLUMNS[i] ?? ''}</dt><dd>${f !== null && typeof f === 'object' ? WORDS.seeBelow : formText(f)}</dd></div>`).join('')}</dl>
  </div>
  <ul class="uses">${w.uses.map(useHtml).join('')}</ul>${part(WORDS.usage, 'also', w.usage)}${w.signals.length ? `
  <div>
    <h5>${WORDS.signals}</h5>
    <div class="chips">${w.signals.map(s => `<span class="chip">${s}</span>`).join('')}</div>
  </div>` : ''}${part(WORDS.also, 'also', beside)}${w.traps.length ? `
  <div class="watch">
    <h5>${WORDS.watch}</h5>
    <ul>${w.traps.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>` : ''}
</article>`;
}
/** Every card, in a section for each group. */
export const cardsHtml = (all: readonly Word[]): string => GROUPS.map(g => `
<section class="group" id="${g.id}">
  <h3 class="group-h">${g.name}</h3>
  <div class="cards">${all.filter(w => w.group === g.id).map(cardHtml).join('')}</div>
</section>`).join('');

/* ---------- countable or not ---------- */
export const countedHtml = (ids: readonly SceneId[]): string => ids.map(id => `<li>${told(id)}<b>${scene(id).phrase}</b></li>`).join('');

/* ---------- the pairs ---------- */
const figureHtml = (f: Figure): string => `<li>${told(f.scene, f.words)}<b>${f.words ?? scene(f.scene).phrase}</b></li>`;
/** A note for each set; one with three figures takes the whole width. */
export const pairsHtml = (pairs: readonly Pair[]): string => pairs.map(p => `
<article class="note${p.figures.length > 2 ? ' wide' : ''}">
  <h3>${p.words}</h3>
  <p>${p.difference}</p>${p.figures.length ? `
  <ul class="scenes ${eggsAndJug(p.figures.map(f => f.scene)) ? 'eggs-jug' : 'figures'}">${p.figures.map(figureHtml).join('')}</ul>` : ''}
  <ul class="lines">${p.compare.map(c => `<li>${c}</li>`).join('')}</ul>${p.both === undefined ? '' : `
  <p class="both"><strong>${WORDS.bothRight}</strong> ${p.both}</p>`}${p.note === undefined ? '' : `
  <p class="both">${p.note}</p>`}
</article>`).join('');

/* ---------- beside a number ---------- */
export const numbersHtml = (lines: readonly NumberLine[]): string => lines.map(n => `
<div class="number">
  ${told(n.scene)}
  <div>
    <h3>${n.words}</h3>
    <p>${WORDS.amountIs} <b>${n.amount}</b>. ${WORDS.numberIn} <b>${n.itself}</b>.</p>
    <p>${n.example}</p>
  </div>
</div>`).join('');

/* ---------- British and American ---------- */
export const varietiesHtml = (points: typeof VARIETIES): string => points.map(v => `
<div>
  <h3>${v.name}</h3>
  <p><strong>${WORDS.british}</strong> ${v.british}</p>
  <p><strong>${WORDS.american}</strong> ${v.american}</p>
</div>`).join('');
