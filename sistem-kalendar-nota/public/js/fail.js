/* Simpan fail (PDF, kalendar, CSV) dan beritahu pengguna di mana fail itu berada.
   APK 1.9+: terus ke folder Download telefon, disemak, dengan notifikasi dan butang Buka (KNApp.failSimpan → knFail).
   APK 1.0–1.8: jambatannya rosak dan tiada fail langsung disimpan atau dicetak, jadi kemas kini satu butang ditawarkan (perluKemas).
   Pelayar: muat turun biasa. iPhone/iPad: helaian kongsi Apple ("Simpan ke Fail"), yang hanya dibenarkan sejurus selepas satu tekan. */
import { h, ikon, butang, helaian, toast } from './ui.js';
import { _t } from './bahasa.js';
import { bukaKemas } from './kemas-apk.js';
const base64 = (b) => new Promise((ok, x) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = () => x(r.error); r.readAsDataURL(b); });
export const namaFail = (n) => ([...String(n ?? '')].filter((c) => !/[\ud800-\udfff]/.test(c) || c.length === 2).join('').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '').trim()) || 'Nota';
const adalahIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- APK ---------- */
const menunggu = new Map(); window.knFail = (id, ok, nama) => { menunggu.get(id)?.(ok, nama); menunggu.delete(id); };
export async function keApk(id, nama, blob) { const u = await base64(blob), A = window.KNApp; A.failMula(id, nama, blob.type || 'application/octet-stream'); for (let i = 0; i < u.length; i += 400000) A.failIsi(id, u.slice(i, i + 400000)); }
/** APK lama tidak boleh menyimpan atau mencetak fail: beritahu sebelum PDF dijana. Benar jika pengguna perlu mengemas kini. */
export function perluKemas() {
  if (!window.KNApp || window.KNApp.failSimpan) return false;
  const s = helaian({ tajuk: _t('Kemas kini aplikasi dahulu'), lebar: 420, kelas: '.fail-siap', isi: [h('div.lencana', { html: ikon('muatturun', 34) }), h('p.lembut', _t('Versi aplikasi ini belum boleh menyimpan atau mencetak PDF. Kemas kini sekali sahaja, kemudian PDF akan masuk terus ke folder Download. Nota anda kekal.')), butang('muatturun', _t('Kemas kini sekarang'), () => { s.tutup(); bukaKemas(); }, '.penuh.utama')] }); return true;
}
async function simpanApk(nama, blob, buka) {
  const A = window.KNApp, id = 'f' + Date.now() + Math.random().toString(36).slice(2, 6); await keApk(id, nama, blob);
  const [ok, n] = await new Promise((r) => { menunggu.set(id, (...x) => r(x)); A.failSimpan(id); });
  if (!ok) throw new Error(n === 'izin' ? _t('Benarkan simpanan untuk Calendar Note, kemudian cuba sekali lagi.') : _t('Fail tidak dapat disimpan. Semak ruang simpanan telefon.'));
  if (buka) A.failBuka(id); else siap(n, [butang('mata', _t('Buka'), () => A.failBuka(id), '.penuh.utama'), butang('folder', _t('Lihat folder Download'), () => A.bukaDownload(), '.penuh')]);
}

/* ---------- helaian selepas simpan ---------- */
const kepala = (nama) => [h('div.lencana', { html: ikon('benar', 34) }), h('b.nama-fail', nama)];
const siap = (nama, aksi) => helaian({ tajuk: _t('Sudah disimpan'), lebar: 400, kelas: '.fail-siap', isi: [kepala(nama), h('p.lembut', _t('Fail ini ada dalam folder Download peranti anda.')), aksi] });
/* iPhone/iPad: kongsi() mesti dipanggil semasa satu tekan; selepas PDF dijana tekanan asal sudah luput, jadi butang diberi */
const perluTekan = (nama, kongsi) => new Promise((ok) => { let r = null; const s = helaian({ tajuk: _t('Fail sedia disimpan'), lebar: 400, kelas: '.fail-siap', onTutup: () => ok(r), isi: [kepala(nama), h('p.lembut', _t('Tekan Simpan, pilih "Simpan ke Fail", kemudian pilih folder Downloads.')), butang('muatturun', _t('Simpan'), async () => { try { await kongsi(); r = true; s.tutup(); } catch (e) { if (e.name !== 'AbortError') { r = false; s.tutup(); } } }, '.penuh.utama')] }); });

/** buka: terus buka fail selepas disimpan (cth .ics ke kalendar telefon). Ralat dilempar kepada pemanggil. */
export async function simpanFail(nama, blob, { buka = false } = {}) {
  if (perluKemas()) return; nama = namaFail(nama); if (window.KNApp) return simpanApk(nama, blob, buka);
  const f = new File([blob], nama, { type: blob.type });
  if (adalahIos() && navigator.canShare?.({ files: [f] })) { const kongsi = () => navigator.share({ files: [f] }); try { await kongsi(); return; } catch (e) { if (e.name === 'AbortError') return; if (e.name === 'NotAllowedError' && (await perluTekan(nama, kongsi)) !== false) return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e5);
  if (!buka) toast(_t`Disimpan dalam folder Download: ${nama}`, { ik: 'muatturun', ms: 6000 });
}
