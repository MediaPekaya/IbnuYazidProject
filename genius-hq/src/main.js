import * as HK from './halangkota.js';
import { binaKota } from './kota.js';
import { binaKotaLuas } from './kotaluas.js';
import { binaPantai } from './pantai.js';
import { binaTeluk } from './teluk.js';
import { aset } from './aset.js';
import { SIKAP, RAKAAT } from './solat.js';
import * as T from 'three';
import { Lukis } from './gaya.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { muatGerak, Watak, detikKain, muatDulu } from './rangka.js';
import { Pejabat, TEMBUS, lukisTangguh } from './pejabat.js';
import * as M from './masa.js';
import { waktuKini, waktuDepan, kini, teksJam } from './masa.js';
import { tetapBos, simpanBos, anakBos, tinggiUmur, binaTempatAnak } from './keluarga.js';
import { KEND, MOTOR, binaKend } from './bengkel.js';
import { siapJauh, JAUH } from './kend.js';
import { naikKereta, turunKereta, dudukKereta } from './kemasjid.js';
import { binaLuar } from './luar.js';
import { Bunyi } from './bunyi.js';
import { Azan } from './azan.js';
import { binaPengawal } from './pengawal.js';
import { binaJuruteknik } from './juruteknik.js';
import { binaDron } from './dron.js';
import * as SK from './suasana.js';
import { muatDaun } from './pokok.js';
import { muatTekstur, muatLangit, tetapHalus, NY } from './nyata.js';
import { MENARA } from './menara.js';
import { GerakKamera } from './gerakkamera.js';
import { majuPintuSiang, muatDalam, PINTU } from './pintusiang.js';
import { binaPelawat } from './pelawat.js';
import { aturGerbang, PINTU as PINTU_G } from './gerbang.js';
import { GH, GK } from './tamanmasjid.js';
import * as KM from './kemasjid.js';
const { binaMotorAsrama } = KM;
import { ORANG_LAMAN, keadaanLaman, lukisSemuaLaman, mulaLaman, semakSemua } from './staflaman.js';
import * as Set2 from './tetapan.js';
import { lapor, LAPOR, laporHidup, setLapor, tulisLaporan, gambarLaporan, bilikDi } from './laporan.js';
import { Agent, Peta } from './hidup.js';
import { BANGUNAN, binaPanelBangunan } from './bangunan.js';
import { jadualTidur } from './keluarga.js';
import { dalamBangsal } from './bangsal.js';
import { beriBilik, lepasBilik, letakBilik, hariKerja, waktuPejabat, kerja, segarKerja, simpanKerja, LARANGAN } from './waktukerja.js';
import { jamDinding } from './masa.js';
import { pintuDunia, BATAS, ARAS } from './laluan.js';
import { Belon, pilih } from './dialog.js';
import * as Segerak from './segerak.js';
import { Skrin } from './skrin.js';
import { lepasGambar } from './kanvas.js';
import { Bayang, Jimat, Taburan, pasangMatriks } from './jimat.js';
import { panaskan, siapShader, shaderBelakang, sasarKecil, PanasLatar } from './pudar.js';
import { Sambungan, ASAL, LS, SS, kekalkan, duaKali, diPC } from './data.js';
import { Suara } from './suara.js';

const $ = s => document.querySelector(s), el = (k, c, t) => { const e = document.createElement(k); if (c) e.className = c; if (t != null) e.textContent = t; return e; };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const ringan = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) < 4, uji = new URLSearchParams(location.search).get('uji');

// ---- rupa: agent asal tetap, agent baru dapat rupa sendiri ikut nama
const WARNA = ['#7c5cff', '#ff5f9e', '#ff9f1c', '#1fb6a6', '#3d8bfd', '#e0526a', '#5fae3c', '#b04fd6'];
const RUPA = { 'ketua pejabat': ['rompi', '#7c5cff'], admin: ['malam', '#3d6bfd', { stokin: '#2a2140' }], marketing: ['manis', '#ff5f9e', { stokin: '#6b4763' }], penyelidik: ['hud', '#1fa6b6', { warna: { baju: '#bfe6ff' } }], media: ['putih', '#ff8a3d', { stokin: '#3a3454', warna: { baju: '#ffd9b8' } }], thalhah: ['muslimah-sakura', '#b03a63', { stokin: '#ffffff' }] };
// lima watak muslimah (alat/muslimah.py). Agent muslimah guna yang ini sahaja; boleh dipilih untuk mana-mana agent.
const MUSLIMAH = { 'muslimah-salwani': ['Salwani', '#20264a'], 'muslimah-sakura': ['Sakura', '#ffffff'], 'muslimah-salju': ['Salju', '#3a3842'], 'muslimah-puteri': ['Puteri', '#ffffff'], 'muslimah-biru': ['Biru', '#e8eef8'], 'muslimah-raya': ['Raya', '#ffffff'] };
const BIASA = { 'lelaki-langit': ['Langit', 'lelaki-langit', {}] }; // watak pilihan lain, bukan Muslim
const LELAKI = new Set(['rompi', 'hud', 'staf-a', 'staf-b', 'lelaki-adam', 'lelaki-hakim', 'lelaki-langit', 'lelaki-serban', 'lelaki-kafiyeh', 'lelaki-jubah', 'lelaki-ridak']);
// watak lelaki Muslim: berkopiah. Yang bertudung dan berkopiah sahaja solat; watak lain tidak.
const KOPIAH = { 'lelaki-serban': ['Hamzah', 'lelaki-serban', {}], 'lelaki-kafiyeh': ['Zayn', 'lelaki-kafiyeh', {}], 'lelaki-jubah': ['Faris', 'lelaki-jubah', {}], 'lelaki-ridak': ['Idris', 'lelaki-ridak', {}], 'lelaki-adam': ['Adam', 'lelaki-adam', {}], 'lelaki-hakim': ['Hakim', 'lelaki-hakim', {}] };
const PILIHAN = { ...MUSLIMAH, ...KOPIAH, ...BIASA }, JANTAN = { ...KOPIAH, ...BIASA }, rupaWatak = (m, warna) => JANTAN[m] ? { model: m, fail: JANTAN[m][1], op: JANTAN[m][2], warna } : { model: m, op: { stokin: MUSLIMAH[m]?.[1] }, warna }, rupaLaman = a => { const m = (LS('watak') || {})[a.nama.toLowerCase()]; if (PILIHAN[m]) return rupaWatak(m, a.warna); const q = rupaWatak(a.watakAsal, a.warna); return a.baju ? { ...q, op: { ...q.op, warna: { ...q.op?.warna, baju: a.baju } } } : q; }, rupaDia = a => a.laman ? rupaLaman(a) : a.rumah ? rupaWatak(a.watak, a.warna) : rupa(a.nama);
const LAIN = [['hijau', { stokin: '#5a4a3c' }], ['hud', { warna: { baju: '#ffc3cf' } }], ['putih', { stokin: '#2f3a5c', warna: { baju: '#c9d8ff' } }], ['staf-a', {}], ['staf-b', {}], ['manis', { stokin: '#5b4a6e', warna: { rambut: '#ffc9a8' } }], ['putih', { stokin: '#4a3354', warna: { baju: '#e3c8ff' } }], ['malam', { stokin: '#2a2140', warna: { rambut: '#b59cff' } }]];
const cincang = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
const rupaAsal = n => { const k = n.trim().toLowerCase(), a = RUPA[k] || (/thalhah/.test(k) ? RUPA.thalhah : null); if (a) return { model: a[0], warna: a[1], op: a[2] || {} }; const h = cincang(n), l = LAIN[h % LAIN.length], w = WARNA[(h >>> 5) % WARNA.length], M = Object.keys(MUSLIMAH).slice(1); if (/muslimah|ustazah/.test(k)) { const m = M[h % 5]; return { model: m, warna: w, op: { stokin: MUSLIMAH[m][1] } }; } return { model: l[0], warna: w, op: l[1] }; };
const rupa = n => { const r = rupaAsal(n), m = (LS('watak') || {})[n.trim().toLowerCase()]; return JANTAN[m] ? { ...r, model: m, fail: JANTAN[m][1], op: JANTAN[m][2] } : MUSLIMAH[m] ? { ...r, model: m, op: { stokin: MUSLIMAH[m][1] } } : r; }, jantan = r => LELAKI.has(r.fail || r.model);

