/* The text on a tone is white, and its secondary text is white at 72%
   (src/shell/css.ts). A tone is a gradient, which the accessibility rules run
   in a browser cannot measure, so the contrast is worked out here, against
   every colour a tone's gradient passes through. */
import { describe, expect, it } from 'vitest';
import { SHELL_CSS } from '../../src/shell/css.ts';
import { TONES } from '../../src/shell/look.ts';

type Rgb = [number, number, number];

const hex = (h: string): Rgb => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const over = (top: Rgb, alpha: number, under: Rgb): Rgb => top.map((c, i) => alpha * c + (1 - alpha) * under[i]!) as Rgb;
const luminance = (c: Rgb): number => {
  const [r, g, b] = c.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

/** Every colour a tone can put behind text: its base, each solid stop, and each glow laid over each of those. */
function grounds(tone: { color?: string; image?: string }): Rgb[] {
  const solid = [tone.color ?? '', ...(tone.image?.match(/#[0-9a-f]{6}/gi) ?? [])].filter(Boolean).map(hex);
  const glows = [...(tone.image?.matchAll(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g) ?? [])]
    .map(m => ({ c: [Number(m[1]), Number(m[2]), Number(m[3])] as Rgb, a: Number(m[4]) }));
  return [...solid, ...glows.flatMap(g => solid.map(s => over(g.c, g.a, s)))];
}

const WHITE: Rgb = [255, 255, 255];
const AA = 4.5;

describe('the contrast worked out by hand is the standard\'s', () => {
  it('gives black on white 21, and a colour on itself 1', () => {
    expect(contrast([0, 0, 0], WHITE)).toBeCloseTo(21, 5);
    expect(contrast([90, 90, 90], [90, 90, 90])).toBe(1);
    expect(contrast(hex('#767676'), WHITE)).toBeGreaterThanOrEqual(AA);
    expect(contrast(hex('#777777'), WHITE)).toBeLessThan(AA);
  });
});

describe('text on a tone', () => {
  it('is styled the way this test assumes', () => {
    expect(SHELL_CSS).toContain(':host([data-tone]){--c-ink:#ffffff;--c-ink-2:rgba(255,255,255,.72);');
  });

  it.each(tones.map(t => [t.name, t] as const))('%s: white text reads on every part of it', (_name, tone) => {
    for (const g of grounds(tone)) expect(contrast(WHITE, g), g.join(',')).toBeGreaterThanOrEqual(AA);
  });

  it.each(tones.map(t => [t.name, t] as const))('%s: secondary text reads on every part of it', (_name, tone) => {
    for (const g of grounds(tone)) expect(contrast(over(WHITE, 0.72, g), g), g.join(',')).toBeGreaterThanOrEqual(AA);
  });

  it.each(tones.map(t => [t.name, t] as const))('%s: the current row, washed with white at 12%%, still carries white text', (_name, tone) => {
    for (const g of grounds(tone)) expect(contrast(WHITE, over(WHITE, 0.12, g)), g.join(',')).toBeGreaterThanOrEqual(AA);
  });
});

/* the plain chrome is the page's own colour (css.ts) */
const themes = [
  { name: 'light', page: '#f9f9f9', surface: '#ffffff', ink: '#191919', ink2: '#666666' },
  { name: 'dark', page: '#0b0b0b', surface: '#191919', ink: '#efefef', ink2: '#9c9c9c' },
];
const tones = TONES.filter(t => t.id !== '');

describe('text on the plain chrome and the page', () => {
  it('is styled the way this test assumes', () => {
    for (const t of themes) expect(SHELL_CSS).toContain(`--page:${t.page};--surface:${t.surface};--ink:${t.ink};--ink-2:${t.ink2};`);
  });

  it.each(themes)('$name: ink and secondary ink read on the page and on a surface', t => {
    for (const ground of [t.page, t.surface]) {
      expect(contrast(hex(t.ink), hex(ground))).toBeGreaterThanOrEqual(7);
      expect(contrast(hex(t.ink2), hex(ground)), `${t.ink2} on ${ground}`).toBeGreaterThanOrEqual(AA);
    }
  });
});

/* The path's slashes are a mark, hidden from a screen reader: 3:1, the floor for marks.
   At 55% they measured 2.13:1 on Plain light (0.23). */
describe('the slashes of the path in the bar', () => {
  const MARK = 3;

  it('are styled the way this test assumes', () => {
    expect(SHELL_CSS).toContain('.crumbs{display:flex;align-items:center;gap:7px;min-width:0;white-space:nowrap;color:var(--c-ink-2)}');
    expect(SHELL_CSS).toContain('.crumbs .sep{opacity:.8}');
  });

  it.each(themes)('$name: secondary ink at 80% reads on the plain chrome', t => {
    expect(contrast(over(hex(t.ink2), 0.8, hex(t.page)), hex(t.page))).toBeGreaterThanOrEqual(MARK);
  });

  it.each(tones.map(t => [t.name, t] as const))('%s: secondary white, dimmed again for the slashes, reads on every part of it', (_name, tone) => {
    for (const g of grounds(tone)) expect(contrast(over(WHITE, 0.72 * 0.8, g), g), g.join(',')).toBeGreaterThanOrEqual(MARK);
  });

  it('did not at 55%, on Plain light, which is why it changed', () => {
    expect(contrast(over(hex('#666666'), 0.55, hex('#f9f9f9')), hex('#f9f9f9'))).toBeLessThan(MARK);
  });
});
