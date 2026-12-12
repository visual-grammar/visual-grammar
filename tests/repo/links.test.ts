/* The check that git tracks no link (repo.test.ts), tried on a repository made
   for the purpose. The link is written into git's index directly, as a pull
   request would bring it, so the test needs no right to make links on this
   system (security.md SEC-006). */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { git, trackedLinks } from '../helpers/repo.ts';

const base = mkdtempSync(join(tmpdir(), 'vg-links-'));
const repo = join(base, 'repo');
/* a name and an address for these commits only; no setting of the machine's is read or changed */
const ID = ['-c', 'user.name=tester', '-c', 'user.email=tester@localhost', '-c', 'commit.gpgsign=false'];

beforeAll(() => {
  git(base, '-c', 'init.defaultBranch=main', 'init', '-q', 'repo');
  writeFileSync(join(repo, 'index.html'), '<p>home</p>\n');
  git(repo, 'add', 'index.html');
  git(repo, ...ID, 'commit', '-q', '-m', 'a plain file');
});
afterAll(() => { rmSync(base, { recursive: true, force: true }); });

describe('a link tracked by git', () => {
  it('is not found where there is none', () => {
    expect(trackedLinks(repo)).toEqual([]);
  });

  it('is found once staged, before any commit, and after it', () => {
    /* a link's content in git is the path it points at */
    writeFileSync(join(base, 'target.txt'), '../../.git/config');
    const blob = git(repo, 'hash-object', '-w', join(base, 'target.txt')).trim();
    git(repo, 'update-index', '--add', '--cacheinfo', `120000,${blob},src/english/notes.png`);
    expect(trackedLinks(repo)).toEqual(['src/english/notes.png']);
    git(repo, ...ID, 'commit', '-q', '-m', 'a link that looks like a picture');
    expect(trackedLinks(repo)).toEqual(['src/english/notes.png']);
  });
});
