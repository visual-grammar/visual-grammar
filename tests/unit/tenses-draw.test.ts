/* The drawings of english/tenses.html, as text: the timeline, full and
   compact, which is the only drawing the page has. */
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { T, tenseById } from '../../src/english/tenses/data.ts';
import type { Mark, Tense, Time } from '../../src/english/tenses/data.ts';
import * as draw from '../../src/english/tenses/draw.ts';
import { Z, f1, timelineSvg } from '../../src/english/tenses/draw.ts';

/* ---------- reading the SVG back ---------- */
interface Tag { name: string; attrs: Record<string, string>; text: string }

/** Reads SVG text into its elements, in order, and fails if it is not well formed:
    every attribute quoted, every element closed, in the right order, nothing left over. */
function parse(svg: string): Tag[] {
  const out: Tag[] = [], open: Tag[] = [];
  const token = /<(\/?)([a-z]+)((?:\s+[a-zA-Z][a-zA-Z0-9-]*="[^"<>]*")*)\s*(\/?)>|([^<>]+)/gy;
  let end = 0;
  for(const m of svg.matchAll(token)){
    end = m.index + m[0].length;
    const top = open.at(-1);
    if(m[5] !== undefined){
      if(!top) throw new Error(`text outside an element: ${m[5]}`);
      top.text += m[5];
    } else if(m[1] === '/'){
      if(top?.name !== m[2]) throw new Error(`</${m[2]}> closes <${top?.name}>`);
      open.pop();
    } else {
      const attrs: Record<string, string> = {};
      for(const a of (m[3] ?? '').matchAll(/([a-zA-Z][a-zA-Z0-9-]*)="([^"]*)"/g)){
        const key = a[1] ?? '';
        if(key in attrs) throw new Error(`${key} is given twice`);
        attrs[key] = a[2] ?? '';
      }
      const tag: Tag = { name: m[2] ?? '', attrs, text: '' };
      out.push(tag);
      if(m[4] !== '/') open.push(tag);
    }
  }
  if(end !== svg.length) throw new Error(`cannot read from ${end}: ${svg.slice(end, end + 40)}`);
  if(open.length) throw new Error(`<${open.at(-1)?.name}> is left open`);
  return out;
}
const cls = (tags: readonly Tag[], c: string): Tag[] => tags.filter(t => (t.attrs['class'] ?? '').split(' ').includes(c));
const named = (tags: readonly Tag[], name: string): Tag[] => tags.filter(t => t.name === name);
const num = (t: Tag | undefined, attr: string): number => Number(t?.attrs[attr] ?? NaN);
function only<V>(list: readonly V[]): V {
  expect(list).toHaveLength(1);
  const v = list[0];
  if(v === undefined) throw new Error('nothing there');
  return v;
}
/** Every number written in an attribute that holds numbers: none is NaN, undefined or Infinity. */
function expectNumbersAreNumbers(tags: readonly Tag[]): void {
  for(const t of tags){
    for(const [k, v] of Object.entries(t.attrs)){
      if(['class', 'aria-hidden', 'marker-end', 'text-anchor'].includes(k)) continue;
      expect(v, `${t.name} ${k}="${v}"`).toMatch(k === 'd' || k === 'viewBox'
        ? /^[MQHVlvz\d\s.,-]+$/
        : /^-?\d*\.?\d+$/);
    }
  }
}

const get = (id: string): Tense => {
  const t = tenseById(id);
  if(!t) throw new Error(`no tense ${id}`);
  return t;
};
const tense = (time: Time, marks: Mark[]): { time: Time; marks: Mark[] } => ({ time, marks });

describe('f1', () => {
  it('rounds to one decimal place', () => {
    expect(f1(93.44)).toBe(93.4);
    expect(f1(93.45)).toBe(93.5);
    expect(f1(12)).toBe(12);
    expect(f1(0.04)).toBe(0);
  });
});

