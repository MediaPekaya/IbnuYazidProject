// Kehidupan harian agent: kerja, makan, minum, tidur, sembang, regang, jalan-jalan.
import * as T from 'three';
import { KLIP } from './rangka.js';
import { SEMBANG, KATA, pilih } from './dialog.js';
import { toon } from './pejabat.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), HH = .86, r = (a, b) => a + Math.random() * (b - a);
const beza = (a, b) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return d; };

// ---- cari laluan (A*) supaya tak redah meja
export class Peta {
  constructor(pj) { this.pj = pj; this.w = 72; this.h = 48; this.binaSemula(); }
  binaSemula() { const g = this.g = new Uint8Array(this.w * this.h); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const x = (i + .5) / 4 - 9, z = (j + .5) / 4 - 6; if (Math.abs(x) > 8.65 || Math.abs(z) > 5.7) g[j * this.w + i] = 1; for (const [a, b, c, d] of this.pj.halang) if (x > a - .2 && x < b + .2 && z > c - .2 && z < d + .2) g[j * this.w + i] = 1; }
    for (const t of this.pj.meja.concat(this.pj.makan)) if (!t.guna) { const i = Math.floor((t.x + 9) * 4), j = Math.floor((t.z + 6) * 4); if (g[j * this.w + i] === 0) g[j * this.w + i] = 2; } }
  sel(x, z) { let i = Math.max(0, Math.min(71, Math.floor((x + 9) * 4))), j = Math.max(0, Math.min(47, Math.floor((z + 6) * 4))); if (this.g[j * 72 + i] !== 1) return [i, j]; for (let q = 1; q < 9; q++) { let b = null, bd = 1e9; for (let a = -q; a <= q; a++) for (let c = -q; c <= q; c++) { const I = i + a, J = j + c; if (I < 0 || J < 0 || I > 71 || J > 47 || this.g[J * 72 + I] === 1) continue; const d = a * a + c * c; if (d < bd) { bd = d; b = [I, J]; } } if (b) return b; } return [i, j]; }
  jelas(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 8); for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; if (this.g[Math.floor((z + 6) * 4) * 72 + Math.floor((x + 9) * 4)]) return false; } return true; }
  cari(dari, ke, elak = []) {
    const [si, sj] = this.sel(dari.x, dari.z), [ei, ej] = this.sel(ke.x, ke.z), N = 72 * 48, G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), S = sj * 72 + si, E = ej * 72 + ei, buka = [[0, S]], tutup = new Uint8Array(N); G[S] = 0; const kos = new Float32Array(N);
    for (const o of elak) { const [i, j] = [Math.floor((o.x + 9) * 4), Math.floor((o.z + 6) * 4)]; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < 72 && J < 48) kos[J * 72 + I] += 5; } }
    while (buka.length) { let m = 0; for (let k = 1; k < buka.length; k++) if (buka[k][0] < buka[m][0]) m = k; const [, c] = buka.splice(m, 1)[0]; if (c === E) break; if (tutup[c]) continue; tutup[c] = 1; const i = c % 72, j = (c - i) / 72;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I > 71 || J > 47) continue; const n = J * 72 + I; if (this.g[n] === 1 || (a && b && (this.g[j * 72 + I] === 1 || this.g[J * 72 + i] === 1))) continue; const g = G[c] + Math.hypot(a, b) + kos[n] + (this.g[n] === 2 ? 6 : 0); if (g < G[n]) { G[n] = g; P[n] = c; buka.push([g + Math.hypot(I - ei, J - ej), n]); } } }
    const L = []; for (let c = E; c >= 0; c = P[c]) L.unshift({ x: (c % 72 + .5) / 4 - 9, z: (Math.floor(c / 72) + .5) / 4 - 6 }); if (L.length < 2 && S !== E) return [ke]; const o = []; let a = { x: dari.x, z: dari.z }, i = 0; while (i < L.length - 1) { let k = L.length - 1; while (k > i + 1 && !this.jelas(a, L[k])) k--; o.push(L[k]); a = L[k]; i = k; } if (this.g[E] !== 1) { o.pop(); o.push({ x: ke.x, z: ke.z }); } return o.length ? o : [ke];
  }
}

