/* The contrast of the tenses page's marks (design.md § Drawing vocabularies → Tenses →
   Contrast, 1.3). Every mark is held to 3:1 against what it lies on: the surface, the page,
   and the wash of a hovered or focused row or cell. The colours are read from the page's
   own style, in both themes, and the contrast is worked out with the WCAG formula; and
   since colour never carries a time alone but still helps, the three times are held apart
   under the three kinds of colour blindness as well.

   The marks hold 3:1 only at full strength, so no mark the drawing code makes, and no
   legend icon, has an opacity: a fading end says "not stated" by its broken shape. */
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { T } from '../../src/english/tenses/data.ts';
import type { Time } from '../../src/english/tenses/data.ts';
import { timelineSvg } from '../../src/english/tenses/draw.ts';
import { VISIONS, apart, contrast, hex, over, rgba, type Rgb } from '../helpers/colour.ts';
import { TOKENS, styleOf } from '../helpers/topic.ts';

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
const STYLE = styleOf('english/tenses.html');

/* ---------- the page's tokens ---------- */
interface Tokens { page: Rgb; surface: Rgb; ink: Rgb; ink2: Rgb; wash: { colour: Rgb; alpha: number }; past: Rgb; present: Rgb; future: Rgb }
function tokens(block: Readonly<Record<string, string>>): Tokens {
  const get = (name: string): string => {
    const v = block[name];
    if (v === undefined) throw new Error(`no --${name} in the block`);
    return v;
  };
  return {
    page: hex(get('page')), surface: hex(get('surface')), ink: hex(get('ink')), ink2: hex(get('ink-2')),
    wash: rgba(get('wash')), past: hex(get('past')), present: hex(get('present')), future: hex(get('future')),
  };
}
const THEMES = [
  { name: 'light', t: tokens(TOKENS.light) },
  { name: 'dark', t: tokens(TOKENS.chosen) },
] as const;
const TIMES: readonly Time[] = ['past', 'present', 'future'];
const MARK = 3;

/** The wash of a hovered row or cell over the surface: exact, and with each channel rounded
    down and up, as an engine may store it. The lowest contrast of the three counts. */
const washes = (t: Tokens): Rgb[] => {
  const exact = over(t.wash.colour, t.wash.alpha, t.surface);
  return [exact, exact.map(Math.floor) as unknown as Rgb, exact.map(Math.ceil) as unknown as Rgb];
};
const onWash = (c: Rgb, t: Tokens): number => Math.min(...washes(t).map(w => contrast(c, w)));

describe('the wash, as this test works it out', () => {
  it('lays the wash over the surface exactly: 244.02 in light, 38.8 in dark', () => {
    expect(washes(THEMES[0].t)[0]?.map(c => c.toFixed(2))).toEqual(['244.02', '244.02', '244.02']);
    expect(washes(THEMES[1].t)[0]?.map(c => c.toFixed(2))).toEqual(['38.80', '38.80', '38.80']);
  });
});

describe('the page\'s tokens, as this test reads them', () => {
  it('colour the marks, the swatches and the washes the way this test assumes', () => {
    /* the marks, in their time's colour; the span, the link and the now line in --ink-2 */
    expect(STYLE).toContain('.m-past{fill:var(--past)} .m-present{fill:var(--present)} .m-future{fill:var(--future)}');
    expect(STYLE).toContain('.t-past{--c:var(--past)} .t-present{--c:var(--present)} .t-future{--c:var(--future)}');
    expect(STYLE).toMatch(/\.sw\{[^}]*background:var\(--c\)/);
    for (const rule of [/\.now\{[^}]*stroke:var\(--ink-2\)/, /\.link\{[^}]*stroke:var\(--ink-2\)/, /\.span\{[^}]*stroke:var\(--ink-2\)/, /\.span-f\{fill:var\(--ink-2\)\}/]) {
      expect(STYLE).toMatch(rule);
    }
    /* a hovered or focused row of the overview, and a hovered cell of the grid, take the wash */
    expect(STYLE).toContain('.ov-row:hover,.ov-row:focus-visible{background:var(--wash)}');
    expect(STYLE).toContain('.mx td a:hover{background:var(--wash)}');
    /* the pressed filter: filled with ink, its time's swatch ringed in the surface */
    expect(STYLE).toContain('.filters button[aria-pressed="true"]{background:var(--ink);color:var(--surface);border-color:var(--ink)}');
    expect(STYLE).toContain('.filters button[aria-pressed="true"] .sw{box-shadow:0 0 0 2px var(--surface)}');
  });
});