describe('the timeline', () => {
  it('is well formed for every tense, full and compact, at any width', () => {
    for(const t of T){
      for(const compact of [false, true]){
        for(const W of [61, 120, 240, 333, 560, 900, 1400]){
          const tags = parse(timelineSvg(t, W, compact));
          expect(tags[0]?.name).toBe('svg');
          expectNumbersAreNumbers(tags);
        }
      }
    }
  });

  it('is as wide as it is told to be, 134 high in full and 34 compact, and hidden from screen readers', () => {
    const full = only(named(parse(timelineSvg(get('past-simple'), 560, false)), 'svg'));
    expect(full.attrs).toEqual({ width: '560', height: '134', viewBox: '0 0 560 134', 'aria-hidden': 'true' });
    const compact = only(named(parse(timelineSvg(get('past-simple'), 240, true)), 'svg'));
    expect(compact.attrs).toEqual({ width: '240', height: '34', viewBox: '0 0 240 34', 'aria-hidden': 'true' });
  });

  it('has its axis from one margin to the other: 26 px in full, 10 px compact', () => {
    const full = only(cls(parse(timelineSvg(get('past-simple'), 560, false)), 'axis'));
    expect([num(full, 'x1'), num(full, 'x2'), num(full, 'y1'), num(full, 'y2')]).toEqual([26, 534, 62, 62]);
    const compact = only(cls(parse(timelineSvg(get('past-simple'), 240, true)), 'axis'));
    expect([num(compact, 'x1'), num(compact, 'x2'), num(compact, 'y1'), num(compact, 'y2')]).toEqual([10, 230, 15, 15]);
  });

  it('puts NOW in the middle, whatever the width', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 4000 }), fc.constantFrom(...T), fc.boolean(), (W, t, compact) => {
      const tags = parse(timelineSvg(t, W, compact));
      const now = only(cls(tags, 'now'));
      expect(num(now, 'x1')).toBe(f1(W / 2));
      expect(num(now, 'x2')).toBe(f1(W / 2));
      const axis = only(cls(tags, 'axis'));
      expect(num(axis, 'x1') + num(axis, 'x2')).toBeCloseTo(W, 5);
    }));
  });

  it('draws the NOW line from top to bottom when compact, and short of the captions in full', () => {
    const full = only(cls(parse(timelineSvg(get('present-simple'), 560, false)), 'now'));
    expect([num(full, 'y1'), num(full, 'y2')]).toEqual([8, 108]);
    const compact = only(cls(parse(timelineSvg(get('present-simple'), 240, true)), 'now'));
    expect([num(compact, 'y1'), num(compact, 'y2')]).toEqual([0, 34]);
  });

  it('scales a mark\'s place with the width', () => {
    const at = (W: number, compact: boolean): number => num(only(cls(parse(timelineSvg(get('past-simple'), W, compact)), 'ring')), 'cx');
    /* the past simple's event sits at 24 of 100 */
    expect(at(552, false)).toBe(146);     /* 26 + 0.24 × 500 */
    expect(at(1052, false)).toBe(266);    /* 26 + 0.24 × 1000 */
    expect(at(220, true)).toBe(58);       /* 10 + 0.24 × 200 */
    expect(at(333, false)).toBe(93.4);    /* 26 + 0.24 × 281 = 93.44 */
  });

  it('keeps marks in order along the axis: further right in the data is never further left in the picture', () => {
    fc.assert(fc.property(fc.integer({ min: 60, max: 3000 }), fc.integer({ min: 0, max: 100 }), fc.integer({ min: 0, max: 100 }), fc.boolean(),
      (W, a, b, compact) => {
        const x = (v: number): number => num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: v }]), W, compact)), 'ring')), 'cx');
        /* rounded to a tenth of a pixel, so two near places may land on the same spot */
        expect((x(a) - x(b)) * (a - b)).toBeGreaterThanOrEqual(0);
      }));
  });

  it('paints a point as a ring-edged dot in the colour of its time, of one size: 7 in full, 5.5 compact', () => {
    const p = only(cls(parse(timelineSvg(tense('future', [{ k: 'point', x: 50 }]), 552, false)), 'ring'));
    expect(p.name).toBe('circle');
    expect(p.attrs).toEqual({ class: 'm-future ring', cx: '276', cy: '62', r: '7' });
    expect(num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: 50 }]), 220, true)), 'ring')), 'r')).toBe(5.5);
    /* and every tense's dots are that size: the big dot is retired */
    for(const t of T.filter(x => x.marks.some(m => m.k === 'point'))){
      const dots = (compact: boolean): number[] => cls(parse(timelineSvg({ time: t.time, marks: t.marks.filter(m => m.k === 'point') }, 552, compact)), 'ring').map(d => num(d, 'r'));
      expect(new Set(dots(false)), t.id).toEqual(new Set([7]));
      expect(new Set(dots(true)), t.id).toEqual(new Set([5.5]));
    }
  });

  it('paints a ref as a ring, 1 px smaller than a point', () => {
    const r = only(cls(parse(timelineSvg(tense('past', [{ k: 'ref', x: 36 }]), 552, false)), 'ref'));
    expect(r.attrs).toEqual({ class: 'ref', cx: '206', cy: '62', r: '6' });
    expect(num(only(cls(parse(timelineSvg(tense('past', [{ k: 'ref', x: 36 }]), 220, true)), 'ref')), 'r')).toBe(4.5);
  });

  it('paints a bar as a rounded rectangle from a to b, centred on the axis', () => {
    const bar = only(named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50 }]), 552, false)), 'rect'));
    expect(bar.attrs).toEqual({ class: 'm-present', x: '126', y: '55', width: '150', height: '14', rx: '4' });
    const small = only(named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50 }]), 220, true)), 'rect'));
    expect(small.attrs).toEqual({ class: 'm-present', x: '50', y: '10', width: '60', height: '10', rx: '4' });
  });

  /* 1.3 (design.md § Tenses → Contrast): the pieces were 7, 5 and 3 px, 3 px apart, at 55, 34 and 18%;
     they are now at the bar's full strength, and the fade is said by its broken shape alone */
  it('fades the end of a bar in three pieces at its full strength, each shorter and further out', () => {
    const right = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fr: 1 }]), 552, false)), 'rect');
    expect(right).toHaveLength(4);
    /* the bar ends at 276: pieces of 6, 4 and 2 px after gaps of 3, 4 and 5, 24 px in all */
    expect(cls(right, 'fade').map(r => [num(r, 'x'), num(r, 'width')])).toEqual([[279, 6], [289, 4], [298, 2]]);
    const left = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fl: 1 }]), 552, false)), 'rect');
    /* the bar starts at 126: the pieces lie to its left, mirrored, counted outwards from its start */
    expect(cls(left, 'fade').map(r => [num(r, 'x'), num(r, 'width')])).toEqual([[117, 6], [109, 4], [102, 2]]);
    const both = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fl: 1, fr: 1 }]), 552, false)), 'rect');
    expect(both).toHaveLength(7);
    expect(cls(both, 'fade')).toHaveLength(6);
    /* the bar's height, corners of min(2, h/4), and nothing that makes them fainter */
    for(const r of cls(both, 'fade')) expect(Object.entries(r.attrs).filter(([k]) => k !== 'x' && k !== 'width')).toEqual([
      ['class', 'm-present fade'], ['y', '55'], ['height', '14'], ['rx', '2']]);
  });

  it('paints a band as the thin bar: 4 px high on the axis, fading at both ends in the bar\'s rhythm, all at full strength', () => {
    const tags = parse(timelineSvg(tense('present', [{ k: 'band', a: 6, b: 94 }]), 552, false));
    expect(named(tags, 'g'), 'no group, so no faintness').toHaveLength(0);
    const rects = named(tags, 'rect');
    expect(rects).toHaveLength(7);
    expect(rects[0]?.attrs).toEqual({ class: 'm-present', x: '56', y: '60', width: '440', height: '4', rx: '2' });
    /* from 56 leftwards and from 496 rightwards: pieces of 6, 4 and 2 px after gaps of 3, 4 and 5 */
    expect(rects.slice(1).map(r => [num(r, 'x'), num(r, 'width')])).toEqual([
      [47, 6], [39, 4], [32, 2], [499, 6], [509, 4], [518, 2]]);
    /* corners of 1, so the middle piece, 4 by 4, is a rounded square and never a dot */
    for(const r of rects.slice(1)) expect(Object.entries(r.attrs).filter(([k]) => k !== 'x' && k !== 'width')).toEqual([
      ['class', 'm-present fade'], ['y', '60'], ['height', '4'], ['rx', '1']]);
    /* the same 4 px when compact, on its axis at 15 */
    const small = named(parse(timelineSvg(tense('present', [{ k: 'band', a: 6, b: 94 }]), 220, true)), 'rect');
    expect(small[0]?.attrs).toEqual({ class: 'm-present', x: '22', y: '13', width: '176', height: '4', rx: '2' });
    for(const r of small) expect([r.attrs['y'], r.attrs['height']]).toEqual(['13', '4']);
  });

  it('paints a span as a hairline above the axis, ticking down at its later end to a ring there', () => {
    const tags = parse(timelineSvg(tense('present', [{ k: 'span', a: 20, b: 50, fl: 1 }, { k: 'ref', x: 50 }]), 552, false));
    /* from 126 to 276, 12 above the axis (62); the tick to 54, 1 px clear of the ring's edge */
    expect(only(cls(tags, 'span')).attrs).toEqual({ class: 'span', d: 'M126 50H276V54' });
    expect(only(cls(tags, 'span')).name).toBe('path');
    const ring = only(cls(tags, 'ref'));
    expect(num(ring, 'cy') - num(ring, 'r') - 1, 'the ring\'s outer edge').toBe(55);
    /* its earlier end fades in the bar's rhythm, 1.5 px high, centred on the hairline, in full --ink-2 */
    expect(cls(tags, 'span-f').map(r => [r.name, num(r, 'x'), num(r, 'width')])).toEqual([
      ['rect', 117, 6], ['rect', 109, 4], ['rect', 102, 2]]);
    for(const r of cls(tags, 'span-f')) expect(Object.entries(r.attrs).filter(([k]) => k !== 'x' && k !== 'width')).toEqual([
      ['class', 'span-f fade'], ['y', '49.3'], ['height', '1.5'], ['rx', '0.4']]);
    /* compact: 10 above its axis (15), clear of an overview row's focus ring, the tick to 8.5;
       its fading pieces centred on the hairline at 5 */
    const small = parse(timelineSvg(tense('present', [{ k: 'span', a: 20, b: 50, fl: 1 }]), 220, true));
    expect(only(cls(small, 'span')).attrs['d']).toBe('M50 5H110V8.5');
    for(const r of cls(small, 'span-f')) expect(r.attrs).toMatchObject({ y: '4.3', height: '1.5' });
  });

  it('gives a span whose start is stated a tick at that end too, and no fading pieces', () => {
    const tags = parse(timelineSvg(tense('past', [{ k: 'span', a: 20, b: 50 }]), 552, false));
    expect(only(cls(tags, 'span')).attrs['d']).toBe('M126 54V50H276V54');
    expect(cls(tags, 'span-f')).toHaveLength(0);
    expect(named(tags, 'rect')).toHaveLength(0);
  });

  it('paints a habit as one small dot for each time it happens', () => {
    const dots = cls(parse(timelineSvg(tense('present', [{ k: 'habit', xs: [10, 50, 90] }]), 552, false)), 'ring');
    expect(dots.map(d => [d.name, d.attrs['class'], num(d, 'cx'), num(d, 'r')])).toEqual([
      ['circle', 'm-present ring', 76, 5.5], ['circle', 'm-present ring', 276, 5.5], ['circle', 'm-present ring', 476, 5.5]]);
    expect(num(cls(parse(timelineSvg(tense('present', [{ k: 'habit', xs: [50] }]), 220, true)), 'ring')[0], 'r')).toBe(4.5);
  });

  it('paints a link as a curve under the axis from a to b, with an arrowhead in full only', () => {
    const full = only(cls(parse(timelineSvg(tense('past', [{ k: 'link', a: 14, b: 36 }]), 552, false)), 'link'));
    expect(full.name).toBe('path');
    expect(full.attrs).toEqual({ class: 'link', d: 'M96 73Q151 104 206 73', 'marker-end': 'url(#arr)' });
    const compact = only(cls(parse(timelineSvg(tense('past', [{ k: 'link', a: 14, b: 36 }]), 220, true)), 'link'));
    /* compact: pulled 20 below its axis (15), so its lowest point, at 29, is clear of an overview row's focus ring */
    expect(compact.attrs).toEqual({ class: 'link', d: 'M38 23Q60 35 82 23' });
  });

  it('paints the kinds in one order whatever order the data gives them in: band, bar, span, link, habit, point, ref', () => {
    expect(Object.entries(Z).sort((a, b) => a[1] - b[1]).map(e => e[0])).toEqual(['band', 'bar', 'span', 'link', 'habit', 'point', 'ref']);
    const marks: Mark[] = [
      { k: 'ref', x: 80 }, { k: 'point', x: 70 }, { k: 'habit', xs: [60] }, { k: 'link', a: 10, b: 80 }, { k: 'span', a: 65, b: 80 },
      { k: 'bar', a: 30, b: 40 }, { k: 'band', a: 5, b: 95 }];
    const svg = timelineSvg(tense('past', marks), 552, false);
    const places = ['height="4"', 'x="176"', 'class="span"', 'class="link"', 'cx="326"', 'cx="376"', 'class="ref"'].map(s => svg.indexOf(s));
    expect(places.every(p => p > 0)).toBe(true);
    expect([...places].sort((a, b) => a - b)).toEqual(places);
    /* and the same picture when the data is the other way round */
    expect(timelineSvg(tense('past', [...marks].reverse()), 552, false)).toBe(svg);
  });

  it('writes each label once, in full only', () => {
    for(const t of T){
      const labelled = t.marks.flatMap(m => 'label' in m ? [m.label] : []);
      const full = parse(timelineSvg(t, 640, false));
      expect(cls(full, 'lbl').map(l => l.text).sort(), t.id).toEqual([...labelled].sort());
      expect(named(parse(timelineSvg(t, 240, true)), 'text'), t.id).toHaveLength(0);
    }
  });

  it('writes a label over the middle of its mark', () => {
    const tags = parse(timelineSvg(tense('past', [{ k: 'bar', a: 20, b: 60, label: 'bar' }, { k: 'point', x: 80, label: 'point' }]), 552, false));
    expect(cls(tags, 'lbl').map(l => [l.text, num(l, 'x'), l.attrs['text-anchor']])).toEqual([['bar', 226, 'middle'], ['point', 426, 'middle']]);
  });

  it('writes labels on the row asked for: a bar\'s below the axis unless told, the others\' above', () => {
    const y = (m: Mark): number => num(only(cls(parse(timelineSvg(tense('past', [m]), 552, false)), 'lbl')), 'y');
    expect(y({ k: 'point', x: 50, label: 'a' })).toBe(40);
    expect(y({ k: 'point', x: 50, label: 'a', lv: 1 })).toBe(22);
    expect(y({ k: 'point', x: 50, label: 'a', lv: 'b' })).toBe(91);
    expect(y({ k: 'ref', x: 50, label: 'a' })).toBe(40);
    expect(y({ k: 'ref', x: 50, label: 'a', lv: 1 })).toBe(22);
    expect(y({ k: 'band', a: 10, b: 90, label: 'a' })).toBe(40);
    expect(y({ k: 'band', a: 10, b: 90, label: 'a', lv: 'b' })).toBe(91);
    expect(y({ k: 'bar', a: 10, b: 90, label: 'a' })).toBe(91);
    expect(y({ k: 'bar', a: 10, b: 90, label: 'a', lv: 0 })).toBe(40);
  });

  it('writes no label for a mark that has none', () => {
    const marks: Mark[] = [{ k: 'band', a: 5, b: 95 }, { k: 'bar', a: 30, b: 40 }, { k: 'point', x: 70 }, { k: 'ref', x: 80 }, { k: 'link', a: 70, b: 80 },
      { k: 'habit', xs: [10] }, { k: 'span', a: 60, b: 80, fl: 1 }];
    expect(cls(parse(timelineSvg(tense('past', marks), 552, false)), 'lbl')).toHaveLength(0);
  });

  it('keeps a label at the edge inside the picture', () => {
    /* 'finished event' is 14 letters: half its width is taken as 14 × 3.3 + 4 = 50.2 */
    const x = (at: number): number => num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: at, label: 'finished event' }]), 552, false)), 'lbl')), 'x');
    expect(x(0)).toBe(50.2);
    expect(x(100)).toBe(501.8);
    expect(x(50)).toBe(276);
  });

  it('names the ends and the middle of the axis in full: PAST, NOW, FUTURE', () => {
    const caps = cls(parse(timelineSvg(get('past-simple'), 552, false)), 'cap');
    expect(caps.map(c => [c.text, num(c, 'x'), num(c, 'y'), c.attrs['text-anchor']])).toEqual([
      ['PAST', 26, 126, undefined], ['NOW', 276, 126, 'middle'], ['FUTURE', 532, 126, 'end']]);
    expect(cls(parse(timelineSvg(get('past-simple'), 552, false)), 'axis-head')).toHaveLength(1);
  });

  it('has no words and no arrowhead when compact', () => {
    for(const t of T){
      const tags = parse(timelineSvg(t, 240, true));
      expect(named(tags, 'text')).toHaveLength(0);
      expect(cls(tags, 'axis-head')).toHaveLength(0);
      expect(timelineSvg(t, 240, true)).not.toContain('marker-end');
    }
  });

  it('draws each tense with the shapes its marks ask for', () => {
    for(const t of T){
      const tags = parse(timelineSvg(t, 640, false));
      const count = (k: Mark['k']): number => t.marks.filter(m => m.k === k).length;
      const dots = t.marks.reduce((n, m) => n + (m.k === 'habit' ? m.xs.length : m.k === 'point' ? 1 : 0), 0);
      const fades = t.marks.reduce((n, m) => n + (m.k === 'band' ? 6 : m.k === 'bar' ? 3 * ((m.fl ?? 0) + (m.fr ?? 0)) : m.k === 'span' ? 3 * (m.fl ?? 0) : 0), 0);
      expect(cls(tags, 'ring'), `${t.id}: dots`).toHaveLength(dots);
      expect(cls(tags, 'ref'), `${t.id}: rings`).toHaveLength(count('ref'));
      expect(cls(tags, 'link'), `${t.id}: links`).toHaveLength(count('link'));
      expect(cls(tags, 'span'), `${t.id}: spans`).toHaveLength(count('span'));
      expect(named(tags, 'g'), `${t.id}: no group`).toHaveLength(0);
      expect(named(tags, 'rect'), `${t.id}: bars, thin bars and fading ends`).toHaveLength(count('bar') + count('band') + fades);
      /* and all of them in the colour of the tense's time */
      for(const x of tags){
        const c = x.attrs['class'] ?? '';
        if(/^m-/.test(c)) expect(c.split(' ')[0], t.id).toBe(`m-${t.time}`);
      }
      expect(cls(tags, `m-${t.time}`).length, t.id).toBeGreaterThan(0);
    }
  });
});

