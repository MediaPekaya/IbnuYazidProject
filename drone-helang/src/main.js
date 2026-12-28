import * as T from 'three';
import { MODEL, modelSah, lajuMaks } from './model.js';
import { warnaModel } from './warna.js';
import { muatTekstur, buatBahan, VARIAN } from './bahan.js';
import { Drone, Dok, muatKokpit } from './drone.js';
import { Penerbangan, LANGKAH, MOD, modBoleh, letakGimbal, fov } from './terbang.js';
import { Kawalan } from './kawalan.js';
import { Dunia, CUACA } from './dunia.js';
import { envDariImej } from './env.js';
import { Pos, GAYA } from './pos.js';
import { Enkoder, Pita, MUTU, FOTO, keBlob, kecilkan } from './rakam.js';
import * as simpan from './simpan.js';
import { Bunyi } from './bunyi.js';
import { kanvasSkrin, skrinPenerbangan, masaTeks } from './skrin.js';
import { binaStudio } from './studio.js';
import { binaGaleri } from './galeri.js';
import { binaApi } from './halapi.js';
import { binaPasang } from './pasang.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], kanvas = $('#k'), { clamp, lerp } = T.MathUtils, Q = new URLSearchParams(location.search);
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('hlx_' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('hlx_' + k, JSON.stringify(v)); } catch { /* mod peribadi */ } } };
let tM; export const mesej = (t, ms = 2600) => { const m = $('#mesej'); m.textContent = t; m.classList.add('on'); clearTimeout(tM); tM = setTimeout(() => m.classList.remove('on'), ms); };
const SKRIN = window.LYR, sentuh = SKRIN.sentuh, ringan = Q.has('ringan') || (!Q.has('penuh') && sentuh); // semua telefon dan tablet, tidak kira saiz RAM
// telefon dan tablet: bayang 4 bacaan (asal 16)
if (ringan) { const C = T.ShaderChunk, a = C.shadowmap_pars_fragment.indexOf('shadow = (', C.shadowmap_pars_fragment.indexOf('SHADOWMAP_TYPE_PCF_SOFT')), b = C.shadowmap_pars_fragment.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a); C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, a) + 'shadow = mix( mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( dx, 0. ), shadowCoord.z ), f.x ), mix( texture2DCompare( shadowMap, uv + vec2( 0., dy ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ), f.y );\n' + C.shadowmap_pars_fragment.slice(b); }
const r = new T.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
const pos = new Pos(r, { sampel: 4, aras: ringan ? 5 : 7 }), posK = new Pos(r, { sampel: ringan ? 0 : 2, aras: 3 }); posK.kuatBloom = .04;
const kam = new T.PerspectiveCamera(50, 16 / 9, .05, 9000), kamG = new T.PerspectiveCamera(41, 16 / 9, .03, 9000), kamO = new T.PerspectiveCamera(50, 16 / 9, .05, 20), bunyi = new Bunyi();
// setiap drone ada alamat sendiri: /kilat membuka KILAT
const ALAMAT = document.querySelector('meta[name=drone]')?.content || '', laluan = () => ALAMAT ? `/${S.model}/` : location.pathname;
const S = { hal: 'terbang', v: 'ekor', mutu: '4k60', sumber: ls.get('sumber', 'kamera'), model: modelSah(Q.get('drone') || ALAMAT || ls.get('model', 'helang')), rakam: null, sibuk: false, masa: 0, lampu: false, iw: 2, ih: 2, orb: { a: .7, b: .28, d: 2.4 }, ekor: { a: 0, b: .22, d: 1.75 }, kepala: { a: 0, b: -.17 }, vk: new T.Vector3(), ey: 0, aras: 0, tahap: 0 };
let dunia, drone, dok, kokpit, terbang, kawal, studio, B, MD = MODEL.helang;
const muat = (f, t) => { $('#muatB').style.width = f * 100 + '%'; if (t) $('#muatT').textContent = t; };

// ---------- kokpit: adegan berasingan, dilukis atas dunia ----------
const adK = new T.Scene(), mK = new T.DirectionalLight('#fff', 2), skrinK = [];
const rtSuap = new T.WebGLRenderTarget(ringan ? 480 : 960, ringan ? 270 : 540, { type: T.HalfFloatType, samples: ringan ? 0 : 2, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
rtSuap.texture.repeat.set(1, -1); rtSuap.texture.offset.set(0, 1);
function siapKokpit() { adK.add(kokpit.g, mK, mK.target); skrinK[0] = kanvasSkrin(768, 456); skrinK[2] = kanvasSkrin(768, 456); [skrinK[0].t, rtSuap.texture, skrinK[2].t].forEach((t, i) => { const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); kokpit.skrin[i].material = m; if (i !== 1) m.color.setScalar(1.5); }); }
const lukisSkrin = () => skrinPenerbangan(skrinK, terbang, { peta, L: dunia.L, dok: dunia.dok, rakam: S.rakam ? S.rakam.pita.n / 120 : -1 });
let peta; function lukisPeta() { const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n), s = dunia.N / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * s | 0) * dunia.N + (i * s | 0), h = dunia.H[k], o = (j * n + i) * 4, l = .55 + (dunia.nrm[k * 4] / 255 + dunia.nrm[k * 4 + 2] / 255 - 1) * 1.1, g = dunia.hutan[k]; const q = h < 0 ? [10 + Math.max(0, 40 + h * 3), 62 + Math.max(0, 90 + h * 6), 92 + Math.max(0, 70 + h * 4)] : h < 2.4 ? [214, 196, 150] : [96 - g * 40 + h * .3, 124 - g * 34 + h * .25, 66 - g * 22 + h * .2]; for (let u = 0; u < 3; u++) d.data[o + u] = q[u] * (h < 0 ? 1 : .55 + l * .85); d.data[o + 3] = 255; } x.putImageData(d, 0, 0); peta = c; }

