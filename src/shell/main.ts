/* The shell's entry: built into assets/shell.js. A page loads it in <head>
   and says what it is on the tag:

     <script src="../assets/shell.js" data-lang="en" data-topic="tenses"></script>   a topic page
     <script src="../assets/shell.js" data-lang="en"></script>                        a language page
     <script src="assets/shell.js" data-page="home"></script>                         the home page   */
import { SITE } from '../site-data.ts';
import { startShell } from './shell.ts';

const me = document.currentScript;
if (me instanceof HTMLScriptElement) {
  startShell(SITE, {
    src: me.src,
    lang: me.dataset.lang ?? null,
    topic: me.dataset.topic ?? null,
    page: me.dataset.page ?? null,
  });
} else {
  console.error('shell.js: load it with a plain <script src> tag in <head>');
}
