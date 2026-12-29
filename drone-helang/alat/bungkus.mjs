// Bungkus aplikasi (app.js), SDK bandar (sdk.js + sdk-inti.js, guna THREE milik bandar) dan klien kawalan jauh (klien.js).
import { build } from 'esbuild'; import { rm } from 'node:fs/promises';
const c = { bundle: true, minify: true, format: 'esm', target: ['chrome80', 'safari14', 'firefox80'] /* telefon lama juga */, logLevel: 'warning', legalComments: 'none' };
await rm('js', { recursive: true, force: true });
await build({ ...c, entryPoints: { app: 'src/main.js', 'manusia/app': 'src/manusia.js' }, outdir: '.', splitting: true, chunkNames: 'js/[name]-[hash]' });
await build({ ...c, entryPoints: { klien: 'src/klien.js' }, outdir: '.' });
await build({ ...c, entryPoints: { sdk: 'src/sdk.js' }, outdir: '.', external: ['./sdk-inti.js', './klien.js'] });
const luar = { name: 'three-luar', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'luar' })); b.onLoad({ filter: /.*/, namespace: 'luar' }, () => ({ contents: 'module.exports = globalThis.__HELANG_THREE;', loader: 'js' })); } };
await build({ ...c, entryPoints: { 'sdk-inti': 'src/sdk-inti.js' }, outdir: '.', plugins: [luar], external: ['./klien.js'] });
console.log('siap');