// ---- paparan
const kv = $('#kanvas'), pr = new T.WebGLRenderer({ canvas: kv, antialias: LS('imej') === 3, powerPreference: 'high-performance' });
// tahap imej. Asal 4K; pilihan user kekal dan tidak pernah ditukar sendiri (0 = 4K, jangan guna || kerana 0 dikira kosong). Hanya mod Auto menukar tahap ikut kelancaran.
const TAHAP = [['4K', 3840], ['2K', 2560], ['1080p', 1920], ['Ringan', 1920]]; if (!LS('imejAsal')) { if (LS('imej') == null || LS('imej') === 'auto') SS('imej', 0); SS('imejAsal', 1); }
let mod = LS('imej') ?? 0, tahap = mod === 'auto' ? 1 : mod, had = 1;
const kiraHad = () => Math.min(3, matchMedia('(pointer:coarse)').matches ? devicePixelRatio || 1 : 3, Math.max(.75, TAHAP[tahap][1] / Math.max(innerWidth, innerHeight)) * (tahap === 3 ? .8 : 1));
pr.shadowMap.enabled = true; pr.shadowMap.type = T.PCFShadowMap; const lk = new Lukis(pr); lk.ringan = ringan;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 7600), kw = new OrbitControls(cam, kv);
Object.assign(kw, { enableDamping: true, dampingFactor: .07, minDistance: 2.6, maxDistance: 900, minPolarAngle: .05, maxPolarAngle: 1.46, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, screenSpacePanning: false, rotateSpeed: .55, panSpeed: .9 });
const PENUH = () => { const s = innerWidth / innerHeight, j = Math.max(1.07, 1.84 / s); return s < .8 ? [[-1.4, 24, 40], [-2.4, .2, 5]] : [[5.6, 37 * j, 57 * j + 3], [5.6, .7, 4.4]]; };
const rumah = () => { const [p, t] = PENUH(); cam.position.set(...p); kw.target.set(...t); kw.update(); };
const saiz = () => { had = kiraHad(); pr.setPixelRatio(had); pr.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', saiz); saiz(); rumah();

const W = { agents: [], mula: 5, belon: new Belon($('#belon')), kejar: null, suara: new Suara(), sisi: [], anak: [] }; const bunyi = new Bunyi(() => W.suara.hidup); W.azan = new Azan(bunyi, () => W.suara.hidup, cam, (t, m) => nota(t, m));
const v1 = V(), v2 = V();
// orang di aras atas istana disorok bila yang dilihat aras bawah, supaya tidak nampak terapung
const terlindung = a => W.pj.zon.istana.sorokAtas && a.pos.y > 4.1 && a.pos.y < 6 && a.pos.x > 76 && a.pos.z > 95 && a.pos.z < 127;
const frA = new T.Frustum(), mA = new T.Matrix4(), boA = new T.Sphere(V(), 3.2);
// staf laman web hanya dilukis bila dekat dan dalam pandangan kamera, supaya kekal lancar
const takNampak = a => { if (!a.laman || W.kejar === a) return false; boA.center.copy(a.pos); boA.center.y += 1; return a.pos.distanceToSquared(cam.position) > (ringan ? 3600 : 9000) || !frA.intersectsSphere(boA); };
function lukisSemua() { cam.updateMatrixWorld(); frA.setFromProjectionMatrix(mA.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const H = W.agents.filter(a => a.badan.akar.visible && (terlindung(a) || takNampak(a))); for (const a of H) a.badan.akar.visible = false; for (const a of W.orangLuar || W.agents) { const b = a.badan, d = a.pos.distanceTo(cam.position); boA.center.copy(a.pos); boA.center.y += 1; b.selang = a === W.kejar || !W.jm?.hidup || uji && !W.ujiGelung ? 0 : !b.akar.visible || !frA.intersectsSphere(boA) ? d < 30 ? .05 : .2 : d < 48 ? 0 : d < 85 ? .03 : d < 150 ? .066 : .12; } lk.lukis(sc, cam); for (const a of H) a.badan.akar.visible = true; }
const papar = (ag, naik) => { if (ag.jauh || terlindung(ag)) return null; ag.badan.kepala(v1); if (v1.distanceToSquared(cam.position) > 7200) return null; v1.y += naik; v1.project(cam); return v1.z > 1 || Math.abs(v1.x) > 1.25 || v1.y < -1.2 || v1.y > 1.6 ? null : { x: (v1.x * .5 + .5) * innerWidth, y: (-v1.y * .5 + .5) * innerHeight }; };

W.sambut = baru => { W.agents.filter(a => a !== baru && !a.badan.lena).slice(0, 4).forEach((a, i) => setTimeout(() => { if (a.sibuk) return; a.badan.angguk = 1.2; a.badan.pandang = v => baru.badan.kepala(v); setTimeout(() => { if (!a.sibuk) a.badan.pandang = null; }, 3500); }, 300 + i * 500)); };
// nama pada panel meja: ikut channel, atau nama yang ditulis sendiri oleh pengguna
const label = a => a.rumah ? a.label : (LS('label') || {})[a.nama.toLowerCase()] || a.nama, pasangLabel = a => { a.label = label(a); if (a.laman) tulisLaman(); else if (a.mejaKu) W.pj.papanMeja(a.mejaKu, a.label, a.warna, jawatan(a, true)); if (a.bilik) W.pj.zon[a.bilik.nama].tulisNama(); };
// jawatan: isian pengguna dahulu, kalau kosong ikut tajuk agent dalam OpenBot
const jawatan = (a, sendiri) => a.rumah === 'bos' ? tetapBos().jawatan || 'Bos' : a.rumah === 'isteri' ? tetapBos().jawatanIsteri || 'Isteri bos' : a.anak ? 'Anak bos' : (LS('jawatan') || {})[a.nama.toLowerCase()] || (sendiri ? '' : a.tugas || '');
function setNama(a, n, j) { n = n.trim().slice(0, 26); j = j.trim().slice(0, 40); if (a.anak) return; if (a.rumah) { const b = a.rumah === 'bos'; simpanBos({ [b ? 'nama' : 'namaIsteri']: n.slice(0, 20) || (b ? 'Bos' : 'Isteri Bos'), [b ? 'jawatan' : 'jawatanIsteri']: j }); a.label = n || (b ? 'Bos' : 'Isteri Bos'); aturKeluarga(); } else { const k = a.nama.toLowerCase(), L = LS('label') || {}, J = LS('jawatan') || {}; if (n && n !== a.nama) L[k] = n; else delete L[k]; if (j && j !== a.tugas) J[k] = j; else delete J[k]; SS('label', L); SS('jawatan', J); pasangLabel(a); } if (W.kejar === a) { $('#kad .nama').textContent = a.label; $('#kad .tugas').textContent = jawatan(a); } lukisSenarai(); papanTulis(); lukisPapan(); }
// tukar watak di tempat: tunggu dia lapang, kemudian badan baharu ambil alih kedudukan yang sama
const simpanWatak = (n, m) => { const L = LS('watak') || {}; if (m) L[n.trim().toLowerCase()] = m; else delete L[n.trim().toLowerCase()]; SS('watak', L); };
async function tukarWatak(a) {
  const no = a.tukarKe = (a.tukarKe || 0) + 1, r = rupaDia(a); if (r.model === a.model) return; let b; try { b = await Watak.cipta(aset(`${r.fail || r.model}.vrm`), r.op); } catch { nota('Watak tak dapat dimuatkan. Semak internet dan cuba lagi.'); return; }
  while (!a.bolehGanggu && !a.pergi && no === a.tukarKe) await new Promise(z => setTimeout(z, 400)); await W.siapkan(b.akar); if (a.pergi || no !== a.tukarKe) { b.buang(); return; }
  const l = a.badan; b.posisi.copy(l.posisi); b.akar.rotation.y = l.akar.rotation.y; b.main(a.duduk ? 'dudukdiam' : 'dengar', { pudar: .01 }); a.badan = b; a.berjalan = false; a.model = r.model; a.lelaki = jantan(r); if (a.anak) kecilkan(a); sc.add(b.akar); l.buang(); beriBilik(W, a); a.mulaKan(a.rumah || a.patutDi !== 'utama' ? a.fikirSeterusnya() : a.kerja());
  b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); nota((a.label || a.nama) + ' dah tukar watak.');
}
function lukisWatak(kotak, kini, cb) { kotak.replaceChildren(...[['', ['Asal']], ...Object.entries(PILIHAN)].map(([m, [n]]) => { const b = el('button', 'wtk' + (m === kini ? ' pilih' : '')); b.type = 'button'; b.setAttribute('aria-pressed', m === kini); if (m) { const i = el('img'); i.src = aset(`${m}.webp`); i.alt = ''; i.loading = 'lazy'; b.append(i); } else b.append(el('i', '', '★')); b.append(el('span', '', n)); b.onclick = () => { lukisWatak(kotak, m, cb); cb(m); }; return b; })); }
// setiap agent ada kenderaan mewah sendiri. Bos di petak BOS; pengguna boleh tukar dalam Tetapan
const GILIR = ['gtr', 'motogp', 'mclaren', 'ducati', 'alfa', 'velfire', 'ducati', 'motogp'], CAT = { gtr: ['#1f4fa8', '#e9ecf5', '#8d9299'], mclaren: ['#17181d', '#5a6270', '#f2f3f5'], alfa: ['#a81224', '#f2f3f5'], velfire: ['#17161f', '#f3f1ee'], lambo: ['#f2b21b', '#e9ecf0', '#2d6b2f'], ducati: ['#d5121e', '#f2f2f6'], motogp: ['#1f49c9', '#ff6a1f', '#20232e'] };
const kunciKend = a => a.rumah ? '@' + a.rumah : a.nama.toLowerCase(), ingatKend = a => (LS('kend') || {})[kunciKend(a)];
function beriKend(a, di) {
  if (a.anak) return; const P = W.pj, bos = a.rumah === 'bos'; let m = ingatKend(a); if (!KEND[m]) { const ada = W.agents.filter(o => o !== a && o.kend).map(o => o.kend.model), n = x => ada.filter(y => y === x).length; m = bos ? 'lambo' : a.rumah ? 'velfire' : /ketua/i.test(a.nama) ? 'gtr' : [...GILIR].sort((x, y) => n(x) - n(y))[0]; }
  let mt = !!MOTOR[m], S; if (bos) { isiGarasi(a); const k = W.garasi.find(x => x.model === m); if (k) { a.kend = k; const T = di || (a.w === W && !P.slotKereta[0].guna ? P.slotKereta[0] : null); if (T) { k.petak = T; T.guna = a; letakKend(k); } return; } }
  if (a.rumah) { S = P.zon.istana.slotKereta.slice(bos ? 7 : 6).find(s => !s.guna); if (!S) return; } else { S = (mt ? P.slotMotor : P.slotKereta).slice(mt ? 0 : 1).find(s => !s.guna); if (!S) { mt = !mt; S = (mt ? P.slotMotor : P.slotKereta).slice(mt ? 0 : 1).find(s => !s.guna); if (!S) return; m = mt ? 'ducati' : 'gtr'; } }
  S.guna = a; const sama = W.agents.filter(o => o !== a && o.kend?.model === m).length, k = binaKend(m, CAT[m][sama % CAT[m].length]); k.petak = k.rumah = S; k.position.set(S.x, 0, S.z); k.rotation.y = S.ny; sc.add(k); a.kend = k;
}
function tukarKend(a, m) { const L = LS('kend') || {}; if (m) L[kunciKend(a)] = m; else delete L[kunciKend(a)]; SS('kend', L); pakaiKend(a, m); }
function pakaiKend(a, m) { const cuba = () => { if (a.pergi) return; if (a.kend?.guna || a.kend?.memandu) return setTimeout(cuba, 1000); if (a.rumah === 'bos' && !ingatKend(a) && W.garasi.includes(a.kend)) return; if (ingatKend(a) !== a.kend?.model || !m) { const k = a.kend, di = k && k.petak !== k.rumah ? k.petak : null; lepasKend(a); beriKend(a, di); } }; cuba(); }
// kereta tanpa bumbung untuk pergi solat bersama isteri; pilihan asal dikembalikan bila keluar istana ke tempat lain
W.keretaSolat = a => { const k = W.garasi.find(x => x.terbuka), o = a.kend; if (!k || k === o || k.guna || k.petak !== k.rumah || o?.guna) return; if (o && o.petak !== o.rumah) { o.petak.guna = null; o.petak = o.rumah; letakKend(o); } a.kendAsal = o; a.kend = k; };
function lepasKend(a) { { const o = a.kendAsal; a.kendAsal = null; if (o && !W.garasi.includes(o)) { o.petak.guna = o.rumah.guna = null; o.removeFromParent(); } } const k = a.kend; if (!k) return; a.kend = null; k.petak.guna = null; if (W.garasi.includes(k)) { k.petak = k.rumah; k.rumah.guna = a; letakKend(k); return; } k.rumah.guna = null; k.removeFromParent(); }
const letakKend = k => { k.position.set(k.petak.x, 0, k.petak.z); k.rotation.y = k.petak.ny; };
// lima kereta bos di parkir istana. Automatik: dia pilih kereta lain setiap kali keluar dari istana
const GARASI = [['lambo', '#f2b21b', 4], ['gtr', '#1f4fa8', 3], ['mclaren', '#17181d', 2], ['alfa', '#a81224', 1], ['velfire', '#f3f1ee', 0], ['kabrio', '#f4f1ea', 5]]; W.garasi = [];
function isiGarasi(a) { if (W.garasi.length) return; const I = W.pj.zon.istana.slotKereta; for (const [m, w, i] of GARASI) { const S = I[i]; if (S.guna) continue; S.guna = a; const k = binaKend(m, w); k.petak = k.rumah = S; letakKend(k); sc.add(k); W.garasi.push(k); } }
function buangGarasi() { for (const k of W.garasi) { k.petak.guna = k.rumah.guna = null; k.removeFromParent(); } W.garasi = []; }
W.pilihKereta = a => { if (a.kendAsal && a.kend && !a.kend.guna && a.kend.petak === a.kend.rumah) { a.kend = a.kendAsal; a.kendAsal = null; } const k = a.kend; if (a.rumah !== 'bos' || ingatKend(a) || !W.garasi.includes(k) || k.guna || k.petak !== k.rumah) return; a.kend = pilih(W.garasi.filter(x => x !== k && !x.guna)) || k; };
// ---- bos, isteri dan anak: ikut Tetapan dan kalendar sebenar
const kecilkan = a => { const s = tinggiUmur(a.umur); a.badan.akar.scale.setScalar(s); a.kadarJalan = Math.min(1.5, .92 / Math.sqrt(s)); const hd = a.badan.h.getRawBoneNode('head'); hd.scale.setScalar(1 + (1 - s) * .62); };
async function tambahRumah(d) { const r = rupaWatak(d.watak, d.warna), b = await Watak.cipta(aset(`${r.fail || r.model}.vrm`), r.op); const a = new Agent(d, b, W); a.model = r.model; a.lelaki = d.anak ? d.lelaki : jantan(r); if (a.anak) kecilkan(a); await W.siapkan(b.akar); sc.add(b.akar); bacaSuara(a); W.agents.push(a); const j = jamDinding().j, kerja = !a.anak && hariKerja() && j >= 8 && j < 17 && !jadualTidur(a); a.w = kerja ? W : W.dunia.istana; const [x, z] = kerja ? { bos: [9.4, -.6], isteri: [10.3, -1] }[d.rumah] : W.dunia.istana.pj.ke(...({ bos: [-2.6, 1.6], isteri: [-1.6, 1.9] }[d.rumah] || [2.5, 1.8])); b.posisi.set(x, a.w.peta.y, z); beriKend(a); b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); return a; }
// dunia: setiap bangunan ada peta dan perabot sendiri. a.w ialah bangunan tempat agent itu berada sekarang
function binaDunia() { W.asas = W; W.nama = 'utama'; W.dunia = { utama: W }; for (const n of ['masjid', 'istana', 'web', 'asramal', 'asramap']) { const w = W.dunia[n] = Object.create(W); w.nama = n; w.pj = W.pj.zon[n]; w.peta = new Peta(w.pj, n); } { const w = W.dunia['istana-atas'] = Object.create(W); w.nama = 'istana-atas'; w.pj = W.pj.zon.istana.atas; w.peta = new Peta(w.pj, 'istana-atas'); } { const w = W.dunia.bangsal = Object.create(W); w.nama = 'bangsal'; w.pj = Object.assign(Object.create(W.pj), dalamBangsal()); w.peta = new Peta(w.pj, 'bangsal'); } W.zonDuduk = [W.pj, W.pj.zon.istana, W.pj.zon.istana.atas, W.pj.zon.web, W.dunia.bangsal.pj, W.pj.zon.asramal, W.pj.zon.asramap]; W.tvSolat = [...new Set([...W.pj.tvSolat, ...W.pj.zon.masjid.tvSolat, W.pj.zon.web.tvUkur])].filter(Boolean); }
const duduk = (...k) => W.zonDuduk.flatMap(z => k.flatMap(q => Object.hasOwn(z, q) ? z[q]?.slot || z[q] || [] : []));
let atur = Promise.resolve(); const aturKeluarga = () => atur = atur.then(async () => {
  const t = tetapBos(), { ada } = anakBos(), mahu = []; if (t.hidup) mahu.push({ id: 'rumah-bos', rumah: 'bos', nama: 'Bos', label: t.nama, watak: PILIHAN[t.watak] ? t.watak : 'lelaki-hakim', warna: '#b8862f', tugas: 'Pemilik Genius Digital HQ' }); if (t.hidup && t.isteri) mahu.push({ id: 'rumah-isteri', rumah: 'isteri', nama: 'Isteri Bos', label: t.namaIsteri, watak: PILIHAN[t.watakIsteri] ? t.watakIsteri : 'muslimah-salwani', warna: '#3f5fae', tugas: 'Isteri ' + t.nama });
  for (const [i, c] of W.anak.entries()) if (!ada[i] || c.bayi !== ada[i].umur < 1.2) { c.tempat.g.removeFromParent(); W.anak[i] = null; } W.anak = ada.slice(0, 12).map((x, i) => { const bayi = x.umur < 1.2, c = W.anak[i] || { bayi, tempat: binaTempatAnak(W.pj.zon.istana.atas, i, x.umur, x.lelaki) }; return Object.assign(c, x); });
  for (const c of W.anak) if (!c.bayi) mahu.push({ id: 'rumah-anak-' + c.no, rumah: 'anak', anak: 1, umur: c.umur, lelaki: c.lelaki, tempat: c.tempat, nama: 'Anak ' + c.no, label: 'Anak ' + c.no, watak: c.lelaki ? 'lelaki-adam' : 'muslimah-' + ['biru', 'raya', 'salju'][c.no % 3], warna: c.lelaki ? '#3d8bfd' : '#ff7fae', tugas: 'Anak bos, umur ' + Math.floor(c.umur) + ' tahun' });
  for (const a of W.agents) if (a.rumah && !mahu.some(m => m.id === a.id)) a.pergi = true; buangPergi();
  for (const m of mahu) { const a = W.agents.find(x => x.id === m.id); if (!a) { try { await tambahRumah(m); } catch (e) { console.warn('Watak rumah gagal', e); } } else { a.label = m.label; a.tugas = m.tugas; if (a.anak) { a.umur = m.umur; kecilkan(a); } if (a.watak !== m.watak) { a.watak = m.watak; tukarWatak(a); } } }
  const A = W.agents.find(a => a.rumah === 'bos'), B = W.agents.find(a => a.rumah === 'isteri'); if (A) A.pasangan = B || null; if (B) B.pasangan = A || null; lukisSenarai();
}).catch(e => console.error(e));
// ---- staf pejabat laman web: 19 staf dan penyelia, kerja dan rehat dalam pejabat kedua, tidur di asrama
const tulisLaman = () => W.pj && lukisSemuaLaman(W, o => (LS('label') || {})[o.nama.toLowerCase()] || o.nama);
async function tambahStafLaman() {
  const Z = W.pj.zon.web, ada = new Set(); for (const [i, d] of ORANG_LAMAN.entries()) {
    const r = rupaLaman(d), b = await Watak.cipta(aset(`${r.fail || r.model}.vrm`), r.op), a = new Agent({ ...d }, b, W.dunia.web); a.model = r.model; a.lelaki = jantan(r); b.akar.userData.sama = ada.has(r.model); await W.siapkan(b.akar); ada.add(r.model); a.mejaKu = Z.meja.find(m => m.no === a.noMeja); a.label = label(a); sc.add(b.akar); bacaSuara(a); W.agents.push(a); beriBilik(W, a);
    if (a.patutDi === 'web' || !a.bilik) { const t = a.mejaKu, q = Z.tempatJalan[i % Z.tempatJalan.length]; if (i % 6 !== 5) { t.guna = a; a.duduk = t; b.posisi.set(t.x, W.dunia.web.peta.y, t.z); b.akar.rotation.y = t.yaw; b.main('dudukdiam', { pudar: .01 }); a.mulaKan(a.kerja()); } else { b.posisi.set(q.x, W.dunia.web.peta.y, q.z); a.mulaKan(a.fikirSeterusnya()); } } else { letakBilik(a); a.mulaKan(a.fikirSeterusnya()); }
    b.maju(.02); b.vrm.springBoneManager?.reset(); for (let k = 0; k < 30; k++) b.maju(1 / 30); a.potret = potret(a);
  }
  aturIzin(); lukisSenarai(); mulaLaman(() => { tulisLaman(); Set2.segarLaman?.(); });
}
const bekas = [];
const antri = []; let sedangMuat = false;
async function tambah(d, terus) {
  const r = rupa(d.nama), b = await Watak.cipta(aset(`${r.fail || r.model}.vrm`), r.op); if (d.batal) { b.buang(); return; }
  const a = new Agent({ ...d, warna: r.warna }, b, W); await W.siapkan(b.akar); sc.add(b.akar); const ketua = /ketua/i.test(d.nama) || (d.ketua && !W.agents.some(x => /ketua/i.test(x.nama)) && !antri.some(x => /ketua/i.test(x[0].nama))); a.model = r.model; a.lelaki = jantan(r); a.mejaKu = (!ketua && bekas.pop()) || W.pj.tambahMeja(r.warna, ketua); if (a.mejaKu) { a.mejaKu.guna = null; a.mejaKu.meja.visible = a.mejaKu.kerusi.visible = true; } pasangLabel(a); beriKend(a);
  bacaSuara(a); W.peta.binaSemula(); W.agents.push(a); beriBilik(W, a); aturIzin();
  if (a.patutDi !== 'utama') { letakBilik(a); a.mulaKan(a.fikirSeterusnya()); } else if (terus) { const n = W.agents.length - 1, t = a.mejaKu; if (t && n % 5 !== 3) { t.guna = a; a.duduk = t; b.posisi.set(t.x, 0, t.z); b.akar.rotation.y = t.yaw; b.main('dudukdiam', { pudar: .01 }); a.mulaKan(a.kerja()); } else b.posisi.set(-2 + n * .5, 0, 1); }
  else { b.posisi.set(11.5, 0, -1.3); b.akar.rotation.y = -1.57; a.mulaKan(a.masuk()); }
  b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); papanTulis(); lukisPapan();
}
async function muatBerjujukan() { if (sedangMuat) return; sedangMuat = true; while (antri.length) { const [d, t] = antri.shift(); try { await tambah(d, t); } catch (e) { console.warn('Watak gagal', e); } kemajuan(); } sedangMuat = false; }
function senarai(L, terus) { // samakan orang dalam pejabat dengan ahli channel
  L = L.filter(d => !perananRumah(d.nama)); const ada = [...W.agents.filter(a => !a.pergi && !a.rumah && !a.laman), ...antri.map(x => x[0])];
  for (const d of L) { const a = ada.find(x => x.id === d.id) || ada.find(x => x.nama.toLowerCase() === d.nama.toLowerCase()); if (a) { a.id = d.id; a.tugas = d.tugas || a.tugas; a.ketua = d.ketua; if (a.nama !== d.nama) { a.nama = d.nama; pasangLabel(a); } } else antri.push([d, terus]); }
  for (const a of ada) if (!L.some(d => d.id === a.id || d.nama.toLowerCase() === a.nama.toLowerCase())) { if (a.badan) { if (!a.sedangPergi) { a.sedangPergi = true; a.arah = a.keluar; } } else { a.batal = true; } }
  lukisSenarai(); return muatBerjujukan();
}
const tempatan = () => [...ASAL, ...(LS('tambah') || [])];
function buangPergi() { for (const a of W.agents) if (a.pergi) { W.belon.buang(a); lepasBilik(W, a); if (W.kejar === a) ikut(null); lepasKend(a); if (a.rumah === 'bos') buangGarasi(); for (const q of [...duduk('meja', 'makan', 'tetamu', 'berkerusi', 'baca', 'wakaf', 'sofa', 'sofaTV', 'sofaBos', 'kerusiKolam', 'tidur', 'katilBos', 'tamu', 'mesy')]) if (q.guna === a) { q.guna = null; q.tuju = 0; } try { a.gen?.return(); } catch { } a.badan.buang(); const t = a.mejaKu; if (t) { if (t.ketua) { t.guna = null; t.pemilik = 0; W.pj.meja = W.pj.meja.filter(x => x !== t); } else { t.guna = 'kosong'; t.meja.visible = t.kerusi.visible = false; bekas.push(t); } } } if (W.agents.some(a => a.pergi)) { W.agents = W.agents.filter(a => !a.pergi); lukisSenarai(); } }

