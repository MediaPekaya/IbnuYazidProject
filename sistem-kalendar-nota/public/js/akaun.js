/* Tukar akaun: semua email yang log masuk pada peranti ini. Setiap email akaun sendiri: nota, tetapan dan pelan tidak dikongsi. */
import * as W from './awan.js';
import { D, dengar } from './awan.js';
import { h, ikon, butang, bulatBtn, helaian, toast, sahkan } from './ui.js';
import { _t } from './bahasa.js';
import { pro } from './pelan.js';
import { lencanaPro } from './pro.js';
import { simpanSegera } from './nota-pautan.js';
import { kosongkanJadual } from './peringatan.js';
import { lupakan } from './makluman.js';
const HAD = 8;
export const avatar = (p, k = 96) => { const e = h('span.avatar', { style: { '--k': k + 'px' } }); if (p?.foto) e.append(h('img', { src: p.foto, alt: '', referrerPolicy: 'no-referrer', onerror: (x) => { x.target.replaceWith((p.nama || p.email || '?')[0].toUpperCase()); } })); else e.textContent = (p?.nama || p?.email || '?')[0].toUpperCase(); return e; };
/* rekod akaun semasa dalam senarai peranti; p: 0 percuma, 1 Pro kekal/admin, nombor = Pro sehingga masa itu. Paparan sahaja: hak sebenar disemak oleh pelayan. */
const catat = () => { if (!D.sedia) return; const f = D.profil.foto || ''; W.catatAkaun({ u: D.uid, e: D.user.email, n: D.profil.nama || '', f: f.length < 70000 ? f : '', p: pro() ? (D.admin ? 1 : D.langganan?.sehingga || 1) : 0 }); };
dengar('profil', catat); dengar('pelan', catat); export { catat as catatAkaunKini };
const masihPro = (x) => x.p === 1 || x.p > Date.now(), orang = (x) => ({ foto: x.f, nama: x.n, email: x.e });
let menukar = false; async function tukar(s) {
  if (menukar) return; menukar = true; document.body.classList.add('sibuk');
  /* tulisan terakhir disimpan dahulu; penggera dan push akaun lama dilepaskan supaya tidak keluar dalam akaun baharu */
  try { if (D.sedia) { simpanSegera(); await W.belumSegerak(); kosongkanJadual(); await lupakan(); } } catch (e) { console.warn(e); }
  sessionStorage.kn_tukar = '1'; W.pakaiSlot(s);
}
const baris = (x, kini, segar) => h('div.akaun-baris' + (kini ? '.kini' : ''), h('button.akaun-pilih', { type: 'button', disabled: kini, 'aria-current': kini ? 'true' : null, onclick: () => tukar(x.s) }, avatar(orang(x), 46), h('span.akaun-teks', h('b', x.n || x.e.split('@')[0]), h('small', x.e)), masihPro(x) ? lencanaPro() : h('i.cip-percuma', _t('Percuma')), kini && h('i.tanda-kini', { html: ikon('semak', 20) })), !kini && segar && bulatBtn('tutup', _t('Keluarkan akaun ini'), async () => {
  if (!(await sahkan(_t`${x.e} akan dilog keluar daripada peranti ini. Nota akaun itu kekal tersimpan dalam awan.`, { tajuk: _t('Keluarkan akaun ini?'), ya: _t('Keluarkan'), bahaya: true }))) return; try { if (await W.keluarkanAkaun(x)) { segar(); toast(_t('Akaun dikeluarkan daripada peranti ini'), { ik: 'benar' }); } else toast(_t('Ada nota akaun itu yang belum sampai ke awan. Sambung internet dan cuba lagi.'), { ik: 'amaran', ms: 6000 }); } catch (e) { toast(W.ralat(e), { ik: 'amaran' }); }
}, '.kecil'));
/** Tetapan → Akaun → Tukar akaun */
export function bukaTukarAkaun() {
  catat(); const isi = h('div.akaun-senarai'), lukis = () => { const L = W.semuaAkaun(); isi.replaceChildren(...L.filter((x) => x.s === W.slot).map((x) => baris(x, true)), ...L.filter((x) => x.s !== W.slot).map((x) => baris(x, false, lukis))); }; lukis();
  helaian({ tajuk: _t('Tukar akaun'), lebar: 460, kelas: '.helai-akaun', isi: [isi, butang('tambah', _t('Tambah akaun'), () => (W.semuaAkaun().length >= HAD ? toast(_t`Paling banyak ${HAD} akaun pada satu peranti.`, { ik: 'amaran' }) : tukar(W.slotBaharu())), '.penuh'), h('p.lembut', _t('Setiap email ialah akaun yang berasingan. Versi Pro terikat pada email yang melanggan dan tidak dikongsi dengan akaun lain.'))] });
}
/** skrin log masuk: kembali ke akaun yang masih log masuk pada peranti ini */
export function senaraiMasuk() { const L = W.semuaAkaun().filter((x) => x.s !== W.slot); return L.length ? h('div.akaun-senarai.di-masuk', h('small', _t('Akaun pada peranti ini')), L.map((x) => baris(x, false))) : null; }
/** log masuk ke email yang sudah ada dalam slot lain: guna slot itu, jangan buat salinan kedua */
export async function akaunBerganda(u) { const x = W.semuaAkaun().find((q) => q.u === u.uid && q.s !== W.slot); if (!x) return false; menukar = true; sessionStorage.kn_tukar = '1'; await W.A.signOut(W.auth).catch(() => {}); W.pakaiSlot(x.s); return true; }
export const sedangTukar = () => menukar;
