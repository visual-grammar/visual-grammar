/* The repository itself: its documents, its inputs, and what must never be in it. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NOT_OURS, ROOT, drift, read, trackedLinks, walk } from '../helpers/repo.ts';

const everything = walk('.', NOT_OURS);
const docs = everything.filter(f => f.endsWith('.md'));
const isText = (f: string): boolean => /\.(md|ts|js|json|html|css|webmanifest|yml|yaml|txt)$|^\.gitignore$/.test(f) && f !== 'package-lock.json';
const texts = everything.filter(isText);

describe('the documents', () => {
  it.each(docs)('%s links only to files that exist', f => {
    const body = read(f).replace(/```[\s\S]*?```/g, '');
    for (const m of body.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const link = m[1]!;
      if (/^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith('#')) continue;
      expect(existsSync(join(ROOT, dirname(f), link.split('#')[0]!)), `${f} -> ${link}`).toBe(true);
    }
  });

  it('keep tasks.md to tasks: a heading, a blank line or one task per line', () => {
    const lines = read('.ai', 'tasks.md').split('\n');
    const odd = lines.filter(l => l !== '' && !l.startsWith('#') && !/^- \[[ x~]\] (\d+|B)\.\d+ \S/.test(l));
    expect(odd).toEqual([]);
  });

  it('number every task once', () => {
    const ids = [...read('.ai', 'tasks.md').matchAll(/^- \[[ x~]\] ((?:\d+|B)\.\d+) /gm)].map(m => m[1]!);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(ids.length).toBeGreaterThan(50);
  });

  it('have evidence in tasks-notes.md for every ticked task', () => {
    const ticked = [...read('.ai', 'tasks.md').matchAll(/^- \[x\] ((?:\d+|B)\.\d+) /gm)].map(m => m[1]!);
    const notes = read('.ai', 'tasks-notes.md');
    const noted = new Set([...notes.matchAll(/^### ((?:\d+|B)\.\d+)(?: to ((?:\d+|B)\.\d+))? /gm)].flatMap(m => {
      if (!m[2]) return [m[1]!];
      const [phase, from] = m[1]!.split('.');
      const to = Number(m[2].split('.')[1]);
      return Array.from({ length: to - Number(from) + 1 }, (_, i) => `${phase}.${Number(from) + i}`);
    }));
    expect(ticked.filter(id => !noted.has(id))).toEqual([]);
  });

  it('number every question and every decision once', () => {
    const qs = [...read('.ai', 'questions.md').matchAll(/^\| (Q\d+) \|/gm)].map(m => m[1]!);
    expect(qs.filter((x, i) => qs.indexOf(x) !== i)).toEqual([]);
    const ds = [...read('.ai', 'design-decisions.md').matchAll(/^## (\d+)\. /gm)].map(m => Number(m[1]));
    expect(ds).toEqual(ds.map((_, i) => i + 1));
  });

  it('wrap prose at 80 columns', () => {
    const wide: string[] = [];
    for (const f of docs.filter(d => d.startsWith('.ai/') && !d.startsWith('.ai/inputs/') || d === 'CLAUDE.md' || d === 'README.md')) {
      let code = false;
      read(f).split('\n').forEach((l, i) => {
        if (l.startsWith('```')) code = !code;
        if (!code && l.length > 80 && !l.startsWith('|') && !l.startsWith('- [') && !/\]\([^)]{30,}\)/.test(l)) wide.push(`${f}:${i + 1}`);
      });
    }
    expect(wide).toEqual([]);
  });
});

describe('the inputs', () => {
  const inputs = everything.filter(f => /^\.ai\/inputs\/input-\d{3}\.md$/.test(f));

  it('are numbered from 001 without a gap', () => {
    expect(inputs.map(f => f.slice(-6, -3))).toEqual(inputs.map((_, i) => String(i + 1).padStart(3, '0')));
    expect(inputs.length).toBeGreaterThanOrEqual(5);
  });

  it.each(inputs)('%s has its heading, who gave it and when, a rule, then the words', f => {
    const lines = read(f).split('\n');
    const n = f.slice(-6, -3);
    expect(lines[0]).toMatch(new RegExp(`^# Input ${n}: \\S`));
    expect(lines[1]).toBe('');
    expect(lines[2]).toMatch(/^Given by the owner .* on \d{4}-\d{2}-\d{2}/);
    expect(lines.indexOf('---')).toBeGreaterThan(2);
    expect(lines.slice(lines.indexOf('---') + 1).join('').trim().length).toBeGreaterThan(20);
  });

  it('are each listed in the index of .ai/README.md', () => {
    const index = read('.ai', 'README.md');
    for (const f of inputs) expect(index, f).toContain(`(inputs/${f.split('/').pop()!})`);
  });

  it('are each as the commit that first added it, and none is gone', () => {
    /* a shallow clone (CI's default checkout) cannot tell: CI fetches the whole history (0.14) */
    const d = drift(ROOT, '.ai/inputs');
    expect(d.shallow, 'the history is cut short').toBe(false);
    expect(d.checked.length).toBeGreaterThanOrEqual(5);
    expect({ changed: d.changed, missing: d.missing }).toEqual({ changed: [], missing: [] });
  });
});

