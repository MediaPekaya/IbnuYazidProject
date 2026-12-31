/* Makluman kemas kini: push ke bar notifikasi peranti (web & APK), kad "Apa yang baharu" dalam aplikasi, dan sejarahnya.
   Kandungan datang daripada kemas-kini.json (ditulis setiap kali terbit); push dihantar oleh alat/maklum.mjs selepas deploy. */
import { D, F, dok, dengar, aplikasi, EMU } from './awan.js';
import { h, $, ikon, butang, bulatBtn, helaian, gerak, LICIN } from './ui.js';
import { _t, KOD, INGGERIS } from './bahasa.js';
import { izin, mintaIzin, kkAsli } from './peringatan.js';
import { butangKemas } from './kemas-apk.js';
/* ---------- senarai kemas kini ---------- */
let senarai = null; export const ambil = async () => (senarai ||= await fetch('kemas-kini.json').then((r) => r.json()).then((L) => L.filter((x) => Number.isInteger(x.id) && x[KOD]?.tajuk)).catch(() => null)) || [];
const tarikh = (t) => new Date(t + 'T12:00:00').toLocaleDateString(INGGERIS ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
export const dilihat = (id) => { localStorage.kn_kk = Math.max(+localStorage.kn_kk || 0, id); $('.kad-makluman')?.remove(); };
/** helaian penuh: semua kemas kini, terbaharu di atas */
export async function bukaBaharu() {
  const L = await ambil(); if (L[0]) dilihat(L[0].id); if ($('.apa-baharu')) return;
  const s = helaian({ tajuk: _t('Apa yang baharu'), lebar: 520, kelas: '.apa-baharu', isi: [L.length ? L.filter((x) => !x.ucapan).slice(0, 12).map((x, i) => h('section.kk' + (i ? '' : '.terkini'), h('small', tarikh(x.tarikh)), h('h3', x[KOD].tajuk), h('ul', x[KOD].isi.map((t) => h('li', t))))) : h('p.lembut', _t('Senarai kemas kini tidak dapat dimuatkan. Sila cuba lagi apabila ada internet.')), butangKemas('.penuh.utama'), izin() === 'default' && h('div.kk-izin', h('p.lembut', _t('Benarkan notifikasi supaya makluman dan peringatan sampai ke peranti ini.')), butang('loceng', _t('Hidupkan notifikasi'), async (e) => { const b = e.currentTarget.parentNode; await mintaIzin(); setTimeout(() => { if (izin() !== 'default') b.remove(); daftar(); }, 700); }, '.penuh')), butang('semak', _t('Selesai'), () => s.tutup(), '.penuh.utama')] });
}
/* ---------- kad di atas skrin (tidak menghalang kerja; ditutup dengan X atau leret ke atas) ---------- */
export function kad({ ik, tajuk, isi, aksi, tekan, tutup }) {
  $('.kad-makluman')?.remove(); const buang = async () => { tutup?.(); await gerak(e, [{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-130%)', opacity: 0 }], 300, LICIN).finished; e.remove(); };
  const e = h('div.kad-makluman.kaca', { role: 'status' }, h('div.lencana-k', { html: ikon(ik, 24) }), h('div.badan-k', h('b', tajuk), h('p', isi), h('div.baris', butang('', aksi, () => { e.remove(); tutup?.(); tekan(); }, '.utama'))), bulatBtn('tutup', _t('Tutup'), buang, '.kecil'));
  let y0 = null; e.addEventListener('pointerdown', (q) => { if (!q.target.closest('button')) y0 = q.clientY; }); e.addEventListener('pointerup', (q) => { if (y0 != null && q.clientY - y0 < -24) buang(); y0 = null; });
  document.body.append(e); gerak(e, [{ transform: 'translate(-50%,-130%)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], 620); return e;
}
async function semak() {
  const L = await ambil(), x = L.find((q) => !q.ucapan), u = L[0]?.ucapan ? L[0] : null; if (!x || !D.sedia) return; const lama = +localStorage.kn_kk || 0, d = D.profil.dicipta || Date.now(), baru = (q) => !lama && (d > Date.parse(q.tarikh + 'T23:59:59') || Date.now() - d < 6e5);
  /* kad ucapan dipaparkan oleh ucapan.js; di sini hanya bar notifikasi */
  if (u && u.id > lama && +localStorage.kn_kku !== u.id) { localStorage.kn_kku = u.id; if (!baru(u)) { window.KNApp?.kkDilihat?.(u.id); barNotifikasi(u.id, u[KOD]); } }
  if (x.id > lama) { /* akaun yang baru didaftarkan tidak perlu diberitahu tentang perkara yang sudah ada */ if (baru(x)) dilihat(x.id); else { const t = x[KOD]; kad({ ik: 'kilauan', tajuk: t.tajuk, isi: t.ringkas, aksi: _t('Lihat butiran'), tekan: bukaBaharu, tutup: () => dilihat(x.id) }); window.KNApp?.kkDilihat?.(x.id); if (+localStorage.kn_kkn !== x.id) { localStorage.kn_kkn = x.id; barNotifikasi(x.id, t); } return; } }
  if (izin() === 'default' && !localStorage.kn_tanya && D.profil.dicipta) kad({ ik: 'loceng', tajuk: _t('Hidupkan notifikasi'), isi: _t('Terima peringatan nota, hari penting dan makluman kemas kini pada peranti ini.'), aksi: _t('Benarkan'), tekan: async () => { await mintaIzin(); setTimeout(daftar, 1200); }, tutup: () => { localStorage.kn_tanya = '1'; } });
}
/* peranti yang belum menerima push (contoh APK lama): notifikasi dikeluarkan sendiri sebaik versi baharu dimuat */
async function barNotifikasi(id, t) { if (window.KNApp) { if (!window.KNApp.tolak) kkAsli({ id, tajuk: t.tajuk, isi: t.ringkas }); return; } if (localStorage.kn_tolak || izin() !== 'granted') return; const r = await navigator.serviceWorker?.getRegistration(); r?.showNotification(t.tajuk, { body: t.ringkas, icon: 'aset/ikon/logo-192.png?2', badge: 'aset/ikon/logo-64.png?2', tag: 'kk-' + id, data: { kk: id } }).catch(() => {}); }

/* ---------- daftar peranti untuk push ---------- */
const cincang = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 20).map((b) => b.toString(16).padStart(2, '0')).join('');
async function alamat() {
  if (EMU) return window.__tolak || ''; if (window.KNApp) return window.KNApp.tolak ? new Promise((ok) => { window.knTolak = ok; setTimeout(ok, 25000, ''); window.KNApp.tolak(); }) : '';
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return ''; const [M, r] = await Promise.all([import('../aset/lib/firebase-messaging.js'), navigator.serviceWorker.ready]); if (!(await M.isSupported())) return ''; return M.getToken(M.getMessaging(aplikasi), { serviceWorkerRegistration: r });
}
let sibuk = false; export async function daftar() {
  if (sibuk || !D.sedia || izin() !== 'granted' || !navigator.onLine) return; sibuk = true; const uid = D.uid;
  try { const t = await alamat(); if (!t || uid !== D.uid) return; const id = await cincang(t), k = [uid, id, KOD].join('|'), [lama, masa] = (localStorage.kn_tolak || '').split('#'); if (lama === k && Date.now() - masa < 6048e5) return; await F.setDoc(dok('users', uid, 'peranti', id), { t, b: KOD, j: window.KNApp ? 'apk' : 'web', masa: Date.now() }); const dulu = lama?.split('|'); if (dulu?.[0] === uid && dulu[1] !== id) F.deleteDoc(dok('users', uid, 'peranti', dulu[1])).catch(() => {}); localStorage.kn_tolak = k + '#' + Date.now(); }
  catch (e) { console.info('push', e.code || e.message); } finally { sibuk = false; }
}
/** sebelum log keluar: peranti ini tidak lagi menerima push akaun ini */
export async function lupakan() { const [uid, id] = (localStorage.kn_tolak || '').split('#')[0].split('|'); delete localStorage.kn_tolak; if (uid && uid === D.uid && id) await Promise.race([F.deleteDoc(dok('users', uid, 'peranti', id)).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]); }
let mula = 0; export function mulaMakluman() { clearTimeout(mula); mula = setTimeout(() => { semak(); daftar(); }, 1800); }
dengar('izin', () => { daftar(); });
