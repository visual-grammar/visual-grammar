/* Builds, then serves. `npm run dev` runs this under node --watch-path=src,
   which starts it again whenever a file under src/ changes. */
import { build } from './build.ts';
import { LOCAL, createStaticServer, listenLocal } from './serve.ts';

const r = await build();
console.log(`built ${r.files.length} files`);
listenLocal(createStaticServer(), 8765, () => {
  console.log(`http://${LOCAL}:8765/  (rebuilds when src/ changes; reload the page)`);
});
