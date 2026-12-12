/* English tenses: the drawings, as SVG text.

   Pure functions: a tense and a width in, a string out. Nothing here
   reads or writes the page; page.ts measures the boxes and puts the
   drawings in them. The <marker> and <pattern> the drawings point at
   (#arr, #ah-past, #hatch-past and the like) are in tenses.html. */
import type { Level, MarkKind, ShapeKind, SketchPos, Tense, Time } from './data.ts';

/* ---------- timeline drawing ---------- */
/** The order the marks are painted in: a later kind lies over an earlier one. */
export const Z: Readonly<Record<MarkKind, number>> = {band:0, bar:1, link:2, habit:3, point:4, ref:5};
/** Rounds to one decimal place. */
export const f1 = (n: number): number => Math.round(n*10)/10;

/** The pieces a fading end is made of: width and opacity, nearest first. */
const FADE: readonly (readonly [number, number])[] = [[7,.55],[5,.34],[3,.18]];

interface Label { x: number; text: string; lv: Level }

/** A tense's timeline, W pixels wide. Marks sit at 0–100 on the axis, NOW = 50.
    The compact one (the overview's rows) is a short strip with no words. */
export function timelineSvg(t: Pick<Tense, 'time' | 'marks'>, W: number, compact: boolean): string {
  const H = compact ? 34 : 134, ax = compact ? 15 : 62, pad = compact ? 10 : 26;
  const bh = compact ? 10 : 14, rP = compact ? 5.5 : 7, rH = compact ? 4.5 : 5.5;
  const X = (v: number): number => f1(pad + v/100*(W - 2*pad));
  const c = 'm-' + t.time;
  const labels: Label[] = [];
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  s += `<line class="axis" x1="${X(0)}" y1="${ax}" x2="${X(100)}" y2="${ax}"/>`;
  if(!compact) s += `<path class="axis-head" d="M${X(100)+7} ${ax}l-8 -4.5v9z"/>`;
  s += `<line class="now" x1="${X(50)}" y1="${compact?0:8}" x2="${X(50)}" y2="${compact?H:H-26}"/>`;

  const fade = (x: number, dir: 1 | -1): string => {
    let out = '', pos = x + dir*3;
    FADE.forEach(([w,o]) => {
      const x0 = dir > 0 ? pos : pos - w;
      out += `<rect class="${c}" x="${f1(x0)}" y="${ax-bh/2}" width="${w}" height="${bh}" rx="2" opacity="${o}"/>`;
      pos += dir*(w+3);
    });
    return out;
  };

  [...t.marks].sort((a,b) => Z[a.k]-Z[b.k]).forEach(m => {
    switch(m.k){
      case 'band':
        s += `<g opacity=".38"><rect class="${c}" x="${X(m.a)}" y="${ax-bh/2}" width="${f1(X(m.b)-X(m.a))}" height="${bh}" rx="4"/>${fade(X(m.a),-1)}${fade(X(m.b),1)}</g>`;
        if(m.label) labels.push({x:(m.a+m.b)/2, text:m.label, lv:m.lv ?? 0});
        break;
      case 'bar':
        s += `<rect class="${c}" x="${X(m.a)}" y="${ax-bh/2}" width="${f1(X(m.b)-X(m.a))}" height="${bh}" rx="4"/>`;
        if(m.fl) s += fade(X(m.a), -1);
        if(m.fr) s += fade(X(m.b), 1);
        if(m.label) labels.push({x:(m.a+m.b)/2, text:m.label, lv:m.lv ?? 'b'});
        break;
      case 'link': {
        const y0 = ax + (compact ? 8 : 11), yc = ax + (compact ? 26 : 42);
        s += `<path class="link" d="M${X(m.a)} ${y0}Q${f1((X(m.a)+X(m.b))/2)} ${yc} ${X(m.b)} ${y0}"${compact?'':' marker-end="url(#arr)"'}/>`;
        break;
      }
      case 'habit':
        m.xs.forEach(x => s += `<circle class="${c} ring" cx="${X(x)}" cy="${ax}" r="${rH}"/>`);
        break;
      case 'point':
        s += `<circle class="${c} ring" cx="${X(m.x)}" cy="${ax}" r="${m.big ? rP+2 : rP}"/>`;
        if(m.label) labels.push({x:m.x, text:m.label, lv:m.lv ?? 0});
        break;
      case 'ref':
        s += `<circle class="ref" cx="${X(m.x)}" cy="${ax}" r="${rP-1}"/>`;
        if(m.label) labels.push({x:m.x, text:m.label, lv:m.lv ?? 0});
        break;
    }
  });

  if(!compact){
    labels.forEach(L => {
      const y = L.lv === 'b' ? ax+29 : (L.lv === 1 ? 22 : 40);
      const half = L.text.length*3.3 + 4;
      const cx = Math.min(Math.max(X(L.x), half), W - half);
      s += `<text class="lbl" x="${f1(cx)}" y="${y}" text-anchor="middle">${L.text}</text>`;
    });
    s += `<text class="cap" x="${X(0)}" y="${H-8}">PAST</text>`
       + `<text class="cap" x="${X(50)}" y="${H-8}" text-anchor="middle">NOW</text>`
       + `<text class="cap" x="${X(100)+6}" y="${H-8}" text-anchor="end">FUTURE</text>`;
  }
  return s + '</svg>';
}

