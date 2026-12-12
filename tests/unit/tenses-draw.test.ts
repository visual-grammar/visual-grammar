/* The drawings of english/tenses.html, as text: the timeline, the arrow
   sketch and the small icon of a shape. */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { T, tenseById } from '../../src/english/tenses/data.ts';
import type { Mark, Sketch, Tense, Time } from '../../src/english/tenses/data.ts';
import { REF, SKPOS, Z, f1, iconSvg, sketchSvg, timelineSvg } from '../../src/english/tenses/draw.ts';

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
      if(['class', 'aria-hidden', 'marker-end', 'fill', 'text-anchor', 'style'].includes(k)) continue;
      expect(v, `${t.name} ${k}="${v}"`).toMatch(k === 'd' || k === 'points' || k === 'viewBox'
        ? /^[MQlvz\d\s.,-]+$/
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

  it('paints a point as a ring-edged dot in the colour of its time; a big one is 2 px wider', () => {
    const p = only(cls(parse(timelineSvg(tense('future', [{ k: 'point', x: 50 }]), 552, false)), 'ring'));
    expect(p.name).toBe('circle');
    expect(p.attrs).toEqual({ class: 'm-future ring', cx: '276', cy: '62', r: '7' });
    expect(num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: 50, big: 1 }]), 552, false)), 'ring')), 'r')).toBe(9);
    expect(num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: 50 }]), 220, true)), 'ring')), 'r')).toBe(5.5);
    expect(num(only(cls(parse(timelineSvg(tense('past', [{ k: 'point', x: 50, big: 1 }]), 220, true)), 'ring')), 'r')).toBe(7.5);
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

  it('fades the end of a bar in three pieces, each fainter and further out', () => {
    const right = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fr: 1 }]), 552, false)), 'rect');
    expect(right).toHaveLength(4);
    /* the bar ends at 276: pieces of 7, 5 and 3 px with 3 px between them */
    expect(right.slice(1).map(r => [num(r, 'x'), num(r, 'width'), r.attrs['opacity']])).toEqual([[279, 7, '0.55'], [289, 5, '0.34'], [297, 3, '0.18']]);
    const left = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fl: 1 }]), 552, false)), 'rect');
    /* the bar starts at 126: the pieces lie to its left, mirrored */
    expect(left.slice(1).map(r => [num(r, 'x'), num(r, 'width'), r.attrs['opacity']])).toEqual([[116, 7, '0.55'], [108, 5, '0.34'], [102, 3, '0.18']]);
    const both = named(parse(timelineSvg(tense('present', [{ k: 'bar', a: 20, b: 50, fl: 1, fr: 1 }]), 552, false)), 'rect');
    expect(both).toHaveLength(7);
    for(const r of both.slice(1)) expect(r.attrs).toMatchObject({ class: 'm-present', y: '55', height: '14', rx: '2' });
  });

  it('paints a band as a faint bar that fades at both ends', () => {
    const tags = parse(timelineSvg(tense('present', [{ k: 'band', a: 6, b: 94 }]), 552, false));
    expect(only(named(tags, 'g')).attrs).toEqual({ opacity: '.38' });
    const rects = named(tags, 'rect');
    expect(rects).toHaveLength(7);
    expect(rects[0]?.attrs).toEqual({ class: 'm-present', x: '56', y: '55', width: '440', height: '14', rx: '4' });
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
    expect(compact.attrs).toEqual({ class: 'link', d: 'M38 23Q60 41 82 23' });
  });

  it('paints the kinds in one order whatever order the data gives them in: band, bar, link, habit, point, ref', () => {
    expect(Object.entries(Z).sort((a, b) => a[1] - b[1]).map(e => e[0])).toEqual(['band', 'bar', 'link', 'habit', 'point', 'ref']);
    const marks: Mark[] = [
      { k: 'ref', x: 80 }, { k: 'point', x: 70 }, { k: 'habit', xs: [60] }, { k: 'link', a: 10, b: 80 }, { k: 'bar', a: 30, b: 40 }, { k: 'band', a: 5, b: 95 }];
    const svg = timelineSvg(tense('past', marks), 552, false);
    const places = ['<g opacity', 'x="176"', 'class="link"', 'cx="326"', 'cx="376"', 'class="ref"'].map(s => svg.indexOf(s));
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
    const marks: Mark[] = [{ k: 'band', a: 5, b: 95 }, { k: 'bar', a: 30, b: 40 }, { k: 'point', x: 70 }, { k: 'ref', x: 80 }, { k: 'link', a: 70, b: 80 }, { k: 'habit', xs: [10] }];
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
      const fades = t.marks.reduce((n, m) => n + (m.k === 'band' ? 6 : m.k === 'bar' ? 3 * ((m.fl ?? 0) + (m.fr ?? 0)) : 0), 0);
      expect(cls(tags, 'ring'), `${t.id}: dots`).toHaveLength(dots);
      expect(cls(tags, 'ref'), `${t.id}: rings`).toHaveLength(count('ref'));
      expect(cls(tags, 'link'), `${t.id}: links`).toHaveLength(count('link'));
      expect(named(tags, 'g'), `${t.id}: bands`).toHaveLength(count('band'));
      expect(named(tags, 'rect'), `${t.id}: bars and fading ends`).toHaveLength(count('bar') + count('band') + fades);
      /* and all of them in the colour of the tense's time */
      for(const x of tags){
        const c = x.attrs['class'] ?? '';
        if(/^m-/.test(c)) expect(c.split(' ')[0], t.id).toBe(`m-${t.time}`);
      }
      expect(cls(tags, `m-${t.time}`).length, t.id).toBeGreaterThan(0);
    }
  });
});