// ---- perbualan: hanya mesej sebenar dari channel. Agent cari kawan yang disebut di mana pun dia berada.
// agent OpenBot yang senama dengan bos atau isteri (Tetapan > Bos & keluarga) memakai watak rumah itu, bukan watak baru
const perananRumah = n => { const t = tetapBos(), k = String(n).trim().toLowerCase(); return !t.hidup ? '' : k === t.nama.toLowerCase() ? 'bos' : t.isteri && k === t.namaIsteri.toLowerCase() ? 'isteri' : ''; }, orangRumah = n => { const p = perananRumah(n); return p ? W.agents.find(x => x.rumah === p && !x.pergi) : undefined; };
const giliran = [], jam = m => new Date(m).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' }), orang = n => W.agents.find(x => !x.pergi && !x.laman && x.nama.toLowerCase() === String(n).toLowerCase()) || orangRumah(n) || (/^(you|owner|user|anda|bos|boss)$/i.test(n) ? W.agents.find(x => x.rumah === 'bos') : undefined);
const disebut = (teks, a) => W.agents.find(x => x !== a && !x.laman && [x.nama, x.rumah && x.label].some(n => n && new RegExp('(^|[^\\p{L}])' + n.replace(/[^\p{L}\p{N} ]/gu, '.') + '([^\\p{L}]|$)', 'iu').test(teks.slice(0, 160))));
// laporan staf kepada bos: mesej sebenar terakhir dia dalam channel, atau apa yang dia sedang buat dalam pejabat
W.adaMesej = () => giliran.length > 0; W.laporKerja = a => { if (a.laman && !a.penyelia) { const k = keadaanLaman(a.id), n = a.laman; return { teks: !k ? 'Laman ' + n + ' belum ada URL lagi, bos. Boleh isi di Tetapan.' : 'Laman ' + n + ': ' + k.toLowerCase() + '.', tanda: 'LAMAN' }; } const m = log.findLast(m => orang(m.siapa) === a); if (m) { const h = new Date(m.masa).toDateString() === new Date().toDateString(); return { teks: potong(m.teks, 240), tanda: (h ? 'TADI ' : new Date(m.masa).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }).toUpperCase() + ' ') + jam(m.masa) }; } const b = /^(bersama|mesyuarat)/i.test(a.buat) ? '' : String(a.buat || '').replace(/^sedang /i, ''); return { teks: (b ? 'Aku tengah ' + b[0].toLowerCase() + b.slice(1) + '. ' : 'Aku ada je kat sini, bos. ') + (W.live && !a.laman ? 'Belum ada mesej kerja dari aku dalam channel.' : ''), tanda: 'STATUS' }; };
const berbual = () => W.sisi.length || W.agents.some(a => a.temuDgn || a.umumkan);
function mulaTemu(a, b, baris) { if (!a || !b || a === b || a.w !== b.w || !a.bolehGanggu || !b.bolehGanggu) return false; a.temuDgn = b; b.temuDgn = a; a.sampai = b.sampai = a.sedia = b.sedia = false; a.mulaKan(a.temu(b, baris)); b.mulaKan(b.layan(a)); return true; }
let jm = 2, tunggu = 0, ulang = 40, lepak = 25;
function aturMesej(dt) {
  jm -= dt; if (jm > 0 || berbual()) return; jm = .8; if (giliran.length > 12) giliran.splice(0, giliran.length - 12);
  const q = giliran.findIndex(m => { const o = orang(m.siapa); return !o?.solatKini && !o?.seru; }); if (q < 0) return; if (q) giliran.unshift(...giliran.splice(q, 1)); const m = giliran[0]; const a = orang(m.siapa); if (!a) { giliran.shift(); return; }
  const baru = Date.now() - new Date(m.masa) < 9e5; if (baru) a.panggilKerja(10, +new Date(m.masa)); if (baru && !m.izin) { m.izin = 1; izinMesej(a, m.teks); } // mesej baru luar waktu kerja: dia masuk pejabat
  if (!a.bolehGanggu && tunggu < 25) { tunggu++; return; } // tunggu dia siap makan atau bangun tidur
  tunggu = 0; giliran.shift(); const tanda = 'CHANNEL ' + jam(m.masa), baris = [[a, m.teks, tanda]]; let ke = disebut(m.teks, a); const s = giliran[0], sa = s && orang(s.siapa); if (!ke && sa && sa !== a) ke = sa; if (!ke && !a.mejaKu?.ketua) ke = W.agents.find(x => x.mejaKu?.ketua);
  while (ke && giliran.length && baris.length < 6) { const n = giliran[0], o = orang(n.siapa), q = o && disebut(n.teks, o); if ((o !== a && o !== ke) || (q && q !== a && q !== ke)) break; giliran.shift(); baris.push([o, n.teks, 'CHANNEL ' + jam(n.masa)]); }
  if (baru) ke?.panggilKerja(10, +new Date(m.masa)); if (ke && mulaTemu(a, ke, baris)) return; for (const [o, t, k] of baris) W.sisi.push(o.cakap(t, { tanda: k }));
}
// Bila channel senyap: sesekali agent jumpa kawan. Kalau ada mesej lama hari ini, itu yang dibincangkan, bertanda TADI.
function aturJumpa(dt) {
  if (giliran.length || berbual()) return; ulang -= dt; lepak -= dt; if (ulang <= 0 && W.live) { ulang = 60 + Math.random() * 50; const L = log.filter(m => !m.ulang && Date.now() - new Date(m.masa) < 864e5 && orang(m.siapa)?.w === W), m = L.length && pilih(L.slice(-20)); if (m) { const a = orang(m.siapa), k = disebut(m.teks, a) || pilih(W.agents.filter(x => x !== a && x.w === W && x.bolehGanggu)); if (mulaTemu(a, k, [[a, m.teks, 'TADI ' + jam(m.masa), 1]])) { m.ulang = 1; return; } } }
  if (lepak <= 0) { lepak = 30 + Math.random() * 35; const L = W.agents.filter(a => a.bolehGanggu && !a.rumah && a.w === W).sort((a, b) => a.sosial - b.sosial + (Math.random() - .5) * .6); if (L.length > 1) mulaTemu(L[0], L[1], []); }
}
// Solat fardu: bila masuk waktu, semua Muslim (bos dan isteri sekali) dipanggil serentak dan solat satu jemaah.
// Yang tidur dibangunkan, yang sibuk habiskan dulu apa di tangan. Lepas TEMPOH daripada masuk waktu, tiada siapa mula solat lagi.
const TEMPOH = 20 * 6e4;
const dahSolat = LS('solat') || {}; let js = 20; W.selesaiSolat = (a, s) => { if (!s.kunci || a.pelawat) return; for (const k in dahSolat) if (k !== s.kunci) delete dahSolat[k]; (dahSolat[s.kunci] ??= []).push(a.nama.toLowerCase()); SS('solat', dahSolat); };
// panggilan ke masjid oleh pengguna (suis dalam pop-up masjid): semua Muslim berkumpul dan solat berjemaah sekarang juga.
// Dalam waktu fardu yang belum ditunaikan = solat waktu itu; selain itu solat sunat dua rakaat. Waktu solat tidak direka.
const LAMA_PANGGIL = 40 * 6e4; let panggilSiap = 0;
const layakSolat = a => a.muslim && !a.pergi && !a.sedangPergi && !(a.anak && a.umur < 7) && !a.solatKini, panggilan = () => { const p = LS('panggil'); return p?.hidup && Date.now() - p.pada < LAMA_PANGGIL && Date.now() - p.pada > -6e4 && p.pada !== panggilSiap ? p : null; };
function setPanggil(v) { SS('panggil', { pada: Date.now(), hidup: v ? 1 : 0 }); aturPanggil(); PB?.suis(); }
function aturPanggil() {
  const p = panggilan(); let s = W.sesi;
  if (!p) { if (s?.panggil && !s.mula) for (const a of [...s.ahli]) if (!a.solatKini) { a.seru = null; s.ahli.delete(a); } return; }
  if (s?.panggil === p.pada) { if (s.mula && !s.ahli.size) { panggilSiap = p.pada; SS('panggil', { pada: p.pada, hidup: 0 }); PB?.suis(); nota('Solat berjemaah dah selesai.', 5000); } return; }
  if (s && s.ahli.size) return; // jemaah lain masih berjalan
  const w = waktuKini(), L = W.agents.filter(a => layakSolat(a) && !a.seru), fardu = w.kunci && RAKAAT[w.nama] && L.some(a => !(dahSolat[w.kunci] || []).includes(a.nama.toLowerCase())); if (!L.length) return;
  s = W.sesi = { ahli: new Set(L), sedia: new Set(), nama: fardu ? w.nama : 'sunat', kunci: fardu ? w.kunci : null, panggil: p.pada }; for (const a of L) a.seru = s;
  nota((fardu ? 'Solat ' + w.nama : 'Solat sunat') + ' berjemaah: ' + L.length + ' orang dipanggil ke masjid.', 7000);
}
function aturSolat(dt) {
  js -= dt; if (js > 0) return; js = 2; aturPanggil(); if (W.sesi?.panggil) for (const a of W.agents) if (a.seru && !a.solatKini && a.bebas && !a.temuDgn && !a.tidurKini) a.mulaKan(a.solat(a.seru)); if (uji && !W.ujiSolat) return; const w = waktuKini(), masuk = w.mula && kini() - w.mula < TEMPOH;
  const L = masuk ? W.agents.filter(a => a.muslim && !a.pergi && !a.sedangPergi && !(a.anak && a.umur < 7) && !a.solatKini && !a.seru && !(dahSolat[w.kunci] || []).includes(a.nama.toLowerCase())) : [];
  if (L.length) { let s = W.sesi; if (!s || s.kunci !== w.kunci || s.mula || !s.ahli.size) { s = W.sesi = { ahli: new Set(), sedia: new Set(), nama: w.nama, kunci: w.kunci }; nota('Masuk waktu ' + w.nama + ', ' + teksJam(w.mula) + '. Azan berkumandang, semua pergi solat berjemaah.', 7000); if (W.bilal) s.ahli.add(W.bilal); } for (const a of L) { s.ahli.add(a); a.seru = s; } }
  // bilal: seorang lelaki Muslim dipanggil lebih awal supaya sempat sampai sebelum masuk waktu. Staf didahulukan
  { const e = waktuDepan(), t = e && e.nama !== 'Syuruk' ? e.pada - kini() : 1e9; if (t < 6.5 * 6e4 && t > 45e3 && !W.bilal && !W.agents.some(a => a.seru?.bilal)) { const J = a => (a.rumah ? 1e3 : 0) + (a.w.nama === 'masjid' ? -500 : 0) + Math.hypot(a.pos.x + 77, a.pos.z - 53) + (a.bebas ? 0 : 40), b = W.agents.filter(a => a.muslim && a.lelaki && !a.anak && !a.pergi && !a.sedangPergi && !a.solatKini && !a.seru).sort((a, b) => J(a) - J(b))[0]; if (b) b.seru = { bilal: 1, kunci: e.kunci, nama: e.nama }; } }
  for (const a of W.agents) if (a.seru && !a.solatKini && a.bebas && !a.temuDgn && !a.tidurKini) a.mulaKan(a.solat(a.seru));
}
const log = []; const potong = (t, n) => t.length > n ? t.slice(0, n).trimEnd() + '…' : t;
const barisMesej = m => { const d = el('div', 'baris'), k = el('b', '', orang(m.siapa)?.label || m.siapa); k.style.color = orang(m.siapa)?.warna || '#7c5cff'; d.append(k, el('time', '', jam(m.masa)), el('p', '', potong(m.teks, 900))); return d; };
function catat(ms) { log.push(...ms); if (log.length > 300) log.splice(0, log.length - 300); lukisPapan(); }
function lukisPapan() { // panel papan putih: kerja setiap agent, kemudian semua mesej
  const buka = new Set([...document.querySelectorAll('#kerja details[open]')].map(d => d.dataset.n)); $('#kosong').hidden = log.length > 0;
  $('#kerja').replaceChildren(...W.agents.filter(a => a.laman ? 0 : !a.rumah || log.some(m => orang(m.siapa) === a)).map(a => { const L = log.filter(m => orang(m.siapa) === a), d = el('details'), s = el('summary'), x = L[L.length - 1]; d.dataset.n = a.nama; d.open = buka.has(a.nama); d.style.setProperty('--w', a.warna); s.append(el('b', '', a.label || a.nama), el('small', 'jwt', jawatan(a)), el('time', '', x ? jam(x.masa) : ''), el('p', '', x ? potong(x.teks, 130) : W.live ? 'Belum ada mesej dalam channel.' : 'Belum tersambung.')); d.append(s, ...L.slice(-8).reverse().map(barisMesej)); return d; }));
  $('#log').replaceChildren(...log.slice(-60).reverse().map(barisMesej)); $('#semua').hidden = !log.length;
}
const data = new Sambungan({
  pc: () => paparKunci(),
  status(s, m) {
    const bila = m ? new Date(m).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '', akhir = bila ? 'Mesej akhir diambil ' + bila + '. ' : '', T = { tiada: ['Sambung OpenBot', 'Tekan untuk sambung'], sambung: ['Menyambung…', ''], live: ['LIVE', 'Mesej sebenar dari channel'], lama: ['OpenBot tutup', akhir + 'Mesej baru masuk sendiri bila OpenBot dibuka.'], pctutup: ['PC tutup', akhir + 'Mesej baru masuk sendiri bila PC yang ada OpenBot dihidupkan.'], tolak: ['Kunci ditolak', 'Kunci ditolak oleh OpenBot. Buat sambungan baru dan isi di PC sekali.'] }[s];
    const l = s === 'live' || (s === 'lama' || s === 'pctutup' || s === 'tolak') && !!data.akhir, tukar = W.keadaan !== s; W.keadaan = s; const c = $('#status'); c.dataset.s = { lama: 'putus', pctutup: 'putus' }[s] || s; c.querySelector('span').textContent = T[0]; c.title = T[1]; if (W.live !== l) { W.live = l; if (W.pj) { papanTulis(); lukisPapan(); } }
    const r = $('#keadaan'), t = s === 'live' ? 'Tersambung. Semua peranti kau dapat mesej yang sama.' : s === 'tiada' || s === 'sambung' ? '' : T[1]; r.className = s === 'live' ? 'ok' : s === 'tolak' ? 'ralat' : ''; if (r.textContent !== t) r.textContent = t; if (tukar) paparKunci();
  },
  ahli(L) { senarai(L, false); }, mesej(ms, awal) { catat(ms); giliran.push(...(awal ? ms.slice(-2) : ms.slice(-10))); papanTulis(); if (panelBuka?.id !== 'panelLog' && !awal) $('#bLog').classList.add('baru'); },
});
const papanTulis = () => W.pj && W.pj.tulisPapan(W.agents.map(a => { const m = log.findLast(m => orang(m.siapa) === a); return m && { nama: (a.label || a.nama).toUpperCase(), warna: a.warna, teks: m.teks, masa: jam(m.masa), t: +new Date(m.masa) }; }).filter(Boolean).sort((a, b) => b.t - a.t));

