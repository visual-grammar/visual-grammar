/* The check that holds every input to its first commit (repo.test.ts), tried on
   a repository made for the purpose, so that it is seen to fail without an input
   ever being touched. The steps build on each other and run in order. */
import { mkdirSync, mkdtempSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { drift, git } from '../helpers/repo.ts';

const base = mkdtempSync(join(tmpdir(), 'vg-drift-'));
const repo = join(base, 'repo');
/* a name and an address for these commits only; no setting of the machine's is read or changed */
const ID = ['-c', 'user.name=tester', '-c', 'user.email=tester@localhost', '-c', 'commit.gpgsign=false'];
const save = (message: string): void => {
  git(repo, 'add', '-A');
  git(repo, ...ID, 'commit', '-q', '-m', message);
};
const put = (name: string, text: string): void => { writeFileSync(join(repo, 'inputs', name), text); };
const one = 'inputs/input-001.md', two = 'inputs/input-002.md', three = 'inputs/input-003.md';

beforeAll(() => {
  git(base, '-c', 'init.defaultBranch=main', 'init', '-q', 'repo');
  git(repo, 'config', 'core.autocrlf', 'false');
  mkdirSync(join(repo, 'inputs'));
  put('input-001.md', 'first words\n');
  save('the first input');
});
afterAll(() => { rmSync(base, { recursive: true, force: true }); });

describe('an input held to the commit that first added it', () => {
  it('passes while every input is as it was added', () => {
    expect(drift(repo, 'inputs')).toEqual({ shallow: false, checked: [one], changed: [], missing: [] });
  });

  it('finds an input changed and not committed', () => {
    put('input-001.md', 'first words, corrected\n');
    expect(drift(repo, 'inputs').changed).toEqual([one]);
  });

  it('still finds it once the change is committed', () => {
    save('a change to an input');
    expect(drift(repo, 'inputs').changed).toEqual([one]);
  });

  it('passes again once the words are as they were', () => {
    put('input-001.md', 'first words\n');
    save('the words put back');
    expect(drift(repo, 'inputs').changed).toEqual([]);
  });

  it('holds a new input only once it is committed, and finds it gone when deleted', () => {
    put('input-002.md', 'second words\n');
    expect(drift(repo, 'inputs').checked).toEqual([one]);
    save('the second input');
    expect(drift(repo, 'inputs').checked).toEqual([one, two]);
    unlinkSync(join(repo, 'inputs', 'input-002.md'));
    expect(drift(repo, 'inputs').missing).toEqual([two]);
    save('an input deleted');
    expect(drift(repo, 'inputs').missing).toEqual([two]);
  });

  it('finds a renamed input gone from its old name', () => {
    renameSync(join(repo, 'inputs', 'input-001.md'), join(repo, 'inputs', 'input-003.md'));
    save('an input renamed');
    const d = drift(repo, 'inputs');
    expect(d.missing).toEqual([one, two]);
    expect(d.checked).toContain(three);
  });

  it('says so when the history is cut short, as in a shallow clone', () => {
    git(base, 'clone', '-q', '--depth=1', pathToFileURL(repo).href, 'shallow');
    expect(drift(join(base, 'shallow'), 'inputs').shallow).toBe(true);
  });
});
