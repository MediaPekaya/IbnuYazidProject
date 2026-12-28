// Fizik penerbangan pada langkah tetap 1/120 s: tolakan, condongan, angin, mendarat, pulang sendiri dan mengelak halangan.
import * as T from 'three';
import { MODEL, lajuMaks } from './model.js';
export const LANGKAH = 1 / 120;
export const MOD = { sinema: { nama: 'Sinema', h: 6, v: 2.5, a: 3.2, y: .7 }, biasa: { nama: 'Biasa', h: 16, v: 6, a: 8, y: 1.6 }, sukan: { nama: 'Sukan', h: 30, v: 10, a: 15, y: 2.6 }, turbo: { nama: 'Turbo', h: 50, v: 14, a: 21, y: 2.8 } };
export const modBoleh = M => Object.keys(MOD).filter(k => k !== 'turbo' || M.turbo);
const { clamp, lerp } = T.MathUtils, bungkus = a => Math.atan2(Math.sin(a), Math.cos(a)), v1 = new T.Vector3(), v2 = new T.Vector3();
const hg = (t, s) => Math.sin(t * 1.3 + s) * .5 + Math.sin(t * 2.17 + s * 1.7) * .3 + Math.sin(t * 4.9 + s * 2.3) * .2;
export class Penerbangan {
  // aras(x,z) = paras tanah, langgar(p, r, keluar) = vektor tolak daripada halangan, rumah = kedudukan dok
  constructor({ aras = () => 0, langgar = null, rumah = new T.Vector3(), rumahYaw = 0, had = Infinity, siling = Infinity /* tiada had jarak dan ketinggian; bandar luar boleh tetapkan sendiri */, skala = 1, model = MODEL.helang } = {}) {
    this.M = model;
    Object.assign(this, { aras, langgar, had, siling, skala }); this.rumah = rumah.clone(); this.rumahYaw = rumahYaw;
    this.p = rumah.clone(); this.p0 = this.p.clone(); this.v = new T.Vector3(); this.yaw = rumahYaw; this.vy = 0; this.pitch = 0; this.roll = 0; this.condong = new T.Vector3();
    this.gp = 0; this.gy = 0; this.vgp = 0; this.vgy = 0; this.f = 24; this.fS = 24; this.rpm = 0; this.t = 0; this.keadaan = 'dok'; this.mod = 'biasa'; this.bateri = 100; this.arah = null; this.pintu = 1; this.tunggu = Infinity; this.kunciPandang = null; this.jarak = 0; this.gas = 0; this.kaki = 1; this.q = new T.Quaternion(); this.e = new T.Euler(0, 0, 0, 'YXZ'); this.acara = () => {};
  }
  // tukar jenis drone: letak semula di pangkalan, enjin mati
  guna(model, rumah, dok = true) { this.M = model; this.rumah.copy(rumah); this.p.copy(rumah); this.p0.copy(rumah); this.v.set(0, 0, 0); this.condong.set(0, 0, 0); this.yaw = this.rumahYaw; this.vy = this.pitch = this.roll = this.rpm = 0; this.gp = this.gy = this.vgp = this.vgy = 0; this.keadaan = dok ? 'dok' : 'tanah'; this.kaki = 1; this.pintu = 1; this.tunggu = Infinity; this.arah = this.kunciPandang = null; this.sasaranNaik = 0; this.bateri = 100; this.gas = 0; if (model.mod) this.mod = model.mod; else if (this.mod === 'turbo' && !model.turbo) this.mod = 'sukan'; this.siapkan(); }
  tukarMod(k) { if (MOD[k]) this.mod = k === 'turbo' && !this.M.turbo ? 'sukan' : k; return this.mod; }
  // untuk bunyi dan api ekzos: pecahan laju tertinggi model ini
  get pecahanLaju() { return Math.min(1, this.v.length() / this.skala / lajuMaks(this.M)); }
  get terbang() { return this.keadaan !== 'dok' && this.keadaan !== 'tanah'; }
  // kipas tolak CAMAR dan KILAT ikut laju; lebih daripada 1 = pembakar lanjut
  get tolak() { if (this.rpm <= .3) return 0; const v = Math.hypot(this.v.x, this.v.z) / this.skala, t = Math.min(.95, .2 + v * .06); return this.M.api && t > .5 ? Math.min(2, 1 + (this.gas * .35 + this.pecahanLaju * .75) * (this.mod === 'turbo' ? 1.1 : .75)) : t; }
  naik() { if (this.keadaan === 'dok' || this.keadaan === 'tanah') { this.daripada = this.keadaan; this.keadaan = 'hidup'; this.tk = 0; this.acara('naik'); } }
  mendarat() { if (this.terbang) { this.keadaan = 'mendarat'; this.arah = null; } }
  pulang() { if (this.terbang) { this.keadaan = 'pulang'; this.fasa = 0; this.arah = null; this.acara('pulang'); } }
  pergi(x, y, z, laju) { this.arah = { p: new T.Vector3(x, y, z), laju: laju || MOD[this.mod].h }; if (!this.terbang) this.naik(); else this.keadaan = 'terbang'; }
  lihat(x, y, z) { this.kunciPandang = x == null ? null : new T.Vector3(x, y, z); }
  langkah(k) { // k: { maju, kanan, naik, pusing, gp, gy, zum } dalam -1..1
    const dt = LANGKAH, M = this.M, m0 = MOD[this.mod], m = { h: m0.h * M.laju, v: m0.v * M.naik, a: m0.a * M.pecut, y: m0.y * M.pusing }, s = this.skala; this.t += dt; this.p0.copy(this.p); let { maju = 0, kanan = 0, naik = 0, pusing = 0 } = k; const gerakSendiri = Math.abs(maju) + Math.abs(kanan) + Math.abs(naik) > .05;
    { const turun = !this.terbang || this.keadaan === 'hidup' || this.keadaan === 'mendarat' || (this.keadaan === 'pulang' && this.fasa === 2) || this.tinggi() < M.saiz * .55 * s; this.kaki = clamp(this.kaki + (turun ? dt : -dt) / (1.2 + Math.min(2.4, M.saiz * .26)), 0, 1); } // kaki masuk ke dalam badan bila sudah terbang, keluar semula sebelum mendarat
    // gimbal dan zum sentiasa boleh dikawal
    this.vgp = lerp(this.vgp, (k.gp || 0) * 1.1, 1 - Math.exp(-dt * 7)); this.vgy = lerp(this.vgy, (k.gy || 0) * 1.4, 1 - Math.exp(-dt * 7)); this.gp = clamp(this.gp + this.vgp * dt * (24 / this.f) ** .6, -1.571, .61); this.gy = clamp(this.gy + this.vgy * dt * (24 / this.f) ** .6, -2.9, 2.9);
    if (k.zum) this.fS = clamp(this.fS * Math.exp(k.zum * dt * 1.5), 18, 240); this.f = lerp(this.f, this.fS, 1 - Math.exp(-dt * 9));
    if (this.keadaan === 'dok' || this.keadaan === 'tanah') { this.rpm = Math.max(0, this.rpm - dt * .45); this.gas = Math.max(0, this.gas - dt * 3); this.v.set(0, 0, 0); this.pitch = lerp(this.pitch, 0, dt * 6); this.roll = lerp(this.roll, 0, dt * 6); this.pintu = clamp(this.pintu - (this.keadaan === 'dok' && this.rpm <= .02 && (this.tunggu -= dt) < 0 ? dt * .4 : 0), 0, 1); if (this.keadaan === 'dok' || Math.abs(this.p.x - this.rumah.x) + Math.abs(this.p.z - this.rumah.z) < 1) this.bateri = Math.min(100, this.bateri + dt * .35); this.siapkan(); return; }
    if (this.keadaan === 'hidup') { this.tk += dt; this.pintu = Math.min(1, this.pintu + dt * .55); if (this.pintu > .7 || this.daripada === 'tanah') { this.rpm = Math.min(.55, this.rpm + dt * .42); this.gas = lerp(this.gas, this.rpm > .3 ? .45 : 0, 1 - Math.exp(-dt * 4)); } if (this.rpm >= .55) { this.keadaan = 'terbang'; this.sasaranNaik = this.p.y + (M.tinggiNaik || 1.6) * s; } this.siapkan(); return; }
    if (this.sasaranNaik) { if (this.p.y < this.sasaranNaik && naik > -.2) naik = Math.max(naik, .45); else this.sasaranNaik = 0; }
    let had = m.h * s, tolakY = pusing, kaliV = 1;
    const pandu = (sas, laju, tepat = .3) => { v1.copy(sas).sub(this.p); const d = Math.hypot(v1.x, v1.z), L = Math.min(laju * s, Math.sqrt(2 * m.a * .5 * s * Math.max(0, d - .02 * Math.min(1, s))), d * 1.6); v1.y = 0; if (d > 1e-4) v1.multiplyScalar(L / d); return d < tepat * s; };
    let auto = null;
    if (this.keadaan === 'pulang') { // naik ke paras selamat, balik, turun atas dok
      if (gerakSendiri) this.keadaan = 'terbang'; else { const r = this.rumah, d = Math.hypot(r.x - this.p.x, r.z - this.p.z), aman = Math.max(r.y + 14 * s, this.tinggiLaluan(r) + 10 * s) + (this.M.saiz > 20 ? this.M.tapak + 4 : 0) * s; auto = true; kaliV = clamp((this.p.y - aman) / s / 80, 1, 8); // dari tempat sangat tinggi: turun lebih laju
        if (this.fasa === 0) { v1.set(0, 0, 0); naik = clamp((aman - this.p.y) * .6 / s, 0, 1); if (d < 1.5 * s || this.p.y > aman - .6 * s) this.fasa = 1; } else if (this.fasa === 1) { const sampai = pandu(r, clamp(d / s / 14, 15, m.h), .12); naik = clamp((aman - this.p.y) * .4 / s, kaliV > 1 ? -1 : -.5, 1); if (d < 12 * s) naik = 0; if (d > 3 * s) { const y = Math.atan2(-(r.x - this.p.x), -(r.z - this.p.z)); tolakY = clamp(bungkus(y - this.yaw) * 1.6, -1, 1); } else tolakY = clamp(bungkus(this.rumahYaw - this.yaw) * 1.8, -1, 1); if (sampai && Math.abs(bungkus(this.rumahYaw - this.yaw)) < .03) this.fasa = 2; }
        else { pandu(r, 3, .05); const h = this.p.y - r.y; naik = -clamp(h * .35 / s, .06, .7); tolakY = clamp(bungkus(this.rumahYaw - this.yaw) * 3, -1, 1); if (h < .012 * s) { this.p.copy(r); this.v.set(0, 0, 0); this.yaw = this.rumahYaw; this.keadaan = this.M.dok === false ? 'tanah' : 'dok'; this.tunggu = 4; this.acara('dok'); this.siapkan(); return; } } }
    } else if (this.keadaan === 'mendarat') { if (Math.abs(naik) > .3 && naik > 0) this.keadaan = 'terbang'; const h = this.tinggi(); naik = -clamp(h * .4 / s, .08, .7); if (h < .02 * s) { this.v.set(0, 0, 0); this.keadaan = 'tanah'; this.acara('tanah'); this.siapkan(); return; } }
    else if (this.arah) { if (gerakSendiri) this.arah = null; else { auto = true; const a = this.arah, sampai = pandu(a.p, a.laju, .5); naik = clamp((a.p.y - this.p.y) * .5 / s, -1, 1); if (!this.kunciPandang && Math.hypot(a.p.x - this.p.x, a.p.z - this.p.z) > 3 * s) tolakY = clamp(bungkus(Math.atan2(-(a.p.x - this.p.x), -(a.p.z - this.p.z)) - this.yaw) * 1.6, -1, 1); if (sampai && Math.abs(a.p.y - this.p.y) < .5 * s) { this.arah = null; this.acara('sampai'); } } }
    if (this.kunciPandang) { v2.copy(this.kunciPandang).sub(this.p); tolakY = clamp(bungkus(Math.atan2(-v2.x, -v2.z) - this.yaw) * 3, -1.6, 1.6); this.gp = lerp(this.gp, clamp(Math.atan2(v2.y, Math.hypot(v2.x, v2.z)), -1.57, .6), 1 - Math.exp(-dt * 5)); this.gy = lerp(this.gy, 0, 1 - Math.exp(-dt * 4)); }
    if (!auto) { const c = Math.cos(this.yaw), S = Math.sin(this.yaw), L = Math.max(1, Math.hypot(maju, kanan)), a = maju / L * had, b = kanan / L * had; v1.set(-S * a + c * b, 0, -c * a - S * b); }
    { const d = Math.hypot(v1.x, v1.z) / had, u = Math.max(0, naik) * .75, k = Math.hypot(v1.x - this.v.x, v1.z - this.v.z) / had; this.gas = lerp(this.gas, clamp(Math.max(d * (.62 + Math.min(.38, k * 1.6)), u, .1), 0, 1), 1 - Math.exp(-dt * 11)); }
    // pecutan terhad, jadi gerakan melengkung dan berat seperti sebenar
    const am = m.a * s, kx = clamp((v1.x - this.v.x) * 2.6, -am, am), kz = clamp((v1.z - this.v.z) * 2.6, -am, am); this.condong.x = lerp(this.condong.x, kx, 1 - Math.exp(-dt * 9)); this.condong.z = lerp(this.condong.z, kz, 1 - Math.exp(-dt * 9)); this.v.x += this.condong.x * dt; this.v.z += this.condong.z * dt;
    this.v.y += clamp((naik * (naik < 0 ? .75 * kaliV : 1) * m.v * s - this.v.y) * 3.4, -9 * s * (this.kLaju || 1), 9 * s * (this.kLaju || 1)) * dt; this.vy = lerp(this.vy, tolakY * m.y, 1 - Math.exp(-dt * 5)); this.yaw = bungkus(this.yaw + this.vy * dt);
    const g = this.rpm > .3 ? 1 : 0, bayu = .035 * s; this.p.x += (this.v.x + hg(this.t, 1) * bayu * g) * dt; this.p.y += (this.v.y + hg(this.t, 5) * bayu * .6 * g) * dt; this.p.z += (this.v.z + hg(this.t, 9) * bayu * g) * dt;
    if (this.langgar) { v2.set(0, 0, 0); if (this.langgar(this.p, (M.langgar || M.jejari) * s, v2)) { this.p.add(v2); const n = v2.lengthSq() ? v2.normalize() : v2, d = this.v.dot(n); if (d < 0) this.v.addScaledVector(n, -d); const c = this.condong.dot(n); if (c < 0) this.condong.addScaledVector(n, -c); /* terhalang: jangan menjunam ke dinding */ this.halangan = this.t; } }
    const lt = this.lantai(); if (this.p.y < lt) { this.p.y = lt; this.v.y = Math.max(0, this.v.y); } else if (this.keadaan === 'terbang' && !this.sasaranNaik && this.p.y < lt + .35 * s) this.v.y += (lt + .35 * s - this.p.y) * 14 * dt;
    if (this.p.y > this.rumah.y + this.siling * s) { this.p.y = this.rumah.y + this.siling * s; this.v.y = Math.min(0, this.v.y); } const R = Math.hypot(this.p.x - this.rumah.x, this.p.z - this.rumah.z); if (R > this.had * s) { const q = this.had * s / R; this.p.x = this.rumah.x + (this.p.x - this.rumah.x) * q; this.p.z = this.rumah.z + (this.p.z - this.rumah.z) * q; }
    // condongan daripada pecutan + rintangan angin
    const c = Math.cos(this.yaw), S = Math.sin(this.yaw), sr = M.seret ?? .13 / Math.max(1, M.laju), cm = M.condong || 1.05, dx = this.condong.x / s + this.v.x / s * sr, dz = this.condong.z / s + this.v.z / s * sr, fw = -S * dx - c * dz, rt = c * dx - S * dz, gg = 9.81; const kp = 1 - Math.exp(-dt * 10); this.pitch = lerp(this.pitch, clamp(-Math.atan2(fw, gg), -cm, cm) + hg(this.t * 1.7, 3) * .006, kp); this.roll = lerp(this.roll, clamp(-Math.atan2(rt, gg), -cm, cm) + hg(this.t * 1.6, 7) * .006, kp);
    this.rpm = lerp(this.rpm, .62 + Math.min(.3, Math.hypot(this.v.x, this.v.z) / s / Math.max(1, M.laju) * .008 + Math.max(0, this.v.y / s) * .03), 1 - Math.exp(-dt * 3)); this.pintu = Math.min(1, this.pintu + dt * .5); this.jarak += this.v.length() * dt / s; this.bateri = Math.max(0, this.bateri - dt * 100 / (M.bateri * 60)); if (this.bateri < 8 && this.keadaan === 'terbang' && !this.amaran) { this.amaran = 1; this.acara('bateri'); } /* beritahu sahaja: drone tidak dipaksa pulang */ if (this.bateri > 20) this.amaran = 0; this.siapkan();
  }
  lantai() { return Math.max(this.aras(this.p.x, this.p.z, this.p.y), -1e9) + this.M.tapak * this.skala; }
  tinggi() { return this.p.y - this.lantai(); }
  tinggiLaluan(r) { let h = -1e9; const G = this.M.langgar * this.skala, n = G ? 90 : 40; if (G && this.tl && this.t - this.tl[0] < .4 && this.t >= this.tl[0]) return this.tl[1]; const dx = r.x - this.p.x, dz = r.z - this.p.z, L = Math.hypot(dx, dz) || 1, tepi = G ? [-G, 0, G] : [0], u0 = Math.max(0, 1 - 4000 * this.skala / Math.max(1, Math.hypot(r.x - this.p.x, r.z - this.p.z))); for (let i = 0; i <= n; i++) { const u = u0 + (1 - u0) * i / n; for (const g of tepi) h = Math.max(h, this.aras(lerp(this.p.x, r.x, u) - dz / L * g, lerp(this.p.z, r.z, u) + dx / L * g)); } if (G) this.tl = [this.t, h]; return h; } // badan besar: laluan selebar badan diperiksa
  siapkan() { this.e.set(this.pitch, this.yaw, this.roll); this.q.setFromEuler(this.e); }
}
// Kamera gimbal: kekal rata pada ufuk walaupun badan condong
const eK = new T.Euler(0, 0, 0, 'YXZ'), qK = new T.Quaternion(), vK = new T.Vector3();
export const fov = f => T.MathUtils.radToDeg(2 * Math.atan(18 / f / (16 / 9)));
export function letakGimbal(kam, s, skala = 1, M = MODEL.helang) { // s: { p, q, yaw, gy, gp, f, rpm, tinggi }
  vK.set(...M.gimbal).multiplyScalar(skala).applyQuaternion(s.q).add(s.p); eK.set(s.gp, s.yaw + s.gy, 0); qK.setFromEuler(eK); kam.quaternion.copy(qK); kam.position.set(...M.lensa).multiplyScalar(skala).applyQuaternion(qK).add(vK); const v = fov(s.f), n = s.rpm > .4 ? Math.max(clamp((s.tinggi ?? 9) * .5, .04 * skala, .6 * skala), ((s.tinggi ?? 9) - 500) * .25) : .03 * skala; kam.userData.sorok = true; if (Math.abs(kam.fov - v) > 1e-4 || Math.abs(kam.near - n) > n * .02) { kam.near = n; // sorok: drone sendiri tidak dilukis dalam kamera ini, jadi bilah dan kaki tidak masuk dalam rakaman
    kam.fov = v; kam.updateProjectionMatrix(); }
}
