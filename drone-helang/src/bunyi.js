// Bunyi drone: satu enjin sintesis setiap jenis (src/enjin.js) dalam AudioWorklet, dengan jarak dan Doppler.
// Supaya tidak tersangkut atau berdetak di speaker: penimbal audio lebih dalam (latencyHint), nilai enjin dihaluskan di benang audio,
// dan bunyi pudar sendiri kalau skrin terhenti (memuat, tab disorok) kerana tiada berita baharu sampai, kemudian naik semula dengan lembut.
import { Enjin, PROFIL } from './enjin.js';
let C; const MOD = new WeakMap(), konteks = () => { if (C) return C; const K = globalThis.AudioContext || globalThis.webkitAudioContext; return K ? (C = new K({ latencyHint: .1 })) : null; };
const KOD = `const Enjin=${Enjin};registerProcessor('helang-enjin',class extends AudioWorkletProcessor{constructor(o){super();this.s={rpm:0,gas:0,laju:0,turbo:0,dop:1};this.k={rpm:0,gas:0,laju:0,turbo:0,dop:1};this.v=0;this.senyap=1e9;this.e=new Enjin(sampleRate,o.processorOptions);this.port.onmessage=m=>{const d=m.data;if(d.guna)this.e.guna(d.guna);else if(d.tamat)this.mati=1;else{if(this.senyap>.3)this.k.dop=d.dop;Object.assign(this.s,d);this.senyap=0}}}
process(_,o){const a=o[0][0];if(!a)return!this.mati;const n=a.length,dt=n/sampleRate,h=1-Math.exp(-dt/.035),k=this.k,s=this.s;k.rpm+=(s.rpm-k.rpm)*h;k.gas+=(s.gas-k.gas)*h;k.laju+=(s.laju-k.laju)*h;k.turbo+=(s.turbo-k.turbo)*h;k.dop+=(s.dop-k.dop)*h*.5;this.senyap+=dt;const v0=this.v,v1=this.senyap>.28||this.mati?Math.max(0,v0-dt/.12):Math.min(1,v0+dt/.18);this.v=v1;if((k.rpm>.004||this.e.amp>0)&&(v0>0||v1>0)){this.e.proses(a,k);if(v0<1||v1<1)for(let i=0;i<n;i++)a[i]*=v0+(v1-v0)*i/n;if(!(Math.abs(a[n-1])<=1)){a.fill(0);this.e.guna(this.e.P)}}return!(this.mati&&v1<=0)}});`;
const modul = c => { let m = MOD.get(c); if (!m) MOD.set(c, m = (async () => { if (!c.audioWorklet) return false; const u = URL.createObjectURL(new Blob([KOD], { type: 'text/javascript' })); try { await c.audioWorklet.addModule(u); return true; } catch { return false; } finally { URL.revokeObjectURL(u); } })()); return m; };
export class Bunyi {
  // audio: fungsi yang memulangkan AudioContext bandar, supaya semua bunyi keluar melalui satu saluran sahaja
  constructor(model = 'helang', audio = null) { this.model = model; this.audio = audio; this.jauh = null; this.vr = 0; this.tj = 0; this.redup = 1; this.rd = 1; this.tr = 0; }
  // muat enjin bunyi lebih awal, sebelum drone bergerak
  sedia() { try { const c = (this.audio && this.audio()) || konteks(); return c ? modul(c) : null; } catch { return null; } }
  mula() {
    const c = (this.audio && this.audio()) || konteks(); if (!c) return; if (c.state !== 'running') c.resume().catch(() => {}); if (this.c) return; this.c = c;
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.lp.Q.value = .3; this.g = c.createGain(); this.g.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; this.lp.connect(this.g).connect(k).connect(c.destination); this.k = k;
    modul(c).then(ok => { if (this.habis) return; const P = PROFIL[this.model] || PROFIL.helang; if (ok) { const n = this.n = new AudioWorkletNode(c, 'helang-enjin', { numberOfInputs: 0, outputChannelCount: [1], processorOptions: P }); this.hantar = m => n.port.postMessage(m); n.connect(this.lp); } else { const e = new Enjin(c.sampleRate, P), s = { rpm: 0, gas: 0, laju: 0, turbo: 0, dop: 1 }, n = this.n = c.createScriptProcessor(4096, 1, 1); n.onaudioprocess = v => e.proses(v.outputBuffer.getChannelData(0), s); this.hantar = m => m.guna ? e.guna(m.guna) : Object.assign(s, m); n.connect(this.lp); } });
  }
  tukar(model) { if (model === this.model) return; this.model = model; this.jauh = null; this.hantar && this.hantar({ guna: PROFIL[model] || PROFIL.helang }); }
  // rpm = kipas 0..1, gas = pendikit 0..1, laju = pecahan laju tertinggi, turbo 0/1, jarak dalam meter dari telinga
  kini({ rpm = 0, gas = 0, laju = 0, turbo = 0, jarak = 2, besar = 1 }) {
    if (!this.c) return; const w = performance.now() / 1000, dt = w - this.tj; if (dt < .012) return; this.tj = w; const t = this.c.currentTime;
    // Doppler hanya untuk gerakan sebenar: tukar pandangan atau bingkai yang tersangkut tidak dikira
    let vr = this.jauh == null || dt > .12 ? 0 : (jarak - this.jauh) / dt; if (Math.abs(vr) > 110) vr = 0; this.jauh = jarak; this.vr += (vr - this.vr) * (1 - Math.exp(-dt / .16)); const j = Math.max(0, jarak / Math.max(.5, besar) - 1);
    // beri ruang kepada suara orang bercakap
    if ((this.tr -= dt) < 0) { this.tr = .1; this.cakap = !!(globalThis.speechSynthesis && speechSynthesis.speaking); } this.rd += ((this.cakap ? .32 : 1) * this.redup - this.rd) * (1 - Math.exp(-dt / .18));
    this.hantar && this.hantar({ rpm, gas, laju, turbo, dop: 343 / (343 + this.vr) }); this.g.gain.setTargetAtTime(this.senyap ? 0 : this.rd * .85 / (1 + j * .055 + j * j * .0002), t, .06); this.lp.frequency.setTargetAtTime(Math.max(500, 14000 / (1 + jarak * .012)), t, .1);
  }
  klik() { if (!this.c || this.senyap) return; const c = this.c, t = c.currentTime; for (const [d, f] of [[0, 2600], [.07, 1700]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.setValueAtTime(.05, t + d); g.gain.exponentialRampToValueAtTime(.0005, t + d + .03); o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + .04); } }
  // pudar dahulu, kemudian putuskan, supaya tiada bunyi "tap"
  buang() { this.habis = true; if (!this.c) return; this.hantar && this.hantar({ tamat: 1 }); this.g.gain.setTargetAtTime(0, this.c.currentTime, .04); const { n, k } = this; setTimeout(() => { n && n.disconnect(); k.disconnect(); }, 350); }
}
