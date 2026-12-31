/* The parts that topic pages build alike from their own data, as HTML text over
   the classes of assets/topic.css; and the step that puts a page's parts in place.
   Each page's markup.ts gives its own icons and words. The strings are authored,
   constant HTML and are written as they are; the code is bundled into the page's
   own script, so the shell stays the only shared one. */

/** A sign and what it means. */
export interface KeyLike { icon: unknown; name: string; means: string }
/** A sign as a picture: each page draws its own. */
export type IconOf<K extends KeyLike> = (key: K) => string;

/** The keys right under a drawing, in a row. */
export const keysOf = <K extends KeyLike>(keys: readonly K[], icon: IconOf<K>): string =>
  keys.map(k => `<span>${icon(k)}<span><b>${k.name}</b> — ${k.means}</span></span>`).join('');

/** The whole legend, in clusters under their names. */
export const legendOf = <K extends KeyLike>(clusters: readonly { name: string; keys: readonly K[] }[], icon: IconOf<K>): string => clusters.map(c => `
<section class="cluster">
  <h3>${c.name}</h3>
  <div class="legend">${c.keys.map(k => `<div>${icon(k)}<span><b>${k.name}</b> — ${k.means}</span></div>`).join('')}</div>
</section>`).join('');

/** What two varieties of the language say, a point under each name. */
export const varietiesOf = (points: readonly { name: string; british: string; american: string }[], words: { british: string; american: string }): string => points.map(v => `
<div>
  <h3>${v.name}</h3>
  <p><strong>${words.british}</strong> ${v.british}</p>
  <p><strong>${words.american}</strong> ${v.american}</p>
</div>`).join('');

/** Puts each part of a page into the element with its id. A page without one of them is a mistake, and says so. */
export function fill(doc: Document, page: string, parts: Readonly<Record<string, () => string>>): void {
  for(const [id, html] of Object.entries(parts)){
    const el = doc.getElementById(id);
    if(!el) throw new Error(`${page}: the page has no #${id}`);
    el.innerHTML = html();
  }
}
