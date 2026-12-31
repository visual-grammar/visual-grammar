/* The built site, as a host would serve it. tests/setup/build.ts has just built it. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE } from '../../src/site-data.ts';
import { pagesOf } from '../../src/shell/site.ts';
import { RELEASE_FILE, offlineFiles } from '../../tools/build.ts';
import { DIST, ROOT, read, walk } from '../helpers/repo.ts';

/** The one content security policy every page carries (security.md SEC-002, decision #24).
    Inline style stays allowed: the tenses page, the shell's own styles and the drawings use it.
    A worker obeys no page's policy, so the only one a page may start is the site's own, by its
    address on Pages and on this machine, at any port (SEC-019). */
const WORKERS = ['https://visual-grammar.github.io/visual-grammar/sw.js', 'http://127.0.0.1:*/sw.js'];
const POLICY = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self'",
  "connect-src 'self'", `worker-src ${WORKERS.join(' ')}`, "manifest-src 'self'", "object-src 'none'",
  "base-uri 'none'", "form-action 'none'", "frame-src 'none'",
].join('; ');

const files = walk('dist').map(f => f.slice('dist/'.length));
const text = (f: string): string => readFileSync(join(DIST, f), 'utf8');
/** A page without its policy, which alone may name an address in full; that it is there, and is
    word for word the one above, is a test of its own. */
const besidePolicy = (f: string): string => text(f).replace(`content="${POLICY}"`, '');
const pages = files.filter(f => f.endsWith('.html'));
const textFiles = files.filter(f => /\.(html|css|js|json|map|webmanifest)$/.test(f));

/* Every address a page or a style writes, in whatever attribute a browser would fetch or go to,
   and however it is quoted (security.md SEC-020): Firefox sends the request for an image a
   `srcset` names before it asks the policy. */
