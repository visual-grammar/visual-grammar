/* Builds the site: src/ -> dist/.

   - every file under src/ that is not TypeScript is copied as it is;
   - src/shell/main.ts becomes assets/shell.js;
   - a .ts file beside an .html file of the same name becomes that page's .js;
   - the release, package.json's version and the commit in GITHUB_SHA (null in
     a local build), goes into the shell and into release.json (#25);
   - src/sw.ts becomes sw.js, and is told the name of this build's cache and
     the list of files to keep for reading offline;
   - a script may read only files under src/: anything else stops the build.

   Run: node tools/build.ts */
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild, type BuildOptions, type Plugin } from 'esbuild';
import type { Release } from '../src/shell/release.ts';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC = join(ROOT, 'src');
export const DIST = join(ROOT, 'dist');

/** Folders under src/ that never reach the site. */
export const NOT_PUBLISHED = ['topics-research'];

const posix = (p: string): string => p.split(sep).join('/');

/** Every file under `dir`, as paths relative to it with forward slashes, sorted.
    Only plain files and folders: a link, or anything else, stops the build, since
    a link would publish whatever it points at (security.md SEC-006). */
export async function listFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  const walk = async (d: string): Promise<void> => {
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (!NOT_PUBLISHED.includes(e.name)) await walk(p);
      } else if (e.isFile()) out.push(posix(relative(dir, p)));
      else throw new Error(`${posix(relative(dir, p))} is not a plain file or folder (a link?): only plain files are built (security.md SEC-006)`);
    }
  };
  await walk(dir);
  return out.sort();
}

/** `file`'s path inside `root`, with every link along both followed; null if it lies outside. */
async function pathInside(root: string, file: string): Promise<string | null> {
  const [r, f] = await Promise.all([realpath(root), realpath(file)]);
  return f === r ? '' : f.startsWith(r + sep) ? f.slice(r.length + 1) : null;
}

/** Whether `file`, with every link along its path followed, still lies inside `root` (SEC-006). */
export async function staysInside(root: string, file: string): Promise<boolean> {
  return (await pathInside(root, file)) !== null;
}

/** Why a script may not load `file`, or null if it may. The bundler reads whatever
    a script imports, wherever it lies and whatever its kind, and writes it into the
    published script: `../../.git/config` with `{ type: 'text' }` would be
    published (security.md SEC-016). So a file must lie under `src`, outside any
    folder that is never published; and it may not name a source map, which the
    bundler would read wherever it lies, without asking (SEC-023, SEC-024). */
async function refusal(src: string, file: string): Promise<string | null> {
  const inside = await pathInside(src, file);
  if (inside === null) return 'is outside src/: a script may read only files under src/ (security.md SEC-016)';
  if (inside.split(sep).some(part => NOT_PUBLISHED.includes(part))) return 'is in a folder that is never published (security.md SEC-024)';
  if ((await readFile(file, 'utf8')).includes('sourceMappingURL')) return 'names a source map, which the bundler would read wherever it lies (security.md SEC-023)';
  return null;
}

/** Every file the bundler would load into a script comes through here first. */
function onlyFrom(src: string): Plugin {
  return {
    name: 'only-src',
    setup(b) {
      b.onLoad({ filter: /.*/, namespace: 'file' }, async args => {
        const why = await refusal(src, args.path);
        return why === null ? undefined : { errors: [{ text: `${posix(relative(src, args.path))} ${why}` }] };
      });
    },
  };
}

/** How every script of the site is bundled, reading only from `src`. The
    TypeScript settings are the project's own, named, so that the bundler looks
    for no other: a `tsconfig.json` under `src/` could name any file in its
    `extends`, which the bundler would read without asking (SEC-023). */
export function scriptOptions(src: string): BuildOptions {
  return {
    bundle: true,
    format: 'iife',
    target: 'es2020',
    minify: true,
    sourcemap: 'linked',
    sourcesContent: false,
    legalComments: 'none',
    logLevel: 'warning',
    absWorkingDir: ROOT,
    tsconfig: join(ROOT, 'tsconfig.json'),
    plugins: [onlyFrom(src)],
  };
}

