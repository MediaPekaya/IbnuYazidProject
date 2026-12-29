/* Mod Pen: tangkap pen, lukis serta-merta, palet berus, pemadam, pilih, pembaris, zum dua jari.
   Supaya licin pada 120 bingkai sesaat: semua sampel pen (termasuk antara dua bingkai) dikumpul dan dilukis SEKALI setiap bingkai, pada petak kecil di bawah mata pen sahaja (basah.js), dan hujungnya diramal ke hadapan.
   Jalur siap kekal pada kanvas basah; ia dipindahkan ke halaman hanya apabila tangan berehat (kering), jadi mengangkat pen antara huruf hampir percuma. */
import { h, $, $$, ikon, bulatBtn, butang, toast, gerak, sahkan } from './ui.js';
import { _t } from './bahasa.js';
import * as K from './dokumen.js';
import * as W from './dakwat.js';
import { Basah, ramalPen } from './basah.js';
import { Lembar, PEGUN } from './lembar.js';
const { BERUS } = W, { KW, KH, PITCH } = K, MM = KW / 210; /* unit halaman setiap milimeter pada A4 */
const had = (v, a, b) => Math.max(a, Math.min(b, v)), RINGAN = document.documentElement.classList.contains('ringan');
const WARNA = ['#23213a', '#e0432f', '#f07f13', '#f5b800', '#2a9d57', '#0a9fb5', '#1f6fd6', '#7a4fd0', '#d63f7c', '#8a5a3c'];
const ASAL = { bebola: '#23213a', dakwat: '#1f3fa8', khat: '#23213a', pensel: '#3f3d4d', berus: '#d63f7c', penanda: '#e0432f', stabilo: '#ffd60a', krayon: '#f07f13', catair: '#2aa9e0', semburan: '#7a4fd0' };

