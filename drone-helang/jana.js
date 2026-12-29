// Penjana video di latar belakang. Aplikasi yang sama dibuka sekali lagi dalam benang lain (Worker) tanpa skrin, memainkan semula rakaman dan mengekod setiap bingkai,
// jadi permainan di skrin terus berjalan. Elemen halaman diganti dengan objek kosong. Lihat src/latar.js (pihak halaman) dan janaVideo dalam src/main.js.
const kosong = () => { const f = function () { }, o = Object.create(null), p = new Proxy(f, {
  get(_, k) { if (k in o) return o[k]; if (k === Symbol.iterator) return function* () { }; if (k === Symbol.toPrimitive) return h => h === 'string' ? '' : 0; if (k === 'then') return undefined; if (k === 'length' || k === 'width' || k === 'height' || k === 'left' || k === 'top') return 0; if (k === 'textContent' || k === 'innerHTML' || k === 'value' || k === 'id') return ''; if (k === 'contains' || k === 'matches' || k === 'toggle') return () => false; if (k === 'querySelectorAll') return () => []; if (k === 'closest' || k === 'getAttribute') return () => null; return o[k] = kosong(); },
  set(_, k, v) { o[k] = v; return true; }, has: () => true, apply: () => kosong(), construct: () => kosong(), deleteProperty: () => true }); return p; };
const hias = c => { c.style = {}; c.toBlob = (f, type, quality) => c.convertToBlob({ type, quality }).then(f, () => f(null)); c.getBoundingClientRect = () => ({ left: 0, top: 0, width: c.width, height: c.height, right: c.width, bottom: c.height }); c.setAttribute = c.remove = () => { }; return c; }, kanvas = (w = 300, h = 150) => hias(new OffscreenCanvas(w, h));
const stor = m => ({ getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } });
const jam = new Int32Array((() => { try { return new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true }).buffer; } catch { return new ArrayBuffer(8); } })()); // untuk berehat sekejap di tengah lukisan
const tidur = ms => { try { Atomics.wait(jam, 0, 0, ms); } catch { /* tidak dibenarkan: teruskan */ } };

const J = self.JANA = { rehat: 0, batal: false, // rehat: ms selepas setiap bingkai, dilaras oleh halaman supaya permainan kekal licin
  nafas(gl) { gl.flush(); if (J.rehat > 1) tidur(Math.min(7, J.rehat * .12)); } };
self.onmessage = async e => {
  const m = e.data; if (m.rehat !== undefined) { J.rehat = m.rehat; return; } if (m.batal) { J.batal = true; return; }
  if (m.mula) {
    const { lyr, jaga, simpanan, versi } = m.mula, k = kanvas(64, 36), badan = kosong(), akar = kosong(); self.window = self.top = self.parent = self; self.innerWidth = lyr.w; self.innerHeight = lyr.h; self.devicePixelRatio = 1; self.LYR = { ...lyr, titik: q => [0, 0], kotak: () => ({ left: 0, top: 0, width: 0, height: 0 }) }; self.JAGA = { aras: jaga, muat() { }, naik() { }, semula() { } };
    for (const [n, v] of [['localStorage', stor(simpanan)], ['sessionStorage', stor({})], ['screen', {}], ['history', { replaceState() { }, pushState() { } }], ['matchMedia', () => ({ matches: false, addEventListener() { } })], ['requestAnimationFrame', f => setTimeout(() => f(performance.now()), 0)], ['MutationObserver', class { observe() { } disconnect() { } }], ['ResizeObserver', class { observe() { } disconnect() { } }]]) Object.defineProperty(self, n, { value: v, configurable: true, writable: true });
    self.document = { body: badan, documentElement: akar, activeElement: null, hidden: false, fonts: self.fonts || { load: async () => [] }, createElement: t => t === 'canvas' ? kanvas() : kosong(), createElementNS: () => kosong(), querySelectorAll: () => [], addEventListener() { }, removeEventListener() { }, execCommand() { },
      querySelector: s => s === '#k' ? k : /versi/.test(s) ? { content: '0' } : /^meta/.test(s) ? null : semua[s] || (semua[s] = kosong()) }; const semua = {};
    try { for (const [n, f, w] of [['Saira', 'saira', '300 700'], ['Michroma', 'michroma', '400']]) { const x = new FontFace(n, `url(aset/fon/${f}.woff2) format("woff2")`, { weight: w }); self.fonts.add(x); x.load().catch(() => { }); } } catch { /* fon asal */ }
    try { await import('./app.js?v=' + versi); const t0 = Date.now(); while (!self.SEDIA) { if (J.gagal || Date.now() - t0 > 240000) throw new Error(J.gagal || 'tidak sempat dibuka'); await new Promise(a => setTimeout(a, 60)); } postMessage({ sedia: true }); } catch (x) { postMessage({ gagal: String(x && x.message || x) }); }
    return;
  }
  if (m.kerja) { J.batal = false; try { postMessage({ siap: await self.HLX.janaLatar(m.kerja, p => postMessage({ p })) }); } catch (x) { postMessage(x === 'batal' ? { dibatal: true } : { gagal: String(x && x.message || x) }); } }
};