/** A page script: a .ts file with an .html file of the same name beside it. */
export function pageEntries(files: readonly string[]): string[] {
  const set = new Set(files);
  return files.filter(f => f.endsWith('.ts') && set.has(f.slice(0, -3) + '.html'));
}

/** The name of a build's cache: changes whenever any published file changes. */
export function cacheName(hashes: readonly string[]): string {
  const h = createHash('sha256');
  for (const x of hashes) h.update(x);
  return 'vg-' + h.digest('hex').slice(0, 12);
}

/** What the service worker keeps for reading offline: every published file a
    browser can ask for. Not source maps, not the worker itself, not
    release.json, which a page asks the host for past every cache (#25), and not
    files whose name starts with a dot, which a host may refuse to serve. */
export function offlineFiles(files: readonly string[]): string[] {
  return files.filter(f => !f.endsWith('.map') && f !== 'sw.js' && f !== RELEASE_FILE
    && !f.split('/').some(part => part.startsWith('.')));
}

/** The file a page reads to learn which release the site now serves (#25). */
export const RELEASE_FILE = 'release.json';

/** The release a build stamps (#25): package.json's version, three numbers, and
    the commit GitHub Actions names in GITHUB_SHA. Without that variable it is a
    local build, whose commit is null. Anything malformed stops the build. */
export function releaseOf(version: unknown, sha: string | undefined): Release {
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`package.json: the version ${JSON.stringify(version)} is not three numbers`);
  }
  if (sha === undefined) return { version, commit: null };
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`GITHUB_SHA ${JSON.stringify(sha)} is not 40 lowercase hex digits`);
  return { version, commit: sha };
}

/** The release of a build made now, from the project's package.json and the environment. */
export async function currentRelease(): Promise<Release> {
  const pkg: unknown = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));
  const version = typeof pkg === 'object' && pkg !== null && 'version' in pkg ? pkg.version : undefined;
  return releaseOf(version, process.env['GITHUB_SHA']);
}

export interface BuildResult {
  files: string[];
  cache: string;
  release: Release;
}

/** What a build says when it is done. */
export function summary(r: BuildResult, ms: number): string {
  const stamp = r.release.commit === null ? 'a local build' : `commit ${r.release.commit.slice(0, 7)}`;
  return `built ${r.files.length} files into dist/ in ${ms} ms (release ${r.release.version}, ${stamp}; cache ${r.cache})`;
}

/** Builds the site into `out`, which is emptied first: `dist/` unless a test names
    another folder. A test may give the release to stamp, held to the same rules;
    otherwise it is package.json's and the environment's. */
export async function build(out: string = DIST, stamp?: Release): Promise<BuildResult> {
  /* before anything is removed: a malformed stamp stops the build with the folder as it was */
  const release = stamp ? releaseOf(stamp.version, stamp.commit ?? undefined) : await currentRelease();
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  const src = await listFiles(SRC);
  for (const f of src.filter(f => !f.endsWith('.ts'))) {
    await mkdir(dirname(join(out, f)), { recursive: true });
    await cp(join(SRC, f), join(out, f));
  }

  const common = scriptOptions(SRC);

  const scripts: Record<string, string> = { 'assets/shell': join(SRC, 'shell', 'main.ts') };
  for (const f of pageEntries(src)) scripts[f.slice(0, -3)] = join(SRC, f);
  await esbuild({ ...common, entryPoints: scripts, outdir: out, define: { __RELEASE__: JSON.stringify(release) } });
  await writeFile(join(out, RELEASE_FILE), JSON.stringify(release) + '\n');

  /* the service worker is built last: it carries the list of everything else */
  const files = offlineFiles(await listFiles(out));
  const hashes: string[] = [];
  for (const f of files) {
    hashes.push(f, createHash('sha256').update(await readFile(join(out, f))).digest('hex'));
  }
  const cache = cacheName(hashes);
  if (existsSync(join(SRC, 'sw.ts'))) {
    await esbuild({
      ...common,
      entryPoints: { sw: join(SRC, 'sw.ts') },
      outdir: out,
      define: { __CACHE__: JSON.stringify(cache), __PRECACHE__: JSON.stringify(files) },
    });
  }
  return { files: await listFiles(out), cache, release };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now();
  const r = await build();
  console.log(summary(r, Date.now() - t));
}
