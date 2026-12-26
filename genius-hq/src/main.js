import { SIKAP } from './solat.js';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { muatGerak, Watak, detikKain } from './rangka.js';
import { Pejabat, TEMBUS } from './pejabat.js';
import * as M from './masa.js';
import { waktuKini, waktuDepan, kini, teksJam } from './masa.js';
import { tetapBos, simpanBos, anakBos, tinggiUmur, binaTempatAnak } from './keluarga.js';
import { KEND, MOTOR, binaKend } from './bengkel.js';
import { binaLuar } from './luar.js';
import { Bunyi } from './bunyi.js';
import * as Set2 from './tetapan.js';
import { lapor, LAPOR, laporHidup, setLapor, tulisLaporan, gambarLaporan, bilikDi } from './laporan.js';
import { Agent, Peta } from './hidup.js';
import { Belon, pilih } from './dialog.js';
import * as Segerak from './segerak.js';
import { Sambungan, ASAL, LS, SS, kekalkan, duaKali } from './data.js';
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
const LELAKI = new Set(['rompi', 'hud', 'lelaki-langit', 'lelaki-serban', 'lelaki-kafiyeh', 'lelaki-jubah', 'lelaki-ridak']);
// watak lelaki Muslim: berkopiah. Yang bertudung dan berkopiah sahaja solat; watak lain tidak.
const KOPIAH = { 'lelaki-serban': ['Hamzah', 'lelaki-serban', {}], 'lelaki-kafiyeh': ['Zayn', 'lelaki-kafiyeh', {}], 'lelaki-jubah': ['Faris', 'lelaki-jubah', {}], 'lelaki-ridak': ['Idris', 'lelaki-ridak', {}], 'lelaki-adam': ['Adam', 'rompi', { kopiah: '#ffffff', warna: { rambut: '#5b4a48' } }], 'lelaki-hakim': ['Hakim', 'hud', { kopiah: '#2b2a36', warna: { baju: '#cfe9dc', rambut: '#6a5a58' } }] };
const PILIHAN = { ...MUSLIMAH, ...KOPIAH, ...BIASA }, JANTAN = { ...KOPIAH, ...BIASA }, rupaWatak = (m, warna) => JANTAN[m] ? { model: m, fail: JANTAN[m][1], op: JANTAN[m][2], warna } : { model: m, op: { stokin: MUSLIMAH[m]?.[1] }, warna }, rupaDia = a => a.rumah ? rupaWatak(a.watak, a.warna) : rupa(a.nama);
const LAIN = [['hijau', { stokin: '#5a4a3c' }], ['hud', { warna: { baju: '#ffc3cf' } }], ['putih', { stokin: '#2f3a5c', warna: { baju: '#c9d8ff' } }], ['rompi', { warna: { baju: '#c8a0ff', rambut: '#8a7bb5' } }], ['hud', { warna: { baju: '#c6f0cf' } }], ['manis', { stokin: '#5b4a6e', warna: { rambut: '#ffc9a8' } }], ['putih', { stokin: '#4a3354', warna: { baju: '#e3c8ff' } }], ['malam', { stokin: '#2a2140', warna: { rambut: '#b59cff' } }]];
const cincang = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
const rupaAsal = n => { const k = n.trim().toLowerCase(), a = RUPA[k] || (/thalhah/.test(k) ? RUPA.thalhah : null); if (a) return { model: a[0], warna: a[1], op: a[2] || {} }; const h = cincang(n), l = LAIN[h % LAIN.length], w = WARNA[(h >>> 5) % WARNA.length], M = Object.keys(MUSLIMAH).slice(1); if (/muslimah|ustazah/.test(k)) { const m = M[h % 5]; return { model: m, warna: w, op: { stokin: MUSLIMAH[m][1] } }; } return { model: l[0], warna: w, op: l[1] }; };
const rupa = n => { const r = rupaAsal(n), m = (LS('watak') || {})[n.trim().toLowerCase()]; return JANTAN[m] ? { ...r, model: m, fail: JANTAN[m][1], op: JANTAN[m][2] } : MUSLIMAH[m] ? { ...r, model: m, op: { stokin: MUSLIMAH[m][1] } } : r; }, jantan = r => LELAKI.has(r.fail || r.model);