// ---------- pandangan ----------
const eul = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), q2 = new T.Quaternion(), a1 = new T.Vector3(), a2 = new T.Vector3(), pI = new T.Vector3();
const bungkus = a => Math.atan2(Math.sin(a), Math.cos(a));
function langkahPandang(dt) { const f = terbang; S.vk.lerp(f.v, 1 - Math.exp(-dt * 5)); S.ey += bungkus(f.yaw - S.ey) * (1 - Math.exp(-dt * 3.2)); }
// fizik 120 Hz, skrin 60/90/120 Hz: semua sudut diinterpolasi supaya kamera tidak tersentak
const st = { q: new T.Quaternion(), vk: new T.Vector3(), yaw: 0, pitch: 0, roll: 0, gy: 0, gp: 0, f: 24, rpm: 0, ey: 0 }, s0 = { q: new T.Quaternion(), vk: new T.Vector3() }, putarL = (a, b, u) => a + bungkus(b - a) * u;
const simpanS = () => { const f = terbang; s0.q.copy(f.q); s0.vk.copy(S.vk); for (const k of ['yaw', 'pitch', 'roll', 'gy', 'gp', 'f', 'rpm']) s0[k] = f[k]; s0.ey = S.ey; };
function kini(u) { const f = terbang; if (u >= 1 || s0.yaw === undefined) { st.q.copy(f.q); st.vk.copy(S.vk); for (const k of ['yaw', 'pitch', 'roll', 'gy', 'gp', 'f', 'rpm']) st[k] = f[k]; st.ey = S.ey; return; } st.q.slerpQuaternions(s0.q, f.q, u); st.vk.lerpVectors(s0.vk, S.vk, u); for (const k of ['pitch', 'roll', 'gy', 'gp', 'f', 'rpm']) st[k] = lerp(s0[k], f[k], u); st.yaw = putarL(s0.yaw, f.yaw, u); st.ey = putarL(s0.ey, S.ey, u); }
const tinggiKam = p => p.y + MD.gimbal[1] - dunia.arasDrone(p.x, p.z);
function letakPandang(p) {
  const f = st, v = S.v; if (v === 'gimbal') { letakGimbal(kam, { p, q: f.q, yaw: f.yaw, gy: f.gy, gp: f.gp, f: f.f, rpm: f.rpm, tinggi: tinggiKam(p) }, 1, MD); return; } kam.userData.sorok = false; { const nr = MD.saiz < .3 ? .02 : MD.saiz > 4 ? .3 : .05; if (kam.near !== nr) { kam.near = nr; kam.updateProjectionMatrix(); } }
  if (v === 'kokpit') { eul.set(f.pitch * .55, f.yaw, f.roll * .55); q1.setFromEuler(eul); S.qK.copy(q1); eul.set(S.kepala.b, S.kepala.a, 0); q2.setFromEuler(eul); kamO.quaternion.copy(q2); kam.position.set(0, .05, -.05).applyQuaternion(q1).add(p); kam.quaternion.copy(q1).multiply(q2); setFov(kam, 70); return; }
  if (v === 'ekor' || v === 'orbit') { const o = S[v], a = v === 'ekor' ? st.ey + o.a : o.a, d = o.d * MD.saiz * (v === 'ekor' ? 1 + Math.min(.35, st.vk.length() * .012 / Math.max(1, MD.laju)) : 1) * (kam.aspect < 1 ? 1 + (1 - kam.aspect) * .85 : 1); /* skrin menegak: undur sedikit supaya drone muat */ kam.position.set(Math.sin(a) * Math.cos(o.b) * d, Math.sin(o.b) * d, Math.cos(a) * Math.cos(o.b) * d).add(p); if (v === 'ekor') kam.position.addScaledVector(st.vk, -.022 / Math.max(1, MD.laju)); const g = dunia.arasDrone(kam.position.x, kam.position.z) + .12 * Math.min(1, MD.saiz); if (kam.position.y < g) kam.position.y = g; a1.copy(p); a1.y += .02 * o.d * MD.saiz - (MD.tapak > .3 ? .1 : 0); kam.lookAt(a1); setFov(kam, 44); return; }
  { const k = clamp(MD.saiz * (MD.saiz > 4 ? .19 : 1), MD.saiz < .3 ? .26 : .5, MD.saiz > 4 ? 1.9 : 1.35) * (MD.saiz < .6 ? .62 : 1); a1.set(dunia.dok.x - 5.2 * k, dunia.dok.y + 1.7 * Math.max(MD.saiz < .3 ? .32 : .75, k), dunia.dok.z + 6.4 * k); } kam.position.copy(a1); kam.lookAt(p); const d = a1.distanceTo(p); setFov(kam, clamp(T.MathUtils.radToDeg(2 * Math.atan(1.3 * MD.saiz / d)) * lerp(1.15, 1.9, clamp((p.y - terbang.rumah.y) / 14, 0, 1)), 3.2 * Math.min(1, MD.saiz), 50));
}
const setFov = (c, f) => { if (Math.abs(c.fov - f) > .001) { c.fov = f; c.updateProjectionMatrix(); } };
const setAspek = (c, a) => { if (Math.abs(c.aspect - a) > 1e-4) { c.aspect = a; c.updateProjectionMatrix(); } };

// ---------- lukisan ----------
let jBayang = 32;
function bayang(p) { const h = Math.max(0, terbang.p.y - dunia.aras(p.x, p.z)); const j = h < 1.6 && S.v !== 'tanah' ? (MD.saiz > 4 ? MD.jejari * 2.6 : (ringan ? 3.4 : 12) * clamp(MD.saiz, .7, 1.5)) : h < 14 ? 34 : h < 50 ? 80 : 170; if (j > jBayang || j < jBayang * .7) jBayang = j; const dekat = jBayang <= 18; kamG.getWorldDirection(a2); a2.y = 0; a1.copy(p); a1.y = p.y - Math.min(h, 60); a1.addScaledVector(a2, jBayang * .5 * (dekat ? 0 : 1)); dunia.fokus(a1, jBayang); dunia.tapisBayang(dunia.matahari.target.position, jBayang); r.shadowMap.needsUpdate = true; }
function lukisDunia(c, t, dlmKokpit) { drone.g.visible = !dlmKokpit && !c.userData.sorok; /* kamera gimbal: drone sendiri tidak pernah kelihatan */ c.updateMatrixWorld(); dunia.tapis(c); r.setRenderTarget(t); r.setClearColor(0, 1); r.clear(); r.render(dunia.scene, c); drone.g.visible = true; drone.bayangProksi(false); dunia.bayangSahaja(false);
  if (dlmKokpit) { adK.environment = dunia.scene.environment; adK.environmentIntensity = dunia.scene.environmentIntensity * .8; q2.copy(S.qK).invert(); adK.environmentRotation.setFromQuaternion(q2); mK.color.copy(dunia.matahari.color); mK.intensity = dunia.matahari.intensity * .55; mK.position.copy(dunia.U.arahM.value).applyQuaternion(q2).multiplyScalar(5); kamO.fov = c.fov; kamO.aspect = c.aspect; kamO.view = c.view; kamO.updateProjectionMatrix(); const a = r.autoClear; r.autoClear = false; r.clearDepth(); r.render(adK, kamO); r.autoClear = a; } }
