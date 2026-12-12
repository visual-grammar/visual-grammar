/* The data of english/tenses.html: that it is whole and agrees with itself.
   These tests do not judge the English; they catch a slip of the hand. */
import { describe, expect, it } from 'vitest';
import {
  BY_ID, EXTRA, GROUP_NOTE, SHAPES, T, TIME, TIMES, tenseAt, tenseById,
} from '../../src/english/tenses/data.ts';
import type { Aspect, Mark, Tense } from '../../src/english/tenses/data.ts';
import { REF, SKPOS, Z } from '../../src/english/tenses/draw.ts';

const ASPECTS: readonly Aspect[] = ['Simple', 'Continuous', 'Perfect', 'Perfect continuous'];
const NOW = 50;

/** Every tag in a string, in order: its name and whether it closes. */
function tagsOf(s: string): { name: string; close: boolean; raw: string }[] {
  return [...s.matchAll(/<(\/?)([^<>]*)>/g)].map(m => ({ name: m[2] ?? '', close: m[1] === '/', raw: m[0] }));
}
/** The text of a string with its tags taken out. */
const textOf = (s: string): string => s.replace(/<[^<>]*>/g, '');

/** Fails unless the string's HTML is only the tags allowed, bare, closed, and not one inside another. */
function expectMarkup(s: string, allowed: readonly string[]): void {
  let open: string | null = null;
  for(const tag of tagsOf(s)){
    expect(allowed, `${tag.raw} in: ${s}`).toContain(tag.name);
    if(tag.close){
      expect(open, `${tag.raw} closes nothing in: ${s}`).toBe(tag.name);
      open = null;
    } else {
      expect(open, `${tag.raw} opens inside another tag in: ${s}`).toBeNull();
      open = tag.name;
    }
  }
  expect(open, `a tag is left open in: ${s}`).toBeNull();
  expect(textOf(s), `a stray < > or & in: ${s}`).not.toMatch(/[<>&]/);
  expect(textOf(s).trim(), `nothing to read in: ${s}`).not.toBe('');
}

/** The positions a mark uses on the 0–100 axis. */
function positions(m: Mark): number[] {
  switch(m.k){
    case 'band': case 'bar': case 'link': return [m.a, m.b];
    case 'habit': return [...m.xs];
    case 'point': case 'ref': return [m.x];
  }
}
/** The stretch of the axis a mark covers. */
const span = (m: Mark): [number, number] => [Math.min(...positions(m)), Math.max(...positions(m))];

describe('the times', () => {
  it('are past, present and future, in the order the page shows them', () => {
    expect(TIMES).toEqual(['past', 'present', 'future']);
    expect(Object.keys(TIME)).toEqual([...TIMES]);
    expect(TIME).toEqual({ past: 'Past', present: 'Present', future: 'Future' });
  });

  it('each have a note for their group of cards', () => {
    expect(Object.keys(GROUP_NOTE)).toEqual([...TIMES]);
    for(const time of TIMES) expectMarkup(GROUP_NOTE[time], []);
  });
});

describe('the twelve tenses', () => {
  it('are twelve: three times by four aspects, each pair once', () => {
    expect(T).toHaveLength(12);
    for(const time of TIMES){
      for(const aspect of ASPECTS){
        expect(T.filter(t => t.time === time && t.aspect === aspect), `${time} ${aspect}`).toHaveLength(1);
      }
    }
  });

  it('come past first, then present, then future, and within a time in the grid\'s order of aspects', () => {
    expect(T.map(t => `${t.time}/${t.aspect}`)).toEqual(TIMES.flatMap(time => ASPECTS.map(aspect => `${time}/${aspect}`)));
  });

  it('have ids that are unique and say the time and the aspect', () => {
    expect(new Set(T.map(t => t.id)).size).toBe(12);
    for(const t of T){
      expect(t.id).toBe(`${t.time}-${t.aspect.toLowerCase().replace(' ', '-')}`);
      expect(t.id).toMatch(/^[a-z]+(-[a-z]+)+$/);
    }
  });

  it('have names that say the time and the aspect', () => {
    for(const t of T) expect(t.name).toBe(`${TIME[t.time]} ${t.aspect.toLowerCase()}`);
    expect(new Set(T.map(t => t.name)).size).toBe(12);
  });

  it.each(T.map(t => [t.id, t] as const))('%s has every field, and none is empty', (_id, t) => {
    for(const field of ['name', 'formula', 'sum', 'start', 'end', 'short', 'write', 'vf'] as const){
      expect(t[field].trim(), field).not.toBe('');
      expect(t[field], `${field} has no space at either end`).toBe(t[field].trim());
    }
    expect(t.marks.length, 'marks').toBeGreaterThan(0);
    expect(t.uses.length, 'uses').toBeGreaterThanOrEqual(2);
    expect(t.signals.length, 'signals').toBeGreaterThanOrEqual(4);
    expect(t.watch.length, 'watch').toBeGreaterThanOrEqual(2);
    for(const use of t.uses){
      expect(use).toHaveLength(2);
      expect(use[0].trim()).not.toBe('');
      expect(use[1].trim()).not.toBe('');
    }
    for(const s of [...t.signals, ...t.watch]) expect(s.trim()).not.toBe('');
  });

  it('give exactly three examples: positive, negative, question', () => {
    for(const t of T){
      expect(t.ex, t.id).toHaveLength(3);
      const [positive, negative, question] = t.ex.map(textOf);
      expect(positive, `${t.id}: the first is a statement`).toMatch(/\.$/);
      expect(positive, `${t.id}: the first is not a negative`).not.toContain('n’t');
      expect(negative, `${t.id}: the second is a negative`).toContain('n’t');
      expect(negative, `${t.id}: the second is a statement`).toMatch(/\.$/);
      expect(question, `${t.id}: the third is a question`).toMatch(/\?$/);
    }
  });

  it('do not repeat a signal word within a tense', () => {
    for(const t of T) expect(new Set(t.signals).size, t.id).toBe(t.signals.length);
  });
});

