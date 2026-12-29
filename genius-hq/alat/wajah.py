# Orang awam ikut prompt user: wajah dan pakaian daripada gambar rujukan (alat/rujuk/, dijana AI) ditampal pada badan Rocketbox yang bertulang.
# Dimuat oleh orang_rupa.py. Perlu: mediapipe, scipy, libegl1 dan dua model titik mediapipe (face.task, pose.task) dalam <RB>/titik/.
import os, mediapipe as mp
from mediapipe.tasks import python as MP
from mediapipe.tasks.python import vision as MV
from scipy import ndimage as nd
from scipy.spatial import cKDTree
RUJ = os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'rujuk'); TTK = f'{RB}/titik'
def _img(a): return mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray((np.clip(a[..., :3], 0, 1) * 255).astype(np.uint8)))
def titikMuka(a):
    o = MV.FaceLandmarkerOptions(base_options=MP.BaseOptions(model_asset_path=TTK + '/face.task'), num_faces=1, min_face_detection_confidence=.2, min_face_presence_confidence=.2)
    with MV.FaceLandmarker.create_from_options(o) as l: return np.array([[p.x * a.shape[1], p.y * a.shape[0]] for p in l.detect(_img(a)).face_landmarks[0]])
def titikBadan(a):
    o = MV.PoseLandmarkerOptions(base_options=MP.BaseOptions(model_asset_path=TTK + '/pose.task'), min_pose_detection_confidence=.2, min_pose_presence_confidence=.2)
    with MV.PoseLandmarker.create_from_options(o) as l: return np.array([[p.x * a.shape[1], p.y * a.shape[0]] for p in l.detect(_img(a)).pose_landmarks[0]])
def baca(f, kotak=None, besar=1): im = Image.open(f'{RUJ}/{f}').convert('RGB'); im = im.crop(kotak) if kotak else im; im = im.resize((im.width * besar, im.height * besar), Image.LANCZOS); return np.asarray(im).astype(np.float32) / 255
def pandang(n, W, H, box): # model dari depan (tanpa bayang), untuk mencari titik
    d = D(n); im = np.full((H, W, 3), .5, np.float32); Z = np.full((H, W), 1e9)
    for i, x in enumerate(str(q) for q in d['mats']):
        for t in np.nonzero(d['mt'] == i)[0]:
            if 'T' not in locals() or T0 != i: T = tex(n, x.split('_')[-1]); T0 = i; h, w = T.shape[:2]
            P = d['P'][d['T'][t]]; u = d['uv'][d['L'][t]]; a = (P[:, 0] - box[0]) / (box[1] - box[0]) * W; b = (box[3] - P[:, 2]) / (box[3] - box[2]) * H; i0, i1, j0, j1 = max(int(a.min()), 0), min(int(a.max()) + 2, W), max(int(b.min()), 0), min(int(b.max()) + 2, H); q = (b[1] - b[2]) * (a[0] - a[2]) + (a[2] - a[1]) * (b[0] - b[2])
            if i1 <= i0 or j1 <= j0 or abs(q) < 1e-9: continue
            X, Y = np.meshgrid(np.arange(i0, i1) + .5, np.arange(j0, j1) + .5); l = ((b[1] - b[2]) * (X - a[2]) + (a[2] - a[1]) * (Y - b[2])) / q; m = ((b[2] - b[0]) * (X - a[2]) + (a[0] - a[2]) * (Y - b[2])) / q; e = 1 - l - m; z = l * P[0, 1] + m * P[1, 1] + e * P[2, 1]; k = (l >= -1e-6) & (m >= -1e-6) & (e >= -1e-6) & (z < Z[j0:j1, i0:i1])
            if not k.any(): continue
            C = T[(np.clip(1 - (l * u[0, 1] + m * u[1, 1] + e * u[2, 1]) % 1, 0, .9999) * h).astype(int), ((l * u[0, 0] + m * u[1, 0] + e * u[2, 0]) % 1 * w).astype(int)]; k &= C[..., 3] > .4 if C.shape[-1] == 4 else True; Z[j0:j1, i0:i1][k] = z[k]; im[j0:j1, i0:i1][k] = C[k][:, :3]
    return im