describe('the twelve, as drawn (.ai/design.md § Drawing vocabularies → Tenses, 2026-12-20)', () => {
  /* what each card's drawing holds: dots (with a habit's small ones), rings, spans, links,
     bars, thin bars, and the pieces of their fading ends */
  const DRAWN: Readonly<Record<string, readonly [number, number, number, number, number, number, number]>> = {
    'past-simple':                [1, 0, 0, 0, 0, 0, 0],
    'past-continuous':            [0, 1, 0, 0, 1, 0, 6],
    'past-perfect':               [1, 1, 1, 1, 0, 0, 3],
    'past-perfect-continuous':    [0, 1, 0, 0, 1, 0, 3],
    'present-simple':             [6, 0, 0, 0, 0, 1, 6],
    'present-continuous':         [0, 1, 0, 0, 1, 0, 6],
    'present-perfect':            [1, 1, 1, 1, 0, 0, 3],
    'present-perfect-continuous': [0, 1, 0, 0, 1, 0, 3],
    'future-simple':              [1, 0, 0, 0, 0, 0, 0],
    'future-continuous':          [0, 1, 0, 0, 1, 0, 6],
    'future-perfect':             [1, 1, 1, 1, 0, 0, 3],
    'future-perfect-continuous':  [0, 1, 0, 0, 1, 0, 3],
  };

  it.each(T.map(t => [t.id, t] as const))('%s', (id, t) => {
    for(const compact of [false, true]){
      const tags = parse(timelineSvg(t, 640, compact));
      const rects = named(tags, 'rect');
      const whole = rects.filter(r => cls([r], 'fade').length === 0);
      expect([
        cls(tags, 'ring').length, cls(tags, 'ref').length, cls(tags, 'span').length, cls(tags, 'link').length,
        whole.filter(r => r.attrs['height'] !== '4').length, whole.filter(r => r.attrs['height'] === '4').length,
        rects.length - whole.length,
      ], `${id}, ${compact ? 'compact' : 'full'}`).toEqual(DRAWN[id]);
    }
  });

  it('has a row for each tense and no other', () => {
    expect(Object.keys(DRAWN)).toEqual(T.map(t => t.id));
  });
});

