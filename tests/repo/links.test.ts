/* The checks that git tracks no link and no submodule (repo.test.ts), tried on
   a repository made for the purpose. The link is written into git's index directly, as a pull
   request would bring it, so the test needs no right to make links on this
   system (security.md SEC-006). */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { git, trackedLinks, trackedSubmodules } from '../helpers/repo.ts';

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

describe('a submodule tracked by git', () => {
  it('is not taken for a link, nor a link for it', () => {
    expect(trackedSubmodules(repo)).toEqual([]);
  });

  it('is found once staged, and after it is committed', () => {
    /* a submodule in git is a commit's name; any will do, since git does not fetch it */
    const commit = git(repo, 'rev-parse', 'HEAD').trim();
    git(repo, 'update-index', '--add', '--cacheinfo', `160000,${commit},src/english/vendor`);
    expect(trackedSubmodules(repo)).toEqual(['src/english/vendor']);
    git(repo, ...ID, 'commit', '-q', '-m', 'a folder from another repository');
    expect(trackedSubmodules(repo)).toEqual(['src/english/vendor']);
    expect(trackedLinks(repo)).toEqual(['src/english/notes.png']);
  });
});
