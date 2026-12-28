// Papan kekunci, tetikus, sentuhan (dua kayu maya) dan gamepad -> satu keadaan kawalan licin.
const titik = e => window.LYR ? window.LYR.titik(e) : [e.clientX, e.clientY]; // skrin yang diputar: tukar ke koordinat paparan
export class Kawalan {
  constructor(dom, { aksi = () => {}, aktif = () => true, kekunci = {}, ketik = null } = {}) {
    this.k = new Set(); this.dom = dom; this.m = { maju: 0, kanan: 0, naik: 0, pusing: 0, gp: 0, gy: 0, zum: 0 }; this.kayu = { kiri: [0, 0], kanan: [0, 0] }; this.seret = [0, 0]; this.jauh = {}; this.zumRoda = 0; this.aktif = aktif;
    const menulis = e => /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    this.turun = e => { if (menulis(e) || !this.aktif() || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space|Key[WASDQEZXRFVGLHTCBNM]|Enter|Digit[1-5]|Shift|Control)/.test(e.code)) e.preventDefault(); if (!e.repeat) { const a = { KeyR: 'rakam', KeyF: 'gambar', KeyV: 'pandangan', KeyH: 'pulang', KeyT: 'naikturun', KeyL: 'lampu', KeyG: 'tengah', KeyC: 'mod', KeyB: 'tunjuk', KeyM: 'tembak', Enter: 'tembak', KeyN: 'kunci', Digit1: 'p1', Digit2: 'p2', Digit3: 'p3', Digit4: 'p4', Digit5: 'p5', ...kekunci }[e.code]; if (a) aksi(a); } this.k.add(e.code); };
    this.lepas = e => this.k.delete(e.code); this.kosong = () => this.k.clear(); addEventListener('keydown', this.turun); addEventListener('keyup', this.lepas); addEventListener('blur', this.kosong);
    const t = new Map(); this.tuding = t; let jarakCubit = 0, tk = null, tl = null; /* ketik = tekan sekejap tanpa seret: ketik(x, y, dua kali?, jenis) */
    this.pd = e => { if (e.target !== dom || !this.aktif()) return; dom.setPointerCapture && dom.setPointerCapture(e.pointerId); t.set(e.pointerId, titik(e)); if (ketik) { const q = titik(e); tk = t.size === 1 ? [q[0], q[1], e.timeStamp, 0] : null; } };
    this.pm = e => { const a = t.get(e.pointerId); if (!a) return; const [x, y] = titik(e); if (t.size === 1) { this.seret[0] += x - a[0]; this.seret[1] += y - a[1]; if (tk) tk[3] = Math.max(tk[3], Math.hypot(x - tk[0], y - tk[1])); } a[0] = x; a[1] = y; if (t.size === 2) { const [p, q] = [...t.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (jarakCubit) this.zumRoda += Math.log(d / jarakCubit); jarakCubit = d; } };
    this.pu = e => { const ada = t.delete(e.pointerId); jarakCubit = 0; if (!ada || !tk) return; const q = tk; tk = null; if (e.type !== 'pointerup' || q[3] > 9 || e.timeStamp - q[2] > 380) return; const dua = !!tl && e.timeStamp - tl[2] < 450 && Math.hypot(q[0] - tl[0], q[1] - tl[1]) < 26; tl = dua ? null : [q[0], q[1], e.timeStamp]; ketik(q[0], q[1], dua, e.pointerType); }; this.rd = e => { if (!this.aktif()) return; e.preventDefault(); this.zumRoda -= Math.max(-60, Math.min(60, e.deltaY)) * .0016; };
    dom.addEventListener('pointerdown', this.pd); addEventListener('pointermove', this.pm); addEventListener('pointerup', this.pu); addEventListener('pointercancel', this.pu); dom.addEventListener('wheel', this.rd, { passive: false }); dom.addEventListener('contextmenu', e => e.preventDefault());
  }
  baca(dt) {
    const K = c => this.k.has(c) ? 1 : 0, s = this.m, j = this.jauh, g = this.pad(), ky = this.kayu;
    const h = { maju: K('KeyW') + K('ArrowUp') - K('KeyS') - K('ArrowDown') + ky.kanan[1] + g[1], kanan: K('KeyD') + K('ArrowRight') - K('KeyA') - K('ArrowLeft') + ky.kanan[0] + g[0], naik: K('Space') - K('ShiftLeft') - K('ShiftRight') - K('ControlLeft') + ky.kiri[1] + g[3], pusing: K('KeyQ') - K('KeyE') - ky.kiri[0] - g[2], zum: K('KeyX') - K('KeyZ'), gp: 0, gy: 0 };
    for (const n in h) { let v = Math.max(-1, Math.min(1, h[n] + (j[n] || 0))); s[n] += (v - s[n]) * (1 - Math.exp(-dt * 14)); if (Math.abs(s[n]) < .002) s[n] = 0; } return s;
  }
  pad() { const g = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected && q.axes.length >= 4) : null; if (!g) return [0, 0, 0, 0]; const d = v => Math.abs(v) < .12 ? 0 : v; return [d(g.axes[2]), -d(g.axes[3]), d(g.axes[0]), -d(g.axes[1])]; }
  ambilSeret() { const s = this.seret; this.seret = [0, 0]; const z = this.zumRoda; this.zumRoda = 0; return [s[0], s[1], z]; }
  buang() { removeEventListener('keydown', this.turun); removeEventListener('keyup', this.lepas); removeEventListener('blur', this.kosong); removeEventListener('pointermove', this.pm); removeEventListener('pointerup', this.pu); }
}