// ---- potret muka untuk senarai
let rtP; function potret(a) {
  const n = 160, c = el('canvas'); c.width = c.height = n; const s = [], bg = sc.background; sc.children.forEach(o => { if (o !== a.badan.akar && !o.isLight) { s.push([o, o.visible]); o.visible = false; } }); sc.background = new T.Color(a.warna).lerp(new T.Color('#fff'), .55); const p = a.badan.kepala(V()), y = a.badan.akar.rotation.y, k = new T.PerspectiveCamera(20, 1, .1, 10); k.position.set(p.x + Math.sin(y + .3) * 1.5, p.y + .12, p.z + Math.cos(y + .3) * 1.5); k.lookAt(p.x, p.y + .05, p.z);
  const l = pr.getRenderTarget(), au = pr.shadowMap.autoUpdate; rtP ??= sasarKecil(n); pr.shadowMap.autoUpdate = false; pr.setRenderTarget(rtP); pr.clear(); pr.render(sc, k); pr.setRenderTarget(l); pr.shadowMap.autoUpdate = au; s.forEach(([o, v]) => o.visible = v); sc.background = bg;
  const u = new Uint8Array(n * n * 4); pr.readRenderTargetPixelsAsync(rtP, 0, 0, n, n, u).then(() => { const x = c.getContext('2d'), d = x.createImageData(n, n); for (let j = 0; j < n; j++) d.data.set(u.subarray((n - 1 - j) * n * 4, (n - j) * n * 4), j * n * 4); x.putImageData(d, 0, 0); }).catch(e => console.warn('potret', e)); return c;
}
const PENDEK = { 'Ketua Pejabat': 'Ketua' };
// barisan staf di bawah: leret dengan jari, tarik atau roda tetikus, atau tekan anak panah
const jalur = $('#senarai'), snK = [$('#snKiri'), $('#snKanan')], semakJalur = () => { const l = jalur.scrollWidth - jalur.clientWidth, lebih = jalur.classList.contains('lebih') ? l > -100 && jalur.scrollWidth > innerWidth - 20 : l > 4; jalur.classList.toggle('lebih', lebih); snK.forEach(b => { b.hidden = !lebih; }); snK[0].disabled = jalur.scrollLeft < 3; snK[1].disabled = jalur.scrollLeft > jalur.scrollWidth - jalur.clientWidth - 3; };
{ let x0 = null, s0 = 0, gerak = 0; jalur.addEventListener('scroll', semakJalur, { passive: true }); addEventListener('resize', semakJalur);
  jalur.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { jalur.scrollLeft += e.deltaMode ? e.deltaY * 30 : e.deltaY; e.preventDefault(); } }, { passive: false });
  jalur.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = jalur.scrollLeft; gerak = 0; }); addEventListener('pointermove', e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 5) { gerak = 1; jalur.classList.add('tarik'); } if (gerak) jalur.scrollLeft = s0 - d; }); addEventListener('pointerup', () => { x0 = null; jalur.classList.remove('tarik'); setTimeout(() => { gerak = 0; }); }); jalur.addEventListener('click', e => { if (gerak) { e.stopPropagation(); e.preventDefault(); } }, true); jalur.addEventListener('dragstart', e => e.preventDefault());
  snK.forEach((b, i) => { b.onclick = () => jalur.scrollBy({ left: (i ? 1 : -1) * Math.max(82, Math.floor(jalur.clientWidth * .6 / 82) * 82), behavior: 'smooth' }); }); }
