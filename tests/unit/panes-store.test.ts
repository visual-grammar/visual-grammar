import { describe, expect, it, vi } from 'vitest';
import { LEFT, LEFT_COMPACT, RIGHT, RIGHT_COMPACT, ROOMY, TOP, WIDE, initialLeft, initialRight } from '../../src/shell/panes.ts';
import { KEYS, createStore } from '../../src/shell/store.ts';
import { PAGE_CSS, SHELL_CSS } from '../../src/shell/css.ts';

describe('the panes', () => {
  it('start open on the left unless compact was chosen', () => {
    expect(initialLeft('compact')).toBe('compact');
    for (const v of [null, 'open', 'hidden', 'x']) expect(initialLeft(v)).toBe('open');
  });

  it('start on the right as chosen, else open only where there is room', () => {
    for (const v of ['open', 'compact', 'hidden'] as const) {
      expect(initialRight(v, true)).toBe(v);
      expect(initialRight(v, false)).toBe(v);
    }
    for (const v of [null, '', 'none', 'OPEN']) {
      expect(initialRight(v, true)).toBe('open');
      expect(initialRight(v, false)).toBe('compact');
    }
  });

  it('keep the sizes the design gives', () => {
    expect([TOP, LEFT, LEFT_COMPACT, RIGHT, RIGHT_COMPACT]).toEqual([48, 264, 56, 240, 30]);
    expect(WIDE).toBe('(min-width:1280px)');
    expect(ROOMY).toBe('(min-width:1560px)');
  });
});

describe('the style sheets', () => {
  it('make room on the page for the bar and for docked panes', () => {
    expect(PAGE_CSS).toContain('html.vg-shell body{margin-top:48px}');
    expect(PAGE_CSS).toContain('html[data-vg-left="open"] body{margin-left:264px}');
    expect(PAGE_CSS).toContain('html[data-vg-left="compact"] body{margin-left:56px}');
    expect(PAGE_CSS).toContain('html[data-vg-right="open"] body{margin-right:240px}');
    expect(PAGE_CSS).toContain('html[data-vg-right="compact"] body{margin-right:30px}');
  });

  it('hide a page\'s own bar on screen and the shell in print', () => {
    expect(PAGE_CSS).toContain('[data-vg-standalone]{display:none !important}');
    expect(PAGE_CSS).toMatch(/@media print\{[^@]*#vg-shell\{display:none\}/);
  });

  it('load nothing: no url(), no @import, no other host', () => {
    for (const css of [PAGE_CSS, SHELL_CSS]) expect(css).not.toMatch(/url\(|@import|\/\//);
  });

  it('have balanced braces', () => {
    for (const css of [PAGE_CSS, SHELL_CSS]) {
      expect(css.split('{').length).toBe(css.split('}').length);
    }
  });

  it('stop motion for readers who ask for less', () => {
    expect(SHELL_CSS).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('the store', () => {
  const fake = (): Storage => {
    const m = new Map<string, string>();
    return {
      getItem: k => m.get(k) ?? null,
      setItem: (k, v) => { m.set(k, v); },
      removeItem: k => { m.delete(k); },
      clear: () => { m.clear(); },
      key: () => null,
      get length() { return m.size; },
    };
  };

  it('keeps, returns and removes a value', () => {
    const s = createStore(fake);
    const storage = fake();
    const one = createStore(() => storage);
    expect(s.get('a')).toBeNull();
    one.set('a', '1');
    expect(one.get('a')).toBe('1');
    one.set('a', null);
    expect(one.get('a')).toBeNull();
  });

  it('works without remembering when the browser refuses storage', () => {
    const refuse = vi.fn(() => { throw new Error('denied'); });
    const s = createStore(refuse);
    expect(s.get('a')).toBeNull();
    expect(() => { s.set('a', '1'); }).not.toThrow();
    expect(() => { s.set('a', null); }).not.toThrow();
    expect(refuse).toHaveBeenCalledTimes(3);
  });

  it('uses five keys and no more: the four display choices and the closed release (#25)', () => {
    expect(Object.values(KEYS).sort()).toEqual(['vg-left', 'vg-release-closed', 'vg-right', 'vg-theme', 'vg-tone']);
  });
});
