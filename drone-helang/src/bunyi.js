// Bunyi drone: satu enjin sintesis setiap jenis (src/enjin.js) dalam AudioWorklet, dengan jarak dan Doppler.
// Supaya tidak tersangkut atau berdetak di speaker:
// - kuat dan penapis jarak dikira di dalam benang audio (Saluran), bukan setTargetAtTime setiap bingkai: arahan itu bertimbun dalam pelayar dan lama-lama bunyi sangkut;
// - berita dihantar paling kerap 40 kali sesaat, dan nilainya dihaluskan di benang audio;
// - kalau skrin terhenti sekejap (memuat, zoom), enjin terus berbunyi dengan nilai terakhir. Ia hanya pudar selepas 3 saat tanpa berita, atau bila tab disorok.
import { Enjin, PROFIL } from './enjin.js';
let C; const MOD = new WeakMap(), konteks = () => { if (C) return C; const K = globalThis.AudioContext || globalThis.webkitAudioContext; return K ? (C = new K({ latencyHint: .12 })) : null; };
// berdiri sendiri seperti Enjin: dihantar sebagai teks ke benang audio
export class Saluran {
  constructor(Enjin, sr, P) { this.sr = sr; this.e = new Enjin(sr, P); this.s = { rpm: 0, gas: 0, laju: 0, turbo: 0, dop: 1, kuat: 0, tapis: 9000 }; this.k = { rpm: 0, gas: 0, laju: 0, turbo: 0, dop: 1, kuat: 0, tapis: 9000 }; this.v = 0; this.senyap = 1e9; this.a = this.b = 0; this.mati = 0; this.gt = 0; }
  terima(d) { if (d.guna) this.gt = d.guna; else if (d.tamat) this.mati = 1; else { const s = this.s, k = this.k; if (this.v <= 0) { k.dop = d.dop; k.tapis = d.tapis; k.kuat = d.kuat; } s.rpm = d.rpm; s.gas = d.gas; s.laju = d.laju; s.turbo = d.turbo; s.dop = d.dop; s.kuat = d.kuat; s.tapis = d.tapis; this.senyap = d.diam ? 1e9 : 0; } }
  // isi satu blok; pulangkan false bila sudah habis
  isi(o) {
    const n = o.length, dt = n / this.sr, h = 1 - Math.exp(-dt / .045), k = this.k, s = this.s, g0 = this.v * k.kuat; k.rpm += (s.rpm - k.rpm) * h; k.gas += (s.gas - k.gas) * h; k.laju += (s.laju - k.laju) * h; k.turbo += (s.turbo - k.turbo) * h; k.dop += (s.dop - k.dop) * h * .5; k.kuat += (s.kuat - k.kuat) * h * .7; k.tapis += (s.tapis - k.tapis) * h * .5;
    this.senyap += dt; const turun = this.mati || this.gt || this.senyap > 3; this.v = turun ? Math.max(0, this.v - dt / (this.senyap > 3 && this.senyap < 1e8 ? .7 : .12)) : Math.min(1, this.v + dt / .2); if (this.gt && this.v <= 0) { this.e.guna(this.gt); this.gt = 0; }
    const g1 = this.v * k.kuat; if ((k.rpm > .004 || this.e.amp > 0) && (g0 > 0 || g1 > 0)) { this.e.proses(o, k); const c = 1 - Math.exp(-6.283 * Math.min(k.tapis, this.sr * .45) / this.sr); let a = this.a, b = this.b; for (let i = 0; i < n; i++) { a += (o[i] - a) * c; b += (a - b) * c; o[i] = b * (g0 + (g1 - g0) * i / n); } if (Math.abs(b) <= 4) { this.a = a; this.b = b; } else { this.a = this.b = 0; o.fill(0); this.e.guna(this.e.P); } }
    return !(this.mati && this.v <= 0);
  }
}
const KOD = `const Enjin=${Enjin};const Saluran=${Saluran};registerProcessor('helang-enjin',class extends AudioWorkletProcessor{constructor(o){super();this.s=new Saluran(Enjin,sampleRate,o.processorOptions);this.port.onmessage=m=>this.s.terima(m.data)}process(_,o){const a=o[0][0];return a?this.s.isi(a):true}});`;
const modul = c => { let m = MOD.get(c); if (!m) MOD.set(c, m = (async () => { if (!c.audioWorklet) return false; const u = URL.createObjectURL(new Blob([KOD], { type: 'text/javascript' })); try { await c.audioWorklet.addModule(u); return true; } catch { return false; } finally { URL.revokeObjectURL(u); } })()); return m; };
export class Bunyi {
  // audio: fungsi yang memulangkan AudioContext bandar, supaya semua bunyi keluar melalui satu saluran sahaja
  constructor(model = 'helang', audio = null) { this.model = model; this.audio = audio; this.jauh = null; this.vr = 0; this.tj = 0; this.redup = 1; this.rd = 1; this.tr = 0; }
  // muat enjin bunyi lebih awal, sebelum drone bergerak
  sedia() { try { const c = (this.audio && this.audio()) || konteks(); return c ? modul(c) : null; } catch { return null; } }
  mula() {
    const c = (this.audio && this.audio()) || konteks(); if (!c) return; if (c.state !== 'running') c.resume().catch(() => {}); if (this.c) return; this.c = c;
    const k = this.k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.connect(c.destination);
    modul(c).then(ok => { if (this.habis) return; const P = PROFIL[this.model] || PROFIL.helang; if (ok) { const n = this.n = new AudioWorkletNode(c, 'helang-enjin', { numberOfInputs: 0, outputChannelCount: [1], processorOptions: P }); this.hantar = m => n.port.postMessage(m); n.connect(k); } else { const e = new Saluran(Enjin, c.sampleRate, P), n = this.n = c.createScriptProcessor(4096, 1, 1); n.onaudioprocess = v => { const o = v.outputBuffer.getChannelData(0); for (let i = 0; i < 4096; i += 256) e.isi(o.subarray(i, i + 256)); }; this.hantar = m => e.terima(m); n.connect(k); } });
    this.sorok = () => { if (document.hidden && this.akhir) this.hantar?.({ ...this.akhir, diam: 1 }); }; globalThis.document?.addEventListener('visibilitychange', this.sorok);
  }
  tukar(model) { if (model === this.model) return; this.model = model; this.jauh = null; this.hantar && this.hantar({ guna: PROFIL[model] || PROFIL.helang }); }
  // rpm = kipas 0..1, gas = pendikit 0..1, laju = pecahan laju tertinggi, turbo 0/1, jarak dalam meter dari telinga
  kini({ rpm = 0, gas = 0, laju = 0, turbo = 0, jarak = 2, besar = 1 }) {
    if (!this.c) return; const w = performance.now() / 1000, dt = w - this.tj; if (dt < .024) return; this.tj = w; if (this.c.state !== 'running' && w - (this.tc || 0) > 1) { this.tc = w; this.c.resume().catch(() => {}); } // telefon boleh menghentikan audio (panggilan, notifikasi)
    // Doppler hanya untuk gerakan sebenar: tukar pandangan atau bingkai yang tersangkut tidak dikira
    let vr = this.jauh == null || dt > .12 ? 0 : (jarak - this.jauh) / dt; if (Math.abs(vr) > 110) vr = 0; this.jauh = jarak; this.vr += (vr - this.vr) * (1 - Math.exp(-dt / .16)); const j = Math.max(0, jarak / Math.max(.5, besar) - 1);
    // beri ruang kepada suara orang bercakap
    if ((this.tr -= dt) < 0) { this.tr = .1; this.cakap = !!(globalThis.speechSynthesis && speechSynthesis.speaking); } this.rd += ((this.cakap ? .32 : 1) * this.redup - this.rd) * (1 - Math.exp(-dt / .18));
    if (this.hantar && !globalThis.document?.hidden) this.hantar(this.akhir = { rpm, gas, laju, turbo, dop: 343 / (343 + this.vr), kuat: this.senyap ? 0 : this.rd * .85 / (1 + j * .055 + j * j * .0002), tapis: Math.max(500, 14000 / (1 + jarak * .012)) });
  }
  klik() { if (!this.c || this.senyap) return; const c = this.c, t = c.currentTime; for (const [d, f] of [[0, 2600], [.07, 1700]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.setValueAtTime(.05, t + d); g.gain.exponentialRampToValueAtTime(.0005, t + d + .03); o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + .04); } }
  // pudar dahulu, kemudian putuskan, supaya tiada bunyi "tap"
  buang() { this.habis = true; if (!this.c) return; this.hantar && this.hantar({ tamat: 1 }); this.sorok && globalThis.document?.removeEventListener('visibilitychange', this.sorok); const { n, k } = this; setTimeout(() => { n && n.disconnect(); k.disconnect(); }, 350); }
}
