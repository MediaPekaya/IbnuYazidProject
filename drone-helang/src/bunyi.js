// Bunyi drone: satu enjin sintesis setiap jenis (src/enjin.js) dalam AudioWorklet, dengan jarak dan Doppler.
import { Enjin, PROFIL } from './enjin.js';
let C, MOD; const konteks = () => { if (C) return C; const K = globalThis.AudioContext || globalThis.webkitAudioContext; return K ? (C = new K({ latencyHint: 'interactive' })) : null; };
const KOD = `const Enjin=${Enjin};registerProcessor('helang-enjin',class extends AudioWorkletProcessor{constructor(o){super();this.k={rpm:0,gas:0,laju:0,turbo:0,dop:1};this.e=new Enjin(sampleRate,o.processorOptions);this.port.onmessage=m=>{m.data.guna?this.e.guna(m.data.guna):m.data.tamat?this.mati=1:Object.assign(this.k,m.data)}}process(_,o){const a=o[0][0];if(this.k.rpm>.004||this.e.amp>0)this.e.proses(a,this.k);return!this.mati}});`;
const modul = c => MOD || (MOD = (async () => { if (!c.audioWorklet) return false; const u = URL.createObjectURL(new Blob([KOD], { type: 'text/javascript' })); try { await c.audioWorklet.addModule(u); return true; } catch { return false; } finally { URL.revokeObjectURL(u); } })());
export class Bunyi {
  constructor(model = 'helang') { this.model = model; this.jauh = null; this.vr = 0; this.tj = 0; }
  mula() {
    const c = konteks(); if (!c) return; if (c.state !== 'running') c.resume().catch(() => {}); if (this.c) return; this.c = c;
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.lp.Q.value = .3; this.g = c.createGain(); this.g.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; this.lp.connect(this.g).connect(k).connect(c.destination); this.k = k;
    modul(c).then(ok => { if (this.habis) return; const P = PROFIL[this.model] || PROFIL.helang; if (ok) { const n = this.n = new AudioWorkletNode(c, 'helang-enjin', { numberOfInputs: 0, outputChannelCount: [1], processorOptions: P }); this.hantar = m => n.port.postMessage(m); n.connect(this.lp); } else { const e = new Enjin(c.sampleRate, P), s = { rpm: 0, gas: 0, laju: 0, turbo: 0, dop: 1 }, n = this.n = c.createScriptProcessor(1024, 1, 1); n.onaudioprocess = v => e.proses(v.outputBuffer.getChannelData(0), s); this.hantar = m => m.guna ? e.guna(m.guna) : Object.assign(s, m); n.connect(this.lp); } });
  }
  tukar(model) { if (model === this.model) return; this.model = model; this.jauh = null; this.hantar && this.hantar({ guna: PROFIL[model] || PROFIL.helang }); }
  // rpm = kipas 0..1, gas = pendikit 0..1, laju = pecahan laju tertinggi, turbo 0/1, jarak dalam meter dari telinga
  kini({ rpm = 0, gas = 0, laju = 0, turbo = 0, jarak = 2, besar = 1 }) {
    if (!this.c) return; const t = this.c.currentTime, dt = t - this.tj; if (dt < .012) return; this.tj = t; const vr = this.jauh == null || dt > .2 ? 0 : Math.max(-150, Math.min(150, (jarak - this.jauh) / dt)); this.jauh = jarak; this.vr += (vr - this.vr) * .12; const j = Math.max(0, jarak / Math.max(.5, besar) - 1);
    this.hantar && this.hantar({ rpm, gas, laju, turbo, dop: 343 / (343 + this.vr) }); this.g.gain.setTargetAtTime(this.senyap ? 0 : .85 / (1 + j * .055 + j * j * .0002), t, .06); this.lp.frequency.setTargetAtTime(Math.max(500, 14000 / (1 + jarak * .012)), t, .1);
  }
  klik() { if (!this.c || this.senyap) return; const c = this.c, t = c.currentTime; for (const [d, f] of [[0, 2600], [.07, 1700]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.setValueAtTime(.05, t + d); g.gain.exponentialRampToValueAtTime(.0005, t + d + .03); o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + .04); } }
  buang() { this.habis = true; if (!this.c) return; this.hantar && this.hantar({ tamat: 1 }); this.n && this.n.disconnect(); this.k.disconnect(); }
}
