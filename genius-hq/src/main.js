import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { muatGerak, Watak, detikKain } from './rangka.js';
import { Pejabat } from './pejabat.js';
import { Agent, Peta } from './hidup.js';
import { Belon, SEMBANG, KATA, pilih } from './dialog.js';
import { Sambungan, ASAL, LS, SS } from './data.js';

const $ = s => document.querySelector(s), el = (k, c, t) => { const e = document.createElement(k); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const ringan = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) < 4, uji = new URLSearchParams(location.search).get('uji');

// ---- rupa: agent asal tetap, agent baru dapat rupa sendiri ikut nama
const WARNA = ['#7c5cff', '#ff5f9e', '#ff9f1c', '#1fb6a6', '#3d8bfd', '#e0526a', '#5fae3c', '#b04fd6'];
const RUPA = { 'ketua pejabat': ['rompi', '#7c5cff'], admin: ['malam', '#3d6bfd', { stokin: '#2a2140' }], marketing: ['manis', '#ff5f9e', { stokin: '#6b4763' }], penyelidik: ['hud', '#1fa6b6', { warna: { baju: '#bfe6ff' } }], media: ['putih', '#ff8a3d', { stokin: '#3a3454', warna: { baju: '#ffd9b8' } }] };
const LAIN = [['hijau', { stokin: '#5a4a3c' }], ['hud', { warna: { baju: '#ffc3cf' } }], ['putih', { stokin: '#2f3a5c', warna: { baju: '#c9d8ff' } }], ['rompi', { warna: { baju: '#c8a0ff', rambut: '#8a7bb5' } }], ['hud', { warna: { baju: '#c6f0cf' } }], ['manis', { stokin: '#5b4a6e', warna: { rambut: '#ffc9a8' } }], ['putih', { stokin: '#4a3354', warna: { baju: '#e3c8ff' } }], ['malam', { stokin: '#2a2140', warna: { rambut: '#b59cff' } }]];
const cincang = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
const rupa = n => { const a = RUPA[n.trim().toLowerCase()]; if (a) return { model: a[0], warna: a[1], op: a[2] || {} }; const h = cincang(n), l = LAIN[h % LAIN.length]; return { model: l[0], warna: WARNA[(h >>> 5) % WARNA.length], op: l[1] }; };