/* ================= tetapan pen peranti ini ================= */
const baca = () => { let o = {}; try { o = JSON.parse(localStorage.kn_pena || '{}'); } catch { /* rosak: guna asal */ } const b = {}; for (const [id, B] of Object.entries(BERUS)) { const x = o.berus?.[id] || {}; b[id] = { w: /^#[0-9a-f]{6}$/i.test(x.w) ? x.w : ASAL[id], s: had(+x.s || B.s[2], B.s[0], B.s[1]), a: had(+x.a || B.a, .1, 1), h: had(x.h ?? B.h, 0, 1), u: x.u ?? B.u ?? 0 }; } return { alat: o.alat in BERUS || ['padam', 'pilih'].includes(o.alat) ? o.alat : 'bebola', berus: b, padam: { cara: o.padam?.cara === 'jalur' ? 'jalur' : 'titik', s: had(+o.padam?.s || 22, 6, 90) }, jari: ['ya', 'tidak'].includes(o.jari) ? o.jari : 'auto' }; };
const A = baca(); const ingat = () => { localStorage.kn_pena = JSON.stringify(A); };
export const adaPen = () => localStorage.kn_adapen === '1';
const jumpaPen = () => { if (!adaPen()) { localStorage.kn_adapen = '1'; return true; } return false; };

/* ================= gambar alatan (tegak, mata di atas) ================= */
const BADAN = {
  bebola: ['<path d="M18.9 5h2.2l1.5 10h-5.2z" fill="#aab0c4"/><circle cx="20" cy="5" r="1.7" fill="var(--w)"/><path d="M17.4 14h5.2L27 35H13z" fill="#eef0f8"/><path d="M13 39h14v72H13z" fill="var(--w)"/><path d="M12.4 34h15.2v6H12.4z" fill="#d5d9e8"/>', 'M17.4 14h5.2L27 35v76H13V35z'],
  dakwat: ['<path d="M20 3c1.6 10 8 17 7 30l-3 6h-8l-3-6C12 20 18.400 13 20 3z" fill="#f4cd62"/><path d="M20 3c.7 4.600 2.400 8 4 11.400h-8C17.600 11 19.300 7.600 20 3z" fill="var(--w)"/><path d="M20 14v11" stroke="#8a6414" stroke-width="1"/><circle cx="20" cy="26" r="1.700" fill="#8a6414"/><path d="M12.500 39h15v72h-15z" fill="#fbfaff"/><path d="M12.500 45h15v9h-15z" fill="var(--w)"/><path d="M12.500 38h15v3h-15z" fill="#e0b545"/>', 'M20 3c1.6 10 8 17 7 30l.5 6v72h-15V39l.5-6C12 20 18.400 13 20 3z'],
  khat: ['<path d="M12.500 6L27.500 17v94h-15z" fill="#ecc084"/><path d="M12.500 6L27.500 17v8L12.500 13z" fill="var(--w)"/><path d="M20 12v16" stroke="#9a6a2c" stroke-width=".8"/><path d="M12.500 52h15M12.500 54h15" stroke="#c18f4d" stroke-width="1.200"/>', 'M12.500 6L27.500 17v94h-15z'],
  pensel: ['<path d="M20 4l8 27H12z" fill="#f6d9ab"/><path d="M20 4l3 10h-6z" fill="var(--w)"/><path d="M12 31q2.700-4 5.300 0q2.700-4 5.400 0q2.600-4 5.300 0v80H12z" fill="var(--w)"/><path d="M17.300 31q2.700-4 5.400 0v80h-5.400z" fill="#fff" opacity=".28"/>', 'M20 4l8 27v80H12V31z'],
  berus: ['<path d="M20 2c7 13 8.500 24 6 35H14C11.500 26 13 15 20 2z" fill="var(--w)"/><path d="M20 2c2 12 1.500 24 0 35" stroke="#fff" stroke-width="1" opacity=".45" fill="none"/><path d="M13.500 36h13v14h-13z" fill="#d3d9ea"/><path d="M13.500 40h13M13.500 45h13" stroke="#a4adc6" stroke-width="1"/><path d="M13.800 50h12.400l1.300 61h-15z" fill="#d1935d"/>', 'M20 2c7 13 8.500 24 6 35l1.500 74h-15L14 37C11.500 26 13 15 20 2z'],
  penanda: ['<path d="M16 9q0-4 4-4t4 4v11h-8z" fill="var(--w)"/><path d="M14 18h12l3.500 14h-19z" fill="#eceef7"/><path d="M10 32h20v79H10z" fill="var(--w)"/><path d="M10 46h20v14H10z" fill="#fff" opacity=".85"/>', 'M14 18h12l3.500 14 .5 79H10l.5-79z'],
  stabilo: ['<path d="M14 15L26 6v18H14z" fill="var(--w)"/><path d="M12 23h16v9H12z" fill="#fff"/><path d="M9 32h22v79H9z" fill="var(--w)"/><path d="M9 32h22v5H9z" fill="#3b3857" opacity=".75"/><path d="M9 52h22v12H9z" fill="#fff" opacity=".7"/>', 'M12 23h16l3 9v79H9V32z'],
  krayon: ['<path d="M17 5h6l4 18H13z" fill="var(--w)"/><path d="M12 23h16v88H12z" fill="var(--w)"/><path d="M12 30h16v81H12z" fill="#fff" opacity=".3"/><path d="M12 33h16M12 36h16" stroke="#2b2850" stroke-width="1.300" opacity=".55"/>', 'M17 5h6l4 18h1v88H12V23h1z'],
  catair: ['<path d="M20 3c5 11 8 18 6.300 27c-1 5-11.600 5-12.600 0C12 21 15 14 20 3z" fill="var(--w)"/><path d="M17 22c0-5 1.500-9 3-13" stroke="#fff" stroke-width="1.600" opacity=".6" fill="none" stroke-linecap="round"/><path d="M14.200 32h11.600v13H14.200z" fill="#f0c65a"/><path d="M14.500 45h11l1.700 66H12.800z" fill="#3fc1b4"/>', 'M20 3c5 11 8 18 6.300 27l.9 81H12.800l.9-81C12 21 15 14 20 3z'],
  semburan: ['<g fill="var(--w)"><circle cx="9" cy="6" r="1.500"/><circle cx="5" cy="12" r="1.200"/><circle cx="10" cy="13" r="1"/><circle cx="4" cy="4" r="1"/></g><path d="M16 7h8v7h-8z" fill="#fff" stroke="#c9cee0" stroke-width=".8"/><path d="M13 14h14l2 8H11z" fill="#d5d9e8"/><path d="M9.500 22h21v89h-21z" fill="#fbfaff"/><path d="M9.500 34h21v22h-21z" fill="var(--w)"/>', 'M13 14h14l3.500 8v89h-21V22z'],
  padam: ['<path d="M10 12q0-6 6-6h8q6 0 6 6v26H10z" fill="#ffb0c3"/><path d="M10 34h20v77H10z" fill="#5a9cf0"/><path d="M10 42h20v7H10z" fill="#fff" opacity=".9"/>', 'M10 12q0-6 6-6h8q6 0 6 6v99H10z'],
};
const lukisAlat = (id) => `<svg viewBox="0 0 40 111" width="40" height="111" aria-hidden="true">${BADAN[id][0]}<path d="${BADAN[id][1]}" fill="url(#kn-silinder)"/></svg>`;
const SILINDER = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="kn-silinder"><stop offset="0" stop-color="#1c1840" stop-opacity=".26"/><stop offset=".2" stop-color="#fff" stop-opacity=".1"/><stop offset=".36" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1c1840" stop-opacity=".34"/></linearGradient></defs></svg>';

/* gelangsar sendiri: menegak atau mendatar, sentuhan luas, boleh guna papan kekunci */
function gelangsar(label, a, b, nilai, ubah, { tegak = false, kuasa = 1, teks = (v) => Math.round(v), selesai } = {}) {
  let v = nilai; const e = h('div.gelang' + (tegak ? '.tegak' : ''), { role: 'slider', tabIndex: 0, title: label, 'aria-label': label, 'aria-orientation': tegak ? 'vertical' : 'horizontal', 'aria-valuemin': a, 'aria-valuemax': b }, h('i.isi-g'), h('b.tombol'));
  const u = () => Math.pow((v - a) / (b - a), 1 / kuasa), papar = () => { e.style.setProperty('--u', u().toFixed(4)); e.setAttribute('aria-valuenow', +v.toFixed(2)); e.setAttribute('aria-valuetext', teks(v)); };
  const ke = (x) => { v = a + (b - a) * Math.pow(had(x, 0, 1), kuasa); papar(); ubah(v); };
  const dari = (q) => { const r = e.getBoundingClientRect(); return tegak ? 1 - (q.clientY - r.top - 14) / (r.height - 28) : (q.clientX - r.left - 14) / (r.width - 28); }; let tarik = false;
  e.addEventListener('pointerdown', (q) => { q.preventDefault(); q.stopPropagation(); tarik = true; e.setPointerCapture(q.pointerId); ke(dari(q)); }); e.addEventListener('pointermove', (q) => { if (tarik) ke(dari(q)); }); for (const x of ['pointerup', 'pointercancel']) e.addEventListener(x, () => { if (tarik) { tarik = false; selesai?.(); } });
  e.addEventListener('keydown', (q) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[q.key]; if (d) { q.preventDefault(); ke(u() + d * .04); selesai?.(); } });
  e.set = (x) => { v = had(x, a, b); papar(); }; papar(); return e;
}

/* ================= mod pen untuk satu nota ================= */
export function pasangPena({ n, k, T, bentas, bingkai, zum, zumDi, ubahDk, tambahHalaman, tukarMod }) {
  /* lapisan tulisan duduk DI SEBELAH kertas, bukan di dalamnya: kertas diskalakan (zum), dan kanvas di dalam unsur berskala memaksa cip grafik melukis seluruh kertas dua kali setiap bingkai */
  const lap = h('div.dakwat', { 'aria-hidden': 'true' }); k.el.parentNode.append(lap); const H = []; /* setiap halaman: { L, el, A, B, z, v } */
  const kotorHal = new Set(), belum = new Set(); let S = [], M = [], aktif = false, R = null, kini = null, gerakTerakhir = 0;
  const dpr = () => Math.min(window.devicePixelRatio || 1, RINGAN ? 1.5 : 3), HAD_PX = RINGAN ? 3.5e6 : (navigator.deviceMemory || 4) <= 3 ? 5.5e6 : matchMedia('(pointer:coarse)').matches ? 8e6 : 15e6;

  /* ---------- halaman kering ---------- */
  const halBaru = () => { const el = h('div.dk-hal'); return { L: [], el, A: new Lembar(el), B: new Lembar(el, '.telus'), z: 0, r: null, v: 0 }; }; /* A = dakwat biasa, B = dakwat telus di bawahnya */
  const hal = (i) => { while (H.length <= i) { const o = halBaru(); o.el.style.setProperty('--y', H.length * PITCH + 'px'); H.push(o); lap.append(o.el); } return H[i]; };
  const balutAtas = () => k.el.parentNode.offsetTop - bingkai.offsetTop, balutKiri = () => k.el.parentNode.offsetLeft - bingkai.offsetLeft;
  const nampak = (i, m) => { const z = zum(), x = (bingkai.scrollLeft - balutKiri()) / z, y = (bingkai.scrollTop - balutAtas()) / z - i * PITCH, w = bingkai.clientWidth / z, t = bingkai.clientHeight / z; return [had(Math.floor(x - w * m), 0, KW), had(Math.floor(y - t * m), 0, KH), had(Math.ceil(x + w * (1 + m)), 0, KW), had(Math.ceil(y + t * (1 + m)), 0, KH)]; };
  const dekat = (i) => { const r = nampak(i, .6); return r[3] > r[1] && r[2] > r[0]; };
  /* setiap halaman dilukis pada ketajaman skrin. Bila dizum besar, hanya bahagian yang kelihatan dilukis, jadi ia tetap tajam tanpa memenuhkan memori. */
  function tetingkap(i) { let z = had(zum() * dpr(), 1.5, 12); if (KW * KH * z * z <= HAD_PX) return { z, r: [0, 0, KW, KH] }; const r = nampak(i, .22), l = Math.max(1, (r[2] - r[0]) * (r[3] - r[1])); z = Math.min(z, Math.max(Math.sqrt(HAD_PX / l), Math.sqrt(HAD_PX / KW / KH))); return KW * KH * z * z <= HAD_PX * 1.02 ? { z, r: [0, 0, KW, KH] } : { z, r }; }
  const padam0 = (o) => { o.A.buang(); o.B.buang(); o.z = 0; };
  const perlu = (i) => { const o = H[i]; if (!o.L.length || !dekat(i)) return !!o.z; if (!o.z) return true; const t = tetingkap(i), penuh = (r) => r[0] === 0 && r[1] === 0 && r[2] === KW && r[3] === KH; if (penuh(t.r)) return Math.abs(t.z - o.z) > .001 || !penuh(o.r); const n2 = nampak(i, 0); return Math.abs(t.z / o.z - 1) > .06 || n2[0] < o.r[0] || n2[1] < o.r[1] || n2[2] > o.r[2] || n2[3] > o.r[3]; };
  function lukisHal(i, kt) {
    if (lembap.length) kering(); const o = H[i]; if (!o) return; if (!o.L.length || !dekat(i)) { padam0(o); return; } const baru = !o.z || perlu(i), t = baru ? tetingkap(i) : o; if (baru) { o.z = t.z; o.r = t.r; o.A.saiz(t.z, t.r); o.B.saiz(t.z, t.r); }
    for (const [m, bawah] of [[o.B, 1], [o.A, 0]]) m.semula(o.L.filter((s) => (BERUS[s.b].bawah || 0) === bawah), baru ? null : kt || null);
  }
  const lukisLayak = () => { if (H.some((_, i) => perlu(i))) { if (lembap.length) kering(); H.forEach((_, i) => { if (perlu(i)) lukisHal(i); }); } }; let tL = 0, tS = 0; const lukisNanti = (ms = 130) => { clearTimeout(tL); tL = setTimeout(lukisLayak, ms); };
  const lukisJalur = (i, st) => { const o = H[i]; (BERUS[st.b].bawah ? o.B : o.A).tambah([st]); };
  function tambahJalur(i, st) { const o = hal(i), a = o.L; o.L = [...a, st]; if (o.z && !perlu(i)) lukisJalur(i, st); else lukisHal(i); rekod(i, a, o.L); }
  const gabung = (L) => L.reduce((a, s) => { const b = W.kotakJalur(s); return a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : [...b]; }, null);
  function ganti(i, L) { if (lembap.length) kering(); const o = hal(i), a = new Set(o.L), b = new Set(L), beza = [...o.L.filter((s) => !b.has(s)), ...L.filter((s) => !a.has(s))]; o.L = L; if (beza.length) lukisHal(i, gabung(beza)); }


  /* ---------- kering: jalur siap dipindahkan daripada kanvas basah ke halaman ketika tangan berehat ----------
     Kerja berat (membina bentuk, tekstur pensel) dibuat sedikit demi sedikit pada kepingan tersembunyi (lembar.js) dan berhenti serta-merta jika pen menyentuh semula. Pertukaran akhir berlaku dalam satu bingkai, jadi tiada kelipan. */
  let lembap = [], tK = 0;
  const jadualKering = (ms = 420) => { clearTimeout(tK); tK = setTimeout(kerjaKering, ms); }, sediaHal = (i) => H[i].z && !perlu(i), ikutHal = () => { const o = new Map(); for (const { i, st } of lembap) o.has(i) ? o.get(i).push(st) : o.set(i, [st]); return o; };
  /* skala dan grid piksel sama, dan jalur tidak terkeluar dari skrin: piksel basah boleh dicap terus */
  const bolehCap = (i, L, m) => { const o = H[i]; if (!m || !o || !sediaHal(i) || Math.abs(o.z / m.a - 1) > 1e-6) return null; const ox = o.r[0] * o.z + m.e, oy = o.r[1] * o.z + m.f; if (Math.abs(ox - Math.round(ox)) > .02 || Math.abs(oy - Math.round(oy)) > .02) return null; const w = basah.w * basah.d, t = basah.t * basah.d; for (const s of L) { const k = W.kotakJalur(s); if (k[0] * m.a + m.e < 0 || k[1] * m.a + m.f < 0 || k[2] * m.a + m.e > w || k[3] * m.a + m.f > t) return null; } return [Math.round(ox), Math.round(oy)]; }, tekstur = (L) => L.some((s) => BERUS[s.b].jenis === 'cop');
  const capHal = (i, L, m, alfa = 1, telus = false) => { const c = bolehCap(i, L, m); if (!c) return false; H[i][telus ? 'B' : 'A'].cap(basah.P.filter((p) => p.ada), c[0], c[1], alfa, telus ? 'multiply' : 'source-over'); return true; };
  function kerjaKering() { if (kini || !lembap.length) return; if (PEGUN) for (const [i, L] of ikutHal()) if (sediaHal(i) && !(tekstur(L) && bolehCap(i, L, lembap[0].m)) && !H[i].A.sediakan(L, 4)) { jadualKering(10); return; } kering(); }
  function kering() { clearTimeout(tK); if (lembap.length) { const o = ikutHal(), m = lembap[0].m; if (kini?.jenis === 'jalur') { lembap = []; for (const [i, L] of o) if (sediaHal(i)) H[i].A.tambah(L); else lukisHal(i); } else { basah.tamat(); lembap = []; for (const [i, L] of o) if (!sediaHal(i)) lukisHal(i); else if (!tekstur(L) || !capHal(i, L, m)) H[i].A.tambah(L); } } basah.kosong(); if (kini?.jenis === 'jalur') ulangBasah(); }

  /* kembali daripada latar belakang: telefon mungkin sudah membuang memori grafik, jadi lukis semula halaman yang sedang dipapar */
  const bangun = () => { if (!lap.isConnected) return document.removeEventListener('visibilitychange', bangun); if (document.hidden || kini) return; const S2 = new Set(lembap.map((x) => x.i)); clearTimeout(tK); lembap = []; basah.kosong(); H.forEach((o, i) => { if (o.z || S2.has(i)) { o.z = 0; lukisHal(i); } }); }; document.addEventListener('visibilitychange', bangun);

  /* ---------- sejarah & simpanan ---------- */
  const rekod = (i, a, b) => { S.push({ i, a, b }); if (S.length > 200) S.shift(); M = []; tanda(i); }, tanda = (i) => { kotorHal.add(i); n.dk ||= {}; if (H[i].L.length) n.dk[i] ??= 0; segarButang(); ubahDk(); };
  const undo = () => { kering(); const o = S.pop(); if (!o) return; M.push(o); lepasPilihan(); if (o.hal) tambahHalaman(o.hal[0]); else { ganti(o.i, o.a); tanda(o.i); } segarButang(); }, redo = () => { kering(); const o = M.pop(); if (!o) return; S.push(o); lepasPilihan(); if (o.hal) tambahHalaman(o.hal[1]); else { ganti(o.i, o.b); tanda(o.i); } segarButang(); };
  /** dipanggil semasa nota disimpan: tulis halaman yang berubah sahaja */
  function kumpul() {
    for (const i of [...kotorHal]) { const o = H[i], v = Math.max(Date.now(), (o.v || 0) + 1); if (belum.has(i)) continue; if (o.L.length) { if (!W.simpanDakwat(n.id, i, o.L, v)) { toast(_t('Halaman ini sudah penuh dengan tulisan. Sila tambah halaman baharu.'), { ik: 'amaran', ms: 6000 }); continue; } n.dk = { ...n.dk, [i]: v }; o.v = v; } else { if (o.v) W.buangDakwat(n.id, { [i]: 1 }); const { [i]: _, ...lain } = n.dk || {}; n.dk = lain; o.v = 0; }
      kotorHal.delete(i); if (i === 0) { const d = o.L.length ? lakaranHal(o) : null; if (d) n.lk = d; else delete n.lk; } }
  }
  /* gambar kecil untuk kad nota dikodkan di luar utas utama sebelum simpanan automatik, supaya simpanan tidak menahan pen */
  let lkSiap = null; const rehat = () => new Promise((r) => setTimeout(r)), penuhHal = (o) => o.z && o.r[2] - o.r[0] >= KW && o.r[3] - o.r[1] >= KH, urlKanvas = (c) => new Promise((r) => { const jadi = (b) => { if (!b) return r(null); const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(null); f.readAsDataURL(b); }; c.toBlob((b) => b?.type === 'image/webp' ? jadi(b) : c.toBlob(jadi, 'image/png'), 'image/webp', .75); });
  async function sediaLakaran() {
    const o = H[0]; if (!o || !kotorHal.has(0) || !o.L.length || lkSiap?.L === o.L) return; if (lembap.length) kering(); const L = o.L, c = h('canvas'), s = 320 / KW; c.width = 320; c.height = 452; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (penuhHal(o)) for (const m of [o.B, o.A]) m.salin(g, 0, 0, s); else { g.scale(s, s); let t0 = performance.now(); for (const bawah of [1, 0]) for (const st of L) { if ((BERUS[st.b].bawah || 0) !== bawah) continue; W.lukis(g, st, s); if (performance.now() - t0 > 4) { await rehat(); if (o.L !== L || kini) return; t0 = performance.now(); } } }
    const d = await urlKanvas(c); if (o.L === L) lkSiap = { L, d: d && d.length < 60000 ? d : null };
  }
  function lakaranHal(o) { if (lkSiap?.L === o.L) return lkSiap.d; if (lembap.length) kering(); if (!penuhHal(o)) return W.lakaranKecil(o.L); const c = h('canvas'); c.width = 320; c.height = 452; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; for (const m of [o.B, o.A]) m.salin(g, 0, 0, 320 / KW); let d = c.toDataURL('image/webp', .75); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png'); return d.length < 60000 ? d : null; }
  /** muat tulisan tangan. Halaman yang belum siap dimuat dikunci supaya tulisan lama tidak mungkin tertindih. */
  let tM = 0; async function muat() {
    clearTimeout(tM); for (const [i, v] of Object.entries(n.dk || {})) if (v && hal(+i).v !== v) belum.add(+i); const o = await W.ambilDakwat(n); let ubah = false;
    for (const [i, L] of Object.entries(o)) { const p = hal(+i); belum.delete(+i); if (p.v === n.dk[i] || kotorHal.has(+i)) continue; p.L = L; p.v = n.dk[i]; ubah = true; padam0(p); lukisHal(+i); } H.forEach((p, i) => { if (!n.dk?.[i]) belum.delete(i); if (p.v && !n.dk?.[i] && !kotorHal.has(i)) { p.L = []; p.v = 0; ubah = true; lukisHal(i); } }); if (ubah) { S = []; M = []; lepasPilihan(); segarButang(); } k.ukur(); if (belum.size && lap.isConnected) tM = setTimeout(muat, 3500);
  }
  const terkunci = (i) => { if (!belum.has(i)) return false; toast(_t('Tulisan halaman ini sedang dimuatkan…'), { ms: 1800 }); return true; };

  /* ---------- kanvas basah ---------- */
  const basah = new Basah(KW, KH), basahEl = basah.el, cU = h('canvas.umum', { hidden: true }), cincin = h('i.cincin', { hidden: true }), pilihEl = h('div.pilihan-dk', { hidden: true }), kan = h('div.kanvas-pen', { hidden: true }, basahEl, cU, pilihEl, cincin);
  let gU = null, rLukis = 0, tB = 0, tempoh = 12;
  function saizBasah() { const w = bingkai.clientWidth, t = bingkai.clientHeight; kan.style.width = w + 'px'; kan.style.height = t + 'px'; R = null; if (basah.w === w && basah.t === t && basah.d === dpr()) return; if (lembap.length) kering(); basah.saiz(w, t, dpr()); }
  const ukurR = () => { if (R) return R; const a = kan.getBoundingClientRect(), b = k.el.getBoundingClientRect(); return (R = { ox: a.left, oy: a.top, w: a.width, t: a.height, kx: b.left, ky: b.top, z: zum() }); };
  const matriks = (i) => { const r = ukurR(), d = dpr(); return { a: r.z * d, e: Math.round((r.kx - r.ox) * d), f: Math.round((r.ky - r.oy + i * PITCH * r.z) * d) }; }, pakaiMatriks = (g, i) => { const { a, e, f } = matriks(i); g.setTransform(a, 0, 0, a, e, f); };
  /* kanvas umum: hanya wujud semasa melingkari atau mengalihkan pilihan */
  const umum = () => { const d = dpr(), w = Math.round(kan.clientWidth * d), t = Math.round(kan.clientHeight * d); if (cU.hidden || cU.width !== w || cU.height !== t) { cU.width = w; cU.height = t; cU.style.width = w / d + 'px'; cU.style.height = t / d + 'px'; cU.hidden = false; } gU ||= cU.getContext('2d'); gU.setTransform(1, 0, 0, 1, 0, 0); gU.clearRect(0, 0, w, t); return gU; }, tutupUmum = () => { if (cU.hidden) return; cU.hidden = true; cU.width = 0; cU.style.transform = ''; };
  const gayaBasah = () => { if (lembap.length) kering(); const B = BERUS[A.alat], o = A.berus[A.alat]; basahEl.style.opacity = B && (B.bawah || B.jenis === 'isi') ? o.a : 1; basahEl.classList.toggle('telus', !!B?.bawah); };
  /* jalur yang boleh menunggu pada kanvas basah: dakwat pekat dan berus bertekstur. Dakwat lut (stabilo, cat air) terus dikeringkan supaya pertindihannya betul. */
  const bolehTunggu = (B, st) => !B.bawah && !B.lapis && (B.jenis === 'cop' || st.a === 1);
  /** titik terakhir yang sudah muktamad. Hujung yang bakal ditiruskan apabila pen diangkat kekal pada hujung sementara. */
  function muktamad() { const p = kini.st.p, N = p.length / 4; if (!kini.tiruan || !kini.B.tirus) return N - 1; const had2 = kini.st.s * 2 + 1; let d = 0, i = N - 1; while (i > 0 && d < had2) { const q = i * 4; d += Math.hypot(p[q] - p[q - 4], p[q + 1] - p[q - 3]); i--; } return d < had2 ? 0 : i; }
  const kotakTitik = (p, a, b, r, x, y) => { let x0 = x, y0 = y, x1 = x, y1 = y; for (let i = a; i <= b; i++) { const q = i * 4; if (p[q] < x0) x0 = p[q]; if (p[q] > x1) x1 = p[q]; if (p[q + 1] < y0) y0 = p[q + 1]; if (p[q + 1] > y1) y1 = p[q + 1]; } return [x0 - r, y0 - r, x1 + r, y1 + r]; };
  function badanBasah(hingga, tutup) { const { L, st, B } = kini, p = st.p, r = kini.r, S = L.S, k2 = kotakTitik(p, S.i, tutup ? p.length / 4 - 1 : hingga, r, S.i ? S.x : p[0], S.i ? S.y : p[1]); if (B.jenis === 'isi') { const P = new Path2D(); L.sambung(P); L.maju(P, hingga); if (tutup) L.ekor(P); basah.isi(P, k2); } else { L.maju(basah.T, hingga); if (tutup) L.ekor(basah.T); } }
  function lukisBasah(ramal) {
    const { L, st, B } = kini, p = st.p, N = p.length / 4; if (!N) return; const m = muktamad(); if (m > L.S.i || (m > 0 && !L.S.i)) badanBasah(m);
    const E = L.klon(), S = L.S, k2 = kotakTitik(p, S.i, N - 1, kini.r, S.i ? S.x : p[0], S.i ? S.y : p[1]); if (ramal) for (let i = 0; i < ramal.length; i += 2) { k2[0] = Math.min(k2[0], ramal[i] - kini.r); k2[1] = Math.min(k2[1], ramal[i + 1] - kini.r); k2[2] = Math.max(k2[2], ramal[i] + kini.r); k2[3] = Math.max(k2[3], ramal[i + 1] + kini.r); }
    basah.ekor(k2, (g) => { if (B.jenis === 'isi') { const P = new Path2D(); E.sambung(P); E.maju(P); E.ekor(P, ramal || []); g.fill(P); } else { E.maju(g); E.ekor(g, ramal || []); } });
  }
  /** lukis semula jalur semasa dari awal (kanvas basah baru dikosongkan) */
  function ulangBasah() { basah.mula(matriks(kini.i), kini.st.w, kini.r); kini.L = new W.Pelukis(kini.st); lukisBasah(); }
  /* satu lukisan setiap bingkai. Acara pen tiba betul-betul sebelum bingkai, jadi lukisan ini masuk ke bingkai yang sama. */
  function bingkaiPen(ms) { rLukis = 0; if (kini?.jenis !== 'jalur') return; if (tB && ms - tB < 40 && ms > tB) tempoh += (had(ms - tB, 4, 34) - tempoh) * .12; tB = ms; if (kini.lurus) return; lukisBasah(kini.alat === 'mouse' || kini.h > .5 ? null : ramalPen(kini.v, had(performance.now() - kini.v.at(-1)[0], 0, 8) + had(tempoh * 1.15, 7, 16))); if (kini.pb) ukuranPembaris(); }

  /* ---------- koordinat ---------- */
  const keHal = (cx, cy, i) => { const r = ukurR(), x = (cx - r.kx) / r.z, y = (cy - r.ky) / r.z; i ??= Math.floor(y / PITCH); return { i, x, y: y - i * PITCH, dalam: x >= 0 && x <= KW && i >= 0 && i < k.hal && y - i * PITCH <= KH }; };

  /* ================= jalur ================= */
  function mulaJalur(e) {
    const c = keHal(e.clientX, e.clientY); if (!c.dalam || terkunci(c.i)) return false; clearTimeout(tK); const id = A.alat, B = BERUS[id], o = A.berus[id];
    const st = W.jalurBaru({ b: id, w: o.w, s: o.s, a: B.jenis === 'cop' && !B.lapis ? o.a * B.a : o.a, u: o.u }), tunda = bolehTunggu(B, st); if (!tunda && lembap.length) kering(); if (!cincin.hidden) cincin.hidden = true;
    kini = { jenis: 'jalur', id: e.pointerId, alat: e.pointerType, i: c.i, B, st, tunda, h: o.h, L: null, r: W.jejari(st, 1, 1) * 1.3 + 2, t: null, x: 0, y: 0, laju: 0, masa: e.timeStamp, jarak: 0, tiruan: e.pointerType !== 'pen', sama: 0, mula: performance.now(), pb: cantumPembaris(e.clientX, e.clientY, W.jejari(st, .8)), v: [], tG: performance.now() };
    hal(c.i); tB = 0; basah.mula(matriks(c.i), st.w, kini.r); titik(e); kini.L = new W.Pelukis(st); lukisBasah(); kini.diam = setTimeout(semakDiam, 560); return true;
  }
  function titik(q) {
    const c0 = kini.pb ? projek(q.clientX, q.clientY, kini.pb) : [q.clientX, q.clientY], c = keHal(c0[0], c0[1], kini.i), st = kini.st, dt = had(q.timeStamp - kini.masa, .5, 40), awal = !st.p.length; kini.masa = q.timeStamp; kini.rx = q.clientX; kini.ry = q.clientY;
    let x = c.x, y = c.y; if (awal) { kini.sx = x; kini.sy = y; } else { const a = kini.pb ? 1 : 1 - Math.pow(kini.h * .985, dt / 8); kini.sx += (x - kini.sx) * a; kini.sy += (y - kini.sy) * a; x = kini.sx; y = kini.sy; } const d = Math.hypot(x - kini.x, y - kini.y);
    /* tekanan: pen sebenar, atau ditiru daripada kelajuan untuk jari, tetikus dan pen tanpa pengesan tekanan */
    let t; if (!kini.tiruan) { if (q.pressure === .5 || q.pressure === 1) { if (++kini.sama > 5 && st.p.length < 40) kini.tiruan = true; } else kini.sama = -1e9; t = Math.pow(had(q.pressure, 0, 1), .72); } if (kini.tiruan) { const v = awal ? 0 : d / dt; kini.laju += (v - kini.laju) * .3; t = had(.86 - kini.laju * .34, .3, .92); if (kini.B.tirus) t *= had(.42 + kini.jarak / (st.s * 2.2), .42, 1); } if (q.type === 'pointerup') t = kini.t ?? t; /* tekanan sentiasa 0 ketika pen diangkat */
    kini.t = kini.t == null ? (kini.B.tirus && !kini.tiruan ? t * .7 : t) : kini.t + (t - kini.t) * .5;
    if (!awal && d < .55) { kini.akhir = [x, y]; return; } kini.jarak += awal ? 0 : d; let m = 0; if (kini.B.miring && kini.alat === 'pen') { const al = q.altitudeAngle ?? (q.tiltX || q.tiltY ? Math.atan(1 / Math.hypot(Math.tan((q.tiltX || 0) * Math.PI / 180), Math.tan((q.tiltY || 0) * Math.PI / 180))) : 1.2); m = had((.72 - al) / .42, 0, 1); }
    W.tambahTitik(st, x, y, kini.t, m); kini.x = x; kini.y = y; kini.akhir = null; kini.v.push([q.timeStamp, x, y]); if (kini.v.length > 14) kini.v.shift();
  }
  /* garisan yang hampir lurus dan ditahan sebentar menjadi lurus sepenuhnya */
  const semakDiam = () => { if (kini?.jenis !== 'jalur') return; const s = 560 - (performance.now() - kini.tG); if (s > 15) kini.diam = setTimeout(semakDiam, s); else luruskan(); };
  function luruskan() { if (!kini || kini.jenis !== 'jalur' || kini.pb || kini.lurus) return; const p = kini.st.p, N = p.length; if (N < 12) return; const c = Math.hypot(p[N - 4] - p[0], p[N - 3] - p[1]); if (c < 60 || c / kini.jarak < .94) return; let t = 0; for (let i = 2; i < N; i += 4) t += p[i]; kini.lurus = { x: p[0], y: p[1], t: t / (N / 4) }; navigator.vibrate?.(8); lukisLurus(p[N - 4], p[N - 3]); }
  function lukisLurus(x, y) { const l = kini.lurus, a = Math.atan2(y - l.y, x - l.x), b = Math.round(a / (Math.PI / 4)) * Math.PI / 4, d = Math.hypot(x - l.x, y - l.y); if (Math.abs(a - b) < .045) { x = l.x + Math.cos(b) * d; y = l.y + Math.sin(b) * d; } const st = kini.st; st.p = []; for (const u of [0, .5, 1]) W.tambahTitik(st, l.x + (x - l.x) * u, l.y + (y - l.y) * u, l.t, 0); if (lembap.length) kering(); else { basah.kosong(); ulangBasah(); } }
  function gerakJalur(e) {
    if (kini.lurus) { const c = keHal(e.clientX, e.clientY, kini.i); lukisLurus(c.x, c.y); return; } const L = e.getCoalescedEvents?.();
    for (const q of L?.length ? L : [e]) if (q.timeStamp > kini.masa || (q.timeStamp === kini.masa && (q.clientX !== kini.rx || q.clientY !== kini.ry))) titik(q);
    if (kini.dx == null || Math.hypot(e.clientX - kini.dx, e.clientY - kini.dy) > 3) { kini.dx = e.clientX; kini.dy = e.clientY; kini.tG = performance.now(); } rLukis ||= requestAnimationFrame(bingkaiPen);
  }
  function tamatJalur(batal) {
    cancelAnimationFrame(rLukis); rLukis = 0; clearTimeout(kini.diam); const { st, i, akhir, L, pb } = kini; if (akhir && !kini.lurus) W.tambahTitik(st, akhir[0], akhir[1], kini.t, 0); const { B } = kini, sah = !batal && st.p.length > 0; let cocok = sah;
    if (kini.tiruan && kini.B.tirus && !kini.lurus) { const p = st.p, N = p.length / 4; for (let j = 1, d = 0; j <= N && d < st.s * 2; j++) { const q = (N - j) * 4; if (L.S.i && N - j <= L.S.i) cocok = false; p[q + 2] *= .3 + .7 * had(d / (st.s * 2), 0, 1); if (j < N) d += Math.hypot(p[q] - p[q - 4], p[q + 1] - p[q - 3]); p[q + 2] = Math.round(p[q + 2] * 255) / 255; } }
    const { tunda } = kini, m = basah.m, o = hal(i), a = o.L, tutup = () => { badanBasah(st.p.length / 4 - 1, true); basah.tamat(); kini = null; o.L = [...a, st]; }; st.k = st.P = null;
    if (cocok && tunda) { tutup(); lembap.push({ i, st, m }); jadualKering(); rekod(i, a, o.L); }
    else if (cocok && B.jenis === 'cop' && (tutup(), capHal(i, [st], m, B.lapis ? st.a : 1, !!B.bawah))) { basah.kosong(); rekod(i, a, o.L); }
    else { kini = null; o.L = a; kering(); if (sah) tambahJalur(i, st); } if (pb) segarPembaris();
  }

  /* ================= pemadam ================= */
  function mulaPadam(e) { const c = keHal(e.clientX, e.clientY); if (!c.dalam || terkunci(c.i)) return false; kering(); kini = { jenis: 'padam', id: e.pointerId, i: c.i, a: hal(c.i).L, x: c.x, y: c.y, mula: performance.now() }; sapu(c.x, c.y); return true; }
  function sapu(x, y) { const o = H[kini.i], R2 = A.padam.s / 2, keluar = [], L = []; let ubah = false; for (const st of o.L) { if (!W.sentuh(st, kini.x, kini.y, x, y, R2)) { L.push(st); continue; } ubah = true; keluar.push(st); if (A.padam.cara === 'titik') L.push(...W.potong(st, kini.x, kini.y, x, y, R2)); } kini.x = x; kini.y = y; if (ubah) { o.L = L; lukisHal(kini.i, gabung(keluar)); } }
  function tamatPadam() { const { i, a } = kini, b = H[i].L; kini = null; if (a !== b) rekod(i, a, b); }

  /* ================= pilih (laso) ================= */
  let pil = null; const lepasPilihan = () => { if (!pil) return; pil = null; pilihEl.hidden = true; };
  function letakPilihan() { if (!pil) return; const r = ukurR(), b = gabung(pil.L), z = r.z; Object.assign(pilihEl.style, { left: r.kx - r.ox + b[0] * z + 'px', top: r.ky - r.oy + (pil.i * PITCH + b[1]) * z + 'px', width: (b[2] - b[0]) * z + 'px', height: (b[3] - b[1]) * z + 'px', transform: '' }); pilihEl.hidden = false; }
  function mulaPilih(e) {
    kering(); if (pil) { const b = pilihEl.getBoundingClientRect(); if (e.clientX > b.left - 8 && e.clientX < b.right + 8 && e.clientY > b.top - 8 && e.clientY < b.bottom + 8) { const o = H[pil.i]; kini = { jenis: 'alih', id: e.pointerId, x: e.clientX, y: e.clientY, a: o.L, dx: 0, dy: 0 }; const s = new Set(pil.L); o.L = o.L.filter((x) => !s.has(x)); lukisHal(pil.i, gabung(pil.L)); const g = umum(); pakaiMatriks(g, pil.i); W.lukisSemua(g, pil.L, ukurR().z * dpr()); return true; } lepasPilihan(); }
    const c = keHal(e.clientX, e.clientY); if (!c.dalam || terkunci(c.i)) return false; kini = { jenis: 'laso', id: e.pointerId, i: c.i, G: [[c.x, c.y]] }; return true;
  }
  function gerakLaso(e) { const c = keHal(e.clientX, e.clientY, kini.i), a = kini.G.at(-1); if (Math.hypot(c.x - a[0], c.y - a[1]) < 1.5) return; kini.G.push([c.x, c.y]); const gB = umum(); gB.save(); pakaiMatriks(gB, kini.i); gB.beginPath(); kini.G.forEach(([x, y], i) => (i ? gB.lineTo(x, y) : gB.moveTo(x, y))); gB.closePath(); gB.fillStyle = 'rgba(31,111,214,.09)'; gB.fill(); gB.strokeStyle = '#1f6fd6'; const z = ukurR().z; gB.lineWidth = 1.8 / z; gB.setLineDash([7 / z, 5 / z]); gB.stroke(); gB.restore(); }
  function tamatLaso() { const { i, G } = kini; kini = null; tutupUmum(); const L = G.length > 2 ? hal(i).L.filter((s) => W.dalamPoligon(s, G)) : []; if (!L.length) { if (H[i].L.length) toast(_t('Lingkari tulisan yang hendak dipilih'), { ik: 'laso', ms: 2200 }); return; } pil = { i, L }; letakPilihan(); gerak(pilihEl, [{ opacity: 0 }, { opacity: 1 }], 180, 'ease'); }
  function gerakAlih(e) { kini.dx = e.clientX - kini.x; kini.dy = e.clientY - kini.y; const t = `translate(${kini.dx}px,${kini.dy}px)`; cU.style.transform = t; pilihEl.style.transform = t; }
  function tamatAlih() { const { a, dx, dy } = kini, z = ukurR().z, o = H[pil.i]; kini = null; const baru = pil.L.map((s) => W.alih(s, dx / z, dy / z)); if (!dx && !dy) { o.L = a; lukisHal(pil.i, gabung(pil.L)); tutupUmum(); return; } ganti(pil.i, [...o.L, ...baru]); rekod(pil.i, a, o.L); pil.L = baru; letakPilihan(); tutupUmum(); }
  const ubahPilihan = (f) => { const o = hal(pil.i), a = o.L, s = new Set(pil.L), baru = f(pil.L), tinggal = a.filter((x) => !s.has(x)); ganti(pil.i, [...tinggal, ...baru.semua]); rekod(pil.i, a, o.L); if (baru.pilih.length) { pil.L = baru.pilih; letakPilihan(); } else lepasPilihan(); };
  const barPilih = h('div.bar-pilih.kaca', bulatBtn('warna', _t('Tukar warna'), () => { const w = A.berus[berusAkhir].w; ubahPilihan((L) => { const b = L.map((s) => W.alih(s, 0, 0, w)); return { semua: b, pilih: b }; }); }, '.kecil'), bulatBtn('salin', _t('Buat salinan'), () => ubahPilihan((L) => { const b = L.map((s) => W.alih(s, 16, 16)); return { semua: [...L, ...b], pilih: b }; }), '.kecil'), bulatBtn('padam', _t('Padam'), () => ubahPilihan(() => ({ semua: [], pilih: [] })), '.kecil.bahaya'), bulatBtn('semak', _t('Selesai'), lepasPilihan, '.kecil')); barPilih.addEventListener('pointerdown', (e) => e.stopPropagation()); pilihEl.append(barPilih);

  /* ================= pembaris (skala A4 sebenar) ================= */
  const TB = 74, pbC = h('canvas'), pbT = h('b.pb-sudut'), pbEl = h('div.pembaris', { hidden: true }, pbC, h('i.pb-putar.a', { html: ikon('putar', 17) }), h('i.pb-putar.b', { html: ikon('putar', 17) }), pbT); kan.append(pbEl); const pb = { hidup: false, x: 0, y: 0, s: 0, p: 900, z: 0 }; let sentuhPb = new Map();
  function segarPembaris() {
    pbEl.hidden = !pb.hidup; if (!pb.hidup) return; const z = zum(), d = dpr(), p = Math.round(had(Math.hypot(kan.clientWidth, kan.clientHeight) * 1.05, 420, 2000)); if (pb.z !== z || pb.p !== p || !pbC.width) { pb.z = z; pb.p = p; pbC.width = p * d; pbC.height = TB * d; pbC.style.width = p + 'px'; pbC.style.height = TB + 'px'; const g = pbC.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, p, TB); const mm = MM * z; g.strokeStyle = '#3a3658'; g.fillStyle = '#3a3658'; g.font = '700 11px Poppins, sans-serif'; g.textAlign = 'center'; const setiap = mm < 1.4 ? 5 : mm < 2.2 ? 2 : 1;
      for (let i = 0, x = 26; x < p - 10; i += setiap, x = 26 + i * mm) { const c = i % 10 === 0, l = c ? 17 : i % 5 === 0 ? 12 : 7; g.lineWidth = c ? 1.4 : .9; g.globalAlpha = c ? .95 : .7; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.moveTo(x, TB); g.lineTo(x, TB - l); g.stroke(); if (c) { g.globalAlpha = .95; g.fillText(i / 10, x, 29); g.fillText(i / 10, x, TB - 20); } } }
    Object.assign(pbEl.style, { width: p + 'px', height: TB + 'px', transform: `translate(${pb.x - p / 2}px,${pb.y - TB / 2}px) rotate(${pb.s}rad)` }); const kn = Math.min(p / 2 - 40, kan.clientWidth * .33); pbEl.style.setProperty('--kn', kn + 'px'); pb.kn = kn; let s = ((pb.s * 180 / Math.PI) % 180 + 180) % 180; pbT.textContent = Math.round(s) + '°';
  }
  const tempat = (cx, cy) => { const r = ukurR(), x = cx - r.ox - pb.x, y = cy - r.oy - pb.y, c = Math.cos(pb.s), s = Math.sin(pb.s); return [x * c + y * s, -x * s + y * c]; };
  const diPembaris = (cx, cy, lebih = 0) => { if (!pb.hidup) return null; const [x, y] = tempat(cx, cy); if (Math.abs(x) > pb.p / 2 || Math.abs(y) > TB / 2 + lebih) return null; if (Math.abs(Math.abs(x) - pb.kn) < 26 && Math.abs(y) < 24) return 'putar'; if (Math.abs(x) < 30 && Math.abs(y) < 22) return 'sudut'; return 'badan'; };
  const cantumPembaris = (cx, cy, r) => { if (!pb.hidup) return null; const [x, y] = tempat(cx, cy); if (Math.abs(x) > pb.p / 2 || Math.abs(y) > TB / 2 + 26) return null; return { sisi: y < 0 ? -1 : 1, r: r * zum(), x0: x, x }; };
  const projek = (cx, cy, o) => { const [x] = tempat(cx, cy), y = o.sisi * (TB / 2 + o.r), c = Math.cos(pb.s), s = Math.sin(pb.s), r = ukurR(); o.x = x; return [r.ox + pb.x + x * c - y * s, r.oy + pb.y + x * s + y * c]; };
  const ukuranPembaris = () => { pbT.textContent = (Math.abs(kini.pb.x - kini.pb.x0) / zum() / MM / 10).toFixed(1) + ' cm'; };
  const bundarSudut = (s) => { const b = Math.round(s / (Math.PI / 12)) * Math.PI / 12; return Math.abs(s - b) < .026 ? b : s; };
  function mulaPembaris(e, bhg) { kini = { jenis: 'pembaris', id: e.pointerId, bhg, x: e.clientX, y: e.clientY, px: pb.x, py: pb.y, s: pb.s, a: Math.atan2(e.clientY - ukurR().oy - pb.y, e.clientX - ukurR().ox - pb.x), alih: 0 }; return true; }
  function gerakPembaris(e) { kini.alih = Math.max(kini.alih, Math.hypot(e.clientX - kini.x, e.clientY - kini.y)); if (kini.bhg === 'putar') pb.s = bundarSudut(kini.s + Math.atan2(e.clientY - ukurR().oy - pb.y, e.clientX - ukurR().ox - pb.x) - kini.a); else { pb.x = had(kini.px + e.clientX - kini.x, 0, kan.clientWidth); pb.y = had(kini.py + e.clientY - kini.y, 0, kan.clientHeight); } segarPembaris(); }
  function tamatPembaris() { if (kini.bhg === 'sudut' && kini.alih < 5) { const u = [0, Math.PI / 4, Math.PI / 2, Math.PI * .75], s = ((pb.s % Math.PI) + Math.PI) % Math.PI, j = u.find((x) => x > s + .02) ?? 0; pb.s = j; segarPembaris(); gerak(pbT, [{ transform: 'translate(-50%,-50%) scale(1.35)' }, { transform: 'translate(-50%,-50%)' }], 260); } kini = null; }
  const tukarPembaris = () => { pb.hidup = !pb.hidup; if (pb.hidup) { pb.x = kan.clientWidth / 2; pb.y = kan.clientHeight * .42; pb.z = 0; } segarPembaris(); if (pb.hidup) gerak(pbC, [{ opacity: 0 }, { opacity: 1 }], 260, 'ease'); segarPalet(); };

  /* ================= jari: tatal, zum, buat asal ================= */
  const G = new Map(); let g0 = null, luncur = 0; const jariLukis = () => A.jari === 'ya' || (A.jari === 'auto' && !adaPen());
  function mulaJari(e) { if (lembap.length) kering(); cancelAnimationFrame(luncur); G.set(e.pointerId, { x: e.clientX, y: e.clientY }); const L = [...G.values()]; g0 = { ...(g0 || { t: performance.now(), maks: 0, jarak: 0 }), x: L.reduce((a, q) => a + q.x, 0) / L.length, y: L.reduce((a, q) => a + q.y, 0) / L.length, d: L.length > 1 ? Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) : 0, z: zum(), vx: 0, vy: 0, tv: performance.now() }; g0.maks = Math.max(g0.maks, G.size); }
  function gerakJari(e) {
    const q = G.get(e.pointerId); if (!q || !g0) return; q.x = e.clientX; q.y = e.clientY; const L = [...G.values()], x = L.reduce((a, r) => a + r.x, 0) / L.length, y = L.reduce((a, r) => a + r.y, 0) / L.length, dx = x - g0.x, dy = y - g0.y; g0.jarak += Math.hypot(dx, dy); if (g0.jarak < 7 && L.length === 1) { return; }
    const kn = performance.now(), dt = Math.max(1, kn - g0.tv); g0.vx = g0.vx * .7 + dx / dt * .3; g0.vy = g0.vy * .7 + dy / dt * .3; g0.tv = kn; g0.x = x; g0.y = y;
    if (L.length > 1) { const d = Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y); if (g0.zum || Math.abs(d - g0.d) > 10) { if (!g0.zum) { g0.zum = true; g0.d = d; } g0.jarak += 20; zumDi(g0.z * d / g0.d, x, y); } } bingkai.scrollLeft -= dx; bingkai.scrollTop -= dy; R = null; letakPilihan();
  }
  function tamatJari(e) {
    if (!G.delete(e.pointerId) || !g0) return; if (G.size) { const s = { ...g0 }; const [id, q] = G.entries().next().value; G.delete(id); mulaJari({ pointerId: id, clientX: q.x, clientY: q.y }); Object.assign(g0, { t: s.t, maks: s.maks, jarak: s.jarak, zum: false }); return; }
    const o = g0; g0 = null; if (performance.now() - o.t < 320 && o.jarak < 14 && !o.zum) { if (o.maks === 2) { undo(); return; } if (o.maks === 3) { redo(); return; } } if (o.maks > 1 || performance.now() - o.tv > 60) return; let vx = o.vx, vy = o.vy, t = performance.now(); if (Math.hypot(vx, vy) < .12) return;
    const jalan = (k2) => { const dt = Math.min(32, k2 - t); t = k2; const f = Math.pow(.9965, dt); bingkai.scrollLeft -= vx * dt; bingkai.scrollTop -= vy * dt; vx *= f; vy *= f; R = null; letakPilihan(); if (Math.hypot(vx, vy) > .02) luncur = requestAnimationFrame(jalan); }; luncur = requestAnimationFrame(jalan);
  }

  /* ================= acara ================= */
  const penAktif = () => kini?.alat === 'pen' || performance.now() - gerakTerakhir < 380;
  function turun(e) {
    ukurR(); if (e.pointerType === 'pen') { if (jumpaPen()) segarPalet(); gerakTerakhir = performance.now(); if (G.size) { G.clear(); g0 = null; } cancelAnimationFrame(luncur); if (kini && kini.alat !== 'pen') batalkan(); }
    if (e.pointerType === 'touch') { if (penAktif() || Math.max(e.width || 0, e.height || 0) > 90) return false; const b = !kini && !G.size && diPembaris(e.clientX, e.clientY); if (b) return mulaPembaris(e, b); if (sentuhDuaPb(e)) return true; if (kini?.jenis === 'jalur' && kini.alat === 'touch') { if (kini.jarak * zum() < 26 || performance.now() - kini.mula < 170) { const q = kini; batalkan(); mulaJari({ pointerId: q.id, clientX: q.cx ?? e.clientX, clientY: q.cy ?? e.clientY }); mulaJari(e); return true; } return false; } if (!jariLukis() || G.size) { mulaJari(e); return true; } }
    if (kini) return false; if (e.pointerType === 'mouse') { if (e.button === 1) { mulaJari(e); return true; } if (e.button !== 0) return false; const b = diPembaris(e.clientX, e.clientY); if (b) return mulaPembaris(e, b); } if (e.pointerType === 'pen' && diPembaris(e.clientX, e.clientY) === 'putar') return mulaPembaris(e, 'putar');
    tutupPop(); const padam = A.alat === 'padam' || (e.pointerType === 'pen' && (e.buttons & 34 || e.button === 5)); const y = padam ? mulaPadam(e) : A.alat === 'pilih' ? mulaPilih(e) : mulaJalur(e); if (y && kini) { kini.alat ||= e.pointerType; kini.cx = e.clientX; kini.cy = e.clientY; } if (!y && e.pointerType === 'touch') { mulaJari(e); return true; } return y;
  }
  function sentuhDuaPb(e) { if (kini?.jenis !== 'pembaris' || kini.dua) return false; const r = ukurR(); kini.dua = { id: e.pointerId, x: e.clientX, y: e.clientY }; Object.assign(kini, { cx: kini.lx ?? kini.x, cy: kini.ly ?? kini.y, px: pb.x, py: pb.y, s: pb.s }); kini.a2 = Math.atan2(e.clientY - kini.cy, e.clientX - kini.cx); kini.t2 = [(kini.cx + e.clientX) / 2 - r.ox, (kini.cy + e.clientY) / 2 - r.oy]; return true; }
  function duaPb(e) { const d = kini.dua; if (e.pointerId === d.id) { d.x = e.clientX; d.y = e.clientY; } else { kini.lx = e.clientX; kini.ly = e.clientY; } const x = kini.lx ?? kini.cx, y = kini.ly ?? kini.cy, r = ukurR(); pb.s = bundarSudut(kini.s + Math.atan2(d.y - y, d.x - x) - kini.a2); pb.x = kini.px + (x + d.x) / 2 - r.ox - kini.t2[0]; pb.y = kini.py + (y + d.y) / 2 - r.oy - kini.t2[1]; kini.alih = 99; segarPembaris(); }
  function gerakan(e) {
    if (e.pointerType === 'pen') gerakTerakhir = performance.now(); if (G.has(e.pointerId)) { if (e.type === 'pointermove') gerakJari(e); return; }
    if (kini?.jenis === 'pembaris' && kini.dua) { if (e.type === 'pointermove') duaPb(e); return; } if (!kini || e.pointerId !== kini.id) { if (!kini && !G.size && e.type === 'pointermove') tunjukCincin(e); return; }
    if (kini.jenis === 'jalur') gerakJalur(e); else if (e.type !== 'pointermove') return; else if (kini.jenis === 'pembaris') { kini.lx = e.clientX; kini.ly = e.clientY; gerakPembaris(e); } else if (kini.jenis === 'padam') { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const c = keHal(q.clientX, q.clientY, kini.i); sapu(c.x, c.y); } tunjukCincin(e); } else if (kini.jenis === 'laso') gerakLaso(e); else if (kini.jenis === 'alih') gerakAlih(e);
  }
  function naik(e) {
    if (e.pointerType === 'pen') gerakTerakhir = performance.now(); if (G.has(e.pointerId)) { tamatJari(e); return; } if (kini?.dua?.id === e.pointerId) { kini = { jenis: 'pembaris', id: kini.id, bhg: 'badan', x: kini.lx ?? kini.cx, y: kini.ly ?? kini.cy, px: pb.x, py: pb.y, s: pb.s, alih: 99 }; return; } if (!kini || e.pointerId !== kini.id) return;
    if (kini.jenis === 'jalur') { const batal = e.type === 'pointercancel' && kini.alat === 'touch', ketik = kini.automatik && kini.jarak * zum() < 5; if (ketik) { tamatJalur(true); tukarMod('taip', e); return; } if (!batal && e.type === 'pointerup' && !kini.lurus) titik(e); tamatJalur(batal); }
    else if (kini.jenis === 'padam') tamatPadam(); else if (kini.jenis === 'laso') tamatLaso(); else if (kini.jenis === 'alih') tamatAlih(); else if (kini.jenis === 'pembaris') tamatPembaris();
  }
  function batalkan() { if (!kini) return; if (kini.jenis === 'jalur') tamatJalur(true); else if (kini.jenis === 'padam') tamatPadam(); else if (kini.jenis === 'alih') { kini.dx = kini.dy = 0; tamatAlih(); } else { kini = null; tutupUmum(); } }
  kan.addEventListener('pointerdown', (e) => { if (e.target.closest('.bar-pilih')) return; e.preventDefault(); if (turun(e)) try { kan.setPointerCapture(e.pointerId); } catch { /* pen sudah diangkat */ } }); kan.addEventListener('pointermove', gerakan, { passive: true }); kan.addEventListener('pointerup', naik); kan.addEventListener('pointercancel', naik);
  kan.addEventListener('pointerleave', () => { if (!kini) cincin.hidden = true; }); kan.addEventListener('contextmenu', (e) => e.preventDefault()); /* touchmove: hanya untuk Safari (menghalang Scribble Apple Pencil); pada Chrome dan Android ia melambatkan pen */ for (const t of 'onpointerrawupdate' in window ? ['touchstart'] : ['touchstart', 'touchmove']) kan.addEventListener(t, (e) => { if (e.cancelable && !e.target.closest?.('.bar-pilih')) e.preventDefault(); }, { passive: false });
  kan.addEventListener('wheel', (e) => { e.preventDefault(); if (lembap.length) kering(); const f = e.deltaMode ? 24 : 1; if (e.ctrlKey || e.metaKey) zumDi(zum() * Math.exp(-e.deltaY * f * .0025), e.clientX, e.clientY); else { bingkai.scrollLeft += (e.shiftKey ? e.deltaY : e.deltaX) * f; bingkai.scrollTop += e.shiftKey ? 0 : e.deltaY * f; } R = null; }, { passive: false });
  bingkai.addEventListener('scroll', () => { R = null; if (lembap.length || kini?.jenis === 'jalur') kering(); if (aktif) letakPilihan(); if (!tS) tS = setTimeout(() => { tS = 0; lukisLayak(); }, 110); }, { passive: true });
  function tunjukCincin(e) { const pad = A.alat === 'padam', B = BERUS[A.alat]; if ((e.pointerType !== 'mouse' && e.pointerType !== 'pen' && !kini) || (!pad && !B)) { cincin.hidden = true; return; } const s = Math.max(5, (pad ? A.padam.s : W.jejari({ b: A.alat, s: A.berus[A.alat].s }, .8) * 2) * zum()), r = ukurR(); if (cincin.s !== s) { cincin.s = s; cincin.style.width = cincin.style.height = s + 'px'; } cincin.hidden = false; cincin.classList.toggle('pad', pad); cincin.style.transform = `translate(${e.clientX - r.ox - s / 2}px,${e.clientY - r.oy - s / 2}px)`; cincin.style.setProperty('--w', pad ? '#6b6785' : A.berus[A.alat].w); }

  /* ================= palet ================= */
  let berusAkhir = A.alat in BERUS ? A.alat : 'bebola', pop = null;
  const btnPen = Object.keys(BERUS).map((id) => h('button.pen', { type: 'button', 'data-a': id, title: BERUS[id].nama, 'aria-label': BERUS[id].nama, html: lukisAlat(id), onclick: () => pilihAlat(id) }));
  const btnPadam = h('button.pen.lebar', { type: 'button', 'data-a': 'padam', title: _t('Pemadam'), 'aria-label': _t('Pemadam'), html: lukisAlat('padam'), onclick: () => pilihAlat('padam') });
  const btnLaso = bulatBtn('laso', _t('Pilih tulisan'), () => pilihAlat('pilih'), '.alatan'), btnBaris = bulatBtn('pembaris', _t('Pembaris'), () => tukarPembaris(), '.alatan'); btnLaso.dataset.a = 'pilih';
  const palet = h('div.palet-pen.kaca', { role: 'toolbar', 'aria-label': _t('Jenis berus'), hidden: true, html: SILINDER }); palet.append(h('div.pp-pen', btnPen, btnPadam), h('div.pp-alat', btnLaso, btnBaris));
  const bUndo = bulatBtn('undo', _t('Buat asal'), () => undo(), '.alatan'), bRedo = bulatBtn('redo', _t('Buat semula'), () => redo(), '.alatan');
  const swat = WARNA.map((w) => h('button.warna-dk', { type: 'button', 'data-w': w, 'aria-label': _t('Warna ') + w, style: { '--w': w }, onclick: () => tetapWarna(w) })), lain = h('input', { 'aria-label': _t('Warna lain'), title: _t('Warna lain'), oninput: (e) => tetapWarna(e.target.value) }); lain.type = 'color';
  const bJari = h('button.btn.jari', { type: 'button', onclick: () => { A.jari = jariLukis() ? 'tidak' : 'ya'; ingat(); segarPalet(); toast(jariLukis() ? _t('Jari boleh menulis. Guna dua jari untuk menatal dan zum.') : _t('Hanya pen menulis. Jari untuk menatal dan zum.'), { ik: jariLukis() ? 'jari' : 'pena' }); } });
  const bSet = h('button.btn.set-berus', { type: 'button', 'aria-haspopup': 'true', onclick: () => (pop ? tutupPop() : bukaPop()) }, h('i.titik-saiz'), h('span')), bHal = butang('halamanbaru', _t('Tambah halaman'), () => { const a = n.hal || 0, b = k.hal + 1; if (b > 60) return; tambahHalaman(b); S.push({ hal: [a, b] }); M = []; segarButang(); toast(_t`Halaman ${b} ditambah`, { ik: 'halamanbaru', ms: 2200 }); setTimeout(() => bingkai.scrollTo({ top: balutAtas() + (b - 1) * PITCH * zum() - 12, behavior: 'smooth' }), 60); }, '.hal-baru');
  const bar = h('div.bar-alat.bar-pen.kaca', { role: 'toolbar', 'aria-label': _t('Alat pen'), hidden: true }, h('div.kump', bUndo, bRedo), h('div.kump', bSet), h('div.kump.warna-baris', swat, h('label.warna-lain', { title: _t('Warna lain') }, lain)), h('div.kump', bJari, bHal));
  const sisi = h('div.sisi-pen.kaca', { hidden: true }); let gS, gA2;
  function bukaSisi() { const pad = A.alat === 'padam', B = BERUS[A.alat], o = pad ? A.padam : A.berus[A.alat]; if (!o) { sisi.replaceChildren(); sisi.classList.add('kosong-s'); return; } sisi.classList.remove('kosong-s'); const [a, b] = pad ? [6, 90] : B.s; gS = gelangsar(_t('Saiz'), a, b, o.s, (v) => { o.s = v; pratonton(); }, { tegak: true, kuasa: 2, teks: (v) => v.toFixed(1), selesai: () => { ingat(); segarPalet(); } }); gA2 = pad ? null : gelangsar(_t('Kelegapan'), .1, 1, o.a, (v) => { o.a = v; gayaBasah(); pratonton(); }, { tegak: true, teks: (v) => Math.round(v * 100) + '%', selesai: () => { ingat(); segarPalet(); } }); sisi.replaceChildren(...[h('i.bulat-besar'), gS, h('i.bulat-kecil'), gA2 && h('i.pisah'), gA2].filter(Boolean)); }
  let tP = 0; const praBulat = h('div.pra-saiz', { hidden: true }, h('i')); function pratonton() { const pad = A.alat === 'padam', o = pad ? A.padam : A.berus[A.alat], s = Math.max(2, o.s * zum()); praBulat.hidden = false; Object.assign(praBulat.firstChild.style, { width: s + 'px', height: s + 'px', background: pad ? 'rgba(120,115,150,.25)' : o.w, opacity: pad ? 1 : o.a }); clearTimeout(tP); tP = setTimeout(() => { praBulat.hidden = true; }, 700); segarTitik(); if (pop) lukisContoh(); }
  const segarTitik = () => { const pad = A.alat === 'padam', o = pad ? A.padam : A.berus[A.alat in BERUS ? A.alat : berusAkhir], i = $('.titik-saiz', bSet), s = had(o.s * 1.1, 3, 24); Object.assign(i.style, { width: s + 'px', height: s + 'px', background: pad ? '#ffb0c3' : o.w }); $('span', bSet).textContent = pad ? _t('Pemadam') : A.alat === 'pilih' ? _t('Pilih') : BERUS[A.alat].nama; };
  const keTengah = (halus) => { const p = $('.pen[aria-pressed=true]', palet), g = p?.parentNode; if (p) g.scrollTo({ left: p.offsetLeft - g.offsetLeft - g.clientWidth / 2 + p.offsetWidth / 2, behavior: halus ? 'smooth' : 'auto' }); };
  function pilihAlat(id) { if (A.alat === id && id !== 'pilih') { pop ? tutupPop() : bukaPop(); return; } batalkan(); if (id !== 'pilih') lepasPilihan(); A.alat = id; cincin.hidden = true; if (id in BERUS) berusAkhir = id; ingat(); tutupPop(); gayaBasah(); bukaSisi(); segarPalet(); keTengah(true); }
  function tetapWarna(w) { if (pil) { A.berus[berusAkhir].w = w; barPilih.firstChild.click(); } if (A.alat === 'padam' || (A.alat === 'pilih' && !pil)) pilihAlat(berusAkhir); A.berus[berusAkhir].w = w; ingat(); segarPalet(); if (pop) lukisContoh(); }
  const segarButang = () => { bUndo.disabled = !S.length; bRedo.disabled = !M.length; };
  function segarPalet() { for (const b of [...btnPen, btnPadam, btnLaso]) b.setAttribute('aria-pressed', b.dataset.a === A.alat); btnBaris.setAttribute('aria-pressed', pb.hidup); for (const b of btnPen) b.style.setProperty('--w', A.berus[b.dataset.a].w); const w = A.berus[berusAkhir].w; for (const b of swat) b.setAttribute('aria-pressed', b.dataset.w === w); lain.value = w; lain.parentNode.style.setProperty('--w', w); lain.parentNode.classList.toggle('pilih', !WARNA.includes(w)); const j = jariLukis(); bJari.innerHTML = ikon(j ? 'jari' : 'pena', 19) + `<span>${j ? _t('Jari & pen') : _t('Pen sahaja')}</span>`; bJari.setAttribute('aria-pressed', j); segarTitik(); segarButang(); kan.dataset.alat = A.alat; }
  /* tetapan berus: contoh hidup + gelangsar */
  let contoh; function lukisContoh() { const id = A.alat in BERUS ? A.alat : berusAkhir, B = BERUS[id], o = A.berus[id], d = Math.min(3, window.devicePixelRatio || 1) , w = contoh.clientWidth || 290, t = 92; contoh.width = w * d; contoh.height = t * d; const g = contoh.getContext('2d'), z = d * 1.05, st = W.jalurBaru({ b: id, w: o.w, s: o.s, a: B.jenis === 'cop' && !B.lapis ? o.a * B.a : o.a, u: o.u }); g.scale(z, z); const L = w / 1.05, m = Math.max(16, o.s / 2 + 5); for (let i = 0; i <= 60; i++) { const u = i / 60; W.tambahTitik(st, m + (L - 2 * m) * u, 44 + Math.sin(u * 6.2832 * 1.12 + .3) * 19 * (1 - u * .25), .12 + .85 * Math.sin(u * Math.PI) ** .8, 0); } W.lukis(g, st, z); }
  function bukaPop() {
    const pad = A.alat === 'padam', id = A.alat in BERUS ? A.alat : berusAkhir, B = BERUS[id], o = pad ? A.padam : A.berus[id], brs = (t, nilai, g) => h('div.pop-baris', h('span', t), h('output', nilai), g); const L = []; const g = (t, a, b, v, f, opt = {}) => { const teks = opt.teks || ((x) => x.toFixed(1)), r = brs(t, teks(v), gelangsar(t, a, b, v, (x) => { f(x); $('output', r).textContent = teks(x); pratonton(); }, { ...opt, teks, selesai: () => { ingat(); segarPalet(); bukaSisi(); } })); return r; }, per = (x) => Math.round(x * 100) + '%';
    if (pad) { const c = h('div.tab2', [['titik', _t('Sebahagian')], ['jalur', _t('Seluruh garisan')]].map(([v, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': A.padam.cara === v, onclick: () => { A.padam.cara = v; ingat(); tutupPop(); bukaPop(); } }, t)), h('i', { style: { transform: A.padam.cara === 'jalur' ? 'translateX(100%)' : 'none' } })); L.push(h('b', _t('Pemadam')), c, g(_t('Saiz'), 6, 90, o.s, (v) => { o.s = v; }, { kuasa: 2 }), butang('padam', _t('Kosongkan tulisan halaman ini'), async () => { tutupPop(); const i = had(Math.floor((bingkai.scrollTop - balutAtas() + bingkai.clientHeight * .45) / zum() / PITCH), 0, k.hal - 1); if (!H[i]?.L.length) { toast(_t('Tiada tulisan pada halaman ini')); return; } if (await sahkan(_t`Kosongkan semua tulisan pen pada halaman ${i + 1}?`, { tajuk: _t('Kosongkan halaman'), ya: _t('Kosongkan'), bahaya: true })) { const a = H[i].L; ganti(i, []); rekod(i, a, H[i].L); } }, '.bahaya.penuh')); }
    else { contoh = h('canvas.contoh-berus'); L.push(h('b', B.nama), contoh, g(_t('Saiz'), B.s[0], B.s[1], o.s, (v) => { o.s = v; }, { kuasa: 2 }), g(_t('Kelegapan'), .1, 1, o.a, (v) => { o.a = v; gayaBasah(); }, { teks: per }), g(_t('Kestabilan garisan'), 0, 1, o.h, (v) => { o.h = v; }, { teks: per }), B.nib && g(_t('Sudut mata pen'), 0, 90, o.u, (v) => { o.u = Math.round(v); }, { teks: (v) => Math.round(v) + '°' }), butang('segar', _t('Tetapan asal berus'), () => { Object.assign(o, { s: B.s[2], a: B.a, h: B.h, u: B.u || 0 }); ingat(); gayaBasah(); bukaSisi(); segarPalet(); tutupPop(); bukaPop(); }, '.penuh')); }
    pop = h('div.pop-pen.kaca', { role: 'dialog', 'aria-label': _t('Tetapan berus') }, L.filter(Boolean)); bentas.append(pop); if (!pad) lukisContoh(); gerak(pop, [{ opacity: 0, transform: 'translateX(-50%) translateY(14px) scale(.95)' }, { opacity: 1, transform: 'translateX(-50%)' }], 280); bSet.setAttribute('aria-expanded', 'true');
  }
  function tutupPop() { pop?.remove(); pop = null; bSet.setAttribute('aria-expanded', 'false'); }

  /* ================= hidup / mati ================= */
  bentas.append(kan, sisi, praBulat, palet);
  function hidup(y) {
    if (y === aktif) return; aktif = y; kan.hidden = bar.hidden = palet.hidden = sisi.hidden = !y; bentas.classList.toggle('pen-hidup', y); if (y) { saizBasah(); gayaBasah(); bukaSisi(); segarPalet(); segarPembaris(); { const g = gerak(palet, [{ opacity: 0, transform: 'translateX(-50%) translateY(70px)' }, { opacity: 1, transform: 'translateX(-50%)' }], 420); g.finished.then(() => g.cancel?.(), () => {}); } keTengah(); } else { batalkan(); kering(); basah.buang(); tutupUmum(); lepasPilihan(); tutupPop(); cincin.hidden = true; G.clear(); g0 = null; }
  }
  /** pen menyentuh kertas semasa mod Taip: terus menulis tanpa menekan apa-apa butang */
  function terusTulis(e) { hidup(true); if (!(A.alat in BERUS)) { A.alat = berusAkhir; gayaBasah(); segarPalet(); } R = null; if (turun(e)) { if (kini) kini.automatik = true; try { kan.setPointerCapture(e.pointerId); } catch { /* pen sudah diangkat */ } return true; } return false; }
  const saiz = () => { if (aktif) { saizBasah(); segarPembaris(); letakPilihan(); } R = null; };
  return { bar, muat, kumpul, sediaLakaran, hidup, undo, redo, terusTulis, lukisNanti, saiz, lepasPilihan, tutupPop, get aktif() { return aktif; }, get sibuk() { return !!kini; }, get kotor() { return kotorHal.size > 0; }, get adaPilihan() { return !!pil; }, padamPilihan: () => pil && ubahPilihan(() => ({ semua: [], pilih: [] })),
    zum() { lap.style.setProperty('--z', zum()); if (lembap.length || kini?.jenis === 'jalur') { R = null; kering(); } R = null; if (aktif) { letakPilihan(); segarPembaris(); } lukisNanti(); }, susun() { for (let i = 0; i < k.hal; i++) hal(i); H.forEach((o, i) => { o.el.hidden = i >= k.hal; }); lukisNanti(30); }, segar: muat, H, A };
}