/* ---------- arrow sketches ---------- */
/** Where each place sits on the sketch's line, 0–100. */
export const SKPOS: Readonly<Record<SketchPos, number>> = {B:4, P:20, M:36, N:52, F:84};
/** The place a tense's own time is read at. */
export const REF: Readonly<Record<Time, SketchPos>> = {past:'P', present:'N', future:'F'};

const SK_TICKS: readonly SketchPos[] = ['P','N','F'];
const SK_WORDS: readonly (readonly [SketchPos, string])[] = [['P','past'],['N','present'],['F','future']];

/** A tense as an arrow on a past – present – future line, W pixels wide.
    Under 124 px the words go; under 180 px only the tense's own time is named. */
export function sketchSvg(t: Pick<Tense, 'time' | 'sk'>, W: number): string {
  const showLbl = W >= 124, small = W < 180;
  const top = 8, ax = 50, H = showLbl ? 78 : 62, pad = 8;
  const X = (v: number): number => f1(pad + v/100*(W - 2*pad - 8));
  const p = (key: SketchPos): number => X(SKPOS[key]);
  const sk = t.sk, c = t.time, ah = `marker-end="url(#ah-${c})"`;
  let m = '';
  switch(sk.k){
    case 'down':
      m = `<line x1="${p(sk.t)}" y1="${top}" x2="${p(sk.t)}" y2="${ax-6}" ${ah}/>`;
      break;
    case 'v': {
      const x = p(sk.t), d = f1(Math.max(14, Math.min(30, W*.09)));
      m = `<polyline points="${f1(x-d)},${top+10} ${x},${ax-3} ${f1(x+d)},${top}" ${ah}/>`;
      break;
    }
    case 'diag':
      m = `<line x1="${p(sk.a)}" y1="${top}" x2="${p(sk.b)}" y2="${ax-5}" ${ah}/>`;
      break;
    case 'wedge': {
      const pts = `${p(sk.a)},${top+4} ${p(sk.a)},${ax} ${p(sk.b)},${ax}`;
      m = `<polygon class="wedge-bg" points="${pts}"/><polygon class="wedge" points="${pts}" fill="url(#hatch-${c})"/>`;
      break;
    }
  }
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  s += `<line class="sk-axis" x1="${X(0)-4}" y1="${ax}" x2="${X(100)+2}" y2="${ax}"/><path class="sk-head" d="M${X(100)+8} ${ax}l-8 -4.5v9z"/>`;
  SK_TICKS.forEach(k => s += `<line class="sk-tick" x1="${p(k)}" y1="${ax-5}" x2="${p(k)}" y2="${ax+5}"/>`);
  s += `<g class="sk-m t-${c}">${m}</g>`;
  if(showLbl){
    SK_WORDS.filter(([k]) => !small || k === REF[c]).forEach(([k, word]) => {
      const half = word.length*(small ? 2.9 : 3.2) + 2, cx = Math.min(Math.max(p(k), half), W - half);
      s += `<text class="sk-lbl${k === REF[c] ? ' on' : ''}" x="${f1(cx)}" y="${ax+21}" text-anchor="middle"${small ? ' font-size="10"' : ''}>${word}</text>`;
    });
  }
  return s + '</svg>';
}

/** The small picture of one shape, for the legend and the patterns view. */
export function iconSvg(k: ShapeKind): string {
  const ax = 18; let m = '';
  if(k === 'down')  m = `<line x1="20" y1="2" x2="20" y2="${ax-5}" marker-end="url(#ah-ink)"/>`;
  if(k === 'v')     m = `<polyline points="11,6 20,${ax-3} 29,2" marker-end="url(#ah-ink)"/>`;
  if(k === 'diag')  m = `<line x1="5" y1="3" x2="28" y2="${ax-4}" marker-end="url(#ah-ink)"/>`;
  if(k === 'wedge') m = `<polygon class="wedge" points="6,4 6,${ax} 33,${ax}" fill="url(#hatch-ink)"/>`;
  return `<svg class="ico" width="40" height="22" viewBox="0 0 40 22" aria-hidden="true"><line class="sk-axis" x1="1" y1="${ax}" x2="39" y2="${ax}"/><g class="sk-m" style="--c:var(--ink)">${m}</g></svg>`;
}
