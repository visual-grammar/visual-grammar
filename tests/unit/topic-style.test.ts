/* What topic pages share (decision #26): one style file, the only place where a colour is set. */
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/site-data.ts';
import { read } from '../helpers/repo.ts';
import { SHARED, TOKENS, ownStyle, tokensOf } from '../helpers/topic.ts';

const PAGES = SITE.languages.flatMap(l => l.topics.flatMap(t => t.href ? [t.href] : []));

describe('the shared colours', () => {
  it('are the same wherever light or dark is written again: by the system, by choice, on paper, in contrast mode', () => {
    expect(TOKENS.system).toEqual(TOKENS.chosen);
    expect(TOKENS.contrast).toEqual(TOKENS.chosen);
    expect(TOKENS.print).toEqual(TOKENS.light);
    expect(Object.keys(TOKENS.chosen)).toEqual(Object.keys(TOKENS.light));
    expect(TOKENS.light).not.toEqual(TOKENS.chosen);
  });

  it('are those of the home and language pages, wherever both name one', () => {
    const site = tokensOf(read('src', 'assets', 'site.css').replace(/\r\n/g, '\n'));
    for (const theme of ['light', 'system', 'chosen'] as const) {
      expect(Object.keys(site[theme]).length).toBeGreaterThan(5);
      for (const [name, v] of Object.entries(site[theme])) expect(TOKENS[theme][name], `--${name}, ${theme}`).toBe(v);
    }
  });

  it('leave none unset that the shared style uses', () => {
    for (const m of SHARED.matchAll(/var\(--([\w-]+)\)/g)) expect(TOKENS.light, `--${m[1] ?? ''}`).toHaveProperty(m[1] ?? '');
  });
});

describe.each(PAGES)('%s', page => {
  it('loads the shared style before its own, and its own before the shell', () => {
    const html = read('src', page);
    const at = ['<link rel="stylesheet" href="../assets/topic.css">', '<style>', '</style>', '<script src="../assets/shell.js"'].map(s => html.indexOf(s));
    expect(at.every(i => i > 0)).toBe(true);
    expect(at).toEqual(at.slice().sort((a, b) => a - b));
    expect(html.match(/rel="stylesheet"/g)).toHaveLength(1);
  });

  it('opens as the template says, word for word but for its title, its description, its style and its names', () => {
    const lf = (x: string): string => x.replace(/\r\n/g, '\n');
    const head = /```html\n([\s\S]*?<\/head>\n)```/.exec(lf(read('.ai', 'topic-template.md')))?.[1];
    if (head === undefined) throw new Error('the template has no head');
    const escaped = head.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const like = escaped.replace('TITLE', '[^<\\n]+').replace('DESCRIPTION', '[^"\\n]+').replace('STYLE', '[\\s\\S]+?').replace('LANGUAGE', '[a-z]+').replace('TOPIC', '[a-z]+');
    expect(lf(read('src', page))).toMatch(new RegExp('^' + like));
  });

  it('sets no colour itself: it names those of the shared style', () => {
    const css = ownStyle(page);
    expect(css.match(/#[0-9a-f]{3,8}\b(?=[;,)}\s!])/gi) ?? []).toEqual([]);
    expect(css.match(/(?:^|[;{\s])--(?:page|surface|ink|ink-2|grid|axis|border|wash|past|present|future|thing)\s*:/g) ?? []).toEqual([]);
    const local = new Set([...css.matchAll(/--([\w-]+)\s*:/g)].map(m => m[1] ?? ''));
    for (const m of css.matchAll(/var\(--([\w-]+)\)/g)) expect(local.has(m[1] ?? '') || Object.hasOwn(TOKENS.light, m[1] ?? ''), `--${m[1] ?? ''}`).toBe(true);
  });

  it('repeats no rule of the shared style word for word', () => {
    const rules = (css: string): string[] => css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.trim()).filter(l => /^[^@{}]+\{[^{}]+\}$/.test(l));
    const shared = new Set(rules(SHARED));
    expect(rules(ownStyle(page)).filter(r => shared.has(r))).toEqual([]);
  });
});
