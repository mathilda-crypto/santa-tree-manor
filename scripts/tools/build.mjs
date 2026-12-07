// Bundle the manor's code into one file, web/manor.js (7 Dec, evening). The page used to load about 90 separate modules in
// its first second; the host (thesantatree.com) answers "429 Too Many Requests" to bursts like that, and a single refused
// module stops the whole manor. One minified file is one request. Run after every change to web/*.js:
//   cd scripts/tools && node build.mjs
// index.html loads manor.js; the separate files stay the source to work in.
import * as esbuild from 'esbuild';
import path from 'path'; import { fileURLToPath } from 'url';
const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web');
const three = { name: 'three-map', setup(b) {   // the same mapping as the import map in index.html
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(web, 'lib/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(web, 'lib/addons', a.path.slice('three/addons/'.length)) }));
} };
const r = await esbuild.build({ entryPoints: [path.join(web, 'app.js')], bundle: true, format: 'esm', minify: true, target: 'es2020',
  outfile: path.join(web, 'manor.js'), plugins: [three], legalComments: 'none', metafile: true, logLevel: 'warning' });
const out = Object.entries(r.metafile.outputs)[0];
console.log('manor.js', (out[1].bytes / 1024).toFixed(0) + ' KB from', Object.keys(r.metafile.inputs).length, 'files');