def rbf(A, F, halus=1e-4): # lengkung nipis (TPS) 2D
    m = A.mean(0); s = A.std(); a = (A - m) / s; n = len(a); U = lambda r: np.where(r > 0, r * r * np.log(r + 1e-12), 0); K = U(np.linalg.norm(a[:, None] - a[None], axis=-1)) + np.eye(n) * halus; P = np.column_stack([np.ones(n), a]); w = np.linalg.solve(np.block([[K, P], [P.T, np.zeros((3, 3))]]), np.vstack([F, np.zeros((3, F.shape[1]))]))
    def f(X):
        O = np.zeros((len(X), F.shape[1]))
        for i in range(0, len(X), 20000): x = (X[i:i + 20000] - m) / s; O[i:i + 20000] = U(np.linalg.norm(x[:, None] - a[None], axis=-1)) @ w[:n] + np.column_stack([np.ones(len(x)), x]) @ w[n:]
        return O
    return f
def sampel(T, x, y): h, w = T.shape[:2]; x = np.clip(x - .5, 0, w - 1.001); y = np.clip(y - .5, 0, h - 1.001); i = x.astype(int); j = y.astype(int); a = (x - i)[..., None]; b = (y - j)[..., None]; return (T[j, i] * (1 - a) + T[j, i + 1] * a) * (1 - b) + (T[j + 1, i] * (1 - a) + T[j + 1, i + 1] * a) * b
def normalV(d, V):
    T = d['T']; _, v = np.unique(np.round(d['P'], 4), axis=0, return_inverse=True); v = v.ravel(); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros((v.max() + 1, 3))
    for k in range(3): np.add.at(N, v[T[:, k]], f)
    return (N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9))[v]
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
MUKA = {}
def wajah(n, im, S=1024, kuat=.8, rambut='#17130f', uban=0, luas=1., terang_=.86, geo=0, kelabu=0): # bentuk dan tekstur muka ikut potret; -> (V, H, tekstur, warna kulit)
    d = D(n); L = [str(x) for x in d['B']]; eL, eR = d['H'][L.index('Bip01 LEye')], d['H'][L.index('Bip01 REye')]; tz = (eL + eR)[2] / 2
    if n not in MUKA: p = titikMuka(pandang(n, 1000, 1000, (-.16, .16, tz - .17, tz + .15))); MUKA[n] = np.column_stack([-.16 + p[:, 0] * .00032, tz + .15 - p[:, 1] * .00032])[:468]
    q = MUKA[n]; p = titikMuka(im)[:468]; a = q - q.mean(0); b = np.column_stack([p[:, 0], -p[:, 1]]); b = b - b.mean(0); z = a[:, 0] + 1j * a[:, 1]; w = b[:, 0] + 1j * b[:, 1]; t = (np.conj(w) @ z) / (np.conj(w) @ w) * w; off = np.column_stack([t.real, t.imag]) + q.mean(0) - q; sasar = q + off * kuat; anjak = rbf(q, off * kuat, .02); V = d['P'].copy(); y = V[:, 1]
    hd = d['w'][:, [i for i, x in enumerate(L) if any(s in x for s in ('Head', 'Eye', 'Lip', 'Mouth', 'Cheek', 'Brow', 'Jaw', 'Nose', 'Lid', 'Tongue'))]].sum(1); y0 = y[hd > .5].min(); R = q[OVAL]; c = R.mean(0); rad = np.linalg.norm((V[:, [0, 2]] - c) / (np.ptp(R, axis=0) / 2), axis=1); bb = np.clip((y0 + .125 - y) / .05, 0, 1) * np.clip((1.55 - rad) / .5, 0, 1) * np.clip(hd * 1.5, 0, 1); bb = bb * bb * (3 - 2 * bb); A = anjak(np.column_stack([np.clip(V[:, 0], R[:, 0].min(), R[:, 0].max()), np.clip(V[:, 2], R[:, 1].min(), R[:, 1].max())])); H = d['H'].copy()
    for m, e in (('Bip01 LEye', eL), ('Bip01 REye', eR)): o = d['w'][:, L.index(m)] > .5; g = anjak(e[None, [0, 2]])[0]; A[o] = g; bb[o] = 1; H[L.index(m), [0, 2]] += g
    V[:, 0] += A[:, 0] * bb; V[:, 2] += A[:, 1] * bb; pp = Potong(n, bahan='head'); pp.V = V; te = (d['w'][:, [L.index('Bip01 LEye'), L.index('Bip01 REye')]].sum(1) > .5)[d['T'][pp.t]].any(1); Q = raster(pp.ambil(~te), S); T = kecil(tex(n, 'head'), S)[..., :3]; ada = ~np.isnan(Q[..., 0]); XY = np.nan_to_num(Q[..., [0, 2]]); G = np.zeros((S, S, 2)); G[ada] = rbf(sasar, p, .002)(XY[ada]); C = sampel(im, G[..., 0], G[..., 1])
    PN = Potong(n, bahan='head'); PN.V = normalV(d, V); hadap = np.nan_to_num(-raster(PN.ambil(~te), S)[..., 1]); c2 = sasar[OVAL].mean(0); r2 = np.ptp(sasar[OVAL], axis=0) / 2; ex = (XY[..., 0] - c2[0]) / r2[0]; ey = (XY[..., 1] - c2[1]) / r2[1]; m = np.clip((1.02 * luas - np.hypot(ex, ey)) / .22, 0, 1) * np.clip((hadap - .25) / .3, 0, 1) * (np.nan_to_num(Q[..., 1], nan=9) < y0 + .1) * ada; m = m * m * (3 - 2 * m)
    C = np.clip(C * terang_, 0, 1); kt = tapis(T); gel = (m > .25) & (m < .9) & kt; a0 = np.median(T[gel], 0); b0 = np.median(C[gel], 0); l = lum(T); f = l / lum(a0) # semua di luar muka ikut satu tangga warna: rambut -> kulit
    hr0 = hx(rambut); k = np.clip((f - .3) / .28, 0, 1)[..., None]; k = k * k * (3 - 2 * k)
    if kelabu: st = 1 - T.min(-1) / np.maximum(T.max(-1), .02); k = k * halus(np.clip((st - .2) / .12, 0, 1), 2)[..., None] # rambut asal kelabu: kenal melalui warna pudar
    if geo: Yh = np.nan_to_num(Q[..., 1]) - y0; Xh = np.abs(XY[..., 0]); Zh = XY[..., 1]; tl = (Xh > .055) & (np.abs(Zh - tz + .018) < .036) & (np.abs(Yh - .1) < .03); rh = ((np.hypot(ex, ey) > 1.) & (ey > .3)) | ((Yh > .075) & (ey > -.75)) | (Yh > .15); k = k * (1 - halus(rh & ~tl & ada, 5)[..., None]) # rambut perang: hitamkan ikut kedudukan
    lr = np.median(l[ada & (f < .3) & (m < .2)]) if (ada & (f < .3) & (m < .2)).sum() > 50 else .1; T2 = np.clip(hr0 * np.clip(l / max(lr, .02), .25, 2.4)[..., None] ** .85, 0, 1) * (1 - k) + np.clip(b0 * np.clip(f, .3, 1.5)[..., None] ** .85, 0, 1) * k
    if uban: g = np.random.default_rng(4).random((S // 2, S // 2)); g = nd.zoom(nd.gaussian_filter(g, (3, .5)), 2, order=1); g = (g - g.mean()) / g.std(); T2 = campur(T2, np.dstack([np.clip(l * 1.5 + .36, 0, .72)] * 3), halus((k[..., 0] < .5) & ada, 1) * np.clip(uban + g * .35, 0, .8))
    O = T2 * (1 - m[..., None]) + C * m[..., None]; O = alir(O, ada); yy, xx = np.mgrid[0:S, 0:S] / S; mt = (xx < .36) & (yy > .56) & (np.abs(XY[..., 0]) < .033) & (np.nan_to_num(Q[..., 1], nan=9) < y0 + .085); O[mt] = T[mt] # gigi dan lidah kekal
    if te.any(): me = ~np.isnan(raster(pp.ambil(te), S)[..., 0]); O[me] = T[me]; l0 = lum(O); Y, X = np.nonzero(me & (l0 < np.percentile(l0[me], 4))); yy, xx = np.mgrid[0:S, 0:S]; pu = np.median(np.nonzero(nd.binary_opening(me & (l0 < .12), iterations=2)), axis=1) if nd.binary_opening(me & (l0 < .12), iterations=2).any() else np.array([np.median(Y), np.median(X)]); rr = np.hypot(yy - pu[0], xx - pu[1]); pf = np.array([np.median(l0[me & (rr >= i) & (rr < i + 1)]) if (me & (rr >= i) & (rr < i + 1)).any() else 1 for i in range(int(S * .05))]); ri = next((i for i in range(6, len(pf)) if pf[i] > .55 * pf.max() + .05), int(S * .017)); ri = ri if S * .012 < ri < S * .026 else int(S * .018); O = campur(O, hx('#3a2212') * np.clip(l0 / .33, .1, 1.5)[..., None], np.clip((ri + 1.5 - rr) / 2, 0, 1) * me); print(n, 'iris', ri, pu, flush=True); O[me] = O[me] * .84
    return V, H, np.clip(O, 0, 1).astype(np.float32), b0
# ---- pakaian: gambar depan dan belakang
def orangSahaja(im): # topeng orang pada latar kelabu
    h = len(im); y = np.arange(h); b = np.stack([np.interp(y, [0, h - 1], [np.median(im[:40, :6].reshape(-1, 3), 0)[c], np.median(im[-40:, :6].reshape(-1, 3), 0)[c]]) for c in range(3)], -1)[:, None]; m = nd.binary_fill_holes(nd.binary_closing(np.abs(im - b).max(-1) > .07, iterations=3)); L, n = nd.label(m); return nd.binary_erosion(L == 1 + int(np.argmax(nd.sum(m, L, range(1, n + 1)))), iterations=1)
def bhg(p):
    S, H = (p[11] + p[12]) / 2, (p[23] + p[24]) / 2; u = S - H; o = {'badan': (S + u * .22, H - u * .12)}
    for s, k in (('L', 0), ('R', 1)): o['atasL' + s] = (p[11 + k], p[13 + k]); o['bawahL' + s] = (p[13 + k], p[15 + k]); o['paha' + s] = (p[23 + k], p[25 + k]); o['betis' + s] = (p[25 + k], p[27 + k])
    return o
HAD = {'badan': .62, 'atasL': .42, 'bawahL': .35, 'paha': .34, 'betis': .34}
def lebar(m, a, b, had, bahu=None, n=60): # separuh lebar kiri dan kanan sepanjang garis sendi
    d = b - a; l = np.linalg.norm(d); d = d / l; q = np.array([-d[1], d[0]]); W = np.zeros((n, 2)); r = np.arange(0, had * l, .5)
    for i, t in enumerate(np.linspace(0, 1, n)):
        for s, g in ((0, -1), (1, 1)): P = a + d * l * t + q * g * r[:, None]; v = m[np.clip(P[:, 1].round().astype(int), 0, m.shape[0] - 1), np.clip(P[:, 0].round().astype(int), 0, m.shape[1] - 1)]; k = np.nonzero(~v)[0]; W[i, s] = r[k[0]] if len(k) and k[0] > 2 else r[-1]
    if bahu: # di atas ketiak garis luar badan bercantum dengan lengan: ikut lebar bahu
        for s in (0, 1): k = np.nonzero(W[:, s] > bahu * 1.12)[0]; k = k[k < n * .6]; e = min((k.max() if len(k) else int(n * .3)) + 3, n - 1); W[:e, s] = np.interp(np.arange(e), [0, n * .13, e], [bahu * .5, bahu, W[e, s]])
    return nd.gaussian_filter1d(nd.median_filter(W, (7, 1), mode='nearest'), 2, axis=0, mode='nearest')
def pakaian(n, dp, bl, S=1024, hem=.86): # -> tekstur pakaian, piksel yang sah
    d = D(n); W, H, box = 1400, 1000, (-1.3, 1.3, -.03, 1.827); sk = W / 2.6; v = pandang(n, W, H, box); pm = titikBadan(v); mm = orangSahaja(v); Q = raster(Potong(n, bahan='body'), S); ada = ~np.isnan(Q[..., 0]); X = Q[ada]; xy = np.stack([(X[:, 0] - box[0]) * sk, (box[3] - X[:, 2]) * sk], -1); q = Potong(n, bahan='body'); q.V = normalV(d, d['P']); ny = raster(q, S)[..., 1][ada]; bm = bhg(pm); nm = list(bm); w = np.zeros((len(d['P']), 12))
    for i, b in enumerate(str(x) for x in d['B']): s = 'L' if ' L ' in b else 'R' if ' R ' in b else ''; k = 'atasL' + s if 'UpperArm' in b else 'bawahL' + s if any(z in b for z in ('Forearm', 'Hand', 'Finger')) else 'paha' + s if 'Thigh' in b else 'betis' + s if any(z in b for z in ('Calf', 'Foot', 'Toe')) else 'badan'; w[:, nm.index(k)] += d['w'][:, i]
    B = np.zeros((len(X), 12))
    for i in range(0, 12, 3): q = Potong(n, bahan='body'); q.V = w[:, i:i + 3]; B[:, i:i + 3] = raster(q, S)[ada]
    B = np.clip(B[:, :len(nm)], 0, 1) ** 1.5; B /= np.maximum(B.sum(1, keepdims=True), 1e-6); hs = []
    for im, blk in ((dp, 0), (bl, 1)):
        pi = titikBadan(im); mi = orangSahaja(im); tukar = (pi[11, 0] <= pi[12, 0]) == (not blk); bi = bhg(pi); G = np.zeros((len(xy), 2)); bh = lambda p: np.linalg.norm(p[11] - p[12]) / 2
        for j, k in enumerate(nm):
            ki = k if k == 'badan' or not tukar else k[:-1] + ('R' if k[-1] == 'L' else 'L'); (a, b), (a2, b2) = bm[k], bi[ki]; hd = next(x for z, x in HAD.items() if k.startswith(z)); bd = k == 'badan'; w1 = lebar(mm, a, b, hd, bh(pm) if bd else None); w2 = lebar(mi, a2, b2, hd, bh(pi) if bd else None); l = np.linalg.norm(b - a); u = (b - a) / l; r = xy - a; t = r @ u / l; s = r @ np.array([-u[1], u[0]]); c = np.clip(t, 0, 1) * 59; i0 = np.clip(c.astype(int), 0, 58); f = c - i0; wl = lambda M, e: M[i0, e] * (1 - f) + M[i0 + 1, e] * f
            s = np.clip(np.where(s < 0, s / wl(w1, 0), s / wl(w1, 1)), -.93, .93) * (-1 if blk else 1); l2 = np.linalg.norm(b2 - a2); u2 = (b2 - a2) / l2; G += B[:, j:j + 1] * (a2 + u2 * ((t * hem if k[0:2] == 'be' else t) * l2)[:, None] + np.array([-u2[1], u2[0]]) * np.where(s < 0, s * wl(w2, 0), s * wl(w2, 1))[:, None])
        hs.append((sampel(im, G[:, 0], G[:, 1]), sampel(nd.binary_erosion(mi, iterations=2).astype(np.float32)[..., None], G[:, 0], G[:, 1])[:, 0]))
    a = np.clip(.5 - ny * 3, 0, 1) * np.maximum(hs[0][1], .01); b = np.clip(.5 + ny * 3, 0, 1) * np.maximum(hs[1][1], .01); O = np.zeros((S, S, 3), np.float32); sah = np.zeros((S, S), bool); O[ada] = (hs[0][0] * a[:, None] + hs[1][0] * b[:, None]) / (a + b)[:, None]; sah[ada] = np.where(a > b, hs[0][1], hs[1][1]) > .6; return O, sah, Q
def rimLeher(v, k, V, warna, dalam=.075): # sambung pinggir bawah leher ke dalam baju supaya tiada celah
    p = Potong(k, bahan='head'); T = p.d['T'][p.t]; X = np.round(p.d['P'], 4); u, iv = np.unique(X, axis=0, return_inverse=True); iv = iv.ravel(); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); w = np.sort(iv[E], 1); _, i0, c = np.unique(w, axis=0, return_index=True, return_counts=True); E = E[i0[c == 1]]; L = [str(x) for x in p.d['B']]; lw = p.d['w'][:, [i for i, x in enumerate(L) if any(q in x for q in ('Neck', 'Spine', 'Clavicle'))]].sum(1); E = E[(V[E][..., 2].max(1) < 1.635) & (lw[E].min(1) > .08)]; tg = V[E].reshape(-1, 3).mean(0); A = V[E]; k0 = lambda P, f, z: np.stack([tg[0] + (P[..., 0] - tg[0]) * f, tg[1] + (P[..., 1] - tg[1]) * f, P[..., 2] - z], -1); G = np.concatenate([A[:, 0], A[:, 1], k0(A[:, 0], 1.04, dalam), k0(A[:, 1], 1.04, dalam)]); n = len(E); r = np.arange(n); I = np.concatenate([np.column_stack([r, r + n, r + 2 * n]), np.column_stack([r + n, r + 3 * n, r + 2 * n])]); g = G - tg; g[:, 2] = 0; N = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9); W = v.tulang(p.d, np.concatenate([E[:, 0], E[:, 1]] * 2)); W[2 * n:] *= .3; W[2 * n:, IDX['upperChest']] += .7
    v.nodus('Leher', [({'V': G @ GL.T, 'N': N @ GL.T, 'UV': np.zeros((len(G), 2)), 'W': W, 'I': I}, v.bahan('Leher', None, np.clip(warna ** 2.2 * 1.25, 0, 1), .6, dua=True))])
