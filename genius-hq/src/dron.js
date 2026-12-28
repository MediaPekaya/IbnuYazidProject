// Terbangkan drone HELANG X dari menara. SDK dimuat dari laman drone hanya bila pengguna tekan Terbang, jadi office dibuka tanpa beban tambahan.
// Tetapan 'drone' (drone di setiap menara) sama di semua peranti; API key kekal dalam peranti ini dan hanya dihantar ke laman drone itu sendiri.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { LS, SS } from './data.js';
import { siapShader } from './pudar.js';
import { MENARA, petak, skala } from './menara.js';
export const URL_DRONE = 'https://drone-helang-x.web.app', LAMAN = new URL(URL_DRONE).origin;
const G = { x1: -200, x2: 200, z1: -60, z2: 250, s: .5 };
export const tetapDrone = () => { const o = LS('drone') || {}; return { m: o.m && typeof o.m === 'object' ? o.m : {} }; };
export function simpanDrone(m) { SS('drone', { m }); }
export const urlDrone = id => URL_DRONE + '/' + id;
// setiap drone ada URL sendiri (contoh .../kilat). Pulangkan id drone itu; hanya laman drone Genius Digital diterima
export function dariUrl(u, jenis) { u = String(u || '').trim(); if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u; let q; try { q = new URL(u); } catch { throw Error('URL tak betul.'); } if (q.origin !== LAMAN) throw Error('Hanya URL dari ' + URL_DRONE + ' diterima, supaya laman lain tak boleh ambil alih office.'); const id = q.pathname.split('/').filter(Boolean)[0] || 'helang'; if (!jenis.some(j => j.id === id)) throw Error('Drone "' + id.slice(0, 24) + '" tak dijumpai di laman drone.'); return id; }
// setiap drone ada API key sendiri. Kekal dalam peranti ini sahaja
const kunci = () => { const o = LS('droneKunci'); return o && typeof o === 'object' ? o : {}; };
export const kunciDrone = id => kunci()[id] || '', simpanKunci = (id, k) => { const o = kunci(); if (k) o[id] = k; else delete o[id]; SS('droneKunci', o); };