// ---- barang di tangan
function cawan(w) { const g = new T.Group(), m = toon({ color: w }); const b = new T.Mesh(new T.CylinderGeometry(.036, .031, .085, 20), m), t = new T.Mesh(new T.TorusGeometry(.022, .006, 8, 16), m), k = new T.Mesh(new T.CircleGeometry(.032, 18), toon({ color: '#7a4a2c' })); t.position.x = .042; k.rotation.x = -Math.PI / 2; k.position.y = .038; g.add(b, t, k); return g; }
function sudu() { const g = new T.Group(), m = toon({ color: '#dfe3f2' }); const a = new T.Mesh(new T.CylinderGeometry(.004, .005, .13, 8), m), b = new T.Mesh(new T.SphereGeometry(.019, 12, 8), m), n = new T.Mesh(new T.SphereGeometry(.014, 10, 8), toon({ color: '#ffdf9a' })); b.scale.set(.95, 1.35, .38); b.position.y = .075; n.scale.set(1, 1.1, .8); n.position.set(0, .075, .01); g.add(a, b, n); g.suap = n; return g; }
function buku() { const g = new T.Group(); for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(.13, .012, .18), toon({ color: '#ff8fb3' })), p = new T.Mesh(new T.BoxGeometry(.12, .012, .165), toon({ color: '#fffdf5' })); a.position.x = p.position.x = s * .062; p.position.y = .009; a.rotation.z = p.rotation.z = s * .22; g.add(a, p); } return g; }
function pen() { return new T.Mesh(new T.CylinderGeometry(.007, .007, .12, 8), toon({ color: '#ff4f8b' })); }

export class Agent {
  constructor(d, badan, dunia) { Object.assign(this, d); this.badan = badan; this.w = dunia; this.tenaga = r(.45, 1); this.lapar = r(.3, 1); this.haus = r(.3, 1); this.sosial = r(.3, 1); this.buat = 'Baru sampai'; this.duduk = null; this.gen = null; this.sibuk = false; }
  get pos() { return this.badan.posisi; }
  pusat() { return this.badan.pinggang(); }
  ucap(t, gaya, lama) { return this.w.belon.buat(this, t, gaya, lama); }
  sfx(t, w) { this.w.belon.sfx(this, t, w); }