const getar = (c, w, h) => (x, y) => { if (x == null) c.clearViewOffset(); else c.setViewOffset(w, h, x, y, w, h); };
S.qK = new T.Quaternion();
const tolakKini = () => terbang.tolak;
const bunyiKini = jarak => bunyi.kini({ rpm: terbang.rpm, gas: terbang.gas, laju: terbang.pecahanLaju, turbo: terbang.mod === 'turbo' ? 1 : 0, jarak, besar: MD.saiz * 2.2 });
function hidupkan(dt, p, q, o) { drone.g.position.copy(p); drone.g.quaternion.copy(q); eul.setFromQuaternion(q, 'YXZ'); drone.gerak(dt, { laju: o.rpm, gy: o.gy, gp: o.gp - eul.x, gr: -eul.z, lampu: o.lampu, malam: CUACA[dunia.cuaca].malam, masa: o.masa, tolak: o.tolak ?? tolakKini() }); dok.set(o.pintu); dunia.setMasa(o.masa); drone.g.updateMatrixWorld(true); dok.g.updateMatrixWorld(true); }
// Kanvas kekal pada ketajaman skrin. Adegan dilukis pada belanjawan piksel yang melaras sendiri ikut peranti, kemudian dibesarkan dengan penajam.
// PC: sentiasa 4K (3840 × 2160), walaupun skrin lebih kecil (jadi lebih halus). Telefon dan tablet: ketajaman penuh skrin peranti itu, sehingga 4K.
const K4 = +Q.get('px') || 3840 * 2160 /* px: saiz kecil untuk ujian sahaja */, ARAS = ringan ? [1, .82, .66, .53, .42, .33, .26, .2] : [1, .8, .64, .5, .4, .3, .22, .15, .1], kecil = Math.min(screen.width, screen.height) < 600, BAJET = ringan ? (kecil ? 2.6e6 : 4.2e6) : K4, MULA = ringan ? (kecil ? 4 : 4) : 0, dpr = () => devicePixelRatio || 1;
function suaikan() { const w = SKRIN.w, h = SKRIN.h; if (!w || !h) return; const berat = S.aras > ARAS.length - 3 && S.tahap > 0, d = ringan ? Math.min(dpr(), Math.sqrt((berat ? Math.min(BAJET, kecil ? 1.7e6 : 2.6e6) : K4) / (w * h))) : berat ? Math.min(dpr(), Math.sqrt(K4 / (w * h))) : Math.sqrt(K4 / (w * h)), W = Math.round(w * d), H = Math.round(h * d); if (kanvas.width !== W || kanvas.height !== H) { r.setPixelRatio(1); r.setSize(W, H, false); } const a = Math.min(1, Math.sqrt(BAJET / (W * H))) * Math.sqrt(ARAS[S.aras]); S.iw = a > .97 ? W : Math.round(W * a); S.ih = a > .97 ? H : Math.round(H * a); kotakPip = null; }
let kotakPip = null;

// ---------- gelung utama ----------
let lalu = 0, baki = 0, kira = Q.has('uji') ? 9 : 0, tele = 0; const FP = { t: 0, n: 0, baik: 0, gagal: 0, siling: 0, naik: -1, rehat: 1, berat: 0, m0: 0, a0: 0 };
const kosong = { maju: 0, kanan: 0, naik: 0, pusing: 0, gp: 0, gy: 0, zum: 0 };
function seret() {
  const [x, y, z] = kawal.ambilSeret(); const v = S.v, k = .0042; if (S.hal === 'studio') { studio.seret(x, y, z); return [0, 0]; }
  if (v === 'gimbal') { if (z) terbang.fS = clamp(terbang.fS * Math.exp(z * 1.4), 18, 240); const s = 24 / terbang.f; terbang.gp = clamp(terbang.gp - y * k * .55 * s, -1.571, .61); terbang.yaw -= x * k * .55 * s; if (x || y) terbang.kunciPandang = null; }
  else if (v === 'kokpit') { S.kepala.a -= x * k * .7; S.kepala.b = clamp(S.kepala.b - y * k * .7, -1.3, 1.4); if (z) terbang.fS = clamp(terbang.fS * Math.exp(z * 1.4), 18, 240); }
  else if (S[v]) { const o = S[v]; o.a -= x * k; o.b = clamp(o.b + y * k, -.75, 1.5); o.d = clamp(o.d * Math.exp(-z * 1.4), .55, 60); }
}
function majukan(dt, k) { simpanS(); terbang.langkah(k); S.masa += dt; langkahPandang(dt); if (S.rakam) rekod(); }
// skrin 120/144 Hz: telefon dilukis selang satu supaya stabil dan tidak panas. Peranti paling lemah: 30 fps yang rata, bukan 40 yang tersentak.
let tG = 0; const gelung = t => { requestAnimationFrame(gelung); const d = t - tG; if (d < (S.tahap > 2 ? 27 : ringan ? 10 : 0)) return; tG = t; bingkai(t); };
let purata = .0167; const rata = d => { purata += (Math.min(d, .05) - purata) * .08; return Math.abs(d - purata) < purata * .28 ? purata : d; }; // buang getaran kecil jam pelayar
function bingkai(t) {
  if (S.sibuk) { lalu = t; return; } const nyata = Math.max(0, t - lalu) / 1000 || .016, dt = Math.min(.1, rata(nyata)); lalu = t; r.info.reset(); seret();
  if (S.hal === 'studio') { studio.lukis(dt, S.iw, S.ih); bunyi.kini({ rpm: studio.laju, gas: studio.S.gas, laju: studio.S.gas * .92, turbo: studio.S.gas > .6 ? 1 : 0, jarak: 1, besar: 1 }); ukur(nyata); return; } if (S.hal !== 'terbang') { bunyi.kini({}); if (terbang.terbang) { baki += dt; while (baki >= LANGKAH) { baki -= LANGKAH; majukan(LANGKAH, kosong); } } return; }
  baki += dt; while (baki >= LANGKAH) { baki -= LANGKAH; majukan(LANGKAH, kawal.baca(LANGKAH)); }
  const u = baki / LANGKAH; pI.lerpVectors(terbang.p0, terbang.p, u); kini(u); hidupkan(dt, pI, st.q, { rpm: st.rpm, gy: st.gy, gp: st.gp, pintu: terbang.pintu, lampu: S.lampu, masa: S.masa + baki });
  letakGimbal(kamG, { p: pI, q: st.q, yaw: st.yaw, gy: st.gy, gp: st.gp, f: st.f, rpm: st.rpm, tinggi: tinggiKam(pI) }, 1, MD); setAspek(kamG, 16 / 9); setAspek(kam, S.iw / S.ih); letakPandang(pI);
  // kerja berat digilir supaya setiap bingkai sama berat: bayang, paparan kecil dan skrin kokpit tidak pernah dalam bingkai yang sama
  const dk = S.v === 'kokpit', pip = S.v !== 'gimbal' && !dk && (!sentuh || S.pip), G = ringan ? [4, 6, 8, 6][S.tahap] : [2, 4, 4, 6][S.tahap], giliran = ++kira % G; if (!ringan && S.tahap < 1 || giliran % 2 === 0) bayang(pI);
  if (dk && giliran === 1) lukisDunia(kamG, rtSuap, false); if (dk && kira % (ringan ? 12 : 5) === 3) lukisSkrin();
  pos.jalan(S.iw, S.ih, u => lukisDunia(kam, u, dk), { biji: kira, naik: S.iw !== kanvas.width });
  if (pip) { const b = kotakPip || (kotakPip = pipKotak()); if (b.w) { r.setViewport(b.x, b.y, b.w, b.h); r.setScissor(b.x, b.y, b.w, b.h); r.setScissorTest(true); posK.ev = pos.ev; posK.gaya = pos.gaya; if (giliran === 1 || !posK.kini) posK.jalan(ringan ? 352 : 640, ringan ? 198 : 360, u => { r.setScissorTest(false); lukisDunia(kamG, u, false); r.setScissorTest(true); }, { biji: kira }); else posK.laku(posK.mA, null); r.setScissorTest(false); r.setViewport(0, 0, kanvas.width, kanvas.height); } }
  bunyiKini(dk || S.v === 'gimbal' ? .6 : kam.position.distanceTo(pI)); if (t - tele > 100) { tele = t; telemetri(); } ukur(nyata);
}
function pipKotak() { const b = SKRIN.kotak($('#pip')); if (b.width < 10) return { w: 0 }; const s = kanvas.width / SKRIN.w; return { x: Math.round(b.left * s), y: Math.round((SKRIN.h - b.top - b.height) * s), w: Math.round(b.width * s), h: Math.round(b.height * s) }; }
// Pelaras prestasi: kurangkan piksel dahulu, kemudian kesan; ingat tetapan peranti ini untuk kali seterusnya
function terapTahap() { pos.sampel = S.tahap || (!ringan && dpr() < 1.4) ? 2 : 4; /* skrin biasa sudah dilukis dua kali ganda */ pos.lupus(); if (S.tahap > 1) { const h = dunia.matahari.shadow, z = ringan ? 1024 : 2048; if (h.mapSize.x !== z) { h.mapSize.set(z, z); h.map && h.map.dispose(); h.map = null; r.shadowMap.needsUpdate = true; } } }
const ingat = () => ls.set('laras', { aras: S.aras, tahap: Math.min(2, S.tahap), v: 4 });
function ukur(dt) { if (FP.rehat > 0) { FP.rehat -= dt; return; } if (Q.has('uji') && !Q.has('laras')) return;
  if (dt > .4) { FP.t = FP.n = 0; FP.rehat = .5; if (++FP.berat > 2) { FP.berat = 0; if (S.aras < ARAS.length - 1 || S.tahap < 2) { S.aras = ARAS.length - 1; S.tahap = 2; terapTahap(); suaikan(); ingat(); } } return; } // peranti sangat perlahan: terus ke tahap paling ringan
  FP.t += dt; FP.n++; if (FP.t < .8) return; const m = FP.t / FP.n * 1000; FP.fps = 1000 / m; FP.t = FP.n = FP.berat = 0; const hujung = ARAS.length - 1;
  if (S.tahap > 2) { if (m > 38 && S.aras < hujung) { S.aras++; suaikan(); ingat(); FP.rehat = .35; } return; } // 30 fps mantap
  if (m > 18.8) { FP.baik = 0; if (!FP.m0) { FP.m0 = m; FP.a0 = S.aras; } if (FP.naik === S.aras) FP.siling = S.aras + 1;
    if (S.aras < hujung) { const sasar = FP.naik === S.aras ? ARAS[S.aras] - .01 /* cubaan naik gagal: turun satu sahaja */ : ARAS[S.aras] * Math.min(.85, 17.5 / m); while (S.aras < hujung && ARAS[S.aras] > sasar) S.aras++; } else if (++FP.gagal > 1) { FP.gagal = 0; if (S.tahap < 2) S.tahap++; else if (m > 23) { S.tahap = 3; if (Math.abs(m - 33.3) < 2.5 && m > FP.m0 * .9) S.aras = FP.a0; /* skrin sendiri terhad 30 fps (mod jimat bateri): kekalkan ketajaman */ } else return; terapTahap(); } else return; suaikan(); ingat(); FP.rehat = .35; }
  else { FP.gagal = FP.m0 = 0; if (m < 17.6 && S.aras > (FP.siling || 0) && ++FP.baik > 3) { FP.baik = 0; S.aras--; FP.naik = S.aras; suaikan(); ingat(); FP.rehat = .35; } } }