describe('what is never in the repository', () => {
  it('a link, which the build would publish the target of (SEC-006)', () => {
    expect(trackedLinks(ROOT)).toEqual([]);
  });

  const scan = (pattern: RegExp, allow: (hit: string, file: string) => boolean = () => false): string[] => {
    const hits: string[] = [];
    for (const f of texts) {
      for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(pattern)) {
        if (!allow(m[0], f)) hits.push(`${f}: ${m[0]}`);
      }
    }
    return hits;
  };

  it('no address on a private network', () => {
    expect(scan(/\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|169\.254)\.\d{1,3}\.\d{1,3}\b/g)).toEqual([]);
  });

  it('no name of a machine on a local network', () => {
    expect(scan(/\b[a-z0-9][a-z0-9-]*\.(?:local|lan|internal|home\.arpa)\b(?!\/)/gi,
      hit => /^settings\.local$/i.test(hit))).toEqual([]);
  });

  it('no path from a person\'s own machine', () => {
    expect(scan(/[A-Za-z]:\\Users\\|[A-Za-z]:\/Users\/(?!site\/)|\/home\/[a-z]|\/Users\/[A-Za-z]/g,
      (_hit, f) => f.startsWith('tests/'))).toEqual([]);
  });

  it('no e-mail address', () => {
    expect(scan(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, hit => hit === 'noreply@anthropic.com')).toEqual([]);
  });

  it('no secret: no key, token or password written out', () => {
    expect(scan(/-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{20,}|\bAKIA[0-9A-Z]{16}\b|\b(?:password|passwd|secret|api[_-]?key)\s*[:=]\s*['"][^'"]{6,}['"]/gi)).toEqual([]);
  });

  it('no file that .gitignore is there to keep out, tracked by name', () => {
    const ignore = read('.gitignore');
    for (const line of ['**/topics-research/', '.env', '.claude/settings.local.json', 'node_modules/', 'dist/', 'coverage/', 'playwright-report/', 'test-results/']) {
      expect(ignore.split('\n'), line).toContain(line);
    }
    expect(everything.filter(f => /(^|\/)\.env(\.|$)/.test(f))).toEqual([]);
  });
});

describe('the source', () => {
  const src = everything.filter(f => f.startsWith('src/') && f.endsWith('.ts'));

  it('is TypeScript only: no JavaScript file is kept under src/, tools/ or tests/', () => {
    expect(everything.filter(f => /^(src|tools|tests)\/.*\.(js|mjs|cjs|jsx)$/.test(f))).toEqual([]);
    expect(everything.filter(f => /^tools\/.*\.py$/.test(f))).toEqual([]);
  });

  it.each(src)('%s makes no request and keeps nothing but through the shell\'s store', f => {
    const code = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b|\bimportScripts\b|\bdocument\.cookie\b|\bindexedDB\b|\beval\s*\(|\bnew Function\b/);
    if (f !== 'src/shell/shell.ts') expect(code).not.toMatch(/\blocalStorage\b|\bsessionStorage\b/);
    if (!/^src\/(sw|sw-core)\.ts$/.test(f)) expect(code).not.toMatch(/\bfetch\s*\(/);
    if (f !== 'src/shell/shell.ts') expect(code).not.toMatch(/serviceWorker/);
  });

  it('suppresses no type error and uses no `any`', () => {
    for (const f of everything.filter(x => /^(src|tools|tests)\/.*\.ts$/.test(x) && x !== 'tests/repo/repo.test.ts')) {
      const code = read(f);
      expect(code, f).not.toMatch(/@ts-ignore|@ts-nocheck|@ts-expect-error|eslint-disable/);
      expect(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), f).not.toMatch(/:\s*any\b|\bas any\b|<any>/);
    }
  });

  it('pins every tool to an exact version and ships none of them', () => {
    const pkg = JSON.parse(read('package.json')) as { dependencies?: Record<string, string>; devDependencies: Record<string, string>; private: boolean };
    expect(pkg.dependencies ?? {}).toEqual({});
    expect(pkg.private).toBe(true);
    for (const [name, v] of Object.entries(pkg.devDependencies)) expect(v, name).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
