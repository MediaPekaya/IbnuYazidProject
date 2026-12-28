// Terbangkan drone HELANG X dari menara. SDK dimuat dari laman drone hanya bila pengguna tekan Terbang, jadi office dibuka tanpa beban tambahan.
// Tetapan 'drone' (URL dan drone setiap menara) sama di semua peranti; API key kekal dalam peranti ini dan hanya dihantar ke laman drone itu sendiri.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { LS, SS } from './data.js';
import { siapShader } from './pudar.js';
import { MENARA, petak } from './menara.js';
export const URL_DRONE = 'https://drone-helang-x.web.app', DIBENAR = new Set([URL_DRONE]);
const $ = s => document.querySelector(s), G = { x1: -200, x2: 200, z1: -60, z2: 250, s: .5 };
export const tetapDrone = () => { const o = LS('drone') || {}; return { url: DIBENAR.has(o.url) ? o.url : URL_DRONE, m: o.m && typeof o.m === 'object' ? o.m : {} }; };
export function simpanDrone(x) { SS('drone', { ...tetapDrone(), ...x }); }
export function semakUrl(u) { u = String(u || '').trim(); if (!u) return URL_DRONE; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; let q; try { q = new URL(u); } catch { throw Error('URL tak betul.'); } if (!DIBENAR.has(q.origin)) throw Error('Setakat ni hanya ' + URL_DRONE + ' dibenarkan, supaya laman lain tak boleh ambil alih office.'); return q.origin; }
// kunci terikat pada alamat asalnya
export const kunciDrone = () => { const k = LS('droneKunci'); return k && k.u === tetapDrone().url ? k.k : ''; }, simpanKunci = k => SS('droneKunci', k ? { u: tetapDrone().url, k } : null);