// ---- paparan
const kv = $('#kanvas'), pr = new T.WebGLRenderer({ canvas: kv, antialias: true, powerPreference: 'high-performance' });
// tahap imej: 4K -> 2K -> 1080p. Kelancaran 60fps sentiasa diutamakan.
const TAHAP = [['4K', 3840], ['2K', 2560], ['1080p', 1920], ['Ringan', 1920]]; let tahap = 1, mod = LS('imej') || 'auto', had = 1;
const kiraHad = () => Math.min(3, Math.max(.75, TAHAP[tahap][1] / Math.max(innerWidth, innerHeight)) * (tahap === 3 ? .8 : 1));
pr.shadowMap.enabled = true; pr.shadowMap.type = T.PCFSoftShadowMap; pr.info.autoReset = true;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80), kw = new OrbitControls(cam, kv);
Object.assign(kw, { enableDamping: true, dampingFactor: .07, minDistance: 2.6, maxDistance: 26, minPolarAngle: .35, maxPolarAngle: 1.42, minAzimuthAngle: -1.05, maxAzimuthAngle: 1.05, screenSpacePanning: false, rotateSpeed: .55, panSpeed: .9 });
const rumah = () => { const s = innerWidth / innerHeight; if (s < .8) { kw.target.set(-1, .2, -.6); cam.position.set(.8, 12, 20.5); } else { kw.target.set(0, .5, -.5); const j = Math.max(1, 1.72 / s); cam.position.set(0, 8.3 * j, 15.4 * j); } kw.update(); };
const saiz = () => { had = kiraHad(); pr.setPixelRatio(had); pr.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', saiz); saiz(); rumah();

const W = { agents: [], mula: 5, belon: new Belon($('#belon')), kejar: null };
const v1 = V(), v2 = V();
const papar = (ag, naik) => { ag.badan.kepala(v1); v1.y += naik; v1.project(cam); return v1.z > 1 || Math.abs(v1.x) > 1.25 || v1.y < -1.2 || v1.y > 1.6 ? null : { x: (v1.x * .5 + .5) * innerWidth, y: (-v1.y * .5 + .5) * innerHeight }; };

W.sambut = baru => { W.agents.filter(a => a !== baru && !a.badan.lena).slice(0, 4).forEach((a, i) => setTimeout(() => { a.ucap(KATA.sambut[i % 3], i ? 'biasa' : 'jerit'); a.badan.angguk = 1.2; a.badan.pandang = v => baru.badan.kepala(v); setTimeout(() => { if (!a.sibuk) a.badan.pandang = null; }, 3500); }, 300 + i * 500)); };
const antri = []; let sedangMuat = false;
async function tambah(d, terus) {
  const r = rupa(d.nama), b = await Watak.cipta(`aset/${r.model}.vrm`, r.op); if (d.batal) { b.buang(); return; }
  const a = new Agent({ ...d, warna: r.warna }, b, W); sc.add(b.akar); a.mejaKu = W.pj.tambahMeja(r.warna); if (a.mejaKu) { W.pj.papanMeja(a.mejaKu, d.nama, r.warna); }
  W.peta.binaSemula(); W.agents.push(a);
  if (terus) { const n = W.agents.length - 1, t = a.mejaKu; if (t && n % 5 !== 4) { t.guna = a; a.duduk = t; b.posisi.set(t.x, 0, t.z); b.akar.rotation.y = t.yaw; b.main('dudukdiam', { pudar: .01 }); a.mulaKan(a.kerja()); } else b.posisi.set(3 + n * .3, 0, 3.9); }
  else { b.posisi.set(8.9, 0, .1); b.akar.rotation.y = -1.57; a.mulaKan(a.masuk()); }
  b.maju(.02); a.potret = potret(a); lukisSenarai(); papanTulis();
}
async function muatBerjujukan() { if (sedangMuat) return; sedangMuat = true; while (antri.length) { const [d, t] = antri.shift(); try { await tambah(d, t); } catch (e) { console.warn('Watak gagal', e); } kemajuan(); } sedangMuat = false; }
function senarai(L, terus) { // samakan orang dalam pejabat dengan ahli channel
  const ada = [...W.agents.filter(a => !a.pergi), ...antri.map(x => x[0])];
  for (const d of L) { const a = ada.find(x => x.id === d.id) || ada.find(x => x.nama.toLowerCase() === d.nama.toLowerCase()); if (a) { a.id = d.id; a.tugas = d.tugas || a.tugas; a.ketua = d.ketua; if (a.nama !== d.nama) { a.nama = d.nama; if (a.mejaKu) W.pj.papanMeja(a.mejaKu, a.nama, a.warna); } } else antri.push([d, terus]); }
  for (const a of ada) if (!L.some(d => d.id === a.id || d.nama.toLowerCase() === a.nama.toLowerCase())) { if (a.badan) { if (!a.sedangPergi) { a.sedangPergi = true; a.arah = a.keluar; } } else { a.batal = true; } }
  lukisSenarai(); return muatBerjujukan();
}
const tempatan = () => [...ASAL, ...(LS('tambah') || [])];
function buangPergi() { for (const a of W.agents) if (a.pergi) { W.belon.buang(a); a.badan.buang(); const t = a.mejaKu; if (t) { t.guna = 'kosong'; t.meja.visible = t.kerusi.visible = false; } } if (W.agents.some(a => a.pergi)) { W.agents = W.agents.filter(a => !a.pergi); lukisSenarai(); } }

// ---- sembang & mesej channel
const TEMPAT = [{ x: 2.35, z: .75 }, { x: 2.2, z: 3.6 }, { x: 2.5, z: -2.3 }, { x: -.4, z: 3 }]; let jeda = 9; const giliran = [];
function aturSembang(dt) {
  jeda -= dt; if (jeda > 0) return; jeda = 20 + Math.random() * 25; const sedia = W.agents.filter(a => a.bolehGanggu && !a.sembangDgn); if (sedia.length < 2) return; sedia.sort((a, b) => a.sosial - b.sosial + (Math.random() - .5) * .5); const [a, b] = sedia, t = kosong(); if (!t) return; mulaSembang(a, b, pilih(SEMBANG), t);
}
const kosong = () => TEMPAT.find(t => !W.agents.some(o => o.tempat === t && o.sembangDgn));
function mulaSembang(a, b, skrip, t = kosong()) { if (!t) return; a.sembangDgn = b; b.sembangDgn = a; a.tempat = b.tempat = t; a.peranan = 'a'; b.peranan = 'b'; a.sampai = b.sampai = false; a.skripHabis = b.skripHabis = false; a.mulaKan(a.sembang(b, skrip, t)); b.mulaKan(b.sembang(a, skrip, t)); }
let jm = 0; function aturMesej(dt) {
  jm -= dt; if (jm > 0 || !giliran.length) return; const m = giliran.shift(), a = W.agents.find(x => x.nama.toLowerCase() === m.siapa.toLowerCase()); if (!a) { jm = .3; return; }
  const ke = W.agents.find(x => x !== a && new RegExp('(^|[^\\p{L}])' + x.nama.replace(/[^\p{L}\p{N} ]/gu, '.') + '([^\\p{L}]|$)', 'iu').test(m.teks.slice(0, 160))); if (a.bolehGanggu) { a.mulaKan(a.lapor(m.teks, ke)); jm = 5; } else { a.ucap(m.teks, 'live'); jm = 4; }
}
const log = []; function catat(ms) { log.push(...ms); if (log.length > 200) log.splice(0, log.length - 200); const w = $('#log'); w.replaceChildren(...log.slice(-60).reverse().map(m => { const a = W.agents.find(x => x.nama === m.siapa), d = el('div', 'baris'), k = el('b', '', m.siapa); k.style.color = a?.warna || '#7c5cff'; const p = el('p', '', m.teks.length > 700 ? m.teks.slice(0, 700) + '…' : m.teks), t = el('time', '', new Date(m.masa).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' })); d.append(k, t, p); return d; })); }
const data = new Sambungan({
  status(s, m) { const T = { sim: ['Simulasi', 'Sambung OpenBot untuk lihat perbualan sebenar'], sambung: ['Menyambung…', ''], live: ['LIVE', 'Perbualan sebenar dari channel'], putus: ['Cuba semula…', m], tolak: ['Kunci ditolak', m] }[s]; const c = $('#status'); c.dataset.s = s; c.querySelector('span').textContent = T[0]; c.title = T[1] || ''; W.live = s === 'live'; $('#kosong').hidden = log.length > 0; },
  ahli(L) { senarai(L, false); }, mesej(ms, awal) { catat(ms); $('#kosong').hidden = true; giliran.push(...(awal ? ms.slice(-2) : ms.slice(-8))); papanTulis(); if ($('#panelLog').hidden && !awal) $('#bLog').classList.add('baru'); },
});
const papanTulis = () => W.pj && W.pj.tulisPapan(['Genius Digital HQ', `Ahli pejabat: ${W.agents.length}`, ...(log.length ? ['Mesej akhir: ' + log[log.length - 1].siapa] : []), 'Kerja kemas, rehat cukup', 'Saling bantu']);

// ---- potret muka untuk senarai
function potret(a) {
  const n = 160, c = el('canvas'); c.width = c.height = n; const s = [], bg = sc.background; sc.children.forEach(o => { if (o !== a.badan.akar && !o.isLight) { s.push([o, o.visible]); o.visible = false; } }); sc.background = new T.Color(a.warna).lerp(new T.Color('#fff'), .55); const p = a.badan.kepala(V()), y = a.badan.akar.rotation.y, k = new T.PerspectiveCamera(20, 1, .1, 10); k.position.set(p.x + Math.sin(y + .3) * 1.5, p.y + .12, p.z + Math.cos(y + .3) * 1.5); k.lookAt(p.x, p.y + .05, p.z);
  const sh = pr.shadowMap.enabled; pr.shadowMap.enabled = false; pr.setPixelRatio(1); pr.setSize(n, n, false); pr.render(sc, k); c.getContext('2d').drawImage(kv, 0, 0); pr.shadowMap.enabled = sh; saiz(); s.forEach(([o, v]) => o.visible = v); sc.background = bg; return c;
}
const PENDEK = { 'Ketua Pejabat': 'Ketua' };
function lukisSenarai() {
  $('#senarai').replaceChildren(...W.agents.map(a => { const b = el('button', 'org' + (W.kejar === a ? ' pilih' : '')); b.style.setProperty('--w', a.warna); if (a.potret) b.append(a.potret); b.append(el('span', '', PENDEK[a.nama] || a.nama)); b.setAttribute('aria-label', 'Lihat ' + a.nama); b.onclick = () => ikut(W.kejar === a ? null : a); a.butang = b; return b; }));
}
function ikut(a) { W.kejar = a; W.auto = false; $('#bAuto').classList.remove('hidup'); document.querySelectorAll('.org').forEach(x => x.classList.remove('pilih')); a?.butang?.classList.add('pilih'); $('#kad').hidden = !a; if (a) { $('#kad .nama').textContent = a.nama; $('#kad .tugas').textContent = a.tugas || ''; $('#kad').style.setProperty('--w', a.warna); isiKad(); } else pulang = 1; }
let pulang = 0; const sasarR = V(), camR = V();
function isiKad() { const a = W.kejar; if (!a) return; $('#kad .buat').textContent = a.buat; for (const k of ['tenaga', 'lapar', 'sosial']) $('#m-' + k).style.width = Math.round(a[k] * 100) + '%'; }
document.querySelectorAll('#kad [data-buat]').forEach(b => b.onclick = () => { const a = W.kejar; if (!a) return; if (!a.bolehGanggu) { nota(a.nama + (a.badan.lena ? ' sedang tidur.' : ' sibuk sekejap. Cuba lagi.')); return; } if (b.dataset.buat === 'sembang') { const o = W.agents.filter(x => x !== a && x.bolehGanggu)[0]; if (o) mulaSembang(a, o, pilih(SEMBANG), TEMPAT[Math.floor(Math.random() * 4)]); else nota('Yang lain sibuk sekejap.'); } else a.mulaKan(a[b.dataset.buat]()); });
let tn; function nota(t, ms = 3200) { const n = $('#nota'); n.textContent = t; n.classList.add('ada'); clearTimeout(tn); tn = setTimeout(() => n.classList.remove('ada'), ms); }

// ---- sentuh watak untuk ikut
let tekan = null; kv.addEventListener('pointerdown', e => { tekan = [e.clientX, e.clientY, performance.now()]; pulang = 0; }); kv.addEventListener('pointerup', e => { if (!tekan || Math.hypot(e.clientX - tekan[0], e.clientY - tekan[1]) > 8 || performance.now() - tekan[2] > 500) return; let b = null, bd = 70; for (const a of W.agents) { const s = papar(a, -.35); if (!s) continue; const d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < bd) { bd = d; b = a; } } if (b) ikut(b); else if (W.kejar) ikut(null); });
$('#bAuto').onclick = () => { W.auto = !W.auto; $('#bAuto').classList.toggle('hidup', W.auto); if (W.auto) { ta = 0; nota('Kamera ikut agent secara automatik.'); } else ikut(null); }; $('#bRumah').onclick = () => { W.auto = false; $('#bAuto').classList.remove('hidup'); ikut(null); rumah(); };
let ta = 0;
function kamera(dt) {
  if (W.auto) { ta -= dt; if (ta <= 0 && W.agents.length) { ta = 11; const c = W.agents.filter(a => a !== W.kejar); const p = c.find(a => a.belon) || pilih(c.length ? c : W.agents); ikut(p); W.auto = true; $('#bAuto').classList.add('hidup'); $('#kad').hidden = true; } }
  const a = W.kejar; if (a) { const p = a.pusat(); sasarR.set(p.x, (a.badan.lena ? .55 : a.duduk ? .85 : 1) - (innerWidth < 760 && !$('#kad').hidden ? .55 : 0), p.z); const L = 1 - Math.exp(-dt * 3.2); camR.copy(cam.position).sub(kw.target); const j = camR.length(), mahu = Math.min(j, innerWidth < 700 ? 6.2 : 5.6); camR.setLength(j + (mahu - j) * L); if (camR.y / mahu > .5) camR.y += (mahu * .4 - camR.y) * L * .7; kw.target.lerp(sasarR, L); cam.position.copy(kw.target).add(camR); }
  else if (pulang > 0) { const s = innerWidth / innerHeight, j = Math.max(1, 1.72 / s), L = 1 - Math.exp(-dt * 2.6); pulang -= dt * .45; v1.set(...(s < .8 ? [-1, .2, -.6] : [0, .5, -.5])); v2.set(...(s < .8 ? [.8, 12, 20.5] : [0, 8.3 * j, 15.4 * j])); kw.target.lerp(v1, L); cam.position.lerp(v2, L); }
  kw.target.x = T.MathUtils.clamp(kw.target.x, -8, 8); kw.target.z = T.MathUtils.clamp(kw.target.z, -5, 5.5); kw.target.y = T.MathUtils.clamp(kw.target.y, -.1, 2); kw.update();
}

// ---- gelung utama
let akhir = 0, purata = 16.7, kira = 0, kd = 0, dtLicin = 1 / 60, bilFps = 0, masaFps = 0;
function setTahap(t) { tahap = t; const r = t === 3; if (pr.shadowMap.enabled === r) { pr.shadowMap.enabled = !r; sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } saiz(); kira = 0; purata = 16.7; paparImej(); }
function paparImej() { document.querySelectorAll('#imej button').forEach(b => b.classList.toggle('pilih', b.dataset.t === String(mod))); $('#imejKini').textContent = `Sekarang ${TAHAP[tahap][0]} (${pr.domElement.width} × ${pr.domElement.height})`; }
document.querySelectorAll('#imej button').forEach(b => b.onclick = () => { mod = b.dataset.t === 'auto' ? 'auto' : +b.dataset.t; SS('imej', mod); if (mod === 'auto') { SS('tahap', null); ukur(); } else setTahap(mod); });
// uji kad grafik: lukis beberapa bingkai penuh dan paksa GPU siapkan, pilih imej paling tajam yang masih muat 60fps
function ukur() {
  if (mod !== 'auto') { setTahap(mod); return; } const ingat = LS('tahap'); if (ingat != null) { setTahap(ingat); return; }
  const g = pr.getContext(), px = new Uint8Array(4), lukis = () => { const t = performance.now(); maju(1 / 60); pr.render(sc, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; };
  for (let t = ringan ? 1 : 0; t < 4; t++) { setTahap(t); lukis(); lukis(); const m = [0, 0, 0, 0, 0].map(lukis).sort((a, b) => a - b)[2]; if (m < 12.5 || t === 3) break; }
}
function maju(dt) { detikKain(dt); W.pj.maju(dt); for (const t of W.pj.meja.concat(W.pj.makan)) if (t.kembali && !t.guna) { const k = t.kerusi.position; k.x += (t.x - k.x) * Math.min(1, dt * 2); k.z += (t.z - k.z) * Math.min(1, dt * 2); if (Math.abs(k.x - t.x) + Math.abs(k.z - t.z) < .004) t.kembali = 0; } for (const a of [...W.agents]) { try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; } } aturSembang(dt); aturMesej(dt); buangPergi(); }
function bingkai(t) {
  requestAnimationFrame(bingkai); if (uji || !sedia) return; const ms = t - akhir; akhir = t; if (ms <= 0) return;
  // masa dilicinkan supaya langkah kaki tak tersentak bila satu bingkai lewat sedikit
  const mentah = Math.min(.05, ms / 1000); dtLicin += (mentah - dtLicin) * (Math.abs(mentah - dtLicin) > .012 ? .5 : .12); const dt = dtLicin;
  maju(dt); kamera(dt); pr.render(sc, cam); W.belon.maju(dt, papar); kd += dt; if (kd > .4) { kd = 0; isiKad(); }
  bilFps++; masaFps += ms; if (masaFps > 1000) { $('#fps').textContent = Math.round(bilFps * 1000 / masaFps) + ' fps'; bilFps = masaFps = 0; }
  if (ms < 200 && !sedangMuat) { purata += (ms - purata) * .03; if (++kira > 240 && purata > 18.6 && mod === 'auto' && tahap < 3) { setTahap(tahap + 1); SS('tahap', tahap); } }
}
let sedia = false;
let sudah = 0, jumlah = 5; function kemajuan() { sudah++; $('#bar i').style.width = Math.min(100, 20 + sudah / jumlah * 80) + '%';  }

// ---- panel & tetapan
const buka = id => { for (const p of document.querySelectorAll('.panel')) p.hidden = p.id !== id || !p.hidden; }; $('#bLog').onclick = () => { buka('panelLog'); $('#bLog').classList.remove('baru'); }; $('#bSet').onclick = $('#status').onclick = () => buka('panelSet'); $('#bTambah').onclick = () => buka('panelTambah'); document.querySelectorAll('.tutup').forEach(b => b.onclick = () => { b.closest('.panel').hidden = true; });
$('#borangKunci').onsubmit = async e => { e.preventDefault(); const u = $('#iUrl'), k = $('#iKunci'), r = $('#hasil'), b = e.target.querySelector('button'); r.className = ''; r.textContent = 'Menguji…'; b.disabled = true; try { const c = Sambungan.urai(u.value, k.value), ch = await data.uji(c); SS('kunci', c); k.value = ''; r.className = 'ok'; r.textContent = 'Siap. Tersambung ke ' + ch.map(x => x.name).join(', ') + '.'; data.siri = 0; data.kali = 0; data.mula(); paparKunci(); } catch (x) { r.className = 'ralat'; r.textContent = x.message; } b.disabled = false; };
$('#bPutus').onclick = () => { SS('kunci', null); SS('nama', null); data.nama = {}; data.mula(); paparKunci(); log.length = 0; catat([]); $('#kosong').hidden = false; senarai(tempatan()); nota('Sambungan dibuang dari peranti ini.'); };
const paparKunci = () => { const a = !!data.kunci; $('#bPutus').hidden = !a; $('#adaKunci').hidden = !a; }; paparKunci();
$('#borangTambah').onsubmit = e => { e.preventDefault(); const n = $('#iNama').value.trim().slice(0, 24), t = $('#iTugas').value.trim().slice(0, 50); if (!n) return; if (W.agents.some(a => a.nama.toLowerCase() === n.toLowerCase())) { nota('Nama itu dah ada dalam pejabat.'); return; } const L = LS('tambah') || []; L.push({ id: 'sendiri-' + Date.now(), nama: n, tugas: t }); SS('tambah', L); e.target.reset(); $('#panelTambah').hidden = true; if (W.live) nota('Pejabat sekarang ikut ahli channel. Tambah agent ini dalam OpenBot untuk dia masuk.', 6000); else { senarai(tempatan()); nota(n + ' sedang masuk pejabat!'); } };

// ---- pasang & kemas kini sendiri
let pasang; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; $('#bPasang').hidden = false; }); addEventListener('appinstalled', () => { $('#bPasang').hidden = true; nota('Aplikasi dah dipasang!'); });
const sendiri = matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (!sendiri) $('#bPasang').hidden = false;
$('#bPasang').onclick = async () => { if (pasang) { pasang.prompt(); await pasang.userChoice; pasang = null; } else buka('panelPasang'); };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
let versi; const semak = async () => { try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; if (versi && v !== versi) { SS('tahap', null); const isi = document.activeElement?.matches('input'); if (isi) return; location.reload(); } versi = v; } catch { } }; semak(); setInterval(semak, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { akhir = performance.now(); semak(); } });

(async () => {
  try { await Promise.all([document.fonts.load('60px Bangers'), document.fonts.load('700 40px "Comic Neue"')]); } catch { }
  W.pj = new Pejabat(sc); W.peta = new Peta(W.pj); await muatGerak('aset/gerak.json'); $('#bar i').style.width = '20%'; requestAnimationFrame(bingkai);
  const ingat = data.kunci && LS('ahli'), L = ingat || tempatan(); jumlah = L.length; await senarai(L, true); $('#bar i').style.width = '100%'; if (uji) setTahap(2); else ukur(); sedia = true; akhir = performance.now(); $('#muat').classList.add('siap'); data.mula();
  setInterval(() => { if (W.live) SS('ahli', W.agents.map(({ id, nama, tugas }) => ({ id, nama, tugas }))); }, 15000);
  window.siap = true;
})().catch(e => { console.error(e); $('#muat p').textContent = 'Pejabat gagal dibuka: ' + e.message + '. Cuba muat semula.'; });
if (uji) window.HQ = { W, T, cam, kw, maju, mulaSembang, SEMBANG, senarai, ASAL, catat, giliran, render() { pr.render(sc, cam); W.belon.maju(0, papar); }, langkah(s, dt = 1 / 30) { for (let t = 0; t < s; t += dt) { maju(dt); W.belon.maju(dt, papar); } }, ikut, lihat(p, t) { kw.target.set(...t); cam.position.set(...p); kw.update(); }, kamera };