def awam(nama, tajuk, b, k, potret, gambar=None, ubah=None, kasutW=None, lebih=None, kn=.8, pilih=None, tutup=None, lengan_=False, leher=True, terang_=.86, **kw): # b = badan, k = kepala
    V, H, TK, kulitB = wajah(k, potret, terang_=terang_, **kw); v = VRM(tajuk, b); T = kecil(tex(b, 'body'), SB)[..., :3]; p0 = Potong(b, bahan='body'); ks = kasut(p0); Q = raster(p0, SB); kt = tapis(T) & ~topengUV(p0, ks, SB) & ((np.abs(np.nan_to_num(Q[..., 0])) > .3) | (np.nan_to_num(Q[..., 2]) > 1.4)); T0 = T; HJ = topengUV(p0, p0.wt('Hand', 'Finger') > .3, SB); kt &= True if lengan_ else HJ; zz = np.nan_to_num(Q[..., 2]); tx = lambda t: np.clip(t * terang_, 0, 1)
    if gambar is not None: # tampal pakaian; tangan dan kasut kekal daripada model
        O, sah, _ = pakaian(b, *gambar); O = tx(O); mk = topengUV(p0, ks, SB); lengan = kt; kulitDalam = tapis(O) & (O[..., 0] > (.36 if lengan_ else .16)) & ~lengan & ((np.abs(np.nan_to_num(Q[..., 0])) > .16) | (zz > 1.3)) & (zz > .9); rj = sah & (zz > .28) & (zz < .5); bawah = ~mk & (zz < .3) & (np.abs(O - np.median(O[rj], 0)).max(-1) > .17); kulitDalam = nd.binary_dilation(kulitDalam, iterations=5) | (nd.binary_dilation(bawah, iterations=3) & (zz < .33)); O = alir(O, sah & ~kulitDalam & ~mk & ~lengan); mm = halus(lengan | mk, 1)[..., None]; T = O * (1 - mm) + T0 * mm
    if ubah: T = ubah(T, p0, Q, kt)
    if kt.any(): a0 = np.median(T0[kt], 0); mm = halus(kt, 2)[..., None]; T = T * (1 - mm) + np.clip(kulitB * np.clip(T0 / a0, np.where(HJ, .05, .74)[..., None], np.where(HJ, 3, 1.25)[..., None]) ** .9, 0, 1) * mm
    if kasutW: mk = topengUV(p0, ks, SB); T = campur(T, kain(T0, mk, kasutW, .75, had=(.4, 1.5)), halus(mk, 1))
    p, _ = badan(v, b, T=T.astype(np.float32), kn=kn, pilih=pilih); d = D(k); asal = d['P'], d['H']; d['P'], d['H'] = V, H; v.H['leftEye'], v.H['rightEye'] = (GL @ H[[str(x) for x in d['B']].index(f'Bip01 {s}Eye')] for s in 'LR')
    for e in ('leftEye', 'rightEye'): v.P[e] = v.P['head'] + v.H[e] - v.H['head']
    hg = kw.get('rambut', '#17130f')
    if hg and any('opacity' in str(x) for x in d['mats']): A = tex(k, 'opacity'); C = kain(A, A[..., 3] > .02, hg, .8, had=(.3, 2.6)); _t[k, 'opacity'] = C
    if leher: rimLeher(v, k, V, hx(leher) if isinstance(leher, str) else kulitB)
    if tutup: TK = tutup(TK, Potong(k, bahan='head'))
    kepala(v, k, TK); d['P'], d['H'] = asal; _t.pop((k, 'opacity'), None); lebih and lebih(v, kulitB); siap(v, nama, p)
