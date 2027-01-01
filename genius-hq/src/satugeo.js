// Pengganti mergeGeometries: gabungkan beberapa bentuk terus ke format padat (kedudukan 12 bait, arah muka 4 bait, warna 8 bait).
// Memori separuh daripada asal, supaya tablet dan telefon tidak kehabisan memori. Warna melebihi 1 (lampu) kekal dalam nombor penuh.
import * as T from 'three';
const baca = (a, n) => { const s = a.array; if (!a.isInterleavedBufferAttribute && !a.normalized) return s; const o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) o[i * n + j] = a.getComponent(i, j); return o; };
export function mergeGeometries(L) {
  if (!L.length) { console.error('mergeGeometries: tiada bentuk'); return null; }
  if (L.some(g => g.userData.cantum)) console.error('mergeGeometries: bentuk sudah digabung dan dilepaskan');
  const A = L[0], K = Object.keys(A.attributes), G = new T.BufferGeometry(); let n = 0, ni = 0; for (const g of L) { if (Object.keys(g.attributes).length !== K.length || K.some(k => !g.attributes[k]) || !A.index !== !g.index) { console.error('mergeGeometries: atribut tidak sama', K, Object.keys(g.attributes)); return null; } n += g.attributes.position.count; ni += g.index ? g.index.count : 0; }
  for (const k of K) {
    const w = A.attributes[k].itemSize, arah = k === 'normal' && w === 3; let warna = k === 'color' && w === 3; const S = L.map(g => baca(g.attributes[k], w)); if (warna) cari: for (const s of S) for (let i = 0; i < s.length; i++) if (s[i] > 1.0001 || s[i] < 0) { warna = false; break cari; }
    const o = arah ? new Int8Array(n * 4) : warna ? new Uint16Array(n * 4) : new Float32Array(n * w); let p = 0; L.forEach((g, q) => { const s = S[q], m = g.attributes.position.count; if (arah) for (let i = 0, j = 0; i < m; i++, j += 3, p += 4) { o[p] = Math.round(s[j] * 127); o[p + 1] = Math.round(s[j + 1] * 127); o[p + 2] = Math.round(s[j + 2] * 127); } else if (warna) for (let i = 0, j = 0; i < m; i++, j += 3, p += 4) { o[p] = s[j] * 65535 + .5; o[p + 1] = s[j + 1] * 65535 + .5; o[p + 2] = s[j + 2] * 65535 + .5; o[p + 3] = 65535; } else { o.set(s.length === m * w ? s : s.subarray(0, m * w), p); p += m * w; } });
    G.setAttribute(k, new T.BufferAttribute(o, arah || warna ? 4 : w, arah || warna));
  }
  if (ni) { const I = n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let p = 0, v = 0; for (const g of L) { const s = g.index.array; for (let i = 0; i < s.length; i++) I[p++] = s[i] + v; v += g.attributes.position.count; } G.setIndex(new T.BufferAttribute(I, 1)); }
  // serpihan asal dilepaskan supaya tidak memakan memori; bentuk yang digabung tidak boleh dipakai lagi
  for (const g of L) { g.attributes = {}; g.index = null; g.userData.cantum = 1; } return G;
}