function references(html: string): string[] {
  const out: string[] = [];
  const attr = /(?<=[\s"'/])(background|src|href|xlink:href|poster|data|action|formaction|ping|srcset|imagesrcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
  for (const m of html.matchAll(attr)) {
    const value = m[2] ?? m[3] ?? m[4] ?? '';
    if (/srcset$/i.test(m[1]!)) out.push(...value.split(',').map(c => c.trim().replace(/\s+[\d.]+[wx]$/, '')));
    else if (/^ping$/i.test(m[1]!)) out.push(...value.trim().split(/\s+/));
    else out.push(value);
  }
  for (const m of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) out.push(m[1]!);
  return out;
}

/* The only way an address is written: a place on the page, or a file from where the page
   stands, by plain names. It has no `//`, no `\\`, no scheme, and does not start at the root. */
const ADDRESS = /^(?:#[\w-]*|(?:\.\.\/)*\w[\w.-]*(?:\/\w[\w.-]*)*(?:#[\w-]*)?)$/;
/* What `references` cannot read, or a browser reads as something else: so no page and no style
   writes it at all. The four named entities are the ones the pages use in their words. */
const UNREADABLE = /(?<!\*)\/\s*\/|\\|h\s*t\s*t\s*p\s*s?\s*:|@import|image-set\(|&(?:#|(?!(?:amp|lt|gt|nbsp);)\w+;)/i;
/* What loads a document or moves the page's addresses, by a tag or an attribute. */
const FRAMES = /<(?:base|i?frame|object|embed|form)\b|srcdoc/i;

/** What is wrong with the way a page, or a style of the site, writes its addresses (SEC-020). */
const badAddresses = (css: string): string[] => [
  ...references(css).filter(ref => !ADDRESS.test(ref)),
  ...(UNREADABLE.exec(css) ?? []),
];
/** What a page loads and runs besides the shell, its own script and its one style sheet. Any file
    of the site runs as a script when a script tag names it, a style sheet too, since Pages sends
    no `nosniff` (SEC-022): so the tags are compared whole, but for the shell's `data-` names. */
function badLoads(f: string, html: string): string[] {
  const up = '../'.repeat(f.split('/').length - 1);
  const topic = SITE.languages.some(l => l.topics.some(t => t.href === f));
  const good = [`<script src="${up}assets/shell.js">`, ...(topic ? [`<script src="${posix.basename(f).replace(/\.html$/, '.js')}">`] : []),
    `<link rel="stylesheet" href="${up}assets/${topic ? 'topic' : 'site'}.css">`];
  const found = [...html.matchAll(/<(?:script|link)\b[^>]*>/gi)].map(m => m[0].replace(/(?<=") data-[a-z]+="[\w-]*"/g, ''));
  return [
    ...found.filter((tag, i) => !good.includes(tag) || found.indexOf(tag) !== i),
    ...good.filter(tag => !found.includes(tag)).map(tag => `no ${tag}`),
    ...(FRAMES.exec(html) ?? []),
  ];
}

describe('what is published', () => {
  it('is every page of the site map, with the shell, the worker and the app\'s files', () => {
    for (const p of pagesOf(SITE)) expect(files, p).toContain(p);
    for (const f of ['assets/shell.js', 'assets/site.css', 'assets/topic.css', 'sw.js', 'manifest.webmanifest', '.nojekyll']) expect(files).toContain(f);
  });

  it('has a script for every topic page, and each page loads its own', () => {
    for (const l of SITE.languages) {
      for (const t of l.topics) {
        if (!t.href) continue;
        const js = t.href.replace(/\.html$/, '.js');
        expect(files).toContain(js);
        expect(text(t.href)).toContain(`<script src="${posix.basename(js)}"></script>`);
      }
    }
  });

  it('holds no TypeScript, no research image and nothing but the kinds of file a site needs', () => {
    expect(files.filter(f => f.endsWith('.ts'))).toEqual([]);
    expect(files.filter(f => f.includes('topics-research'))).toEqual([]);
    const kinds = new Set(files.map(f => f.slice(f.lastIndexOf('.'))));
    expect([...kinds].sort()).toEqual(['.css', '.html', '.js', '.json', '.map', '.nojekyll', '.png', '.webmanifest']);
  });

  it('has no page outside the site map and no language folder without its page', () => {
    expect(pages.slice().sort()).toEqual(pagesOf(SITE).slice().sort());
  });
});

describe('every page', () => {
  it.each(pages)('%s is a complete document in a named language', f => {
    const html = text(f);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toMatch(/<html lang="[a-z-]+"/);
    expect(html).toMatch(/<meta charset="utf-8">/);
    expect(html).toMatch(/<meta name="viewport" content="width=device-width, initial-scale=1">/);
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]{20,}">/);
    expect(html.match(/<main[\s>]/g)).toHaveLength(1);
    expect(html.trimEnd().endsWith('</html>')).toBe(true);
  });

  it.each(pages)('%s loads the shell once, from the site\'s own assets', f => {
    const tags = [...text(f).matchAll(/<script src="([^"]*assets\/shell\.js)"[^>]*>/g)];
    expect(tags).toHaveLength(1);
    const depth = f.split('/').length - 1;
    expect(tags[0]![1]).toBe('../'.repeat(depth) + 'assets/shell.js');
  });

  it.each(pages)('%s points only at files that exist', f => {
    for (const ref of references(text(f))) {
      if (ref.startsWith('#')) continue;
      const target = posix.join(posix.dirname(f), ref.split('#')[0]!);
      expect(existsSync(join(DIST, target)), `${f} -> ${ref}`).toBe(true);
    }
  });

  it.each([...pages, ...files.filter(f => f.endsWith('.css'))])('%s names every address by plain names from where it stands, so that the site holds in a folder, as under /visual-grammar/ on Pages', f => {
    expect(badAddresses(besidePolicy(f))).toEqual([]);
  });

  it.each(pages)('%s runs the shell and its own script, loads one style sheet of the site, and nothing else', f => {
    expect(badLoads(f, text(f))).toEqual([]);
  });

  /* the two tests above are only as good as what they find */
  const HOST = '//203.0.113.7/p';
  it.each([
    `<img srcset="${HOST} 1x" alt="">`, `<img srcset="a.png 1x, ${HOST} 2x">`, `<source srcset='${HOST}'>`, `<img src="tenses.html"srcset="${HOST} 1x">`, `<img alt=' src="#' srcset="${HOST}">`,
    `<video poster=${HOST}></video>`, `<body background="${HOST}">`, `<button formaction="${HOST}">`, `<a href="#x" ping="x ${HOST}">`, `<use xlink:href="${HOST}"/>`, `<image href="${HOST}"/>`,
    `<img alt=""src="${HOST}">`, `<IMG SRC = "${HOST}">`, '<img src="http:203.0.113.7/p">', '<img src="http://203.0.113.7/../../tenses.html">', '<img src="\\\\203.0.113.7\\p">', '<img src="&#47;&#47;203.0.113.7/p">', '<img src="&sol;&sol;203.0.113.7/p">',
    `<i style="background:url(${HOST})">`, `<i style="background:URL(${HOST})">`, '<i style="background:url(&quot;x&quot;)">', `<style>@import "${HOST}";</style>`, '<style>@import "tenses.html";</style>', '<style>.a{background:image-set("x.png" 1x)}</style>', '<img src="/tenses.html">',
    /* a browser drops a tab or a line's end inside an address */
    `<img alt=' srcset="tenses.html ' src="/\t/203.0.113.7/p">`, '<set attributeName="href" to="/\n/203.0.113.7/p">', '<set attributeName="href" to="ht\ntp:203.0.113.7/p">',
  ])('an address written as %s would be caught', html => {
    expect(badAddresses(html)).not.toEqual([]);
  });

  it.each([
    '<script src="tenses.js"></script>', '<script src="prepositions.css"></script>', '<script src="../assets/topic.css"></script>', '<SCRIPT SRC="tenses.js"></SCRIPT>', '<script src="prepositions.js"></script>', '<script type="module" src="prepositions.js"></script>',
    `<script title='<script src="prepositions.js"></script>' src="prepositions.css"></script>`, `<iframe srcdoc="&lt;script src='prepositions.css'>&lt;/script>"></iframe>`, '<link rel="preload" href="tenses.js" as="script">', '<link rel="stylesheet" href="tenses.css">',
    '<base href="../arabic/">', '<object data="tenses.html"></object>', '<embed src="tenses.html">', '<form action="tenses.html"></form>',
  ])('a page that also held %s would be caught', html => {
    const f = 'english/prepositions.html', page = text(f);
    expect(badLoads(f, page)).toEqual([]);
    expect(badLoads(f, page.replace('</main>', `${html}</main>`))).not.toEqual([]);
  });

  it('would be caught without its own script or its style', () => {
    const f = 'english/prepositions.html', page = text(f);
    for (const tag of ['<script src="prepositions.js"></script>', '<link rel="stylesheet" href="../assets/topic.css">']) {
      expect(page).toContain(tag);
      expect(badLoads(f, page.replace(tag, '')), tag).toEqual([`no ${tag.replace('</script>', '')}`]);
    }
  });

  it('may name a place on the page, a page beside it, and one in another folder', () => {
    expect(references('<i data-src="x" data-href="y"></i> <p>src</p>')).toEqual([]);
    expect(badAddresses('<a href="#past-simple">a</a><a href="tenses.html#past-simple">b</a><a href="../index.html">c</a> bread &amp; butter')).toEqual([]);
  });

  it('lets a page start no worker but the one the shell registers, at the address the site has', () => {
    expect(files.filter(f => /(?:^|\/)sw\.js$/.test(f))).toEqual(['sw.js']);
    expect(read('.ai', 'infra.md')).toContain(`published at ${WORKERS[0]!.replace(/sw\.js$/, '')}`);
  });

  it('carries the policy security.md states', () => {
    expect(read('.ai', 'security.md').replace(/\s+/g, ' ')).toContain(`\`${POLICY}\``);
  });

  /* A policy in a <meta> governs only what comes after it, so it opens the head,
     with nothing before it, not even a comment. */
  it.each(pages)('%s opens its head with the site\'s content security policy, and with nothing else of its kind', f => {
    const html = text(f);
    const [doctype, open, head, policy] = html.split('\n', 4);
    expect(doctype).toBe('<!DOCTYPE html>');
    expect(open).toMatch(/^<html [^<>]*>$/);
    expect(head).toBe('<head>');
    expect(policy).toBe(`<meta http-equiv="Content-Security-Policy" content="${POLICY}">`);
    expect(html.match(/http-equiv/gi)).toHaveLength(1);
    /* the browser looks for the character set in the first 1024 bytes only */
    expect(Buffer.from(html).subarray(0, 1024).toString('latin1')).toContain('<meta charset="utf-8">');
  });

  it.each(pages)('%s carries no inline script and no inline handler', f => {
    const html = text(f);
    expect(html.match(/<script(?![^>]*\ssrc=)[^>]*>/g) ?? []).toEqual([]);
    expect(html.match(/\son[a-z]+\s*=\s*["']/g) ?? []).toEqual([]);
    expect(html).not.toMatch(/javascript:/i);
  });

  it.each(pages)('%s has unique ids', f => {
    const ids = [...text(f).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]!);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it.each(pages)('%s says something without JavaScript', f => {
    const html = text(f);
    expect(html.includes('<noscript>') || /<main[^>]*>[\s\S]*<h1/.test(html)).toBe(true);
  });
});

describe('nothing from another host', () => {
  /* The only addresses allowed in the built site: XML namespaces, which name a
     format and are never fetched. */
  const ALLOWED = [/^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xhtml|1999\/xlink|1998\/Math\/MathML)$/];

  it.each(textFiles)('%s names no other host', f => {
    const found = [...besidePolicy(f).matchAll(/(?:https?:|wss?:|ftp:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>\\]*/gi)]
      .map(m => m[0])
      .filter(u => !ALLOWED.some(a => a.test(u)));
    expect(found).toEqual([]);
  });

  it.each(textFiles)('%s holds no path from the machine that built it', f => {
    expect(text(f)).not.toMatch(/[A-Za-z]:[\\/]+Users|\/home\/|\/Users\/|file:\/\//);
  });

  it('has source maps that name their sources by relative path, without the code', () => {
    for (const f of files.filter(x => x.endsWith('.map'))) {
      const map = JSON.parse(text(f)) as { sources: string[]; sourcesContent?: unknown };
      expect(map.sourcesContent).toBeUndefined();
      for (const s of map.sources) expect(s, f).toMatch(/^(?:(?:\.\.\/)+src\/|<define:__[A-Z]+__>$)/);
    }
  });
});

describe('the app', () => {
  const manifest = JSON.parse(text('manifest.webmanifest')) as {
    name: string; short_name: string; start_url: string; scope: string; display: string;
    background_color: string; theme_color: string; icons: { src: string; sizes: string; type: string; purpose?: string }[];
  };

  it('has a manifest a browser can install from', () => {
    expect(manifest.name).toBe(SITE.name);
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.display).toBe('standalone');
    expect([manifest.start_url, manifest.scope]).toEqual(['./index.html', './']);
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/);
    expect(manifest.background_color).toMatch(/^#[0-9a-f]{6}$/);
    expect(manifest.icons.map(i => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some(i => i.purpose === 'maskable')).toBe(true);
    for (const i of manifest.icons) expect(i.src).not.toMatch(/^\//);
  });

  it('has every icon at the size it claims', () => {
    for (const i of manifest.icons) {
      const png = readFileSync(join(DIST, i.src));
      expect(png.subarray(1, 4).toString('latin1'), i.src).toBe('PNG');
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.src).toBe(i.sizes);
      expect(i.type).toBe('image/png');
    }
    const apple = readFileSync(join(DIST, 'assets/icons/apple-touch-icon.png'));
    expect([apple.readUInt32BE(16), apple.readUInt32BE(20)]).toEqual([180, 180]);
  });

  it('has a worker that keeps exactly the files of this build, under this build\'s cache name', () => {
    const sw = text('sw.js');
    const list = /\[("[^\]]*")\]/.exec(sw)?.[0] ?? '[]';
    expect((JSON.parse(list) as string[]).sort()).toEqual(offlineFiles(files).sort());
    expect(sw).toMatch(/"vg-[0-9a-f]{12}"/);
    expect(sw).not.toContain('__CACHE__');
    expect(sw).not.toContain('__PRECACHE__');
  });

  it('stamps the release into release.json, one line, at the root, and keeps it out of the worker\'s list', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string };
    const raw = text(RELEASE_FILE);
    expect(raw).toMatch(/^[^\n]*\n$/);
    expect(JSON.parse(raw)).toStrictEqual({ version: pkg.version, commit: process.env['GITHUB_SHA'] ?? null });
    expect(offlineFiles(files)).not.toContain(RELEASE_FILE);
    /* the worker names it once, to leave it alone (security.md SEC-037's first must), and never in its list */
    const sw = text('sw.js');
    const list = JSON.parse(/\[("[^\]]*")\]/.exec(sw)?.[0] ?? '[]') as string[];
    expect(list).not.toContain(RELEASE_FILE);
    expect(sw.split(JSON.stringify(RELEASE_FILE))).toHaveLength(2);
  });

  it('stamps the same release into the shell, and only the shell\'s entry reads it', () => {
    const release = JSON.parse(text(RELEASE_FILE)) as { version: string; commit: string | null };
    const shell = text('assets/shell.js');
    expect(shell).not.toContain('__RELEASE__');
    expect(shell).toContain(JSON.stringify(release.version));
    if (release.commit !== null) expect(shell).toContain(JSON.stringify(release.commit));
    const readers = walk('src').filter(f => f.endsWith('.ts') && read(f).includes('__RELEASE__'));
    expect(readers).toEqual(['src/shell/main.ts']);
  });

  it('serves the worker from the site\'s root, so that its scope is the whole site', () => {
    expect(dirname('sw.js')).toBe('.');
    expect(existsSync(join(DIST, 'sw.js'))).toBe(true);
  });
});

describe('weight', () => {
  /* budgets, in bytes: a page should open quickly on a slow connection */
  const BUDGET: Record<string, number> = { 'assets/shell.js': 40_000, 'assets/site.css': 8_000, 'assets/topic.css': 10_000, 'sw.js': 3_000 };

  it.each(Object.entries(BUDGET))('%s stays under its budget', (f, max) => {
    expect(statSync(join(DIST, f)).size).toBeLessThanOrEqual(max);
  });

  it('keeps every topic page, with its script, under 160 kB', () => {
    for (const l of SITE.languages) {
      for (const t of l.topics) {
        if (!t.href) continue;
        const size = statSync(join(DIST, t.href)).size + statSync(join(DIST, t.href.replace(/\.html$/, '.js'))).size;
        expect(size, t.href).toBeLessThanOrEqual(160_000);
      }
    }
  });
});
