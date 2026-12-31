#!/usr/bin/env node
/* Makluman kemas kini kepada semua pengguna: push ke bar notifikasi (telefon, tablet, komputer) dan simpanan dalam peti notifikasi setiap akaun.
     node alat/maklum.mjs --semak   semak ayat & nombor dalam public/kemas-kini.json (dipanggil oleh terbit.sh)
     node alat/maklum.mjs --uji     kira penerima dan sahkan mesej, tanpa menghantar apa-apa
     node alat/maklum.mjs --gambar kad.webp   hantar kad ucapan ("ucapan": true dalam kemas-kini.json). Gambar disimpan dalam dokumen notis, bukan dalam laman atau repo
     node alat/maklum.mjs           hantar. Jalankan SELEPAS deploy hosting. Selamat diulang: peranti yang sudah menerima dilangkau. */
import { readFileSync } from 'node:fs';
import { tamat, formal, kemasKiniLive, nomborTerpakai, kirim, baca, tulis } from './push.mjs';
const mod = process.argv[2] || '', senarai = JSON.parse(readFileSync(new URL('../public/kemas-kini.json', import.meta.url))), x = senarai[0];
if (senarai.some((s, i) => !Number.isInteger(s.id) || (i && s.id >= senarai[i - 1].id))) tamat('nombor id mesti menurun, terbaharu di atas');
if (!/^\d{4}-\d\d-\d\d$/.test(x.tarikh)) tamat('tarikh mesti YYYY-MM-DD');
for (const b of ['ms', 'en']) formal(x[b]?.tajuk, x[b]?.ringkas, x[b]?.isi, b);
const live = await kemasKiniLive();
/* kod promo turut menggunakan siri nombor yang sama */
const bebas = async () => { const T = await nomborTerpakai(), m = Math.max(0, ...Object.keys(T).map(Number)); if (T[x.id] === 'promo' || (!T[x.id] && x.id < m)) tamat(`nombor ${x.id} sudah digunakan oleh kod promo; guna id ${m + 1}`); };
if (mod === '--semak') { if ((live[0]?.id || 0) >= x.id) tamat(`tambah makluman baharu dalam public/kemas-kini.json (id ${live[0].id + 1} atau lebih besar). Untuk pembetulan kecil keluaran yang sama: ./terbit.sh --senyap`); if (process.env.FIREBASE_TOKEN) await bebas(); console.log(`Makluman ${x.id}: ${x.ms.tajuk}`); process.exit(0); }
if (mod !== '--uji' && JSON.stringify(live[0]) !== JSON.stringify(x)) tamat('laman live belum memuatkan makluman ini; deploy hosting dahulu');
await bebas(); const ayat = { ms: { tajuk: x.ms.tajuk, isi: x.ms.ringkas }, en: { tajuk: x.en.tajuk, isi: x.en.ringkas } };
/* salinan kekal dalam peti notifikasi: ditulis sekali sahaja, dan tidak dihidupkan semula jika admin telah memadamnya */
let kad = {}; if (x.ucapan && mod !== '--uji') { const i = process.argv.indexOf('--gambar'), fail = i > 0 && process.argv[i + 1], b = fail ? readFileSync(fail) : tamat('kad ucapan memerlukan --gambar <fail.webp>'); if (b.toString('latin1', 8, 12) !== 'WEBP' || b.length > 640000) tamat('gambar mesti WebP, paling besar 640 KB'); kad = { gb: 'data:image/webp;base64,' + b.toString('base64') }; }
const jenis = x.ucapan ? 'ucapan' : 'kemaskini'; if (mod !== '--uji' && !(await baca('maklum/' + x.id))) await tulis('notis/kk-' + x.id, { jenis, ...ayat, ...kad, masa: Date.now() });
process.exit((await kirim({ id: x.id, jenis, ayat, uji: mod === '--uji' })) ? 1 : 0);
