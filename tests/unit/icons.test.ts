import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { COLORS, ICON_FILES, disc, drawIcon, encodePng, ring, roundedBox } from '../../tools/make-icons.ts';
import { SRC } from '../helpers/repo.ts';

/* A 512 px icon takes about 2 s to draw under the coverage run, alone; beside
   the other test files it once passed the default 5 s (0.35). Drawing at full
   size is the point of these tests, so they get the time instead. */
const FULL_SIZE_MS = 30_000;

const pixel = (icon: { size: number; rgba: Uint8Array }, x: number, y: number): number[] =>
  [...icon.rgba.subarray((Math.round(y) * icon.size + Math.round(x)) * 4, (Math.round(y) * icon.size + Math.round(x)) * 4 + 4)];

describe('the shapes', () => {
  it('measure the distance to their edge, negative inside', () => {
    expect(disc(10, 10, 4)(10, 10)).toBe(-4);
    expect(disc(10, 10, 4)(14, 10)).toBe(0);
    expect(disc(10, 10, 4)(20, 10)).toBe(6);
    const box = roundedBox(0, 0, 20, 10, 2);
    expect(box(10, 5)).toBeLessThan(0);
    expect(box(10, 0)).toBeCloseTo(0);
    expect(box(0, 0)).toBeGreaterThan(0);
    expect(box(30, 5)).toBe(10);
    const r = ring(0, 0, 10, 2);
    expect(r(9, 0)).toBe(-1);
    expect(r(0, 0)).toBeGreaterThan(0);
    expect(r(12, 0)).toBeGreaterThan(0);
  });
});

describe('the icon', () => {
  const icon = drawIcon(192, 0.17, true);
  const pad = 192 * 0.17, w = 192 - 2 * pad, at = (v: number): number => pad + v * w;

  it('has clear corners when rounded and a full ground when not', () => {
    expect(pixel(icon, 0, 0)[3]).toBe(0);
    expect(pixel(icon, 191, 191)[3]).toBe(0);
    expect(pixel(icon, 96, 20)).toEqual([...COLORS.ground, 255]);
    const square = drawIcon(180, 0.17, false);
    expect(pixel(square, 0, 0)).toEqual([...COLORS.ground, 255]);
    expect(square.rgba.filter((_, i) => i % 4 === 3).every(a => a === 255)).toBe(true);
  });

  it('draws a dot for the past, a bar for the present and a ring for the future, on one axis', () => {
    expect(pixel(icon, at(0.16), 96)).toEqual([...COLORS.past, 255]);
    expect(pixel(icon, at(0.5), 96)).toEqual([...COLORS.present, 255]);
    expect(pixel(icon, at(0.5), 96 - w * 0.07)).toEqual([...COLORS.present, 255]);
    expect(pixel(icon, at(0.86), 96)).toEqual([...COLORS.ground, 255]);
    expect(pixel(icon, at(0.86) + w * 0.065, 96)).toEqual([...COLORS.future, 255]);
    expect(pixel(icon, at(0.28), 96)).toEqual([...COLORS.axis, 255]);
    expect(pixel(icon, at(0.28), 96 - w * 0.1)).toEqual([...COLORS.ground, 255]);
  });

  it('keeps the maskable drawing inside the safe middle', { timeout: FULL_SIZE_MS }, () => {
    const m = drawIcon(512, 0.24, false);
    const safe = 512 * 0.1;
    for (let i = 0; i < 512; i += 7) {
      expect(pixel(m, i, safe / 2)).toEqual([...COLORS.ground, 255]);
      expect(pixel(m, safe / 2, i)).toEqual([...COLORS.ground, 255]);
      expect(pixel(m, 511 - safe / 2, i)).toEqual([...COLORS.ground, 255]);
    }
  });
});

describe('the PNG', () => {
  it('opens with the signature and a header of the right size and kind', () => {
    const png = encodePng(drawIcon(16, 0.17, true));
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(png.subarray(12, 16).toString('latin1')).toBe('IHDR');
    expect([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]]).toEqual([16, 16, 8, 6]);
    expect(png.subarray(-8, -4).toString('latin1')).toBe('IEND');
  });

  it('holds the pixels it was given', () => {
    const icon = drawIcon(16, 0.17, true);
    const png = encodePng(icon);
    const length = png.readUInt32BE(33);
    expect(png.subarray(37, 41).toString('latin1')).toBe('IDAT');
    const rows = inflateSync(png.subarray(41, 41 + length));
    expect(rows.length).toBe(16 * (16 * 4 + 1));
    for (let y = 0; y < 16; y++) {
      expect(rows[y * 65]).toBe(0);
      expect([...rows.subarray(y * 65 + 1, (y + 1) * 65)]).toEqual([...icon.rgba.subarray(y * 64, (y + 1) * 64)]);
    }
  });

  it('is the same every time', () => {
    expect(encodePng(drawIcon(32, 0.17, true)).equals(encodePng(drawIcon(32, 0.17, true)))).toBe(true);
  });
});

describe('the icons in the site', { timeout: FULL_SIZE_MS }, () => {
  it.each(Object.entries(ICON_FILES))('%s is what the tool draws', (name, [size, pad, rounded]) => {
    const kept = readFileSync(join(SRC, 'assets', 'icons', name));
    expect(kept.equals(encodePng(drawIcon(size, pad, rounded)))).toBe(true);
  });
});