// ---- paparan
const kv = $('#kanvas'), pr = new T.WebGLRenderer({ canvas: kv, antialias: true, powerPreference: 'high-performance' });
// tahap imej: 4K -> 2K -> 1080p. Kelancaran 60fps sentiasa diutamakan.
const TAHAP = [['4K', 3840], ['2K', 2560], ['1080p', 1920], ['Ringan', 1920]]; let tahap = 1, mod = LS('imej') || 'auto', had = 1;
const kiraHad = () => Math.min(3, Math.max(.75, TAHAP[tahap][1] / Math.max(innerWidth, innerHeight)) * (tahap === 3 ? .8 : 1));
pr.shadowMap.enabled = true; pr.shadowMap.type = T.PCFSoftShadowMap; pr.info.autoReset = true;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 420), kw = new OrbitControls(cam, kv);
Object.assign(kw, { enableDamping: true, dampingFactor: .07, minDistance: 2.6, maxDistance: 60, minPolarAngle: .35, maxPolarAngle: 1.42, minAzimuthAngle: -1.05, maxAzimuthAngle: 1.05, screenSpacePanning: false, rotateSpeed: .55, panSpeed: .9 });
const PENUH = () => { const s = innerWidth / innerHeight, j = Math.max(1.07, 1.84 / s); return s < .8 ? [[-1.6, 15.4, 31], [-2.6, .2, -.4]] : [[4.7, 30 * j, 48.6 * j], [4.7, .7, -1.2]]; };
const rumah = () => { const [p, t] = PENUH(); cam.position.set(...p); kw.target.set(...t); kw.update(); };
const saiz = () => { had = kiraHad(); pr.setPixelRatio(had); pr.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', saiz); saiz(); rumah();

const W = { agents: [], mula: 5, belon: new Belon($('#belon')), kejar: null, suara: new Suara(), sisi: [], anak: [] }; const bunyi = new Bunyi(() => W.suara.hidup);
const v1 = V(), v2 = V();
const papar = (ag, naik) => { if (ag.jauh) return null; ag.badan.kepala(v1); v1.y += naik; v1.project(cam); return v1.z > 1 || Math.abs(v1.x) > 1.25 || v1.y < -1.2 || v1.y > 1.6 ? null : { x: (v1.x * .5 + .5) * innerWidth, y: (-v1.y * .5 + .5) * innerHeight }; };

W.sambut = baru => { W.agents.filter(a => a !== baru && !a.badan.lena).slice(0, 4).forEach((a, i) => setTimeout(() => { if (a.sibuk) return; a.badan.angguk = 1.2; a.badan.pandang = v => baru.badan.kepala(v); setTimeout(() => { if (!a.sibuk) a.badan.pandang = null; }, 3500); }, 300 + i * 500)); };
// nama pada panel meja: ikut channel, atau nama yang ditulis sendiri oleh pengguna
const label = a => a.rumah ? a.label : (LS('label') || {})[a.nama.toLowerCase()] || a.nama, pasangLabel = a => { a.label = label(a); if (a.mejaKu) W.pj.papanMeja(a.mejaKu, a.label, a.warna, jawatan(a, true)); };
// jawatan: isian pengguna dahulu, kalau kosong ikut tajuk agent dalam OpenBot
const jawatan = (a, sendiri) => a.rumah === 'bos' ? tetapBos().jawatan || 'Bos' : a.rumah === 'isteri' ? tetapBos().jawatanIsteri || 'Isteri bos' : a.anak ? 'Anak bos' : (LS('jawatan') || {})[a.nama.toLowerCase()] || (sendiri ? '' : a.tugas || '');
function setNama(a, n, j) { n = n.trim().slice(0, 26); j = j.trim().slice(0, 40); if (a.anak) return; if (a.rumah) { const b = a.rumah === 'bos'; simpanBos({ [b ? 'nama' : 'namaIsteri']: n.slice(0, 20) || (b ? 'Bos' : 'Isteri Bos'), [b ? 'jawatan' : 'jawatanIsteri']: j }); a.label = n || (b ? 'Bos' : 'Isteri Bos'); aturKeluarga(); } else { const k = a.nama.toLowerCase(), L = LS('label') || {}, J = LS('jawatan') || {}; if (n && n !== a.nama) L[k] = n; else delete L[k]; if (j && j !== a.tugas) J[k] = j; else delete J[k]; SS('label', L); SS('jawatan', J); pasangLabel(a); } if (W.kejar === a) { $('#kad .nama').textContent = a.label; $('#kad .tugas').textContent = jawatan(a); } lukisSenarai(); papanTulis(); lukisPapan(); }
// tukar watak di tempat: tunggu dia lapang, kemudian badan baharu ambil alih kedudukan yang sama
const simpanWatak = (n, m) => { const L = LS('watak') || {}; if (m) L[n.trim().toLowerCase()] = m; else delete L[n.trim().toLowerCase()]; SS('watak', L); };
async function tukarWatak(a) {
  const no = a.tukarKe = (a.tukarKe || 0) + 1, r = rupaDia(a); if (r.model === a.model) return; let b; try { b = await Watak.cipta(`aset/${r.fail || r.model}.vrm`, r.op); } catch { nota('Watak tak dapat dimuatkan. Semak internet dan cuba lagi.'); return; }
  while (!a.bolehGanggu && !a.pergi && no === a.tukarKe) await new Promise(z => setTimeout(z, 400)); if (a.pergi || no !== a.tukarKe) { b.buang(); return; }
  const l = a.badan; b.posisi.copy(l.posisi); b.akar.rotation.y = l.akar.rotation.y; b.main(a.duduk ? 'dudukdiam' : 'dengar', { pudar: .01 }); a.badan = b; a.berjalan = false; a.model = r.model; a.lelaki = jantan(r); if (a.anak) kecilkan(a); sc.add(b.akar); l.buang(); a.mulaKan(a.rumah ? a.fikirSeterusnya() : a.kerja());
  b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); nota((a.label || a.nama) + ' dah tukar watak.');
}
function lukisWatak(kotak, kini, cb) { kotak.replaceChildren(...[['', ['Asal']], ...Object.entries(PILIHAN)].map(([m, [n]]) => { const b = el('button', 'wtk' + (m === kini ? ' pilih' : '')); b.type = 'button'; b.setAttribute('aria-pressed', m === kini); if (m) { const i = el('img'); i.src = `aset/${m}.webp`; i.alt = ''; i.loading = 'lazy'; b.append(i); } else b.append(el('i', '', '★')); b.append(el('span', '', n)); b.onclick = () => { lukisWatak(kotak, m, cb); cb(m); }; return b; })); }
// setiap agent ada kenderaan mewah sendiri. Bos di petak BOS; pengguna boleh tukar dalam Tetapan
const GILIR = ['gtr', 'motogp', 'mclaren', 'ducati', 'alfa', 'velfire', 'ducati', 'motogp'], CAT = { gtr: ['#3f6fe0', '#e9ecf5', '#8a2be2'], mclaren: ['#ff7a1a', '#18b6c9', '#f4f4fa'], alfa: ['#c3122f', '#1e6b4f'], velfire: ['#17161f', '#f3f1ee'], lambo: ['#7ac52a', '#f2b21b', '#8b3ff0'], ducati: ['#d5121e', '#f2f2f6'], motogp: ['#1f49c9', '#ff6a1f', '#20232e'] };
const kunciKend = a => a.rumah ? '@' + a.rumah : a.nama.toLowerCase(), ingatKend = a => (LS('kend') || {})[kunciKend(a)];
function beriKend(a) {
  if (a.anak) return; const P = W.pj, bos = a.rumah === 'bos'; let m = ingatKend(a); if (!KEND[m]) { const ada = W.agents.filter(o => o !== a && o.kend).map(o => o.kend.model), n = x => ada.filter(y => y === x).length; m = bos ? 'lambo' : a.rumah ? 'velfire' : /ketua/i.test(a.nama) ? 'gtr' : [...GILIR].sort((x, y) => n(x) - n(y))[0]; }
  let mt = !!MOTOR[m], S = (mt ? P.slotMotor : P.slotKereta).slice(bos || mt ? 0 : 1).find(s => !s.guna); if (!S) { mt = !mt; S = (mt ? P.slotMotor : P.slotKereta).slice(mt ? 0 : 1).find(s => !s.guna); if (!S) return; m = mt ? 'ducati' : 'gtr'; }
  S.guna = a; const sama = W.agents.filter(o => o !== a && o.kend?.model === m).length, k = binaKend(m, bos && m === 'lambo' ? '#f2b21b' : CAT[m][sama % CAT[m].length]); k.petak = S; k.position.set(S.x, 0, S.z); k.rotation.y = S.ny; sc.add(k); a.kend = k;
}
function tukarKend(a, m) { const L = LS('kend') || {}; if (m) L[kunciKend(a)] = m; else delete L[kunciKend(a)]; SS('kend', L); pakaiKend(a, m); }
function pakaiKend(a, m) { const cuba = () => { if (a.pergi) return; if (a.kend?.guna || a.kend?.memandu) return setTimeout(cuba, 1000); if (ingatKend(a) !== a.kend?.model || !m) { lepasKend(a); beriKend(a); } }; cuba(); }
function lepasKend(a) { const k = a.kend; if (!k) return; k.petak.guna = null; k.removeFromParent(); a.kend = null; }
// ---- bos, isteri dan anak: ikut Tetapan dan kalendar sebenar
const kecilkan = a => { const s = tinggiUmur(a.umur); a.badan.akar.scale.setScalar(s); a.kadarJalan = Math.min(1.5, .92 / Math.sqrt(s)); const hd = a.badan.h.getRawBoneNode('head'); hd.scale.setScalar(1 + (1 - s) * .62); };
async function tambahRumah(d) { const r = rupaWatak(d.watak, d.warna), b = await Watak.cipta(`aset/${r.fail || r.model}.vrm`, r.op); const a = new Agent(d, b, W); a.model = r.model; a.lelaki = d.anak ? d.lelaki : jantan(r); if (a.anak) kecilkan(a); sc.add(b.akar); bacaSuara(a); W.peta.binaSemula(); W.agents.push(a); const [x, z] = { bos: [15.2, -4.0], isteri: [16.3, -3.9] }[d.rumah] || [14.9, -3.7]; b.posisi.set(x, 0, z); beriKend(a); b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); return a; }
let atur = Promise.resolve(); const aturKeluarga = () => atur = atur.then(async () => {
  const t = tetapBos(), { ada } = anakBos(), mahu = []; if (t.hidup) mahu.push({ id: 'rumah-bos', rumah: 'bos', nama: 'Bos', label: t.nama, watak: PILIHAN[t.watak] ? t.watak : 'lelaki-hakim', warna: '#b8862f', tugas: 'Pemilik Genius Digital HQ' }); if (t.hidup && t.isteri) mahu.push({ id: 'rumah-isteri', rumah: 'isteri', nama: 'Isteri Bos', label: t.namaIsteri, watak: PILIHAN[t.watakIsteri] ? t.watakIsteri : 'muslimah-salwani', warna: '#3f5fae', tugas: 'Isteri ' + t.nama });
  for (const [i, c] of W.anak.entries()) if (!ada[i] || c.bayi !== ada[i].umur < 1.2) { c.tempat.g.removeFromParent(); W.anak[i] = null; } W.anak = ada.slice(0, 12).map((x, i) => { const bayi = x.umur < 1.2, c = W.anak[i] || { bayi, tempat: binaTempatAnak(W.pj, i, x.umur, x.lelaki) }; return Object.assign(c, x); });
  for (const c of W.anak) if (!c.bayi) mahu.push({ id: 'rumah-anak-' + c.no, rumah: 'anak', anak: 1, umur: c.umur, lelaki: c.lelaki, tempat: c.tempat, nama: 'Anak ' + c.no, label: 'Anak ' + c.no, watak: c.lelaki ? 'lelaki-adam' : 'muslimah-' + ['biru', 'raya', 'salju'][c.no % 3], warna: c.lelaki ? '#3d8bfd' : '#ff7fae', tugas: 'Anak bos, umur ' + Math.floor(c.umur) + ' tahun' });
  for (const a of W.agents) if (a.rumah && !mahu.some(m => m.id === a.id)) a.pergi = true; buangPergi();
  for (const m of mahu) { const a = W.agents.find(x => x.id === m.id); if (!a) { try { await tambahRumah(m); } catch (e) { console.warn('Watak rumah gagal', e); } } else { a.label = m.label; a.tugas = m.tugas; if (a.anak) { a.umur = m.umur; kecilkan(a); } if (a.watak !== m.watak) { a.watak = m.watak; tukarWatak(a); } } }
  const A = W.agents.find(a => a.rumah === 'bos'), B = W.agents.find(a => a.rumah === 'isteri'); if (A) A.pasangan = B || null; if (B) B.pasangan = A || null; lukisSenarai();
}).catch(e => console.error(e));
const bekas = [];
const antri = []; let sedangMuat = false;
async function tambah(d, terus) {
  const r = rupa(d.nama), b = await Watak.cipta(`aset/${r.fail || r.model}.vrm`, r.op); if (d.batal) { b.buang(); return; }
  const a = new Agent({ ...d, warna: r.warna }, b, W); sc.add(b.akar); const ketua = /ketua/i.test(d.nama) || (d.ketua && !W.agents.some(x => /ketua/i.test(x.nama)) && !antri.some(x => /ketua/i.test(x[0].nama))); a.model = r.model; a.lelaki = jantan(r); a.mejaKu = (!ketua && bekas.pop()) || W.pj.tambahMeja(r.warna, ketua); if (a.mejaKu) { a.mejaKu.guna = null; a.mejaKu.meja.visible = a.mejaKu.kerusi.visible = true; } pasangLabel(a); beriKend(a);
  bacaSuara(a); W.peta.binaSemula(); W.agents.push(a);
  if (terus) { const n = W.agents.length - 1, t = a.mejaKu; if (t && n % 5 !== 3) { t.guna = a; a.duduk = t; b.posisi.set(t.x, 0, t.z); b.akar.rotation.y = t.yaw; b.main('dudukdiam', { pudar: .01 }); a.mulaKan(a.kerja()); } else b.posisi.set(-2 + n * .5, 0, 1); }
  else { b.posisi.set(11.5, 0, -1.3); b.akar.rotation.y = -1.57; a.mulaKan(a.masuk()); }
  b.maju(.02); b.vrm.springBoneManager?.reset(); for (let i = 0; i < 45; i++) b.maju(1 / 30); a.potret = potret(a); lukisSenarai(); papanTulis(); lukisPapan();
}
async function muatBerjujukan() { if (sedangMuat) return; sedangMuat = true; while (antri.length) { const [d, t] = antri.shift(); try { await tambah(d, t); } catch (e) { console.warn('Watak gagal', e); } kemajuan(); } sedangMuat = false; }
function senarai(L, terus) { // samakan orang dalam pejabat dengan ahli channel
  L = L.filter(d => !perananRumah(d.nama)); const ada = [...W.agents.filter(a => !a.pergi && !a.rumah), ...antri.map(x => x[0])];
  for (const d of L) { const a = ada.find(x => x.id === d.id) || ada.find(x => x.nama.toLowerCase() === d.nama.toLowerCase()); if (a) { a.id = d.id; a.tugas = d.tugas || a.tugas; a.ketua = d.ketua; if (a.nama !== d.nama) { a.nama = d.nama; pasangLabel(a); } } else antri.push([d, terus]); }
  for (const a of ada) if (!L.some(d => d.id === a.id || d.nama.toLowerCase() === a.nama.toLowerCase())) { if (a.badan) { if (!a.sedangPergi) { a.sedangPergi = true; a.arah = a.keluar; } } else { a.batal = true; } }
  lukisSenarai(); return muatBerjujukan();
}
const tempatan = () => [...ASAL, ...(LS('tambah') || [])];
function buangPergi() { for (const a of W.agents) if (a.pergi) { W.belon.buang(a); if (W.kejar === a) ikut(null); lepasKend(a); for (const q of [...W.pj.meja, ...W.pj.makan, ...W.pj.tetamu, ...W.pj.sofa, ...W.pj.sofaTV, ...W.pj.sofaBos, ...W.pj.kerusiKolam, ...W.pj.tidur, ...W.pj.katilBos.slot]) if (q.guna === a) { q.guna = null; q.tuju = 0; } try { a.gen?.return(); } catch { } a.badan.buang(); const t = a.mejaKu; if (t) { if (t.ketua) { t.guna = null; t.pemilik = 0; W.pj.meja = W.pj.meja.filter(x => x !== t); } else { t.guna = 'kosong'; t.meja.visible = t.kerusi.visible = false; bekas.push(t); } } } if (W.agents.some(a => a.pergi)) { W.agents = W.agents.filter(a => !a.pergi); lukisSenarai(); } }