/* A fading end says the edge is not stated; past the now line it would say the action may
   reach the present. So it never crosses the now line unless its own mark reaches now
   (decided 2026-12-20, 1.2). A mark wholly before now has its later fade cut at the line,
   one wholly after now its earlier fade; one that reaches now is left as it is. */
describe('a fading end and the now line', () => {
  /** The strips' widths on the page, measured in Chromium on 2026-12-20: the overview's at
      320, 390 and 1440 px, the grid's cells narrow and wide, the cards' and the two drawings'
      of "Present perfect or past simple?" at the same window widths. */
  const COMPACT = [140, 210, 544, 168, 194, 204], FULL = [234, 304, 497, 246, 316, 522];

  /** Every fading piece of a mark that lies wholly on one side of now and that crosses the
      now line, as [tense, width, x, right edge]. None is the rule. */
  function crossings(t: Pick<Tense, 'time' | 'marks'>, W: number, compact: boolean): number[][] {
    const tags = parse(timelineSvg(t, W, compact));
    const axis = only(cls(tags, 'axis'));
    const X = (v: number): number => num(axis, 'x1') + v / 100 * (num(axis, 'x2') - num(axis, 'x1'));
    const now = num(only(cls(tags, 'now')), 'x1');
    const pieces = cls(named(tags, 'rect'), 'fade').map(r => [num(r, 'x'), num(r, 'x') + num(r, 'width')]);
    const out: number[][] = [];
    for(const m of t.marks){
      if(m.k !== 'bar' && m.k !== 'band' && m.k !== 'span') continue;
      for(const [x0, x1] of pieces){
        if(x0 === undefined || x1 === undefined) continue;
        if(m.b < 50 && x0 >= X(m.b) - 0.05 && x1 > now) out.push([W, x0, x1]);
        if(m.a > 50 && x1 <= X(m.a) + 0.05 && x0 < now) out.push([W, x0, x1]);
      }
    }
    return out;
  }

  it.each(T.map(t => [t.id, t] as const))('%s: stays on its side of now at every width the page draws it', (_id, t) => {
    for(const W of COMPACT) expect(crossings(t, W, true), `compact at ${W}`).toEqual([]);
    for(const W of FULL) expect(crossings(t, W, false), `full at ${W}`).toEqual([]);
  });

  it('stays on its side of now at any width, for any tense', () => {
    fc.assert(fc.property(fc.integer({ min: 60, max: 3000 }), fc.constantFrom(...T), fc.boolean(), (W, t, compact) => {
      expect(crossings(t, W, compact)).toEqual([]);
    }));
  });

  it('cuts the later fade of a bar wholly before now short of the line: a piece shortened, the rest dropped', () => {
    const pieces = (W: number): number[][] =>
      cls(named(parse(timelineSvg(tense('past', [{ k: 'bar', a: 12, b: 40, fr: 1 }]), W, true)), 'rect'), 'fade').map(r => [num(r, 'x'), num(r, 'width')]);
    /* compact at 140: the axis from 10 to 130, now at 70; the bar ends at 58; the first piece, 61 to 67, stays */
    expect(pieces(140)).toEqual([[61, 6]]);
    /* at 180 the bar ends at 74 and now is at 90: the second piece, from 87, is cut 1 px short of the line, to 2 px */
    expect(pieces(180)).toEqual([[77, 6], [87, 2]]);
    /* at 175 the bar ends at 72 and now is at 87.5: the second piece, from 85, would be cut to 1.5 px, under 2, and is
       left out (1.3: a piece at full strength narrower than 2 px lies across two half-covered pixels) */
    expect(pieces(175)).toEqual([[75, 6]]);
  });

  it('draws no piece narrower than 2 px, at any width, for any tense', () => {
    fc.assert(fc.property(fc.integer({ min: 60, max: 3000 }), fc.constantFrom(...T), fc.boolean(), (W, t, compact) => {
      for(const r of cls(parse(timelineSvg(t, W, compact)), 'fade')) expect(num(r, 'width')).toBeGreaterThanOrEqual(2);
    }));
  });

  it('cuts the earlier fade of a bar wholly after now, and of a thin bar or a span there', () => {
    const pieces = (m: Mark, W: number): number[][] =>
      cls(named(parse(timelineSvg(tense('future', [m]), W, true)), 'rect'), 'fade').map(r => [num(r, 'x'), num(r, 'width')]);
    /* at 140, now at 70: the bar starts at 84.4; its first piece, 75.4 to 81.4, stays; the second, from 71.4, would be
       cut at 71 to 0.4 px and is dropped */
    expect(pieces({ k: 'bar', a: 62, b: 90, fl: 1 }, 140)).toEqual([[75.4, 6]]);
    expect(pieces({ k: 'band', a: 62, b: 90 }, 140).filter(p => (p[0] ?? 0) < 84.4)).toEqual([[75.4, 6]]);
    expect(pieces({ k: 'span', a: 62, b: 90, fl: 1 }, 140)).toEqual([[75.4, 6]]);
  });

  it('leaves alone a mark that reaches now, and a strip wide enough for the whole fade', () => {
    const widths = (m: Mark, W: number, compact: boolean): number[] =>
      cls(named(parse(timelineSvg(tense('present', [m]), W, compact)), 'rect'), 'fade').map(r => num(r, 'width'));
    expect(widths({ k: 'bar', a: 36, b: 64, fl: 1, fr: 1 }, 140, true), 'across now').toEqual([6, 4, 2, 6, 4, 2]);
    expect(widths({ k: 'bar', a: 20, b: 50, fr: 1 }, 140, true), 'up to now: it may go on').toEqual([6, 4, 2]);
    for(const t of T){
      const all = (W: number, compact: boolean): number[] => cls(named(parse(timelineSvg(t, W, compact)), 'rect'), 'fade').map(r => num(r, 'width'));
      for(const [W, compact] of [[544, true], [497, false], [640, false]] as const){
        expect(all(W, compact).every(w => [6, 4, 2].includes(w)), `${t.id} at ${W}`).toBe(true);
      }
    }
  });

  /* the pieces of the fading ends in the overview's strip at 320 px (140 wide), worked out by
     hand: the past continuous keeps one of its three later pieces, the past perfect
     continuous two (the second cut to 2.8 px), the future continuous one of its earlier three;
     the same counts with 1.3's pieces as with 1.2's, so no fade is cut away whole at 320 px */
  it('leaves these pieces in the overview\'s strip on the narrowest phone', () => {
    const fades = (t: Tense): number => cls(named(parse(timelineSvg(t, 140, true)), 'rect'), 'fade').length;
    expect(Object.fromEntries(T.map(t => [t.id, fades(t)]))).toEqual({
      'past-simple': 0, 'past-continuous': 4, 'past-perfect': 3, 'past-perfect-continuous': 2,
      'present-simple': 6, 'present-continuous': 6, 'present-perfect': 3, 'present-perfect-continuous': 3,
      'future-simple': 0, 'future-continuous': 4, 'future-perfect': 3, 'future-perfect-continuous': 3,
    });
    const ppc = cls(named(parse(timelineSvg(get('past-perfect-continuous'), 140, true)), 'rect'), 'fade');
    expect(ppc.map(r => [num(r, 'x'), num(r, 'width')])).toEqual([[56.2, 6], [66.2, 2.8]]);
  });
});

