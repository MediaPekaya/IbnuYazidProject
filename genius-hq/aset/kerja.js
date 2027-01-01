// Pekerja latar: memecah bentuk besar kepada petak dan membina bentuk ringan di luar benang utama, supaya skrin tidak tersangkut.
// Pesanan { id, A: { nama: { a, n, norm } }, I, T: [saiz sel], k: skala } -> bentuk ringan satu benda: { id, P: [{ L: [{ A, I } | null] }] }
// Pesanan { id, ahli: [{ A, I, M }], petak, T } -> banyak benda diam disatukan lalu dipecah ikut petak: { id, P: [{ A, I, L, J }] }, J = julat indeks setiap ahli pada setiap tahap
const ambil = (A, I) => { // ambil bucu yang digunakan sahaja
  const n = A.position.a.length / A.position.n, peta = new Int32Array(n).fill(-1), L = [], ix = new Uint32Array(I.length); for (let i = 0; i < I.length; i++) { let q = peta[I[i]]; if (q < 0) { q = peta[I[i]] = L.length; L.push(I[i]); } ix[i] = q; }
  const o = {}; for (const k in A) { const { a, n: w, norm } = A[k], b = new a.constructor(L.length * w); for (let i = 0; i < L.length; i++) for (let j = 0; j < w; j++) b[i * w + j] = a[L[i] * w + j]; o[k] = { a: b, n: w, norm }; }
  return { A: o, I: L.length < 65535 ? new Uint16Array(ix) : ix, L };
};
const ringkas = (A, I, sel) => {
  const p = A.position.a, n = p.length / 3, H = new Map(), id = new Int32Array(n), S = []; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x < x0) x0 = x; if (y < y0) y0 = y; if (z < z0) z0 = z; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  const s = 1 / sel, nx = Math.ceil((x1 - x0) * s) + 3, ny = Math.ceil((y1 - y0) * s) + 3;
  for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], k = Math.round((x - x0) * s) + nx * (Math.round((y - y0) * s) + ny * Math.round((z - z0) * s)); let q = H.get(k); if (q === undefined) { H.set(k, q = S.length / 4); S.push(0, 0, 0, 0); } q *= 4; S[q] += x; S[q + 1] += y; S[q + 2] += z; S[q + 3]++; id[i] = q; }
  const K = [], dah = new Set(), c0 = S.length / 4; for (let i = 0; i < I.length; i += 3) { const a = id[I[i]], b = id[I[i + 1]], c = id[I[i + 2]]; if (a === b || b === c || a === c) continue; const u = Math.min(a, b, c), q = (a + b + c - u - Math.max(a, b, c)) / 4, w = Math.max(a, b, c) / 4, arah = a === u ? b < c : b === u ? c < a : a < b; const kunci = ((u / 4) * c0 + q) * c0 * 2 + w * 2 + (arah ? 1 : 0); if (c0 < 120000) { if (dah.has(kunci)) continue; dah.add(kunci); } K.push(I[i], I[i + 1], I[i + 2]); }
  if (!K.length || K.length > I.length * .72) return null; const o = ambil(A, K), q = o.A.position.a = new Float32Array(o.L.length * 3); for (let i = 0; i < o.L.length; i++) { const e = id[o.L[i]], m = S[e + 3]; q[i * 3] = S[e] / m; q[i * 3 + 1] = S[e + 1] / m; q[i * 3 + 2] = S[e + 2] / m; } delete o.L; return o;
};
// gerakkan bucu v0 hingga v1 (kedudukan dan arah muka) dengan matriks yang bermula di M[o]. Pulangan: penentu, negatif jika tercermin
const ubah = (A, v0, v1, M, o) => {
  const e = M.slice(o, o + 16), P = A.position.a, c = [e[5] * e[10] - e[6] * e[9], e[6] * e[8] - e[4] * e[10], e[4] * e[9] - e[5] * e[8], e[2] * e[9] - e[1] * e[10], e[0] * e[10] - e[2] * e[8], e[1] * e[8] - e[0] * e[9], e[1] * e[6] - e[2] * e[5], e[2] * e[4] - e[0] * e[6], e[0] * e[5] - e[1] * e[4]], det = e[0] * c[0] + e[1] * c[1] + e[2] * c[2], t = det < 0 ? -1 : 1;
  for (let j = v0 * 3; j < v1 * 3; j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2]; P[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
  if (A.normal) { const N = A.normal.a, w = A.normal.n, g = N instanceof Int8Array ? 127 : N instanceof Int16Array ? 32767 : 1; for (let j = v0 * w; j < v1 * w; j += w) { const x = N[j], y = N[j + 1], z = N[j + 2], a = (c[0] * x + c[3] * y + c[6] * z) * t, b = (c[1] * x + c[4] * y + c[7] * z) * t, d = (c[2] * x + c[5] * y + c[8] * z) * t, l = g / (Math.hypot(a, b, d) || 1); N[j] = a * l; N[j + 1] = b * l; N[j + 2] = d * l; } }
  return det;
};
const satu = ahli => { // satukan semua ahli dalam ruang induknya. Atribut _m menyimpan nombor ahli setiap bucu
  let nv = 0, ni = 0; for (const q of ahli) { // ahli berulang (IM = semua kedudukan) dikembangkan dahulu
    if (q.IM) { const n = q.IM.length / 16, v0 = q.A.position.a.length / 3, A = {}, i0 = q.I ? q.I.length : v0, I = new Uint32Array(i0 * n); for (const k in q.A) { const { a, n: w, norm } = q.A[k], b = new a.constructor(a.length * n); for (let j = 0; j < n; j++) b.set(a, j * a.length); A[k] = { a: b, n: w, norm }; } for (let j = 0; j < n; j++) for (let i = 0; i < i0; i++) I[j * i0 + i] = (q.I ? q.I[i] : i) + j * v0; if (q.W) { const C = A.color.a, w = A.color.n; for (let j = 0; j < n; j++) for (let i = j * v0; i < (j + 1) * v0; i++) for (let c = 0; c < 3; c++) C[i * w + c] *= q.W[j * 3 + c]; } q.A = A; q.I = I; for (let j = n - 1; j >= 0; j--) ubah(A, j * v0, (j + 1) * v0, q.IM, j * 16); }
    q.nv = q.A.position.a.length / 3; q.ni = q.I ? q.I.length : q.nv; nv += q.nv; ni += q.ni; } const A = {}, I = new Uint32Array(ni), m = new Uint16Array(nv); for (const k in ahli[0].A) { const { a, n, norm } = ahli[0].A[k]; A[k] = { a: new a.constructor(nv * n), n, norm }; } let v = 0, i = 0;
  ahli.forEach((q, u) => { for (const k in A) A[k].a.set(q.A[k].a, v * A[k].n); m.fill(u, v, v + q.nv); const det = ubah(A, v, v + q.nv, q.M, 0);
    for (let j = 0; j < q.ni; j += 3) { const a = q.I ? q.I[j] : j, b = q.I ? q.I[j + 1] : j + 1, c = q.I ? q.I[j + 2] : j + 2; I[i++] = v + a; I[i++] = v + (det < 0 ? c : b); I[i++] = v + (det < 0 ? b : c); } v += q.nv; }); A._m = { a: m, n: 1 }; return { A, I };
};
// bucu yang sama betul dicantum: memori dan kerja kad grafik turun tanpa mengubah rupa
const cantum = q => {
  const K = Object.keys(q.A), n = q.A.position.a.length / 3, B = K.map(k => { const a = q.A[k].a, b = q.A[k].n * a.BYTES_PER_ELEMENT; return b % 4 ? [a, q.A[k].n] : [new Int32Array(a.buffer, a.byteOffset, a.byteLength / 4), b / 4]; }); let z = 1; while (z < n * 2) z <<= 1; const H = new Int32Array(z).fill(-1), id = new Int32Array(n), L = new Int32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { let h = 17; for (const [a, w] of B) for (let j = i * w, e = j + w; j < e; j++) h = Math.imul(h ^ a[j], 0x5bd1e995) ^ (h >>> 13); h = (h ^ (h >>> 15)) & (z - 1); for (;;) { const q = H[h]; if (q < 0) { H[h] = m; L[m] = i; id[i] = m++; break; } const r = L[q]; let s = true; for (const [a, w] of B) { for (let j = 0; j < w; j++) if (a[i * w + j] !== a[r * w + j]) { s = false; break; } if (!s) break; } if (s) { id[i] = q; break; } h = (h + 1) & (z - 1); } }
  if (m > n * .9) return q; const A = {}; for (const k of K) { const { a, n: w, norm } = q.A[k], b = new a.constructor(m * w); for (let i = 0; i < m; i++) for (let j = 0; j < w; j++) b[i * w + j] = a[L[i] * w + j]; A[k] = { a: b, n: w, norm }; } const I = m < 65535 ? new Uint16Array(q.I.length) : new Uint32Array(q.I.length); for (let i = 0; i < I.length; i++) I[i] = id[q.I[i]]; return { A, I };
};
const julat = q => { if (!q) return null; const m = q.A._m.a, J = []; for (let i = 0; i < q.I.length; i += 3) { const u = m[q.I[i]], l = J[J.length - 1]; if (l && l[0] === u) l[2] += 3; else J.push([u, i, 3]); } delete q.A._m; return J; };
onmessage = e => {
  const { id, petak, T, k = 1, ahli, bayang } = e.data; let { A, I } = e.data, P = [], Z = null;
  if (ahli) {
    ({ A, I } = cantum(satu(ahli))); const p = A.position.a, B = []; if (petak && I.length > 15000) { const G = new Map(), s = 1 / petak; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, q = Math.floor((p[a] + p[b] + p[c]) / 3 * s) + ',' + Math.floor((p[a + 2] + p[b + 2] + p[c + 2]) / 3 * s); let g = G.get(q); if (!g) G.set(q, g = []); g.push(I[i], I[i + 1], I[i + 2]); } const baki = []; for (const g of G.values()) if (g.length < 1500) for (const x of g) baki.push(x); else B.push(ambil(A, g)); if (baki.length) B.push(ambil(A, baki)); } else B.push({ A, I });
    if (B.length > 2) { Z = ringkas(A, I, T[T.length - 1]); if (Z) Z.J = julat(Z); }
    for (const b of B) { delete b.L; const L = b.I.length < 900 ? T.map(() => null) : T.map(t => ringkas(b.A, b.I, t)); P.push({ A: b.A, I: b.I, L, J: [julat(b), ...L.map(julat)] }); }
  } else { const n = A.position.a.length / 3; if (!I) { I = new Uint32Array(n); for (let i = 0; i < n; i++) I[i] = i; } P.push({ A: null, I: null, L: bayang ? [ringkas(A, I, T[0] / k) || cantum({ A, I })] : T.map(t => { const r = ringkas(A, I, t / k); return r && cantum(r); }) }); }
  const tukar = new Set(); for (const q of P) for (const b of [q.A ? q : null, ...q.L, Z]) if (b) { tukar.add(b.I.buffer); for (const m in b.A) tukar.add(b.A[m].a.buffer); } postMessage({ id, P, Z }, [...tukar]);
};
