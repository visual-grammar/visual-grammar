/* Colour, worked out as the standards do, for the tests that hold a page's colours:
   WCAG 2's contrast, and how far two colours stand apart under colour blindness.
   tests/unit/colour.test.ts holds these formulas to answers known from elsewhere. */
export type Rgb = readonly [number, number, number];
export type Matrix = readonly [Rgb, Rgb, Rgb];

/** A colour written as #rrggbb; anything else fails the test. */
export function hex(text: string | undefined): Rgb {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((text ?? '').trim());
  if (!m) throw new Error(`not a colour of the form #rrggbb: ${text ?? 'none'}`);
  return [parseInt(m[1] ?? '', 16), parseInt(m[2] ?? '', 16), parseInt(m[3] ?? '', 16)];
}
/** A colour written as rgba(r,g,b,a), split into its colour and its alpha. */
export function rgba(text: string | undefined): { colour: Rgb; alpha: number } {
  const m = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec((text ?? '').trim());
  if (!m) throw new Error(`not a colour of the form rgba(r,g,b,a): ${text ?? 'none'}`);
  return { colour: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: Number(m[4]) };
}
/** A colour laid over another at an alpha, exactly, as a browser composites before it rounds. */
export const over = (top: Rgb, alpha: number, under: Rgb): Rgb =>
  [0, 1, 2].map(i => alpha * (top[i] ?? 0) + (1 - alpha) * (under[i] ?? 0)) as unknown as Rgb;

/** An sRGB channel, 0 to 255, made linear (IEC 61966-2-1). WCAG 2 writes 0.03928 for the
    knee; no 8-bit value lies between the two, so for these colours they are the same. */
export const linear = (v: number): number => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const luminance = (c: Rgb): number => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
/** WCAG's contrast ratio of two opaque colours. */
export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** The simulation of Machado, Oliveira and Fernandes (2009), at full severity. */
export const VISION: Readonly<Record<'normal' | 'protan' | 'deutan' | 'tritan', Matrix>> = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
export type Vision = keyof typeof VISION;
export const VISIONS = Object.keys(VISION) as Vision[];

/** A colour as seen with this vision, clamped to what a screen can show, in CIELAB, white D65. */
export function lab(c: Rgb, vision: Vision): Rgb {
  const l = c.map(linear) as unknown as Rgb;
  const [r, g, b] = VISION[vision].map(row => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2]))) as unknown as Rgb;
  const d = 6 / 29;
  const f = (v: number): number => v > d ** 3 ? Math.cbrt(v) : v / (3 * d * d) + 4 / 29;
  const fx = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const fy = f(0.2126729 * r + 0.7151522 * g + 0.0721750 * b);
  const fz = f((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
/** How far two colours stand apart under this vision, as CIE 1976 ΔE. About 10 is told apart side by side. */
export function apart(a: Rgb, b: Rgb, vision: Vision): number {
  const p = lab(a, vision), q = lab(b, vision);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
