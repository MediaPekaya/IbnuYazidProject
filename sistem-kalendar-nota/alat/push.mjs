/* Bahagian kongsi maklum.mjs dan promo.mjs: akses pelayan (pemilik projek), dokumen Firestore dan penghantaran push.
   Perlu FIREBASE_TOKEN dan ujian/node_modules (npm install dalam ujian/). Alamat push pengguna tidak pernah dipaparkan. */
import { createRequire } from 'node:module';
export const PROJEK = 'kalendar-nota-bayu', HOS = `https://${PROJEK}.firebaseapp.com`;
export const tamat = (t) => { console.error('BERHENTI: ' + t); process.exit(1); };
/* ---------- ayat mesti lengkap, dua bahasa dan formal ---------- */
const SEMBANG = /\b(aku|kau|korang|hang|je|jer|jew|tak|nak|dah|ni|tu|ke apa|gila|weh|bro|gonna|wanna|gotta|guys|hey|cool|awesome)\b/i;
export function formal(tajuk, ringkas, isi, b) { if (!tajuk || !ringkas || !isi?.length) tamat(`ayat ${b} tidak lengkap (tajuk, ringkas, isi)`); if (tajuk.length > 70 || ringkas.length > 170) tamat(`ayat ${b} terlalu panjang untuk bar notifikasi`); const s = [tajuk, ringkas, ...isi].join(' ').match(SEMBANG); if (s) tamat(`gunakan ayat formal: "${s[0]}" (${b})`); }
export const kemasKiniLive = () => fetch(`${HOS}/kemas-kini.json?${Date.now()}`).then((r) => (r.ok && /json/.test(r.headers.get('content-type')) ? r.json() : [])).catch(() => tamat('laman tidak dapat dicapai'));
const FS = `https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents`; let H;
export async function panggil(u, o = {}) {
  if (!H) { if (!process.env.FIREBASE_TOKEN) tamat('FIREBASE_TOKEN tiada'); const { getAccessToken } = createRequire(new URL('../ujian/', import.meta.url))('firebase-tools/lib/auth.js'); H = { Authorization: 'Bearer ' + (await getAccessToken(process.env.FIREBASE_TOKEN, ['https://www.googleapis.com/auth/cloud-platform'])).access_token, 'Content-Type': 'application/json', 'x-goog-user-project': PROJEK }; }
  const r = await fetch(u, { headers: H, ...o }); return [r.status, await r.json().catch(() => ({}))];
}
/* ---------- dokumen Firestore ---------- */
const nilai = (x) => (x === null ? { nullValue: null } : typeof x === 'string' ? { stringValue: x } : typeof x === 'boolean' ? { booleanValue: x } : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x }) : Array.isArray(x) ? { arrayValue: { values: x.map(nilai) } } : { mapValue: { fields: medan(x) } });
const medan = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, nilai(v)]));
const asal = (v) => ('stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(asal) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, asal(x)])) : null);
export async function baca(laluan) { const [s, d] = await panggil(`${FS}/${laluan}`); if (s === 404) return null; if (s !== 200) tamat(`membaca ${laluan.split('/')[0]}: ${s}`); return asal({ mapValue: { fields: d.fields || {} } }); }
export async function tulis(laluan, d) { const [s, j] = await panggil(`${FS}/${laluan}`, { method: 'PATCH', body: JSON.stringify({ fields: medan(d) }) }); if (s !== 200) tamat(`menulis ${laluan.split('/')[0]}: ${s} ${j.error?.message || ''}`); }
/** nombor makluman yang pernah dihantar: { id: 'kemaskini' | 'promo' }. Kemas kini dan kod promo berkongsi satu siri nombor kerana APK hanya memaparkan nombor yang lebih besar. */
export async function nomborTerpakai() { const [s, j] = await panggil(`${FS}/maklum?pageSize=300&mask.fieldPaths=jenis`); if (s !== 200) tamat('rekod penghantaran: ' + s); return Object.fromEntries((j.documents || []).map((d) => [+d.name.split('/').pop(), d.fields?.jenis?.stringValue || 'kemaskini'])); }
/* ---------- penghantaran ---------- */
async function semuaPeranti() {
  const L0 = []; let akhir = null;
  for (;;) { const [s, L] = await panggil(FS + ':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'peranti', allDescendants: true }], orderBy: [{ field: { fieldPath: '__name__' } }], limit: 500, ...(akhir ? { startAt: { before: false, values: [{ referenceValue: akhir }] } } : {}) } }) }); if (s !== 200) tamat(`senarai peranti: ${s} ${L[0]?.error?.message || L.error?.message || ''}`); const D = L.filter((d) => d.document).map((d) => d.document); L0.push(...D.map((d) => ({ nama: d.name, id: d.name.split('/').pop(), t: d.fields.t?.stringValue, b: d.fields.b?.stringValue === 'ms' ? 'ms' : 'en', j: d.fields.j?.stringValue, masa: +(d.fields.masa?.integerValue || d.fields.masa?.doubleValue || 0) }))); if (D.length < 500) break; akhir = D.at(-1).name; }
  /* satu peranti yang pernah digunakan oleh dua akaun: ikut pendaftaran terkini */
  return [...new Map(L0.filter((p) => p.t).sort((a, b) => a.masa - b.masa).map((p) => [p.id, p])).values()];
}
/** hantar satu makluman kepada semua peranti; selamat diulang (peranti yang sudah menerima dilangkau). ayat = { ms: { tajuk, isi }, en: { … } } */
export async function kirim({ id, jenis, ayat, kod = '', uji = false }) {
  const unik = await semuaPeranti(), r = await baca('maklum/' + id), sudah = new Set(r?.siap || []), sasar = unik.filter((p) => !sudah.has(p.id));
  console.log(`Makluman ${id} "${ayat.ms.tajuk}": ${unik.length} peranti berdaftar (${unik.filter((p) => p.j === 'apk').length} APK, ${unik.filter((p) => p.j !== 'apk').length} web), ${sasar.length} belum menerima`);
  const kira = { siap: 0, mati: 0, gagal: 0 }, ralat = {}; let i = 0;
  const hantar = async (p) => {
    const m = { token: p.t, data: { kk: String(id), tajuk: ayat[p.b].tajuk, isi: ayat[p.b].isi, b: p.b, ...(kod ? { kod } : {}) }, android: { priority: 'HIGH', ttl: '2419200s', collapse_key: kod ? 'promo' : 'kemas_kini' }, webpush: { headers: { Urgency: 'high', TTL: '2419200' } } };
    for (let k = 0; k < 3; k++) { const [s, j] = await panggil(`https://fcm.googleapis.com/v1/projects/${PROJEK}/messages:send`, { method: 'POST', body: JSON.stringify({ message: m, validate_only: uji }) }).catch(() => [0, {}]); if (s === 200) { kira.siap++; sudah.add(p.id); return; } const e = j.error?.details?.find((d) => d.errorCode)?.errorCode || j.error?.status || String(s); if (e === 'UNREGISTERED') { kira.mati++; if (!uji) await panggil(`https://firestore.googleapis.com/v1/${p.nama}`, { method: 'DELETE' }); return; } if (s && s < 500 && s !== 429 || k === 2) { kira.gagal++; ralat[e] = (ralat[e] || 0) + 1; return; } await new Promise((z) => setTimeout(z, 1500 * 2 ** k)); }
  };
  await Promise.all(Array.from({ length: 20 }, async () => { while (i < sasar.length) await hantar(sasar[i++]); }));
  if (!uji) await tulis('maklum/' + id, { masa: Date.now(), jenis, siap: [...sudah] });
  console.log(`${uji ? 'UJIAN SAHAJA, tiada yang dihantar. Sah' : 'Dihantar'}: ${kira.siap} · peranti yang sudah membuang aplikasi: ${kira.mati} · gagal: ${kira.gagal}`, Object.keys(ralat).length ? ralat : '');
  return kira.gagal;
}
