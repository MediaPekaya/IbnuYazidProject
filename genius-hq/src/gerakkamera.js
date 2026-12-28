// Gerak kamera gaya dron sinematik. Kedudukan kamera disimpan sebagai titik fokus + sudut + jarak (skala log), dan setiap penerbangan ialah lengkung darjah lima
// yang menyambung laju asal kepada laju akhir. Jadi kamera tidak pernah tersentak bila mula, bertukar arah atau masuk ke pusingan 360 darjah.
import * as T from 'three';
const PI = Math.PI, LAJU = .065, v = new T.Vector3(), N = 6; // 6 nilai: fokus x y z, sudut, dongak, log jarak
const herm = (p0, v0, p1, v1, L, u) => { const a = v0 * L, b = v1 * L, d = p1 - p0, u2 = u * u, u3 = u2 * u; return p0 + a * u + (10 * d - 6 * a - 4 * b) * u3 + (-15 * d + 8 * a + 7 * b) * u3 * u + (6 * d - 3 * a - 3 * b) * u3 * u2; };
export class GerakKamera {
  constructor(cam, kw) { this.cam = cam; this.kw = kw; this.s = new Float64Array(N); this.l = new Float64Array(N); this.laju = new Float64Array(N); this.wp = 0; this.tp = 0; this.vk = new T.Vector3(); this.ada = 0; }
  baca(o, p = this.cam.position, t = this.kw.target) { v.copy(p).sub(t); const r = Math.max(.01, v.length()); o[0] = t.x; o[1] = t.y; o[2] = t.z; o[3] = Math.atan2(v.x, v.z); o[4] = Math.asin(T.MathUtils.clamp(v.y / r, -1, 1)); o[5] = Math.log(r); return o; }
  tulis(o, y = 0) { const r = Math.exp(o[5]), e = T.MathUtils.clamp(o[4], -1.2, 1.5), c = Math.cos(e) * r; this.kw.target.set(o[0], o[1], o[2]); this.cam.position.set(o[0] + Math.sin(o[3]) * c, o[1] + Math.sin(e) * r + y, o[2] + Math.cos(o[3]) * c); }
  // laju kamera sekarang, diambil daripada dua bingkai terakhir
  rekod(dt, orang) { this.baca(this.s); if (this.ada && dt > 1e-4) for (let i = 0; i < N; i++) { let d = this.s[i] - this.l[i]; if (i === 3) d = Math.atan2(Math.sin(d), Math.cos(d)); this.laju[i] += (d / dt - this.laju[i]) * .85; } this.l.set(this.s); this.ada = 1; if (!orang) this.vk.set(0, 0, 0); }
  mula(p1, t1, { lama, naik, putar }) {
    const a = this.baca(new Float64Array(N)), b = this.baca(new Float64Array(N), p1, t1); let d = b[3] - a[3]; b[3] = a[3] + Math.atan2(Math.sin(d), Math.cos(d));
    const v0 = Float64Array.from(this.laju, (x, i) => T.MathUtils.clamp(x, -[170, 90, 170, 3, 2, 3][i], [170, 90, 170, 3, 2, 3][i])); return { q: 0, a, b, v0, w: putar ? LAJU : 0, lama, naik, putar, o: new Float64Array(N) };
  }
  maju(z, dt) { z.q = Math.min(1, z.q + dt / z.lama); const u = z.q, k = 4 * u * (1 - u); for (let i = 0; i < N; i++) z.o[i] = herm(z.a[i], z.v0[i], z.b[i], i === 3 ? z.w : 0, z.lama, u); this.tulis(z.o, k * k * z.naik); if (u < 1) return false; this.wp = z.w; this.tp = 0; return true; }
  // pusingan 360 darjah: laju sekata dengan alunan ketinggian dan jarak yang sangat perlahan. Bila disentuh, pusingan reda dengan lembut
  pusing(dt, hidup) {
    this.wp += ((hidup ? LAJU : 0) - this.wp) * (1 - Math.exp(-dt * (hidup ? 1.6 : 4.5))); if (Math.abs(this.wp) < 1e-4) { this.wp = 0; return; } const o = this.baca(this.s); o[3] += this.wp * dt; if (hidup) { const f = 2 * PI / 46, k = Math.min(1, this.tp / 12); this.tp += dt; o[4] += .035 * f * Math.sin(this.tp * f) * dt * k; o[5] += .05 * f * Math.sin(this.tp * f * .7) * dt * k; } this.tulis(o);
  }
  // mengejar agent: spring teredam genting, mula dan berhenti tanpa sentakan
  kejar(p, s, dt, w) { const e = Math.exp(-w * dt), V = this.vk; for (const k of ['x', 'y', 'z']) { const d = p[k] - s[k], t = (V[k] + w * d) * dt; V[k] = (V[k] - w * t) * e; p[k] = s[k] + (d + t) * e; } }
}
