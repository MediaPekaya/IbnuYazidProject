/* Kalendar Nota: penyambung semua bahagian, latar beranimasi, laluan & auto-kemas kini. */
import * as W from './awan.js';
import { D, dengar } from './awan.js';
import { h, $, $$, ikon, bulatBtn, butang, toast, gerak, adaHelaian, tutupAtas, LICIN, LENTUR } from './ui.js';
import { Adegan, cariReka } from './latar.js';
import { TEMA } from './konfig.js';
import { paparMasuk, popupKata } from './masuk.js';
import * as KL from './kalendar.js';
import * as NT from './nota.js';
import { paparTetapan } from './tetapan.js';
import { paparAdmin, tutupAdmin } from './admin.js';
import * as L from './lokasi.js';
import * as P from './peringatan.js';
import { sediaReka } from './dokumen.js';
import { _t, KOD, tetapkan } from './bahasa.js';
import { bukaPasang } from './pasang.js';
const app = $('#app'), RINGAN = document.documentElement.classList.contains('ringan');
/* ---------- latar ---------- */
const kv = $('#latar'), sentuh = matchMedia('(pointer:coarse)').matches; let ad = null, idLatar = null;
async function latar(id, hidup = true) { if (idLatar === id && ad) { hidup ? ad.mula(sentuh ? 30 : 0) : ad.henti(); return; } idLatar = id; await sediaReka(id); if (idLatar !== id) return; if (!ad) { ad = new Adegan(kv, id); ad.saiz(innerWidth, innerHeight); ad.bingkai(3); } else { gerak(kv, [{ opacity: 0 }, { opacity: 1 }], 620, 'ease'); ad.set(id); } hidup ? ad.mula(sentuh ? 30 : 0) : ad.henti(); }
let tz; addEventListener('resize', () => { clearTimeout(tz); tz = setTimeout(() => { if (ad && (ad.cw !== innerWidth || Math.abs(ad.ch - innerHeight) > 120)) { ad.saiz(innerWidth, innerHeight); ad.bingkai(ad.t || 3); } }, 180); });
document.addEventListener('visibilitychange', () => { if (document.hidden) ad?.henti(); else latarHalaman(); });
const latarHalaman = () => { const p = D.profil; if (!D.sedia) return latar('sutera'); const k = laluan()[0] === 'kalendar'; latar(k ? cariReka(p.latar || 'pastel').id : 'kosong', p.gerak !== false); };
dengar('perlu-fon', (id, f) => sediaReka(id).then(f));
function tema() { const t = TEMA.find((x) => x.id === (D.profil?.tema || localStorage.kn_tema)) || TEMA[0]; const s = document.documentElement.style; s.setProperty('--a', t.a); s.setProperty('--b', t.b); s.setProperty('--l', t.l); $('meta[name=theme-color]').content = t.l; localStorage.kn_tema = t.id; }
/* ---------- laluan ---------- */
const TAB = [['kalendar', _t('Kalendar'), 'kalendar'], ['nota', _t('Nota'), 'nota'], ['tetapan', _t('Tetapan'), 'tetapan']]; let isi, bar, semasa = '';
const laluan = () => { const [a, b] = location.hash.slice(1).split('/'); return ['kalendar', 'nota', 'tetapan', 'admin'].includes(a) ? [a, b] : ['kalendar']; };
function rangka() { bar = h('nav.bar-tab.kaca', { 'aria-label': _t('Menu utama') }, h('i.penanda')); isi = h('main#isi'); app.replaceChildren(h('div.pita-siaran#siaran', { hidden: true }), isi, bar); tabs(); }
function tabs() { if (!bar) return; const T = [...TAB, ...(D.admin ? [['admin', 'Admin', 'admin']] : [])]; bar.style.setProperty('--n', T.length); $$('a', bar).forEach((a) => a.remove()); bar.append(...T.map(([id, t, i]) => h('a', { href: '#' + id, 'data-t': id, html: ikon(i, 23) + `<span>${t}</span>` }))); tanda(); }
function tanda() { const L = $$('a', bar), i = L.findIndex((a) => a.dataset.t === laluan()[0]); L.forEach((a, j) => a.setAttribute('aria-current', i === j ? 'page' : 'false')); bar.style.setProperty('--i', Math.max(0, i)); }
const susun = ['kalendar', 'nota', 'tetapan', 'admin'];
function papar(paksa) {
  if (!D.sedia || !isi) return; const [a, b] = laluan(), kunci = a + '/' + (b || ''); if (kunci === semasa && !paksa) return; if (a === 'admin' && !D.admin) { if (semasa !== '') location.hash = '#kalendar'; return; }
  const [a0, b0] = semasa.split('/'); if (a === 'tetapan' && a0 === 'tetapan' && b) { semasa = kunci; $('#set-' + b)?.scrollIntoView({ behavior: 'smooth' }); return; }
  NT.editor?.keluar(); if (a0 === 'admin') tutupAdmin(); const arah = b && !b0 && a === a0 ? 0 : Math.sign(susun.indexOf(a) - susun.indexOf(a0 || 'kalendar')); semasa = kunci;
  const el = a === 'nota' ? (b ? NT.paparEditor(b) : NT.paparNota()) : a === 'tetapan' ? paparTetapan(b) : a === 'admin' ? paparAdmin() : KL.paparKalendar();
  const lama = isi.firstElementChild; isi.replaceChildren(el); scrollTo(0, 0); document.body.dataset.hal = a + (a === 'nota' && b ? '-edit' : ''); gerak(el, [{ opacity: 0, transform: arah ? `translateX(${arah * 46}px) scale(.985)` : 'scale(.94)', ...(RINGAN ? {} : { filter: 'blur(6px)' }) }, { opacity: 1, transform: 'none', ...(RINGAN ? {} : { filter: 'blur(0)' }) }], lama ? 460 : 720, LICIN).finished.then?.((x) => x?.cancel?.()); tanda(); latarHalaman(); }