export function binaDron({ W, sc, cam, kw, pr, lukis, nota, ringan, mula: keMenara, bila }) {
  const MN = W.pj.bandar.istana.luar.menara, D = { d: null, i: -1, sibuk: 0 }; let peta = null, darat = 0, sdk = null, sisi = 0; // sisi: kamera mula dari tepi supaya tiang antena tidak menghalang, kemudian berpusing ke belakang drone
  const terap = () => { const m = tetapDrone().m; MN.tetap = MENARA.map((_, i) => m[i]); MN.segar(); }; terap();
  // peta ketinggian kompleks: gambar kedalaman dari atas, sekali sahaja, supaya drone tak tembus bangunan, menara dan pokok
  function ukurTinggi() {
    const w = (G.x2 - G.x1) / G.s, h = (G.z2 - G.z1) / G.s, Y = 90, k = new T.OrthographicCamera(G.x1, G.x2, -G.z1, -G.z2, 0, Y + 2), rt = new T.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4), m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); k.position.set(0, Y, 0); k.rotation.x = -Math.PI / 2; k.updateMatrixWorld(); m.blending = T.NoBlending;
    const sorok = [], x = o => { if (o?.visible) { o.visible = false; sorok.push(o); } }, papar = []; for (const a of W.orangLuar || W.agents) x(a.badan.akar); for (const q of W.pj.kenderaan || []) x(q); x(W.pj.bandar.langit); for (const a of W.pj.bandar.awan) x(a); sc.traverse(o => { if (o.isPoints || o.isSprite || o.isLine) x(o); }); for (const z of Object.values(W.pj.zon)) for (let o = z.bumbung; o && o !== sc; o = o.parent) if (!o.visible) { o.visible = true; papar.push(o); } for (const o of W.pj.bandar.g.children) if (!o.visible && !sorok.includes(o)) { o.visible = true; papar.push(o); }
    const lama = pr.getRenderTarget(), au = pr.shadowMap.autoUpdate, lt = sc.background, cl = pr.getClearColor(new T.Color()).clone(), ca = pr.getClearAlpha(); sc.background = null; pr.shadowMap.autoUpdate = false; sc.overrideMaterial = m; pr.setRenderTarget(rt); pr.setClearColor('#ffffff', 1); pr.clear(); pr.render(sc, k); pr.readRenderTargetPixels(rt, 0, 0, w, h, px); sc.overrideMaterial = null; pr.setRenderTarget(lama); pr.setClearColor(cl, ca); pr.shadowMap.autoUpdate = au; sc.background = lt; for (const o of sorok) o.visible = true; for (const o of papar) o.visible = false; rt.dispose(); m.dispose();
    const H = new Float32Array(w * h), u = 255 / 256; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = ((h - 1 - j) * w + i) * 4, d = u * (px[p] / 255 + px[p + 1] / 255 / 256 + px[p + 2] / 255 / 65536 + px[p + 3] / 255 / 16777216); H[j * w + i] = d > .999 ? 0 : Math.max(0, Y - d * (Y + 2)); } peta = { H, w, h };
  }
  const tinggi = (x, z) => { if (!peta) return 0; const i = Math.floor((x - G.x1) / G.s), j = Math.floor((z - G.z1) / G.s); return i < 0 || j < 0 || i >= peta.w || j >= peta.h ? 0 : peta.H[j * peta.w + i]; };
  // lantai di bawah drone; untuk kamera, benda yang lebih tinggi sedikit pun dikira supaya kamera tak masuk ke dalam bangunan
  const aras = (x, z) => { const p = D.f?.p, h = tinggi(x, z); if (!p) return h; const j = Math.hypot(x - p.x, z - p.z); return j < .02 ? (h > p.y + .5 ? 0 : h) : j < 16 ? (h > p.y + 4 ? 0 : h) : h; };
  const langgar = (p, r, o) => { r = Math.max(r, .35); const n = Math.ceil(r / G.s), ci = Math.floor((p.x - G.x1) / G.s), cj = Math.floor((p.z - G.z1) / G.s); let ada = false, X = 0, Z = 0; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const i = ci + a, j = cj + b; if (!peta || i < 0 || j < 0 || i >= peta.w || j >= peta.h || peta.H[j * peta.w + i] < p.y + .5) continue; const x1 = G.x1 + i * G.s, z1 = G.z1 + j * G.s, dx = p.x - T.MathUtils.clamp(p.x, x1, x1 + G.s), dz = p.z - T.MathUtils.clamp(p.z, z1, z1 + G.s), d = Math.hypot(dx, dz); if (d >= r) continue; ada = true; if (d > 1e-4) { const k = (r - d) / d; if (Math.abs(dx * k) > Math.abs(X)) X = dx * k; if (Math.abs(dz * k) > Math.abs(Z)) Z = dz * k; } else { const q = p.x - (x1 + G.s / 2), s = p.z - (z1 + G.s / 2); if (Math.abs(q) > Math.abs(s)) X = Math.sign(q || 1) * r; else Z = Math.sign(s || 1) * r; } } if (ada) o.set(X, 0, Z); return ada; };
  // dua kayu bedik di skrin sentuh: kiri naik turun dan pusing, kanan gerak
  const kayu = $('#kayu'); for (const [n, el] of [['kiri', kayu.children[0]], ['kanan', kayu.children[1]]]) { const t = el.querySelector('i'); let id = null; const set = e => { const b = el.getBoundingClientRect(), R = b.width / 2, x = (e.clientX - b.left - R) / (R * .72), y = (e.clientY - b.top - R) / (R * .72), l = Math.max(1, Math.hypot(x, y)); t.style.transform = `translate(${x / l * R * .55}px,${y / l * R * .55}px)`; if (D.d) { const h = v => Math.abs(v) < .12 ? 0 : v; D.d.kawal.kayu[n] = [h(x / l), h(-y / l)]; } }, henti = e => { if (e.pointerId !== id) return; id = null; t.style.transform = ''; if (D.d) D.d.kawal.kayu[n] = [0, 0]; }; el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); set(e); e.preventDefault(); }); el.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); el.addEventListener('pointerup', henti); el.addEventListener('pointercancel', henti); }
  const papar = m => { document.body.classList.toggle('dron', m); kayu.hidden = !m; kw.enabled = !m; bila?.(m); };
  const muatSdk = () => sdk ??= import(/* @vite-ignore */ tetapDrone().url + '/sdk.js').catch(e => { sdk = null; throw e; });
  async function terbang(i) {
    if (D.sibuk) return; if (D.d) { if (D.i === i) { D.d.masuk(); return; } tamat(); } const J = MN.di(i); if (!J) { nota('Menara ' + (i + 1) + ' belum ada drone.', 3000); return; } if (!navigator.onLine) { nota('Perlu internet untuk terbangkan drone.', 3500); return; }
    D.sibuk = 1; keMenara(i); nota('Menyiapkan ' + J.nama + '…', 60000); let d = null; const p = petak(MENARA[i]);
    try {
      const { pasangDrone } = await muatSdk(); ukurTinggi(); d = await pasangDrone({ THREE: T, scene: sc, renderer: pr, camera: cam, kunci: kunciDrone(), model: J.id, pos: [p.x, MN.TN + p.y, p.z], yaw: p.yaw, skala: J.s, aras, langgar, had: 1500, siling: 400, ringan, hud: true, bunyi: true, bila: m => { if (m) darat = 0; papar(m); if (!m && D.d?.f.terbang) { D.d.f.pulang(); nota(J.nama + ' pulang sendiri ke menara.', 3500); } } });
      if (d.M?.nama !== J.nama) { d.buang(); throw Error('Drone ' + J.nama + ' belum ada dalam laman drone.'); } d.drone.g.visible = d.dok.g.visible = false; await siapShader(pr, d.drone.g, cam, sc); await siapShader(pr, d.dok.g, cam, sc); d.drone.g.visible = d.dok.g.visible = true;
      Object.assign(D, { d, f: d.f, i, J }); MN.sorok = i; MN.segar(); d.masuk(); d.S.lampu = !!W.pj.malam; d.pandang('ekor'); sisi = d.S.ekor.a = .82; d.f.naik(); d.hud?.kini(); nota(ringan ? 'Kayu kiri: naik, turun, pusing. Kayu kanan: gerak.' : 'W A S D atau anak panah untuk gerak, Q E pusing, Space dan Shift naik turun, B keluar.', 6000);
    } catch (e) { console.warn('Drone', e); if (d && !D.d) try { d.buang(); } catch { } papar(false); nota(/^Drone /.test(e.message) ? e.message : 'Drone tak dapat dimuat. Semak internet dan cuba lagi.', 5000); } finally { D.sibuk = 0; }
  }
  function tamat() { const d = D.d; if (!d) return; D.d = D.f = null; D.i = -1; MN.sorok = -1; MN.segar(); d.buang(); papar(false); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && D.d?.S.masuk) D.d.keluar(); });
  // drone baharu yang ditambah di laman drone selepas office ini diterbitkan: senarainya dibaca, modelnya dimuat, dan terus duduk di menara seterusnya
  async function drone_baharu() {
    let L; const u = tetapDrone().url; try { const r = await fetch(u + '/armada.json', { cache: 'no-store' }); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return; L = await r.json(); } catch { return; }
    const ok = v => typeof v === 'string' && /^[a-z0-9-]{1,30}$/.test(v), l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); for (const j of Array.isArray(L?.drone) ? L.drone.slice(0, 20) : []) { if (!ok(j.id) || !ok(j.fail) || !ok(j.dok) || ![j.h, j.x, j.z, j.t].every(Number.isFinite) || MN.jenis.some(q => q.id === j.id)) continue; try { const [a, b] = await Promise.all([j.fail, j.dok].map(f => l.loadAsync(`${u}/aset/${f}-ringan.glb`))), C = {}; for (const k in j.warna || {}) C[k] = new T.Color(j.warna[k]); for (const [n, s] of [['PintuKa', -1], ['PintuKi', 1]]) b.scene.traverse(o => { if (o.name === n) o.rotateZ(s * (+j.buka || 1.5)); }); if (j.putar) { b.scene.rotation.y = Math.PI / 2; } MN.tambah({ id: j.id, nama: String(j.nama).slice(0, 24), ket: String(j.ket || '').slice(0, 40), h: j.h, x: j.x, z: j.z, t: j.t, putar: j.putar ? 1 : 0 }, a.scene, b.scene, n => C[n]); } catch (e) { console.warn('Drone baharu', j.id, e); } }
  }
  setTimeout(drone_baharu, 4000);
  Object.defineProperties(D, { masuk: { get: () => !!D.d?.S.masuk }, pusat: { get: () => D.d.pi } }); return Object.assign(D, { terbang, tamat, terap, drone_baharu, ukurTinggi, tinggi,
    dt(x) { const d = D.d; if (!d) return x; const q = d.dt(x); if (sisi) { const p = d.f.p, m = petak(MENARA[D.i]); if (d.S.ekor.a !== sisi) sisi = 0; else if (Math.hypot(p.x - m.x, p.z - m.z) > 5) { sisi *= Math.exp(-x * 1.6); if (sisi < .01) sisi = 0; d.S.ekor.a = sisi; } } if (!d.S.masuk) { darat = d.f.terbang ? 0 : darat + x; if (darat > 1.2) tamat(); } return q; },
    lukis() { D.d ? D.d.lukis(lukis) : lukis(); } });
}
