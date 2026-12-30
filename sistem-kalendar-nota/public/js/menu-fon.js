/* Menu fon: setiap nama dipaparkan dalam fonnya sendiri. Fon Pro ditanda mahkota emas, bukan dengan perkataan. */
import { h, $, ikon, helaian } from './ui.js';
import { _t } from './bahasa.js';
import { FON } from './fon-senarai.js';
import { bolehFon } from './pelan.js';
export const mahkota = () => h('i.mahkota-emas', { html: ikon('mahkota', 14), title: 'Pro' });
/** tandakan butang yang memerlukan Pro (contoh: justify, pautan) dengan mahkota emas; buang tandanya apabila Pro aktif */
export function tandaKunci(b, kunci) { b.classList.toggle('terkunci', kunci); const m = $('.mahkota-emas', b); if (kunci && !m) b.append(mahkota()); if (!kunci) m?.remove(); return b; }
function bukaMenu(dari, semasa, pilih, awal) {
  const baris = (f, teks = f) => { const kunci = !bolehFon(f), kini = f === semasa; return h('button.fon-pilih', { type: 'button', role: 'option', 'aria-selected': kini, 'data-f': f, 'aria-label': teks + (kunci ? ' (Pro)' : ''), onclick: () => { s.tutup(); setTimeout(() => pilih(f), 30); } }, h('span', f ? { style: { 'font-family': `"${f}"` } } : {}, teks), kini && h('i.tanda-kini', { html: ikon('semak', 18) }), kunci && mahkota()); };
  const s = helaian({ lebar: 330, kelas: '.helai-fon', isi: h('div.fon-senarai', { role: 'listbox', 'aria-label': _t('Fon') }, awal && baris(...awal), [...FON.filter(bolehFon), ...FON.filter((f) => !bolehFon(f))].map((f) => baris(f))) });
  /* skrin lebar: menu keluar betul-betul di bawah butangnya, seperti Word */
  if (innerWidth >= 640) { const r = dari.getBoundingClientRect(), t = s.el.parentElement, bawah = innerHeight - r.bottom - 20, atas = r.top - 20; t.classList.add('lekat'); s.el.style.left = Math.max(10, Math.min(innerWidth - 340, r.left)) + 'px'; if (bawah >= 300 || bawah >= atas) { s.el.style.top = r.bottom + 6 + 'px'; s.el.style.maxHeight = bawah + 'px'; } else { s.el.style.bottom = innerHeight - r.top + 6 + 'px'; s.el.style.maxHeight = atas + 'px'; } }
  requestAnimationFrame(() => $('[aria-selected=true]', s.el)?.scrollIntoView({ block: 'center' }));
}
/** butang pemilih fon; .value dibaca dan ditulis seperti <select>. awal = ['', 'Ikut fon teks'] */
export function pemilihFon(label, nilai, pilih, { awal, sebelum, kelas = '' } = {}) {
  let v; const nama = h('span'), b = h('button.pilih-fon' + kelas, { type: 'button', title: label, 'aria-haspopup': 'listbox', onmousedown: (e) => { e.preventDefault(); sebelum?.(); }, onclick: () => { sebelum?.(); bukaMenu(b, v, pilih, awal); } }, nama, h('i.panah'));
  Object.defineProperty(b, 'value', { get: () => v, set: (x) => { v = x; nama.textContent = x || awal?.[1] || ''; nama.style.fontFamily = x ? `"${x}"` : ''; b.setAttribute('aria-label', `${label}: ${nama.textContent}`); } }); b.value = nilai; return b;
}