describe('the HTML inside the data', () => {
  /* The only tags the data uses: <b> for the verb form, <s> for a wrong
     sentence struck out, <u> for the verb form in the "write" examples. */
  it('is <b> alone in the short example, the uses and the three examples, and each has one', () => {
    for(const t of T){
      for(const s of [t.short, ...t.uses.map(u => u[1]), ...t.ex]){
        expectMarkup(s, ['b']);
        expect(s, 'the verb form is in bold').toMatch(/<b>[^<]+<\/b>/);
      }
    }
  });

  it('is <b> and <s> in the "watch out" notes', () => {
    for(const t of T) for(const s of t.watch) expectMarkup(s, ['b', 's']);
    expect(T.some(t => t.watch.some(s => s.includes('<s>'))), 'a note strikes a wrong sentence out').toBe(true);
  });

  it('is one <u> in the "write" example, around the bare verb form', () => {
    for(const t of T){
      expectMarkup(t.write, ['u']);
      expect(tagsOf(t.write), t.id).toHaveLength(2);
      expect(/<u>([^<]+)<\/u>/.exec(t.write)?.[1], t.id).toBe(t.vf);
      expect(t.vf, `${t.id}: the verb is write`).toMatch(/\b(write|wrote|writing|written)$/);
    }
  });

  it('is nothing at all in the other strings', () => {
    for(const t of T){
      const plain = [t.name, t.formula, t.sum, t.start, t.end, t.vf, ...t.uses.map(u => u[0]), ...t.signals,
        ...t.marks.flatMap(m => 'label' in m ? [m.label] : [])];
      for(const s of plain) expectMarkup(s, []);
    }
    for(const sh of SHAPES){ expectMarkup(sh.name, []); expectMarkup(sh.what, []); }
  });

  it('has no straight double quote where a string goes into an attribute', () => {
    /* the card writes name, start and end into aria-label="…" and title="…" */
    for(const t of T) for(const s of [t.id, t.name, t.start, t.end]) expect(s).not.toContain('"');
  });

  it('writes apostrophes and quotation marks as curly ones', () => {
    for(const t of T){
      const all = [t.name, t.formula, t.sum, t.start, t.end, t.short, t.write, ...t.uses.flat(), ...t.ex, ...t.signals, ...t.watch];
      for(const s of all) expect(textOf(s), s).not.toMatch(/['"`]/);
    }
  });
});

describe('the marks of the timelines', () => {
  const kinds = Object.keys(Z);

  it('are of the six kinds the drawing knows', () => {
    expect(kinds.sort()).toEqual(['band', 'bar', 'habit', 'link', 'point', 'ref']);
    for(const t of T) for(const m of t.marks) expect(kinds, `${t.id}: ${m.k}`).toContain(m.k);
    /* and every kind is used by some tense */
    expect([...new Set(T.flatMap(t => t.marks.map(m => m.k)))].sort()).toEqual(kinds);
  });

  it('sit within 0–100, as whole numbers', () => {
    for(const t of T){
      for(const m of t.marks){
        for(const p of positions(m)){
          expect(Number.isInteger(p), `${t.id}: ${m.k} at ${p}`).toBe(true);
          expect(p, `${t.id}: ${m.k}`).toBeGreaterThanOrEqual(0);
          expect(p, `${t.id}: ${m.k}`).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('run left to right: a stretch starts before it ends, a habit\'s dots go forward', () => {
    for(const t of T){
      for(const m of t.marks){
        if(m.k === 'band' || m.k === 'bar' || m.k === 'link') expect(m.a, `${t.id}: ${m.k}`).toBeLessThan(m.b);
        if(m.k === 'habit'){
          expect(m.xs.length, t.id).toBeGreaterThan(1);
          expect([...m.xs].sort((a, b) => a - b), t.id).toEqual([...m.xs]);
          expect(new Set(m.xs).size, t.id).toBe(m.xs.length);
        }
      }
    }
  });

  it('use only the label rows and flags there are', () => {
    for(const t of T){
      for(const m of t.marks){
        if('lv' in m) expect([0, 1, 'b'], `${t.id}: lv`).toContain(m.lv);
        if('label' in m) expect(m.label.trim(), `${t.id}: label`).not.toBe('');
        if(m.k === 'bar'){ expect([undefined, 1]).toContain(m.fl); expect([undefined, 1]).toContain(m.fr); }
        if(m.k === 'point') expect([undefined, 1]).toContain(m.big);
      }
    }
  });

  it('join a link to marks that are there: each end of a link is a point or a ring', () => {
    for(const t of T){
      const spots = t.marks.flatMap(m => m.k === 'point' || m.k === 'ref' ? [m.x] : []);
      for(const m of t.marks){
        if(m.k !== 'link') continue;
        expect(spots, `${t.id}: link from ${m.a}`).toContain(m.a);
        expect(spots, `${t.id}: link to ${m.b}`).toContain(m.b);
      }
    }
  });

  it('agree with the time of the tense: past before now, present at now, future after it', () => {
    for(const t of T){
      const spans = t.marks.map(span);
      const first = Math.min(...spans.map(s => s[0])), last = Math.max(...spans.map(s => s[1]));
      if(t.time === 'past') expect(last, `${t.id} ends before now`).toBeLessThan(NOW);
      if(t.time === 'present') expect(spans.some(s => s[0] <= NOW && NOW <= s[1]), `${t.id} touches now`).toBe(true);
      if(t.time === 'future') expect(last, `${t.id} reaches past now`).toBeGreaterThan(NOW);
      expect(first).toBeLessThanOrEqual(last);
    }
  });
});

describe('the arrow sketches', () => {
  it('have an entry for every tense and for nothing else', () => {
    expect(Object.keys(EXTRA).sort()).toEqual(T.map(t => t.id).sort());
  });

  it('are carried by each tense as they are written in the table', () => {
    for(const t of T){
      const extra = EXTRA[t.id];
      expect(t.sk).toEqual(extra.sk);
      expect(t.write).toBe(extra.write);
      expect(t.vf).toBe(extra.vf);
    }
  });

  it('have one shape for each aspect', () => {
    expect(SHAPES.map(sh => sh.aspect)).toEqual([...ASPECTS]);
    expect(new Set(SHAPES.map(sh => sh.k)).size).toBe(4);
    expect(SHAPES.map(sh => sh.k).sort()).toEqual(['diag', 'down', 'v', 'wedge']);
    for(const sh of SHAPES){
      expect(sh.name.trim()).not.toBe('');
      expect(sh.what.trim()).not.toBe('');
    }
  });

  it('draw each tense with the shape of its aspect', () => {
    for(const t of T) expect(t.sk.k, t.id).toBe(SHAPES.find(sh => sh.aspect === t.aspect)?.k);
  });

  it('point at the tense\'s own time, and a slope or wedge starts before it', () => {
    const places = Object.keys(SKPOS);
    for(const t of T){
      const sk = t.sk;
      if(sk.k === 'down' || sk.k === 'v'){
        expect(sk.t, t.id).toBe(REF[t.time]);
      } else {
        expect(places, t.id).toContain(sk.a);
        expect(sk.b, t.id).toBe(REF[t.time]);
        expect(SKPOS[sk.a], t.id).toBeLessThan(SKPOS[sk.b]);
      }
    }
  });
});

describe('finding a tense', () => {
  it('by id: BY_ID holds the twelve and nothing else', () => {
    expect(Object.keys(BY_ID)).toEqual(T.map(t => t.id));
    for(const t of T){
      expect(BY_ID[t.id]).toBe(t);
      expect(tenseById(t.id)).toBe(t);
    }
  });

  it('by id: there is none for an id that is not a tense, or for no id', () => {
    expect(tenseById('exceptions')).toBeUndefined();
    expect(tenseById('')).toBeUndefined();
    expect(tenseById('Past-Simple')).toBeUndefined();
    expect(tenseById(null)).toBeUndefined();
    expect(tenseById(undefined)).toBeUndefined();
  });

  it('by time and aspect', () => {
    for(const t of T) expect(tenseAt(T, t.time, t.aspect)).toBe(t);
  });

  it('by time and aspect: says so when the list has no such tense', () => {
    const noPerfect: Tense[] = T.filter(t => t.aspect !== 'Perfect');
    expect(() => tenseAt(noPerfect, 'past', 'Perfect')).toThrow(/no past tense with the aspect "Perfect"/);
    expect(() => tenseAt([], 'future', 'Simple')).toThrow(Error);
  });
});
