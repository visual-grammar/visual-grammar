/* Paths and file walking shared by the tests that read the repository. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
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

/** Folders no test reads: other people's work, and what tools write. */
export const NOT_OURS = ['node_modules', 'dist', 'coverage', 'topics-research', 'playwright-report', 'test-results', '.git'];
