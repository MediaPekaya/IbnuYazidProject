/* Kemas kini aplikasi Android dengan satu butang, terus di atas versi lama: tiada padam, tiada pasang semula, nota dan log masuk kekal.
   APK 1.8+: muat turun dan pemasang dalam aplikasi (KNApp.kemasKini). APK lebih lama tiada pemasang: kali terakhir melalui pelayar.
   Kandungan aplikasi (reka bentuk, fungsi, templat) sentiasa berubah sendiri; fail APK hanya untuk ikon dan fungsi telefon. */
import { h, ikon, butang, helaian } from './ui.js';
import { _t } from './bahasa.js';
import { VERSI_APK } from './konfig.js';
import { linkApk } from './apk.js';
import { kad } from './makluman.js';
export const apkLama = () => !!window.KNApp && !(window.KNApp.versi?.() >= VERSI_APK);
export const butangKemas = (kelas) => apkLama() && butang('muatturun', _t('Kemas kini aplikasi'), () => bukaKemas(), kelas);
let buka = null;
export function bukaKemas() {
  if (buka || !window.KNApp) return; linkApk(); const dalam = !!window.KNApp.kemasKini, bar = h('div.bar-muat', { hidden: true }, h('i')), teks = h('p.lembut', { role: 'status' }, dalam ? _t('Versi baharu dipasang terus di atas versi sekarang. Nota dan log masuk anda kekal.') : _t('Tekan butang di bawah, kemudian tekan Buka dan Kemas kini. Versi baharu dipasang di atas versi sekarang, jadi jangan padam aplikasi ini. Nota anda kekal.'));
  const b = butang('muatturun', _t('Kemas kini sekarang'), async () => { if (!dalam) return window.KNApp.bukaLuar(await linkApk()); b.disabled = true; bar.hidden = false; teks.textContent = _t('Memuat turun…'); window.KNApp.kemasKini(); }, '.penuh.utama');
  window.knKemas = (hal, n) => {
    if (hal === 'muat') { bar.hidden = false; bar.firstChild.style.transform = `scaleX(${n / 100})`; teks.textContent = _t`Memuat turun… ${n}%`; return; } b.disabled = false; bar.hidden = hal !== 'pasang';
    teks.textContent = { izin: _t('Hidupkan "Benarkan daripada sumber ini", kemudian kembali ke sini. Langkah ini sekali sahaja.'), pasang: _t('Tekan Kemas kini pada skrin Android, kemudian Buka.'), terkini: _t('Aplikasi anda sudah versi terkini.'), gagal: _t('Muat turun belum berjaya. Semak internet dan cuba lagi.') }[hal] || ''; if (hal === 'terkini') b.remove();
  };
  buka = helaian({ tajuk: _t('Kemas kini aplikasi'), lebar: 430, onTutup: () => { buka = null; window.knKemas = null; }, isi: [h('div.lencana', { html: ikon('muatturun', 34) }), teks, bar, b, !dalam && h('p.lembut', _t('Selepas versi ini, kemas kini seterusnya dipasang terus dari dalam aplikasi dengan satu butang.'))] });
}
/** kad di atas skrin apabila versi baharu sedia; jika ditutup, muncul semula esok */
export function cadangKemas() { if (!apkLama() || Date.now() - (+localStorage.kn_kadApk || 0) < 864e5) return; setTimeout(() => { if (document.querySelector('.kad-makluman,.tabir')) return; kad({ ik: 'muatturun', tajuk: _t('Versi baharu aplikasi sedia'), isi: _t('Satu tekan sahaja. Nota dan log masuk anda kekal.'), aksi: _t('Kemas kini sekarang'), tekan: bukaKemas, tutup: () => { localStorage.kn_kadApk = Date.now(); } }); }, 2600); }
