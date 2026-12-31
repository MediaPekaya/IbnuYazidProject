/* Peringatan: bunyi, notifikasi, jadual (dalam aplikasi & penggera asli pada APK Android). */
import { D, dengar, simpan, siar } from './awan.js';
import { h, helaian, butang, ikon, toast, gerak } from './ui.js';
import { BUNYI } from './konfig.js';
import { _t } from './bahasa.js';
import { keTarikh, drTarikh, teksTarikh, hariIni, tambahHari, teksMasa } from './lokasi.js';
import * as P from './peristiwa.js';
import { masaIngatSambung, teksIngat } from './luar.js';
/* ---------- bunyi ---------- */
let ctx, sumber; const buf = new Map();
const bukaAudio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); };
['pointerdown', 'pointerup', 'click', 'keydown'].forEach((n) => addEventListener(n, bukaAudio, { capture: true, passive: true }));
const muat = (id) => { if (!buf.has(id)) buf.set(id, fetch(`aset/bunyi/${id}.mp3`).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).catch((e) => { buf.delete(id); throw e; })); return buf.get(id); };
export async function main(id = 'kotak_muzik', ulang = false) { try { bukaAudio(); const b = await muat(BUNYI.some((x) => x[0] === id) ? id : 'kotak_muzik'); berhenti(); sumber = ctx.createBufferSource(); sumber.buffer = b; sumber.loop = ulang; const g = ctx.createGain(); g.gain.value = D.profil?.kuat ?? .9; sumber.connect(g).connect(ctx.destination); sumber.start(); if (ulang) sumber.stop(ctx.currentTime + 45); } catch (e) { console.warn('bunyi', e.message); } }
export const berhenti = () => { try { sumber?.stop(); } catch {} sumber = null; };

/* kesan pendek log masuk: 'berjaya' (loceng menaik ceria) | 'ralat' (dua nada rendah lembut). Dijana terus, tiada fail. */
const NADA = { berjaya: [[659.25, 0, .5], [830.61, .09, .5], [987.77, .18, .6], [1318.51, .29, 1.3], [1661.22, .31, 1]], ralat: [[311.13, 0, .24], [233.08, .17, .5]] };
export async function kesan(jenis) {
  try {
    bukaAudio(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))]); if (ctx.state !== 'running') return false;
    const t0 = ctx.currentTime + .02, induk = ctx.createGain(), baik = jenis === 'berjaya'; induk.gain.value = (D.profil?.kuat ?? .9) * (baik ? .3 : .42); induk.connect(ctx.destination);
    for (const [f, d, lama] of NADA[jenis]) for (const [kali, k] of baik ? [[1, 1], [2, .28], [3.01, .1]] : [[1, 1], [2, .35], [3, .16]]) { const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + d; o.type = 'sine'; o.frequency.setValueAtTime(f * kali, t); if (!baik) o.frequency.exponentialRampToValueAtTime(f * kali * .94, t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + lama / Math.sqrt(kali)); o.connect(g).connect(induk); o.start(t); o.stop(t + lama + .05); }
    dispatchEvent(new CustomEvent('kn-kesan', { detail: jenis })); return true;
  } catch (e) { console.warn('kesan', e.message); return false; }
}

