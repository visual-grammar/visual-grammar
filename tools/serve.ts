/* Serves dist/ on this machine only, for a preview and for the browser tests.

   Run: node tools/serve.ts [--port 8765] [--build] */
import { createServer, type Server } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, DIST } from './build.ts';

export const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/** The file a request path names inside `root`, or null when it points outside it. */
export function resolvePath(root: string, urlPath: string): string | null {
  let p: string;
  try { p = decodeURIComponent(urlPath.split('?')[0] ?? ''); } catch { return null; }
  if (p.includes('\0')) return null;
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(root, p));
  const base = resolve(root);
  return file === base || file.startsWith(base + sep) ? file : null;
}

/** The only address the preview listens on: this machine, never the network. */
export const LOCAL = '127.0.0.1';

/** Starts `server` on this machine only; every script that serves goes through here. */
export function listenLocal(server: Server, port: number, ready?: () => void): Server {
  return server.listen(port, LOCAL, ready);
}

/** Whether `file`, with every link along its path followed, still lies inside `root` (SEC-006). */
export async function staysInside(root: string, file: string): Promise<boolean> {
  const [r, f] = await Promise.all([realpath(root), realpath(file)]);
  return f === r || f.startsWith(r + sep);
}

/** Whether a request names this server itself. A page elsewhere that points its own
    name at this machine (DNS rebinding) sends its own name, and is refused (SEC-013). */
export function hostAllowed(host: string | undefined, port: number): boolean {
  return host === `${LOCAL}:${port}` || host === `localhost:${port}`;
}

export function createStaticServer(root: string = DIST): Server {
  return createServer((req, res) => {
    void (async () => {
      if (!hostAllowed(req.headers.host, req.socket.localPort ?? 0)) {
        res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not this host');
        return;
      }
      const file = req.method === 'GET' || req.method === 'HEAD' ? resolvePath(root, req.url ?? '/') : null;
      try {
        if (!file || !(await staysInside(root, file)) || !(await stat(file)).isFile()) throw new Error('not a file');
        const body = await readFile(file);
        res.writeHead(200, {
          'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
          'cache-control': 'no-store',
        });
        res.end(req.method === 'HEAD' ? undefined : body);
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
    })();
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--port');
  const port = i >= 0 ? Number(args[i + 1]) : 8765;
  if (args.includes('--build')) await build();
  listenLocal(createStaticServer(), port, () => {
    console.log(`serving dist/ at http://${LOCAL}:${port}/  (Ctrl+C stops it)`);
  });
}
