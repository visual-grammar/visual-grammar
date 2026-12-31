/* The data of english/tenses.html: that it is whole and agrees with itself.
   These tests do not judge the English; they catch a slip of the hand. */
import { describe, expect, it } from 'vitest';
import * as data from '../../src/english/tenses/data.ts';
import { BY_ID, GROUP_NOTE, T, TIME, TIMES, tenseById } from '../../src/english/tenses/data.ts';
import type { Aspect, Mark, Time } from '../../src/english/tenses/data.ts';
import { Z } from '../../src/english/tenses/draw.ts';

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
    case 'band': case 'bar': case 'span': case 'link': return [m.a, m.b];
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
    for(const field of ['name', 'formula', 'sum', 'start', 'end', 'short'] as const){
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

  it('carry what the cards and the timelines show, and nothing of the overviews taken off on 2026-12-19', () => {
    /* the Arrow sketch and Patterns views drew a shape (sk) and a "write" example (write, vf) for each tense */
    const FIELDS = ['aspect', 'end', 'ex', 'formula', 'id', 'marks', 'name', 'short', 'signals', 'start', 'sum', 'time', 'uses', 'watch'];
    for(const t of T) expect(Object.keys(t).sort(), t.id).toEqual(FIELDS);
  });
});

describe('the data module', () => {
  it('holds the tenses, their times and the way to find one; no shapes, sketches or "write" examples', () => {
    expect(Object.keys(data).sort()).toEqual(['BY_ID', 'GROUP_NOTE', 'T', 'TIME', 'TIMES', 'tenseById']);
  });
});

