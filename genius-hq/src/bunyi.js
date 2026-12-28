// Bunyi kecil dijana terus dalam pelayar: tapak kaki, air, enjin. Tiada fail audio, tiada kredit.
export class Bunyi {
  constructor(hidup) { this.hidup = hidup; this.g = {}; addEventListener('pointerdown', () => this.c?.state === 'suspended' && this.c.resume(), { passive: true }); }
  buka() { if (this.c) return this.c; const A = window.AudioContext || window.webkitAudioContext; if (!A || navigator.userActivation?.hasBeenActive === false) return null; const c = this.c = new A({ latencyHint: .12 }), n = c.sampleRate, b = this.hingar = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.induk = c.createGain(); this.induk.gain.value = .8; this.induk.connect(c.destination); return c; }
  // satu tapak kaki: dentum lembut tumit, kemudian geseran tapak. keras = lantai luar
  langkah(kuat = 1, keras = 0) {
    if (!this.hidup() || document.hidden) return; const c = this.buka(); if (!c) return; const t = c.currentTime + .004, v = kuat * (.85 + Math.random() * .3);
    const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(keras ? 150 : 118, t); o.frequency.exponentialRampToValueAtTime(52, t + .07); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.34 * v, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + .11); o.connect(a).connect(this.induk); o.start(t); o.stop(t + .13);
    for (const [m, f, g, l] of [[0, keras ? 2300 : 1500, .11, .045], [.055, keras ? 3000 : 2200, .045, .07]]) { const s = c.createBufferSource(), p = c.createBiquadFilter(), k = c.createGain(); s.buffer = this.hingar; p.type = 'bandpass'; p.frequency.value = f * (.9 + Math.random() * .2); p.Q.value = 1.1; k.gain.setValueAtTime(.0001, t + m); k.gain.exponentialRampToValueAtTime(g * v, t + m + .006); k.gain.exponentialRampToValueAtTime(.0001, t + m + l); s.connect(p).connect(k).connect(this.induk); s.start(t + m, Math.random() * .8, l + .02); }
  }
  // bunyi berterusan: air, enjin. nilai 0 hingga 1 setiap bingkai
  terus(n, v, laju = 0) {
    if (!this.hidup() || document.hidden) v = 0; let g = this.g[n]; if (!g) { if (v < .01) return; const c = this.buka(); if (!c) return; const k = c.createGain(), f = c.createBiquadFilter(); k.gain.value = 0; let s; if (n === 'air') { s = c.createBufferSource(); s.buffer = this.hingar; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .5; } else { s = c.createOscillator(); s.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 320; } s.connect(f).connect(k).connect(this.induk); s.start(); g = this.g[n] = { s, f, k, v: 0, w: 0 }; }
    const t = this.c.currentTime, w = v || g.v ? performance.now() : 0; if (Math.abs(g.v - v) > .04 || (v === 0 && g.v) || (v && w - g.w > 250)) { g.v = v; g.w = w; const q = g.k.gain; q.cancelScheduledValues(t); q.setTargetAtTime(v * (n === 'air' ? .1 : .07), t, .12); if (v) q.setTargetAtTime(0, t + .6, .1); /* padam sendiri kalau skrin terhenti */ } if (n !== 'air' && v > 0 && w - (g.wf || 0) > 90) { g.wf = w; g.s.frequency.setTargetAtTime((n === 'motor' ? 62 : 38) + laju * (n === 'motor' ? 13 : 7), t, .08); g.f.frequency.setTargetAtTime(260 + laju * 60, t, .1); }
  }
}
