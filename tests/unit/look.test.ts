import { describe, expect, it } from 'vitest';
import { MODES, PAGE_DARK, PAGE_LIGHT, TONES, isDark, nextMode, readMode, themeColor, toneOf } from '../../src/shell/look.ts';

describe('the theme', () => {
  it('reads light and dark, and takes anything else for the system', () => {
    expect(readMode('light')).toBe('light');
    expect(readMode('dark')).toBe('dark');
    for (const v of [null, undefined, '', 'system', 'Light', 'blue']) expect(readMode(v)).toBe('system');
  });

  it('steps system, light, dark and back', () => {
    expect(nextMode('system')).toBe('light');
    expect(nextMode('light')).toBe('dark');
    expect(nextMode('dark')).toBe('system');
  });

  it('returns to where it started after one step per mode', () => {
    for (const m of MODES) {
      let x = m.id;
      for (let i = 0; i < MODES.length; i++) x = nextMode(x);
      expect(x).toBe(m.id);
    }
  });

  it('follows the system only in system mode', () => {
    expect(isDark('system', true)).toBe(true);
    expect(isDark('system', false)).toBe(false);
    expect(isDark('dark', false)).toBe(true);
    expect(isDark('light', true)).toBe(false);
  });
});

describe('the tones', () => {
  it('are Plain and six more, each named once', () => {
    expect(TONES.map(t => t.name)).toEqual(['Plain', 'Aurora', 'Slate teal', 'Nordic night', 'Ember', 'Forest', 'Graphite']);
    expect(new Set(TONES.map(t => t.id)).size).toBe(TONES.length);
  });

  it('give every tone but Plain a swatch, a colour and an image', () => {
    for (const t of TONES) {
      if (t.id === '') {
        expect(t.sw ?? t.color ?? t.image).toBeUndefined();
        continue;
      }
      expect(t.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(t.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(t.sw).toHaveLength(2);
      for (const c of t.sw ?? []) expect(c).toMatch(/^#[0-9a-f]{6}$/);
      expect(t.image).toMatch(/gradient\(/);
    }
  });

  it('paint with gradients only: no tone loads an image or names a host', () => {
    for (const t of TONES) expect(t.image ?? '').not.toMatch(/url\(|\/\//);
  });

  it('are found by id, and nothing else is a tone', () => {
    expect(toneOf('aurora')?.name).toBe('Aurora');
    for (const v of [null, undefined, '', 'plain', 'Aurora', 'constructor', '__proto__']) expect(toneOf(v)).toBeNull();
  });

  it('give the browser the tone\'s colour, else the page\'s', () => {
    expect(themeColor(toneOf('ember'), false)).toBe('#2a1730');
    expect(themeColor(null, true)).toBe(PAGE_DARK);
    expect(themeColor(null, false)).toBe(PAGE_LIGHT);
  });
});
