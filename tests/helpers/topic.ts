/* The style of a topic page, as the tests read it: what every topic page shares, then its own (decision #26). */
import { read } from './repo.ts';

/** src/assets/topic.css, which every topic page loads before its own style. */
export const SHARED = read('src', 'assets', 'topic.css').replace(/\r\n/g, '\n');

/** The style a page carries itself; `page` is its path under src/. */
export function ownStyle(page: string): string {
  const css = /<style>([\s\S]*)<\/style>/.exec(read('src', page))?.[1];
  if (css === undefined) throw new Error(`${page} has no <style>`);
  return css.replace(/\r\n/g, '\n');
}
/** All of a page's style, in the order a browser reads it. */
export const styleOf = (page: string): string => SHARED + ownStyle(page);

export type Tokens = Readonly<Record<string, string>>;
/** The custom properties declared in the first rule the pattern finds in a style; the test fails if it finds none. */
export function declared(css: string, re: RegExp): Tokens {
  const body = re.exec(css)?.[1];
  if (body === undefined) throw new Error(`the style has no ${re.source}`);
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1] ?? '', (m[2] ?? '').trim()]));
}
/** A style's tokens: in light, in dark by the system's wish and by the reader's choice, and on paper if it sets them. */
export const tokensOf = (css: string): { light: Tokens; system: Tokens; chosen: Tokens } => ({
  light: declared(css, /(?:^|\n):root\{([^}]*)\}/),
  system: declared(css, /@media \(prefers-color-scheme: dark\)\{\s*:root:not\(\[data-theme="light"\]\)\{([^}]*)\}/),
  chosen: declared(css, /:root\[data-theme="dark"\]\{([^}]*)\}/),
});
/** The shared style's, with those of contrast mode on a dark ground; on a light one it takes those of paper. */
export const TOKENS = {
  ...tokensOf(SHARED),
  print: declared(SHARED, /@media print, \(forced-colors: active\) and \(prefers-color-scheme: light\)\{\s*:root\[data-theme\],:root:not\(\[data-theme\]\)\{([^}]*)\}/),
  contrast: declared(SHARED, /@media \(forced-colors: active\) and \(prefers-color-scheme: dark\)\{\s*:root\[data-theme="light"\]\{([^}]*)\}/),
};