describe.each(THEMES)('$name: a time\'s colour, a mark held to 3:1', ({ t }) => {
  it.each(TIMES)('%s, on the surface, on the page, and on the wash of a hovered row', time => {
    const c = t[time];
    expect(contrast(c, t.surface), 'on the surface').toBeGreaterThanOrEqual(MARK);
    expect(contrast(c, t.page), 'on the page').toBeGreaterThanOrEqual(MARK);
    expect(onWash(c, t), 'on the wash').toBeGreaterThanOrEqual(MARK);
  });

  /* in dark the swatches met the pale --ink fill at 2.63 to 2.99 (1.3); ringed in the
     surface, a swatch meets the ring and the ring meets the fill */
  it.each(TIMES)('%s, as a swatch on the pressed filter: against its ring of surface, and the ring against the ink fill', time => {
    expect(contrast(t[time], t.surface), 'the swatch against the ring').toBeGreaterThanOrEqual(MARK);
    expect(contrast(t.surface, t.ink), 'the ring against the fill').toBeGreaterThanOrEqual(MARK);
  });

  it('--ink-2, the span, the link and the now line, on the surface and on the wash', () => {
    expect(contrast(t.ink2, t.surface)).toBeGreaterThanOrEqual(MARK);
    expect(onWash(t.ink2, t)).toBeGreaterThanOrEqual(MARK);
  });
});

describe('the light time colours before 1.3', () => {
  it('fell under 3:1 on the wash, past #f47230 and present #00b894, which is why they changed', () => {
    const light = THEMES[0].t;
    expect(onWash(hex('#f47230'), light)).toBeLessThan(MARK);
    expect(onWash(hex('#00b894'), light)).toBeLessThan(MARK);
  });
});

/* A faded piece is fainter than its mark, and in light the past and the present reach only a
   little over 3:1 at full strength: no faded piece of theirs could reach it. */
describe('no mark has an opacity', () => {
  /** The widths the drawing tests use, and those the page draws at (english-tenses-draw.test.ts). */
  const WIDTHS = [61, 120, 140, 168, 175, 180, 194, 204, 210, 220, 234, 240, 246, 304, 316, 333, 497, 522, 544, 552, 560, 640, 900, 1052, 1400];

  it('in any tense\'s drawing, full or compact, at every width the tests use', () => {
    for (const t of T) {
      for (const compact of [false, true]) {
        for (const W of WIDTHS) expect(timelineSvg(t, W, compact), `${t.id}, ${compact ? 'compact' : 'full'}, at ${W}`).not.toMatch(/opacity/);
      }
    }
  });

  it('in any tense\'s drawing, at any width', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 4000 }), fc.constantFrom(...T), fc.boolean(), (W, t, compact) => {
      expect(timelineSvg(t, W, compact)).not.toMatch(/opacity/);
    }));
  });

  it('in the legend\'s icons', () => {
    const legend = /<div class="legend">([\s\S]*?)<\/div>\s*<div class="keys">/.exec(PAGE)?.[1];
    if (legend === undefined) throw new Error('the page has no legend before its keys');
    expect(legend.match(/<svg\b/g)).toHaveLength(8);
    expect(legend).not.toMatch(/opacity/);
  });
});

/* ---------- the three times under colour blindness ---------- */
/* As CIE 1976 ΔE in CIELAB. About 10 is told apart side by side; the times are held to 12. */
const APART = 12;

describe.each(THEMES)('$name: the three times stay apart', ({ t }) => {
  const PAIRS = [['past', 'present'], ['present', 'future'], ['past', 'future']] as const;
  it.each(VISIONS)('%s: each pair by ΔE 12 or more', vision => {
    for (const [a, b] of PAIRS) expect(apart(t[a], t[b], vision), `${a} and ${b}`).toBeGreaterThanOrEqual(APART);
  });
});
