/* The repository itself: its documents, its inputs, and what must never be in it. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NOT_OURS, ROOT, drift, git, ignoredBy, read, trackedLinks, trackedSubmodules, walk } from '../helpers/repo.ts';

/** The sessions' own settings on the owner's PC, with the session token (0.40, Q38): git
    ignores the file, which a test below holds, so like every file git ignores no test
    reads it (security.md SEC-034). */
const LOCAL_SETTINGS = '.claude/settings.local.json';
const ignored = ignoredBy(ROOT);
const everything = walk('.', NOT_OURS).filter(f => !ignored(f));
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

  it('a submodule, which a checkout could fill from another repository (SEC-017)', () => {
    expect(trackedSubmodules(ROOT)).toEqual([]);
    expect(existsSync(join(ROOT, '.gitmodules'))).toBe(false);
  });

  const scan = (pattern: RegExp, allow: (hit: string, file: string) => boolean = () => false): string[] => {
    const hits: string[] = [];
    for (const f of texts) {
      for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(pattern)) {
        /* a hit is named by its start alone: what a failing test prints reaches whoever reads
           the run, a session's transcript or CI's public log, and a token can sit inside an
           address that another scan finds (security.md SEC-034) */
        if (!allow(m[0], f)) hits.push(`${f}: ${m[0].slice(0, 11)}${m[0].length > 11 ? '…' : ''}`);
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

  const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\bAKIA[0-9A-Z]{16}\b|\b(?:password|passwd|secret|api[_-]?key)\s*[:=]\s*['"][^'"]{6,}['"]/gi;

  it('no secret: no key, token or password written out', () => {
    expect(scan(SECRET)).toEqual([]);
  });

  it('no secret: the scan knows a fine-grained token and a classic one', () => {
    /* built from pieces, so that this file holds none */
    const one = new RegExp(SECRET.source, 'i');
    expect(one.test(`"GH_TOKEN": "github_pat_${'A1b2'.repeat(10)}"`)).toBe(true);
    expect(one.test(`ghp_${'A1b2'.repeat(9)}`)).toBe(true);
    expect(one.test('github_pat_ is how a fine-grained token begins')).toBe(false);
  });

  it('the sessions\' own settings, with their token: ignored by git and not tracked (0.40)', () => {
    expect(() => git(ROOT, 'check-ignore', '-q', LOCAL_SETTINGS)).not.toThrow();
    expect(git(ROOT, 'ls-files', '--', LOCAL_SETTINGS)).toBe('');
    /* the scans' own list leaves it out where it exists, on the owner's PC; CI has none */
    if (existsSync(join(ROOT, LOCAL_SETTINGS))) expect(ignored(LOCAL_SETTINGS)).toBe(true);
    expect(everything).not.toContain(LOCAL_SETTINGS);
    expect(ignored('.claude/settings.json')).toBe(false);
  });

  interface Hook { matcher: string; hooks: { type: string; command: string }[] }
  const shared = JSON.parse(read('.claude', 'settings.json')) as {
    env?: unknown; permissions: { ask: string[]; deny: string[] }; hooks?: { PreToolUse?: Hook[] };
  };

  it('the sessions\' shared settings set no environment, where a token would go (0.40)', () => {
    expect(Object.keys(shared)).not.toContain('env');
  });

  it('the sessions\' shared settings ask before a command that could drop or print the token, and refuse reading its file (0.40, Q40)', () => {
    const { ask, deny } = shared.permissions;
    for (const shell of ['Bash', 'PowerShell']) {
      expect(ask).toContain(`${shell}(*GH_TOKEN*)`);
      expect(ask).toContain(`${shell}(*settings.local.json*)`);
    }
    for (const rule of ['Bash(env)', 'Bash(env *)', 'Bash(*/env *)', 'Bash(printenv*)', 'Bash(*/printenv*)', 'PowerShell(*Env:*)', 'PowerShell(*env:*)']) {
      expect(ask).toContain(rule);
    }
    expect(deny).toContain('Read(/.claude/settings.local.json)');
  });

  it('the sessions\' shared settings leave a plain push and reading GitHub unasked, and ask or refuse the rest (Q42)', () => {
    const { ask, deny } = shared.permissions;
    for (const shell of ['Bash', 'PowerShell']) {
      for (const gone of ['git push*', 'git * push*', 'gh *']) expect(ask).not.toContain(`${shell}(${gone})`);
      for (const kept of [
        'git push *--de*', 'git push -d*', 'git push * :*', 'git push *--mi*', 'git push *--al*', 'git push *--ta*',
        'git * push *--de*', 'git * push -d*', 'git -c *', 'git * -c *', 'git tag*', 'git remote*', 'git config*',
        'git credential*', 'git * credential*', 'git send-email*', '*git.exe *', '*gh.exe *', 'gh -*',
        'gh auth*', 'gh repo*', 'gh secret*', 'gh variable*', 'gh ruleset*', 'gh workflow*', 'gh release*', 'gh gist*',
        'gh issue*', 'gh pr merge*', 'gh pr comment*', 'gh pr review*', 'gh pr close*', 'gh pr edit*', 'gh pr checkout*',
        'gh run rerun*', 'gh run cancel*', 'gh run download*',
        'gh api *-X*', 'gh api *--method*', 'gh api *-f*', 'gh api *-F*', 'gh api *--field*', 'gh api *--raw-field*',
        'gh api *--input*', 'gh api graphql*',
      ]) expect(ask, kept).toContain(`${shell}(${kept})`);
      for (const refused of [
        'git push --force*', 'git push -f*', 'git push * --force*', 'git push * -f*', 'git push +*', 'git push * +*',
        'git * push --force*', 'git * push * --force*', 'git * push * +*', 'gh repo delete*',
      ]) expect(deny, refused).toContain(`${shell}(${refused})`);
    }
  });

  it('every rule for one shell has its twin for the other, but for words only one shell has (0.41)', () => {
    const { ask, deny } = shared.permissions;
    const bashOnly = new Set(['env', 'env *', '*/env *', 'printenv*', '*/printenv*']);
    const powerShellOnly = new Set(['*Env:*', '*env:*']);
    for (const list of [ask, deny]) {
      const of = (shell: string): string[] => list.filter(r => r.startsWith(`${shell}(`)).map(r => r.slice(shell.length + 1, -1));
      expect(of('Bash').filter(r => !bashOnly.has(r) && !of('PowerShell').includes(r))).toEqual([]);
      expect(of('PowerShell').filter(r => !powerShellOnly.has(r) && !of('Bash').includes(r))).toEqual([]);
    }
  });

  it('the sessions\' shared settings run the guard before every command of either shell (SEC-035)', () => {
    const guard = (shared.hooks?.PreToolUse ?? []).filter(h => h.matcher === 'Bash|PowerShell')
      .flatMap(h => h.hooks).filter(h => h.type === 'command' && h.command.includes('tools/session-guard.ts'));
    expect(guard).toHaveLength(1);
    expect(guard[0]!.command).toBe('node "$CLAUDE_PROJECT_DIR/tools/session-guard.ts"');
    /* and a session does not change the guard unasked, by the Edit tool or a shell */
    for (const rule of ['Edit(/tools/session-guard.ts)', 'Bash(*session-guard.ts*)', 'PowerShell(*session-guard.ts*)']) {
      expect(shared.permissions.ask).toContain(rule);
    }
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
    if (!/^src\/(sw|sw-core|shell\/release)\.ts$/.test(f)) expect(code).not.toMatch(/\bfetch\b/);
    if (f !== 'src/shell/shell.ts') expect(code).not.toMatch(/serviceWorker/);
  });

  it('asks the network from one module of the shell, which the lint rule holds too (security.md SEC-037)', () => {
    const askers = src.filter(f => /\bfetch\b/.test(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
    expect(askers.sort()).toEqual(['src/shell/release.ts', 'src/sw-core.ts', 'src/sw.ts']);
    const lint = read('eslint.config.js');
    expect(lint).toContain("const ASKERS = ['src/shell/release.ts', 'src/sw.ts', 'src/sw-core.ts'];");
    expect(lint).toMatch(/ignores: ASKERS,\s*rules: \{\s*'no-restricted-globals': \['error', \.\.\.globals, \{ name: 'fetch'/);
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

describe('the tools\' install scripts (security.md SEC-011)', () => {
  it('are the two that were read, which CI and the set-up keep off', () => {
    const lock = JSON.parse(read('package-lock.json')) as { packages: Record<string, { hasInstallScript?: boolean }> };
    const withScripts = Object.entries(lock.packages).filter(([, p]) => p.hasInstallScript === true).map(([name]) => name);
    expect(withScripts.sort()).toEqual(['node_modules/esbuild', 'node_modules/fsevents']);
  });
});

/* A workflow runs with GitHub's rights, on code a pull request's author wrote
   (security.md principle 5, SEC-015). Read as text: a rule written another way
   passes these, so `security` reads every workflow too. */
describe('the workflows', () => {
  const workflows = everything.filter(f => f.startsWith('.github/workflows/'));
  const text = (f: string): string => read(f);
  const CI = '.github/workflows/ci.yml';
  const ON_MAIN = "if: github.event_name == 'push' && github.ref == 'refs/heads/main'";
  /** A job's lines, from its name under `jobs:` to the next job. */
  const job = (f: string, name: string): string => {
    const t = text(f);
    const start = t.indexOf(`\n  ${name}:\n`);
    if (start < 0) return '';
    const rest = t.slice(start + 1);
    const next = rest.slice(1).search(/\n {2}[a-z][\w-]*:\n/);
    return next < 0 ? rest : rest.slice(0, next + 2);
  };

  it('exist, as YAML files, the checks among them', () => {
    expect(workflows).toContain('.github/workflows/ci.yml');
    for (const f of workflows) expect(f).toMatch(/\.yml$/);
  });

  it.each(workflows)('%s may only read, and holds no secret, but for the job that publishes', f => {
    expect(text(f)).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(text(f)).not.toMatch(/write-all|secrets\./);
    const writes = [...text(f).matchAll(/^\s*([\w-]+):\s*write\b/gm)].map(m => m[1]);
    expect(text(f).match(/:\s*write\b/g) ?? []).toHaveLength(writes.length);
    expect(writes).toEqual(f === CI ? ['pages', 'id-token'] : []);
    if (f === CI) expect(job(f, 'deploy')).toMatch(/\n {4}permissions:\n {6}pages: write\n {6}id-token: write\n/);
  });

  it.each(workflows)('%s starts on no event that runs a stranger\'s code with the repository\'s rights', f => {
    expect(text(f)).not.toMatch(/pull_request_target|workflow_run/);
  });

  it.each(workflows)('%s uses only GitHub\'s own actions, each pinned by commit', f => {
    const uses = [...text(f).matchAll(/^\s*(?:- )?uses:\s*(\S+)/gm)].map(m => m[1]!);
    expect(uses.length).toBeGreaterThan(0);
    for (const u of uses) expect(u).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/);
  });

  it.each(workflows)('%s checks out without keeping the job\'s token', f => {
    const checkouts = text(f).match(/uses:\s*actions\/checkout@/g) ?? [];
    expect(text(f).match(/persist-credentials: false/g) ?? []).toHaveLength(checkouts.length);
    expect(text(f)).not.toMatch(/submodules:(?!\s*false\b)/);
  });

  it.each(workflows)('%s runs commands of one line each, naming no event text', f => {
    const runs = text(f).split('\n').filter(l => /^\s*(?:- )?run:/.test(l));
    for (const r of runs) {
      expect(r).not.toMatch(/run:\s*[|>]/);
      expect(r).not.toContain('${{');
    }
  });

  it.each(workflows)('%s installs the tools from the lock file with their install scripts off', f => {
    const installs = text(f).match(/\bnpm (?:ci|install|i)\b[^\n]*/g) ?? [];
    for (const i of installs) expect(i).toBe('npm ci --ignore-scripts');
  });

  it.each(workflows)('%s runs only the tools of the lock file, never fetching one', f => {
    for (const n of text(f).match(/\bnpx\b[^\n]*/g) ?? []) expect(n).toMatch(/^npx --no /);
  });

  it('publishes only for a push to main, from a job that runs none of the repository\'s code (SEC-015)', () => {
    const deploy = job(CI, 'deploy');
    expect(deploy).toContain('\n    needs: test\n');
    expect(deploy).toContain(`\n    ${ON_MAIN}\n`);
    expect(deploy).toMatch(/\n {4}environment:\n {6}name: github-pages\n/);
    expect(deploy).toMatch(/\n {4}concurrency:\n {6}group: pages\n {6}cancel-in-progress: false\n/);
    expect(deploy).not.toMatch(/run:|checkout|upload|cache/);
    expect([...deploy.matchAll(/uses:\s*(\S+)/g)].map(m => m[1]!.split('@')[0])).toEqual(['actions/deploy-pages']);
  });

  it('hands the deploy job the very site the browser tests ran on, straight after them', () => {
    const steps = job(CI, 'test').split(/\n {6}- /).slice(1);
    const at = steps.findIndex(s => /^run: npm test$/m.test(s) || s.includes('\n        run: npm test\n'));
    expect(at).toBeGreaterThan(-1);
    const next = steps[at + 1] ?? '';
    expect(next).toContain('uses: actions/upload-pages-artifact@');
    expect(next).toContain(`\n        ${ON_MAIN}\n`);
    expect(next).toMatch(/\n {10}path: dist\/\n/);
    expect(text(CI).match(/upload-pages-artifact/g)).toHaveLength(1);
  });

  it('never stops a run on main halfway, since it may be publishing', () => {
    expect(text(CI)).toMatch(/^ {2}cancel-in-progress: \$\{\{ github\.ref != 'refs\/heads\/main' \}\}$/m);
    expect(text(CI)).not.toMatch(/cancel-in-progress: true/);
  });

  it('runs the checks on the whole history, which the inputs test needs', () => {
    expect(text('.github/workflows/ci.yml')).toMatch(/fetch-depth: 0/);
    expect(text('.github/workflows/ci.yml')).toMatch(/run: npm test$/m);
  });
});
