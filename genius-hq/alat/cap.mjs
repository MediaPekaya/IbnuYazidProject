// cap isi setiap fail aset (src/asetcap.js). URL aset berubah hanya bila isinya berubah, jadi peranti boleh menyimpannya terus
import { createHash } from 'node:crypto'; import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const A = new URL('../aset/', import.meta.url), o = {}, jalan = d => { for (const e of readdirSync(new URL(d, A), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) e.isDirectory() ? jalan(d + e.name + '/') : o[d + e.name] = createHash('sha256').update(readFileSync(new URL(d + e.name, A))).digest('hex').slice(0, 8); };
jalan(''); writeFileSync(new URL('../src/asetcap.js', import.meta.url), 'export const CAP = ' + JSON.stringify(o) + ';\n');