describe('the HTML inside the data', () => {
  /* The only tags the data uses: <b> for the verb form, <s> for a wrong
     sentence struck out. */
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

  it('is nothing at all in the other strings', () => {
    for(const t of T){
      const plain = [t.name, t.formula, t.sum, t.start, t.end, ...t.uses.map(u => u[0]), ...t.signals,
        ...t.marks.flatMap(m => 'label' in m ? [m.label] : [])];
      for(const s of plain) expectMarkup(s, []);
    }
  });

  it('has no straight double quote where a string goes into an attribute', () => {
    /* the card writes name, start and end into aria-label="…" and title="…" */
    for(const t of T) for(const s of [t.id, t.name, t.start, t.end]) expect(s).not.toContain('"');
  });

  it('writes apostrophes and quotation marks as curly ones', () => {
    for(const t of T){
      const all = [t.name, t.formula, t.sum, t.start, t.end, t.short, ...t.uses.flat(), ...t.ex, ...t.signals, ...t.watch];
      for(const s of all) expect(textOf(s), s).not.toMatch(/['"`]/);
    }
  });
});

describe('the marks of the timelines', () => {
  const kinds = Object.keys(Z);

  it('are of the seven kinds the drawing knows', () => {
    expect(kinds.sort()).toEqual(['band', 'bar', 'habit', 'link', 'point', 'ref', 'span']);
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
        if(m.k === 'band' || m.k === 'bar' || m.k === 'span' || m.k === 'link') expect(m.a, `${t.id}: ${m.k}`).toBeLessThan(m.b);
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
        if(m.k === 'span') expect([undefined, 1]).toContain(m.fl);
        /* the dot has one size since 2026-12-20: the big dot ("short event") is retired */
        expect('big' in m, `${t.id}: ${m.k} is big`).toBe(false);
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

/* How the marks combine (.ai/design.md § Drawing vocabularies → Tenses, by the designer,
   2026-12-20, for 1.2; agreed by the linguist's follow-up the same day). */
describe('the marks, as they combine', () => {
  const of = <K extends Mark['k']>(t: { marks: readonly Mark[] }, k: K): Extract<Mark, { k: K }>[] =>
    t.marks.filter((m): m is Extract<Mark, { k: K }> => m.k === k);
  const form = (time: Time, aspect: Aspect): { id: string; marks: readonly Mark[] } => {
    const t = T.find(x => x.time === time && x.aspect === aspect);
    if(!t) throw new Error(`no ${time} ${aspect}`);
    return t;
  };

  it('lay a span over exactly one dot, ending at a ring', () => {
    const spans = T.flatMap(t => of(t, 'span').map(s => [t, s] as const));
    expect(spans.map(([t]) => t.id), 'the forms that do not fix the dot\'s time').toEqual(['past-perfect', 'present-perfect', 'future-perfect']);
    for(const [t, s] of spans){
      expect(of(t, 'point').filter(p => s.a < p.x && p.x < s.b).length, `${t.id}: dots under the span`).toBe(1);
      expect(of(t, 'ref').map(r => r.x), `${t.id}: a ring at the span's end`).toContain(s.b);
    }
  });

  it('leave now empty of small dots, and leave a ring at now unnamed: the axis names it', () => {
    for(const t of T){
      for(const h of of(t, 'habit')) expect(h.xs, t.id).not.toContain(NOW);
      for(const r of of(t, 'ref')) if(r.x === NOW) expect(r.label, `${t.id}: the ring at now`).toBeUndefined();
    }
  });

  it('give one ring to every form seen from a moment, and none to a simple form', () => {
    for(const t of T) expect(of(t, 'ref').length, t.id).toBe(t.aspect === 'Simple' ? 0 : 1);
  });

  it('draw the perfect and the perfect continuous of a time over the same stretch, to the ring', () => {
    for(const time of TIMES){
      const span = of(form(time, 'Perfect'), 'span'), bar = of(form(time, 'Perfect continuous'), 'bar');
      expect(span, `${time} perfect: one span`).toHaveLength(1);
      expect(bar, `${time} perfect continuous: one bar`).toHaveLength(1);
      expect([span[0]?.a, span[0]?.b], time).toEqual([bar[0]?.a, bar[0]?.b]);
      expect(of(form(time, 'Perfect continuous'), 'ref').map(r => r.x), time).toEqual([bar[0]?.b]);
    }
  });

  it('end a perfect continuous bar hard at its start and fading after its ring: it may go on (finding 10)', () => {
    for(const time of TIMES) for(const b of of(form(time, 'Perfect continuous'), 'bar')) expect([b.fl, b.fr], time).toEqual([undefined, 1]);
  });

  it('fade both ends of a continuous bar, whose edges are not stated (finding 10)', () => {
    for(const time of TIMES) for(const b of of(form(time, 'Continuous'), 'bar')) expect([b.fl, b.fr], time).toEqual([1, 1]);
  });
});

/* The language review of 2026-12-19 (.ai/languages/english/tenses.md, § Review 2026-12-19).
   The rest of what it changed, as a reader reads it, is held by tests/dom/english-tenses-page.test.ts. */
describe('the data after its language review of 2026-12-19', () => {
  const labels = (id: string): string[] => (tenseById(id)?.marks ?? []).flatMap(m => 'label' in m ? [m.label] : []);
  /** Every string in the data that a reader can read. */
  const strings = [...TIMES.map(time => GROUP_NOTE[time]), ...T.flatMap(t => [t.name, t.formula, t.sum, t.start, t.end, t.short,
    ...t.uses.flat(), ...t.ex, ...t.signals, ...t.watch, ...labels(t.id)])];

  it('names a ring "past moment" or "future moment", and the bar of the present perfect continuous "up to now" (findings 9, 31; follow-up 1)', () => {
    /* the ring at now has no label since the follow-up of 2026-12-20: the axis's NOW names that place */
    expect(labels('present-perfect')).toEqual(['at some time']);
    expect(labels('future-perfect')).toEqual(['done', 'future moment']);
    expect(labels('present-perfect-continuous')).toEqual(['up to now']);
    expect(T.flatMap(t => labels(t.id)).filter(l => ['started earlier, still going', 'result now', 'deadline', 'now', 'short event'].includes(l))).toEqual([]);
  });

  it('names the present simple\'s marks by the legend\'s words: it repeats, not limited in time (follow-up 12)', () => {
    expect(labels('present-simple')).toEqual(['repeats · not limited in time']);
  });

  it('says "base form", never "base verb" (finding 26)', () => {
    expect(strings.filter(s => s.includes('base verb'))).toEqual([]);
    expect(T.filter(t => t.formula.includes('base form')).map(t => t.id)).toEqual(['present-simple', 'future-simple']);
  });

  it('puts no two spaces together, and starts and ends no string with one (finding 26)', () => {
    expect(strings.filter(s => s.includes('  ') || s !== s.trim())).toEqual([]);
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
});