/* A compact strip fills a row of the overview, and keyboard focus on that row is a ring drawn
   inside the row's edge. The span's hairline over a perfect form and the link's curve under it
   keep 2 px clear of that ring, so focus does not run into the marks (the designer's review of
   the build, 2026-12-20, 1.2). The row, the ring and the strokes are read from the page's style. */
describe('a compact strip and the focus ring of its overview row', () => {
  const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
  /** The number the pattern finds in the page's style; the test fails if it is not there. */
  const css = (re: RegExp): number => {
    const m = re.exec(PAGE)?.[1];
    if(m === undefined) throw new Error(`the page's style has no ${re.source}`);
    return Number(m);
  };
  const ROW = css(/\.ov-row\{[^}]*height:(\d+)px/);
  const RING = css(/\.ov-row:focus-visible\{[^}]*outline:(\d+)px/);
  const OFFSET = css(/\.ov-row:focus-visible\{[^}]*outline-offset:(-?\d+)px/);
  const SPAN_STROKE = css(/\.span\{[^}]*stroke-width:([\d.]+)/), LINK_STROKE = css(/\.link\{[^}]*stroke-width:([\d.]+)/);
  /* an outline starts OFFSET px outside the row's edge and grows RING px outwards: with a
     negative offset its inner edge lies -OFFSET px inside the row, and it reaches the edge
     when RING is -OFFSET */
  const INNER = -OFFSET, CLEAR = 2;
  const TOP = INNER + CLEAR, BOTTOM = ROW - INNER - CLEAR;

  /** The numbers of a path's data, by command: M x y, H x, V y, Q cx cy x y. */
  function commands(d: string): [string, number[]][] {
    return [...d.matchAll(/([MHVQ])([^MHVQ]*)/g)].map(m => [m[1] ?? '', (m[2] ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number)]);
  }
  /** The highest point of a span: its hairline and the pieces of its fading end, stroke included. */
  function spanTop(tags: readonly Tag[]): number {
    const ys = cls(tags, 'span').flatMap(p => commands(p.attrs['d'] ?? '').flatMap(([c, n]) => c === 'M' ? [n[1] ?? NaN] : c === 'V' ? [n[0] ?? NaN] : []));
    const pieces = cls(tags, 'span-f').map(r => num(r, 'y'));
    return Math.min(...ys.map(y => y - SPAN_STROKE / 2), ...pieces);
  }
  /** The lowest point of each link's curve, stroke included: a quadratic from y0 to y1 pulled
      towards yc is lowest at its end or where its slope is nil. */
  function linkBottoms(tags: readonly Tag[]): number[] {
    return cls(tags, 'link').map(p => {
      const [m, q] = commands(p.attrs['d'] ?? '');
      const y0 = m?.[1][1] ?? NaN, yc = q?.[1][1] ?? NaN, y1 = q?.[1][3] ?? NaN;
      const at = (t: number): number => (1 - t) ** 2 * y0 + 2 * t * (1 - t) * yc + t ** 2 * y1;
      const turn = y0 - 2 * yc + y1 === 0 ? 0 : (y0 - yc) / (y0 - 2 * yc + y1);
      return Math.max(y0, y1, turn > 0 && turn < 1 ? at(turn) : y0) + LINK_STROKE / 2;
    });
  }

  it('reads a row of 34 px with a 2 px ring inside its edge, and strokes of 1.5 px, from the page', () => {
    expect([ROW, RING, OFFSET, SPAN_STROKE, LINK_STROKE]).toEqual([34, 2, -2, 1.5, 1.5]);
    expect([TOP, BOTTOM]).toEqual([4, 30]);
    /* and the compact strip is as high as the row */
    expect(num(only(named(parse(timelineSvg(get('present-perfect'), 210, true)), 'svg')), 'height')).toBe(ROW);
  });

  it('keeps the span\'s hairline 2 px under the ring\'s top edge and the link\'s curve 2 px over its bottom edge, in every perfect row', () => {
    const perfect = T.filter(t => t.marks.some(m => m.k === 'span' || m.k === 'link'));
    expect(perfect.map(t => t.id)).toEqual(['past-perfect', 'present-perfect', 'future-perfect']);
    for(const t of perfect){
      const tags = parse(timelineSvg(t, 210, true));
      expect([cls(tags, 'span').length, cls(tags, 'link').length], t.id).toEqual([1, 1]);
      /* where they are since the review: the span's stroke top at 4.25, the link's lowest edge at 29.75 */
      expect(spanTop(tags), `${t.id}: the span's top`).toBeGreaterThanOrEqual(4.25);
      expect(linkBottoms(tags).map(b => b <= 29.75), `${t.id}: the link's lowest edge`).toEqual([true]);
    }
  });

  it('keeps them clear of the ring at any width, for any tense', () => {
    fc.assert(fc.property(fc.integer({ min: 60, max: 3000 }), fc.constantFrom(...T), (W, t) => {
      const tags = parse(timelineSvg(t, W, true));
      /* a strip with no span has no top to keep: Infinity */
      expect(spanTop(tags)).toBeGreaterThanOrEqual(TOP);
      for(const b of linkBottoms(tags)) expect(b).toBeLessThanOrEqual(BOTTOM);
    }));
  });

  it('leaves the full drawing as it was: the span 12 above the axis, the link pulled 42 below it', () => {
    expect(only(cls(parse(timelineSvg(tense('present', [{ k: 'span', a: 20, b: 50, fl: 1 }]), 552, false)), 'span')).attrs['d']).toBe('M126 50H276V54');
    expect(only(cls(parse(timelineSvg(tense('past', [{ k: 'link', a: 14, b: 36 }]), 552, false)), 'link')).attrs['d']).toBe('M96 73Q151 104 206 73');
  });
});

describe('the drawing module', () => {
  it('draws the timeline and nothing else: no arrow sketch and no shape icon since 2026-12-19', () => {
    expect(Object.keys(draw).sort()).toEqual(['Z', 'f1', 'timelineSvg']);
  });

  it('points only at the arrowhead the page keeps, #arr, and only from a full timeline\'s link', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 2000 }), fc.constantFrom(...T), fc.boolean(), (W, t, compact) => {
      const refs = [...timelineSvg(t, W, compact).matchAll(/url\(#([^)]*)\)/g)].map(m => m[1]);
      expect(refs).toEqual(compact ? [] : t.marks.filter(m => m.k === 'link').map(() => 'arr'));
    }));
    /* and some tense has a link, so the rule is tried */
    expect(T.some(t => t.marks.some(m => m.k === 'link'))).toBe(true);
  });
});
