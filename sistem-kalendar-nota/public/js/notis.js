/* Peti notifikasi pengguna: semua makluman, siaran dan kod promo. Kekal di sini sehingga admin memadamnya.
   Notis aluan pengguna baharu (D.aluan) sengaja senyap: tiada push, kad atau lencana. */
import { D, F, dok, dengar, ralat, slot } from './awan.js';
import { h, $, ikon, butang, bulatBtn, helaian, toast, sahkan } from './ui.js';
import { _t, KOD, INGGERIS } from './bahasa.js';
import { salinTeks } from './pelan.js';
import { bukaBaharu, kad } from './makluman.js';
import { bukaPro } from './pro.js';
import { adaGambar, bukaUcapan, gambarUcapan } from './ucapan.js';
const IK = { kemaskini: 'kilauan', siaran: 'siaran', promo: 'kod', pro: 'mahkota', aluan: 'hadiah', ucapan: 'hadiah' };
export const senaraiNotis = () => [...D.notis.values(), ...(D.aluan ? [D.aluan] : [])].filter((x) => x[KOD]?.tajuk || x.ms?.tajuk).sort((a, b) => (b.masa || 0) - (a.masa || 0));
const teks = (x) => x[KOD] || x.ms || x.en;
/* notis lama sebelum akaun didaftarkan tidak dikira sebagai belum dibaca */
const dibaca = () => Math.max(+localStorage['kn_notis' + slot] || 0, D.profil?.dicipta || 0);
export const belumBaca = () => senaraiNotis().filter((x) => !x.senyap && x.masa > dibaca()).length;
export const lencanaNotis = () => { const n = belumBaca(); for (const a of [$('.bar-tab a[data-t=tetapan]'), $('.set-baris[data-b=notifikasi]')]) { if (!a) continue; $('.bil', a)?.remove(); if (n) a.append(h('i.bil', { 'aria-label': _t`${n} notifikasi baharu` }, n > 9 ? '9+' : String(n))); } };
const masa = (t) => new Date(t).toLocaleDateString(INGGERIS ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
export async function salinKod(kod) { const v = await salinTeks(kod); toast(v ? _t`Kod ${kod} disalin` : _t`Kod anda: ${kod}`, { ik: 'salin', ms: 5000 }); return v; }
async function padam(x) { if (!(await sahkan(_t('Notifikasi ini akan hilang daripada peti semua pengguna.'), { tajuk: _t('Padam notifikasi?'), ya: _t('Padam'), bahaya: true }))) return; try { await F.deleteDoc(x.id === 'aluan' ? dok('notis_baharu', 'aluan') : dok('notis', x.id)); toast(_t('Notifikasi dipadam'), { ik: 'padam' }); } catch (e) { toast(ralat(e), { ik: 'amaran' }); } }
export function barisNotis(x, { ringkas = false } = {}) {
  const t = teks(x), baharu = !x.senyap && x.masa > dibaca();
  return h('article.notis' + (baharu ? '.baharu' : ''), { 'data-n': x.id }, h('div.lencana-k', { html: ikon(IK[x.jenis] || 'loceng', 21) }), h('div.badan-n', h('small', masa(x.masa)), h('b', t.tajuk), t.isi && h('p', t.isi), adaGambar(x) && (ringkas ? h('button.pautan', { type: 'button', onclick: () => bukaUcapan(x) }, _t('Lihat kad ucapan')) : gambarUcapan(x, () => bukaUcapan(x))), x.kod && h('button.kod-promo', { type: 'button', 'aria-label': _t`Salin kod ${x.kod}`, onclick: () => salinKod(x.kod) }, h('code', x.kod), h('span', { html: ikon('salin', 16) + _t('Salin') })), !ringkas && x.jenis === 'kemaskini' && h('button.pautan', { type: 'button', onclick: bukaBaharu }, _t('Lihat butiran')), !ringkas && x.jenis === 'pro' && h('button.pautan', { type: 'button', onclick: () => bukaPro() }, _t('Lihat Versi Pro'))), D.admin && !ringkas && bulatBtn('padam', _t('Padam untuk semua pengguna'), () => padam(x), '.kecil.bahaya'));
}
let helai = null, isiH = null;
const lukisH = () => { if (!isiH) return; const L = senaraiNotis(); isiH.replaceChildren(...(L.length ? L.map((x) => barisNotis(x)) : [h('div.kosong', h('div', { html: ikon('peti', 40) }), h('p', _t('Belum ada notifikasi.')))])); };
export function bukaNotis(kod) {
  if (!D.sedia) return; if (!helai) { isiH = h('div.notis-senarai'); helai = helaian({ tajuk: _t('Notifikasi saya'), lebar: 540, kelas: '.peti-notis', isi: isiH, onTutup: () => { helai = isiH = null; tandaBaca(); } }); lukisH(); }
  if (kod) salinKod(kod);
}
function tandaBaca() { const m = Math.max(0, ...senaraiNotis().map((x) => x.masa)); if (m > (+localStorage['kn_notis' + slot] || 0)) localStorage['kn_notis' + slot] = m; lencanaNotis(); const k = $('#set-notis'); if (k) k.replaceWith(kadNotis()); }
/** kad dalam Tetapan, terus di bawah profil. Notis aluan hanya kelihatan apabila peti penuh dibuka. */
export function kadNotis() { const L = senaraiNotis().filter((x) => !x.senyap), n = belumBaca(); return h('section.set-kad.kaca#set-notis', h('h2', { html: ikon('loceng', 21) + _t('Notifikasi saya') }, n ? h('i.bil', String(n)) : null), L.length ? h('div.notis-senarai', L.slice(0, 2).map((x) => barisNotis(x, { ringkas: true }))) : h('p.lembut', _t('Belum ada notifikasi.')), butang('peti', _t('Semua notifikasi'), () => bukaNotis(), '.penuh'), h('p.lembut', _t('Makluman, siaran dan kod promo disimpan di sini.'))); }
/* kad ringkas untuk kod promo dan makluman Pro yang baharu tiba semasa aplikasi terbuka */
let kadKe = 0; function kadBaharu() { clearTimeout(kadKe); kadKe = setTimeout(() => { if (!D.sedia || $('.kad-makluman')) return; const lepas = Math.max(+localStorage['kn_notisKad' + slot] || 0, D.profil.dicipta || 0), x = senaraiNotis().find((q) => !q.senyap && q.jenis === 'promo' && q.masa > lepas && Date.now() - q.masa < 14 * 864e5); if (!x) return; const t = teks(x), siap = () => { localStorage['kn_notisKad' + slot] = x.masa; }; kad({ ik: 'kod', tajuk: t.tajuk, isi: t.isi, aksi: x.kod ? _t('Salin kod') : _t('Lihat'), tekan: () => (x.kod ? salinKod(x.kod) : bukaNotis()), tutup: siap }); }, 4200); }
dengar('notis', () => { lencanaNotis(); lukisH(); const k = $('#set-notis'); if (k) k.replaceWith(kadNotis()); kadBaharu(); });