/* ---------- ulangan ---------- */
export const ULANG = [['tiada', _t('Tidak berulang')], ['harian', _t('Setiap hari')], ['mingguan', _t('Setiap minggu')], ['bulanan', _t('Setiap bulan')], ['tahunan', _t('Setiap tahun')]];
export function jatuh(e, t) { if (!e.tarikh || t < e.tarikh) return false; if (t === e.tarikh) return true; if (!e.ulang || e.ulang === 'tiada') return false; if (e.ulang === 'harian') return true; const a = keTarikh(e.tarikh), b = keTarikh(t); if (e.ulang === 'mingguan') return a.getDay() === b.getDay(); const akhir = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(), hr = Math.min(a.getDate(), akhir); if (e.ulang === 'bulanan') return b.getDate() === hr; return a.getMonth() === b.getMonth() && b.getDate() === hr; }
export const pada = (t) => [...D.events.values()].filter((e) => jatuh(e, t)).sort((a, b) => (a.masa || '').localeCompare(b.masa || '') || (a.dicipta || 0) - (b.dicipta || 0));
export const INGAT = [['-1', _t('Tiada peringatan')], ['0', _t('Tepat pada masanya')], ['5', _t('5 minit sebelum')], ['15', _t('15 minit sebelum')], ['30', _t('30 minit sebelum')], ['60', _t('1 jam sebelum')], ['1440', _t('1 hari sebelum')], ['10080', _t('1 minggu sebelum')]];
const saat = (e, t) => { const d = keTarikh(t), [j, m] = (e.masa || '08:00').split(':').map(Number); d.setHours(j, m, 0, 0); return d.getTime() - (e.ingat ?? 0) * 6e4; };
export function akanDatang(dari, hingga, maks = 60) { const L = []; for (const e of D.events.values()) { if (e.siap && (!e.ulang || e.ulang === 'tiada') || (e.ingat ?? 0) < 0) continue; const jarak = Math.ceil((e.ingat ?? 0) / 1440) + 1; let t = drTarikh(new Date(dari - 864e5)); const akhir = drTarikh(new Date(hingga + jarak * 864e5)); if (!e.ulang || e.ulang === 'tiada') { const s = saat(e, e.tarikh); if (s >= dari && s <= hingga) L.push({ e, t: e.tarikh, s }); continue; } for (let i = 0; t <= akhir && i < 500; t = tambahHari(t, 1), i++) if (jatuh(e, t)) { const s = saat(e, t); if (s >= dari && s <= hingga) L.push({ e, t, s }); } } return L.sort((a, b) => a.s - b.s).slice(0, maks); }