function telemetri() { const f = terbang, tg = f.p.y - f.rumah.y; $('#tT').textContent = Math.max(0, tg).toFixed(1); $('#tL').textContent = (Math.hypot(f.v.x, f.v.y, f.v.z) * 3.6).toFixed(0); $('#tJ').textContent = Math.hypot(f.p.x - f.rumah.x, f.p.z - f.rumah.z).toFixed(0); $('#tF').textContent = f.f.toFixed(0); $('#tB').textContent = f.bateri.toFixed(0); const n = { dok: 'Berlepas', tanah: 'Berlepas', hidup: 'Menghidupkan', mendarat: 'Mendarat', pulang: 'Sedang pulang', terbang: 'Mendarat' }[f.keadaan]; if ($('#bNaik').textContent !== n) $('#bNaik').textContent = n; document.body.classList.toggle('terbang', f.terbang); if (sentuh || !$('#tetapan').hidden) { const t = `Paparan ${S.iw} × ${S.ih}`; if ($('#mutuP').textContent !== t) $('#mutuP').textContent = t; } if (S.rakam) $('#recT').textContent = masaTeks(S.rakam.pita.n / 120); api && api.telemetri(); }

// ---------- rakaman: rekod keadaan 120 Hz, kemudian jana setiap bingkai pada resolusi penuh ----------
const buf = new Float32Array(Pita.N); const HADTEMPOH = 300;
function rekod() { const f = terbang; kini(1); letakPandang(f.p); const c = kam; buf.set([f.p.x, f.p.y, f.p.z, f.q.x, f.q.y, f.q.z, f.q.w, f.yaw, f.gy, f.gp, f.f, f.rpm, f.pintu, S.lampu ? 1 : 0, S.masa - S.rakam.m0, c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w, c.fov, S.v === 'kokpit' ? 1 : 0, kamO.quaternion.x, kamO.quaternion.y, kamO.quaternion.z, kamO.quaternion.w, S.v === 'gimbal' ? 1 : 0, tolakKini()]); S.rakam.pita.tambah(buf); if (S.rakam.pita.n >= HADTEMPOH * 120) setTimeout(hentiRakam); }
export function mulaRakam(m) { if (S.rakam || S.sibuk) return; if (m && MUTU[m]) setMutu(m); if (typeof VideoEncoder === 'undefined') { mesej('Pelayar ini tidak boleh merakam. Guna Chrome, Edge atau Safari terbaru.', 5000); return; } S.rakam = { pita: new Pita(), m0: S.masa, mutu: S.mutu, sumber: S.v === 'gimbal' ? 'kamera' : S.sumber }; $('#rec').hidden = false; $('#recM').textContent = MUTU[S.mutu].nama; $('#bRakam').classList.add('on'); }
export async function hentiRakam() { const k = S.rakam; if (!k) return null; S.rakam = null; $('#rec').hidden = true; $('#bRakam').classList.remove('on'); if (k.pita.n < 24) { mesej('Rakaman terlalu pendek.'); return null; } return janaVideo(k); }
async function janaVideo(k) {
  const m = MUTU[k.mutu], n = Math.max(1, Math.floor(k.pita.n / 120 * m.fps)); let enk; S.sibuk = true; S.batal = false; document.body.classList.add('sibuk'); $('#jana').hidden = false; $('#janaT').textContent = `Menjana video ${m.nama}`; $('#janaB').style.width = 0; $('#janaP').textContent = `${n} bingkai`;
  const simp = { cuaca: dunia.cuaca }, o = new Float32Array(Pita.N), p = new T.Vector3(), q = new T.Quaternion(), c = new T.PerspectiveCamera(40, m.w / m.h, .03, 9000); let hasil = null;
  try {
    enk = await Enkoder.mula(m); r.setPixelRatio(1); r.setSize(m.w, m.h, false); const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      if (S.batal) throw 'batal'; k.pita.baca(Math.round(i * 120 / m.fps), o); p.set(o[0], o[1], o[2]); q.set(o[3], o[4], o[5], o[6]); hidupkan(1 / m.fps, p, q, { rpm: o[11], gy: o[8], gp: o[9], pintu: o[12], lampu: o[13] > .5, masa: k.m0 + o[14], tolak: o[29] });
      letakGimbal(kamG, { p, q, yaw: o[7], gy: o[8], gp: o[9], f: o[10], rpm: o[11], tinggi: tinggiKam(p) }, 1, MD); c.userData.sorok = k.sumber === 'kamera' || o[28] > .5; let dk = false; if (k.sumber === 'kamera') { c.position.copy(kamG.position); c.quaternion.copy(kamG.quaternion); c.near = kamG.near; setFov(c, kamG.fov); c.updateProjectionMatrix(); } else { c.position.set(o[15], o[16], o[17]); c.quaternion.set(o[18], o[19], o[20], o[21]); setFov(c, o[22]); dk = o[23] > .5; if (dk) { kamO.quaternion.set(o[24], o[25], o[26], o[27]); S.qK.copy(kamO.quaternion).invert().premultiply(c.quaternion); if (i % 2 === 0) lukisDunia(kamG, rtSuap, false); } }
      bayang(p); pos.jalan(m.w, m.h, u => lukisDunia(c, u, dk), { biji: i, sampel: ringan ? 2 : 4 }); await enk.bingkai(kanvas);
      if (i % 6 === 5) { const f = (i + 1) / n, s = (performance.now() - t0) / 1000; $('#janaB').style.width = f * 100 + '%'; $('#janaP').textContent = `${i + 1} daripada ${n} bingkai, lagi ${masaTeks(s / f - s)}`; await new Promise(a => setTimeout(a)); }
    }
    c.aspect = 16 / 9; const kecil = await kecilkan(kanvas); $('#janaP').textContent = 'Menyimpan'; const h = await enk.tamat(); enk = null; hasil = await simpan.simpan({ jenis: 'video', kecil, ...h, info: infoMedia(k.sumber) }); setAkhir(kecil); mesej(`Video ${m.nama} disimpan dalam galeri.`); api && api.media(hasil);
  } catch (e) { if (enk) await enk.batal(); if (e !== 'batal') { console.error(e); mesej('Video gagal dijana: ' + (e.message || e), 6000); } else mesej('Video dibatalkan.'); }
  S.sibuk = false; document.body.classList.remove('sibuk'); $('#jana').hidden = true; pos.lupus(); suaikan(); FP.rehat = 1.5; return hasil;
}
const infoMedia = s => ({ x: +terbang.p.x.toFixed(1), y: +(terbang.p.y - terbang.rumah.y).toFixed(1), z: +terbang.p.z.toFixed(1), f: Math.round(terbang.f), cuaca: CUACA[dunia.cuaca].nama, sumber: s, drone: MD.nama });
export async function ambilGambar() {
  if (S.sibuk) return null; S.sibuk = true; bunyi.klik(); $('#pip').animate && document.body.animate([{ filter: 'brightness(1.9)' }, { filter: 'none' }], 240); let hasil = null;
  try { const { w, h } = FOTO; r.setPixelRatio(1); r.setSize(w, h, false); hidupkan(0, terbang.p, terbang.q, { rpm: terbang.rpm, gy: terbang.gy, gp: terbang.gp, pintu: terbang.pintu, lampu: S.lampu, masa: S.masa }); const skrin = S.sumber === 'skrin' && S.v !== 'gimbal', c = skrin ? kam : kamG; if (skrin) { setAspek(kam, w / h); kini(1); letakPandang(terbang.p); } else letakGimbal(kamG, { p: terbang.p, q: terbang.q, yaw: terbang.yaw, gy: terbang.gy, gp: terbang.gp, f: terbang.f, rpm: terbang.rpm, tinggi: tinggiKam(terbang.p) }, 1, MD); setAspek(c, w / h); bayang(terbang.p);
    pos.jalan(w, h, u => lukisDunia(c, u, skrin && S.v === 'kokpit'), { kumpul: ringan ? 4 : 10, sampel: ringan ? 0 : 4, getar: getar(c, w, h), biji: kira }); const [blob, kecil] = await Promise.all([keBlob(kanvas), kecilkan(kanvas)]); hasil = await simpan.simpan({ jenis: 'gambar', blob, kecil, w, h, saiz: blob.size, info: infoMedia(skrin ? 'skrin' : 'kamera') }); setAkhir(kecil); mesej('Gambar 4K disimpan dalam galeri.'); api && api.media(hasil);
  } catch (e) { console.error(e); mesej('Gambar gagal diambil: ' + (e.message || e), 5000); } S.sibuk = false; pos.lupus(); suaikan(); FP.rehat = 1.5; return hasil;
}
let uA; const setAkhir = b => { if (uA) URL.revokeObjectURL(uA); uA = b ? URL.createObjectURL(b) : ''; $('#bAkhir').style.backgroundImage = b ? `url(${uA})` : ''; };

