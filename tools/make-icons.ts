/* Draws the app's icons: a timeline with a dot, a bar and a ring, in the three
   time colours. No dependency: shapes are filled from their distance functions
   and the PNG is written by hand.

   Run: node tools/make-icons.ts        (writes src/assets/icons/) */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

type Rgb = readonly [number, number, number];
/** Distance from a point to a shape's edge: negative inside. */
type Shape = (x: number, y: number) => number;

export const COLORS = {
  ground: [25, 25, 25], axis: [110, 110, 110], past: [244, 114, 48], present: [0, 184, 148], future: [51, 140, 237],
} as const satisfies Record<string, Rgb>;

export function roundedBox(x0: number, y0: number, x1: number, y1: number, r: number): Shape {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
  return (x, y) => {
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  };
}
export function disc(cx: number, cy: number, r: number): Shape {
  return (x, y) => Math.hypot(x - cx, y - cy) - r;
}
export function ring(cx: number, cy: number, r: number, width: number): Shape {
  return (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - (r - width / 2)) - width / 2;
}

export interface Icon { size: number; rgba: Uint8Array }

/** One icon. `pad` is the margin around the drawing as a share of the size;
    `rounded` rounds the ground's corners and leaves them transparent. */
export function drawIcon(size: number, pad: number, rounded: boolean): Icon {
  const p = size * pad, w = size - 2 * p, cy = size / 2;
  const X = (v: number): number => p + v * w;
  const lw = w * 0.035, bh = w * 0.17;
  const layers: [Shape, Rgb][] = [
    [rounded ? roundedBox(0, 0, size, size, size * 0.22) : () => -1, COLORS.ground],
    [roundedBox(X(0), cy - lw / 2, X(1), cy + lw / 2, lw / 2), COLORS.axis],
    [disc(X(0.16), cy, w * 0.095), COLORS.past],                                    // past: a dot
    [roundedBox(X(0.36), cy - bh / 2, X(0.66), cy + bh / 2, bh * 0.32), COLORS.present],   // present: a bar
    [disc(X(0.86), cy, w * 0.085), COLORS.ground],
    [ring(X(0.86), cy, w * 0.085, w * 0.04), COLORS.future],                        // future: a ring
  ];
  const N = 4;                                           // samples per pixel, each way
  const rgba = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < N; sy++) {
        for (let sx = 0; sx < N; sx++) {
          const px = x + (sx + 0.5) / N, py = y + (sy + 0.5) / N;
          let top: Rgb | null = null;
          for (const [shape, color] of layers) if (shape(px, py) <= 0) top = color;
          if (top) { r += top[0]; g += top[1]; b += top[2]; a++; }
        }
      }
      const i = (y * size + x) * 4;
      if (a) { rgba[i] = Math.round(r / a); rgba[i + 1] = Math.round(g / a); rgba[i + 2] = Math.round(b / a); }
      rgba[i + 3] = Math.round(255 * a / (N * N));
    }
  }
  return { size, rgba };
}

export function encodePng({ size, rgba }: Icon): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 6, 0, 0, 0], 8);                          // 8 bits, RGBA
  const rows = Buffer.alloc(size * (size * 4 + 1));      // each row starts with filter 0
  for (let y = 0; y < size; y++) rows.set(rgba.subarray(y * size * 4, (y + 1) * size * 4), y * (size * 4 + 1) + 1);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** The files the site needs, by name. */
export const ICON_FILES: Readonly<Record<string, readonly [size: number, pad: number, rounded: boolean]>> = {
  'icon-192.png': [192, 0.17, true],
  'icon-512.png': [512, 0.17, true],
  'icon-maskable-512.png': [512, 0.24, false],
  'apple-touch-icon.png': [180, 0.17, false],
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'icons');
  mkdirSync(out, { recursive: true });
  for (const [name, [size, pad, rounded]] of Object.entries(ICON_FILES)) {
    writeFileSync(join(out, name), encodePng(drawIcon(size, pad, rounded)));
  }
  console.log(`wrote ${Object.keys(ICON_FILES).length} icons to src/assets/icons/`);
}