// ---- perbualan: hanya mesej sebenar dari channel. Agent cari kawan yang disebut di mana pun dia berada.
// agent OpenBot yang senama dengan bos atau isteri (Tetapan > Bos & keluarga) memakai watak rumah itu, bukan watak baru
const perananRumah = n => { const t = tetapBos(), k = String(n).trim().toLowerCase(); return !t.hidup ? '' : k === t.nama.toLowerCase() ? 'bos' : t.isteri && k === t.namaIsteri.toLowerCase() ? 'isteri' : ''; }, orangRumah = n => { const p = perananRumah(n); return p ? W.agents.find(x => x.rumah === p && !x.pergi) : undefined; };
const giliran = [], jam = m => new Date(m).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' }), orang = n => W.agents.find(x => !x.pergi && x.nama.toLowerCase() === String(n).toLowerCase()) || orangRumah(n) || (/^(you|owner|user|anda|bos|boss)$/i.test(n) ? W.agents.find(x => x.rumah === 'bos') : undefined);
const disebut = (teks, a) => W.agents.find(x => x !== a && [x.nama, x.rumah && x.label].some(n => n && new RegExp('(^|[^\\p{L}])' + n.replace(/[^\p{L}\p{N} ]/gu, '.') + '([^\\p{L}]|$)', 'iu').test(teks.slice(0, 160))));
// laporan staf kepada bos: mesej sebenar terakhir dia dalam channel, atau apa yang dia sedang buat dalam pejabat
W.adaMesej = () => giliran.length > 0; W.laporKerja = a => { const m = log.findLast(m => orang(m.siapa) === a); if (m) { const h = new Date(m.masa).toDateString() === new Date().toDateString(); return { teks: potong(m.teks, 240), tanda: (h ? 'TADI ' : new Date(m.masa).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }).toUpperCase() + ' ') + jam(m.masa) }; } const b = /^(bersama|mesyuarat)/i.test(a.buat) ? '' : String(a.buat || '').replace(/^sedang /i, ''); return { teks: (b ? 'Aku tengah ' + b[0].toLowerCase() + b.slice(1) + '. ' : 'Aku ada je kat sini, bos. ') + (W.live ? 'Belum ada mesej kerja dari aku dalam channel.' : ''), tanda: 'STATUS' }; };
const berbual = () => W.sisi.length || W.agents.some(a => a.temuDgn || a.umumkan);
function mulaTemu(a, b, baris) { if (!a || !b || a === b || !a.bolehGanggu || !b.bolehGanggu) return false; a.temuDgn = b; b.temuDgn = a; a.sampai = b.sampai = a.sedia = b.sedia = false; a.mulaKan(a.temu(b, baris)); b.mulaKan(b.layan(a)); return true; }
let jm = 2, tunggu = 0, ulang = 40, lepak = 25;
function aturMesej(dt) {
  jm -= dt; if (jm > 0 || berbual()) return; jm = .8; if (giliran.length > 12) giliran.splice(0, giliran.length - 12);
  const q = giliran.findIndex(m => { const o = orang(m.siapa); return !o?.solatKini && !o?.seru; }); if (q < 0) return; if (q) giliran.unshift(...giliran.splice(q, 1)); const m = giliran[0]; const a = orang(m.siapa); if (!a) { giliran.shift(); return; }
  if (!a.bolehGanggu && tunggu < 25) { tunggu++; return; } // tunggu dia siap makan atau bangun tidur
  tunggu = 0; giliran.shift(); const tanda = 'CHANNEL ' + jam(m.masa), baris = [[a, m.teks, tanda]]; let ke = disebut(m.teks, a); const s = giliran[0], sa = s && orang(s.siapa); if (!ke && sa && sa !== a) ke = sa; if (!ke && !a.mejaKu?.ketua) ke = W.agents.find(x => x.mejaKu?.ketua);
  while (ke && giliran.length && baris.length < 6) { const n = giliran[0], o = orang(n.siapa), q = o && disebut(n.teks, o); if ((o !== a && o !== ke) || (q && q !== a && q !== ke)) break; giliran.shift(); baris.push([o, n.teks, 'CHANNEL ' + jam(n.masa)]); }
  if (ke && mulaTemu(a, ke, baris)) return; for (const [o, t, k] of baris) W.sisi.push(o.cakap(t, { tanda: k }));
}
// Bila channel senyap: sesekali agent jumpa kawan. Kalau ada mesej lama hari ini, itu yang dibincangkan, bertanda TADI.
function aturJumpa(dt) {
  if (giliran.length || berbual()) return; ulang -= dt; lepak -= dt; if (ulang <= 0 && W.live) { ulang = 60 + Math.random() * 50; const L = log.filter(m => !m.ulang && Date.now() - new Date(m.masa) < 864e5 && orang(m.siapa)), m = L.length && pilih(L.slice(-20)); if (m) { const a = orang(m.siapa), k = disebut(m.teks, a) || pilih(W.agents.filter(x => x !== a && x.bolehGanggu)); if (mulaTemu(a, k, [[a, m.teks, 'TADI ' + jam(m.masa), 1]])) { m.ulang = 1; return; } } }
  if (lepak <= 0) { lepak = 30 + Math.random() * 35; const L = W.agents.filter(a => a.bolehGanggu && !a.rumah).sort((a, b) => a.sosial - b.sosial + (Math.random() - .5) * .6); if (L.length > 1) mulaTemu(L[0], L[1], []); }
}
// Solat fardu: bila masuk waktu, semua Muslim (bos dan isteri sekali) dipanggil serentak dan solat satu jemaah.
// Yang tidur dibangunkan, yang sibuk habiskan dulu apa di tangan. Lepas TEMPOH daripada masuk waktu, tiada siapa mula solat lagi.
const TEMPOH = 20 * 6e4;
const dahSolat = LS('solat') || {}; let js = 20; W.selesaiSolat = (a, s) => { if (!s.kunci) return; for (const k in dahSolat) if (k !== s.kunci) delete dahSolat[k]; (dahSolat[s.kunci] ??= []).push(a.nama.toLowerCase()); SS('solat', dahSolat); };
function aturSolat(dt) {
  js -= dt; if (js > 0) return; js = 2; if (uji && !W.ujiSolat) return; const w = waktuKini(), masuk = w.mula && kini() - w.mula < TEMPOH;
  const L = masuk ? W.agents.filter(a => a.muslim && !a.pergi && !a.sedangPergi && !(a.anak && a.umur < 7) && !a.solatKini && !a.seru && !(dahSolat[w.kunci] || []).includes(a.nama.toLowerCase())) : [];
  if (L.length) { let s = W.sesi; if (!s || s.kunci !== w.kunci || s.mula || !s.ahli.size) { s = W.sesi = { ahli: new Set(), sedia: new Set(), nama: w.nama, kunci: w.kunci }; nota('Masuk waktu ' + w.nama + ', ' + teksJam(w.mula) + '. Semua pergi solat berjemaah.', 6000); } for (const a of L) { s.ahli.add(a); a.seru = s; } }
  for (const a of W.agents) if (a.seru && !a.solatKini && a.bebas && !a.temuDgn && !a.tidurKini) a.mulaKan(a.solat(a.seru));
}
const log = []; const potong = (t, n) => t.length > n ? t.slice(0, n).trimEnd() + '…' : t;
const barisMesej = m => { const d = el('div', 'baris'), k = el('b', '', orang(m.siapa)?.label || m.siapa); k.style.color = orang(m.siapa)?.warna || '#7c5cff'; d.append(k, el('time', '', jam(m.masa)), el('p', '', potong(m.teks, 900))); return d; };
function catat(ms) { log.push(...ms); if (log.length > 300) log.splice(0, log.length - 300); lukisPapan(); }
function lukisPapan() { // panel papan putih: kerja setiap agent, kemudian semua mesej
  const buka = new Set([...document.querySelectorAll('#kerja details[open]')].map(d => d.dataset.n)); $('#kosong').hidden = log.length > 0;
  $('#kerja').replaceChildren(...W.agents.filter(a => !a.rumah || log.some(m => orang(m.siapa) === a)).map(a => { const L = log.filter(m => orang(m.siapa) === a), d = el('details'), s = el('summary'), x = L[L.length - 1]; d.dataset.n = a.nama; d.open = buka.has(a.nama); d.style.setProperty('--w', a.warna); s.append(el('b', '', a.label || a.nama), el('small', 'jwt', jawatan(a)), el('time', '', x ? jam(x.masa) : ''), el('p', '', x ? potong(x.teks, 130) : W.live ? 'Belum ada mesej dalam channel.' : 'Belum tersambung.')); d.append(s, ...L.slice(-8).reverse().map(barisMesej)); return d; }));
  $('#log').replaceChildren(...log.slice(-60).reverse().map(barisMesej)); $('#semua').hidden = !log.length;
}
const data = new Sambungan({
  status(s, m) { W.keadaan = s; const T = { tiada: ['Sambung OpenBot', 'Tekan untuk sambung'], sambung: ['Menyambung…', ''], live: ['LIVE', 'Mesej sebenar dari channel'], awan: ['LIVE', 'Mesej sebenar, sampai melalui PC kau'], lama: ['PC tutup', 'Mesej akhir dari PC kau: ' + (typeof m === 'number' ? new Date(m).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' }) : '')], putus: ['Cuba semula…', m], tolak: ['Kunci ditolak', m] }[s]; const c = $('#status'); c.dataset.s = s === 'awan' ? 'live' : s; c.querySelector('span').textContent = T[0]; c.title = T[1] || ''; const l = s === 'live' || s === 'awan'; if (W.live !== l) { W.live = l; if (W.pj) { papanTulis(); lukisPapan(); } } const r = $('#keadaan'); r.textContent = s === 'putus' ? 'Belum bersambung. ' + m : s === 'tolak' ? m : s === 'awan' || s === 'lama' ? T[1] + '.' : ''; $('#pandu').open = s === 'tiada' || s === 'tolak'; },
  salin: o => Segerak.salin(o), ahli(L) { senarai(L, false); }, mesej(ms, awal) { catat(ms); giliran.push(...(awal ? ms.slice(-2) : ms.slice(-10))); papanTulis(); if (panelBuka?.id !== 'panelLog' && !awal) $('#bLog').classList.add('baru'); },
});
const papanTulis = () => W.pj && W.pj.tulisPapan(W.agents.map(a => { const m = log.findLast(m => orang(m.siapa) === a); return m && { nama: (a.label || a.nama).toUpperCase(), warna: a.warna, teks: m.teks, masa: jam(m.masa), t: +new Date(m.masa) }; }).filter(Boolean).sort((a, b) => b.t - a.t));

// ---- potret muka untuk senarai
function potret(a) {
  const n = 160, c = el('canvas'); c.width = c.height = n; const s = [], bg = sc.background; sc.children.forEach(o => { if (o !== a.badan.akar && !o.isLight) { s.push([o, o.visible]); o.visible = false; } }); sc.background = new T.Color(a.warna).lerp(new T.Color('#fff'), .55); const p = a.badan.kepala(V()), y = a.badan.akar.rotation.y, k = new T.PerspectiveCamera(20, 1, .1, 10); k.position.set(p.x + Math.sin(y + .3) * 1.5, p.y + .12, p.z + Math.cos(y + .3) * 1.5); k.lookAt(p.x, p.y + .05, p.z);
  const sh = pr.shadowMap.enabled; pr.shadowMap.enabled = false; pr.setPixelRatio(1); pr.setSize(n, n, false); pr.render(sc, k); c.getContext('2d').drawImage(kv, 0, 0); pr.shadowMap.enabled = sh; saiz(); s.forEach(([o, v]) => o.visible = v); sc.background = bg; return c;
}
const PENDEK = { 'Ketua Pejabat': 'Ketua' };
function lukisSenarai() {
  $('#senarai').replaceChildren(...W.agents.map(a => { const b = el('button', 'org' + (W.kejar === a ? ' pilih' : '')); b.style.setProperty('--w', a.warna); if (a.potret) b.append(a.potret); b.append(el('span', '', PENDEK[a.label] || a.label || a.nama)); b.setAttribute('aria-label', 'Lihat ' + a.nama); b.onclick = () => ikut(W.kejar === a ? null : a); a.butang = b; return b; }));
}
function ikut(a) { W.kejar = a; W.auto = false; $('#bAuto').classList.remove('hidup'); document.querySelectorAll('.org').forEach(x => x.classList.remove('pilih')); a?.butang?.classList.add('pilih'); $('#kad').hidden = !a; if (a) { $('#kad .nama').textContent = a.label || a.nama; $('#ubahNama').hidden = $('#pilihWatak').hidden = true; $('#kad .tugas').textContent = jawatan(a); $('#bNama').hidden = !!a.anak; $('#kad').style.setProperty('--w', a.warna); lukisAksi(a); lukisJns(a); isiKad(); $('#kad').scrollTop = 0; if (a.belon?.teks && W.suara.hidup && !W.suara.u) W.suara.sebut(a, a.belon.teks); } else { tuju = null; pulang = 1; } }
const AKSI = a => [...(a.anak ? [] : [['Makan', 'makan'], ['Minum', 'minum'], ['Tidur', a.rumah ? 'tidurRaja' : 'tidurlah'], ['TV', 'tonton']]), ...(a.rumah ? a.anak ? [] : [['Kolam', 'kolam'], ['Mandi', 'mandi'], ...(a.rumah === 'bos' ? [['Round staf', 'roundStaf'], ['Mesyuarat', 'mesyuarat']] : [['Teman suami', 'ikutSuami'], ['Bawa kopi', 'bawaMinum']])] : [['Kerja', 'kerja']]), ...(a.anak ? [] : [['Jumpa', 'jumpa']]), ...(a.kend ? [['Keluar', 'keluarJalan']] : []), ...(a.muslim && !(a.anak && a.umur < 7) ? [['Solat', 'solat']] : [])];
function lukisAksi(a) { $('#kad .aksi').replaceChildren(...AKSI(a).map(([n, k]) => { const b = el('button', '', n); b.dataset.buat = k; b.onclick = () => suruh(a, k); return b; })); $('#bDengar').hidden = !log.some(m => orang(m.siapa) === a); }
$('#bDengar').onclick = () => { const a = W.kejar, m = a && log.findLast(m => orang(m.siapa) === a); if (!m) return; if (!W.suara.hidup) { W.suara.togol(); paparSuara(); } if (W.suara.ada) speechSynthesis.cancel(); W.suara.sebut(a, potong(m.teks, 500)); };
let pulang = 0; const sasarR = V(), camR = V();
function isiKad() { const a = W.kejar; if (!a) return; $('#kad .buat').textContent = a.buat; for (const k of ['tenaga', 'lapar', 'sosial']) $('#m-' + k).style.width = Math.round(a[k] * 100) + '%'; }
function suruh(a, buat) { if (!a.bolehGanggu) { nota((a.label || a.nama) + (a.badan.lena ? ' sedang tidur.' : ' sibuk sekejap. Cuba lagi.')); return; } if (buat === 'solat') { const w = waktuKini(), d = waktuDepan(); if (!w.w) nota('Sambungkan Smart Solat TV dulu di Tetapan. Semua solat ikut waktu dari sistem kau.', 5000); else if (w.mula && kini() - w.mula < TEMPOH && !(dahSolat[w.kunci] || []).includes(a.nama.toLowerCase())) js = 0; else nota('Belum masuk waktu.' + (d ? ' Semua solat berjemaah bila masuk ' + d.nama + ', ' + teksJam(d.pada) + '.' : ''), 5000); return; } if (buat !== 'jumpa') { a.mulaKan(a[buat]()); return; } const m = log.findLast(m => orang(m.siapa) === a), o = m && disebut(m.teks, a), k = o?.bolehGanggu ? o : pilih(W.agents.filter(x => x !== a && x.bolehGanggu)); if (!k || berbual() || !mulaTemu(a, k, m ? [[a, m.teks, 'TADI ' + jam(m.masa)]] : [])) nota('Yang lain sibuk sekejap.'); else if (!m) nota('Dia pergi jumpa kawan. Tiada mesej dari dia dalam channel lagi, jadi tiada ayat keluar.', 5000); }
// suara lelaki atau perempuan bagi setiap agent, disimpan dalam pelayar ini
const bacaSuara = a => { a.suara = (LS('jantina') || {})[kunciKend(a)] || ''; }, lukisJns = a => { bacaSuara(a); for (const b of document.querySelectorAll('.jns button')) { const k = b.dataset.j === a.suara; b.classList.toggle('pilih', k); b.setAttribute('aria-pressed', k); } };
document.querySelectorAll('.jns button').forEach(b => b.onclick = () => { const a = W.kejar; if (!a) return; const L = LS('jantina') || {}; if (b.dataset.j) L[kunciKend(a)] = b.dataset.j; else delete L[kunciKend(a)]; SS('jantina', L); lukisJns(a); if (!W.suara.hidup) { W.suara.togol(); paparSuara(); } if (W.suara.ada) speechSynthesis.cancel(); if (!W.suara.sebut(a, 'Ini suara ' + (a.label || a.nama) + '.')) nota('Pelayar ini tiada enjin suara.'); });
$('#bWatak').onclick = () => { const f = $('#pilihWatak'), a = W.kejar; f.hidden = !f.hidden; $('#bWatak').setAttribute('aria-expanded', !f.hidden); if (!f.hidden) requestAnimationFrame(() => $('#kad').scrollTo({ top: $('#bWatak').offsetTop - $('#kad .kpl').offsetHeight - 6, behavior: 'smooth' })); if (!f.hidden && a) lukisWatak(f, PILIHAN[a.model] ? a.model : '', m => { if (a.rumah) { if (!m) return; a.watak = m; if (a.rumah !== 'anak') simpanBos({ [a.rumah === 'bos' ? 'watak' : 'watakIsteri']: m }); nota('Menukar watak…'); tukarWatak(a); return; } simpanWatak(a.nama, m || (MUSLIMAH[rupaAsal(a.nama).model] ? rupaAsal(a.nama).model : '')); nota('Menukar watak…'); tukarWatak(a); }); };
$('#bNama').onclick = () => { const f = $('#ubahNama'); f.hidden = !f.hidden; if (!f.hidden) { $('#iLabel').value = W.kejar.label || W.kejar.nama; $('#iJawatan').value = jawatan(W.kejar); $('#iLabel').select(); } };
$('#ubahNama').onsubmit = e => { e.preventDefault(); const a = W.kejar; if (!a) return; setNama(a, $('#iLabel').value, $('#iJawatan').value); $('#ubahNama').hidden = true; };
let tn; function nota(t, ms = 3200) { const n = $('#nota'); n.textContent = t; n.classList.add('ada'); clearTimeout(tn); tn = setTimeout(() => n.classList.remove('ada'), ms); }

// ---- sentuh watak untuk ikut
let tekan = null; kv.addEventListener('pointerdown', e => { tekan = [e.clientX, e.clientY, performance.now()]; pulang = 0; }); kv.addEventListener('pointerup', e => { if (!tekan || Math.hypot(e.clientX - tekan[0], e.clientY - tekan[1]) > 8 || performance.now() - tekan[2] > 500) return; let b = null, bd = 70; for (const a of W.agents) { const s = papar(a, -.35); if (!s) continue; const d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < bd) { bd = d; b = a; } } const h = sentuh(e); if (zum) { if (zum.tamat) balikZum(); return; } if (h && (bd > 34 || h !== W.pj.skrinTV && bd > 22)) { if (h === W.pj.papanM) zumPapan(); else if (h === W.pj.solat.tv) zumTV(); else if (h === W.pj.jamD || W.pj.jamG.children.includes(h)) zumJam(); else { const tv = W.pj.tv; if (!tv.hidup) tv.hidup = tv.paksa = 1; else tv.tukar(); clearTimeout(tv.tm); if (tv.paksa) tv.tm = setTimeout(() => { tv.hidup = Math.max(0, tv.hidup - 1); tv.paksa = 0; }, 60000); nota('Rancangan TV ditukar.'); } } else if (b) ikut(b); else if (W.kejar) ikut(null); });
const rc = new T.Raycaster(), titik = new T.Vector2(), sentuh = e => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(titik, cam); return rc.intersectObjects([W.pj.papanM, W.pj.skrinTV, W.pj.jamD, W.pj.solat.tv, W.pj.jamG], true)[0]?.object; };
let tg = 0; kv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || !W.pj?.skrinTV || performance.now() - tg < 90) return; tg = performance.now(); kv.style.cursor = sentuh(e) ? 'pointer' : ''; });
// bilik: tekan berulang untuk pusing dari satu bilik ke bilik lain
const BILIK = [['Keseluruhan'], ['Luar rumah', [21, 14, 47], [4.4, .8, -1]], ['Ruang kerja', [-4.6, 6.4, 6.2], [-4.6, .5, -3.6]], ['Bilik Ketua Pejabat', [6.8, 4.4, 2.6], [6.8, .8, -5.4]], ['Papan kerja', [2.6, 2.6, -1.6], [2.6, 1.5, -7.6]], ['Bilik bos', [15.4, 5.6, 4.6], [15.4, .6, -5.2]], ['Bilik mandi bos', [20.7, 4.6, 2.4], [20.7, .7, -5.3]], ['Kolam', [16, 6.6, 15], [16, .1, 2.4]], ['Tempat letak kenderaan', [25.6, 8.6, 16.5], [25.6, .3, 1.4]], ['Ruang TV', [-2.15, 3.7, 10.6], [-2.15, .75, 3.3]], ['Sudut baca', [2.6, 3.4, 10.2], [2.5, .6, 4]], ['Ruang makan', [6.4, 5.6, 13], [7.9, .5, 3.9]], ['Bilik tidur', [-7.6, 5.4, 13], [-8.3, .5, 4.9]], ['Bilik solat', [-15.2, 9, 13.6], [-16.1, .3, .6]], ['Solat lelaki', [-14.4, 5, 5.4], [-16.4, .6, -2.6]], ['Solat wanita', [-13.6, 4.6, 10.4], [-15, .5, 3.4]], ['Wuduk lelaki', [-13.2, 3.4, -2.4], [-14.3, .8, -7.2]], ['Wuduk wanita', [-13.2, 3.4, 11.4], [-15.6, .7, 7]]]; let tuju = null;
const pergi = b => { if (!b[1]) { $('#bRumah').onclick(); return; } W.luar = b[0] === 'Luar rumah'; ikut(null); W.auto = false; $('#bAuto').classList.remove('hidup'); tuju = b; pulang = 1.6; nota(b[0], 1800); if (/solat|wuduk/i.test(b[0]) && !W.agents.some(a => a.muslim)) nota('Belum ada agent Muslim. Tekan mana-mana agent, kemudian Tukar watak: pilih yang bertudung atau berkopiah.', 7000); };
$('#menuBilik').replaceChildren(...BILIK.map(b => { const k = el('button', '', b[0]); k.onclick = () => { $('#menuBilik').hidden = true; pergi(b); }; return k; }));
$('#bBilik').onclick = e => { e.stopPropagation(); $('#menuBilik').hidden = !$('#menuBilik').hidden; }; addEventListener('pointerdown', e => { if (!e.target.closest('#menuBilik,#bBilik')) $('#menuBilik').hidden = true; });
$('#bAuto').onclick = () => { W.auto = !W.auto; $('#bAuto').classList.toggle('hidup', W.auto); if (W.auto) { ta = 0; nota('Kamera ikut agent secara automatik.'); } else ikut(null); }; $('#bRumah').onclick = () => { W.luar = false; W.auto = false; $('#bAuto').classList.remove('hidup'); ikut(null); tuju = null; pulang = 1.6; };
let ta = 0;
// ---- zum licin ke papan, jam dan TV solat. Panel terbuka hanya selepas kamera sampai.
let zum = null; const tepat = (w, h, had = 1) => { const f = 2 * Math.tan(cam.fov * PI180 / 2); return Math.max(h / f, w / (f * cam.aspect)) * had; }, PI180 = Math.PI / 180;
function mulaZum(t, d, naik, tamat) { if (zum) return; W.auto = false; $('#bAuto').classList.remove('hidup'); if (W.kejar) ikut(null); W.luar = false; pulang = 0; tuju = null; kw.enabled = false; document.body.classList.add('zum'); zum = { q: 0, t0: kw.target.clone(), p0: cam.position.clone(), t1: V(...t), p1: V(t[0], t[1] + naik, t[2] + d), siap: tamat }; }
function balikZum() { if (!zum || zum.balik) return; zum.balik = 1; zum.tamat = 0; zum.q = 0; $('#bKeluar').hidden = true; $('#layarTV').classList.remove('nampak'); }
const zumPapan = () => mulaZum([2.62, 1.73, -7.9], tepat(3.1, 2, 1.06), .1, () => bukaPapan()), zumJam = () => mulaZum([2.75, 3.0, -7.9], tepat(2.7, 1.5, 1.1), -.05, () => { Set2.hlm('masa'); buka('set'); }), zumTV = () => { const u = W.pj.solat.tvUkur; mulaZum([u.x, u.y, u.z], tepat(u.w, u.h, 1.07), 0, () => { $('#bKeluar').hidden = false; }); };
$('#bKeluar').onclick = balikZum; addEventListener('keydown', e => { if (e.key === 'Escape') { if (panelBuka) tutupPanel(); else balikZum(); } });
function majuZum(dt) { const z = zum; z.q = Math.min(1, z.q + dt / (z.balik ? .85 : 1.05)); const u = z.q, e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, k = z.balik ? 1 - e : e; kw.target.lerpVectors(z.t0, z.t1, k); cam.position.lerpVectors(z.p0, z.p1, k); cam.lookAt(kw.target); if (z.q === 1) { if (z.balik) { zum = null; kw.enabled = true; document.body.classList.remove('zum'); } else if (!z.tamat) { z.tamat = 1; z.siap(); } } TEMBUS.uFok.value.copy(kw.target); TEMBUS.uKam.value.copy(cam.position); TEMBUS.uJr.value += ((k > .3 ? 1.5 : 3.4) - TEMBUS.uJr.value) * Math.min(1, dt * 5); TEMBUS.uPtg.value += ((k > .3 ? 1 : 0) - TEMBUS.uPtg.value) * Math.min(1, dt * 5); }
// Smart Solat TV: skrin sistem pengguna dimuat bila kamera berada di bilik solat, dibuang bila keluar (azan pun senyap)
const diSolat = () => (W.kejar ? W.kejar.pusat().x < -12.2 : kw.target.x < -12.2 && cam.position.distanceTo(kw.target) < 14); let bt = 0;
function aturTV(dt) { const L = $('#layarTV'), u = Set2.tv(); bt -= dt; if (bt < 0) { bt = .3; const a = u && diSolat() ? M.binaUrl(u) : ''; if ((L.dataset.u || '') !== a) { L.dataset.u = a; L.replaceChildren(); L.hidden = !a; if (a) { const f = document.createElement('iframe'); f.allow = 'autoplay; fullscreen'; f.referrerPolicy = 'no-referrer'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); f.title = 'Smart Solat TV'; f.src = a; L.append(f); } } } const n = !!(zum?.tamat && L.dataset.u && zum.t1.x < -12); L.classList.toggle('nampak', n); if (n) { const q = W.pj.solat.tvUkur; v1.set(q.x - q.w / 2, q.y + q.h / 2, q.z).project(cam); v2.set(q.x + q.w / 2, q.y - q.h / 2, q.z).project(cam); const x = (v1.x * .5 + .5) * innerWidth, y = (.5 - v1.y * .5) * innerHeight; L.style.transform = `translate(${x}px,${y}px) scale(${(v2.x - v1.x) * .5 * innerWidth / 1280},${(v1.y - v2.y) * .5 * innerHeight / 720})`; } }
// tapak kaki dan bunyi agent yang sedang diikut
const kaki = { left: 1, right: 1 };
function aturBunyi(dt) { const a = W.kejar; if (a && a.berjalan && !a.dalamKend) for (const s in kaki) { const n = a.badan.tulang[s + 'Foot']; n.getWorldPosition(v1); const y = (v1.y - a.pos.y) / a.badan.akar.scale.x - a.badan.kakiY; if (kaki[s] && y < .022) { kaki[s] = 0; bunyi.langkah(a.anak ? .5 : a.badan.kasutM[0]?.[0].visible === false ? .35 : 1, a.pos.x > 12.2 && a.pos.z > -2); } else if (y > .05) kaki[s] = 1; } const P = W.pj.pancuran, air = (P.panas && (a ? a === P.guna : kw.target.x > 18 && kw.target.z < -1)) || (a && /wuduk|Basuh/.test(a.buat)); bunyi.terus('air', air ? 1 : 0); const k = a?.dalamKend; for (const j of ['kereta', 'motor']) bunyi.terus(j, k?.jenis === j && !a.jauh ? .8 : 0, k?.laju || 0); }
W.dengar = a => W.kejar ? W.kejar === a || Math.hypot(W.kejar.pos.x - a.pos.x, W.kejar.pos.z - a.pos.z) < 3.5 : Math.hypot(kw.target.x - a.pos.x, kw.target.z - a.pos.z) < 6 && cam.position.distanceTo(kw.target) < 14;
// Cip grafik tablet dan telefon kurang tepat membezakan jarak. Had dekat kamera dijauhkan ikut zoom supaya permukaan yang rapat tidak berebut (berkelip).
// Bila kamera tinggi, tiada apa di atas 9 m, jadi ruang kosong itu dilangkau.
function aturNear() { const n = Math.max(.1, cam.position.distanceTo(kw.target) * .06, (cam.position.y - 9) * .8); if (Math.abs(n - cam.near) > cam.near * .02) { cam.near = n; cam.updateProjectionMatrix(); } }
function kamera(dt) {
  if (zum) { majuZum(dt); return; }
  if (W.auto) { ta -= dt; if (ta <= 0 && W.agents.length) { ta = 11; const c = W.agents.filter(a => a !== W.kejar); const p = c.find(a => a.belon) || pilih(c.length ? c : W.agents); ikut(p); W.auto = true; $('#bAuto').classList.add('hidup'); $('#kad').hidden = true; } }
  const a = W.kejar; if (a?.jauh) { } else if (a) { const p = a.pusat(); sasarR.set(p.x, (a.badan.lena ? .55 : a.duduk ? .85 : 1) - (innerWidth < 760 && !$('#kad').hidden ? .55 : 0), p.z); const L = 1 - Math.exp(-dt * 3.2); camR.copy(cam.position).sub(kw.target); const j = camR.length(), mahu = a.dalamKend ? 12 : Math.min(j, innerWidth < 700 ? 6.2 : 5.6); camR.setLength(j + (mahu - j) * L); if (camR.y / mahu > .5) camR.y += (mahu * .4 - camR.y) * L * .7; kw.target.lerp(sasarR, L); cam.position.copy(kw.target).add(camR); }
  else if (pulang > 0) { const [p, t] = tuju ? [tuju[1], tuju[2]] : PENUH(), L = 1 - Math.exp(-dt * 2.6), k = tuju ? Math.max(1, 1.25 * innerHeight / innerWidth) : 1; pulang -= dt * .45; v1.set(...t); v2.set(...p).sub(v1).multiplyScalar(k).add(v1); kw.target.lerp(v1, L); cam.position.lerp(v2, L); }
  kw.target.x = T.MathUtils.clamp(kw.target.x, -19.4, 31); kw.target.z = T.MathUtils.clamp(kw.target.z, a?.dalamKend ? -21 : -7, 7.2); kw.target.y = T.MathUtils.clamp(kw.target.y, -.1, 2);
  // dekat: boleh pusing satu bulatan penuh, dinding yang menghalang dibuka. Jauh: kembali ke pandangan depan.
  const jr = cam.position.distanceTo(kw.target), dkt = jr < 12.5, az = Math.abs(kw.getAzimuthalAngle()), hz = dkt ? Infinity : Math.max(1.05, az - dt * 2.4); kw.minAzimuthAngle = -hz; kw.maxAzimuthAngle = hz; kw.update();
  const fk = TEMBUS.uFok.value; if (a) fk.set(sasarR.x, Math.max(.75, sasarR.y), sasarR.z); else fk.copy(kw.target).setY(Math.max(.7, kw.target.y)); TEMBUS.uKam.value.copy(cam.position); TEMBUS.uJr.value += ((a ? 2.1 : 3.4) - TEMBUS.uJr.value) * Math.min(1, dt * 4); TEMBUS.uPtg.value += ((dkt ? 1 : 0) - TEMBUS.uPtg.value) * Math.min(1, dt * 4);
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
function maju(dt) { detikKain(dt); W.pj.orang = W.agents.map(a => a.pos); W.pj.kenderaan = W.agents.filter(a => a.kend).map(a => a.kend); W.pj.maju(dt); W.sisi[0]?.next(dt).done && W.sisi.shift(); for (const t of W.pj.meja.concat(W.pj.makan, W.pj.tetamu)) if (t.kembali && !t.guna) { const k = t.kerusi.position; t.kerusi.rotation.y += Math.atan2(Math.sin(t.yaw - t.kerusi.rotation.y), Math.cos(t.yaw - t.kerusi.rotation.y)) * Math.min(1, dt * 3); k.x += (t.x - k.x) * Math.min(1, dt * 2); k.z += (t.z - k.z) * Math.min(1, dt * 2); if (Math.abs(k.x - t.x) + Math.abs(k.z - t.z) < .004) t.kembali = 0; } for (const a of [...W.agents]) { try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; } } aturMesej(dt); aturSolat(dt); aturJumpa(dt); buangPergi(); W.luarM?.maju(dt, W.luar); for (const c of W.anak) if (c.tempat.muka) { const t = c.tempat; t.t += dt; t.muka.position.y = Math.sin(t.t * 1.6) * .004; t.g.rotation.z = (t.ayun || 0) * .03; } ta2 -= dt; if (ta2 < 0) { ta2 = 600; aturKeluarga(); M.kemasApi(); } }
let ta2 = 8;
function bingkai(t) {
  requestAnimationFrame(bingkai); if (uji || !sedia) return; const ms = t - akhir; akhir = t; if (ms <= 0) return;
  // masa dilicinkan supaya langkah kaki tak tersentak bila satu bingkai lewat sedikit
  const mentah = Math.min(.05, ms / 1000); dtLicin += (mentah - dtLicin) * (Math.abs(mentah - dtLicin) > .012 ? .5 : .12); const dt = dtLicin;
  maju(dt); kamera(dt); aturNear(); aturTV(dt); aturBunyi(dt); pr.render(sc, cam); if (W.keadaan === 'live') lapor(dt, W, pr, sc, jawatan); W.belon.maju(dt, papar); kd += dt; if (kd > .4) { kd = 0; isiKad(); }
  bilFps++; masaFps += ms; if (masaFps > 1000) { $('#fps').textContent = Math.round(bilFps * 1000 / masaFps) + ' fps'; bilFps = masaFps = 0; }
  if (ms < 200 && !sedangMuat) { purata += (ms - purata) * .03; if (++kira > 240 && purata > 18.6 && mod === 'auto' && tahap < 3) { setTahap(tahap + 1); SS('tahap', tahap); } }
}
let sedia = false;
let sudah = 0, jumlah = 5; function kemajuan() { sudah++; $('#bar i').style.width = Math.min(100, 20 + sudah / jumlah * 80) + '%';  }

