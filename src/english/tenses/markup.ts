/* English tenses: the parts of the page that are made from the data,
   as HTML text.

   Pure functions: data in, a string out. The strings in the data are
   authored, constant HTML and are written as they are. page.ts puts
   each result into its place in tenses.html. */
import { GROUP_NOTE, TIME, TIMES, tenseAt } from './data.ts';
import type { Aspect, Shape, Tense } from './data.ts';
import { iconSvg } from './draw.ts';

/* ---------- overview ---------- */
/** View 1: a row for each tense, grouped by time. The empty .tl boxes are drawn by page.ts. */
export function overviewHtml(tenses: readonly Tense[]): string {
  let h = `<div class="ov-head"><span></span><span class="ticks"><span>PAST</span><span>NOW</span><span>FUTURE</span></span><span>EXAMPLE</span></div>`;
  for(const time of TIMES){
    h += `<div class="ov-group t-${time}"><span><i class="sw"></i>${TIME[time]}</span></div>`;
    tenses.filter(t => t.time === time).forEach(t => {
      h += `<a class="ov-row t-${time}" href="#${t.id}" data-id="${t.id}"><span class="ov-name">${t.name}</span><span class="tl compact" data-id="${t.id}"></span><span class="ov-ex">${t.short}</span></a>`;
    });
  }
  return h;
}

/* ---------- arrow sketches ---------- */
/** View 2, the legend: each shape and what it means. */
export function shapeLegendHtml(shapes: readonly Shape[]): string {
  return shapes.map(sh =>
    `<div>${iconSvg(sh.k)}<span><b>${sh.name}</b> — ${sh.what} <em>(${sh.aspect.toLowerCase()})</em></span></div>`).join('');
}

/** The order of the board's cells within a time. */
export const BOARD_ORDER: readonly Aspect[] = ['Simple','Perfect','Continuous','Perfect continuous'];

/* slide 2: graphical overview board */
/** View 2, the board: for each time a heading and its four tenses. The empty .sk boxes are drawn by page.ts. */
export function boardHtml(tenses: readonly Tense[]): string {
  let bd = '';
  TIMES.forEach((time, gi) => {
    const gcls = gi === 0 ? 'g0' : 'gs';
    bd += `<div class="board-side t-${time} ${gcls}">${TIME[time].toUpperCase()}</div>`;
    BOARD_ORDER.forEach((aspect, i) => {
      const t = tenseAt(tenses, time, aspect);
      bd += `<a class="board-cell t-${time}${i < 2 ? ' ' + gcls : ''}" href="#${t.id}"><span class="mk">${t.name}</span><span class="sk" data-id="${t.id}"></span><span class="say">${t.write}</span></a>`;
    });
  });
  return bd;
}

/* slide 3: patterns by aspect */
/** View 3: a row for each shape, a column for each time. */
export function patternsHtml(tenses: readonly Tense[], shapes: readonly Shape[]): string {
  let pt = `<div class="pat-h"><span></span>${TIMES.map(time => `<span class="t-${time}"><i class="sw"></i>${TIME[time]}</span>`).join('')}</div>`;
  shapes.forEach(sh => {
    pt += `<div class="pat-row"><div class="pat-lbl">${iconSvg(sh.k)}<div><b>${sh.aspect}</b><span>${sh.name} — ${sh.what}</span></div></div>`;
    TIMES.forEach(time => {
      const t = tenseAt(tenses, time, sh.aspect);
      pt += `<a class="pat-cell t-${time}" href="#${t.id}" title="${t.name}"><span class="sk" data-id="${t.id}"></span><span class="pat-f">I <b>${t.vf}</b></span></a>`;
    });
    pt += `</div>`;
  });
  return pt;
}

/* ---------- cards ---------- */
const SIGNS = ['+','−','?'] as const, SIGN_NAMES = ['Positive','Negative','Question'] as const;
const example = (i: 0 | 1 | 2, e: string): string =>
  `<li><span class="sign" title="${SIGN_NAMES[i]}">${SIGNS[i]}</span><span>${e}</span></li>`;

/** One tense in full. */
export const cardHtml = (t: Tense): string => `
<article class="card t-${t.time}" id="${t.id}">
  <header>
    <div class="eyebrow"><i class="sw"></i>${TIME[t.time]} · ${t.aspect}</div>
    <h3>${t.name}</h3>
    <code class="formula">${t.formula}</code>
    <p class="sum">${t.sum}</p>
  </header>
  <div class="tl" data-id="${t.id}" role="img" aria-label="Timeline for the ${t.name}. Starts: ${t.start} Ends: ${t.end}"></div>
  <dl class="se">
    <div><dt>Starts</dt><dd>${t.start}</dd></div>
    <div><dt>Ends</dt><dd>${t.end}</dd></div>
  </dl>
  <div>
    <h4>Use it for</h4>
    <ul class="uses">${t.uses.map(u => `<li>${u[0]}<span>${u[1]}</span></li>`).join('')}</ul>
  </div>
  <div>
    <h4>Positive, negative, question</h4>
    <ul class="ex">${example(0, t.ex[0]) + example(1, t.ex[1]) + example(2, t.ex[2])}</ul>
  </div>
  <div>
    <h4>Signal words</h4>
    <div class="chips">${t.signals.map(w => `<span class="chip">${w}</span>`).join('')}</div>
  </div>
  <div class="watch">
    <h4>Watch out</h4>
    <ul>${t.watch.map(w => `<li>${w}</li>`).join('')}</ul>
  </div>
</article>`;

/** Every card, in a group for each time. */
export function tenseGroupsHtml(tenses: readonly Tense[]): string {
  return TIMES.map(time => `
<section class="group t-${time}" data-time="${time}">
  <h3 class="group-h"><i class="sw"></i>${TIME[time]} <small>${GROUP_NOTE[time]}</small></h3>
  <div class="cards">${tenses.filter(t => t.time === time).map(cardHtml).join('')}</div>
</section>`).join('');
}

/* ---------- tooltip ---------- */
/** What the overview's tooltip says of a tense. */
export function tipHtml(t: Pick<Tense, 'name' | 'start' | 'end'>): string {
  return `<b>${t.name}</b><br><i>Starts</i> ${t.start}<br><i>Ends</i> ${t.end}`;
}

/* ---------- carousel ---------- */
/** One dot for each view of the carousel. */
export function dotsHtml(views: number): string {
  return Array.from({length: views}, (_, i) => `<button type="button" aria-label="Show view ${i+1}"></button>`).join('');
}