describe('the arrow sketch', () => {
  const sketch = (time: Time, sk: Sketch): { time: Time; sk: Sketch } => ({ time, sk });
  const mark = (tags: readonly Tag[]): Tag[] => {
    const at = tags.findIndex(t => t.name === 'g');
    return tags.slice(at + 1).filter(t => t.name !== 'text');
  };

  it('is well formed for every tense at any width', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 2000 }), fc.constantFrom(...T), (W, t) => {
      const tags = parse(sketchSvg(t, W));
      expectNumbersAreNumbers(tags);
      expect(only(named(tags, 'svg')).attrs).toEqual({ width: String(W), height: W >= 124 ? '78' : '62', viewBox: `0 0 ${W} ${W >= 124 ? 78 : 62}`, 'aria-hidden': 'true' });
    }));
  });

  it('marks past, now and future on its line, and scales them with the width', () => {
    const ticks = (W: number): number[] => cls(parse(sketchSvg(get('past-simple'), W)), 'sk-tick').map(t => num(t, 'x1'));
    /* a place at v of 100 sits at 8 + v × (W − 24) / 100 */
    expect(ticks(224)).toEqual([48, 112, 176]);
    expect(ticks(424)).toEqual([88, 216, 344]);
    expect(SKPOS).toEqual({ B: 4, P: 20, M: 36, N: 52, F: 84 });
    expect(REF).toEqual({ past: 'P', present: 'N', future: 'F' });
    const axis = only(cls(parse(sketchSvg(get('past-simple'), 224)), 'sk-axis'));
    expect([num(axis, 'x1'), num(axis, 'x2'), num(axis, 'y1')]).toEqual([4, 210, 50]);
    expect(cls(parse(sketchSvg(get('past-simple'), 224)), 'sk-head')).toHaveLength(1);
  });

  it('draws "down" as a straight arrow onto the line at the tense\'s moment', () => {
    const tags = parse(sketchSvg(sketch('present', { k: 'down', t: 'N' }), 224));
    expect(only(named(tags, 'g')).attrs).toEqual({ class: 'sk-m t-present' });
    expect(mark(tags).map(t => [t.name, t.attrs])).toEqual([
      ['line', { x1: '112', y1: '8', x2: '112', y2: '44', 'marker-end': 'url(#ah-present)' }]]);
  });

  it('draws "v" as a V whose point is on the moment, wider on a wider sketch but within 14–30 px', () => {
    const v = (W: number): string | undefined => only(mark(parse(sketchSvg(sketch('past', { k: 'v', t: 'P' }), W)))).attrs['points'];
    expect(v(224)).toBe('27.8,18 48,47 68.2,8');     /* 9% of 224 = 20.2 */
    expect(v(100)).toBe('9.2,18 23.2,47 37.2,8');    /* never under 14 */
    expect(v(424)).toBe('58,18 88,47 118,8');        /* never over 30 */
    const tag = only(mark(parse(sketchSvg(sketch('past', { k: 'v', t: 'P' }), 224))));
    expect([tag.name, tag.attrs['marker-end']]).toEqual(['polyline', 'url(#ah-past)']);
  });

  it('draws "diag" as a slope from the earlier place down to the moment', () => {
    const tags = parse(sketchSvg(sketch('future', { k: 'diag', a: 'N', b: 'F' }), 224));
    expect(mark(tags).map(t => [t.name, t.attrs])).toEqual([
      ['line', { x1: '112', y1: '8', x2: '176', y2: '45', 'marker-end': 'url(#ah-future)' }]]);
  });

  it('draws "wedge" as a hatched triangle that grows up to the moment, with no arrowhead', () => {
    const tags = parse(sketchSvg(sketch('past', { k: 'wedge', a: 'B', b: 'P' }), 224));
    expect(mark(tags).map(t => [t.name, t.attrs])).toEqual([
      ['polygon', { class: 'wedge-bg', points: '16,12 16,50 48,50' }],
      ['polygon', { class: 'wedge', points: '16,12 16,50 48,50', fill: 'url(#hatch-past)' }]]);
    expect(sketchSvg(sketch('past', { k: 'wedge', a: 'B', b: 'P' }), 224)).not.toContain('marker-end');
  });

  it('draws every tense with the shape of its sketch, in the colour of its time', () => {
    const shape: Record<Sketch['k'], string[]> = { down: ['line'], v: ['polyline'], diag: ['line'], wedge: ['polygon', 'polygon'] };
    for(const t of T){
      const tags = parse(sketchSvg(t, 200));
      expect(mark(tags).map(x => x.name), t.id).toEqual(shape[t.sk.k]);
      expect(only(named(tags, 'g')).attrs['class'], t.id).toBe(`sk-m t-${t.time}`);
    }
  });

  it('has no words under 124 px', () => {
    for(const t of T) expect(named(parse(sketchSvg(t, 123)), 'text'), t.id).toHaveLength(0);
  });

  it('names only the tense\'s own time from 124 px, in small letters', () => {
    for(const t of T){
      const words = named(parse(sketchSvg(t, 124)), 'text');
      expect(words.map(w => [w.text, w.attrs['class'], w.attrs['font-size']]), t.id).toEqual([[t.time, 'sk-lbl on', '10']]);
      expect(named(parse(sketchSvg(t, 179)), 'text'), t.id).toHaveLength(1);
    }
  });

  it('names all three times from 180 px, with the tense\'s own marked', () => {
    for(const t of T){
      const words = named(parse(sketchSvg(t, 180)), 'text');
      expect(words.map(w => w.text), t.id).toEqual(['past', 'present', 'future']);
      expect(words.map(w => w.attrs['class']), t.id).toEqual(['past', 'present', 'future'].map(w => w === t.time ? 'sk-lbl on' : 'sk-lbl'));
      for(const w of words){
        expect(w.attrs['font-size']).toBeUndefined();
        expect(w.attrs).toMatchObject({ y: '71', 'text-anchor': 'middle' });
      }
    }
  });

  it('writes each word under its tick', () => {
    const tags = parse(sketchSvg(get('present-simple'), 224));
    expect(named(tags, 'text').map(w => num(w, 'x'))).toEqual(cls(tags, 'sk-tick').map(t => num(t, 'x1')));
  });
});