/* ---------- jadual dalam aplikasi ---------- */
const bacaSet = () => { try { return JSON.parse(localStorage.kn_dering || '{}'); } catch { return {}; } }; const tanda = (k) => { const o = bacaSet(); o[k] = Date.now(); for (const x in o) if (Date.now() - o[x] > 3 * 864e5) delete o[x]; localStorage.kn_dering = JSON.stringify(o); };
let tangguh = []; const giliran = []; let papar = null;
function semak() {
  if (!D.sedia) return; const n = Date.now(), o = bacaSet(); if (!localStorage.kn_mula) localStorage.kn_mula = n;
  const dari = Math.max(n - 12 * 36e5, +localStorage.kn_mula - 6e4); for (const x of akanDatang(dari, n)) { const k = `${x.e.id}|${x.t}|${x.s}`; if (o[k] || x.s < (x.e.dikemas || 0) - 6e4) continue; tanda(k); giliran.push({ ...x, lewat: n - x.s > 12e4 }); }
  tangguh = tangguh.filter((x) => (x.s <= n ? (giliran.push(x), false) : true)); dering(); semakPenting(n, o);
}
/* Hari penting (cuti, Hijrah, sejarah): sekali sehari, bunyi pendek dan satu baris teks; tiada tetingkap yang perlu ditutup. */
function semakPenting(n, o) {
  const T = P.TETAP(), t = hariIni(), k = 'pt|' + t, s = P.saat(t); if (!T.hidup || n < s || o[k] || papar || giliran.length || (document.hidden && window.KNApp)) return; const r = P.ringkas(t); if (!r) return; tanda(k);
  const lewat = n - s > 12e4; if (lewat && window.KNApp && izin() === 'granted') return; /* penggera asli sudah berbunyi */
  setTimeout(() => { main(T.bunyi); toast(r.tajuk + ' · ' + r.isi, { ik: 'bintang', ms: 8000 }); notif({ id: 'pt', tajuk: r.tajuk, butiran: r.isi }, t, false); dispatchEvent(new CustomEvent('kn-penting', { detail: r })); }, lewat ? 2600 : 0);
}
async function dering() {
  if (papar || !giliran.length) return; const x = giliran.shift(), e = x.e; main(e.bunyi || D.profil?.bunyi, true); notif(e, x.t);
  const tutup = (f) => () => { f?.(); papar?.tutup(); };
  papar = helaian({ lebar: 400, kelas: '.dering', isi: [h('div.loceng', { html: ikon('loceng', 46) }), h('p.lembut', x.lewat ? _t('Terlepas semasa aplikasi ditutup') : e.masa ? _t('Peringatan ') + teksMasa(e.masa) : _t('Peringatan hari ini')), h('h2', e.tajuk), e.butiran && h('p', e.butiran), h('p.lembut', teksTarikh(x.t)), h('div.baris', butang('jam', _t('Tangguh 5 minit'), tutup(() => tangguh.push({ e, t: x.t, s: Date.now() + 3e5 }))), butang('semak', _t('Selesai'), tutup(() => { if (!e.ulang || e.ulang === 'tiada') simpan('events', e.id, { siap: true }); }), '.utama'))], onTutup: () => { berhenti(); papar = null; setTimeout(dering, 500); } });
  gerak(papar.el.querySelector('.loceng'), Array.from({ length: 9 }, (_, i) => ({ transform: `rotate(${i === 0 || i === 8 ? 0 : i % 2 ? 16 : -16}deg)` })), 900, 'ease-in-out');
}
export const sedangDering = () => !!papar;
/* keluar di bar notifikasi peranti. APK: dibuat oleh penggera asli. Jika laman sedang dibuka, laman sendiri yang berbunyi, jadi notifikasi senyap. */
async function notif(e, t, tahan = true) { if (window.KNApp || !('Notification' in window) || Notification.permission !== 'granted') return; const nampak = !document.hidden, o = { body: (e.masa ? teksMasa(e.masa) + ' · ' : '') + (e.butiran || teksTarikh(t)), icon: 'aset/ikon/logo-192.png?2', badge: 'aset/ikon/logo-64.png?2', tag: e.id + t, renotify: true, requireInteraction: tahan, ...(nampak ? { silent: true } : { vibrate: [200, 90, 200, 90, 400] }), data: { t } }; try { const r = await Promise.race([navigator.serviceWorker?.ready, new Promise((ok) => setTimeout(ok, 2500))]); if (r) await r.showNotification(e.tajuk, o); else new Notification(e.tajuk, o); } catch (x) { console.warn(x); } }
export const izin = () => (window.KNApp ? (window.KNApp.statusNotif() ? 'granted' : 'default') : 'Notification' in window ? Notification.permission : 'tiada');
export async function mintaIzin() { if (window.KNApp) { window.KNApp.izinNotif(); return; } if (!('Notification' in window)) { toast(/iphone|ipad/i.test(navigator.userAgent) ? _t('Pasang aplikasi ke skrin utama dahulu untuk notifikasi pada iPhone/iPad') : _t('Pelayar ini tidak menyokong notifikasi'), { ik: 'amaran' }); return; } const r = await Notification.requestPermission(); toast(r === 'granted' ? _t('Notifikasi dihidupkan') : _t('Notifikasi disekat. Benarkan dalam tetapan pelayar.'), { ik: r === 'granted' ? 'loceng' : 'amaran' }); if (r === 'granted') siar('izin'); return r; }
/* APK lama (sebelum 1.5) tiada push: makluman kemas kini keluar di bar notifikasi melalui penggera asli */
let kk = null; export function kkAsli({ id, tajuk, isi }) { kk = { id: 'kk|' + id, masa: Date.now() + 6000, tajuk, isi, bunyi: D.profil?.bunyi || 'kotak_muzik' }; jadualAsli(); }
let tj; function jadualAsli() { if (!window.KNApp?.jadual) return; clearTimeout(tj); tj = setTimeout(() => { const n = Date.now(); /* paling banyak 100 penggera: peringatan pengguna didahulukan, sekurang-kurangnya 25 tempat untuk hari penting terdekat */ const ev = akanDatang(n, n + 90 * 864e5, 99), pt = P.jadual(Math.max(25, 99 - ev.length)), sb = masaIngatSambung(n), [st, si] = teksIngat(); window.KNApp.jadual(JSON.stringify([...ev.slice(0, 99 - pt.length).map((x) => ({ id: `${x.e.id}|${x.t}`, masa: x.s, tajuk: x.e.tajuk, isi: (x.e.masa ? teksMasa(x.e.masa) + ' · ' : '') + teksTarikh(x.t), bunyi: x.e.bunyi || D.profil?.bunyi || 'kotak_muzik' })), ...pt, ...(sb ? [{ id: 'sambung', masa: sb, tajuk: st, isi: si, bunyi: D.profil?.bunyi || 'kotak_muzik' }] : []), ...(kk && kk.masa > n ? [kk] : [])].sort((a, b) => a.masa - b.masa))); }, 800); }
dengar('events', () => { jadualAsli(); setTimeout(semak, 300); }); dengar('profil', jadualAsli); dengar('lokasi', jadualAsli); dengar('semak', jadualAsli);
/** Uji pada peranti ini: notifikasi keluar 5 saat selepas ditekan. */
export function cubaNotif() { if (window.KNApp) window.KNApp.cubaNotif(D.profil?.bunyi || 'kotak_muzik'); else setTimeout(() => { main(D.profil?.bunyi); notif({ id: 'cuba', tajuk: 'Kalendar Nota', butiran: _t('Notifikasi berfungsi pada peranti ini.') }, hariIni()); }, 5000); toast(_t('Notifikasi akan keluar dalam 5 saat'), { ik: 'loceng' }); }
export const kosongkanJadual = () => window.KNApp?.jadual?.('[]');
setInterval(semak, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { semak(); jadualAsli(); } });

