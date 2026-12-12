import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { pickCurrent, type Position } from '../../src/shell/toc.ts';

const LINE = 138;

describe('the current sub-topic', () => {
  it('is none before the first one reaches the line', () => {
    expect(pickCurrent([{ id: 'a', top: 400 }, { id: 'b', top: 900 }], '', LINE)).toBeNull();
    expect(pickCurrent([], '', LINE)).toBeNull();
  });

  it('is the last one that has passed under the line', () => {
    const items = [{ id: 'a', top: -900 }, { id: 'b', top: -200 }, { id: 'c', top: 100 }, { id: 'd', top: 600 }];
    expect(pickCurrent(items, '', LINE)).toBe('c');
  });

  it('skips what the page hides', () => {
    expect(pickCurrent([{ id: 'a', top: -50 }, { id: 'b', top: null }, { id: 'c', top: 500 }], '', LINE)).toBe('a');
  });

  it('of several side by side, is the first', () => {
    const items = [{ id: 'left', top: 60 }, { id: 'right', top: 60 }];
    expect(pickCurrent(items, '', LINE)).toBe('left');
    expect(pickCurrent(items, '#other', LINE)).toBe('left');
  });

  it('of several side by side, is the one the address names', () => {
    const items = [{ id: 'left', top: 60 }, { id: 'right', top: 60.4 }];
    expect(pickCurrent(items, '#right', LINE)).toBe('right');
  });

  it('counts a top exactly on the line as passed', () => {
    expect(pickCurrent([{ id: 'a', top: LINE }], '', LINE)).toBe('a');
    expect(pickCurrent([{ id: 'a', top: LINE + 0.5 }], '', LINE)).toBeNull();
  });

  const positions = fc.array(fc.record({
    id: fc.stringMatching(/^[a-z]{1,6}$/),
    top: fc.option(fc.double({ min: -5000, max: 5000, noNaN: true }), { nil: null }),
  }), { maxLength: 30 });

  it('always names an entry that is shown and has passed the line, or none (property)', () => {
    fc.assert(fc.property(positions, fc.string(), (items: Position[], hash) => {
      const cur = pickCurrent(items, hash, LINE);
      const passed = items.filter(t => t.top !== null && t.top <= LINE);
      if (!passed.length) return cur === null;
      return passed.some(t => t.id === cur);
    }));
  });

  it('never names an entry with a later one more than a pixel below it and past the line (property)', () => {
    fc.assert(fc.property(positions, items => {
      const cur = pickCurrent(items, '', LINE);
      const top = Math.max(...items.filter(t => t.id === cur).map(t => t.top ?? -Infinity));
      return items.every(t => t.top === null || t.top > LINE || t.top <= top + 1);
    }));
  });
});