export function binaDron({ W, sc, cam, kw, pr, lukis, nota, ringan, mula: keMenara, bila, audio }) {
  const MN = W.pj.bandar.istana.luar.menara, D = { d: null, i: -1, sibuk: 0, akan: -1 }; let peta = null, darat = 0, sdk = null, sisi = 0; // sisi: kamera mula dari tepi supaya tiang antena tidak menghalang, kemudian berpusing ke belakang drone
  const terap = () => { const m = tetapDrone().m; MN.tetap = MENARA.map((_, i) => m[i]); MN.segar(); }; terap();
  // peta ketinggian kompleks: gambar kedalaman dari atas, sekali sahaja, supaya drone tak tembus bangunan, menara dan pokok
  function ukurTinggi() {
    const w = (G.x2 - G.x1) / G.s, h = (G.z2 - G.z1) / G.s, Y = 90, k = new T.OrthographicCamera(G.x1, G.x2, -G.z1, -G.z2, 0, Y + 2), rt = new T.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4), m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); k.position.set(0, Y, 0); k.rotation.x = -Math.PI / 2; k.updateMatrixWorld(); m.blending = T.NoBlending;
    const sorok = [], x = o => { if (o?.visible) { o.visible = false; sorok.push(o); } }, papar = []; for (const a of W.orangLuar || W.agents) x(a.badan.akar); for (const q of W.pj.kenderaan || []) x(q); x(W.pj.bandar.langit); for (const a of W.pj.bandar.awan) x(a); sc.traverse(o => { if (o.isPoints || o.isSprite || o.isLine) x(o); }); for (const z of Object.values(W.pj.zon)) for (let o = z.bumbung; o && o !== sc; o = o.parent) if (!o.visible) { o.visible = true; papar.push(o); } for (const o of W.pj.bandar.g.children) if (!o.visible && !sorok.includes(o)) { o.visible = true; papar.push(o); }
    const lama = pr.getRenderTarget(), au = pr.shadowMap.autoUpdate, lt = sc.background, cl = pr.getClearColor(new T.Color()).clone(), ca = pr.getClearAlpha(); sc.background = null; pr.shadowMap.autoUpdate = false; sc.overrideMaterial = m; pr.setRenderTarget(rt); pr.setClearColor('#ffffff', 1); pr.clear(); pr.render(sc, k); pr.readRenderTargetPixels(rt, 0, 0, w, h, px); sc.overrideMaterial = null; pr.setRenderTarget(lama); pr.setClearColor(cl, ca); pr.shadowMap.autoUpdate = au; sc.background = lt; for (const o of sorok) o.visible = true; for (const o of papar) o.visible = false; rt.dispose(); m.dispose();
    const H = new Float32Array(w * h), u = 255 / 256; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = ((h - 1 - j) * w + i) * 4, d = u * (px[p] / 255 + px[p + 1] / 255 / 256 + px[p + 2] / 255 / 65536 + px[p + 3] / 255 / 16777216); H[j * w + i] = d > .999 ? 0 : Math.max(0, Y - d * (Y + 2)); } peta = { H, w, h };
  }
  // rumah drone sendiri bukan halangan: petak tapaknya diratakan ke aras lantai, supaya drone boleh turun masuk
  function lapangkan(x, z, r, y) { const n = Math.ceil(r / G.s), ci = Math.floor((x - G.x1) / G.s), cj = Math.floor((z - G.z1) / G.s); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const i = ci + a, j = cj + b; if (a * a + b * b <= (r / G.s) ** 2 && i >= 0 && j >= 0 && i < peta.w && j < peta.h) peta.H[j * peta.w + i] = Math.min(peta.H[j * peta.w + i], y); } }
  const tinggi = (x, z) => { if (!peta) return 0; const i = Math.floor((x - G.x1) / G.s), j = Math.floor((z - G.z1) / G.s); return i < 0 || j < 0 || i >= peta.w || j >= peta.h ? 0 : peta.H[j * peta.w + i]; };
  // lantai di bawah drone; untuk kamera, benda yang lebih tinggi sedikit pun dikira supaya kamera tak masuk ke dalam bangunan
  const aras = (x, z) => { const p = D.f?.p, h = tinggi(x, z); if (!p) return h; const j = Math.hypot(x - p.x, z - p.z); return j < .02 ? (h > p.y + .5 ? 0 : h) : j < 16 ? (h > p.y + 4 ? 0 : h) : h; };
  const langgar = (p, r, o) => { r = Math.max(r, .35); const n = Math.ceil(r / G.s), ci = Math.floor((p.x - G.x1) / G.s), cj = Math.floor((p.z - G.z1) / G.s); let ada = false, X = 0, Z = 0; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const i = ci + a, j = cj + b; if (!peta || i < 0 || j < 0 || i >= peta.w || j >= peta.h || peta.H[j * peta.w + i] < p.y + .5) continue; const x1 = G.x1 + i * G.s, z1 = G.z1 + j * G.s, dx = p.x - T.MathUtils.clamp(p.x, x1, x1 + G.s), dz = p.z - T.MathUtils.clamp(p.z, z1, z1 + G.s), d = Math.hypot(dx, dz); if (d >= r) continue; ada = true; if (d > 1e-4) { const k = (r - d) / d; if (Math.abs(dx * k) > Math.abs(X)) X = dx * k; if (Math.abs(dz * k) > Math.abs(Z)) Z = dz * k; } else { const q = p.x - (x1 + G.s / 2), s = p.z - (z1 + G.s / 2); if (Math.abs(q) > Math.abs(s)) X = Math.sign(q || 1) * r; else Z = Math.sign(s || 1) * r; } } if (ada) o.set(X, 0, Z); return ada; };
  const papar = m => { document.body.classList.toggle('dron', m); kw.enabled = !m; bila?.(m); };
  const muatSdk = () => sdk ??= import(/* @vite-ignore */ URL_DRONE + '/sdk.js').catch(e => { sdk = null; throw e; });
  async function terbang(i) {
    if (D.sibuk) return; if (D.d) { if (D.i === i) { D.d.masuk(); return; } tamat(); } const J = MN.di(i); if (!J) { nota(MENARA[i].nama + ' belum ada drone.', 3000); return; } if (!navigator.onLine) { nota('Perlu internet untuk terbangkan drone.', 3500); return; }
    D.sibuk = 1; D.akan = i; keMenara(i); nota('Menyiapkan ' + J.nama + '…', 60000); let d = null; const p = petak(MENARA[i]);
    try {
      const { pasangDrone } = await muatSdk(); ukurTinggi(); lapangkan(p.x, p.z, MENARA[i].besar ? 8.2 : 2.3, MN.TN + p.y); d = await pasangDrone({ THREE: T, scene: sc, renderer: pr, camera: cam, kunci: kunciDrone(J.id), model: J.id, pos: [p.x, MN.TN + p.y, p.z], yaw: p.yaw, skala: skala(J, MENARA[i]), aras, langgar, had: 1500, siling: 400, ringan, hud: true, bunyi: true, audio, bila: m => { if (m) darat = 0; papar(m); if (!m && D.d?.f.terbang) { D.d.f.pulang(); nota(J.nama + ' pulang sendiri ke menara.', 3500); } } });
      if (d.M?.nama !== J.nama) { d.buang(); throw Error('Drone ' + J.nama + ' belum ada dalam laman drone.'); } d.drone.g.visible = d.dok.g.visible = false; await siapShader(pr, d.drone.g, cam, sc); await siapShader(pr, d.dok.g, cam, sc); await d.panaskan?.(); d.drone.g.visible = d.dok.g.visible = true; d.f.pintu = MN.q[i];
      Object.assign(D, { d, f: d.f, i, J }); MN.sorok = i; MN.segar(); d.masuk(); d.S.lampu = !!W.pj.malam; d.pandang('ekor'); sisi = d.S.ekor.a = .82; d.f.naik(); d.hud?.kini(); nota(ringan ? 'Kayu kiri: naik, turun, pusing. Kayu kanan: gerak. Butang tiga titik: tukar pandangan, rakam, keluar.' : 'W A S D atau anak panah untuk gerak, Q E pusing, Space dan Shift naik turun, B keluar.', 6000);
    } catch (e) { console.warn('Drone', e); if (d && !D.d) try { d.buang(); } catch { } papar(false); nota(/^Drone /.test(e.message) ? e.message : 'Drone tak dapat dimuat. Semak internet dan cuba lagi.', 5000); } finally { D.sibuk = 0; D.akan = -1; }
  }
  function tamat() { const d = D.d; if (!d) return; MN.q[D.i] = d.f.pintu; D.d = D.f = null; D.i = -1; MN.sorok = -1; MN.segar(); d.buang(); papar(false); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && D.d?.S.masuk) D.d.keluar(); });
  // drone baharu yang ditambah di laman drone selepas office ini diterbitkan: senarainya dibaca, modelnya dimuat, dan terus duduk di menara seterusnya
  async function drone_baharu() {
    let L; const u = URL_DRONE; try { const r = await fetch(u + '/armada.json', { cache: 'no-store' }); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return; L = await r.json(); } catch { return; }
    const ok = v => typeof v === 'string' && /^[a-z0-9-]{1,30}$/.test(v), l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); for (const j of Array.isArray(L?.drone) ? L.drone.slice(0, 20) : []) { if (!ok(j.id) || !ok(j.fail) || !ok(j.dok) || ![j.h, j.x, j.z, j.t].every(Number.isFinite) || MN.jenis.some(q => q.id === j.id)) continue; try { const [a, b] = await Promise.all([j.fail, j.dok].map(f => l.loadAsync(`${u}/aset/${f}-ringan.glb`))), C = {}; for (const k in j.warna || {}) C[k] = new T.Color(j.warna[k]); if (j.putar) { b.scene.rotation.y = Math.PI / 2; } MN.tambah({ id: j.id, nama: String(j.nama).slice(0, 24), ket: String(j.ket || '').slice(0, 40), h: j.h, x: j.x, z: j.z, t: j.t, putar: j.putar ? 1 : 0, buka: +j.buka || 1.5 }, a.scene, b.scene, n => C[n]); } catch (e) { console.warn('Drone baharu', j.id, e); } }
  }
  setTimeout(drone_baharu, 4000);
  Object.defineProperties(D, { masuk: { get: () => !!D.d?.S.masuk }, pusat: { get: () => D.d.pi } }); return Object.assign(D, { terbang, tamat, terap, drone_baharu, ukurTinggi, tinggi,
    dt(x) { const d = D.d; if (!d) return x; if (d.bunyi) d.bunyi.redup = W.azan?.kini ? .12 : 1; const q = d.dt(x); if (sisi) { const p = d.f.p, m = petak(MENARA[D.i]); if (d.S.ekor.a !== sisi) sisi = 0; else if (Math.hypot(p.x - m.x, p.z - m.z) > 5) { sisi *= Math.exp(-x * 1.6); if (sisi < .01) sisi = 0; d.S.ekor.a = sisi; } } if (!d.S.masuk) { darat = d.f.terbang ? 0 : darat + x; if (!d.f.terbang && d.f.tunggu > 1.2) d.f.tunggu = 1.2; /* kipas berhenti, rumah tutup sendiri, barulah drone pameran menggantikannya */ if (darat > .5 && d.f.pintu <= 0 || darat > 14) tamat(); } return q; },
    lukis() { D.d ? D.d.lukis(lukis) : lukis(); } });
}