  // ---- gerakan asas
  *tunggu(s, tiap) { let t = 0; while (t < s) { const d = yield; t += d; tiap?.(d, t); } }
  *pusing(yaw) { const b = this.badan; let d = beza(b.akar.rotation.y, yaw); if (Math.abs(d) < .06) { b.akar.rotation.y = yaw; return; } const besar = Math.abs(d) > .5; if (besar) b.main('jalan', { kadar: .62, pudar: .25 }); while (Math.abs(d = beza(b.akar.rotation.y, yaw)) > .03) { const dt = yield; b.akar.rotation.y += Math.sign(d) * Math.min(Math.abs(d), dt * (besar ? 2.6 : 1.8) * Math.min(1, .35 + Math.abs(d))); } if (besar) b.main('dengar', { pudar: .3 }); }
  *jalan(ke, yaw) {
    yield* this.berdiri(); const b = this.badan, P = this.w.peta; P.binaSemula(); const lain = this.w.agents.filter(a => a !== this && !a.berjalan).map(a => a.pusat()); let L = P.cari(this.pos, ke, lain), i = 0, laju = 0, sangkut = 0; this.berjalan = true; b.pandang = null; const k = this.kadarJalan ??= r(.8, .98);
    b.main('jalan', { kadar: k, pudar: .28 });
    while (i < L.length) { const dt = yield, p = this.pos, t = L[i]; let dx = t.x - p.x, dz = t.z - p.z; const j = Math.hypot(dx, dz), akhir = i === L.length - 1; if (j < (akhir ? .05 : .3) || (akhir && j < .14 && laju < .15)) { i++; continue; }
      // elak orang lain macam manusia: ke tepi sikit
      let sx = 0, sz = 0, tahan = 1; for (const o of this.w.agents) if (o !== this) { const q = o.pusat(), ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez); if (e < .75 && e > .001) { const depan = -(ex * dx + ez * dz) / (e * j + .001); if (depan > .2) { const f = (.75 - e) * 1.7; sx += (dz / j) * f; sz += (-dx / j) * f; if (e < .5 && o.berjalan && o.id < this.id) tahan = .35; } } }
      const mahu = Math.atan2(dx / j + sx, dz / j + sz), d = beza(b.akar.rotation.y, mahu); b.akar.rotation.y += Math.sign(d) * Math.min(Math.abs(d), dt * 4.4 * Math.min(1, .25 + Math.abs(d) * 1.4)); const sasar = Math.max(0, Math.cos(d)) ** 2 * tahan * (akhir ? Math.min(1, .3 + j * 1.3) : 1) + .05; laju += (sasar - laju) * Math.min(1, dt * 5); b.kadar = k * Math.max(.45, laju);
      const v = KLIP.jalan.v * HH * k * laju * dt, y = b.akar.rotation.y; let nx = p.x + Math.sin(y) * v, nz = p.z + Math.cos(y) * v; if (j < .3) { nx += dx * dt * 2; nz += dz * dt * 2; } p.x = nx; p.z = nz; sangkut += dt; if (sangkut > 26) { p.x = ke.x; p.z = ke.z; break; } }
    this.berjalan = false; b.main('dengar', { pudar: .35 }); if (yaw != null) yield* this.pusing(yaw);
  }
  *dudukDi(t) { // rakaman duduk sebenar, kerusi ditarik dahulu
    this.transisi = true; t.guna = this; const f = V(Math.sin(t.yaw), 0, Math.cos(t.yaw)), sx = t.x - f.x * t.tolak, sz = t.z - f.z * t.tolak; const K = KLIP.duduk, m = V(K.p[0] * HH, 0, K.p[2] * HH * .92).applyAxisAngle(V(0, 1, 0), t.yaw); const y0 = t.yaw + .66;
    let selesai = false; const tarik = () => { if (!t.kerusi || selesai) return; selesai = true; };
    yield* this.jalan({ x: t.x + m.x - f.x * t.tolak, z: t.z + m.z - f.z * t.tolak }, y0); tarik(); const b = this.badan;
    if (t.kerusi) { let q = 0; while (q < 1) { const d = yield; q = Math.min(1, q + d * 2.4); t.kerusi.position.x = t.x - f.x * t.tolak * q; t.kerusi.position.z = t.z - f.z * t.tolak * q; } }
    b.pindah(sx, sz, t.yaw); this.duduk = t; b.main('duduk', { pudar: .3, kadar: 1.15 }); while (!b.habis) yield; b.main('dudukdiam', { pudar: .4 });
    if (t.tolak) { let q = 0; while (q < 1) { const d = yield; q = Math.min(1, q + d * 1.5); const e = 1 - q * q * (3 - 2 * q); this.pos.x = t.x - f.x * t.tolak * e; this.pos.z = t.z - f.z * t.tolak * e; if (t.kerusi) { t.kerusi.position.x = this.pos.x; t.kerusi.position.z = this.pos.z; } } }
    this.transisi = false;
  }
  bersih() { const b = this.badan; b.lepas(); b.taip = 0; b.kunyah = 0; b.buka = 0; b.condong = 0; b.genggam.left = b.genggam.right = .22; b.emosi = 'relaxed'; if (this.barang) { this.barang.removeFromParent(); this.barang = null; } if (this.duduk?.mangkuk) this.duduk.mangkuk.visible = false; }
  *berdiri() {
    this.bersih(); const b = this.badan, t = this.duduk; if (!t) return; const tr = this.transisi; this.transisi = true; if (b.lena) { t.tuju = 0; yield* this.tunggu(.7); b.lena = 0; this.zz = 0; b.main('dudukdiam', { pudar: 1.5 }); yield* this.tunggu(1.7); }
    const f = V(Math.sin(t.yaw), 0, Math.cos(t.yaw)); if (t.tolak) { let q = 0; const x0 = this.pos.x, z0 = this.pos.z; while (q < 1) { const d = yield; q = Math.min(1, q + d * 1.7); const e = q * q * (3 - 2 * q); this.pos.x = x0 - f.x * t.tolak * e; this.pos.z = z0 - f.z * t.tolak * e; if (t.kerusi) { t.kerusi.position.x = this.pos.x; t.kerusi.position.z = this.pos.z; } } }
    b.main('bangun', { pudar: .25, kadar: 1.1 }); while (!b.habis) yield; const h = b.pinggang(); b.pindah(h.x, h.z, b.yawBadan()); b.main('dengar', { pudar: .35 }); this.duduk = null; t.guna = null; if (t.kerusi) t.kembali = 1; this.transisi = tr; yield* this.tunggu(.3);
  }

  // ---- aktiviti
  *kerja() {
    const t = this.mejaKu; if (!t) { yield* this.jalanJalan(); return; } if (this.duduk !== t) yield* this.dudukDi(t); this.buat = 'Sedang bekerja'; const b = this.badan, n = 3 + Math.floor(r(0, 4));
    for (let i = 0; i < n; i++) { const m = Math.random(); if (m < .66) { b.condong = .16; b.taip = 1; b.pandang = b.titik(0, .82, .56); let s = 0; const lama = r(5, 11); yield* this.tunggu(lama, (d, q) => { const g = Math.sin(q * 1.7) * .012, h = Math.sin(q * 2.3 + 1) * .012; b.capai('left', b.titik(.085 + g, t.alas.y + .055 + Math.abs(Math.sin(q * 7.3)) * .006, t.alas.d - .075), b.arah(-.22, -.12, 1), b.arah(0, -1, -.1)); b.capai('right', b.titik(-.085 + h, t.alas.y + .055 + Math.abs(Math.sin(q * 8.1 + 1)) * .006, t.alas.d - .075), b.arah(.22, -.12, 1), b.arah(0, -1, -.1)); s += d; if (s > 3.4) { s = 0; if (Math.random() < .5) this.sfx(pilih(['tap tap', 'klik!', 'tak tak tak']), '#6f7bff'); } }); b.taip = 0; }
      else if (m < .8) { b.condong = .1; this.fikir(true); if (Math.random() < .6) this.ucap(pilih(KATA.kerja), 'fikir'); yield* this.tunggu(r(3, 5), () => this.fikir(true)); }
      else if (m < .9) { b.condong = -.12; b.genggam.left = b.genggam.right = .85; yield* this.tunggu(2.6, (d, q) => { const u = Math.sin(Math.min(1, q / 2.6) * 3.14); for (const s of ['left', 'right']) { const k = s === 'left' ? 1 : -1; b.capai(s, b.titik(k * (.22 - .1 * u), .95 + .62 * u, .16 - .1 * u), b.arah(-k * .3, 1, 0), b.arah(0, 0, 1), b.arah(k, .1, -.1)); } b.buka = u * .7; }); b.buka = 0; b.genggam.left = b.genggam.right = .22; }
      else { b.condong = 0; const c = cawan(this.warna); yield* this.hirup(c, 2); }
      b.lepas(); b.condong = .04; yield* this.tunggu(.5); }
    b.condong = 0; b.pandang = null; this.tenaga -= .06 * n / 4;
  }
  fikir() { const b = this.badan, m = b.mulut(); b.genggam.right = .65; const d = b.arah(.3, 1, .15), p = b.arah(.2, 0, -1); m.add(b.arah(-.35, -1, .25).multiplyScalar(.12)); b.capai('right', m, d, p, b.arah(-.4, -1, .2)); b.capai('left', b.titik(-.04, this.duduk ? .8 : 1.02, .22), b.arah(-1, .1, .2), b.arah(0, -1, 0)); }
  pegangan(c) { const b = this.badan; b.pegang(c, 'right'); const s = 1 / b.skala; c.scale.setScalar(s); c.position.set(.078 * s, -.04 * s, -.012 * s); c.rotation.set(-Math.PI / 2, 0, 0); this.barang = c; }
  *hirup(c, kali = 3) { // cawan betul-betul naik ke mulut
    const b = this.badan; this.pegangan(c); b.genggam.right = .95; const dkt = V(), jauh = V(); const y = this.duduk ? .86 : 1.08; yield* this.tunggu(.7, () => b.capai('right', b.titik(-.17, y, .25), b.arah(.55, .1, 1), b.arah(1, 0, -.4)));
    for (let i = 0; i < kali; i++) { let bunyi = 0; yield* this.tunggu(3.6, (d, q) => { const u = T.MathUtils.smoothstep(q, 0, 1) * (1 - T.MathUtils.smoothstep(q, 2.1, 3)); b.mulut(dkt); const g = T.MathUtils.smoothstep(q, .8, 1.25) * (1 - T.MathUtils.smoothstep(q, 1.8, 2.2)); dkt.add(b.arah(-1, 0, 0).multiplyScalar(.072)).add(b.arah(0, 0, 1).multiplyScalar(.062)).add(b.arah(0, -1, 0).multiplyScalar(.07 - g * .02)); jauh.copy(b.titik(-.17, y, .25)); b.capai('right', jauh.lerp(dkt, u), b.arah(.9, .05 + g * .1, .55 - u * .35), b.arah(.45, -g * .75, -.9), b.arah(-.7, -1, .1)); b.buka = g * .16; if (g > .8 && !bunyi) { bunyi = 1; this.sfx('sluurp~', '#c9784a'); } }); yield* this.tunggu(r(.3, 1.4)); }
    b.buka = 0; b.lepas('right'); c.removeFromParent(); this.barang = null; b.genggam.right = .22;
  }
  *minum() { this.buat = 'Buat kopi'; const k = this.w.pj.kopi; yield* this.jalan(k, k.yaw); const b = this.badan; b.pandang = V(k.x, 1.15, -5.5); yield* this.tunggu(2.6, (d, q) => { b.capai('right', V(k.x + .02 + Math.sin(q * 2) * .02, 1.2 - Math.min(.12, q * .06), -5.32), V(0, .1, -1), V(-1, 0, 0)); }); this.sfx('pssshh', '#8f86b8'); yield* this.tunggu(1.2); b.pandang = null; b.lepas(); const c = cawan(pilih(['#ff8fb3', '#ffd166', '#8fd3ff'])); this.pegangan(c); b.genggam.right = .95; b.capai('right', b.titik(-.17, 1.08, .25), b.arah(.55, .1, 1), b.arah(1, 0, -.4)); yield* this.tunggu(.6);
    this.buat = 'Minum kopi'; yield* this.pusing(r(-.5, .5)); this.barang = null; c.removeFromParent(); yield* this.hirup(c, 3); b.emosi = 'happy'; this.ucap(pilih(KATA.minum)); yield* this.tunggu(2.5); b.emosi = 'relaxed'; this.haus = 1; this.tenaga = Math.min(1, this.tenaga + .12); }
  *makan() {
    const t = this.w.pj.makan.filter(x => !x.guna); if (!t.length) { yield* this.jalanJalan(); return; } const m = pilih(t); m.guna = this; this.buat = 'Pergi makan'; yield* this.dudukDi(m); this.buat = 'Sedang makan'; const b = this.badan; m.mangkuk.visible = true; const s = sudu(); b.pegang(s, 'right'); const k = 1 / b.skala; s.scale.setScalar(k); s.position.set(.08 * k, -.012 * k, -.022 * k); s.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))); this.barang = s; b.genggam.right = .8; b.genggam.left = .35; b.condong = .18; const mk = V(), mu = V(), n = 6 + Math.floor(r(0, 4));
    for (let i = 0; i < n; i++) { let ny = 0; yield* this.tunggu(3.9, (d, q) => {
        b.capai('left', b.titik(.16, m.alas.y + .055, .27), b.arah(-.6, 0, .8), b.arah(-.5, -.8, -.1)); b.pandang = q < 1 ? b.titik(0, .7, .4) : null;
        const u = T.MathUtils.smoothstep(q, .7, 1.45) * (1 - T.MathUtils.smoothstep(q, 2.05, 2.75)), c = q < .7 ? Math.sin(q * 9) * .02 : 0; const f = b.arah(.62, -.55 + u * .72, .55 - u * .5), n = b.arah(.25, -1, -.35); mk.copy(b.titik(-.01 + c, m.alas.y + .1, .33)).addScaledVector(f, -.155); b.mulut(mu).addScaledVector(b.arah(0, 0, 1), .012).addScaledVector(f, -.165); const lk = mk.lerp(mu, u); lk.y += Math.sin(u * 3.14) * .02; b.capai('right', lk, f, n, b.arah(-.8, -1, .1)); b.buka = u > .62 && q < 1.8 ? .75 : 0; s.suap.visible = q > .45 && q < 1.85; b.kunyah = q > 2.1 ? 1 : 0; if (q > 2.2 && !ny) { ny = 1; if (Math.random() < .6) this.sfx(pilih(['nyam!', 'nyam nyam', 'krup krap']), '#ff8a3d'); } }); }
    b.kunyah = 0; b.lepas(); s.removeFromParent(); this.barang = null; b.genggam.right = b.genggam.left = .22; b.condong = 0; b.emosi = 'happy'; this.ucap(pilih(KATA.makan)); yield* this.tunggu(2.4); this.lapar = 1; yield* this.berdiri();
  }
  *tidurlah() {
    const t = this.w.pj.tidur.filter(x => !x.guna); if (!t.length) { yield* this.santai(); return; } const k = pilih(t); k.guna = this; this.buat = 'Nak rehat'; this.ucap(pilih(KATA.tidur)); yield* this.dudukDi(k); const b = this.badan; this.buat = 'Sedang tidur';
    yield* this.tunggu(1.8, (d, q) => { b.buka = Math.sin(Math.min(1, q / 1.8) * 3.14) * .9; const m = b.mulut(); m.add(b.arah(-.1, -.7, 1).multiplyScalar(.09)); b.capai('right', m, b.arah(.5, .9, 0), b.arah(0, .1, -1)); }); b.buka = 0; b.lepas(); b.main('lena1', { pudar: 2 }); yield* this.tunggu(1.3); b.lena = 1; k.miring = false; yield* this.tunggu(.9); k.tuju = 1; k.nafas = b.nafas; let z = 0; const lama = this.w.pj.malam ? r(45, 90) : r(25, 45); let sisi = 0, st = 0;
    yield* this.tunggu(lama, d => { k.nafas = b.nafas; z += d; st += d; if (z > 2.6) { z = 0; this.sfx('Z z z', '#7a86ff'); } if (st > 15) { st = 0; sisi = 1 - sisi; b.main(sisi ? 'lena2' : 'lena1', { pudar: 1.8 }); k.miring = !!sisi; } this.tenaga = Math.min(1, this.tenaga + d * .025); });
    this.tenaga = 1; yield* this.berdiri(); b.emosi = 'happy'; this.ucap(pilih(KATA.bangun)); yield* this.regang();
  }
  *regang() { yield* this.berdiri(); this.buat = 'Regang badan'; const b = this.badan; b.main('regang', { pudar: .5 }); this.sfx('krekk!', '#7ac74f'); while (!b.habis) yield; b.main('dengar', { pudar: .5 }); yield* this.tunggu(.6); this.tenaga = Math.min(1, this.tenaga + .05); }
  *santai() { const t = this.w.pj.sofa.filter(x => !x.guna); if (!t.length) { yield* this.jalanJalan(); return; } const k = pilih(t); k.guna = this; this.buat = 'Lepak di sofa'; yield* this.dudukDi(k); const b = this.badan; if (Math.random() < .5) { this.buat = 'Baca buku'; const g = buku(); b.akar.add(g); this.barang = g; g.position.set(0, .74, .3); g.rotation.x = .75; b.genggam.left = b.genggam.right = .5; b.pandang = null; let q0 = 0; yield* this.tunggu(r(12, 20), (d, q) => { b.pandang = b.titik(Math.sin(q * .9) * .08, .74, .32); q0 += d; const kelek = q0 > 5 ? Math.sin(Math.min(1, (q0 - 5) / 1) * 3.14) : 0; if (q0 > 6) { q0 = 0; this.sfx('selak~', '#ff8fb3'); } b.capai('left', b.titik(.145, .7, .27), b.arah(-.25, .3, 1), b.arah(-.8, .8, .2)); b.capai('right', b.titik(-.145 + kelek * .16, .7 + kelek * .09, .27), b.arah(.25, .3, 1), b.arah(.8, .8, .2)); }); }
    else { b.main('silang', { pudar: .9 }); if (Math.random() < .6) this.ucap(pilih(KATA.santai)); yield* this.tunggu(r(9, 15)); b.main('dudukdiam', { pudar: .8 }); yield* this.tunggu(.8); } b.pandang = null; this.tenaga = Math.min(1, this.tenaga + .12); yield* this.berdiri(); }
  *papanIdea() { const p = this.w.pj.papanTempat; if (p.guna) { yield* this.jalanJalan(); return; } p.guna = this; try { this.buat = 'Tulis idea di papan'; yield* this.jalan(p, p.yaw); const b = this.badan, n = pen(); b.pegang(n); n.scale.setScalar(1 / b.skala); n.position.set(.09 / b.skala, -.02 / b.skala, -.01); n.rotation.set(0, 0, 1.3); this.barang = n; b.genggam.right = .8; b.pandang = V(-8.9, 1.5, p.z); yield* this.tunggu(r(7, 11), (d, q) => { b.capai('right', V(-8.76, 1.5 - Math.floor(q / 2.4) * .12 + Math.sin(q * 13) * .02, p.z + .28 - (q % 2.4) * .22), V(-1, .3, 0), V(0, -.6, -.6)); }); this.ucap(pilih(KATA.papan)); b.lepas(); yield* this.tunggu(1.5); b.pandang = null; } finally { p.guna = null; } }
  *jalanJalan() { this.buat = 'Jalan-jalan'; const t = pilih([{ x: 1.6, z: -5.2, yaw: Math.PI }, { x: -.6, z: 3.1, yaw: .3 }, { x: 2.6, z: 4.9, yaw: .2 }, { x: 7.9, z: -1.6, yaw: -.6 }, { x: 2.2, z: -2, yaw: .1 }]); yield* this.jalan({ x: t.x + r(-.3, .3), z: t.z + r(-.2, .2) }, t.yaw); const b = this.badan; b.main('tunggu', { pudar: .6, mula: r(0, 5) }); if (t.z < -4 && Math.random() < .7) this.ucap(pilih(KATA.tingkap), 'fikir'); yield* this.tunggu(r(4, 9)); }
  *sembang(dgn, skrip, tempat) { // dua orang berhadapan
    this.sibuk = true; try { const T0 = tempat, s = this.peranan === 'a' ? -1 : 1; this.buat = 'Sembang dengan ' + dgn.nama; yield* this.jalan({ x: T0.x + s * .52, z: T0.z }, -s * (Math.PI / 2 - .35)); this.sampai = true; const b = this.badan; b.pandang = v => dgn.badan.kepala(v); let had = 0; while (!dgn.sampai) { const d = yield; if ((had += d) > 30 || dgn.sembangDgn !== this) return; }
      if (this.peranan === 'a') { yield* this.tunggu(.4); for (const [o, t, g] of skrip) { const A = o === 'a' ? this : dgn, B = A === this ? dgn : this; const x = A.ucap(t, g || 'biasa'); A.badan.emosi = g === 'gelak' ? 'happy' : 'relaxed'; if (g === 'gelak') { A.badan.main('gelak', { pudar: .4, semula: true }); A.sfx('HAHAHA', '#ff9f1c'); B.badan.emosi = 'happy'; } else A.badan.main(pilih(['cakap1', 'cakap2']), { pudar: .45, mula: r(0, 3) }); B.badan.main('dengar', { pudar: .5 }); yield* this.tunggu(x.taip * .6); B.badan.angguk = 1.4; yield* this.tunggu(x.tamat - x.taip * .6 - .3); A.badan.main('dengar', { pudar: .5 }); if (dgn.sembangDgn !== this) break; } this.skripHabis = dgn.skripHabis = true; }
      else while (!this.skripHabis && dgn.sembangDgn === this) yield;
      yield* this.tunggu(.6);
    } finally { this.sibuk = false; this.sampai = false; this.sembangDgn = null; this.skripHabis = false; this.badan.pandang = null; this.sosial = 1; if (['cakap1', 'cakap2', 'gelak'].includes(this.badan.klip)) this.badan.main('dengar', { pudar: .5 }); }
  }
  *masuk() { this.sibuk = true; const b = this.badan; this.w.pj.pintuBuka = 4; yield* this.jalan({ x: 7.2, z: .1 }, -.3); this.ucap(KATA.masuk[0], 'jerit'); yield* this.lambai(2.6); this.w.sambut(this); yield* this.tunggu(1.4); this.sibuk = false; yield* this.kerja(); }
  *lambai(s = 2) { const b = this.badan; b.emosi = 'happy'; b.genggam.right = .02; yield* this.tunggu(s, (d, q) => b.capai('right', b.titik(-.34 + Math.sin(q * 9) * .06, 1.42, .16), b.arah(Math.sin(q * 9) * .4, 1, 0), b.arah(0, 0, 1), b.arah(-1, -.6, 0))); b.lepas(); b.genggam.right = .22; b.emosi = 'relaxed'; }
  *keluar() { this.sibuk = true; this.buat = 'Balik'; this.ucap('Aku minta diri dulu. Jumpa lagi!'); yield* this.jalan({ x: 8.2, z: .1 }, 1.57); this.w.pj.pintuBuka = 3; this.pergi = true; }
  *lapor(t, ke) { // mesej sebenar dari channel
    const b = this.badan; if (ke && ke !== this && !b.lena) { this.sibuk = true; try { this.buat = 'Jumpa ' + ke.nama; const q = ke.pusat(), d = ke.duduk ? ke.duduk.yaw : ke.badan.akar.rotation.y; const p = ke.duduk?.jenis === 'meja' ? { x: q.x + 1.05, z: q.z - .15 } : { x: q.x + Math.sin(d) * .95, z: q.z + Math.cos(d) * .95 }; yield* this.jalan(p); const u = ke.pusat(); yield* this.pusing(Math.atan2(u.x - this.pos.x, u.z - this.pos.z)); b.pandang = v => ke.badan.kepala(v); ke.badan.pandang = v => b.kepala(v); const x = this.ucap(t, 'live'); b.main('cakap1', { pudar: .4 }); yield* this.tunggu(x.taip + .5); ke.badan.angguk = 1.4; yield* this.tunggu(x.tamat - x.taip); ke.badan.pandang = null; } finally { this.sibuk = false; b.pandang = null; b.main('dengar', { pudar: .5 }); } } else { const x = this.ucap(t, 'live'); if (!this.duduk && !b.lena) { b.main('cakap2', { pudar: .4 }); } yield* this.tunggu(x.tamat); if (!this.duduk) b.main('dengar', { pudar: .5 }); }
  }
  // ---- otak: pilih apa nak buat ikut keperluan
  *fikirSeterusnya() {
    const m = this.w.mula-- > 0; yield* this.tunggu(m ? r(0, 1) : r(.2, 1)); if (this.arah) { const a = this.arah; this.arah = null; yield* a.call(this); return; }
    const malam = this.w.pj.malam; const s = [['kerja', 1.35 + this.tenaga * .5], ['tidurlah', (1 - this.tenaga) * (malam ? 2.6 : 1.9) - .25], ['makan', (1 - this.lapar) * 1.9 - .15], ['minum', (1 - this.haus) * 1.5 - .1], ['santai', .62 + (1 - this.tenaga) * .5], ['jalanJalan', .62], ['regang', .45], ['papanIdea', .62]]; if (this.akhir) for (const x of s) if (x[0] === this.akhir) x[1] *= .3; let b = null, bs = -1; for (const [n, v] of s) { const q = v * r(.55, 1.25); if (q > bs) { bs = q; b = n; } } this.akhir = b; yield* this[b]();
  }
  get bolehGanggu() { return !this.transisi && !this.sibuk && !this.badan.lena && this.duduk?.jenis !== 'katil' && !this.pergi; }
  mulaKan(g) { try { this.gen?.return(); } catch { } this.gen = g; this.gen.next(); }
  maju(dt) { this.lapar = Math.max(0, this.lapar - dt * .0042); this.haus = Math.max(0, this.haus - dt * .005); this.tenaga = Math.max(0, this.tenaga - dt * .0022); this.sosial = Math.max(0, this.sosial - dt * .009);
    if (!this.gen) this.gen = this.fikirSeterusnya(); if (this.gen.next(dt).done) this.gen = null; const b = this.badan; const k = this.berjalan ? .012 : b.klip === 'regang' || b.klip === 'gelak' ? .011 : .0045; b.kibar.value += (k - b.kibar.value) * Math.min(1, dt * 3); b.maju(dt); }
}
export { SEMBANG };
