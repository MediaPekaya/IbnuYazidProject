// Enkoder video (WebCodecs, dalam pelayar, percuma) dan ambil foto. Setiap bingkai dikodkan tepat pada masanya, jadi 4K 60 dan 1080p 120 adalah sebenar.
import { Muxer, ArrayBufferTarget, StreamTarget } from 'mp4-muxer';
export const MUTU = { '4k60': { nama: '4K · 60 fps', w: 3840, h: 2160, fps: 60, br: 85e6 }, '1080p120': { nama: '1080p · 120 fps', w: 1920, h: 1080, fps: 120, br: 45e6 } };
if (typeof location !== 'undefined' && /[?&]uji.*[?&]kecil/.test(location.search)) for (const k in MUTU) Object.assign(MUTU[k], { w: 640, h: 360, br: 6e6 }); // ujian pantas sahaja
export const FOTO = { w: 3840, h: 2160 };
const calon = [['avc1.640034', 'avc'], ['avc1.4d0034', 'avc'], ['hvc1.1.6.L156.B0', 'hevc'], ['av01.0.13M.08', 'av1'], ['vp09.00.52.08', 'vp9']];
export async function pilihKodek(m) {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const hw of ['prefer-hardware', 'no-preference']) for (const [codec, mux] of calon) { const c = { codec, width: m.w, height: m.h, framerate: m.fps, bitrate: m.br, hardwareAcceleration: hw, latencyMode: 'quality', bitrateMode: 'variable' }; if (mux === 'avc') c.avc = { format: 'avc' }; if (mux === 'hevc') c.hevc = { format: 'hevc' }; try { const s = await VideoEncoder.isConfigSupported(c); if (s.supported) return { c, mux }; } catch { /* kodek seterusnya */ } }
  return null;
}
export class Enkoder {
  static async mula(m) { const k = await pilihKodek(m); if (!k) throw new Error('Pelayar ini tidak menyokong rakaman ' + m.nama + '. Guna Chrome, Edge atau Safari terbaru.'); const e = new Enkoder(); e.m = m; e.k = k; e.n = 0; e.nama = `helang-${Date.now()}.mp4`;
    try { const d = await navigator.storage.getDirectory(), f = await d.getFileHandle(e.nama, { create: true }); if (!f.createWritable) throw 0; e.fh = f; e.tulis = await f.createWritable(); e.barisan = Promise.resolve(); e.sasar = new StreamTarget({ chunked: true, chunkSize: 4 << 20, onData: (data, position) => { const q = data.slice(); e.barisan = e.barisan.then(() => e.tulis.write({ type: 'write', data: q, position })).catch(r => { e.ralat = r; }); } }); } catch { e.fh = null; e.sasar = new ArrayBufferTarget(); }
    e.mux = new Muxer({ target: e.sasar, video: { codec: k.mux, width: m.w, height: m.h, frameRate: m.fps }, fastStart: e.fh ? false : 'in-memory', firstTimestampBehavior: 'offset' }); e.enc = new VideoEncoder({ output: (c, q) => e.mux.addVideoChunk(c, q), error: r => { e.ralat = r; } }); e.enc.configure(k.c); return e; }
  async bingkai(kanvas) { if (this.ralat) throw this.ralat; const t = Math.round(this.n * 1e6 / this.m.fps), f = new VideoFrame(kanvas, { timestamp: t, duration: Math.round(1e6 / this.m.fps), alpha: 'discard' }); this.enc.encode(f, { keyFrame: this.n % (this.m.fps * 2) === 0 }); f.close(); this.n++; while (this.enc.encodeQueueSize > 4) { await new Promise(r => { const d = () => { this.enc.removeEventListener('dequeue', d); r(); }; this.enc.addEventListener('dequeue', d); setTimeout(d, 250); }); if (this.ralat) throw this.ralat; } }
  get tempoh() { return this.n / this.m.fps; }
  async tamat() { await this.enc.flush(); this.enc.close(); this.mux.finalize(); if (this.ralat) throw this.ralat; const i = { w: this.m.w, h: this.m.h, fps: this.m.fps, tempoh: this.tempoh, kodek: this.k.mux }; if (this.fh) { await this.barisan; if (this.ralat) throw this.ralat; await this.tulis.close(); const f = await this.fh.getFile(); return { ...i, opfs: this.nama, blob: f, saiz: f.size }; } const b = new Blob([this.sasar.buffer], { type: 'video/mp4' }); return { ...i, blob: b, saiz: b.size }; }
  async batal() { try { this.enc.state !== 'closed' && this.enc.close(); if (this.tulis) { await this.barisan; await this.tulis.close(); await (await navigator.storage.getDirectory()).removeEntry(this.nama); } } catch { /* sudah tiada */ } }
}
export const keBlob = (k, jenis = 'image/jpeg', q = .95) => new Promise((a, b) => k.toBlob(x => x ? a(x) : b(new Error('Gambar gagal dihasilkan')), jenis, q));
export async function kecilkan(sumber, w = 640) { const c = document.createElement('canvas'), W = sumber.videoWidth || sumber.width, H = sumber.videoHeight || sumber.height; c.width = w; c.height = Math.round(w * H / W); c.getContext('2d').drawImage(sumber, 0, 0, c.width, c.height); return keBlob(c, 'image/jpeg', .8); }
// Pita penerbangan: keadaan drone 120 kali sesaat, dimainkan semula bingkai demi bingkai semasa menjana video
export class Pita {
  static N = 33;
  constructor() { this.d = new Float64Array(Pita.N * 120 * 20); this.n = 0; }
  tambah(a) { if ((this.n + 1) * Pita.N > this.d.length) { const q = new Float64Array(this.d.length * 2); q.set(this.d); this.d = q; } this.d.set(a, this.n * Pita.N); this.n++; }
  baca(i, o) { const k = Math.min(this.n - 1, i) * Pita.N; for (let j = 0; j < Pita.N; j++) o[j] = this.d[k + j]; return o; }
}