addEventListener('hashchange', () => papar());
dengar('admin', () => { tabs(); if (laluan()[0] === 'admin') papar(true); }); dengar('profil', () => { tema(); latarHalaman(); });
dengar('notes', () => { if (laluan()[0] === 'nota' && laluan()[1] && !NT.editor) papar(true); });
dengar('siaran', () => { const s = D.siaran, e = $('#siaran'); if (!e) return; if (!s?.teks || localStorage.kn_siaran === String(s.masa)) { e.hidden = true; return; } e.replaceChildren(h('div.kaca', { html: ikon('siaran', 20) }, h('span', s.teks), bulatBtn('tutup', _t('Tutup siaran'), () => { localStorage.kn_siaran = s.masa; e.hidden = true; }, '.kecil'))); e.hidden = false; gerak(e, [{ transform: 'translateY(-110%)' }, { transform: 'none' }], 560); });
let disekat = false; dengar('sekat', async () => { if (disekat) return; disekat = true; app.replaceChildren(h('div.skrin-masuk', h('section.kad-masuk.kaca', h('div.lencana', { html: ikon('sekat', 34) }), h('h1', _t('Akaun digantung')), h('p.lembut', _t('Akaun ini tidak boleh digunakan buat masa ini. Sila hubungi admin sistem.')), butang('keluar', _t('Log keluar'), () => W.keluar(), '.penuh')))); isi = bar = null; semasa = ''; P.kosongkanJadual(); }); dengar('taksekat', () => { if (disekat) location.reload(); });
dengar('gagal', (e) => { if (e.code === 'permission-denied' || e.code === 'resource-exhausted') toast(W.ralat(e), { ik: 'amaran' }); else if (/exceeds the maximum|longer than/.test(e.message)) toast(_t('Nota terlalu panjang. Pecahkan kepada dua nota.'), { ik: 'amaran', ms: 7000 }); });
/* ---------- sesi ---------- */
/* bahasa ikut akaun: pilihan di skrin log masuk disimpan ke akaun; jika tidak, guna pilihan akaun, atau Inggeris */
function bahasaAkaun() { const p = sessionStorage.kn_pilih_bahasa; if (p) { delete sessionStorage.kn_pilih_bahasa; if (D.profil.bahasa !== p) W.simpanProfil({ bahasa: p }); return false; } return D.profil.dicipta ? tetapkan(D.profil.bahasa || 'en') : false; }
dengar('profil', () => { if (D.sedia && isi && !sessionStorage.kn_pilih_bahasa && D.profil.bahasa && D.profil.bahasa !== KOD) { NT.simpanSegera(); tetapkan(D.profil.bahasa); } });
const ASAS = { tema: 'sakura', latar: 'pastel', bunyi: 'kotak_muzik', kuat: .9, lokasi: L.LALAI }; let masukKe = 0;
W.A.onAuthStateChanged(W.auth, async (u) => {
  const n = ++masukKe; $('#pemula')?.classList.add('siap'); setTimeout(() => $('#pemula')?.remove(), 600); disekat = false;
  if (!u) { W.tutupData(); tutupAdmin(); isi = bar = null; semasa = ''; NT.editor?.keluar?.(); document.body.dataset.hal = 'masuk'; app.replaceChildren(paparMasuk()); sessionStorage.kn_skrin = 1; tema(); latarHalaman(); return; }
  if (!W.adaKata(u)) { if (!(await popupKata(u)) || n !== masukKe) return; }
  await W.bukaData(u, ASAS); if (n !== masukKe) return; if (bahasaAkaun()) return; tema(); if (sessionStorage.kn_skrin || (history.state?.kn !== 1 && !location.hash)) history.replaceState({ kn: 1 }, '', '#kalendar'); rangka(); papar(true); if (sessionStorage.kn_skrin) { delete sessionStorage.kn_skrin; P.kesan('berjaya'); } L.segar(); L.autoGPS().then((t) => t && toast(_t('Lokasi dikemas kini: ') + t, { ik: 'lokasi' }));
  if (!u.emailVerified) { const c = setInterval(async () => { if (W.auth.currentUser !== u) return clearInterval(c); await u.reload().catch(() => {}); if (u.emailVerified) { clearInterval(c); await u.getIdToken(true); toast(_t('Email disahkan'), { ik: 'benar' }); W.siar('profil'); } }, 20000); }
});
W.hasilRedirect().catch((e) => { const m = W.ralat(e); if (m) { toast(m, { ik: 'amaran', ms: 6000 }); P.kesan('ralat'); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { NT.simpanSegera(); return; } if (D.sedia) { L.segar(); L.autoGPS(); } }); addEventListener('pagehide', () => NT.simpanSegera());
/* APK Android */
window.knMasuk = (m) => W.kembaliGoogle(m).catch((e) => { toast(W.ralat(e), { ik: 'amaran' }); P.kesan('ralat'); }); window.knBalik = () => { if (tutupAtas()) return true; if (adaHelaian()) return true; if (laluan()[1]) { location.hash = '#' + laluan()[0]; return true; } if (D.sedia && laluan()[0] !== 'kalendar') { location.hash = '#kalendar'; return true; } return false; }; window.knIzin = () => { W.siar('profil'); W.siar('events'); }; window.KNApp?.sedia?.();
/* ---------- riak sentuhan & bunyi klik visual ---------- */
document.addEventListener('pointerdown', (e) => { const b = e.target.closest('.btn,.sel,.bar-tab a,.cip-btn,.kad-buka'); if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, i = h('i.riak', { style: { left: e.clientX - r.left - s / 2 + 'px', top: e.clientY - r.top - s / 2 + 'px', width: s + 'px', height: s + 'px' } }); b.append(i); setTimeout(() => i.remove(), 650); }, { passive: true });
/* ---------- auto-kemas kini: versi baharu masuk sendiri tanpa butang atau refresh ---------- */
let versi = null, baru = false, sentuhan = Date.now(); for (const n of ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove']) addEventListener(n, () => { sentuhan = Date.now(); }, { passive: true, capture: true });
async function semakVersi() { try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; if (versi === null) { versi = document.documentElement.dataset.v || v; } if (v && v !== versi) { baru = true; pasangVersi(); } } catch {} }
async function pasangVersi() { if (!baru || adaHelaian() || P.sedangDering() || NT.sedangEksport() || (!document.hidden && Date.now() - sentuhan < 7000) || !navigator.onLine) return; if (NT.adaSuntingan()) { NT.simpanSegera(); return; } const k = 'kn_muat', s = JSON.parse(sessionStorage[k] || '[]').filter((t) => Date.now() - t < 6e5); if (s.length >= 3) return; s.push(Date.now()); sessionStorage[k] = JSON.stringify(s); baru = false; sessionStorage.kn_baru = 1; try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {} location.reload(); }
if (sessionStorage.kn_baru) { delete sessionStorage.kn_baru; setTimeout(() => toast(_t('Aplikasi telah dikemas kini'), { ik: 'reka' }), 1500); }
semakVersi(); setInterval(() => { if (!document.hidden) semakVersi(); }, 30000); setInterval(pasangVersi, 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) semakVersi(); }); addEventListener('online', semakVersi);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || localStorage.sw === '1')) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.t) { location.hash = '#kalendar'; setTimeout(() => KL.adaKal() && KL.pergi(e.data.t), 300); } }); }
if (location.hash === '#pasang') { history.replaceState(null, '', '#kalendar'); setTimeout(bukaPasang, 900); }