function lukisSenarai() { const kira = jalur.scrollLeft; requestAnimationFrame(() => { jalur.scrollLeft = kira; semakJalur(); });
  $('#senarai').replaceChildren(...W.agents.map(a => { const b = el('button', 'org' + (W.kejar === a ? ' pilih' : '')); b.style.setProperty('--w', a.warna); if (a.potret) b.append(a.potret); b.append(el('span', '', PENDEK[a.label] || a.label || a.nama)); b.setAttribute('aria-label', 'Lihat ' + a.nama); b.onclick = () => ikut(W.kejar === a ? null : a); a.butang = b; return b; }));
}
function ikut(a) { W.kejar = a; if (a) W.pj.luarSaja = false; W.auto = false; $('#bAuto').classList.remove('hidup'); document.querySelectorAll('.org').forEach(x => x.classList.remove('pilih')); a?.butang?.classList.add('pilih'); a?.butang?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' }); $('#kad').hidden = !a; if (a) { $('#kad .nama').textContent = a.label || a.nama; $('#ubahNama').hidden = $('#pilihWatak').hidden = true; $('#kad .tugas').textContent = jawatan(a); $('#bNama').hidden = !!a.anak; $('#kad').style.setProperty('--w', a.warna); lukisAksi(a); lukisJns(a); isiKad(); $('#kad').scrollTop = 0; if (a.belon?.teks && W.suara.hidup && !W.suara.u) W.suara.sebut(a, a.belon.teks); } else hentiTerbang(); }
const AKSI = a => a.laman ? [['Makan', 'makan'], ['Minum', 'minum'], ['Tidur', 'tidurlah'], ['TV', 'tonton'], ['Kerja', 'kerja'], a.dibenar ? ['Suruh keluar istana', 'cabutIzin'] : ['Panggil ke istana', 'beriIzin'], ['Baca', 'pustaka'], ['Senaman', 'senaman'], ['Solat', 'solat']] : [...(a.anak ? [] : [['Makan', 'makan'], ['Minum', 'minum'], ['Tidur', a.rumah ? 'tidurRaja' : 'tidurlah'], ['TV', 'tonton']]), ...(a.rumah ? a.anak ? [] : [['Ruang keluarga', 'kolam'], ['Mandi', 'mandi'], ['Bangsal', 'bangsalRehat'], ...(a.rumah === 'bos' ? [['Round staf', 'roundStaf'], ['Mesyuarat', 'mesyuarat'], ['Pejabat utama', 'pergiKerja'], ['Pejabat web', 'lawatWeb'], ['Balik istana', 'balikIstana'], ['Pilih kereta', 'pilihKend']] : [['Teman suami', 'ikutSuami'], ['Bawa kopi', 'bawaMinum']])] : [['Kerja', 'kerja'], a.dibenar ? ['Suruh keluar istana', 'cabutIzin'] : ['Panggil ke istana', 'beriIzin']]), ...(a.anak ? [] : [['Jumpa', 'jumpa'], ['Baca', 'pustaka'], ...(a.rumah === 'isteri' ? [] : [['Senaman', 'senaman']]), ...(a.rumah ? [] : [['Studio', 'studio']]), ['Wakaf', 'wakaf']]), ...(a.kend ? [['Keluar', 'keluarJalan']] : []), ...(a.muslim && !(a.anak && a.umur < 7) ? [['Solat', 'solat']] : [])];
// senarai kereta bos dalam kad dia
function lukisKereta(a) { const kini = ingatKend(a) || ''; $('#kad .aksi').replaceChildren(...[['', 'Dia pilih sendiri'], ...GARASI.map(([m]) => [m, KEND[m][0]])].map(([m, n]) => { const b = el('button', m === kini ? 'pilih' : '', n); b.setAttribute('aria-pressed', m === kini); b.onclick = () => { tukarKend(a, m); lukisKereta(a); nota(m ? namaA(a) + ' akan pakai ' + n + '.' : namaA(a) + ' akan pilih kereta sendiri setiap kali keluar dari istana.', 4500); }; return b; }), (() => { const b = el('button', '', 'Kembali'); b.onclick = () => lukisAksi(a); return b; })()); }
function lukisAksi(a) { $('#kad .aksi').replaceChildren(...AKSI(a).map(([n, k]) => { const b = el('button', '', n); b.dataset.buat = k; b.onclick = () => suruh(a, k); return b; })); $('#bDengar').hidden = !log.some(m => orang(m.siapa) === a); }
$('#bDengar').onclick = () => { const a = W.kejar, m = a && log.findLast(m => orang(m.siapa) === a); if (!m) return; if (!W.suara.hidup) { W.suara.togol(); paparSuara(); } if (W.suara.ada) speechSynthesis.cancel(); W.suara.sebut(a, potong(m.teks, 500)); };
let pulang = 0; const sasarR = V(), camR = V();
let izinDulu; function isiKad() { const a = W.kejar; if (!a) return; if (izinDulu !== a.dibenar) { izinDulu = a.dibenar; lukisAksi(a); } $('#kad .buat').textContent = a.buat; for (const k of ['tenaga', 'lapar', 'sosial']) $('#m-' + k).style.width = Math.round(a[k] * 100) + '%'; }
// istana dikunci untuk agent lain. Hanya pengguna (butang pada kad), bos atau isteri bos (mesej sebenar dalam channel) boleh memanggil masuk
const TEMPOH_IZIN = 15 * 6e4, namaA = a => a.label || a.nama;
function aturIzin() { const L = LS('izin') || {}; for (const a of W.agents) if (!a.rumah) a.izin = L[kunciKend(a)] || 0; }
function setIzin(a, ada) { const L = LS('izin') || {}, k = kunciKend(a); for (const x in L) if (L[x] < Date.now()) delete L[x]; if (ada) L[k] = Date.now() + TEMPOH_IZIN; else delete L[k]; SS('izin', L); aturIzin(); if (a.bolehGanggu) a.mulaKan(a.fikirSeterusnya()); if (W.kejar === a) lukisAksi(a); }
function izinMesej(a, teks) { if (!a.rumah || a.anak || !/istana/i.test(teks)) return; const keluar = /\b(jangan|keluar|balik|tak payah|tak perlu)\b/i.test(teks); if (!keluar && !/\b(datang|masuk|mari|jumpa|panggil|naik|pergi|ke istana)\b/i.test(teks)) return; for (const x of W.agents) if (!x.rumah && [x.nama, x.label].some(n => n && new RegExp('(^|[^\\p{L}])' + n.replace(/[^\p{L}\p{N} ]/gu, '.') + '([^\\p{L}]|$)', 'iu').test(teks))) setIzin(x, !keluar); }
function suruh(a, buat) { if (buat === 'pilihKend') { lukisKereta(a); return; } if (a.rumah && { pergiKerja: 'utama', lawatWeb: 'web', balikIstana: 'istana' }[buat] === a.w.nama) { nota(namaA(a) + ' memang ada di situ.'); return; } if (buat === 'beriIzin' || buat === 'cabutIzin') { setIzin(a, buat === 'beriIzin'); nota(namaA(a) + (buat === 'beriIzin' ? ' dibenarkan masuk istana selama 15 minit.' : ' disuruh keluar dari istana.'), 4500); return; } if (!a.rumah && LARANGAN(a.w.nama) && !['minum'].includes(buat)) { nota('Dia sedang mengadap di istana. Tekan "Suruh keluar istana" dulu.'); return; } if (!a.bolehGanggu) { nota((a.label || a.nama) + (a.badan.lena ? ' sedang tidur.' : ' sibuk sekejap. Cuba lagi.')); return; } if (buat === 'solat') { const w = waktuKini(), d = waktuDepan(); if (!w.w) nota('Sambungkan Smart Solat TV dulu di Tetapan. Semua solat ikut waktu dari sistem kau.', 5000); else if (w.mula && kini() - w.mula < TEMPOH && !(dahSolat[w.kunci] || []).includes(a.nama.toLowerCase())) js = 0; else nota('Belum masuk waktu.' + (d ? ' Semua solat berjemaah bila masuk ' + d.nama + ', ' + teksJam(d.pada) + '.' : ''), 5000); return; } if (a.diAsrama && !['makan', 'minum', 'tidurlah', 'tonton'].includes(buat)) { if (buat === 'jumpa') { nota('Dia di asrama. Tekan Kerja kalau nak dia masuk pejabat dulu.'); return; } a.panggilKerja(10); a.mulaKan(a.masukKerja(buat)); nota((a.label || a.nama) + ' berjalan ke pejabat.'); return; } if (buat !== 'jumpa') { a.mulaKan(a[buat]()); return; } const m = log.findLast(m => orang(m.siapa) === a), o = m && disebut(m.teks, a), k = o?.bolehGanggu ? o : pilih(W.agents.filter(x => x !== a && !x.laman && x.bolehGanggu)); if (!k || berbual() || !mulaTemu(a, k, m ? [[a, m.teks, 'TADI ' + jam(m.masa)]] : [])) nota('Yang lain sibuk sekejap.'); else if (!m) nota('Dia pergi jumpa kawan. Tiada mesej dari dia dalam channel lagi, jadi tiada ayat keluar.', 5000); }
// suara lelaki atau perempuan bagi setiap agent, disimpan dalam pelayar ini
const bacaSuara = a => { a.suara = (LS('jantina') || {})[kunciKend(a)] || ''; }, lukisJns = a => { bacaSuara(a); for (const b of document.querySelectorAll('.jns button')) { const k = b.dataset.j === a.suara; b.classList.toggle('pilih', k); b.setAttribute('aria-pressed', k); } };
document.querySelectorAll('.jns button').forEach(b => b.onclick = () => { const a = W.kejar; if (!a) return; const L = LS('jantina') || {}; if (b.dataset.j) L[kunciKend(a)] = b.dataset.j; else delete L[kunciKend(a)]; SS('jantina', L); lukisJns(a); if (!W.suara.hidup) { W.suara.togol(); paparSuara(); } if (W.suara.ada) speechSynthesis.cancel(); if (!W.suara.sebut(a, 'Ini suara ' + (a.label || a.nama) + '.')) nota('Pelayar ini tiada enjin suara.'); });
$('#bWatak').onclick = () => { const f = $('#pilihWatak'), a = W.kejar; f.hidden = !f.hidden; $('#bWatak').setAttribute('aria-expanded', !f.hidden); if (!f.hidden) requestAnimationFrame(() => $('#kad').scrollTo({ top: $('#bWatak').offsetTop - $('#kad .kpl').offsetHeight - 6, behavior: 'smooth' })); if (!f.hidden && a) lukisWatak(f, PILIHAN[a.model] ? a.model : '', m => { if (a.rumah) { if (!m) return; a.watak = m; if (a.rumah !== 'anak') simpanBos({ [a.rumah === 'bos' ? 'watak' : 'watakIsteri']: m }); nota('Menukar watak…'); tukarWatak(a); return; } simpanWatak(a.nama, m || (MUSLIMAH[rupaAsal(a.nama).model] ? rupaAsal(a.nama).model : '')); nota('Menukar watak…'); tukarWatak(a); }); };
$('#bNama').onclick = () => { const f = $('#ubahNama'); f.hidden = !f.hidden; if (!f.hidden) { $('#iLabel').value = W.kejar.label || W.kejar.nama; $('#iJawatan').value = jawatan(W.kejar); $('#iLabel').select(); } };
$('#ubahNama').onsubmit = e => { e.preventDefault(); const a = W.kejar; if (!a) return; setNama(a, $('#iLabel').value, $('#iJawatan').value); $('#ubahNama').hidden = true; };
let tn; function nota(t, ms = 3200) { const n = $('#nota'); n.textContent = t; n.classList.add('ada'); clearTimeout(tn); tn = setTimeout(() => n.classList.remove('ada'), ms); }

// ---- sentuh watak untuk ikut
let tekan = null; kv.addEventListener('pointerdown', e => { tekan = [e.clientX, e.clientY, performance.now()]; hentiTerbang(); }); kv.addEventListener('wheel', () => hentiTerbang(), { passive: true }); kv.addEventListener('pointerup', e => { if (W.dron?.masuk || !tekan || Math.hypot(e.clientX - tekan[0], e.clientY - tekan[1]) > 8 || performance.now() - tekan[2] > 500) return; let b = null, bd = 70; for (const a of W.agents) { const s = papar(a, -.35); if (!s) continue; const d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < bd) { bd = d; b = a; } } const h = sentuh(e); if (!b && !zum) for (const g of W.pengawal || []) { const s = g.nampak && papar(g, -.35); if (s && Math.hypot(s.x - e.clientX, s.y - e.clientY) < 34) { nota(g.nama + ' (polis): ' + g.buat); return; } } if (zum) { if (zum.tamat) { if (zum.rancangan) { zum.rancangan.tukar(); return; } balikZum(); } return; } if (h && (bd > 34 || h !== W.pj.skrinTV && bd > 22)) { if (h === W.pj.papanM) zumPapan(); else if (h === W.pj.papanM2) mulaZum([-9.35, 1.65, 10.48], tepat(3.4, 2.1, 1.06), .1, () => bukaPapan()); else if (W.tvSolat.some(u => u.m === h)) zumTV(W.tvSolat.find(u => u.m === h)); else if (h === W.pj.jamD || W.pj.jamG.children.includes(h)) zumJam(); else { const u = skrinS.kena(rc, 0); if (u) zumSkrin(u); } } else if (b) ikut(b); else { const u = skrinS.kena(rc); if (u) { zumSkrin(u); return; } if (W.kejar) ikut(null); const q = PB?.kena(rc.ray); if (q) PB.buka(q, PB.perluPergi(q)); } });
// TV, monitor dan papan tanda: kamera pergi tepat di hadapannya. TV rancangan dihidupkan, dan ditekan sekali lagi untuk tukar rancangan
const skrinS = new Skrin(sc, cam);
function zumSkrin(u) { const d = tepat(u.w, u.h, 1.12), tv = W.zonDuduk.map(z => Object.hasOwn(z, 'tv') || z === W.pj ? z : 0).find(z => z && z.skrinTV === u.m)?.tv, ry = Math.atan2(u.n[0], u.n[2]), dt = Math.hypot(u.n[0], u.n[2]) * d; mulaZum(u.c, dt, u.n[1] * d, () => { $('#bKeluar').hidden = false; if (u.m.userData.papan) bukaPapan(); }, ry); if (!zum) return; if (tv) { if (!tv.hidup) { tv.hidup = tv.paksa = 1; } clearTimeout(tv.tm); zum.rancangan = tv; zum.tutup = () => { if (tv.paksa) tv.tm = setTimeout(() => { tv.hidup = Math.max(0, tv.hidup - 1); tv.paksa = 0; }, 60000); }; nota('Tekan skrin untuk tukar rancangan. Tekan Keluar untuk undur.', 3600); } }
const rc = new T.Raycaster(), titik = new T.Vector2(), sentuh = e => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(titik, cam); return rc.intersectObjects([W.pj.papanM, W.pj.papanM2, W.pj.skrinTV, W.pj.jamD, W.pj.jamG, ...W.tvSolat.map(u => u.m).filter(Boolean)], true)[0]?.object; };
let tg = 0; kv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || !W.pj?.skrinTV || performance.now() - tg < 90) return; tg = performance.now(); kv.style.cursor = sentuh(e) || skrinS.kena(rc) || (PB && PB.kena(rc.ray)) ? 'pointer' : ''; });
// bilik: tekan berulang untuk pusing dari satu bilik ke bilik lain
let tuju = null;
// penerbangan kamera gaya drone: naik sedikit, melengkung ke tempat baharu, kemudian berpusing perlahan di keliling pusat bangunan itu sehingga skrin disentuh
// Gerak kamera sinematik ada dalam gerakkamera.js: laju kamera sentiasa bersambung (tiada mula atau henti mengejut).
let terbang = null, putar = 0; const GM = new GerakKamera(cam, kw), hentiTerbang = () => { terbang = null; putar = 0; pulang = 0; tuju = null; }, kurangGerak = matchMedia('(prefers-reduced-motion: reduce)');
// seluruh kompleks dari udara: jarak dikira supaya semua bangunan muat walaupun skrin menegak
const UDARA = () => { const f = 2 * Math.tan(cam.fov * Math.PI / 360), tegak = cam.aspect < 1, c = tegak ? 1.12 : .82, d = Math.max(238 * Math.sin(c) / f + 30, (tegak ? 300 : 316) / (f * cam.aspect)); return ['Seluruh kompleks', [-36, Math.sin(c) * d, 104 + Math.cos(c) * d], [-36, 0, 104], 1, 1]; };
function mulaTerbang([, p, t, luar, tepatK]) { const k = tepatK ? 1 : Math.max(1, (luar ? 1.25 : .85) * innerHeight / innerWidth), t1 = V(...t), p1 = V(...p).sub(t1).multiplyScalar(k).add(t1), j = t1.distanceTo(kw.target), g = p1.distanceTo(cam.position); terbang = GM.mula(p1, t1, { lama: Math.min(3.4, 1.25 + g / 120), naik: j > 14 ? Math.min(46, j * .3) : 0, putar: !!luar && !kurangGerak.matches }); pulang = 1; putar = 0; }
function majuTerbang(dt) { const z = terbang; if (GM.maju(z, dt)) { terbang = null; pulang = 0; putar = z.putar ? 1 : 0; } }
const pergi = b => { if (b.length > 1 && b[0] === 'Seluruh kompleks') b = UDARA(); if (!b[1]) b = [b[0], ...PENUH(), 0, 1]; W.pj.luarSaja = !!b[3]; ikut(null); W.auto = false; $('#bAuto').classList.remove('hidup'); tuju = b; mulaTerbang(b); nota(b[0], 1800); if (/solat|wuduk/i.test(b[0]) && !W.agents.some(a => a.muslim)) nota('Belum ada agent Muslim. Tekan mana-mana agent, kemudian Tukar watak: pilih yang bertudung atau berkopiah.', 7000); };
let PB = null; const siapPanel = () => { PB = binaPanelBangunan({ suis: { kerja: { n: 'Semua staf kerja sekarang', ada: () => kerja().semua, set: v => { simpanKerja({ semua: v }); beritaKerja(); Set2.segarHlm(); } }, solat: { n: 'Panggil ke masjid untuk solat', ada: () => !!panggilan(), set: setPanggil } }, pj: W.pj, terbang: DR.terbang, cam, kw, pergi, sedang: () => pulang > 0, ikutan: () => W.kejar && !W.kejar.jauh ? W.kejar.pusat() : null }); };
$('#bBilik').onclick = () => PB?.togol();
$('#bAuto').onclick = () => { W.auto = !W.auto; $('#bAuto').classList.toggle('hidup', W.auto); if (W.auto) { ta = 0; nota('Kamera ikut agent secara automatik.'); } else ikut(null); }; $('#bRumah').onclick = () => pergi(UDARA());
let ta = 0;
// ---- zum licin ke papan, jam dan TV solat. Panel terbuka hanya selepas kamera sampai.
let zum = null; const tepat = (w, h, had = 1) => { const f = 2 * Math.tan(cam.fov * PI180 / 2); return Math.max(h / f, w / (f * cam.aspect)) * had; }, PI180 = Math.PI / 180;
function mulaZum(t, d, naik, tamat, ry = 0) { if (zum) return; W.auto = false; $('#bAuto').classList.remove('hidup'); if (W.kejar) ikut(null); hentiTerbang(); kw.enabled = false; document.body.classList.add('zum'); zum = { q: 0, t0: kw.target.clone(), p0: cam.position.clone(), t1: V(...t), p1: V(t[0] + Math.sin(ry) * d, t[1] + naik, t[2] + Math.cos(ry) * d), siap: tamat }; }
function balikZum() { if (!zum || zum.balik) return; zum.tutup?.(); zum.balik = 1; zum.tamat = 0; zum.q = 0; $('#bKeluar').hidden = true; $('#layarTV').classList.remove('nampak'); }
const zumPapan = () => mulaZum([2.62, 1.73, -7.9], tepat(3.1, 2, 1.06), .1, () => bukaPapan()), zumJam = () => mulaZum([2.75, 3.0, -7.9], tepat(2.7, 1.5, 1.1), -.05, () => { Set2.hlm('masa'); buka('set'); }), zumTV = (u = tvDekat() || W.pj.solat.tvUkur) => { mulaZum([u.x, u.y, u.z], tepat(u.w, u.h, 1.07), 0, () => { $('#bKeluar').hidden = false; }, u.ry || 0); if (zum) zum.tv = u; };
$('#bKeluar').onclick = balikZum; addEventListener('keydown', e => { if (e.key === 'Escape') { if (panelBuka) tutupPanel(); else balikZum(); } });
function majuZum(dt) { const z = zum; z.q = Math.min(1, z.q + dt / (z.balik ? .85 : 1.05)); const u = z.q, e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, k = z.balik ? 1 - e : e; kw.target.lerpVectors(z.t0, z.t1, k); cam.position.lerpVectors(z.p0, z.p1, k); cam.lookAt(kw.target); if (z.q === 1) { if (z.balik) { zum = null; kw.enabled = true; document.body.classList.remove('zum'); } else if (!z.tamat) { z.tamat = 1; z.siap(); } } TEMBUS.uFok.value.copy(kw.target); TEMBUS.uKam.value.copy(cam.position); TEMBUS.uJr.value += ((k > .3 ? 1.5 : 3.4) - TEMBUS.uJr.value) * Math.min(1, dt * 5); TEMBUS.uPtg.value += ((k > .3 ? 1 : 0) - TEMBUS.uPtg.value) * Math.min(1, dt * 5); }
// Smart Solat TV: skrin sistem pengguna dimuat bila kamera berada dekat mana-mana Smart Solat TV (masjid, ruang tetamu, pejabat laman web), dibuang bila jauh
const tvDekat = () => { if (zum?.tv) return zum.tv; const p = W.kejar ? W.kejar.pusat() : kw.target; if (!W.kejar && cam.position.distanceTo(kw.target) > 14) return null; let b = null, bd = 8.5; for (const u of W.tvSolat || []) { const d = Math.hypot(u.x - p.x, u.z - p.z) + Math.abs(u.y - p.y) * .8; if (d < bd) { bd = d; b = u; } } return b; }, diSolat = () => !!tvDekat(); let bt = 0;
function aturTV(dt) { const L = $('#layarTV'), u = Set2.tv(); bt -= dt; if (bt < 0) { bt = .3; const a = u && (diSolat() || W.agents.length) ? M.binaUrl(u) : ''; /* laman penuh kekal hidup di belakang supaya azannya berbunyi sendiri */ if ((L.dataset.u || '') !== a) { L.dataset.u = a; L.replaceChildren(); L.hidden = !a; if (a) { const f = document.createElement('iframe'); f.allow = 'autoplay; fullscreen'; f.referrerPolicy = 'no-referrer'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); f.title = 'Smart Solat TV'; f.src = a; L.append(f); } } } const n = !!(zum?.tamat && L.dataset.u && zum.tv); L.classList.toggle('nampak', n); if (n) { const q = zum.tv, cx = Math.cos(q.ry || 0) * q.w / 2, cz = -Math.sin(q.ry || 0) * q.w / 2; v1.set(q.x - cx, q.y + q.h / 2, q.z - cz).project(cam); v2.set(q.x + cx, q.y - q.h / 2, q.z + cz).project(cam); const x = (v1.x * .5 + .5) * innerWidth, y = (.5 - v1.y * .5) * innerHeight; L.style.transform = `translate(${x}px,${y}px) scale(${(v2.x - v1.x) * .5 * innerWidth / 1280},${(v1.y - v2.y) * .5 * innerHeight / 720})`; } }
// tapak kaki dan bunyi agent yang sedang diikut
const kaki = { left: 1, right: 1 };
function aturBunyi(dt) { const a = W.kejar; if (a && a.berjalan && !a.dalamKend) for (const s in kaki) { const n = a.badan.tulang[s + 'Foot']; n.getWorldPosition(v1); const y = (v1.y - a.pos.y) / a.badan.akar.scale.x - a.badan.kakiY; if (kaki[s] && y < .022) { kaki[s] = 0; bunyi.langkah(a.anak ? .5 : a.badan.kasutM[0]?.[0].visible === false ? .35 : 1, !!a.perjalanan || (a.w === W && (a.pos.x > 19.3 || a.pos.z > 17.7))); } else if (y > .05) kaki[s] = 1; } const P = W.pj.zon.istana.pancuran, air = (P.panas && (a ? a === P.guna : Math.hypot(kw.target.x - P.x, kw.target.z - P.z) < 4)) || (a && /wuduk|Basuh/.test(a.buat)); bunyi.terus('air', air && !W.dron?.masuk ? 1 : 0); const k = W.dron?.masuk ? null : a?.dalamKend; for (const j of ['kereta', 'motor']) bunyi.terus(j, k?.jenis === j && !a.jauh ? .8 : 0, k?.laju || 0); }
W.dengar = a => W.kejar ? W.kejar === a || Math.hypot(W.kejar.pos.x - a.pos.x, W.kejar.pos.z - a.pos.z) < 3.5 : Math.hypot(kw.target.x - a.pos.x, kw.target.z - a.pos.z) < 6 && cam.position.distanceTo(kw.target) < 14;
// Cip grafik tablet dan telefon kurang tepat membezakan jarak. Had dekat kamera dijauhkan ikut zoom supaya permukaan yang rapat tidak berebut (berkelip).
// Bila kamera tinggi, tiada apa di atas 30 m kecuali puncak menara, jadi ruang kosong itu dilangkau.
function aturNear() { const n = Math.max(.1, cam.position.distanceTo(kw.target) * .06, (cam.position.y - (Math.hypot(cam.position.x + 106, cam.position.z - 53) < 110 ? 72 : 30)) * .6), F = Math.max(7600, cam.position.distanceTo(kw.target) * 1.5 + 900); if (Math.abs(n - cam.near) > cam.near * .02 || Math.abs(F - cam.far) > 20) { cam.near = n; cam.far = F; cam.updateProjectionMatrix(); } }
const TEGAK = new T.Vector3(0, 1, 0);
function kamera(dt) {
  if (zum) { majuZum(dt); return; }
  if (W.auto) { ta -= dt; if (ta <= 0 && W.agents.length) { ta = 11; const c = W.agents.filter(a => a !== W.kejar); const p = c.find(a => a.belon) || pilih(c.length ? c : W.agents); ikut(p); W.auto = true; $('#bAuto').classList.add('hidup'); $('#kad').hidden = true; } }
  const a = W.kejar; if (a?.jauh) { } else if (a) { const p = a.pusat(); sasarR.set(p.x, a.pos.y + (a.badan.lena ? .55 : a.duduk ? .85 : 1) - (innerWidth < 760 && !$('#kad').hidden ? .55 : 0), p.z); const L = 1 - Math.exp(-dt * 3.2); GM.kejar(kw.target, sasarR, dt, a.dalamKend ? 7 : 5); camR.copy(cam.position).sub(kw.target); const j = camR.length(), mahu = a.dalamKend ? 12 : Math.min(j, innerWidth < 700 ? 6.2 : 5.6); camR.setLength(j + (mahu - j) * L); if (camR.y / mahu > .5) camR.y += (mahu * .4 - camR.y) * L * .7; cam.position.copy(kw.target).add(camR); }
  else if (terbang) majuTerbang(dt); else GM.pusing(dt, putar);
  kw.target.x = T.MathUtils.clamp(kw.target.x, -1500, 1500); kw.target.z = T.MathUtils.clamp(kw.target.z, -1500, 1750); { const h = terbang ? 150 : Math.hypot(kw.target.x + 106, kw.target.z - 53) < 48 || Math.hypot(kw.target.x - 74.7, kw.target.z - 83.95) < 13 || Math.hypot(kw.target.x - 74.7, kw.target.z - 137.95) < 13 ? 44 : kw.target.x > 112 && kw.target.x < 135 && kw.target.z < 160 ? 44 : kw.target.x < -245 || kw.target.x > 180 || kw.target.z < -83 || kw.target.z > 288 ? 150 : 12, y = kw.target.y; if (y < -.1) kw.target.y = -.1; else if (y > h) { const j = (h - y) * (1 - Math.exp(-dt * 4)); kw.target.y += j; cam.position.y += j; } }
  // boleh pusing satu bulatan penuh (360 darjah) pada semua jarak. Bila dekat, dinding yang menghalang dibuka.
  const dkt = cam.position.distanceTo(kw.target) < 12.5; kw.update(); GM.rekod(dt, !!a);
  const fk = TEMBUS.uFok.value; if (a) fk.set(sasarR.x, Math.max(a.pos.y + .75, sasarR.y), sasarR.z); else fk.copy(kw.target).setY(Math.max(.7, kw.target.y)); TEMBUS.uKam.value.copy(cam.position); TEMBUS.uJr.value += ((a ? 2.1 : 3.4) - TEMBUS.uJr.value) * Math.min(1, dt * 4); TEMBUS.uPtg.value += ((dkt ? 1 : 0) - TEMBUS.uPtg.value) * Math.min(1, dt * 4);
}