// ---- panel & tetapan
let panelBuka = null; const tirai = $('#tirai');
function tutupPanel() { const p = panelBuka; if (!p) return; panelBuka = null; p.classList.add('tutupan'); p.classList.remove('buka'); tirai.classList.remove('buka'); setTimeout(() => { if (panelBuka !== p) { p.hidden = true; p.classList.remove('tutupan'); } if (!panelBuka) tirai.hidden = true; }, 300); balikZum(); }
const buka = id => { const x = $('#' + id), helai = x.classList.contains('lembaran'); for (const p of document.querySelectorAll('.panel')) p.hidden = p.id !== id || !p.hidden; if (panelBuka && panelBuka !== x) { panelBuka.hidden = true; panelBuka.classList.remove('buka'); panelBuka = null; } if (!helai) { tirai.hidden = true; tirai.classList.remove('buka'); return; } if (panelBuka === x) { tutupPanel(); return; } panelBuka = x; x.hidden = tirai.hidden = false; x.classList.remove('tutupan'); x.offsetWidth; x.classList.add('buka'); tirai.classList.add('buka'); }; tirai.onclick = tutupPanel;
const bukaPapan = () => { lukisPapan(); buka('panelLog'); $('#bLog').classList.remove('baru'); }; $('#bLog').onclick = () => { if (zum) return; zumPapan(); };
const paparSuara = () => { $('#bSuara').classList.toggle('hidup', W.suara.hidup); $('#bSuara').setAttribute('aria-pressed', W.suara.hidup); }; paparSuara(); $('#bSuara').onclick = () => { const h = W.suara.togol(); paparSuara(); nota(!W.suara.ada ? 'Pelayar ini tiada enjin suara.' : !h ? 'Suara ditutup.' : W.suara.melayu ? 'Suara dibuka. Agent sebut mesej sebenar dari channel.' : 'Suara dibuka, tapi peranti ini tiada suara Melayu. Buka aplikasi ini dalam Microsoft Edge untuk dapat suara Melayu percuma.', 5500); if (h && W.suara.ada) W.suara.sebut({ nama: 'Genius', lelaki: false }, 'Suara dibuka.'); }; $('#bSet').onclick = () => { Set2.hlm('utama'); buka('set'); }; $('#status').onclick = () => { Set2.hlm('openbot'); buka('set'); }; let watakBaru = ''; $('#bTambah').onclick = () => { watakBaru = ''; lukisWatak($('#watakBaru'), '', m => watakBaru = m); buka('panelTambah'); }; document.querySelectorAll('.tutup').forEach(b => b.onclick = () => { const p = b.closest('.panel'); if (p) p.hidden = true; else tutupPanel(); });
const watakRumah = (k, kini, lelaki, cb) => { lukisWatak(k, kini, m => m && cb(m)); [...k.children].forEach((x, i) => { const m = Object.keys(PILIHAN)[i - 1]; x.hidden = !m || (m in KOPIAH || LELAKI.has(m)) !== lelaki; }); };
Set2.pasang({ live: () => W.live, adaKunci: () => !!data.kunci, imej: () => TAHAP[tahap][0], watak: watakRumah, keluarga: () => aturKeluarga(), agent: () => W.agents.filter(a => !a.pergi && !a.anak), jawatan, setNama, KEND, ingatKend, tukarKend, lapor: LAPOR, laporHidup, setLapor, tv: () => { bt = 0; }, nota });
// Kunci disimpan sebaik sahaja bentuknya betul. Program PC atau internet terputus tidak membuang apa yang pengguna isi; hanya kunci yang ditolak OpenBot tidak disimpan.
$('#borangKunci').onsubmit = async e => {
  e.preventDefault(); const u = $('#iUrl'), k = $('#iKunci'), r = $('#hasil'), b = e.target.querySelector('button'), lama = data.kunci; r.className = ''; r.textContent = 'Menguji…'; b.disabled = true;
  const simpan = c => { SS('kunci', c); kekalkan(); k.value = ''; log.length = giliran.length = 0; data.siri = 0; data.kali = 0; data.gagal = 0; data.mula(); paparKunci(); }; let c;
  try { if (!k.value.trim() && lama && !u.value.includes(lama.id)) throw Error('Alamat ni lain dari yang disimpan. Isi kunci untuk alamat baru.'); c = Sambungan.urai(u.value, k.value.trim() || lama?.k || ''); const ch = await data.uji(c); simpan(c); r.className = 'ok'; r.textContent = 'Siap dan disimpan. Tersambung ke ' + ch.map(x => x.name).join(', ') + '.'; }
  catch (x) { if (c && !x.tolak) { simpan(c); r.textContent = 'Alamat dan kunci dah disimpan, tak payah isi lagi. Belum bersambung: ' + x.message + ' App akan cuba sendiri sampai dapat.'; } else { r.className = 'ralat'; r.textContent = x.message + (x.tolak && lama ? ' Kunci yang lama masih disimpan.' : ''); } } b.disabled = false;
};
duaKali($('#bPutus'), () => { SS('kunci', null); SS('nama', null); data.nama = {}; data.mula(); paparKunci(); $('#iUrl').value = ''; log.length = giliran.length = 0; catat([]); papanTulis(); senarai(tempatan()); nota('Sambungan dibuang dari peranti ini.'); });
const paparKunci = () => { const c = data.kunci, a = !!c; $('#bPutus').hidden = !a; $('#adaKunci').hidden = !a; if (a) $('#iUrl').value = 'https://signal.openbot.run/v1/mcp/' + c.id; $('#iKunci').required = !a; $('#iKunci').placeholder = a ? 'Kunci dah disimpan. Isi untuk tukar.' : 'Tampal kunci'; }; paparKunci(); if (data.kunci || LS('solatApi')?.url) kekalkan();
$('#borangTambah').onsubmit = e => { e.preventDefault(); const n = $('#iNama').value.trim().slice(0, 24), t = $('#iTugas').value.trim().slice(0, 50); if (!n) return; if (W.agents.some(a => a.nama.toLowerCase() === n.toLowerCase())) { nota('Nama itu dah ada dalam pejabat.'); return; } if (watakBaru) simpanWatak(n, watakBaru); const L = LS('tambah') || []; L.push({ id: 'sendiri-' + Date.now(), nama: n, tugas: t }); SS('tambah', L); e.target.reset(); $('#panelTambah').hidden = true; if (W.live) nota('Pejabat sekarang ikut ahli channel. Tambah agent ini dalam OpenBot untuk dia masuk.', 6000); else { senarai(tempatan()); nota(n + ' sedang masuk pejabat!'); } };

