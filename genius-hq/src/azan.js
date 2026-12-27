// Azan: bunyinya datang daripada Smart Solat Digital TV pengguna sahaja (link audio dalam jawapan API). Tiada audio lain dimasukkan di sini.
// Berkumandang dari pembesar suara di empat menara masjid dengan gema, kedengaran di seluruh kompleks. Jemaah hanya mula solat selepas azan habis.
import * as M from './masa.js';
import { MENARA } from './masjid.js';
const TIADA_AUDIO = 200e3, LEWAT = 9 * 6e4, GEMA = [[0, 1], [.21, .5], [.43, .34], [.7, .22]]; // tanpa audio: bilal tetap azan selama ini. GEMA: [lewat saat, kuat] setiap menara
export class Azan {
  constructor(bunyi, hidup, cam, nota) {
    this.bunyi = bunyi; this.hidup = hidup; this.cam = cam; this.nota = nota; this.kini = null; this.siap = {}; this.kuat = 1;
    const buka = () => { if (this.perlu) { this.perlu = 0; this.main(); } }; addEventListener('pointerdown', buka, { passive: true }); addEventListener('keydown', buka);
    this.jam = setInterval(() => this.detik(), 1000); // jam sendiri, supaya azan tetap berbunyi walaupun tab ini di belakang
  }
  // azan waktu ini belum habis: jemaah kena tunggu
  belum(kunci) { const k = this.kini; return !!k && k.kunci === kunci && !k.tamat; }
  get sedang() { return !!this.kini && !this.kini.tamat; }
  detik() {
    const w = M.waktuKini(), d = +M.kini(), k = this.kini;
    if (k && !k.tamat) { const t = d - k.mula; if (k.habis || t > (k.lama || TIADA_AUDIO) + (k.bunyi && k.lama && !k.perlu ? 6000 : 0) || t < -6e4 || t > 15 * 6e4) this.tamat(); else this.imbang(); return; }
    const n = M.waktuDepan(); if (n && n.nama !== 'Syuruk' && n.pada - d < 12e4) this.sedia(n.nama); // audio disediakan dua minit awal
    if (!w.mula || k?.kunci === w.kunci) return; const lewat = d - w.mula; if (lewat < 0 || lewat > LEWAT) return;
    const s = this.kini = { kunci: w.kunci, nama: w.nama, mula: lewat < 75e3 ? d : +w.mula, lama: 0, tamat: 0 }; const a = this.sedia(w.nama); if (!a) return;
    const jalan = () => { if (this.kini !== s || s.tamat) return; s.lama = isFinite(a.el.duration) && a.el.duration > 5 ? a.el.duration * 1000 : 0; if (+M.kini() - s.mula > (s.lama || TIADA_AUDIO)) { this.tamat(); return; } s.bunyi = a; this.main(); };
    a.el.readyState >= 1 ? jalan() : (a.bila = jalan);
  }
  // muatkan audio waktu itu. Kalau pelayan pengguna membenarkan, gema dibuat dalam pelayar; kalau tidak, empat salinan berselang dimainkan
  sedia(nama) {
    const u = M.audioAzan(nama); if (!u) return null; if (this.siap.u === u) return this.siap.gagal ? null : this.siap; const a = this.siap = { u, L: [] };
    const cipta = cors => { const e = new Audio(); if (cors) e.crossOrigin = 'anonymous'; e.preload = 'auto'; e.addEventListener('loadedmetadata', () => { const f = a.bila; a.bila = null; f?.(); }); e.addEventListener('ended', () => { if (this.kini?.bunyi === a) this.kini.habis = 1; }); e.addEventListener('error', () => { if (a.el !== e) return; if (cors) { a.cors = 0; cipta(false); } else { a.gagal = 1; console.warn('Azan: audio dari Smart Solat tak dapat dimuat.'); } }); a.el = e; a.cors = cors; e.src = u; }; cipta(true); return a;
  }
  rangkai(a) { // menara -> lewat -> kiri/kanan ikut arah kamera, campur gema dewan luas
    const c = this.bunyi.buka(); if (!c || !a.cors) return false; if (a.graf) return true; const s = c.createMediaElementSource(a.el), pd = c.createDynamicsCompressor(), ut = a.utama = c.createGain(), n = c.sampleRate, ir = c.createBuffer(2, n * 3.4, n); ut.gain.value = 0; ut.connect(pd).connect(c.destination);
    for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / n; l += ((Math.random() * 2 - 1) - l) * .34; d[i] = l * Math.exp(-t * 1.75) * Math.min(1, t * 18); } } const kv = c.createConvolver(), kb = c.createGain(); kv.buffer = ir; kb.gain.value = .55; s.connect(kv).connect(kb).connect(ut);
    a.L = MENARA.map((m, i) => { const l = c.createDelay(1.5), g = c.createGain(), p = c.createStereoPanner?.(); l.delayTime.value = GEMA[i][0]; g.gain.value = GEMA[i][1]; s.connect(l).connect(g); p ? g.connect(p).connect(ut) : g.connect(ut); return { m, p }; });
    const e = c.createDelay(1.5), f = c.createGain(), h = c.createGain(); e.delayTime.value = .52; f.gain.value = .32; h.gain.value = .3; s.connect(e); e.connect(f).connect(e); e.connect(h).connect(ut); a.graf = 1; return true;
  }
  main() {
    const k = this.kini, a = k?.bunyi; if (!a || k.tamat) return; if (a.cors) { if (!this.rangkai(a)) { this.minta(); return; } this.bunyi.c.resume?.(); } else if (!a.L.length) a.L = GEMA.map(([l, g], i) => { const e = i ? a.el.cloneNode() : a.el; return { e, l, g }; });
    const t = Math.max(0, (+M.kini() - k.mula) / 1000); if (t > 2) try { a.el.currentTime = t; } catch { /* belum boleh dilangkau */ }
    this.imbang(); a.el.play().then(() => { k.perlu = 0; if (!a.cors) for (const { e, l } of a.L.slice(1)) setTimeout(() => { if (this.kini === k && !k.tamat) { e.currentTime = Math.max(0, a.el.currentTime - l); e.play().catch(() => { }); } }, l * 1000); }).catch(() => this.minta());
  }
  minta() { if (this.kini) this.kini.perlu = 1; if (this.perlu) return; this.perlu = 1; this.nota('Azan ' + this.kini.nama + ' sedang berkumandang. Tekan skrin sekali untuk dengar bunyinya.', 9000); } // pelayar hanya benarkan bunyi selepas skrin disentuh
  // kuat ikut jarak dari masjid, tetapi sentiasa jelas di seluruh kompleks
  imbang() {
    const k = this.kini, a = k?.bunyi; if (!a) return; const p = this.cam.position, e = this.cam.matrixWorld.elements, d = Math.min(...MENARA.map(m => Math.hypot(m.x - p.x, m.z - p.z))), v = this.hidup() ? Math.max(.55, 1 - Math.max(0, d - 40) / 420) : 0;
    if (a.graf) { const t = this.bunyi.c.currentTime; a.utama.gain.setTargetAtTime(v * .85, t, .25); for (const { m, p: q } of a.L) if (q) { const x = m.x - p.x, z = m.z - p.z, l = Math.hypot(x, z) || 1; q.pan.setTargetAtTime(Math.max(-.7, Math.min(.7, (x * e[0] + z * e[2]) / l * .8)), t, .3); } } else for (const { e: q, g } of a.L) q.volume = v * g * .8;
  }
  tamat() { const k = this.kini; if (!k || k.tamat) return; k.tamat = +M.kini(); this.perlu = 0; const a = k.bunyi; if (a) { a.el.pause(); for (const { e } of a.L) e?.pause?.(); if (a.graf) a.utama.gain.setTargetAtTime(0, this.bunyi.c.currentTime + 3, .6); } }
}