// ---- gelung utama
let akhir = 0, purata = 16.7, kira = 0, kd = 0, dtLicin = 1 / 60, bilFps = 0, masaFps = 0;
function setTahap(t) { tahap = t; const r = t === 3; lk.ao = !r; if (pr.shadowMap.enabled === r) { pr.shadowMap.enabled = !r; sc.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } saiz(); kira = 0; purata = 16.7; paparImej(); }
// orang yang masuk selepas office dibuka: shader dan bentuk disiapkan dahulu, kemudian baru dia muncul, seorang setiap giliran
// kerja di belakang tabir memberi laluan kepada tangan user: ia menunggu kamera berhenti (paling lama 0.7 saat) sebelum buat bahagian seterusnya
const tunggang = () => sedia && (LC.diam < 260 || jariAda || W.dron?.masuk || W.dron?.sibuk); let jariAda = 0; for (const [e, n] of [['pointerdown', 1], ['pointerup', 0], ['pointercancel', 0]]) addEventListener(e, () => { jariAda = n; }, { passive: true, capture: true });
const sebingkai = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), rehat = async () => { const t = performance.now(); if (!sedia) { if (t - tRehat > 40) { await new Promise(r => setTimeout(r)); tRehat = performance.now(); } return; } if (t - tRehat < 5) return; do await sebingkai(); while (tunggang() && performance.now() - t < 90); tRehat = performance.now(); }; let latar = 0, tRehat = 0; const PL = new PanasLatar(pr);
W.siapkan = async o => { if (!sedia) return; await siapShader(pr, o, cam, sc); await rehat(); if (!o.userData.sama) { o.visible = false; sc.add(o); await panaskan(pr, sc, cam, [o]); o.visible = true; } await rehat(); };
function paparImej() { document.querySelectorAll('#imej button').forEach(b => b.classList.toggle('pilih', b.dataset.t === String(mod))); $('#imejKini').textContent = `Sekarang ${TAHAP[tahap][0]} (${pr.domElement.width} × ${pr.domElement.height})`; }
document.querySelectorAll('#imej button').forEach(b => b.onclick = () => { mod = b.dataset.t === 'auto' ? 'auto' : +b.dataset.t; SS('imej', mod); if (mod === 'auto') { SS('tahap', null); ukur(); } else setTahap(mod); });
// uji kad grafik: lukis beberapa bingkai penuh dan paksa GPU siapkan, pilih imej paling tajam yang masih muat 60fps
function ukur() {
  if (mod !== 'auto') { setTahap(mod); return; } const ingat = LS('tahap'); if (ingat != null) { setTahap(ingat); return; }
  const g = pr.getContext(), px = new Uint8Array(4), lukis = () => { const t = performance.now(); maju(1 / 60); lk.lukis(sc, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; };
  const akhirT = ringan ? 2 : 3; for (let t = ringan ? 1 : 0; t <= akhirT; t++) { setTahap(t); lukis(); if (lukis() > 45) { if (t === akhirT) break; if (t < 2) t = 1; continue; } const m = [0, 0, 0, 0, 0].map(lukis).sort((a, b) => a - b)[2]; if (m < 12.5 || t === 3) break; }
}
// rumah drone: tertutup sentiasa. Buka bila menara itu diklik, tutup balik bila pop-up dipangkah atau kamera beredar
let klikMenara = -1, tMenara = 0;
let droneTuju = -1; function aturRumahDrone(dt) { { const q = PB ? PB.menara : -1; if (q !== droneTuju) { droneTuju = q; if (q >= 0 && W.dron && !uji && !W.dron.d && !W.dron.sibuk && navigator.onLine) W.dron.sediakan(q).catch(() => {}); } } /* pop-up menara dibuka: drone itu terus disiapkan, jadi butang Terbang tidak perlu menunggu */ const M = W.pj.bandar.istana.luar.menara, a = W.dron?.sibuk ? W.dron.akan : W.dron?.d ? -1 : PB ? PB.menara : -1, m = MENARA[a]; if (m && (W.dron?.sibuk || Math.hypot(cam.position.x - m.x, cam.position.z - m.z) < 95)) { klikMenara = a; tMenara = 2.5; } else if (klikMenara >= 0 && (W.dron?.d || (tMenara -= dt) < 0)) klikMenara = -1; M.tuju = klikMenara; }
function maju(dt) { detikKain(dt); { const G = aturGerbang(W, dahSolat, dt), I = W.pj.bandar.istana; W.pj.siang = I.bukaSiang = G.siang; I.bukaUtama = G.utama; I.bukaGapura ??= p => p.x === GH.x ? PINTU_G.depan : p.x === GK.x ? PINTU_G.belakang : PINTU_G.siang; } majuPintuSiang(dt, W.pj.siang, W.pj.orang); W.orangLuar = W.pengawal ? [...W.agents, ...W.pengawal, ...(W.juruteknik || []), ...(W.pelawat || []).filter(a => a.keluarRumah)] : W.agents; W.pj.orang = W.orangLuar.map(a => a.pos); aturRumahDrone(dt); W.pj.bandar.istana.luar.menara.maju(dt, cam.position); W.majuPengawal?.(dt, cam, ringan ? 90 : 150); W.majuJuruteknik?.(dt, cam, ringan ? 90 : 150); W.majuPelawat?.(dt, cam, ringan ? 80 : 140); W.pj.kenderaan = W.agents.filter(a => a.kend).map(a => a.kend).concat(W.motorAsrama || []); W.pj.kenderaan.orang = W.pj.orang; W.pj.maju(dt); W.sisi[0]?.next(dt).done && W.sisi.shift(); for (const z of W.zonDuduk || [W.pj]) for (const q of ['meja', 'makan', 'tetamu', 'berkerusi', 'tamu']) if (Object.hasOwn(z, q)) for (const t of z[q]) if (t.kembali && !t.guna) { const k = t.kerusi.position; t.kerusi.rotation.y += Math.atan2(Math.sin(t.yaw - t.kerusi.rotation.y), Math.cos(t.yaw - t.kerusi.rotation.y)) * Math.min(1, dt * 3); k.x += (t.x - k.x) * Math.min(1, dt * 2); k.z += (t.z - k.z) * Math.min(1, dt * 2); if (Math.abs(k.x - t.x) + Math.abs(k.z - t.z) < .004) t.kembali = 0; } for (const a of [...W.agents]) { try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; } } aturMesej(dt); aturSolat(dt); aturJumpa(dt); buangPergi(); W.luarM?.maju(dt, W.luar); for (const c of W.anak) if (c.tempat.muka) { const t = c.tempat; t.t += dt; t.muka.position.y = Math.sin(t.t * 1.6) * .004; t.g.rotation.z = (t.ayun || 0) * .03; } ta2 -= dt; if (ta2 < 0) { ta2 = 600; aturKeluarga(); M.kemasApi(); } }
let ta2 = 8;
function bingkai(t) {
  requestAnimationFrame(bingkai); if (uji && !W.ujiGelung || !sedia) return; const ms = t - akhir; akhir = t; if (ms <= 0) return;
  // masa dilicinkan supaya langkah kaki tak tersentak bila satu bingkai lewat sedikit
  const mentah = Math.min(.05, ms / 1000); dtLicin += (mentah - dtLicin) * (Math.abs(mentah - dtLicin) > .012 ? .5 : .12); const dt = W.dron ? W.dron.dt(dtLicin) : dtLicin;
  maju(dt); const naikDrone = W.dron?.masuk; if (naikDrone) { TEMBUS.uPtg.value = 0; TEMBUS.uKam.value.copy(cam.position); TEMBUS.uFok.value.copy(W.dron.pusat); } else { kamera(dt); aturNear(); } { const f = naikDrone ? W.dron.pusat : W.kejar ? sasarR : kw.target; W.pj.ikutBayang(f, naikDrone ? Math.max(190, cam.position.y * 2.2) : cam.position.distanceTo(f), LC.diam > 120 ? 1 : 0); /* bayang bandar kekal penuh semasa terbang */ W.pj.paparZon(cam, f, dt, W.kejar ? 1 : 0); } aturTV(dt); aturBunyi(dt); PB?.maju(dt); W.dron ? W.dron.lukis() : lukisSemua(); if (W.keadaan === 'live' && diPC) lapor(dt, W, pr, sc, jawatan); W.belon.maju(dt, papar); kd += dt; if (kd > .4) { kd = 0; isiKad(); }
  bilFps++; masaFps += ms; if (masaFps > 1000) { $('#fps').textContent = Math.round(bilFps * 1000 / masaFps) + ' fps'; bilFps = masaFps = 0; }
  aturLicin(ms, naikDrone);
  if (PL.langkah(ringan ? 3 : 4)) kira = 0; if (ms < 200 && !sedangMuat && !latar && !W.dron?.d) { purata += (ms - purata) * .03; if (++kira > 240 && purata > 18.6 && mod === 'auto' && tahap < (ringan ? 2 : 3)) { setTahap(tahap + 1); SS('tahap', tahap); } }
}
// Kelancaran semasa kamera bergerak: jika kad grafik tak sempat, imej dilukis kecil sedikit HANYA ketika kamera bergerak, dan tajam penuh semula sebaik kamera berhenti.
// Pilihan imej user (4K) tidak berubah. Bayang dari jauh dikira jarang sahaja kerana tidak kelihatan bergerak.
const LC = { k: 1, pu: 16.7, n: 0, diam: 0, asas: 0, rehat: 0, p: new T.Vector3(), q: new T.Quaternion(), kg: +(sessionStorage.hqLaju || 0) || 0, kd: 1, nd: 0, gerak: 0 };
// had paling kecil di tablet dan telefon: tidak pernah kurang daripada 1.5 piksel setiap titik skrin, kemudian ditajamkan, jadi gambar tidak pecah
const lantaiK = () => Math.min(.85, Math.max(.6, 1.5 / had));
// Semasa bergerak imej tidak dilukis lebih padat daripada skrin itu sendiri, dan tahap yang didapati lancar diingat, jadi bingkai pertama zoom pun terus licin.
function aturLicin(ms, drone) {
  const g = LC.p.distanceToSquared(cam.position) > 1e-7 || LC.q.angleTo(cam.quaternion) > 1e-5, asli = Math.min(1, (devicePixelRatio || 1) / had), had1 = ringan ? lantaiK() : Math.max(.4, asli * .58); LC.p.copy(cam.position); LC.q.copy(cam.quaternion); LC.diam = g ? 0 : LC.diam + ms;
  if (LC.diam > 260 || !lk.ao) { // kamera diam: tajam penuh. Peranti ringan yang tidak sempat langsung turun sedikit sahaja, supaya sentuhan seterusnya terus dijawab
    if (ringan && lk.ao) { if (LC.diam > 700 && ms < 400) { LC.pd = (LC.pd || 30) + (ms - (LC.pd || 30)) * .06; if (LC.pd > 40 && ++LC.nd > 24 && LC.kd > had1) { LC.kd = Math.max(had1, LC.kd * .9); LC.nd = 0; } } LC.k = lk.k = LC.kd; } else LC.k = lk.k = 1; LC.n = 0; LC.gerak = 0; LC.pu = 16.7; return; }
  if (!LC.kg || LC.kg > asli) LC.kg = ringan ? Math.max(had1, Math.min(1, Math.sqrt(2.4e6 / (pr.domElement.width * pr.domElement.height)))) : asli; if (!LC.gerak && g) { LC.gerak = 1; LC.k = LC.kg; LC.n = 0; } lk.k = LC.k; if (!g || ms > 160) return; LC.pu += (ms - LC.pu) * .16; LC.n++;
  if (LC.rehat > 0) { LC.rehat -= ms; return; } const L0 = LC.k; if (LC.pu > 19.5 && LC.n > 9 && LC.k > had1) { LC.lama = LC.pu; LC.k = Math.max(had1, LC.k * Math.max(.78, Math.min(.94, Math.sqrt(16.7 / LC.pu)))); } else if (LC.pu > 19.5 && LC.k <= had1 && LC.n > 90 && LC.asas && LC.pu > LC.asas * .92) { LC.k = asli; LC.rehat = 30000; } else if (LC.pu < 17.3 && LC.n > 150 && LC.k < asli) LC.k = Math.min(asli, LC.k * 1.06); if (LC.k !== L0) { if (L0 === asli) LC.asas = LC.pu; LC.n = 0; LC.kg = lk.k = LC.k; try { sessionStorage.hqLaju = LC.k.toFixed(3); } catch { } }
}
// enjin lukisan jimat (jimat.js): bayang tersimpan, benda berulang digabung, bentuk ringan untuk yang jauh
function pasangJimat() {
  const pj = W.pj, by = pj.bayang = new Bayang(pr, pj.matahari, { ringan, segera: uji ? 1 : 0 }); by.arah.copy(pj.arahS); const j = W.jm = new Jimat(sc, { ringan }); j.segera = uji ? 1 : 0; j.zon = Object.values(pj.zon); lk.sebelum = c => { j.kota = pj.bandar.kota?.g; j.lukis(c, innerHeight); };
  for (const q of pj.tumbuhan.userData.jenis.values()) j.tabur(new Taburan(pj.tumbuhan, q, { kecil: ringan ? 750 : 1100, dekat: ringan ? 60 : 110 })); for (const z of Object.values(pj.zon)) j.dalam.push({ ...z.ruang, y: z.kotakZ.y }); j.dalam.push({ x1: -20.6, x2: 19.4, z1: -8.4, z2: 17.8, y: 4.2 }); if (!uji || /matriks/.test(location.search)) pasangMatriks(sc);
}
let sedia = false;
let sudah = 0, jumlah = 5; function kemajuan() { sudah++; $('#bar i').style.width = Math.min(98, 70 + sudah / jumlah * 26) + '%';  }

