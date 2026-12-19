/* The shell's entry: built into assets/shell.js. A page loads it in <head>
   and says what it is on the tag:

     <script src="../assets/shell.js" data-lang="en" data-topic="tenses"></script>   a topic page
     <script src="../assets/shell.js" data-lang="en"></script>                        a language page
     <script src="assets/shell.js" data-page="home"></script>                         the home page

   The build gives it the release it stamps (#25); nothing else reads that constant. */
import { SITE } from '../site-data.ts';
import type { Release } from './release.ts';
import { startShell } from './shell.ts';

declare const __RELEASE__: Release;

const me = document.currentScript;
if (me instanceof HTMLScriptElement) {
  startShell(SITE, {
    src: me.src,
    lang: me.dataset.lang ?? null,
    topic: me.dataset.topic ?? null,
    page: me.dataset.page ?? null,
  }, __RELEASE__);
} else {
  console.error('shell.js: load it with a plain <script src> tag in <head>');
}
