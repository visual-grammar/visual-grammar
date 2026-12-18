/* Paths and file walking shared by the tests that read the repository. */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SRC = join(ROOT, 'src');
export const DIST = join(ROOT, 'dist');

export const read = (...parts: string[]): string => readFileSync(join(ROOT, ...parts), 'utf8');

/** Every file under `dir`, relative to the repository's root, with forward slashes. */
export function walk(dir: string, skip: readonly string[] = []): string[] {
  const out: string[] = [];
  const go = (d: string): void => {
    for (const name of readdirSync(d)) {
      if (skip.includes(name)) continue;
      const p = join(d, name);
      if (statSync(p).isDirectory()) go(p);
      else out.push(relative(ROOT, p).split(sep).join('/'));
    }
  };
  go(join(ROOT, dir));
  return out.sort();
}

/** Runs git in `cwd` and gives back what it printed. */
export const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

export interface Drift {
  /** The history is cut short, so a file's first commit cannot be known. */
  shallow: boolean;
  /** Every file under the folder that some commit added. */
  checked: string[];
  /** Those that differ now, committed or not, from what their first commit added. */
  changed: string[];
  /** Those that are no longer there. */
  missing: string[];
}

/** Holds the files under `dir` (relative to `root`, a git repository) to what the commit that first added each one added. */
export function drift(root: string, dir: string): Drift {
  const shallow = git(root, 'rev-parse', '--is-shallow-repository').trim() === 'true';
  /* newest first; renames count as a delete and an add, so a renamed file is missing */
  const log = git(root, 'log', '--no-renames', '--diff-filter=A', '--format=@%H', '--name-only', '--', dir);
  const first = new Map<string, string>();
  let commit = '';
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) commit = line.slice(1);
    else if (line.trim()) first.set(line.trim(), commit); /* the oldest addition is written last */
  }
  const checked = [...first.keys()].sort();
  const missing = checked.filter(f => !existsSync(join(root, f)));
  const changed = checked.filter(f => !missing.includes(f) && !readFileSync(join(root, f)).equals(
    execFileSync('git', ['show', `${first.get(f) ?? ''}:${f}`], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })));
  return { shallow, checked, changed, missing };
}

/** What git tracks as a link (mode 120000) in the repository at `root`. A link is
    checked out as a plain file where links are off, as on many Windows set-ups,
    so the build alone would not see it (security.md SEC-006). */
export function trackedLinks(root: string): string[] {
  return tracked(root, '120000');
}

/** What git tracks as a submodule (mode 160000): a folder whose files come from another
    repository, which review sees as one line naming a commit (security.md SEC-017). */
export function trackedSubmodules(root: string): string[] {
  return tracked(root, '160000');
}

const tracked = (root: string, mode: string): string[] =>
  git(root, 'ls-files', '--stage').split('\n')
    .filter(line => line.startsWith(mode + ' '))
    .map(line => line.slice(line.indexOf('\t') + 1));

/** Whether git ignores a path, file or folder, of the repository at `root`: what it ignores
    is never committed, so the scans leave it unread and print nothing of it (security.md
    SEC-034). A tracked file is never ignored. */
export function ignoredBy(root: string): (f: string) => boolean {
  const out = git(root, 'ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z')
    .split('\0').filter(Boolean);
  const files = new Set(out.filter(p => !p.endsWith('/')));
  const dirs = out.filter(p => p.endsWith('/'));
  return f => files.has(f) || dirs.some(d => f.startsWith(d));
}

/** Folders no test reads: other people's work, and what tools write. */
export const NOT_OURS = ['node_modules', 'dist', 'coverage', 'topics-research', 'playwright-report', 'test-results', '.git'];
