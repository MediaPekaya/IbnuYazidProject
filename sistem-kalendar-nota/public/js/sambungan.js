/* Sambungan AI & aplikasi lain, untuk akaun admin sahaja (dikunci dalam firestore.rules). AI atau aplikasi yang memegang API key menghantar tarikh dan nota ke peti api_masuk,
   dan aplikasi ini memindahkannya ke kalendar atau nota. Key hanya boleh menambah (lihat firestore.rules). */
import * as W from './awan.js';
import { D, F, dok, kol, simpan, dengar } from './awan.js';
import { h, ikon, butang, toast, sahkan, esc } from './ui.js';
import { _t, KOD } from './bahasa.js';
import { API_URL, API_HANTAR } from './konfig.js';
import { salinTeks, pro, cfg } from './pelan.js';
import { bersih, notaBaru } from './dokumen.js';
const ULANG = { daily: 'harian', weekly: 'mingguan', monthly: 'bulanan', yearly: 'tahunan' }, WARNA = '#8f7bf0';
const rawak = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let s = ''; while (s.length < 32) for (const x of crypto.getRandomValues(new Uint8Array(48))) if (x < 224 && s.length < 32) s += A[x % 56]; return s; };

/* ---------- terima ---------- */
/** teks biasa atau Markdown ringkas (# tajuk, - senarai, 1. nombor, **tebal**) → HTML nota yang selamat */
export function keHtml(tajuk, teks) {
  const sel = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '$1 ($2)'), out = [`<h1>${sel(tajuk)}</h1>`]; let jenis = '', L = []; const tutup = () => { if (L.length) out.push(`<${jenis}>${L.join('')}</${jenis}>`); L = []; jenis = ''; };
  for (const b of String(teks || '').replace(/\r/g, '').split('\n')) { let m; const t = b.trim(); if (!t) { tutup(); continue; } if ((m = t.match(/^#{1,6}\s+(.+)$/))) { tutup(); if (m[1].replace(/\*/g, '') !== tajuk || out.length > 1) out.push(`<h2>${sel(m[1])}</h2>`); continue; } if ((m = t.match(/^(?:([-*•])|\d{1,3}[.)])\s+(.+)$/))) { const j = m[1] ? 'ul' : 'ol'; if (j !== jenis) tutup(); jenis = j; L.push(`<li>${sel(m[2])}</li>`); continue; } tutup(); out.push(`<p>${sel(t)}</p>`); }
  tutup(); if (out.length === 1) out.push('<p><br></p>'); return bersih(out.join(''));
}
/* id tetap daripada id kiriman: dua peranti yang menerima serentak menulis rekod yang sama, bukan dua salinan */
async function terima(id, x) {
  const kini = Date.now(), idB = 'ai' + id.replace(/[^\w-]/g, '').slice(0, 58);
  if (x.type === 'note') await simpan('notes', idB, { ...notaBaru(cfg().reka[0], pro()), html: keHtml(x.title.trim(), x.text), dicipta: kini, dikemas: kini }, false);
  else await simpan('events', idB, { tajuk: x.title.trim().slice(0, 120), butiran: String(x.text || '').slice(0, 1000), tarikh: x.date, masa: x.time || '', ingat: Number.isFinite(x.remind) ? Math.max(-1, Math.min(10080, Math.round(x.remind))) : 0, ulang: ULANG[x.repeat] || 'tiada', warna: WARNA, bunyi: D.profil?.bunyi || 'kotak_muzik', siap: false, dicipta: kini, dikemas: kini }, false);
  await F.deleteDoc(F.doc(W.db, 'api_masuk', id));
}
let key = '', lepas = [], lukisSemula = null; const sedang = new Set(); const tutupDengar = () => { lepas.forEach((f) => f()); lepas = []; };
function pantau() {
  lepas.splice(1).forEach((f) => f()); if (!key) return;
  lepas.push(F.onSnapshot(F.query(kol('api_masuk'), F.where('key', '==', key), F.limit(40)), async (q) => {
    if (q.metadata.fromCache) return; const L = q.docs.filter((d) => !sedang.has(d.id)); if (!L.length) return; let tj = '', n = 0;
    for (const d of L) { sedang.add(d.id); try { await terima(d.id, d.data()); n++; tj = d.data().title; } catch (e) { console.warn('sambungan', e.code || e); sedang.delete(d.id); } }
    if (n) toast(n > 1 ? _t`${n} perkara baharu ditambah melalui sambungan AI` : _t`Ditambah melalui sambungan AI: ${tj.slice(0, 60)}`, { ik: 'kilauan', ms: 5000 });
  }, () => {}));
}
/** dipanggil selepas log masuk */
export function mulaSambungan() { tutupDengar(); key = ''; sedang.clear(); if (!D.admin) return; lepas.push(F.onSnapshot(dok('sambungan', D.uid), (d) => { const k = d.exists() ? d.data().key : ''; if (k === key) return; key = k; pantau(); lukisSemula?.(); }, () => {})); }
dengar('tutup', tutupDengar);

/* ---------- arahan untuk AI ---------- */
export const linkTekan = (k) => `${API_URL}#key=${k}`;
export function arahanAI(k) {
  const c = (o) => JSON.stringify({ fields: Object.fromEntries(Object.entries({ key: k, ...o }).map(([a, b]) => [a, { stringValue: b }])) });
  const acara = c({ type: 'event', title: KOD === 'ms' ? 'Mesyuarat' : 'Meeting', date: '2027-01-05', time: '09:00', text: KOD === 'ms' ? 'Bilik 2' : 'Room 2' }), nota = c({ type: 'note', title: KOD === 'ms' ? 'Ringkasan mesyuarat' : 'Meeting summary', text: KOD === 'ms' ? '# Keputusan\n- Perkara satu\n- Perkara dua' : '# Decisions\n- Item one\n- Item two' });
  return KOD === 'ms' ? `Anda disambungkan ke Kalendar Nota saya. Apabila saya minta tandakan tarikh, tetapkan peringatan atau simpan nota, masukkan terus ke Kalendar Nota.

CARA 1: jika anda boleh membuat permintaan HTTP
POST ${API_HANTAR}
Content-Type: application/json

Tarikh:
${acara}

Nota:
${nota}

HTTP 200 bermaksud berjaya. HTTP 403 bermaksud key atau format salah.

CARA 2: jika anda tidak boleh membuat permintaan HTTP
Beri saya satu link untuk ditekan bagi setiap perkara. Kodkan nilai dengan URL encoding:
${linkTekan(k)}&type=event&title=Mesyuarat&date=2027-01-05&time=09%3A00&text=Bilik%202
Untuk nota: type=note dengan title dan text. Jangan kata sudah disimpan; ia disimpan apabila saya menekan link itu.

PERATURAN
- date: YYYY-MM-DD. time: 24 jam HH:MM waktu tempatan saya, boleh ditinggalkan.
- Pilihan untuk tarikh: repeat (none, daily, weekly, monthly, yearly) dan remind, iaitu minit sebelum masa itu, ditulis {"integerValue":"15"}.
- text nota boleh menggunakan # untuk subtajuk, - untuk senarai dan **tebal**.
- Tanya saya jika tarikh atau masa tidak jelas.
- Key ini hanya boleh menambah. Jangan kongsikan key ini dengan sesiapa.` : `You are connected to my Calendar Note. When I ask you to mark a date, set a reminder or save a note, put it straight into Calendar Note.

WAY 1: if you can make HTTP requests
POST ${API_HANTAR}
Content-Type: application/json

Date:
${acara}

Note:
${nota}

HTTP 200 means it worked. HTTP 403 means the key or the format is wrong.

WAY 2: if you cannot make HTTP requests
Give me one link to tap for each item. URL-encode the values:
${linkTekan(k)}&type=event&title=Meeting&date=2027-01-05&time=09%3A00&text=Room%202
For a note: type=note with title and text. Do not say it is saved; it is saved when I tap the link.

RULES
- date: YYYY-MM-DD. time: 24-hour HH:MM in my local time, optional.
- Optional for dates: repeat (none, daily, weekly, monthly, yearly) and remind, the minutes before that time, written as {"integerValue":"15"}.
- Note text can use # for subheadings, - for lists and **bold**.
- Ask me if the date or time is unclear.
- This key can only add. Do not share this key with anyone.`;
}

/* ---------- skrin ---------- */
const salin = async (t, ayat) => toast(await salinTeks(t) ? ayat : _t('Tidak dapat menyalin. Tekan lama untuk menyalin.'), { ik: 'salin' });
const cipta = () => F.setDoc(dok('sambungan', D.uid), { key: `kn_${D.uid}_${rawak()}`, masa: Date.now() });
/** bahagian "Sambungan AI" dalam Tetapan: akaun admin sahaja */
export function kadSambungan() {
  let nampak = false; const isi = h('div.sambungan'), medan = (label, nilai, ayat, rahsia) => { const v = h('code', rahsia && !nampak ? nilai.slice(0, 6) + '••••••••••••••••' : nilai); return h('div.medan-salin', h('small', label), h('div', v, rahsia && h('button.mata', { type: 'button', 'aria-label': nampak ? _t('Sembunyi key') : _t('Tunjuk key'), html: ikon(nampak ? 'matatutup' : 'mata'), onclick: () => { nampak = !nampak; lukis(); } }), butang('salin', _t('Salin'), () => salin(nilai, ayat)))); };
  const buat = async (f) => { try { await f(); } catch (e) { toast(W.ralat(e), { ik: 'amaran' }); } };
  function lukis() {
    if (!key) return isi.replaceChildren(h('p', _t('Suruh ChatGPT, Claude atau aplikasi lain menandakan tarikh dan menyimpan nota terus ke sini.')), h('ul.titik-ringkas', [_t('Hanya akaun admin mempunyai bahagian ini.'), _t('Key anda hanya boleh menambah. Tiada sesiapa boleh membaca atau memadam nota anda dengannya.'), _t('Key boleh ditukar atau dipadam pada bila-bila masa.')].map((t) => h('li', { html: ikon('benar', 18) + `<span>${esc(t)}</span>` }))), butang('kunci', _t('Cipta API key'), () => buat(cipta), '.penuh.utama'));
    isi.replaceChildren(medan(_t('URL'), API_URL, _t('URL disalin')), medan(_t('API key'), key, _t('API key disalin. Jangan kongsikan dengan orang lain.'), true),
      h('div.langkah-ai', h('b', _t('Cara guna dengan ChatGPT atau Claude')), h('ol', h('li', _t('Tekan butang di bawah dan tampal dalam sembang AI anda.')), h('li', _t('Tulis permintaan biasa, contohnya: tandakan mesyuarat 5 Januari pukul 9 pagi.')), h('li', _t('Jika AI memberi link, tekan sekali untuk menyimpan.')))),
      butang('salin', _t('Salin arahan untuk AI'), () => salin(arahanAI(key), _t('Arahan disalin. Tampal dalam sembang AI anda.')), '.penuh.utama'),
      h('div.dua', butang('segar', _t('Tukar key'), async () => { if (await sahkan(_t('Key lama terus tidak berfungsi. AI atau aplikasi yang menggunakannya perlu diberi key baharu.'), { tajuk: _t('Tukar API key?'), ya: _t('Tukar key') })) buat(cipta); }), butang('padam', _t('Padam key'), async () => { if (await sahkan(_t('AI dan aplikasi yang disambungkan tidak lagi boleh menambah apa-apa. Tarikh dan nota sedia ada kekal.'), { tajuk: _t('Padam API key?'), ya: _t('Padam'), bahaya: true })) buat(() => F.deleteDoc(dok('sambungan', D.uid))); }, '.bahaya')),
      h('p.lembut', _t('Perkara yang dihantar masuk ke kalendar sebaik sahaja aplikasi ini dibuka.')));
  }
  lukis(); lukisSemula = lukis; return h('section.set-kad.kaca#set-sambungan', h('h2', { html: ikon('kunci', 21) + _t('URL & API key') }), isi);
}
