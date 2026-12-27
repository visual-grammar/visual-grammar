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

const PAGE = readFileSync(resolve(import.meta.dirname, '../../src/english/tenses.html'), 'utf8');
const STYLE = /<style>([\s\S]*)<\/style>/.exec(PAGE)?.[1] ?? '';

/* ---------- colours ---------- */
type Rgb = readonly [number, number, number];

/** A colour written as #rrggbb; anything else fails the test. */
function hex(text: string): Rgb {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(text.trim());
  if (!m) throw new Error(`not a colour of the form #rrggbb: ${text}`);
  return [parseInt(m[1] ?? '', 16), parseInt(m[2] ?? '', 16), parseInt(m[3] ?? '', 16)];
}
/** A colour written as rgba(r,g,b,a), split into its colour and its alpha. */
function rgba(text: string): { colour: Rgb; alpha: number } {
  const m = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(text.trim());
  if (!m) throw new Error(`not a colour of the form rgba(r,g,b,a): ${text}`);
  return { colour: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: Number(m[4]) };
}
/** A colour laid over another at an alpha, exactly, as a browser composites before it rounds. */
const over = (top: Rgb, alpha: number, under: Rgb): Rgb =>
  [0, 1, 2].map(i => alpha * (top[i] ?? 0) + (1 - alpha) * (under[i] ?? 0)) as unknown as Rgb;

/** An sRGB channel, 0 to 255, made linear (IEC 61966-2-1). WCAG 2 writes 0.03928 for the
    knee; no 8-bit value lies between the two, so for these colours they are the same. */
const linear = (v: number): number => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const luminance = (c: Rgb): number => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
/** WCAG's contrast ratio of two opaque colours. */
function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/* ---------- the page's tokens ---------- */
/** The custom properties declared in the first rule the pattern finds; the test fails if it finds none. */
function declared(re: RegExp): Record<string, string> {
  const body = re.exec(STYLE)?.[1];
  if (body === undefined) throw new Error(`the page's style has no ${re.source}`);
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1] ?? '', (m[2] ?? '').trim()]));
}
const BLOCKS = {
  light: declared(/(?:^|\n):root\{([^}]*)\}/),
  system: declared(/@media \(prefers-color-scheme: dark\)\{\s*:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/),
  chosen: declared(/:root\[data-theme="dark"\]\{([^}]*)\}/),
};

interface Tokens { page: Rgb; surface: Rgb; ink: Rgb; ink2: Rgb; wash: { colour: Rgb; alpha: number }; past: Rgb; present: Rgb; future: Rgb }
function tokens(block: Record<string, string>): Tokens {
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
  { name: 'light', t: tokens(BLOCKS.light) },
  { name: 'dark', t: tokens(BLOCKS.chosen) },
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

describe('the contrast worked out here is the standard\'s', () => {
  it('gives black on white 21, a colour on itself 1, and the grey of 4.5:1 on white where it is known to be', () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast([90, 90, 90], [90, 90, 90])).toBe(1);
    expect(contrast(hex('#767676'), [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(hex('#777777'), [255, 255, 255])).toBeLessThan(4.5);
  });

  it('lays the wash over the surface exactly: 244.02 in light, 38.8 in dark', () => {
    expect(washes(THEMES[0].t)[0]?.map(c => c.toFixed(2))).toEqual(['244.02', '244.02', '244.02']);
    expect(washes(THEMES[1].t)[0]?.map(c => c.toFixed(2))).toEqual(['38.80', '38.80', '38.80']);
  });
});

describe('the page\'s tokens, as this test reads them', () => {
  it('are written once for light and twice for dark, the two dark blocks the same', () => {
    for (const b of Object.values(BLOCKS)) {
      expect(Object.keys(b)).toEqual(expect.arrayContaining(['page', 'surface', 'ink', 'ink-2', 'wash', 'past', 'present', 'future']));
    }
    expect(BLOCKS.system).toEqual(BLOCKS.chosen);
    expect(BLOCKS.light).not.toEqual(BLOCKS.chosen);
  });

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
  /** The widths the drawing tests use, and those the page draws at (tenses-draw.test.ts). */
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
/* The simulation of Machado, Oliveira and Fernandes (2009), at full severity, applied to
   linear sRGB and clamped; the result compared as CIE 1976 ΔE in CIELAB, white D65. About
   10 is told apart side by side; the times are held to 12. */
type Matrix = readonly [Rgb, Rgb, Rgb];
const VISION: Readonly<Record<'normal' | 'protan' | 'deutan' | 'tritan', Matrix>> = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const APART = 12;

/** A colour as seen with this vision, in linear sRGB, clamped to what a screen can show. */
const seen = (c: Rgb, m: Matrix): Rgb => {
  const l = c.map(linear);
  return m.map(row => Math.min(1, Math.max(0, row[0] * (l[0] ?? 0) + row[1] * (l[1] ?? 0) + row[2] * (l[2] ?? 0)))) as unknown as Rgb;
};
/** Linear sRGB in CIELAB, white D65. */
function lab(l: Rgb): Rgb {
  const [r, g, b] = l;
  const X = 0.4124564 * r + 0.3575761 * g + 0.1804375 * b;
  const Y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b;
  const Z = 0.0193339 * r + 0.1191920 * g + 0.9503041 * b;
  const d = 6 / 29;
  const f = (v: number): number => v > d ** 3 ? Math.cbrt(v) : v / (3 * d * d) + 4 / 29;
  const fx = f(X / 0.95047), fy = f(Y), fz = f(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const deltaE = (a: Rgb, b: Rgb): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the simulation and the colour space are as published', () => {
  it('keeps white white and grey grey: every row of every matrix sums to 1', () => {
    for (const [name, m] of Object.entries(VISION)) {
      for (const row of m) expect(row[0] + row[1] + row[2], name).toBeCloseTo(1, 5);
    }
  });

  it('puts white at L 100 with no colour, black at 0, and sRGB red at its known place, L 53.24, a 80.09, b 67.20', () => {
    const at = (c: Rgb): Rgb => lab(seen(c, VISION.normal));
    const [L, a, b] = at([255, 255, 255]);
    expect(L).toBeCloseTo(100, 2);
    expect([Math.abs(a) < 0.01, Math.abs(b) < 0.01]).toEqual([true, true]);
    expect(at([0, 0, 0]).map(v => Math.abs(v) < 1e-9)).toEqual([true, true, true]);
    expect(at([255, 0, 0]).map(v => v.toFixed(2))).toEqual(['53.24', '80.09', '67.20']);
  });});

describe.each(THEMES)('$name: the three times stay apart', ({ t }) => {
  const PAIRS = [['past', 'present'], ['present', 'future'], ['past', 'future']] as const;
  it.each(Object.keys(VISION) as (keyof typeof VISION)[])('%s: each pair by ΔE 12 or more', vision => {
    for (const [a, b] of PAIRS) {
      const d = deltaE(lab(seen(t[a], VISION[vision])), lab(seen(t[b], VISION[vision])));
      expect(d, `${a} and ${b}`).toBeGreaterThanOrEqual(APART);
    }
  });
});