describe('the icon of a shape', () => {
  it('is a 40 × 22 picture, well formed, for each of the four shapes', () => {
    for(const k of ['down', 'v', 'diag', 'wedge'] as const){
      const tags = parse(iconSvg(k));
      expect(tags[0]?.attrs).toEqual({ class: 'ico', width: '40', height: '22', viewBox: '0 0 40 22', 'aria-hidden': 'true' });
      expect(tags.map(t => t.name).slice(0, 3)).toEqual(['svg', 'line', 'g']);
      expect(tags).toHaveLength(4);
    }
  });

  it('draws the shape asked for, in ink', () => {
    const shape = (k: Sketch['k']): Tag => only(parse(iconSvg(k)).slice(3));
    expect([shape('down').name, shape('down').attrs['marker-end']]).toEqual(['line', 'url(#ah-ink)']);
    expect([shape('v').name, shape('v').attrs['points']]).toEqual(['polyline', '11,6 20,15 29,2']);
    expect([shape('diag').name, shape('diag').attrs['x2']]).toEqual(['line', '28']);
    expect([shape('wedge').name, shape('wedge').attrs['fill']]).toEqual(['polygon', 'url(#hatch-ink)']);
    expect(new Set((['down', 'v', 'diag', 'wedge'] as const).map(iconSvg)).size).toBe(4);
  });
});