// ---- pasang & kemas kini sendiri
let pasang; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; $('#bPasang').hidden = false; }); addEventListener('appinstalled', () => { $('#bPasang').hidden = true; nota('Aplikasi dah dipasang!'); });
const sendiri = matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (!sendiri) $('#bPasang').hidden = false;
$('#bPasang').onclick = async () => { if (pasang) { pasang.prompt(); await pasang.userChoice; pasang = null; } else buka('panelPasang'); };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
let versi; const semak = async () => { try { const v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; if (versi === 0) return; if (versi && v !== versi) { if (document.activeElement?.matches('input') || !$('#set').hidden) return; versi = 0; setTimeout(() => { SS('tahap', null); location.reload(); }, 9000); } versi = v; } catch { } }; semak(); setInterval(semak, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { akhir = performance.now(); semak(); } });

// ---- segerak: apa yang berubah di peranti lain dipakai terus, tanpa muat semula
let tunggak = [];
function terapAwan(K) {
  if (!sedia) { tunggak.push(...K); return; } const ada = (...k) => k.some(x => K.includes(x)), org = W.agents.filter(a => !a.pergi && !a.rumah);
  if (ada('masa')) M.muatMasa(); if (ada('solatApi')) { M.lupaApi(); M.kemasApi(true); bt = 0; } if (ada('kunci')) { log.length = giliran.length = 0; data.siri = data.kali = data.gagal = 0; paparKunci(); data.mula(); }
  if (ada('tambah') && !W.live) senarai(tempatan()); if (ada('watak')) for (const a of org) if (rupa(a.nama).model !== a.model) tukarWatak(a); if (ada('bos')) aturKeluarga();
  if (ada('label', 'jawatan')) { org.forEach(pasangLabel); lukisPapan(); papanTulis(); } if (ada('jantina')) W.agents.forEach(bacaSuara); if (ada('kend')) for (const a of W.agents) if (!a.anak && ingatKend(a) && ingatKend(a) !== a.kend?.model) pakaiKend(a, ingatKend(a));
  lukisSenarai(); if (W.kejar && $('#ubahNama').hidden && $('#pilihWatak').hidden) { $('#kad .nama').textContent = W.kejar.label || W.kejar.nama; $('#kad .tugas').textContent = jawatan(W.kejar); lukisJns(W.kejar); } Set2.segarHlm();
}
const paparAwan = () => { const a = Segerak.AWAN; $('#rAkaun').textContent = a.ada ? a.ralat ? 'Tertangguh' : a.masa ? 'Disegerak' : 'Menyegerak…' : a.tunggu ? 'Tunggu PC' : 'Belum'; const p = $('#pMasa'); p.className = a.ralat ? 'ralat' : a.ada ? 'ok' : ''; p.textContent = a.ralat || (a.ada ? a.masa ? 'Peranti ini dah sama dengan yang lain. Kali terakhir disegerak ' + new Date(a.masa).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' }) + '.' : 'Menyegerak…' : a.tunggu ? 'Buka office di PC kau (atau peranti lain yang dah masuk) dan tekan Benarkan. Angka peranti ini: ' + a.tunggu : a.mula ? 'Belum ada peranti utama. Buka office di PC yang dah ada kunci OpenBot, dan ia jadi peranti utama sendiri.' : 'Menyemak…'); $('#pUtama').hidden = !a.mula || a.ada; const t = $('#tungguMasuk'); t.hidden = a.ada || !a.tunggu; t.querySelector('b').textContent = a.tunggu;
  // peranti yang belum disambung: jangan suruh pengguna isi kunci semula, kunci itu ada di peranti lain
  document.querySelectorAll('.dariPC').forEach((d, i) => { const ada = i ? !!LS('solatApi')?.url : !!LS('kunci'); d.hidden = ada || !(a.tunggu || a.ada && a.masa); d.replaceChildren(...a.tunggu ? [el('b', '', 'Jangan isi balik dulu'), el('p', '', 'Kalau dah pernah isi di PC, buka office di PC tu dan tekan Benarkan. Semuanya masuk ke sini sendiri.'), el('p', 'no', 'Angka peranti ini: ' + a.tunggu)] : [el('b', '', 'Isi sekali sahaja'), el('p', '', 'Belum ada kunci ni di mana-mana peranti kau. Isi di sini, dan semua peranti dapat.')]); }); };
const paparMinta = async L => { const k = $('#minta'); k.replaceChildren(...await Promise.all(L.slice(0, 3).map(async m => { const d = el('div', 'mnt'), a = el('button', 'ya', 'Benarkan'), b = el('button', 'tak', 'Bukan aku'); a.onclick = async () => { d.remove(); try { await Segerak.benarkan(m); nota(m.nama + ' dah dibenarkan. Tak perlu buat lagi.', 4500); } catch { nota('Tak sempat. Muat semula peranti baru tu dan cuba lagi.', 5000); } }; b.onclick = () => { d.remove(); Segerak.jangan(m); }; d.append(el('b', '', m.nama + ' nak masuk office'), el('p', '', 'Pastikan angka di peranti tu ' + await Segerak.angka(m.pub) + '.'), a, b); return d; }))); };
duaKali($('#pUtama'), () => Segerak.jadiUtama().catch(() => nota('Tak berjaya. Cuba lagi.')));
if (!navigator.webdriver && !uji || localStorage.emu === '1') Segerak.mula({ papar: paparAwan, terap: terapAwan, langsung: o => data.terimaAwan(o), minta: paparMinta, masuk() { kekalkan(); nota('Siap. Peranti ini dah sama dengan yang lain.', 5000); } });

(async () => {
  try { await Promise.all([document.fonts.load('60px Bangers'), document.fonts.load('800 60px Montserrat'), document.fonts.load('700 40px "Comic Neue"')]); } catch { }
  W.pj = new Pejabat(sc); W.luarM = binaLuar(W.pj); W.peta = new Peta(W.pj); await muatGerak('aset/gerak.json'); $('#bar i').style.width = '20%'; requestAnimationFrame(bingkai);
  const ingat = data.kunci && LS('ahli'), L = ingat || tempatan(); jumlah = L.length; await senarai(L, true); await aturKeluarga(); $('#bar i').style.width = '100%'; if (uji) setTahap(2); else ukur(); sedia = true; akhir = performance.now(); $('#muat').classList.add('siap'); data.mula(); if (tunggak.length) { const K = tunggak; tunggak = []; terapAwan(K); }
  setInterval(() => { if (W.live) SS('ahli', W.agents.filter(a => !a.rumah).map(({ id, nama, tugas }) => ({ id, nama, tugas }))); }, 15000);
  window.siap = true;
})().catch(e => { console.error(e); $('#muat p').textContent = 'Pejabat gagal dibuka: ' + e.message + '. Cuba muat semula.'; });
if (uji) window.HQ = { SIKAP, binaKend, KEND, tukarKend, jawatan, setNama, tulisLaporan, gambarLaporan, bilikDi, pr, sc, W, tukarWatak, simpanWatak, pergi, BILIK, TEMBUS, waktuKini, T, cam, kw, maju, mulaTemu, senarai, data, log, ASAL, catat, giliran, render() { aturNear(); pr.render(sc, cam); W.belon.maju(0, papar); }, langkah(s, dt = 1 / 30) { for (let t = 0; t < s; t += dt) { maju(dt); W.belon.maju(dt, papar); } }, ikut, M, aturKeluarga, simpanBos, tetapBos, zumTV, zumJam, zumPapan, majuZum, aturTV, get zum() { return zum; }, balikZum, aturNear, buka, set: Set2, suruh, lihat(p, t) { kw.target.set(...t); cam.position.set(...p); kw.update(); }, kamera };
