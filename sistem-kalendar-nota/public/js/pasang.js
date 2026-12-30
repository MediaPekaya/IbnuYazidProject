/* Pasang aplikasi: APK terus (Android/Huawei/Honor), pemasangan pelayar (PC/Mac), langkah iPhone/iPad. */
import { h, ikon, butang, helaian, toast } from './ui.js';
import { _t } from './bahasa.js';
import { HOS } from './konfig.js';
import { linkApk } from './apk.js';
let tanya = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tanya = e; }); addEventListener('appinstalled', () => { tanya = null; toast(_t('Aplikasi siap dipasang'), { ik: 'benar' }); });
const ua = navigator.userAgent, android = /android|harmony|huawei|honor/i.test(ua) && !/windows/i.test(ua), ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const terpasang = () => !!window.KNApp || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const muatApk = async () => { const a = h('a', { href: await linkApk(), download: 'KalendarNota.apk' }); document.body.append(a); a.click(); a.remove(); };
const langkah = (L) => h('ol.langkah', L.map((x) => h('li', { html: x })));
export function bukaPasang() {
  if (android) { muatApk(); helaian({ tajuk: _t('Muat turun bermula'), lebar: 430, isi: [h('div.lencana', { html: ikon('muatturun', 34) }), langkah([_t('Buka fail <b>KalendarNota.apk</b> dari notifikasi muat turun.'), _t('Jika telefon bertanya, tekan <b>Benarkan daripada sumber ini</b>.'), _t('Tekan <b>Pasang</b>. Siap, tiada fail perlu diekstrak.')]), h('p.lembut', _t('Sesuai untuk semua Android termasuk Huawei, Honor, Xiaomi, Oppo dan Vivo, tanpa Play Store.')), butang('segar', _t('Muat turun sekali lagi'), muatApk, '.penuh')] }); return; }
  if (ios) { helaian({ tajuk: _t('Pasang di iPhone / iPad'), lebar: 430, isi: [langkah([_t`Buka laman ini dalam <b>Safari</b> dan tekan butang <b>Kongsi</b> ${ikon('kongsi', 17)}`, _t('Pilih <b>Tambah ke Skrin Utama</b> (Add to Home Screen).'), _t('Tekan <b>Tambah</b>. Ikon Kalendar Nota muncul seperti aplikasi biasa.')]), h('p.lembut', _t('Apple tidak membenarkan muat turun aplikasi terus dari laman web, jadi inilah cara rasminya.'))] }); return; }
  if (tanya) { tanya.prompt(); tanya.userChoice.then(() => { tanya = null; }); return; }
  helaian({ tajuk: _t('Pasang aplikasi'), lebar: 460, isi: [h('h3', _t('Komputer (Windows, Mac, Linux)')), langkah([_t`Dalam <b>Chrome</b> atau <b>Edge</b>, tekan ikon pasang ${ikon('muatturun', 16)} di hujung bar alamat.`, _t('Dalam <b>Safari</b> Mac: menu <b>File</b>, kemudian <b>Add to Dock</b>.')]), h('h3', _t('Telefon Android')), butang('android', _t('Muat turun APK'), muatApk, '.penuh'), h('h3', _t('Peranti lain')), h('p.lembut', _t('Buka alamat ini pada peranti itu: ') + HOS.replace(/^https:\/\/|\/$/g, ''))] });
}
