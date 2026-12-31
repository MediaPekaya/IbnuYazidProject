#!/usr/bin/env node
/* Senarai semua fail aplikasi dengan cincangnya → fail.json. Dibaca oleh sw.js untuk menyimpan aplikasi pada peranti dan
   memuat turun hanya fail yang berubah semasa kemas kini. Dipanggil oleh terbit.sh selepas versi dicop.
     node alat/fail-json.mjs [folder]     (lalai: public) */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
const R = process.argv[2] || new URL('../public/', import.meta.url).pathname, cincang = (b) => createHash('sha256').update(b).digest('hex').slice(0, 20);
/* tidak disimpan pada peranti: dibaca terus daripada pelayan */
const LANGKAU = /^(sw\.js|(version|apk|fail)\.json|robots\.txt|api\/.*)$|(^|\/)\./;
const senarai = (d = '') => readdirSync(R + '/' + d).flatMap((n) => (statSync(`${R}/${d}${n}`).isDirectory() ? senarai(d + n + '/') : [d + n])).filter((f) => !LANGKAU.test(f)).sort();
const v = JSON.parse(readFileSync(R + '/version.json')).v, L = senarai(); let saiz = 0;
const f = Object.fromEntries(L.map((p) => { const b = readFileSync(R + '/' + p); saiz += b.length; return [p, cincang(b)]; }));
/* k: pengepala keselamatan (CSP) disimpan bersama fail; jika ia berubah, .html dan .js diambil semula walaupun isinya sama */
const k = cincang(JSON.stringify(JSON.parse(readFileSync(new URL('../firebase.json', import.meta.url))).hosting.headers)).slice(0, 6);
writeFileSync(R + '/fail.json', JSON.stringify({ v, k, f })); console.log(`fail.json: ${L.length} fail, ${(saiz / 1048576).toFixed(1)} MB`);
