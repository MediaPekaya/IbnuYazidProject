#!/usr/bin/env node
/* Makluman kemas kini kepada semua pengguna (push ke bar notifikasi telefon, tablet dan komputer).
     node alat/maklum.mjs --semak   semak ayat & nombor dalam public/kemas-kini.json (dipanggil oleh terbit.sh)
     node alat/maklum.mjs --uji     kira penerima dan sahkan mesej, tanpa menghantar apa-apa
     node alat/maklum.mjs           hantar. Jalankan SELEPAS deploy hosting. Selamat diulang: peranti yang sudah menerima dilangkau.
   Perlu FIREBASE_TOKEN dan ujian/node_modules (npm install dalam ujian/). Alamat push pengguna tidak pernah dipaparkan. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const PROJEK = 'kalendar-nota-bayu', HOS = `https://${PROJEK}.firebaseapp.com`, mod = process.argv[2] || '';
const tamat = (t) => { console.error('BERHENTI: ' + t); process.exit(1); };
const senarai = JSON.parse(readFileSync(new URL('../public/kemas-kini.json', import.meta.url))), x = senarai[0];
/* ---------- ayat mesti lengkap, dua bahasa dan formal ---------- */
const SEMBANG = /\b(aku|kau|korang|hang|je|jer|jew|tak|nak|dah|ni|tu|ke apa|gila|weh|bro|gonna|wanna|gotta|guys|hey|cool|awesome)\b/i;
if (senarai.some((s, i) => !Number.isInteger(s.id) || (i && s.id >= senarai[i - 1].id))) tamat('nombor id mesti menurun, terbaharu di atas');
if (!/^\d{4}-\d\d-\d\d$/.test(x.tarikh)) tamat('tarikh mesti YYYY-MM-DD');
for (const b of ['ms', 'en']) { const t = x[b]; if (!t?.tajuk || !t.ringkas || !t.isi?.length) tamat(`ayat ${b} tidak lengkap (tajuk, ringkas, isi)`); if (t.tajuk.length > 70 || t.ringkas.length > 170) tamat(`ayat ${b} terlalu panjang untuk bar notifikasi`); const s = [t.tajuk, t.ringkas, ...t.isi].join(' ').match(SEMBANG); if (s) tamat(`gunakan ayat formal: "${s[0]}" (${b})`); }
const live = await fetch(`${HOS}/kemas-kini.json?${Date.now()}`).then((r) => (r.ok && /json/.test(r.headers.get('content-type')) ? r.json() : [])).catch(() => tamat('laman tidak dapat dicapai'));
if (mod === '--semak') { if ((live[0]?.id || 0) >= x.id) tamat(`tambah makluman baharu dalam public/kemas-kini.json (id ${live[0].id + 1}). Untuk pembetulan kecil keluaran yang sama: ./terbit.sh --senyap`); console.log(`Makluman ${x.id}: ${x.ms.tajuk}`); process.exit(0); }
if (mod !== '--uji' && JSON.stringify(live[0]) !== JSON.stringify(x)) tamat('laman live belum memuatkan makluman ini; deploy hosting dahulu');
/* ---------- akses pelayan (pemilik projek) ---------- */
if (!process.env.FIREBASE_TOKEN) tamat('FIREBASE_TOKEN tiada');
const { getAccessToken } = createRequire(new URL('../ujian/', import.meta.url))('firebase-tools/lib/auth.js');
const H = { Authorization: 'Bearer ' + (await getAccessToken(process.env.FIREBASE_TOKEN, ['https://www.googleapis.com/auth/cloud-platform'])).access_token, 'Content-Type': 'application/json', 'x-goog-user-project': PROJEK };
const FS = `https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents`, panggil = async (u, o = {}) => { const r = await fetch(u, { headers: H, ...o }); return [r.status, await r.json().catch(() => ({}))]; };
const peranti = []; let akhir = null;
for (;;) { const [s, L] = await panggil(FS + ':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'peranti', allDescendants: true }], orderBy: [{ field: { fieldPath: '__name__' } }], limit: 500, ...(akhir ? { startAt: { before: false, values: [{ referenceValue: akhir }] } } : {}) } }) }); if (s !== 200) tamat(`senarai peranti: ${s} ${L[0]?.error?.message || L.error?.message || ''}`); const D = L.filter((d) => d.document).map((d) => d.document); peranti.push(...D.map((d) => ({ nama: d.name, id: d.name.split('/').pop(), t: d.fields.t?.stringValue, b: d.fields.b?.stringValue === 'ms' ? 'ms' : 'en', j: d.fields.j?.stringValue, masa: +(d.fields.masa?.integerValue || d.fields.masa?.doubleValue || 0) }))); if (D.length < 500) break; akhir = D.at(-1).name; }
/* satu peranti yang pernah digunakan oleh dua akaun: ikut pendaftaran terkini */
const unik = [...new Map(peranti.filter((p) => p.t).sort((a, b) => a.masa - b.masa).map((p) => [p.id, p])).values()];
const rekod = `${FS}/maklum/${x.id}`, [rs, r] = await panggil(rekod); if (rs !== 200 && rs !== 404) tamat('rekod penghantaran: ' + rs); const sudah = new Set((r.fields?.siap?.arrayValue?.values || []).map((v) => v.stringValue)), sasar = unik.filter((p) => !sudah.has(p.id));
console.log(`Makluman ${x.id} "${x.ms.tajuk}": ${unik.length} peranti berdaftar (${unik.filter((p) => p.j === 'apk').length} APK, ${unik.filter((p) => p.j !== 'apk').length} web), ${sasar.length} belum menerima`);
const kira = { siap: 0, mati: 0, gagal: 0 }, ralat = {}; let i = 0;
const hantar = async (p) => {
  const m = { token: p.t, data: { kk: String(x.id), tajuk: x[p.b].tajuk, isi: x[p.b].ringkas }, android: { priority: 'HIGH', ttl: '604800s', collapse_key: 'kemas_kini' }, webpush: { headers: { Urgency: 'high', TTL: '604800' } } };
  for (let k = 0; k < 3; k++) { const [s, j] = await panggil(`https://fcm.googleapis.com/v1/projects/${PROJEK}/messages:send`, { method: 'POST', body: JSON.stringify({ message: m, validate_only: mod === '--uji' }) }).catch(() => [0, {}]); if (s === 200) { kira.siap++; sudah.add(p.id); return; } const kod = j.error?.details?.find((d) => d.errorCode)?.errorCode || j.error?.status || String(s); if (kod === 'UNREGISTERED') { kira.mati++; if (mod !== '--uji') await panggil(`https://firestore.googleapis.com/v1/${p.nama}`, { method: 'DELETE' }); return; } if (s && s < 500 && s !== 429 || k === 2) { kira.gagal++; ralat[kod] = (ralat[kod] || 0) + 1; return; } await new Promise((z) => setTimeout(z, 1500 * 2 ** k)); }
};
await Promise.all(Array.from({ length: 20 }, async () => { while (i < sasar.length) await hantar(sasar[i++]); }));
if (mod !== '--uji' && kira.siap) { const [s] = await panggil(rekod, { method: 'PATCH', body: JSON.stringify({ fields: { masa: { integerValue: String(Date.now()) }, siap: { arrayValue: { values: [...sudah].map((v) => ({ stringValue: v })) } } } }) }); if (s !== 200) console.error('AMARAN: rekod penghantaran tidak disimpan', s); }
console.log(`${mod === '--uji' ? 'UJIAN SAHAJA, tiada yang dihantar. Sah' : 'Dihantar'}: ${kira.siap} · peranti yang sudah membuang aplikasi: ${kira.mati} · gagal: ${kira.gagal}`, Object.keys(ralat).length ? ralat : '');
process.exit(kira.gagal ? 1 : 0);
