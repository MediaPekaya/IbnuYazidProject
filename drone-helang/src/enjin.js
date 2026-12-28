// Enjin bunyi: setiap drone ada enjin sendiri yang disintesis sampel demi sampel (silinder, turbin, bilah, turbo, gear, pembakar lanjut).
// Kelas ini berdiri sendiri (tiada rujukan luar) kerana ia dihantar sebagai teks ke AudioWorklet; ia juga boleh diuji dalam Node.
// Peraturan benang audio, supaya bunyi tidak tersangkut: jangan cipta objek (for...of, [a,b], fungsi baharu) dalam gelung sampel,
// guna jadual (sn, turun) dan th() menggantikan Math.sin/exp/tanh, dan setiap fasa mesti dibalut ke 0..1.
export const PROFIL = {
  // supercar V12: halus di darat, menjerit bila pecut, enam gear dan turbo berkembar
  helang: { kuat: .56, lekas: .1, gear: 6, tukar: .07, sil: { n: 12, rpm0: 1100, rpm1: 9000, tajam: 1.5, ubah: .16, paip: [[310, 3, .8], [980, 4, .75], [2350, 5, .4]], herot: 2.1, desis: .22, kuat: 1 }, turbo: { f0: 2100, f1: 7200, kuat: .1, naik: .55, tiup: .32, getar: 0 } },
  // elektrik kecil yang lembut, empat kipas berdengung hampir senada
  pipit: { kuat: .75, lekas: .16, bilah: { f0: 175, f1: 460, beza: [1, 1.012, .985, 1.021], harm: [1, .5, .28, .1, .08], kuat: .6 }, turbin: { f0: 900, f1: 2500, nada: [[1, .5], [2.01, .2]], getar: .004, kuat: .1 }, deru: { bawah: 1500, atas: 300, f0: .05, f1: .22 } },
  // FPV lumba: jeritan bilah tajam yang ikut pendikit serta-merta, dengan letupan bila dilepas
  layang: { kuat: .5, lekas: .035, bilah: { f0: 380, f1: 1650, beza: [1, 1.03, .965, 1.055], harm: [1, .8, .7, .62, .5, .42, .3, .24], kuat: .8, herot: 1.8 }, deru: { bawah: 5200, atas: 900, f0: .06, f1: .3 }, sentak: .5 },
  // V8 otot: degupan tidak sekata, berat dan garau, letupan ekzos
  rajawali: { kuat: .66, lekas: .16, gear: 5, tukar: .13, letup: .8, sil: { n: 8, rpm0: 620, rpm1: 6300, api: [0, .0833, .25, .375, .5, .5833, .75, .875], tajam: .85, ubah: .3, paip: [[92, 2.6, 1.25], [230, 3, .9], [760, 4, .35]], herot: 2.8, desis: .2, kuat: 1 } },
  // helikopter kargo: bilah memukul udara, enjin diesel dan turbin
  enggang: { kuat: .72, lekas: .5, pukul: { f0: 10.5, f1: 15, nada: 62, kuat: 1.2, dalam: .62 }, sil: { n: 6, rpm0: 700, rpm1: 2300, tajam: 1.2, ubah: .22, paip: [[130, 3, 1], [420, 3, .6]], herot: 2, desis: .3, kuat: .5 }, turbin: { f0: 1500, f1: 2350, nada: [[1, .6], [1.52, .25]], getar: .002, kuat: .07 }, deru: { bawah: 900, atas: 60, f0: .1, f1: .24 } },
  // pesawat kipas klasik: enjin jejari sembilan silinder dan bilah membelah angin
  camar: { kuat: .66, lekas: .3, sil: { n: 9, rpm0: 750, rpm1: 2900, tajam: 1.05, ubah: .34, paip: [[165, 3, 1.1], [520, 3, .55]], herot: 1.9, desis: .25, kuat: .85 }, bilah: { f0: 42, f1: 128, beza: [1], harm: [.6, 1, .8, .7, .55, .42, .3, .2, .14], kuat: .75 }, deru: { bawah: 1300, atas: 120, f0: .06, f1: .34 } },
  // kelip-kelip: dengung kepak serangga
  kelip: { kuat: .6, lekas: .07, bilah: { f0: 205, f1: 395, beza: [1, 1.006], harm: [.4, 1, .75, .9, .5, .55, .2, .3, .12], kuat: .8, formant: [[1250, 5, 1.1], [2900, 6, .7]] }, kepak: { f0: 19, f1: 37, dalam: .5 } },
  // jentera lumba F1: V10 berpusing 18,000, tujuh gear pantas, turbo dan injap tiup berkicau
  tebuan: { kuat: .5, lekas: .05, gear: 7, tukar: .04, letup: .5, sil: { n: 10, rpm0: 4200, rpm1: 18500, tajam: 1.9, ubah: .2, paip: [[720, 3, .8], [1800, 4, .9], [3900, 5, .5]], herot: 2.5, desis: .16, kuat: 1 }, turbo: { f0: 3000, f1: 10500, kuat: .13, naik: .3, tiup: .55, getar: 27 } },
  // bulan: dengung magnet dalam yang berdenyut, langsung tiada bunyi enjin
  purnama: { kuat: .7, lekas: .6, dengung: { f0: 55, f1: 132, nada: [[1, 1], [1.006, .9], [2.003, .5], [3.01, .32], [4.02, .16], [6, .1]], denyut0: .9, denyut1: 5.5, dalam: .55, kuat: .9 }, turbin: { f0: 660, f1: 1580, nada: [[1, .5], [1.5, .3], [2.005, .2]], getar: .003, kuat: .12 } },
  // UFO: nada beralun naik turun dengan gema logam
  cakera: { kuat: .56, lekas: .4, ufo: { f0: 215, f1: 860, alun0: 4.6, alun1: 11, lebar: .15, cincin: 1.414, kuat: .8 }, dengung: { f0: 48, f1: 82, nada: [[1, 1], [2.01, .5], [2.99, .2]], denyut0: 3, denyut1: 9, dalam: .35, kuat: .6 } },
  // jet pejuang: turbin melolong, ekzos menderu dan pembakar lanjut yang meretak
  kilat: { kuat: .52, lekas: .45, turbin: { f0: 1350, f1: 4700, nada: [[1, .7], [1.31, .35], [2.02, .3], [.5, .3]], getar: .0015, kuat: .24 }, deru: { bawah: 2600, atas: 45, f0: .22, f1: 1 }, bakar: { kuat: 1.3, nada: 74 }, turbo: { f0: 4200, f1: 9800, kuat: .06, naik: .8, tiup: .4, getar: 0 } },
  // gergasi: pukulan bilah paling dalam, V16 laut dan turbin besar
  garuda: { kuat: .78, lekas: .9, pukul: { f0: 4.6, f1: 7.4, nada: 38, kuat: 1.7, dalam: .5 }, sil: { n: 16, rpm0: 380, rpm1: 1500, tajam: .9, ubah: .28, paip: [[58, 2.5, 1.5], [150, 3, .8]], herot: 2.2, desis: .3, kuat: .8 }, turbin: { f0: 420, f1: 980, nada: [[1, .6], [1.26, .4], [2.5, .15]], getar: .002, kuat: .16 }, deru: { bawah: 480, atas: 25, f0: .25, f1: .6 } },
  // istana udara: W16 supercar berkembar, empat turbo dan pembakar lanjut
  mahkota: { kuat: .74, lekas: .6, pukul: { f0: 7, f1: 12, nada: 52, kuat: .7, dalam: .3 }, sil: { n: 16, rpm0: 900, rpm1: 6800, tajam: 1.15, ubah: .1, paip: [[92, 3, 1.5], [310, 4, .9], [880, 3, .4]], herot: 1.9, desis: .2, kuat: .7 }, turbin: { f0: 640, f1: 2300, nada: [[1, .6], [1.5, .35], [2.01, .25]], getar: .0012, kuat: .15 }, deru: { bawah: 1500, atas: 30, f0: .2, f1: .85 }, bakar: { kuat: 1.1, nada: 52 }, turbo: { f0: 2600, f1: 7400, kuat: .09, naik: .6, tiup: .8, getar: 0 } },
  // kota terapung: gegaran bumi, turbin raksasa dan lima enjin roket
  nusantara: { kuat: .8, lekas: 1.3, pukul: { f0: 2.6, f1: 4.4, nada: 27, kuat: 1.6, dalam: .6 }, turbin: { f0: 210, f1: 620, nada: [[1, .8], [1.5, .5], [2, .35], [3.02, .2]], getar: .001, kuat: .24 }, deru: { bawah: 700, atas: 18, f0: .35, f1: 1.1 }, bakar: { kuat: 1.7, nada: 34 } },
  // jerung: enam silinder bot laju dengan pam jet yang menjerit di dalam air
  jerung: { kuat: .6, lekas: .14, gear: 4, tukar: .06, sil: { n: 6, rpm0: 900, rpm1: 8200, tajam: 1.3, ubah: .24, paip: [[128, 3, 1.2], [440, 3.4, .8], [1250, 4, .35]], herot: 2.3, desis: .34, kuat: .85 }, turbin: { f0: 520, f1: 2900, nada: [[1, .6], [1.19, .35], [2.38, .18]], getar: .003, kuat: .16 }, deru: { bawah: 760, atas: 40, f0: .16, f1: .7 }, turbo: { f0: 1500, f1: 5200, kuat: .07, naik: .7, tiup: .6, getar: 0 } },
  // pari: alunan lembut seperti nyanyian paus, dengung magnet dan deru air
  pari: { kuat: .66, lekas: .5, dengung: { f0: 62, f1: 158, nada: [[1, 1], [1.498, .55], [2.01, .4], [2.997, .22], [4.02, .1]], denyut0: .45, denyut1: 2.6, dalam: .42, kuat: .75 }, ufo: { f0: 150, f1: 420, alun0: .7, alun1: 2.4, lebar: .1, cincin: 1.5, kuat: .22 }, deru: { bawah: 620, atas: 30, f0: .22, f1: .62 }, turbin: { f0: 380, f1: 1250, nada: [[1, .4], [1.5, .3]], getar: .002, kuat: .08 } },
};
export class Enjin {
  constructor(sr, P) { this.sr = sr; this.guna(P); }
  guna(P) {
    this.P = P; this.t = 0; this.rev = 0; this.g = 0; this.tb = 0; this.amp = 0; this.gear = 0; this.putus = 0; this.tiup = 0; this.letup = 0; this.gasL = 0; this.lp = [0, 0, 0, 0, 0]; this.fi = new Float64Array(24); this.benih = 22222; this.x1 = this.y1 = this.k0 = this.k1 = this.kr = 0; this.ft = new Float64Array(24);
    if (!this.ST) { this.ST = new Float32Array(4098); for (let i = 0; i < 4098; i++) this.ST[i] = Math.sin(i / 4096 * 6.283185307); this.ET = new Float32Array(2050); for (let i = 0; i < 2050; i++) this.ET[i] = Math.exp(-i / 64); }
    const rata = L => { const a = new Float64Array(L.length * 2); L.forEach(([q, g], i) => { a[i * 2] = q; a[i * 2 + 1] = g; }); return a; }; this.nU = P.turbin ? rata(P.turbin.nada) : null; this.nE = P.dengung ? rata(P.dengung.nada) : null;
    if (P.sil) { this.den = new Float32Array(1026); for (let i = 0; i < 1026; i++) { const u = i / 1024 * 7; this.den[i] = Math.exp(-u * P.sil.tajam * 1.6) - Math.exp(-u * P.sil.tajam * 7); } }
    const H = P.bilah && P.bilah.harm, n = 2048; if (H) { this.jad = new Float32Array(n + 1); let m = 0; for (let i = 0; i <= n; i++) { let s = 0; for (let h = 0; h < H.length; h++) s += H[h] * Math.sin(i / n * 6.283185 * (h + 1) + h * h * .7); this.jad[i] = s; m = Math.max(m, Math.abs(s)); } for (let i = 0; i <= n; i++) this.jad[i] /= m; }
    const S = P.sil; if (S) { this.api = S.api || Array.from({ length: S.n }, (_, i) => i / S.n); this.beza = this.api.map((_, i) => 1 - S.ubah + S.ubah * 2 * ((i * 7919 % 13) / 12)); } const pi = [...((S && S.paip) || []), ...((P.bilah && P.bilah.formant) || [])]; this.salur = pi.map(([f, q, g]) => ({ f, q, g, a: 0, b: 0 }));
  }
  hg() { this.benih = (this.benih * 1664525 + 1013904223) | 0; return this.benih / 2147483648; }
  sn(x) { x = (x - Math.floor(x)) * 4096; const i = x | 0, a = this.ST[i]; return a + (this.ST[i + 1] - a) * (x - i); } // x dalam pusingan
  turun(x) { x *= 64; if (x >= 2048) return 0; const i = x | 0, a = this.ET[i]; return a + (this.ET[i + 1] - a) * (x - i); } // e^-x
  th(x) { return x >= 3 ? 1 : x <= -3 ? -1 : x * (27 + x * x) / (27 + 9 * x * x); }
  // k: rpm 0..1 kipas, gas 0..1 pendikit, laju 0..1 berbanding laju tertinggi, turbo 0..1, dop = anjakan Doppler
  proses(out, k) {
    const P = this.P, sr = this.sr, n = out.length, dt = n / sr, had = (a, b, c) => a < b ? b : a > c ? c : a, sp = had(k.rpm / .55, 0, 1), dop = k.dop || 1, L = (a, b, u) => a + (b - a) * u;
    this.g += (had(k.gas, 0, 1) * sp - this.g) * (1 - Math.exp(-dt / .06)); let sasar;
    if (P.gear) { const G = P.gear, x = had(k.laju, 0, .999) * G; let g = this.gear; if (x > g + 1.02) g++; else if (x < g - .12 && g > 0) g--; if (g !== this.gear) { if (g > this.gear) { this.putus = P.tukar; if (P.letup) this.letup = P.letup; } this.gear = g; } const y = had(x - g, 0, 1); sasar = (g ? L(.5, 1, y) : L(.16, 1, y)) + this.g * (1 - y) * .2; } else sasar = .26 + this.g * .3 + had(k.laju, 0, 1) * .34 + k.turbo * .1;
    sasar = had(sasar * (.35 + .65 * sp) * sp, 0, 1.06); if (this.putus > 0) { this.putus -= dt; } this.rev += (sasar - this.rev) * (1 - Math.exp(-dt / (this.putus > 0 ? P.lekas * .6 : P.lekas)));
    const T = P.turbo; if (T) { const s = this.g * (.45 + .55 * this.rev); this.tb += (s - this.tb) * (1 - Math.exp(-dt / (s > this.tb ? T.naik : .5))); if (this.gasL > .55 && this.g < .4 && this.tb > .3) { this.tiup = this.tb; this.gasL = 0; if (P.letup) this.letup = 1; } } else if (P.sentak && this.gasL > .6 && this.g < .4) { this.letup = P.sentak; this.gasL = 0; }
    this.gasL = Math.max(this.g, this.gasL * (1 - dt * 2.4)); const a0 = this.amp, a1 = (sp > .02 ? had(sp * 1.3, 0, 1) : 0) * P.kuat, r = this.rev, g = this.g, fi = this.fi, lp = this.lp, tau = 6.283185307, pot = this.putus > 0 ? .3 : 1; this.amp = a1;
    const S = P.sil, B = P.bilah, U = P.turbin, D = P.deru, C = P.pukul, E = P.dengung, F = P.ufo, K = P.bakar, W = P.kepak, N = this.api, SL = this.salur, den = this.den, bz = this.beza, nU = this.nU, nE = this.nE, ph = this.ft; for (let j = 0; j < SL.length; j++) { const q = SL[j]; q.w = 2 * Math.sin(Math.PI * Math.min(.24, q.f * (.85 + .3 * r) / sr)); q.d = 1 / q.q; } // tiada objek baharu dibuat di benang audio
    const fc = S ? L(S.rpm0, S.rpm1, r) / 120 * dop / sr : 0, fb = B ? L(B.f0, B.f1, r) * dop / sr : 0, fu = U ? L(U.f0, U.f1, r) * dop / sr : 0, fp = C ? L(C.f0, C.f1, r) * dop / sr : 0, fe = E ? L(E.f0, E.f1, r) * dop / sr : 0, fd = E ? L(E.denyut0, E.denyut1, r) / sr : 0, ff = F ? L(F.f0, F.f1, r) * dop / sr : 0, fa = F ? L(F.alun0, F.alun1, r) / sr : 0, fw = W ? L(W.f0, W.f1, r) / sr : 0, ft = T ? L(T.f0, T.f1, this.tb) * dop / sr : 0;
    const cD = D ? 1 - Math.exp(-tau * D.bawah * (.4 + .8 * r) / sr) : 0, hD = D ? 1 - Math.exp(-tau * D.atas / sr) : 0, gD = D ? L(D.f0, D.f1, r * r) : 0, cS = 1 - Math.exp(-tau * (1800 + 6500 * (r * .5 + g * .5)) / sr), bk = K ? had((k.turbo * .7 + g * .5) * (r - .3) * 2, 0, 1) : 0;
    this.t = (this.t + dt * 5.888733) % 1; const gU = U ? 1 + U.getar * this.sn(this.t) : 1, nC = C ? C.nada * dop / (fp * sr) : 0, nP = S ? S.paip.length : 0, kB = B ? 1 / Math.sqrt(B.beza.length) : 0;
    for (let i = 0; i < n; i++) {
      const w = this.hg(); let x = 0, kering = 0;
      if (S) { let c = fi[0] += fc; if (c >= 1) c = fi[0] -= 1; let p = 0; const m = N.length; for (let j = 0; j < m; j++) { let u = c - N[j]; if (u < 0) u += 1; u *= m; if (u < 7) { u *= 146.285714; const z = u | 0, a = den[z]; p += bz[j] * (a + (den[z + 1] - a) * (u - z)); } } p += p * w * S.desis * (.5 + g); this.x1 += (p - this.x1) * .0009; p = (p - this.x1) * pot; let y = p * .55; for (let j = 0; j < nP; j++) { const q = SL[j], f = q.w, d = q.d; q.b += f * (p - q.b * d - q.a); q.a += f * q.b; y += q.b * d * q.g * 1.5; } y = this.th(y * S.herot * (.55 + .75 * g)); lp[0] += (y - lp[0]) * cS; x += lp[0] * S.kuat * (.62 + .38 * g); }
      if (B) { let s = 0; for (let j = 0; j < B.beza.length; j++) { let c = fi[1 + j] += fb * B.beza[j]; if (c >= 1) c = fi[1 + j] -= 1; const q = c * 2048, z = q | 0; s += this.jad[z] + (this.jad[z + 1] - this.jad[z]) * (q - z); } s *= kB; if (B.formant) { let y = s * .4; for (let j = 0; j < B.formant.length; j++) { const q = SL[nP + j], f = q.w, d = q.d; q.b += f * (s - q.b * d - q.a); q.a += f * q.b; y += q.b * d * q.g; } s = y; } if (B.herot) s = this.th(s * B.herot * (.6 + g)); if (W) { let c = fi[6] += fw; if (c >= 1) c = fi[6] -= 1; let c2 = fi[15] += fw * .37; if (c2 >= 1) c2 = fi[15] -= 1; s *= 1 - W.dalam * (.5 + .5 * this.sn(c + this.sn(c2) * .31831)); } x += s * B.kuat * (.45 + .4 * r + .25 * g); }
      if (U) { const v = fu * gU; let s = 0; for (let j = 0; j < nU.length; j += 2) { let c = ph[j] + v * nU[j]; if (c >= 1) c -= 1; ph[j] = c; s += nU[j + 1] * this.sn(c); } x += s * U.kuat * (.35 + .9 * r); }
      if (E) { let d = fi[9] += fd; if (d >= 1) d = fi[9] -= 1; let s = 0; for (let j = 0; j < nE.length; j += 2) { let c = ph[j + 1] + fe * nE[j]; if (c >= 1) c -= 1; ph[j + 1] = c; s += nE[j + 1] * this.sn(c); } s = this.th(s * .8); const m = .5 + .5 * this.sn(d); x += s * E.kuat * (1 - E.dalam + E.dalam * m * m * 1.6); }
      if (F) { let d = fi[10] += fa; if (d >= 1) d = fi[10] -= 1; let d2 = fi[16] += fa * .13; if (d2 >= 1) d2 = fi[16] -= 1; const v = ff * (1 + F.lebar * this.sn(d) * (1 + .4 * this.sn(d2))); let c = fi[11] += v; if (c >= 1) c = fi[11] -= 1; let c2 = fi[17] += v * F.cincin * .5; if (c2 >= 1) c2 = fi[17] -= 1; const s = this.sn(c) + .28 * this.sn(c * 2) + .1 * this.sn(c * 3); x += F.kuat * (s * .62 + s * this.sn(c2) * .5) * (.55 + .35 * g + .2 * r); }
      if (D) { lp[1] += (w - lp[1]) * cD; lp[2] += (lp[1] - lp[2]) * cD; lp[3] += (lp[2] - lp[3]) * hD; x += (lp[2] - lp[3]) * gD * 2.6; }
      if (K && bk > .01) { this.k0 += (w - this.k0) * .035; if (w > .9985) this.k1 = 1; this.k1 *= .986; let c = fi[12] += K.nada * dop * (1 + this.k0) / sr; if (c >= 1) c = fi[12] -= 1; x += this.th((this.k0 * 9 + this.k1 * w * 2.4 + this.sn(c) * .5) * 1.4) * K.kuat * bk * .5; }
      if (C) { let c = fi[13] += fp; if (c >= 1) c = fi[13] -= 1; const e = this.turun(c * 5.5), pk = this.turun(c * 26); x *= 1 - C.dalam + C.dalam * (e + .12) * 1.5; x += C.kuat * (this.sn(nC * c * (1 + .6 * pk)) * e * .75 + pk * w * .35) * (.7 + .45 * g); }
      if (T) { let c = fi[14] += ft; if (c >= 1) c = fi[14] -= 1; kering += this.sn(c) * T.kuat * this.tb * this.tb * (1 + .25 * w); if (this.tiup > .01) { this.tiup *= 1 - (T.getar ? 3.6 : 5.5) / sr; if (T.getar) { let z = fi[18] += T.getar / sr; if (z >= 1) fi[18] -= 1; } const q = T.getar ? (this.sn(fi[18]) > -.1 ? 1 : .12) : 1; lp[4] += (w - lp[4]) * .42; kering += (w - lp[4]) * T.tiup * this.tiup * q * .9; } }
      if (this.letup > .01) { this.letup *= 1 - 7 / sr; this.kr += (w - this.kr) * .05; if (w > .9982) this.y1 = 1; this.y1 *= .993; kering += this.th((this.kr * 6 + w * .4) * this.y1 * 3) * this.letup * .9; }
      out[i] = this.th((x + kering) * 1.05) * (a0 + (a1 - a0) * i / n);
    }
  }
}
