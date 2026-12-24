/* Pasang aplikasi: APK terus (Android/Huawei/Honor), pemasangan pelayar (PC/Mac), langkah iPhone/iPad. */
import { h, ikon, butang, helaian, toast } from './ui.js';
import { APK, HOS } from './konfig.js';
let tanya = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tanya = e; }); addEventListener('appinstalled', () => { tanya = null; toast('Aplikasi siap dipasang', { ik: 'benar' }); });
const ua = navigator.userAgent, android = /android|harmony|huawei|honor/i.test(ua) && !/windows/i.test(ua), ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const terpasang = () => !!window.KNApp || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const muatApk = () => { const a = h('a', { href: APK, download: 'KalendarNota.apk' }); document.body.append(a); a.click(); a.remove(); };
const langkah = (L) => h('ol.langkah', L.map((x) => h('li', { html: x })));
export function bukaPasang() {
  if (android) { muatApk(); helaian({ tajuk: 'Muat turun bermula', lebar: 430, isi: [h('div.lencana', { html: ikon('muatturun', 34) }), langkah(['Buka fail <b>KalendarNota.apk</b> dari notifikasi muat turun.', 'Jika telefon bertanya, tekan <b>Benarkan daripada sumber ini</b>.', 'Tekan <b>Pasang</b>. Siap, tiada fail perlu diekstrak.']), h('p.lembut', 'Sesuai untuk semua Android termasuk Huawei, Honor, Xiaomi, Oppo dan Vivo, tanpa Play Store.'), butang('segar', 'Muat turun sekali lagi', muatApk, '.penuh')] }); return; }
  if (ios) { helaian({ tajuk: 'Pasang di iPhone / iPad', lebar: 430, isi: [langkah([`Buka laman ini dalam <b>Safari</b> dan tekan butang <b>Kongsi</b> ${ikon('kongsi', 17)}`, 'Pilih <b>Tambah ke Skrin Utama</b> (Add to Home Screen).', 'Tekan <b>Tambah</b>. Ikon Kalendar Nota muncul seperti aplikasi biasa.']), h('p.lembut', 'Apple tidak membenarkan muat turun aplikasi terus dari laman web, jadi inilah cara rasminya.')] }); return; }
  if (tanya) { tanya.prompt(); tanya.userChoice.then(() => { tanya = null; }); return; }
  helaian({ tajuk: 'Pasang aplikasi', lebar: 460, isi: [h('h3', 'Komputer (Windows, Mac, Linux)'), langkah([`Dalam <b>Chrome</b> atau <b>Edge</b>, tekan ikon pasang ${ikon('muatturun', 16)} di hujung bar alamat.`, 'Dalam <b>Safari</b> Mac: menu <b>File</b>, kemudian <b>Add to Dock</b>.']), h('h3', 'Telefon Android'), butang('android', 'Muat turun APK', muatApk, '.penuh'), h('h3', 'Peranti lain'), h('p.lembut', 'Buka alamat ini pada peranti itu: ' + HOS.replace(/^https:\/\/|\/$/g, ''))] });
}
