/* The guard Claude Code runs before every shell command of a session (SEC-035, Q42). */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROBE, TOKEN_PREFIX, commandOf, judge, reachesGitHub, refusal, run } from '../../tools/session-guard.ts';
import { ROOT } from '../helpers/repo.ts';

/* built from pieces, so that no file holds what looks like a token */
const token = `${TOKEN_PREFIX}${'A1b2'.repeat(10)}`;
const call = (command: string): string => JSON.stringify({ tool_name: 'Bash', tool_input: { command } });

describe('what reaches GitHub with a stored credential', () => {
  it.each([
    'git push', 'git push -u origin task-1.1', 'git -C . push origin main', 'git.exe push',
    'cd x && git push', 'npm test; git push origin main',
    'gh pr create --fill', 'gh api repos/o/r', 'gh.exe run list', '/usr/bin/gh pr view',
    'C:\\Program Files\\GitHub CLI\\gh.exe auth status', '(gh pr checks)', 'x | gh api -', 'GH_PAGER= gh pr list',
  ])('%s does', command => {
    expect(reachesGitHub(command)).toBe(true);
  });

  it.each([
    'git status', 'git commit -m "Push the button"', 'git log --oneline', 'npm test',
    'echo github.com', 'node tools/serve.ts', 'rg high', 'ls ghost', 'git fetch origin',
  ])('%s does not', command => {
    expect(reachesGitHub(command)).toBe(false);
  });
});

describe('the refusal', () => {
  it('lets a push and gh run with the session token', () => {
    expect(refusal('git push -u origin task-0.40', token)).toBeNull();
    expect(refusal('gh pr create --fill', token)).toBeNull();
  });

  it('refuses them with no token, or with one that is not fine-grained', () => {
    for (const t of [undefined, '', 'ghp_' + 'A1b2'.repeat(9), 'gho_x']) {
      expect(refusal('git push', t)).toMatch(/no session token/);
      expect(refusal('gh api repos/o/r', t)).toMatch(/no session token/);
    }
  });

  it('lets every other command run, token or not', () => {
    expect(refusal('npm test', undefined)).toBeNull();
    expect(refusal('git commit -m x', undefined)).toBeNull();
  });

  it('always refuses the probe word, which shows the guard is wired in', () => {
    expect(refusal(`echo ${PROBE}`, token)).toMatch(/wired in/);
    expect(refusal(`echo ${PROBE}`, undefined)).toMatch(/wired in/);
  });
});

describe('what Claude Code sends', () => {
  it('gives the command of a shell tool call, and nothing for any other', () => {
    expect(commandOf({ tool_input: { command: 'git push' } })).toBe('git push');
    expect(commandOf({ tool_input: { file_path: 'a.md' } })).toBeNull();
    expect(commandOf({ tool_input: null })).toBeNull();
    expect(commandOf({})).toBeNull();
    expect(commandOf(null)).toBeNull();
    expect(commandOf('git push')).toBeNull();
  });

  it('refuses a call it cannot read, and lets a call without a command through', () => {
    expect(judge('not json', token)).toMatch(/could not be read/);
    expect(judge(JSON.stringify({ tool_input: { file_path: 'a.md' } }), undefined)).toBeNull();
    expect(judge(call('git push'), undefined)).toMatch(/no session token/);
    expect(judge(call('git push'), token)).toBeNull();
  });
});

describe('the exit code', () => {
  it('is 2 with the reason written out when it refuses, 0 with nothing written when it lets the command run', () => {
    const written: string[] = [];
    const err = { write: (t: string) => written.push(t) };
    expect(run(call('git push'), undefined, err)).toBe(2);
    expect(written).toHaveLength(1);
    expect(written[0]).toMatch(/no session token[\s\S]*\n$/);
    expect(run(call('git push'), token, err)).toBe(0);
    expect(run(call('npm test'), undefined, err)).toBe(0);
    expect(written).toHaveLength(1);
  });
});

describe('the guard as Claude Code runs it', () => {
  const run = (command: string, env: Record<string, string | undefined>) => {
    /* the session's own token is not handed on: each test says what the guard sees */
    const base = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'GH_TOKEN'));
    return spawnSync(process.execPath, [join(ROOT, 'tools', 'session-guard.ts')], {
      input: call(command), env: { ...base, ...env }, encoding: 'utf8',
    });
  };

  it('exits 2 with its reason on stderr when a session without the token pushes', () => {
    const r = run('git push origin main', {});
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/no session token/);
  });

  it('exits 0, saying nothing, when the session holds the token', () => {
    const r = run('git push origin main', { GH_TOKEN: token });
    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
  });

  it('exits 0 for a command that does not reach GitHub', () => {
    expect(run('npm test', {}).status).toBe(0);
  });
});
