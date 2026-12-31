/* The formulas the colour tests lean on, held to answers known from elsewhere. */
import { describe, expect, it } from 'vitest';
import { VISION, contrast, hex, lab, over, rgba } from '../helpers/colour.ts';

describe('the contrast worked out here is the standard\'s', () => {
  it('gives black on white 21, a colour on itself 1, and the grey of 4.5:1 on white where it is known to be', () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast([90, 90, 90], [90, 90, 90])).toBe(1);
    expect(contrast(hex('#767676'), [255, 255, 255])).toBeCloseTo(4.54, 2);
    expect(contrast(hex('#777777'), [255, 255, 255])).toBeLessThan(4.5);
  });

  it('reads a colour as it is written, lays one over another, and refuses what it cannot read', () => {
    expect(hex('#0a10FF')).toEqual([10, 16, 255]);
    expect(rgba('rgba(11,11,11,.045)')).toEqual({ colour: [11, 11, 11], alpha: 0.045 });
    expect(over([0, 0, 0], 0.5, [255, 255, 255])).toEqual([127.5, 127.5, 127.5]);
    for (const bad of ['#fff', 'red', undefined]) expect(() => hex(bad)).toThrow('not a colour');
    for (const bad of ['rgb(1,2,3)', undefined]) expect(() => rgba(bad)).toThrow('not a colour');
  });
});

describe('the simulation and the colour space are as published', () => {
  it('keeps white white and grey grey: every row of every matrix sums to 1', () => {
    for (const [name, m] of Object.entries(VISION)) {
      for (const row of m) expect(row[0] + row[1] + row[2], name).toBeCloseTo(1, 5);
    }
  });

  it('puts white at L 100 with no colour, black at 0, and sRGB red at its known place, L 53.24, a 80.09, b 67.20', () => {
    const [L, a, b] = lab([255, 255, 255], 'normal');
    expect(L).toBeCloseTo(100, 2);
    expect([Math.abs(a) < 0.01, Math.abs(b) < 0.01]).toEqual([true, true]);
    expect(lab([0, 0, 0], 'normal').map(v => Math.abs(v) < 1e-9)).toEqual([true, true, true]);
    expect(lab([255, 0, 0], 'normal').map(v => v.toFixed(2))).toEqual(['53.24', '80.09', '67.20']);
  });
});
