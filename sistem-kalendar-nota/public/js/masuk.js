/* Skrin daftar / log masuk + popup cipta kata laluan selepas Google. */
import * as W from './awan.js';
import { h, isikan, $, ikon, googleG, butang, helaian, toast, gerak, medan, medanKata } from './ui.js';
import { bukaPasang } from './pasang.js';
import { APK, VERSI_APK } from './konfig.js';
import { _t, BAHASA, KOD, tetapkan } from './bahasa.js';
import { kesan } from './peringatan.js';
const sibuk = (b, v) => { b.disabled = v; b.classList.toggle('sibuk', v); };
export function paparMasuk() {
  let mod = localStorage.kn_pernah ? 'masuk' : 'daftar'; const kad = h('section.kad-masuk.kaca'), ralat = h('p.ralat', { role: 'alert' });
  const gBtn = h('button.btn.google', { type: 'button', html: googleG + '<span></span>', onclick: async () => { ralat.textContent = ''; sibuk(gBtn, true); try { const u = await W.masukGoogle(); if (u) localStorage.kn_pernah = 1; } catch (e) { ralat.textContent = W.ralat(e); if (ralat.textContent) kesan('ralat'); } finally { sibuk(gBtn, false); } } });
  const lukis = (anim) => {
    const daftar = mod === 'daftar'; ralat.textContent = ''; gBtn.lastChild.textContent = daftar ? _t('Daftar dengan Google') : _t('Log masuk dengan Google');
    const hantar = h('button.btn.utama.penuh', { type: 'submit' }, daftar ? _t('Daftar') : _t('Log masuk'));
    const f = h('form.borang', { noValidate: false, onsubmit: async (e) => { e.preventDefault(); const em = $('#m-email', f).value.trim(), k = $('#m-kata', f).value; ralat.textContent = ''; if (daftar && k !== $('#m-sah', f).value) { ralat.textContent = _t('Dua kata laluan itu tidak sama.'); kesan('ralat'); return $('#m-sah', f).focus(); } sibuk(hantar, true); try { await (daftar ? W.daftar : W.masuk)(em, k); localStorage.kn_pernah = 1; if (daftar) toast(_t('Akaun siap. Pautan pengesahan dihantar ke email anda.'), { ik: 'mel', ms: 6000 }); } catch (x) { ralat.textContent = W.ralat(x); kesan('ralat'); gerak(kad, [0, -9, 8, -5, 3, 0].map((d) => ({ transform: `translateX(${d}px)` })), 380, 'ease'); } finally { sibuk(hantar, false); } } },
      medan('m-email', _t('Email'), { type: 'email', required: true, autocomplete: 'username', inputMode: 'email' }), medanKata('m-kata', _t('Kata laluan'), { autocomplete: daftar ? 'new-password' : 'current-password' }), daftar && medanKata('m-sah', _t('Sahkan kata laluan')), hantar);
    const tab = h('div.tab2', { role: 'tablist' }, [['daftar', _t('Daftar')], ['masuk', _t('Log masuk')]].map(([v, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': v === mod, onclick: () => { if (mod === v) return; mod = v; lukis(true); } }, t)), h('i', { style: { transform: `translateX(${daftar ? 0 : 100}%)` } }));
    isikan(kad, h('img.logo', { src: 'aset/ikon/ikon-192.png', alt: '', width: 84, height: 84 }), h('h1', 'Kalendar Nota'), h('p.lembut', _t('Kalendar, peringatan dan nota peribadi yang cantik, di semua peranti.')), gBtn, h('div.atau', h('span', _t('atau guna email'))), tab, f, ralat, !daftar && h('button.pautan', { type: 'button', onclick: lupa }, _t('Lupa kata laluan?')));
    if (anim) gerak(f, [{ opacity: 0, transform: `translateX(${daftar ? -36 : 36}px)` }, { opacity: 1, transform: 'none' }], 440); };
  const lupa = async () => { const em = $('#m-email', kad).value.trim(); if (!em) { ralat.textContent = _t('Isi email anda dahulu.'); kesan('ralat'); return $('#m-email', kad).focus(); } try { await W.lupaKata(em); toast(_t('Jika email itu berdaftar, pautan tetapan semula sudah dihantar.'), { ik: 'mel', ms: 6000 }); } catch (e) { ralat.textContent = W.ralat(e); kesan('ralat'); } };
  let tadi = 0; kad.addEventListener('invalid', () => { if (Date.now() - tadi > 300) kesan('ralat'); tadi = Date.now(); }, true);
  const bhs = h('div.bahasa-suis', { role: 'group', 'aria-label': _t('Bahasa') }, BAHASA.map(([v, n]) => h('button', { type: 'button', lang: v, 'aria-pressed': v === KOD, onclick: () => { if (v !== KOD) { sessionStorage.kn_pilih_bahasa = v; tetapkan(v); } } }, n)));
  lukis(); const el = h('div.skrin-masuk', bhs, kad, !window.KNApp && !matchMedia('(display-mode: standalone)').matches && butang('muatturun', _t('Muat turun aplikasi'), bukaPasang, '.pasang-luar'), window.KNApp && !(window.KNApp.versi?.() >= VERSI_APK) && butang('muatturun', _t('Kemas kini aplikasi'), () => window.KNApp.bukaLuar(APK), '.pasang-luar'));
  gerak(kad, [{ opacity: 0, transform: 'translateY(50px) scale(.9)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], 760); return el;
}
/* hanya untuk yang masuk dengan Google dan belum ada kata laluan */
export function popupKata(user) {
  return new Promise((siap) => {
    const ralat = h('p.ralat', { role: 'alert' }), b = h('button.btn.utama.penuh', { type: 'submit' }, _t('Simpan kata laluan'));
    const f = h('form.borang', { onsubmit: async (e) => { e.preventDefault(); const k = $('#p-kata', f).value; if (k !== $('#p-sah', f).value) { ralat.textContent = _t('Dua kata laluan itu tidak sama.'); kesan('ralat'); return $('#p-sah', f).focus(); } sibuk(b, true); ralat.textContent = ''; try { await W.pautKata(user, k); s.tutup(); toast(_t('Kata laluan disimpan'), { ik: 'kunci' }); siap(true); } catch (x) { if (x.code === 'auth/provider-already-linked') { s.tutup(); return siap(true); } if (x.code === 'auth/requires-recent-login') { s.tutup(); toast(_t('Sila log masuk semula dengan Google'), { ik: 'amaran' }); W.keluar(); return siap(false); } ralat.textContent = W.ralat(x); kesan('ralat'); } finally { sibuk(b, false); } } },
      h('input', { type: 'email', value: user.email, autocomplete: 'username', readOnly: true, hidden: true }), medanKata('p-kata', _t('Cipta kata laluan'), { autofocus: true }), medanKata('p-sah', _t('Sahkan kata laluan')), ralat, b);
    const s = helaian({ lebar: 410, wajib: true, kelas: '.popup-kata', isi: [h('div.lencana', { html: ikon('kunci', 34) }), h('h2', _t('Cipta kata laluan anda')), h('p.lembut', _t`Untuk ${user.email}. Selepas ini anda boleh log masuk dengan Google atau dengan email dan kata laluan ini.`), f] });
  });
}