// ---- panel & tetapan
let panelBuka = null; const tirai = $('#tirai');
function tutupPanel() { const p = panelBuka; if (!p) return; panelBuka = null; p.classList.add('tutupan'); p.classList.remove('buka'); tirai.classList.remove('buka'); setTimeout(() => { if (panelBuka !== p) { p.hidden = true; p.classList.remove('tutupan'); } if (!panelBuka) tirai.hidden = true; }, 300); balikZum(); }
const buka = id => { const x = $('#' + id), helai = x.classList.contains('lembaran'); for (const p of document.querySelectorAll('.panel')) p.hidden = p.id !== id || !p.hidden; if (panelBuka && panelBuka !== x) { panelBuka.hidden = true; panelBuka.classList.remove('buka'); panelBuka = null; } if (!helai) { tirai.hidden = true; tirai.classList.remove('buka'); return; } if (panelBuka === x) { tutupPanel(); return; } panelBuka = x; x.hidden = tirai.hidden = false; x.classList.remove('tutupan'); x.offsetWidth; x.classList.add('buka'); tirai.classList.add('buka'); }; tirai.onclick = tutupPanel;
const bukaPapan = () => { lukisPapan(); buka('panelLog'); $('#bLog').classList.remove('baru'); }; $('#bLog').onclick = () => { if (zum) return; zumPapan(); };
const paparSuara = () => { $('#bSuara').classList.toggle('hidup', W.suara.hidup); $('#bSuara').setAttribute('aria-pressed', W.suara.hidup); }; paparSuara(); $('#bSuara').onclick = () => { const h = W.suara.togol(); paparSuara(); nota(!W.suara.ada ? 'Pelayar ini tiada enjin suara.' : !h ? 'Suara ditutup.' : W.suara.melayu ? 'Suara dibuka. Agent sebut mesej sebenar dari channel.' : 'Suara dibuka, tapi peranti ini tiada suara Melayu. Buka aplikasi ini dalam Microsoft Edge untuk dapat suara Melayu percuma.', 5500); if (h && W.suara.ada) W.suara.sebut({ nama: 'Genius', lelaki: false }, 'Suara dibuka.'); }; $('#bSet').onclick = () => { Set2.hlm('utama'); buka('set'); }; $('#status').onclick = () => { Set2.hlm('openbot'); buka('set'); }; let watakBaru = ''; $('#bTambah').onclick = () => { watakBaru = ''; lukisWatak($('#watakBaru'), '', m => watakBaru = m); buka('panelTambah'); }; document.querySelectorAll('.tutup').forEach(b => b.onclick = () => { const p = b.closest('.panel'); if (p) p.hidden = true; else tutupPanel(); });
const watakRumah = (k, kini, lelaki, cb) => { lukisWatak(k, kini, m => m && cb(m)); [...k.children].forEach((x, i) => { const m = Object.keys(PILIHAN)[i - 1]; x.hidden = !m || (m in KOPIAH || LELAKI.has(m)) !== lelaki; }); };
// drone di menara: SDK dan modelnya hanya dimuat bila tekan Terbang
const lihatMenara = i => { const m = MENARA[i]; if (m.air) return pergi([m.nama, [m.x - 17, 11, m.z + 17], [m.x, 1.4, m.z], 1]); if (m.besar) return pergi([m.nama, [m.x - 22, 43, m.z + (m.z > 110 ? 14 : -14)], [m.x, 31, m.z], 1]); pergi(['Menara drone ' + (i + 1), [m.x - 9.5, 37.5, m.z - 5.5], [m.x + 1, 32, m.z], 1]); }, DR = { get menara() { return W.pj?.bandar.istana.luar.menara; }, terap: () => W.dron?.terap(), cari: id => W.dron ? W.dron.cari(id) : Promise.reject(Error("Office masih dimuat. Cuba sekejap lagi.")), sediakan: i => { W.dron?.sediakan(i).catch(() => { }); }, terbang: i => { if (panelBuka) tutupPanel(); W.dron?.terbang(i); } };
Set2.pasang({ drone: DR, beritaKerja, live: () => W.live, papar: () => paparAwan(), imej: () => TAHAP[tahap][0], watak: watakRumah, keluarga: () => aturKeluarga(), agent: () => W.agents.filter(a => !a.pergi && !a.anak && !a.laman), stafLaman: () => W.agents.filter(a => a.laman), jawatan, setNama, KEND, ingatKend, tukarKend, lapor: LAPOR, laporHidup, setLapor, tv: () => { bt = 0; }, nota });
// Kunci diisi sekali di PC yang ada OpenBot. Program di PC itu menyimpannya dan menghantar mesej ke Firebase untuk semua peranti.
$('#borangKunci').onsubmit = async e => {
  e.preventDefault(); const k = $('#iKunci'), r = $('#hasil'), b = e.target.querySelector('button'); r.className = ''; r.textContent = 'Menguji…'; b.disabled = true;
  try { const j = await data.simpan(Sambungan.urai($('#iUrl').value, k.value)); kekalkan(); k.value = ''; $('#iUrl').value = ''; r.className = 'ok'; r.textContent = j.tutup ? 'Dah disimpan. OpenBot tak menjawab sekarang, dan ia bersambung sendiri bila OpenBot dibuka.' : 'Siap. Semua peranti tersambung ke ' + j.channel + ' dalam beberapa saat.'; }
  catch (x) { r.className = 'ralat'; r.textContent = x.message + (data.ada ? ' Sambungan yang ada tak berubah.' : ''); } b.disabled = false;
};
let adaDulu; function paparKunci() {
  const a = data.ada, s = W.keadaan, t = s === 'tolak', pasang = diPC && (data.pc === 'tiada' || data.pc === 'lama') && s !== 'live', n = a + '' + t;
  $('#rOpen').textContent = { live: 'Tersambung', lama: 'OpenBot tutup', pctutup: 'PC tutup', tolak: 'Ditolak', tiada: 'Belum' }[s] || 'Menyambung…'; $('#pcPasang').hidden = !pasang; $('#pandu').hidden = $('#tukar').hidden = !diPC || data.pc !== 'ok'; $('#bukanPC').hidden = diPC;
  $('#pcPasang b').textContent = data.pc === 'lama' ? 'Kemas kini program PC sekali sahaja' : 'Pasang program PC sekali sahaja'; $('#tukar summary').textContent = a ? 'Tukar alamat dan kunci' : 'Isi alamat dan kunci'; if (adaDulu !== n && s && s !== 'sambung') { adaDulu = n; $('#tukar').open = !a || t; $('#pandu').open = !a; }
}
$('#bSalin').onclick = async () => { try { await navigator.clipboard.writeText($('#arahanPC').textContent); nota('Dah disalin. Tampal dalam PowerShell.'); } catch { getSelection().selectAllChildren($('#arahanPC')); } };
paparKunci(); if (LS('kunci') || LS('solatApi')?.url) kekalkan();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { data.semak(); data.kira(); } });
$('#borangTambah').onsubmit = e => { e.preventDefault(); const n = $('#iNama').value.trim().slice(0, 24), t = $('#iTugas').value.trim().slice(0, 50); if (!n) return; if (W.agents.some(a => a.nama.toLowerCase() === n.toLowerCase())) { nota('Nama itu dah ada dalam pejabat.'); return; } if (watakBaru) simpanWatak(n, watakBaru); const L = LS('tambah') || []; L.push({ id: 'sendiri-' + Date.now(), nama: n, tugas: t }); SS('tambah', L); e.target.reset(); $('#panelTambah').hidden = true; if (W.live) nota('Pejabat sekarang ikut ahli channel. Tambah agent ini dalam OpenBot untuk dia masuk.', 6000); else { senarai(tempatan()); nota(n + ' sedang masuk pejabat!'); } };