/* Fail .ics: penggera pada kalendar telefon (berbunyi walaupun aplikasi ditutup, termasuk iPhone) */
export function ics(L) { const T = (s) => String(s || '').replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), R = { harian: 'DAILY', mingguan: 'WEEKLY', bulanan: 'MONTHLY', tahunan: 'YEARLY' }; return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kalendar Nota//MS', ...L.flatMap((e) => { const d = e.tarikh.replace(/-/g, ''); let g = null; if (e.masa) { const x = keTarikh(e.tarikh), [j, m] = e.masa.split(':').map(Number); x.setHours(j, m + 30); g = drTarikh(x).replace(/-/g, '') + 'T' + String(x.getHours()).padStart(2, '0') + String(x.getMinutes()).padStart(2, '0') + '00'; } return ['BEGIN:VEVENT', `UID:${e.id}@kalendar-nota`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, ...(e.masa ? [`DTSTART:${d}T${e.masa.replace(':', '')}00`, `DTEND:${g}`] : [`DTSTART;VALUE=DATE:${d}`]), `SUMMARY:${T(e.tajuk)}`, e.butiran && `DESCRIPTION:${T(e.butiran)}`, R[e.ulang] && `RRULE:FREQ=${R[e.ulang]}`, ...((e.ingat ?? 0) >= 0 ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${T(e.tajuk)}`, `TRIGGER:${e.gera != null ? `PT${e.gera}M` : e.masa ? `-PT${e.ingat || 0}M` : (e.ingat || 0) >= 480 ? `-PT${e.ingat - 480}M` : `PT${480 - (e.ingat || 0)}M`}`, 'END:VALARM'] : []), 'END:VEVENT'].filter(Boolean); }), 'END:VCALENDAR'].join('\r\n'); }