// ---------- antara muka ----------
export function setPandang(v) { S.v = v; $$('#pandang button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('#pip').style.display = v === 'gimbal' || v === 'kokpit' ? 'none' : ''; kotakPip = null; FP.rehat = .6; if (v === 'orbit') S.orb.d = clamp(S.orb.d, .8, 40); ls.set('v', v); panduan(); }
S.orbit = S.orb;
function setMutu(m) { S.mutu = m; $$('#mutu button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
function panduan() { const k = (...a) => a.map(q => `<kbd>${q}</kbd>`).join(''); $('#kunci').innerHTML = [`${k('W', 'A', 'S', 'D')} atau ${k('↑', '←', '↓', '→')} gerak`, `${k('Q', 'E')} pusing &nbsp; ${k('Space', 'Shift')} naik, turun`, `${S.v === 'gimbal' ? 'Seret tetikus: halakan kamera' : S.v === 'kokpit' ? 'Seret tetikus: toleh kepala' : 'Seret tetikus: pusing 360°'}, roda: ${S.v === 'ekor' || S.v === 'orbit' ? 'dekat, jauh' : 'zum'}`, `${k('F')} gambar &nbsp; ${k('R')} rakam &nbsp; ${k('V')} tukar pandangan`, `${k('T')} naik, mendarat &nbsp; ${k('H')} pulang &nbsp; ${k('L')} lampu`].join('<br>'); }
const tandaMod = () => { $('#bMod').textContent = `${MOD[terbang.mod].nama}, ${Math.round(MOD[terbang.mod].h * MD.laju * 3.6)} km/j`; };
const VS = ['kokpit', 'gimbal', 'ekor', 'orbit', 'tanah'];
function aksi(a) { if (S.hal !== 'terbang' || S.sibuk) return; bunyi.mula(); const f = terbang; ({ rakam: () => S.rakam ? hentiRakam() : mulaRakam(), gambar: () => ambilGambar(), pandangan: () => setPandang(VS[(VS.indexOf(S.v) + 1) % 5]), pulang: () => f.pulang(), naikturun: () => f.terbang ? f.mendarat() : f.naik(), lampu: () => { S.lampu = !S.lampu; }, tengah: () => { f.gp = f.gy = 0; S.kepala.a = 0; S.kepala.b = -.17; S.ekor.a = 0; S.ekor.b = .24; f.kunciPandang = null; }, mod: () => { const m = modBoleh(MD); f.mod = m[(m.indexOf(f.mod) + 1) % m.length]; tandaMod(); if (!sentuh) mesej(`Mod ${MOD[f.mod].nama}: sehingga ${Math.round(MOD[f.mod].h * MD.laju * 3.6)} km/j`); } }[a] || (() => { const i = 'p1p2p3p4p5'.indexOf(a); if (/^p\d$/.test(a)) setPandang(VS[i / 2]); }))(); }
export function pergiHal(h) { if (!['terbang', 'studio', 'galeri', 'api', 'pasang'].includes(h)) h = 'terbang'; if (S.rakam && h !== 'terbang') { mesej('Hentikan rakaman dahulu.'); return; } if (S.hal === 'studio' && h !== 'studio') studio.tutup(); S.hal = h; document.body.classList.remove('pilih', 'papan'); kotakPip = null; FP.rehat = 1; document.body.dataset.hal = h; $$('#tab button').forEach(b => b.classList.toggle('on', b.dataset.h === h)); if (location.hash.slice(1) !== h) history.replaceState(null, '', laluan() + location.search + '#' + h); if (h === 'studio') studio.buka(); if (h === 'galeri') galeri.papar(); if (h === 'api') halApi.papar(); if (h === 'pasang') hPasang.papar(); pos.lupus(); posK.lupus(); }
let galeri, halApi, api, hPasang;
// ---------- armada: tukar jenis drone; yang lama dibuang daripada memori ----------
function pangkalan() { dunia.rumah = MD.dok; dok.g.position.copy(dunia.dok); const p = dunia.dok.clone(); p.y += MD.dok.h + MD.tapak; return p; }
async function tukarDrone(k) {
  k = modelSah(k); if (S.rakam) { mesej('Hentikan rakaman dahulu.'); return false; } if (S.sibuk || S.tukar) return false; if (k === S.model) return true; S.tukar = true; document.body.classList.add('tukar'); mesej('Memuatkan ' + MODEL[k].nama, 20000);
  try { const [d, dk] = await Promise.all([Drone.muat('./', B, { ringan, proksi: true, model: k }), Dok.muat('./', B, { ringan, model: k })]), st_ = S.hal === 'studio'; if (S.rakam || S.sibuk) { d.buang(); dk.buang(); return false; } if (st_) studio.tutup(); drone.buang(); drone = d; dok.buang(); dok = dk; S.model = k; MD = MODEL[k]; ls.set('model', k); B.set(warnaModel(ls, k)); dunia.scene.add(d.g, dk.g); terbang.guna(MD, pangkalan()); simpanS(); baki = 0; terbang.had = MD.had || 1500; bunyi.tukar(k); tandaMod(); if (ALAMAT) history.replaceState(null, '', laluan() + location.search + '#' + S.hal); halApi && halApi.tukar(); S.ey = terbang.yaw; S.vk.set(0, 0, 0); window.HLX && Object.assign(window.HLX, { drone: d, dok: dk }); studio.tukar(d, k, dk); if (st_) studio.buka(); tandaDrone(); hidupkan(0, terbang.p, terbang.q, { rpm: 0, gy: 0, gp: 0, pintu: 1, masa: S.masa }); FP.rehat = 1.5; mesej(`${MD.nama} sedia.`); return true; }
  catch (e) { console.error(e); mesej('Drone tidak dapat dimuatkan. Semak internet dan cuba lagi.', 5000); return false; } finally { S.tukar = false; document.body.classList.remove('tukar'); }
}
function tandaDrone() { $$('#armada button[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === S.model)); $('#bDrone span').textContent = MD.nama; }
function binaArmada() { $('#armada .senarai').innerHTML = Object.entries(MODEL).map(([k, m]) => `<button data-d="${k}"><img src="aset/armada/${k}.webp?1" alt="" width="120" height="68" loading="lazy"><b>${m.nama}</b><small>${m.jenis}</small><small>${Math.round(lajuMaks(m) * 3.6)} km/j</small></button>`).join(''); $('#armada').onclick = e => { const b = e.target.closest('button[data-d]'); if (b) tukarDrone(b.dataset.d).then(ok => { if (ok) document.body.classList.remove('pilih', 'papan'); }); }; $('#bDrone').onclick = () => { document.body.classList.toggle('pilih'); if (!sentuh) $('#tetapan').hidden = true; }; $('#armada .tutup').onclick = () => document.body.classList.remove('pilih'); tandaDrone(); }

function pilihan(id, O, nilai, f, nama = o => o.nama) { const e = $(id); e.innerHTML = Object.entries(O).map(([k, o]) => `<button data-k="${k}">${nama(o)}</button>`).join(''); const s = k => [...e.children].forEach(b => b.classList.toggle('on', b.dataset.k === k)); e.onclick = v => { const k = v.target.dataset.k; if (k) { s(k); f(k); } }; s(nilai); }
function pasangUI() {
  binaArmada();
  if (sentuh) { // semua butang masuk papan kawalan; skrin tinggal dunia, dua kayu kawalan dan titik tiga
    const P = (id, ...L) => $(id).append(...L.map(q => $(q))); P('#pA', '#bDrone', '#tab'); P('#pB', '#aksi', '.kam', '#pandang', '#mutu'); P('#pC', '#tetapan'); const tutup = () => document.body.classList.remove('papan');
    $('#titik').onclick = () => { bunyi.mula(); document.body.classList.add('papan'); $('#tetapan').hidden = false; }; new MutationObserver(() => { if ($('#tetapan').hidden) tutup(); }).observe($('#tetapan'), { attributes: true, attributeFilter: ['hidden'] }); /* butang kembali APK menyorok #tetapan */ $('#papanX').onclick = tutup; $('#papan').onclick = e => { const b = e.target.closest('button'); if (e.target.id === 'papan' || (b && b.closest('#aksi,.kam,#pandang') && b.id !== 'bMod')) tutup(); }; $('#recX').onclick = () => hentiRakam(); S.pip = ls.get('pip', false); const pp = $('#sPip'), sp = () => { document.body.classList.toggle('pip', S.pip); kotakPip = null; }; pp.checked = S.pip; pp.onchange = () => { S.pip = pp.checked; ls.set('pip', S.pip); sp(); }; sp(); }
  else { const b = $('#bPenuh'); b.hidden = !SKRIN.bolehPenuh; b.onclick = () => { SKRIN.tukarPenuh(); b.blur(); }; }
  $('#tab').onclick = e => e.target.dataset.h && pergiHal(e.target.dataset.h); $('.jenama').onclick = e => { e.preventDefault(); pergiHal('terbang'); }; addEventListener('hashchange', () => pergiHal(location.hash.slice(1)));
  $('#pandang').onclick = e => { const b = e.target.closest('button'); b && setPandang(b.dataset.v); }; $('#mutu').onclick = e => e.target.dataset.m && !S.rakam && setMutu(e.target.dataset.m); $('#bGambar').onclick = () => aksi('gambar'); $('#bRakam').onclick = () => aksi('rakam'); $('#bAkhir').onclick = () => pergiHal('galeri'); $('#bNaik').onclick = () => aksi('naikturun'); $('#bPulang').onclick = () => aksi('pulang'); $('#bMod').onclick = () => aksi('mod'); $('#janaX').onclick = () => { S.batal = true; };
  $$('#hud button').forEach(b => b.addEventListener('pointerup', () => b.blur())); $('#bTetapan').onclick = () => { document.body.classList.remove('pilih'); $('#tetapan').hidden = !$('#tetapan').hidden; }; $('[data-tutup]').onclick = () => { $('#tetapan').hidden = true; };
  pilihan('#cuaca', CUACA, dunia.cuaca, async k => { await setCuaca(k); }); pilihan('#gaya', GAYA, pos.gaya, k => { pos.gaya = k; ls.set('gaya', k); });
  const ev = $('#ev'); S.evU = ls.get('ev', 0); ev.value = S.evU; const sE = () => { S.evU = +ev.value; $('#evO').textContent = (S.evU > 0 ? '+' : '') + S.evU.toFixed(1); pos.ev = CUACA[dunia.cuaca].dedah + S.evU; ls.set('ev', S.evU); }; ev.oninput = sE; sE();
  const sS = s => { S.sumber = s; ls.set('sumber', s); $$('#sumber button').forEach(b => b.classList.toggle('on', b.dataset.s === s)); }; $('#sumber').onclick = e => e.target.dataset.s && sS(e.target.dataset.s); sS(S.sumber); $('#sGrid').onchange = e => $('#kisi').classList.toggle('on', e.target.checked); $('#sBunyi').onchange = e => { bunyi.senyap = !e.target.checked; };
  for (const [id, n] of [['#kKiri', 'kiri'], ['#kKanan', 'kanan']]) { const e = $(id), i = e.firstElementChild; let pid = null; const g = v => { const b = SKRIN.kotak(e), [cx, cy] = SKRIN.titik(v); let x = (cx - b.left) / b.width * 2 - 1, y = (cy - b.top) / b.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; i.style.transform = `translate(${x * 38}px,${y * 38}px)`; kawal.kayu[n] = [Math.sign(x) * x * x, -Math.sign(y) * y * y]; }; e.onpointerdown = v => { pid = v.pointerId; e.setPointerCapture(pid); bunyi.mula(); if (!terbang.terbang) terbang.naik(); g(v); }; e.onpointermove = v => { if (v.pointerId === pid) g(v); }; e.onpointerup = e.onpointercancel = () => { pid = null; kawal.kayu[n] = [0, 0]; i.style.transform = ''; }; }
  const ubahSaiz = () => { if (S.sibuk) return; suaikan(); setTimeout(() => S.sibuk || suaikan(), 350); }; addEventListener('resize', ubahSaiz); addEventListener('orientationchange', ubahSaiz); addEventListener('helang-layar', ubahSaiz); document.addEventListener('pointerdown', () => bunyi.mula(), { capture: true }); document.addEventListener('visibilitychange', () => { FP.rehat = 1; }); setMutu(S.mutu); setPandang(ls.get('v', 'ekor')); tandaMod();
}
export async function setCuaca(k) { if (!CUACA[k]) return; await dunia.setCuaca(k); ls.set('cuaca', k); pos.ev = CUACA[k].dedah + (S.evU || 0); S.lampu = CUACA[k].malam > .5; }

(async () => {
  try {
    const asas = './'; dunia = new Dunia(r, { asas, ringan }); const pT = muatTekstur(asas, ringan ? 3 : 12); muat(.04, 'Memuatkan pulau');
    await dunia.muat(f => muat(.04 + f * .5)); muat(.56, 'Memasang drone'); B = buatBahan(await pT, { ringan }); [drone, dok, kokpit] = await Promise.all([Drone.muat(asas, B, { ringan, proksi: true, model: S.model }), Dok.muat(asas, B, { ringan, model: S.model }), muatKokpit(asas, B, { ringan })]); muat(.86, 'Memanaskan motor');
    for (const n of ['Cat', 'Karbon', 'Emas', 'Titan', 'Mutiara', 'Gelap', 'CatGelap', 'KacaHitam', 'Getah', 'Bilah']) { /* bahan drone tidak berkabus: sentiasa dekat */ B[n].envMapIntensity = 1; }
    MD = MODEL[S.model]; dunia.scene.add(drone.g, dok.g); { const sh = dunia.matahari.shadow, a = sh.updateMatrices; sh.updateMatrices = function (...q) { drone.g.visible = true; drone.bayangProksi(true); dunia.bayangSahaja(true); a.apply(this, q); }; } /* dipanggil three.js selepas senarai lukisan disiapkan, jadi bentuk bayang tidak dilukis di skrin */ const rumah = pangkalan(); terbang = new Penerbangan({ model: MD, aras: (x, z) => dunia.arasDrone(x, z), langgar: (p, j, k) => dunia.langgar(p, j, k), rumah, rumahYaw: 0, had: 1500, siling: 420 }); S.ey = 0; terbang.guna(MD, rumah); terbang.had = MD.had || 1500; bunyi.tukar(S.model); terbang.acara = a => { if (a === 'dok') mesej(MD.nama + ' sudah berada di rumahnya.'); };
    const g = ls.get('gaya', 'sinema'); pos.gaya = GAYA[g] ? g : 'sinema'; const c = ls.get('cuaca', 'petang'); if (c !== 'petang' && CUACA[c]) await setCuaca(c); else pos.ev = CUACA.petang.dedah;
    kawal = new Kawalan(kanvas, { aksi, aktif: () => !S.sibuk && (S.hal === 'terbang' || S.hal === 'studio') }); siapKokpit(); lukisPeta(); await document.fonts.load('500 20px Saira').catch(() => {});
    B.set(warnaModel(ls, S.model)); studio = await binaStudio({ r, pos, drone, model: S.model, dok, B, ls, asas, $, $$, dunia, VARIAN, ringan, env: envDariImej }); pasangUI(); const x = { r, S, mesej, simpan, ls, $, terbang, bunyi, tukarDrone, mulaRakam, hentiRakam, ambilGambar, setPandang, setCuaca, masaTeks, dunia, B };
    x.pergiHal = pergiHal; halApi = binaApi(x); api = halApi.api; x.awan = halApi.awan; galeri = binaGaleri(x); hPasang = binaPasang(x); const L = (await simpan.senarai())[0]; if (L) setAkhir(L.kecil); muat(.95, 'Hampir siap'); window.HLX = Object.assign(x, { drone, tukarDrone, MODEL, dok, kokpit, kawal, pos, kam, kamG, FP, B, studio, galeri, halApi, fov, bingkai, majukan, lukisDunia, MUTU, FOTO, hidupkan });
    const la = ls.get('laras', null); if (la && la.v === 4) { S.aras = clamp(la.aras | 0, 0, ARAS.length - 1); S.tahap = clamp(la.tahap | 0, 0, 2); } else S.aras = MULA; terapTahap(); suaikan(); hidupkan(0, terbang.p, terbang.q, { rpm: 0, gy: 0, gp: 0, pintu: 1, masa: 0 }); FP.ukur = ukur; kini(1); pergiHal(location.hash.slice(1) || 'terbang'); if (!Q.has('uji')) { // susun semua shader dan tekstur sekarang, supaya tiada sangkut bila mula-mula tukar pandangan
      const v = S.v, hl = S.hal; S.hal = 'terbang'; for (const q of ['kokpit', 'gimbal', 'ekor']) { S.v = q; kira = 0; bingkai(performance.now()); await new Promise(a => setTimeout(a)); } S.v = v; S.hal = hl; if (hl !== 'studio') { studio.buka(); studio.lukis(0, S.iw, S.ih); studio.tutup(); } FP.rehat = 2; requestAnimationFrame(gelung); } requestAnimationFrame(() => requestAnimationFrame(() => { muat(1); $('#muat').classList.add('x'); setTimeout(() => $('#muat').remove(), 900); window.SEDIA = true; }));
  } catch (e) { console.error(e); if (navigator.onLine && !sessionStorage.getItem('hlx_ulang')) { sessionStorage.setItem('hlx_ulang', '1'); ls.set('laras', null); setTimeout(() => location.reload(), 1200); } /* cuba sekali lagi dengan tetapan asal */ $('#muatT').textContent = 'Tidak dapat dibuka: ' + (e.message || e); }
})();
// terima media yang dirakam di bandar AI (tetingkap ini dibuka oleh SDK)
if (Q.has('terima') && window.opener) { addEventListener('message', async e => { const m = e.data; if (e.source !== window.opener || !m || m.helang !== 'media' || !(m.blob instanceof Blob) || !/^(video\/mp4|image\/jpeg)$/.test(m.blob.type || m.jenisFail) || !/^[0-9a-z-]{10,40}$/.test(m.r.id)) return; const r = m.r, n = q => Number(q) || 0; try { await simpan.simpan({ id: r.id, pada: n(r.pada), jenis: r.jenis === 'video' ? 'video' : 'gambar', w: n(r.w), h: n(r.h), fps: n(r.fps), tempoh: n(r.tempoh), saiz: m.blob.size, kecil: r.kecil instanceof Blob ? r.kecil : null, info: { sumber: 'bandar' }, blob: m.blob.slice(0, m.blob.size, r.jenis === 'video' ? 'video/mp4' : 'image/jpeg') }); e.source.postMessage({ helang: 'diterima', id: r.id }, e.origin); mesej('Media dari bandar disimpan.'); } catch (x) { mesej('Media tidak dapat disimpan: ' + x.message, 5000); } }); window.opener.postMessage({ helang: 'sedia' }, '*'); }
// kemas kini sendiri
if ('serviceWorker' in navigator && (location.protocol === 'https:' || Q.has('sw'))) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async s => { while (!window.SEDIA) await new Promise(a => setTimeout(a, 1500)); s.active.postMessage({ simpan: [location.pathname, ...performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && !u.includes('version.json'))] }); /* supaya boleh dibuka tanpa internet */ }).catch(() => {});
{ const KINI = document.querySelector('meta[name=versi]').content; let jalan = false, beritahu = false; // versi kod yang sedang dibuka; dicop oleh terbit.sh
  const bebas = () => !S.rakam && !S.sibuk && !S.tukar && !(terbang && terbang.terbang) && $('#lihat').hidden && !document.activeElement?.matches('textarea,input:not([type=range],[type=checkbox])');
  const semak = async () => {
    if (jalan || document.hidden || KINI === '0') return; jalan = true;
    try {
      const { v } = await (await fetch('version.json', { cache: 'no-store' })).json(); if (!v || v === KINI) return;
      const cuba = JSON.parse(sessionStorage.getItem('hlx_cuba') || '{}'); if (cuba.v === v && Date.now() - cuba.t < 120000) return; // elak muat semula berulang jika pelayan belum serentak
      if (!bebas()) { if (!beritahu) { beritahu = true; mesej('Versi baharu sudah ada. Dipasang sendiri selepas drone mendarat.', 5000); } return; }
      const r = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); // pekerja baharu dahulu, supaya model baharu diambil dan bukan salinan lama
      if (r) { await r.update().catch(() => {}); const w = r.installing || r.waiting; if (w) await Promise.race([new Promise(a => { const s = () => w.state === 'activated' && a(); w.addEventListener('statechange', s); s(); }), new Promise(a => setTimeout(a, 8000))]); }
      if (!bebas()) return; sessionStorage.setItem('hlx_cuba', JSON.stringify({ v, t: Date.now() })); ls.set('naiktaraf', v); location.reload();
    } catch { /* luar talian */ } finally { jalan = false; }
  };
  if (ls.get('naiktaraf', null)) { if (ls.get('naiktaraf') === KINI) (async () => { while (!window.SEDIA) await new Promise(a => setTimeout(a, 500)); mesej('Aplikasi sudah dikemas kini ke versi terbaharu.', 4000); })(); ls.set('naiktaraf', null); }
  semak(); setInterval(semak, 45000); for (const [o, e] of [[document, 'visibilitychange'], [window, 'focus'], [window, 'online'], [window, 'pageshow']]) o.addEventListener(e, () => setTimeout(semak, 300)); }