// ---- pasang & kemas kini sendiri
let pasang; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; $('#bPasang').hidden = false; }); addEventListener('appinstalled', () => { $('#bPasang').hidden = true; nota('Aplikasi dah dipasang!'); });
const sendiri = matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (!sendiri) $('#bPasang').hidden = false;
$('#bPasang').onclick = async () => { if (pasang) { pasang.prompt(); await pasang.userChoice; pasang = null; } else buka('panelPasang'); };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
// telefon/tablet yang kehabisan memori grafik: buka semula terus di tempat yang sama, paling banyak tiga kali dalam lima minit
kv.addEventListener('webglcontextlost', e => { e.preventDefault(); const L = (LS('hilang') || []).filter(t => Date.now() - t < 3e5); if (L.length >= 3) return nota('Memori peranti penuh. Tutup aplikasi lain, kemudian buka semula.', 20000); SS('hilang', [...L, Date.now()]); setTimeout(() => location.reload(), document.hidden ? 0 : 400); });
let versi; const semak = async () => { try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; if (versi === 0) return; if (versi && v !== versi) { if (document.activeElement?.matches('input') || !$('#set').hidden || W.dron?.d) return; versi = 0; setTimeout(() => { SS('tahap', null); location.reload(); }, 9000); } versi = v; } catch { } }; semak(); setInterval(semak, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { akhir = performance.now(); semak(); } });

// ---- segerak: apa yang berubah di peranti lain dipakai terus, tanpa muat semula
let tunggak = [];
function beritaKerja() { nota(kerja().semua ? 'Semua staf dipanggil masuk kerja sekarang.' : waktuPejabat() ? 'Staf bekerja ikut waktu pejabat.' : (hariKerja() ? 'Luar waktu pejabat' : 'Hari cuti') + ', staf balik ke asrama.', 6000); PB?.suis(); }
function terapAwan(K) {
  if (!sedia) { tunggak.push(...K); return; } const ada = (...k) => k.some(x => K.includes(x)), org = W.agents.filter(a => !a.pergi && !a.rumah);
  if (ada('masa')) M.muatMasa(); if (ada('drone')) W.dron?.terap(); if (ada('kerja')) { segarKerja(); beritaKerja(); } if (ada('panggil')) aturPanggil(); PB?.suis(); if (ada('solatApi')) { M.lupaApi(); M.kemasApi(true); bt = 0; } 
  if (ada('tambah') && !W.live) senarai(tempatan()); if (ada('watak')) for (const a of org) if (rupaDia(a).model !== a.model) tukarWatak(a); if (ada('bos')) aturKeluarga();
  if (ada('label', 'jawatan')) { org.forEach(pasangLabel); lukisPapan(); papanTulis(); } if (ada('laman')) { tulisLaman(); semakSemua(); } if (ada('izin')) { aturIzin(); if (W.kejar) lukisAksi(W.kejar); } if (ada('jantina')) W.agents.forEach(bacaSuara); if (ada('kend')) for (const a of W.agents) if (!a.anak && ingatKend(a) && ingatKend(a) !== a.kend?.model) pakaiKend(a, ingatKend(a));
  lukisSenarai(); if (W.kejar && $('#ubahNama').hidden && $('#pilihWatak').hidden) { $('#kad .nama').textContent = W.kejar.label || W.kejar.nama; $('#kad .tugas').textContent = jawatan(W.kejar); lukisJns(W.kejar); } Set2.segarHlm();
}
function paparAwan() {
  const a = Segerak.AWAN, p = $('#pMasa'); $('#rAkaun').textContent = a.ralat ? 'Tertangguh' : a.masa ? 'Sama' : 'Menyegerak…'; p.className = a.ralat ? 'ralat' : 'ok'; p.textContent = a.ralat || (a.masa ? 'Peranti ini dah sama dengan yang lain. Kali terakhir disegerak ' + new Date(a.masa).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' }) + '.' : 'Menyegerak…');
  paparKunci();
}
if (!navigator.webdriver && !uji || localStorage.emu === '1') Segerak.mula({ papar: paparAwan, terap: terapAwan, langsung: o => data.terima(o) }); else paparAwan();

// yang kelihatan pada bukaan pertama sahaja; selebihnya disiapkan di belakang
const tampak = kota => { cam.updateMatrixWorld(); frA.setFromProjectionMatrix(mA.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const L = []; sc.updateMatrixWorld(); sc.traverseVisible(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && (!o.frustumCulled || frA.intersectsObject(o))) L.push(o); }); kota?.g.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) L.push(o); }); return { traverse: f => L.forEach(f), traverseVisible() { } }; }, tanda = n => { (W.masaBuka ??= {})[n] = Math.round(performance.now()); if (location.port) console.debug('T', n, W.masaBuka[n]); };
(async () => {
  // fail orang yang mula-mula kelihatan diminta sebelum bangunan dibina, jadi internet dan pemproses bekerja serentak
  const L = LS('ahli') || tempatan(), failW = r => aset(`${r.fail || r.model}.vrm`), tb = tetapBos(), awal = [...L.filter(d => !perananRumah(d.nama)).map(d => failW(rupa(d.nama))), ...(tb.hidup ? [tb.watak || 'lelaki-hakim', tb.isteri && (tb.watakIsteri || 'muslimah-salwani')].filter(k => k && PILIHAN[k]).map(k => failW(rupaWatak(k))) : [])];
  for (const u of new Set(awal)) muatDulu(u).catch(() => { }); const gerak = muatGerak(aset('gerak.json')), tunggu = t => new Promise(r => setTimeout(r, t)), bar = x => { $('#bar i').style.width = x + '%'; };
  try { await Promise.race([Promise.all([document.fonts.load('60px Bangers'), document.fonts.load('800 60px Montserrat'), document.fonts.load('700 40px "Comic Neue"')]), tunggu(4000)]); } catch { } bar(12); tanda('fon'); await rehat();
  tetapHalus(ringan ? 0 : 1); const foto = Promise.all([muatLangit(), muatDaun(ringan)]).catch(() => 0), tekstur = muatTekstur(ringan).catch(() => 0), kereta = (async () => { for (let i = 0; i < 5; i++) try { return await siapJauh(); } catch { await tunggu(700); } })(); foto.then(() => W.pj?.lukisLangit()); if (uji) await Promise.all([foto, tekstur]); await kereta;
  W.pj = new Pejabat(sc); pasangJimat(); tanda('pejabat'); bar(45); await rehat(); tanda('rehat'); W.luarM = binaLuar(W.pj); W.peta = new Peta(W.pj); binaDunia(); siapPanel(); bar(58); tanda('dunia');
  const bandarLuas = async () => { try { const k = W.pj.bandar.pasangKota(binaKota(W.pj.bandar.g, { ringan })); for (const _ of k.bina(kw.target)) if (!uji) await rehat(); binaPantai(k, { ringan }); if (!uji) await rehat(); for (const _ of binaTeluk(k, { ringan })) if (!uji) await rehat(); const l = binaKotaLuas(k, { ringan }); k.luas = l; if (W.pj.bandar.skrg) k.suasana(W.pj.bandar.skrg); for (const _ of l.bina()) if (!uji) await rehat(); W.pj.bandar.istana.luar.lalu.jauh = l.kend; tanda('bandar'); } catch (e) { console.warn('Bandar gagal dibina', e); } };
  if (!uji) { await bandarLuas(); bar(64); } if (!uji) pr.debug.checkShaderErrors = false; await Promise.all([gerak, uji ? 0 : siapShader(pr, tampak(W.pj.bandar.kota), cam, sc)]); tanda('shader'); bar(70); requestAnimationFrame(bingkai);
  jumlah = L.length; const orang = (async () => { await senarai(L, true); await aturKeluarga(); })(); await (uji ? orang : Promise.race([orang, tunggu(3500)]));
  const staf = async () => { if (!(uji && /tanpastaf/.test(location.search))) await tambahStafLaman().catch(e => console.warn('Staf laman web gagal dimuat', e)); }, dron = async () => { try { await W.pj.bandar.istana.luar.menara.muat(); W.dron = binaDron({ W, sc, cam, kw, pr, lukis: lukisSemua, nota, ringan, mula: lihatMenara, audio: () => bunyi.buka(), panas: async L => { L.forEach(o => PL.tambah(o)); const t = performance.now(); while ((PL.g.length || PL.x.length) && performance.now() - t < 1500) await sebingkai(); }, bila: m => { if (m) { PB?.tutup(); ikut(null); W.auto = false; hentiTerbang(); W.pj.luarSaja = true; } else saiz(); } }); } catch (e) { console.warn('Drone di menara gagal dimuat', e); } }, luar = async () => { try { await binaJuruteknik(W, sc); } catch (e) { console.warn('Juruteknik gagal dimuat', e); } try { binaMotorAsrama(W, sc, binaKend); } catch (e) { console.warn('Motor asrama gagal dibina', e); } try { await binaPengawal(W, sc, ringan ? 5 : 7); } catch (e) { console.warn('Pengawal gagal dimuat', e); } try { await binaPelawat(W, sc, ringan ? 4 : 10, m => rupaWatak(m).op); } catch (e) { console.warn('Pelawat gagal dimuat', e); } };
  if (uji) { await muatDalam(); if (!/tanpakota/.test(location.search)) await bandarLuas(); await staf(); await dron(); await luar(); setTahap(2); if (/[?&]panas/.test(location.search)) await panaskan(pr, sc, cam, sc.children.filter(o => !o.isLight && !o.userData.sama)); } else { ukur(); tanda('ukur'); }
  bar(100); sedia = true; akhir = performance.now(); $('#muat').classList.add('siap'); data.mula(); if (tunggak.length) { const K = tunggak; tunggak = []; terapAwan(K); }
  // selebihnya masuk di belakang, seorang demi seorang, semasa office dah boleh digunakan
  if (!uji) { latar = 1; orang.then(async () => { tanda('orang'); const habis = async g => { for (const x of g) { if (x?.isObject3D) PL.tambah(x); await rehat(); } }; await habis(lukisTangguh()); const lod = () => W.jm.binaLod(rehat, g => PL.g.push(g)).catch(e => console.warn('lod', e)), awal = ringan ? lod() : null; PL.tambah(sc); muatDalam(); const dr = dron(), lr = luar(); await shaderBelakang(pr, sc, cam, rehat); await Promise.all([dr, lr]); await staf(); await awal; await habis(W.pj.bandar.kota?.siapDekat() || []); W.jm.imbas(performance.now()); await lod(); await W.dron?.sediaAwal?.(rehat); }).catch(e => console.warn(e)).finally(() => { latar = 0; window.penuh = true; tanda('penuh'); const lg = () => setTimeout(() => PL.g.length || PL.x.length ? lg() : window.lepas = lepasGambar(pr, sc), 9000); lg(); }); }
  window.masaBuka = W.masaBuka;
  setInterval(() => { if (W.live) SS('ahli', W.agents.filter(a => !a.rumah && !a.laman).map(({ id, nama, tugas }) => ({ id, nama, tugas }))); }, 15000);
  if (!waktuPejabat()) nota((hariKerja() ? 'Luar waktu pejabat' : 'Hari cuti') + '. Staf semua di asrama. Nak panggil kerja, hidupkan suis dalam Tetapan > Hari kerja.', 9000);
  window.siap = true;
})().catch(e => { console.error(e); $('#muat p').textContent = 'Pejabat gagal dibuka: ' + e.message + '. Cuba muat semula.'; });
if (uji) window.HK = HK; if (uji) window.HQ = { KJ: { naikKereta, turunKereta, dudukKereta, JAUH }, SK, KM, PINTU_G, BATAS, ARAS, PINTU, SIKAP, binaKend, KEND, tukarKend, jawatan, setNama, tulisLaporan, gambarLaporan, bilikDi, pr, sc, W, tukarWatak, simpanWatak, pergi, get PB() { return PB; }, BANGUNAN, TEMBUS, waktuKini, T, cam, kw, maju, mulaTemu, senarai, data, log, ASAL, catat, giliran, lk, render() { aturNear(); W.pj.ikutBayang(kw.target, cam.position.distanceTo(kw.target)); W.pj.paparZon(cam, kw.target); lukisSemua(); W.belon.maju(0, papar); }, langkah(s, dt = 1 / 30) { for (let t = 0; t < s; t += dt) { maju(dt); W.belon.maju(dt, papar); } }, ikut, M, aturKeluarga, simpanBos, tetapBos, zumTV, zumJam, zumPapan, majuZum, aturTV, get zum() { return zum; }, balikZum, aturNear, buka, set: Set2, suruh, lihat(p, t) { kw.target.set(...t); cam.position.set(...p); kw.update(); }, kamera };
