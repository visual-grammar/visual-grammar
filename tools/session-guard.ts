/* A guard for agent sessions (security.md SEC-035, Q42). Sessions push and call GitHub
   unasked only with the session token, a fine-grained token for this repository alone
   (#22), which Claude Code puts in their environment from `.claude/settings.local.json`.
   A session started where that file is not, such as a worktree, has the shared rules but
   no token, and a push or a `gh` command there would fall back to the owner's own login.
   Claude Code runs this before every command of either shell tool (`.claude/settings.json`,
   PreToolUse) and refuses such a command when the session holds no session token.

   It also refuses, always, a command naming the probe word, so that a session can show
   the guard is wired in by running `echo session-guard-probe`, which harms nothing if not.

   Run by Claude Code: node tools/session-guard.ts, with the tool call as JSON on stdin.
   Exit 2 refuses the command, its reason on stderr; exit 0 lets it run. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** How GitHub's fine-grained tokens begin; the owner's own login is not one. */
export const TOKEN_PREFIX = 'github_pat_';

/** The word whose refusal shows that the guard runs. */
export const PROBE = 'session-guard-probe';

/** Whether a shell command would reach GitHub with a stored credential: a push, or `gh`,
    however it is named (`gh`, `gh.exe`, by a path). Git's own words are lower case, and
    `push` is matched so; a message that says "push" in a token-less session is refused
    too, which costs a question and nothing more. */
export function reachesGitHub(command: string): boolean {
  const push = /\b[Gg][Ii][Tt](?:\.[Ee][Xx][Ee])?\b[^\n;&|]*\bpush\b/;
  const gh = /(?:^|[\s;&|(`'"\\/])gh(?:\.exe)?(?=$|[\s;&|)`'"])/i;
  return push.test(command) || gh.test(command);
}

/** Why a command is refused, or null when it may run. */
export function refusal(command: string, token: string | undefined): string | null {
  if (command.includes(PROBE)) return `Refused by tools/session-guard.ts: the probe word "${PROBE}". The guard is wired in.`;
  if (!reachesGitHub(command) || token?.startsWith(TOKEN_PREFIX)) return null;
  return 'Refused by tools/session-guard.ts: this session holds no session token (GH_TOKEN, a '
    + 'fine-grained token, from .claude/settings.local.json in the repository\'s own folder), '
    + 'so a push or a gh command would use the owner\'s own login. Start the session in the '
    + 'repository\'s own folder, or ask the owner (security.md SEC-035).';
}

/** The command of a tool call as Claude Code sends it, or null when it carries none. */
export function commandOf(event: unknown): string | null {
  if (typeof event !== 'object' || event === null) return null;
  const input = (event as { tool_input?: unknown }).tool_input;
  if (typeof input !== 'object' || input === null) return null;
  const command = (input as { command?: unknown }).command;
  return typeof command === 'string' ? command : null;
}

/** The guard's answer to what Claude Code sent: the reason to refuse, or null. A call that
    cannot be read is refused: Claude Code always sends JSON, so it is not a tool call. */
export function judge(stdin: string, token: string | undefined): string | null {
  let event: unknown;
  try { event = JSON.parse(stdin); } catch { return 'Refused by tools/session-guard.ts: the tool call could not be read.'; }
  const command = commandOf(event);
  return command === null ? null : refusal(command, token);
}

/** The exit code for what Claude Code sent: 2 refuses the command, its reason written
    out; 0 lets it run, saying nothing. */
export function run(stdin: string, token: string | undefined, err: { write(text: string): unknown }): number {
  const why = judge(stdin, token);
  if (why === null) return 0;
  err.write(why + '\n');
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = run(readFileSync(0, 'utf8'), process.env['GH_TOKEN'], process.stderr);
}
