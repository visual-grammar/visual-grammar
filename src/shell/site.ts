/* Reading the site map: what a page is, what a language has, and the rules
   the map itself keeps. */
import type { Language, Site, Topic } from '../site-data.ts';

export function findLanguage(site: Site, code: string | null | undefined): Language | null {
  return site.languages.find(l => l.code === code) ?? null;
}

export function findTopic(lang: Language | null, id: string | null | undefined): Topic | null {
  return (lang && id ? lang.topics.find(t => t.id === id) : null) ?? null;
}

/** "1 of 4 topics ready", or "4 topics planned" when none is. */
export function progress(l: Language): string {
  const n = l.topics.length;
  const r = l.topics.filter(t => t.href).length;
  return r ? `${r} of ${n} topics ready` : `${n} topics planned`;
}

/** What the home page's search looks in, for one language. */
export function findKey(l: Language): string {
  return [l.name, l.native, l.code].join(' ').toLowerCase();
}

/** Whether a language's key answers what was typed. Nothing typed matches all. */
export function matches(key: string, typed: string): boolean {
  const q = typed.trim().toLowerCase();
  return !q || key.includes(q);
}

/** The home page shows its search once the list is long enough to need it. */
export function wantsSearch(site: Site): boolean {
  return site.languages.length >= (site.searchFrom || 9);
}

const CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FOLDER = /^[a-z0-9]+(-[a-z0-9]+)*\/$/;

/** A path inside the site: relative, no scheme, no host, no climbing out. */
export function isLocalPath(p: string): boolean {
  return p !== '' && !/^[a-z][a-z0-9+.-]*:/i.test(p) && !p.startsWith('/') && !p.includes('\\') &&
    !p.split('/').includes('..') && !/[?#]/.test(p);
}

/** Everything wrong with a site map, as sentences. Empty when it is sound. */
export function validateSite(site: Site): string[] {
  const bad: string[] = [];
  const text = (where: string, v: unknown): void => {
    if (typeof v !== 'string' || !v.trim()) bad.push(`${where} is empty`);
  };
  text('name', site.name);
  text('tagline', site.tagline);
  text('intro', site.intro);
  text('why.title', site.why.title);
  if (!site.why.text.length) bad.push('why.text has no paragraph');
  site.why.text.forEach((p, i) => text(`why.text[${i}]`, p));
  if (site.repo !== '' && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(site.repo)) {
    bad.push('repo is neither empty nor a GitHub repository address');
  }
  if (!Number.isInteger(site.searchFrom) || site.searchFrom < 1) bad.push('searchFrom is not a positive whole number');
  if (!site.languages.length) bad.push('there is no language');

  const codes = new Set<string>();
  const paths = new Set<string>();
  for (const l of site.languages) {
    const at = `language "${l.code}"`;
    if (!CODE.test(l.code)) bad.push(`${at}: the code is not a language tag`);
    if (codes.has(l.code)) bad.push(`${at}: the code is used twice`);
    codes.add(l.code);
    text(`${at}: name`, l.name);
    text(`${at}: native`, l.native);
    text(`${at}: blurb`, l.blurb);
    if (!FOLDER.test(l.path)) bad.push(`${at}: the path "${l.path}" is not a folder name with a trailing slash`);
    if (paths.has(l.path)) bad.push(`${at}: the path is used twice`);
    paths.add(l.path);
    if (!l.topics.length) bad.push(`${at}: there is no topic`);

    const ids = new Set<string>();
    const hrefs = new Set<string>();
    for (const t of l.topics) {
      const tat = `${at}, topic "${t.id}"`;
      if (!ID.test(t.id)) bad.push(`${tat}: the id is not lower-case words joined by hyphens`);
      if (ids.has(t.id)) bad.push(`${tat}: the id is used twice`);
      ids.add(t.id);
      text(`${tat}: title`, t.title);
      text(`${tat}: desc`, t.desc);
      if (t.native !== undefined) text(`${tat}: native`, t.native);
      if (t.href !== undefined) {
        if (!isLocalPath(t.href)) bad.push(`${tat}: the href "${t.href}" leaves the site`);
        else if (t.href !== `${l.path}${t.id}.html`) bad.push(`${tat}: the href should be "${l.path}${t.id}.html"`);
        if (hrefs.has(t.href)) bad.push(`${tat}: the href is used twice`);
        hrefs.add(t.href);
      }
    }
  }
  return bad;
}

/** Every page the site map names, from the site's root. */
export function pagesOf(site: Site): string[] {
  return ['index.html', ...site.languages.flatMap(l =>
    [l.path + 'index.html', ...l.topics.flatMap(t => (t.href ? [t.href] : []))])];
}
