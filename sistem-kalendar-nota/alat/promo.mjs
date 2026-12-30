#!/usr/bin/env node
/* Kod promo langganan Pro. Kod disimpan dalam Firestore sahaja: JANGAN tulis kod sebenar dalam repo, commit atau README.
     node alat/promo.mjs                                      senaraikan kod yang ada
     node alat/promo.mjs KOD --bulan 2 --tahun 8              cipta kod, simpan dalam peti notifikasi semua pengguna dan hantar push (butang "Salin kod")
       [--tamat 2027-03-31]  hari terakhir (waktu Malaysia)   [--uji]  semak sahaja, tiada yang ditulis atau dihantar
     node alat/promo.mjs KOD --bulan 2 --tahun 8 --baharu 2026-12-31   kod untuk akaun yang didaftarkan mulai tarikh itu: senyap, tanpa push atau kad
     node alat/promo.mjs KOD --mati | --hidup                 tutup atau buka semula kod */
import { tamat, formal, kemasKiniLive, nomborTerpakai, kirim, baca, tulis, panggil, PROJEK } from './push.mjs';
const A = process.argv.slice(2), ada = (n) => A.includes('--' + n), opt = (n) => { const i = A.indexOf('--' + n); return i < 0 ? '' : A[i + 1] || ''; }, KOD = A[0] && !A[0].startsWith('--') ? A[0].toUpperCase() : '';
if (!KOD) { const [s, j] = await panggil(`https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents/promo?pageSize=300`); if (s !== 200) tamat('senarai promo: ' + s); for (const d of j.documents || []) { const n = d.name.split('/').pop(), p = await baca('promo/' + n); console.log(n, p); } process.exit(0); }
if (!/^[A-Z0-9][A-Z0-9-]{2,22}[A-Z0-9]$/.test(KOD)) tamat('kod mesti 4 hingga 24 aksara: huruf, nombor dan sempang');
const lama = await baca('promo/' + KOD);
if (ada('mati') || ada('hidup')) { if (!lama) tamat('kod tiada'); await tulis('promo/' + KOD, { ...lama, aktif: ada('hidup') }); console.log(KOD, ada('hidup') ? 'dibuka' : 'ditutup'); process.exit(0); }
const bulan = +opt('bulan'), tahun = +opt('tahun'), g = (await baca('umum/pelan'))?.harga || { bulan: 6, tahun: 30 }, hari = (t, h) => { const m = Date.parse(`${t}T${h}+08:00`); if (!/^\d{4}-\d\d-\d\d$/.test(t) || !m) tamat('tarikh mesti YYYY-MM-DD'); return m; };
if (!(bulan >= 0 && bulan < g.bulan && tahun >= 0 && tahun < g.tahun && bulan + tahun > 0)) tamat(`diskaun mesti kurang daripada harga (RM${g.bulan} sebulan, RM${g.tahun} setahun)`);
if (ada('tamat') && hari(opt('tamat'), '23:59:59') < Date.now()) tamat('tarikh tamat sudah berlalu');
const rm = (n) => 'RM' + n.toFixed(2), tk = (b) => new Date(hari(opt('tamat'), '23:59:59')).toLocaleDateString(b === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' });
const disk = { ms: [bulan && `${rm(bulan)} untuk langganan bulanan`, tahun && `${rm(tahun)} untuk langganan tahunan`].filter(Boolean).join(' dan '), en: [bulan && `${rm(bulan)} off the monthly plan`, tahun && `${rm(tahun)} off the yearly plan`].filter(Boolean).join(' and ') };
const senyap = ada('baharu'), ayat = senyap
  ? { ms: { tajuk: 'Selamat datang ke Kalendar Nota', isi: `Kod promo khas untuk pengguna baharu: diskaun ${disk.ms}. Kod ini boleh digunakan apabila langganan Pro dibuka.` }, en: { tajuk: 'Welcome to Kalendar Nota', isi: `A promo code for new users: ${disk.en}. You can use it once Pro subscriptions open.` } }
  : { ms: { tajuk: 'Kod promo Kalendar Nota Pro', isi: `Diskaun ${disk.ms}${ada('tamat') ? `, sah sehingga ${tk('ms')}` : ''}.` }, en: { tajuk: 'Kalendar Nota Pro promo code', isi: `${disk.en}${ada('tamat') ? `, valid until ${tk('en')}` : ''}.` } };
for (const b of ['ms', 'en']) formal(ayat[b].tajuk, ayat[b].isi, [ayat[b].isi], b);
const masa = Date.now(), dok = { bulan, tahun, aktif: true, masa, ...(ada('tamat') ? { tamat: hari(opt('tamat'), '23:59:59') } : {}), ...(senyap ? { sejak: hari(opt('baharu'), '00:00:00') } : {}) };
if (senyap) { console.log(KOD, dok, ayat); if (ada('uji')) process.exit(0); await tulis('promo/' + KOD, dok); await tulis('notis_baharu/aluan', { jenis: 'aluan', ...ayat, kod: KOD, masa, sejak: dok.sejak }); console.log('Siap: kod pengguna baharu disimpan dalam peti notifikasi mereka sahaja, tanpa push.'); process.exit(0); }
/* hantaran yang terhenti di tengah jalan disambung dengan nombor yang sama */
const T = await nomborTerpakai(), dulu = await baca('notis/promo-' + KOD), id = dulu?.no || Math.max(0, (await kemasKiniLive())[0]?.id || 0, ...Object.keys(T).map(Number)) + 1;
console.log(KOD, dok, ayat, 'nombor makluman', id);
if (!ada('uji')) { if (!lama) await tulis('promo/' + KOD, dok); if (!dulu) await tulis('notis/promo-' + KOD, { jenis: 'promo', ...ayat, kod: KOD, masa, no: id }); }
/* kod turut ditulis dalam ayat push: iPhone dan APK lama tidak menyokong butang salin */
process.exit((await kirim({ id, jenis: 'promo', kod: KOD, uji: ada('uji'), ayat: { ms: { tajuk: ayat.ms.tajuk, isi: `Kod: ${KOD}. ${ayat.ms.isi}` }, en: { tajuk: ayat.en.tajuk, isi: `Code: ${KOD}. ${ayat.en.isi}` } } })) ? 1 : 0);
