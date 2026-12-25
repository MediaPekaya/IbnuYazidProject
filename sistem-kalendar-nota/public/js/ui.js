import { _t } from './bahasa.js';
import { ikon, googleG } from './ikon.js';
import { jeda } from './irama.js';
export { ikon, googleG };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* h('button.kelas#id', {onclick, html, ...}, anak...) */
export function h(tag, atr = {}, ...anak) {
  const [, t, sisa] = tag.match(/^([a-z0-9]+)?(.*)$/i), e = document.createElement(t || 'div');
  for (const m of sisa.matchAll(/([.#])([\w-]+)/g)) m[1] === '.' ? e.classList.add(m[2]) : (e.id = m[2]);
  if (atr === null || typeof atr !== 'object' || atr instanceof Node || Array.isArray(atr)) { anak.unshift(atr); atr = {}; }
  for (const [k, v] of Object.entries(atr)) { if (v == null || (v === false && !k.startsWith('aria-'))) continue; if (k.startsWith('aria-')) { e.setAttribute(k, v); continue; } if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') { for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b); } else if (k in e && !['list', 'form', 'type', 'role'].includes(k)) e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const a of anak.flat(3)) if (a != null && a !== false && a !== '') e.append(a);
  return e;
}
export const butang = (ik, teks, onclick, kelas = '') => h('button.btn' + kelas, { type: 'button', onclick, html: (ik ? ikon(ik, 19) : '') + (teks ? `<span>${esc(teks)}</span>` : ''), 'aria-label': teks });
export const bulatBtn = (ik, label, onclick, kelas = '') => h('button.bulat' + kelas, { type: 'button', title: label, 'aria-label': label, onclick, html: ikon(ik) });
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const LENTUR = 'cubic-bezier(.22,1.18,.36,1)', LICIN = 'cubic-bezier(.32,.72,0,1)';
/* Animasi hanya guna transform & opacity (digerakkan terus oleh cip grafik). Latar berehat semasa ia berjalan.
   Animasi masuk dilepaskan sebaik tamat (fill 'backwards') supaya tiada lapisan grafik tertinggal; animasi keluar kekal sehingga elemen dibuang. */
export const gerak = (el, kf, ms = 420, easing = LENTUR) => { if (tenang() || !el.animate) return { finished: Promise.resolve() }; jeda(ms + 60); const z = kf.at(-1), masuk = (z.opacity ?? 1) === 1 && (z.transform ?? 'none') === 'none'; return el.animate(kf, { duration: ms, easing, fill: masuk ? 'backwards' : 'both' }); };

/* seperti replaceChildren tetapi terima senarai & abaikan nilai kosong */
export const isikan = (e, ...a) => e.replaceChildren(...a.flat(3).filter((x) => x || x === ''));

/* ---------- helaian kaca (modal gaya iOS) ---------- */
const tindan = [];
export function helaian({ tajuk, isi, lebar = 520, wajib = false, kelas = '', onTutup } = {}) {
  const kotak = h('section.helai.kaca' + kelas, { role: 'dialog', 'aria-modal': 'true', 'aria-label': tajuk || _t('Dialog'), tabIndex: -1, style: { '--lebar': lebar + 'px' } },
    !wajib && h('div.pemegang'), tajuk && h('header', h('h2', tajuk), !wajib && bulatBtn('tutup', _t('Tutup'), () => tutup(), '.kecil')), h('div.isi', isi));
  const tabir = h('div.tabir', { onpointerdown: (e) => { if (e.target === tabir && !wajib) tutup(); } }, kotak), fokus = document.activeElement;
  let habis = false;
  const tutup = async (nilai) => { if (habis) return; habis = true; tindan.splice(tindan.indexOf(o), 1); onTutup?.(nilai); gerak(tabir, [{ opacity: 1 }, { opacity: 0 }], 240, 'ease'); const m = innerWidth < 640; await gerak(kotak, [{ transform: 'none', opacity: 1 }, m ? { transform: 'translateY(100%)', opacity: 1 } : { transform: 'scale(.92)', opacity: 0 }], 260, LICIN).finished; tabir.remove(); fokus?.focus?.({ preventScroll: true }); };
  const o = { el: kotak, tutup, wajib }; tindan.push(o); document.body.append(tabir);
  gerak(tabir, [{ opacity: 0 }, { opacity: 1 }], 220, 'ease');
  gerak(kotak, innerWidth < 640 && !wajib ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : [{ transform: 'translateY(18px) scale(.93)', opacity: 0 }, { transform: 'none', opacity: 1 }], innerWidth < 640 ? 440 : 400, innerWidth < 640 && !wajib ? LICIN : LENTUR);
  /* tarik ke bawah untuk tutup (telefon) */
  const pg = $('.pemegang', kotak); if (pg) { let y0 = null; const atas = [pg, $('header', kotak)].filter(Boolean); atas.forEach((a) => { a.addEventListener('pointerdown', (e) => { if (innerWidth >= 640 || e.target.closest('button')) return; y0 = e.clientY; a.setPointerCapture(e.pointerId); }); a.addEventListener('pointermove', (e) => { if (y0 != null) kotak.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; }); const lepas = (e) => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; if (d > 110) tutup(); else { gerak(kotak, [{ transform: `translateY(${Math.max(0, d)}px)` }, { transform: 'none' }], 320); kotak.style.transform = ''; } }; a.addEventListener('pointerup', lepas); a.addEventListener('pointercancel', lepas); }); }
  setTimeout(() => ($('[autofocus]', kotak) || kotak).focus({ preventScroll: true }), 80);
  return o;
}
addEventListener('keydown', (e) => { const t = tindan.at(-1); if (e.key === 'Escape' && t && !t.wajib) { e.preventDefault(); t.tutup(); } if (e.key === 'Tab' && t) { const f = $$('button,input,select,textarea,a[href],[tabindex="0"]', t.el).filter((x) => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } });
export const adaHelaian = () => tindan.length > 0;
export const tutupAtas = () => { const t = tindan.at(-1); if (t && !t.wajib) { t.tutup(); return true; } return false; };

export function sahkan(teks, { tajuk = _t('Pasti?'), ya = _t('Ya'), tidak = _t('Batal'), bahaya = false } = {}) {
  return new Promise((ok) => { let j = false; const s = helaian({ tajuk, lebar: 400, isi: [h('p.lembut', teks), h('div.baris.hujung', butang('', tidak, () => s.tutup()), butang('', ya, () => { j = true; s.tutup(); }, bahaya ? '.bahaya' : '.utama'))], onTutup: () => ok(j) }); });
}
let bekas;
export function toast(teks, { aksi, onaksi, ms = 3600, ik = '' } = {}) {
  bekas ||= document.body.appendChild(h('div.toasts', { 'aria-live': 'polite' }));
  const t = h('div.toast.kaca', { html: (ik ? ikon(ik, 18) : '') + `<span>${esc(teks)}</span>` }); let habis = false;
  const buang = async () => { if (habis) return; habis = true; await gerak(t, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px) scale(.94)' }], 240, 'ease').finished; t.remove(); };
  if (aksi) t.append(h('button.pautan', { type: 'button', onclick: () => { onaksi?.(); buang(); } }, aksi));
  bekas.append(t); gerak(t, [{ opacity: 0, transform: 'translateY(30px) scale(.85)' }, { opacity: 1, transform: 'none' }], 480); setTimeout(buang, ms); return buang;
}
/* medan kata laluan dengan ikon mata */
export function medanKata(id, label, atr = {}) {
  const inp = h('input', { id, type: 'password', autocomplete: 'new-password', required: true, minLength: 6, placeholder: ' ', ...atr }); inp.type = 'password';
  const m = h('button.mata', { type: 'button', 'aria-label': _t('Tunjuk kata laluan'), html: ikon('mata'), onclick: () => { const s = inp.type === 'password'; inp.type = s ? 'text' : 'password'; m.innerHTML = ikon(s ? 'matatutup' : 'mata'); m.setAttribute('aria-label', s ? _t('Sembunyi kata laluan') : _t('Tunjuk kata laluan')); } });
  return h('div.medan', inp, h('label', { htmlFor: id }, label), m);
}
export const medan = (id, label, atr = {}) => { const { type = 'text', ...r } = atr; const inp = h('input', { id, placeholder: ' ', ...r }); inp.type = type; return h('div.medan', inp, h('label', { htmlFor: id }, label)); };
/* pemilih masa ikut format 12/24 jam pilihan pengguna (pemilih asal telefon ikut tetapan telefon). Nilai: HH:MM 24 jam atau kosong. */
export function medanMasa(id, label, nilai, penuh) {
  const p2 = (n) => String(n).padStart(2, '0'), [j0, m0] = nilai ? nilai.split(':').map(Number) : [null, 0]; let sentuh = j0 != null;
  const sel = (nama, L, v, f) => h('select', { 'aria-label': nama, onchange: f }, L.map(([a, t]) => h('option', { value: a, selected: String(a) === String(v) }, t)));
  const simpan = h('input', { id, value: nilai || '' }); simpan.type = 'hidden';
  const kira = () => { const v = J.value, ada = v !== ''; M.disabled = !ada; if (T) T.disabled = !ada; simpan.value = ada ? p2(penuh ? +v : (+v % 12) + (T.value === 'pm' ? 12 : 0)) + ':' + p2(+M.value) : ''; };
  const J = sel(_t('Jam'), [['', _t('Tiada masa')], ...(penuh ? Array.from({ length: 24 }, (_, i) => [i, p2(i)]) : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [i, i]))], j0 == null ? '' : penuh ? j0 : j0 % 12 || 12, () => { if (T && !sentuh && J.value !== '') T.value = +J.value >= 7 && +J.value < 12 ? 'am' : 'pm'; kira(); });
  const M = sel(_t('Minit'), Array.from({ length: 60 }, (_, i) => [i, p2(i)]), m0, () => kira());
  const T = penuh ? null : sel(_t('Pagi atau petang'), [['am', _t('Pagi (AM)')], ['pm', _t('Petang (PM)')]], j0 != null && j0 >= 12 ? 'pm' : 'am', () => { sentuh = true; kira(); });
  kira(); return h('div.masa-pilih' + (penuh ? '.penuh24' : ''), { role: 'group', 'aria-label': label }, h('div.medan.pilihan', J, h('label', label)), h('div.medan.pilihan', M, h('label', _t('Minit'))), T && h('div.medan.pilihan', T, h('label', _t('Waktu'))), simpan);
}
export const suis = (id, label, nilai, onubah, nota) => { const c = h('input', { id, checked: !!nilai, onchange: (e) => onubah(e.target.checked) }); c.type = 'checkbox'; c.setAttribute('role', 'switch'); return h('label.suis', { htmlFor: id }, h('span', label, nota && h('small', nota)), c, h('i')); };
export const pilih = (id, label, senarai, nilai, onubah) => { const s = h('select', { id, onchange: (e) => onubah?.(e.target.value) }, senarai.map(([v, t]) => h('option', { value: v, selected: String(v) === String(nilai) }, t))); return h('div.medan.pilihan', s, h('label', { htmlFor: id }, label)); };
export const tunda = (f, ms) => { let t; const g = (...a) => { clearTimeout(t); t = setTimeout(() => { t = null; f(...a); }, ms); }; g.kini = (...a) => { if (t) { clearTimeout(t); t = null; return f(...a); } }; g.ada = () => !!t; return g; };
export const idBaru = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '').slice(0, 20) : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

/* ---------- gambar: baca & mampat supaya muat dalam pangkalan data ---------- */
export const muatImej = (src) => new Promise((ok, x) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => x(new Error(_t('Gambar tidak dapat dibaca'))); i.src = src; });
export async function mampat(fail, maks = 1400, had = 680000) {
  if (!/^image\/(png|jpe?g|webp|gif|heic|heif|bmp|avif)$/i.test(fail.type) && !/\.(png|jpe?g|webp)$/i.test(fail.name || '')) throw new Error(_t('Sila pilih gambar PNG atau JPEG'));
  const url = URL.createObjectURL(fail); try { const im = await muatImej(url); let s = Math.min(1, maks / Math.max(im.naturalWidth, im.naturalHeight)), q = .88; const telus = /png|webp|gif/i.test(fail.type);
    for (let i = 0; i < 9; i++) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s)); const g = c.getContext('2d'); if (!telus) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL(telus ? 'image/webp' : 'image/jpeg', q); if (telus && !d.startsWith('data:image/webp')) d = c.toDataURL('image/png'); if (d.length <= had) return { d, w: c.width, h: c.height }; if (q > .7 && !d.startsWith('data:image/png')) q -= .1; else s *= .8; } throw new Error(_t('Gambar terlalu besar')); } finally { URL.revokeObjectURL(url); }
}
export const pilihFail = (accept, banyak = false) => new Promise((ok) => { const i = h('input', { accept, multiple: banyak, style: { display: 'none' } }); i.type = 'file'; i.onchange = () => { ok([...i.files]); i.remove(); }; i.oncancel = () => { ok([]); i.remove(); }; document.body.append(i); i.click(); });
