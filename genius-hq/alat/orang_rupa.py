# Resipi setiap watak (dipanggil oleh orang.py)
def komponen(p, ikutuv=False): # kumpulan segi tiga yang bersambung (atau pulau UV)
    T = p.d['T'][p.t]; X = np.round(p.d['P'][T.ravel()], 4)
    if ikutuv: X = np.column_stack([X, np.round(p.d['uv'][p.d['L'][p.t].ravel()], 3)])
    _, inv = np.unique(X, axis=0, return_inverse=True); T = inv.ravel().reshape(-1, 3); r = np.arange(T.max() + 1)
    while 1:
        m = r[T].min(1); o = r.copy()
        for k in range(3): np.minimum.at(r, T[:, k], m)
        r = r[r]
        if (o == r).all(): return r[T[:, 0]]
def kulit(C): r, g, b = C[:, 0], C[:, 1], C[:, 2]; return (r > .28) & (r > g * 1.24) & (g > b * 1.08) & (r - b > .13) & (r < g * 1.95)
def kasut(p): # kasut: komponen paling bawah yang ikut tapak kaki
    k = komponen(p); z = p.c[:, 2]; w = p.wt('Foot', 'Toe0'); o = np.zeros(len(k), bool)
    for i in np.unique(k):
        q = k == i
        if z[q].max() < .4 and w[q].mean() > .45: o |= q
    return o | ((z < .085) & (w > .6))
def jam(v, p, tkulit): # ukuran pergelangan kiri dalam pose T
    d = p.d; q = p.ambil(tkulit) if tkulit.any() else p; i = np.unique(d['T'][q.t]); W = v.tulang(d, i); x = p.V[i] @ GL.T; k = W[:, [IDX['leftHand'], IDX['leftLowerArm']]].sum(1) > .5; x = x[k]; n = 'leftHand'; y = (x - v.H[n]) @ v.R[n].T; m = (-y[:, 0] > -.012) & (-y[:, 0] < .03); y = y[m]
    if len(y) < 4: return [.012, 0, 0, .021, .028]
    return [.012, *(float(round(e, 4)) for e in ((y[:, 1].min() + y[:, 1].max()) / 2, (y[:, 2].min() + y[:, 2].max()) / 2, (y[:, 1].max() - y[:, 1].min()) / 2, (y[:, 2].max() - y[:, 2].min()) / 2))]
def bibir(v): L = list(v.d0['B']); m = (v.d0['H'][L.index('Bip01 MUpperLip')] + v.d0['H'][L.index('Bip01 MBottomLip')]) / 2; return [round(float(x), 4) for x in GL @ m - v.H['head']]
SB, SK, SN = 1024, 1024, 512
def terang(T, g=1., s=1.): l = lum(T)[..., None]; O = T.copy(); O[..., :3] = np.clip((l + (T[..., :3] - l) * s), 0, 1) ** (1 / g); return O
def badan(v, n, T=None, pakai=None, nama='Badan', pilih=None, stokin=(.12, .12, .14), kn=.8, ubah=None): # badan + kasut
    p = Potong(n, bahan='body|f204'); p = p.ambil(pilih(p)) if pilih else p; T0 = tex(n, 'body'); T = kecil(T0 if T is None else T, SB); N = kecil(normal(n, 'body' if n != 'Female_Adult_16' else '204'), SN); T = ubah(T, p) if ubah else T
    k = kasut(p); m = v.bahan('Baju', T, n=N, kn=kn); mk = v.bahan('Kasut', T, kasar=.55, n=N); v.nodus(nama, [(p.ambil(~k), m)], pakai); v.nodus('Kasut' + nama, [(p.ambil(k), mk)], pakai, {'kasut': 1, 'stokin': list(stokin)}); return p, T0
def kepala(v, n, T=None, pakai=None, nama='Kepala', pilih=None, alfa=True, tambah=()): # kulit, mata, mulut, rambut
    T = kecil(tex(n, 'head') if T is None else T, SK); p = Potong(n, bahan='head'); p = p.ambil(pilih(p)) if pilih else p; b = [(p, v.bahan('Muka', T, kasar=.52))]
    if alfa and any('opacity' in x for x in D(n)['mats']): A = tex(n, 'opacity'); h, w = A.shape[:2]; A = np.dstack([alir(A[..., :3], A[..., 3] > .3), A[..., 3]]); f = min(1, 1024 / max(h, w)); A = np.asarray(Image.fromarray((A * 255).astype(np.uint8)).resize((int(w * f), int(h * f)), Image.LANCZOS)).astype(np.float32) / 255; b.append((Potong(n, bahan='opacity'), v.bahan('Rambut', A, kasar=.6, alfa=.42, dua=True)))
    v.nodus(nama, b, pakai, muka=True); return p
def siap(v, nama, p, **k): C = kulit(p.warna(tex(p.d['nama'], 'body'))) & ~kasut(p); v.simpan(f'{KEL}/{nama}.vrm', {'nyata': 1, 'jam': jam(v, p, C), 'bibir': bibir(v), **k})
def biasa(nama, n, tajuk, lebih=(), kn=.8, ubah=None, T=None):
    v = VRM(tajuk, n); p, _ = badan(v, n, kn=kn, ubah=ubah, T=T); kepala(v, n)
    for b in lebih:
        if any(b in x for x in D(n)['mats']): q = Potong(n, bahan=b); f = [x for x in glob.glob(f'{RB}/dl/{n}/*_color.tga') if b in x]; v.nodus('Alat_' + b, [(q, v.bahan('Alat', kecil(tex(n, b) if f else tex(n, 'body'), 512), kasar=.5))])
    siap(v, nama, p)
def hx(c): return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def tapis(T): return kulit(T.reshape(-1, T.shape[-1])).reshape(T.shape[:2])
def halus(m, r=1.5): return np.clip(kabur(m.astype(np.float32), int(r)), 0, 1)
def campur(A, B, m): m = m[..., None]; O = A.copy(); O[..., :3] = A[..., :3] * (1 - m) + B[..., :3] * m; return O
def cat(T, m, c, kuat=1., had=(.35, 1.45), lembut=2): return campur(T, kain(T, m > .5, c, kuat, had=had), halus(m, lembut))
def mukaBaru(Tk, Ts): # letak muka Ts pada kepala Tk (susunan UV muka semua model sama)
    S = Tk.shape[0]; Y, X = np.mgrid[0:S, 0:S] / S; e = ((X - .5) / .185) ** 2 + ((Y - .33) / .2) ** 2; m = np.clip((1.12 - e) / .5, 0, 1); m = m * m * (3 - 2 * m); rr = np.median(Tk[(e > .75) & (e < 1.05) & (Y > .3)][:, :3], 0) / np.median(Ts[(e > .75) & (e < 1.05) & (Y > .3)][:, :3], 0)
    mt = (X < .36) & (Y > .56); kt = halus(tapis(Tk), 3)[..., None]; Tk = np.clip(Tk[..., :3] * (1 - kt + kt / rr), 0, 1); O = campur(Tk, Ts[..., :3], m); O[mt] = Ts[mt][:, :3]; return O
def tutupDada(T, p, c, z=1.44): # leher baju yang terbuka ditutup dengan kain
    Q = raster(p, T.shape[0]); m = np.nan_to_num(Q[..., 2], nan=9) < z; m &= tapis(T) & (np.abs(np.nan_to_num(Q[..., 0])) < .2); O = T.copy(); k = halus(m, 2)[..., None]; return O * (1 - k) + hx(c) * (.75 + .25 * np.clip(lum(T)[..., None] / .55, 0, 1.2)) * k
def putihkan(T, c='#f4f2ec'): r = T[..., 0]; return campur(T, kain(np.dstack([r] * 3), r > .3, c, .7, had=(.6, 1.08)), np.clip((r - .2) / .1, 0, 1))
def topeng(p, dalam, kembang=.004): q = p.ambil(dalam); q.kembang = kembang; return q
def ambang(nama, n, Tm, pakai='tudung kopiah'): pass
# kepala lelaki Muslim: 'kopiah' = bertutup kepala, 'rambut' = tanpa penutup
def cap15(p): u = p.uvc; y = 1 - u[:, 1]; return ((y > .63) & (y < .8) & (u[:, 0] > .15) & (u[:, 0] < .87)) | ((u[:, 0] > .72) & (y > .72) & (y < .96))
HP, FP = 'Business_Male_06', 'Female_Adult_14'
def rambut15(v, muka, pakai='rambut'): kepala(v, HP, mukaBaru(kecil(tex(HP, 'head'), SK), kecil(tex(muka, 'head'), SK)), pakai, 'KepalaRambut')
def lathe(prof, n=40, rx=1., rz=1.): # penutup kepala bulat, ruang VRM relatif kepada tulang kepala
    P = []; U = []; I = []; m = len(prof)
    for i in range(n + 1):
        a = i / n * 2 * math.pi
        for j, (r, y) in enumerate(prof): P.append([math.cos(a) * r * rx, y, math.sin(a) * r * rz]); U.append([i / n * 4, j / (m - 1)])
    for i in range(n):
        for j in range(m - 1): a = i * m + j; b = a + m; I += [a, a + 1, b, b, a + 1, b + 1]
    P = np.array(P); I = np.array(I).reshape(-1, 3); N = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); f = f if (f[len(f) // 2] @ P[I[len(I) // 2, 0]] > 0) else -f
    for k in range(3): np.add.at(N, I[:, k], f)
    N[:m] += N[-m:]; N[-m:] = N[:m]; return P, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), np.array(U), I
def kopiah(v, n, warna, songkok=False, tinggi=.082): # ukur rambut sebenar, kemudian bina kopiah atau songkok yang muat
    p = Potong(n, bahan='head'); V = p.V[np.unique(p.d['T'][p.t])] @ GL.T; top = V[:, 1].max(); y0 = top - tinggi * .82; k = V[(V[:, 1] > y0 - .012) & (V[:, 1] < y0 + .02)]; cx, cz = 0, (k[:, 2].min() + k[:, 2].max()) / 2; rx = np.abs(k[:, 0]).max() + .004; rz = (k[:, 2].max() - k[:, 2].min()) / 2 + .004; h = top - y0 + (.018 if songkok else .006)
    prof = [(1.0, 0), (1.006, .004), (1.0, h * .5), (.965, h * .93), (.93, h * .985), (.8, h), (.4, h * 1.005), (.001, h * 1.005)] if songkok else [(1.0, 0), (1.008, .003), (1.0, h * .42), (.95, h * .62), (.84, h * .8), (.62, h * .93), (.34, h * .985), (.001, h)]
    P, N, U, I = lathe(prof, 44, rx, rz); q = 14 * math.pi / 180 * .55; Rm = np.array([[1, 0, 0], [0, math.cos(q), -math.sin(q)], [0, math.sin(q), math.cos(q)]]); P = P @ Rm.T + [cx, y0, cz]; N = N @ Rm.T; W = np.zeros((len(P), len(NB))); W[:, IDX['head']] = 1
    v.nodus('Kopiah', [({'V': P, 'N': N, 'UV': U, 'W': W, 'I': I}, v.bahan('Kopiah', None, hx(warna) ** 2.2, .92, dua=True))], 'kopiah')
def niqab(v, n, warna, lapis=2, bawah=1.2, mata=1.618, pakai='tudung', lb0=1.02, cy=0, ketat=False): # pelitup muka jatuh lembut dari bawah mata ke dada
    p = Potong(n, bahan='head|body'); X3 = p.V[p.d['T'][p.t]]; rg = np.random.default_rng(3); w3 = rg.dirichlet((1, 1, 1), (len(X3), 24)); V = np.einsum('tkc,tcd->tkd', w3, X3).reshape(-1, 3) - [0, cy, 0]; V = V[(V[:, 2] > bawah - .1) & (V[:, 1] < .02) & (np.abs(V[:, 0]) < .2)]; TA = np.arctan2(V[:, 0], -V[:, 1]); TR = np.hypot(V[:, 0], V[:, 1]); bh = []
    for L in range(lapis):
        nu, nv = 45, 34; b = bawah - (0 if L else .05 * (lapis - 1)); z0 = mata - .004 * L; P = np.zeros((nv, nu, 3)); lb = lambda z: lb0 if z > 1.52 else lb0 - .5 * min(1, (1.52 - z) / .3)
        for j in range(nv):
            z = z0 + (b - z0) * (j / (nv - 1)); q = np.abs(V[:, 2] - z) < .009; ta, tr = TA[q], TR[q]
            for i in range(nu): a = (i / (nu - 1) * 2 - 1) * lb(z); e = np.abs(ta - a) < .045; P[j, i] = [a, tr[e].max() if e.any() else np.nan, z - .012 * (1 - (i / (nu - 1) * 2 - 1) ** 2) * (1 - j / (nv - 1))]
        Rr = P[..., 1]; 
        for i in range(nu): c = Rr[:, i]; k = np.isnan(c); c[k] = np.interp(np.nonzero(k)[0], np.nonzero(~k)[0], c[~k]) if (~k).any() else .08
        if ketat: Rr[:] = np.minimum(Rr, np.median(Rr, 0) + .02)
        for i in range(nu if not ketat else 0): # kain tergantung: tidak masuk ke dalam di bawah hidung dan dagu
            for j in range(1, nv): Rr[j, i] = max(Rr[j, i], Rr[j - 1, i] - .0016)
        for _ in range(3): Rr[1:-1, 1:-1] = np.maximum(Rr[1:-1, 1:-1], (Rr[1:-1, :-2] + Rr[1:-1, 2:] + Rr[:-2, 1:-1] + Rr[2:, 1:-1]) / 4)
        for _ in range(4): Rm = Rr.copy(); Rm[:, 1:-1] = np.maximum(Rr[:, 1:-1], (Rr[:, :-2] + Rr[:, 2:]) / 2); Rm[1:] = Rm[1:] if ketat else np.maximum(Rm[1:], Rm[:-1] - .001); Rr = Rm
        for _ in range(3): Rr[8:, 1:-1] = (Rr[8:, :-2] + 2 * Rr[8:, 1:-1] + Rr[8:, 2:]) / 4
        u = np.linspace(-1, 1, nu); t = np.linspace(0, 1, nv)[:, None]; kt = 0 if ketat else 1; Rr = Rr + (.004 if ketat else .006) + .016 * t * kt + .004 * (lapis - 1 - L) + .0042 * kt * t * np.cos(u * 15 + L * 1.3) * np.minimum(1, t * 2.2) + .003 * kt * t * np.cos(u * 27 + L); A = P[..., 0]; G = np.dstack([np.sin(A) * Rr, -np.cos(A) * Rr + cy, P[..., 2]]).reshape(-1, 3); J = np.arange(nu * nv).reshape(nv, nu); I = np.concatenate([np.stack([J[:-1, :-1], J[1:, :-1], J[:-1, 1:]], -1).reshape(-1, 3), np.stack([J[:-1, 1:], J[1:, :-1], J[1:, 1:]], -1).reshape(-1, 3)]); X = G @ GL.T; f = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); f = f if f[:, 2].mean() < 0 else -f; I = I if np.cross(X[I[0, 1]] - X[I[0, 0]], X[I[0, 2]] - X[I[0, 0]])[2] < 0 else I[:, ::-1]; N = np.zeros_like(X)
        for k in range(3): np.add.at(N, I[:, k], f)
        z = G[:, 2]; W = np.zeros((len(X), len(NB))); h = np.clip((z - 1.42) / .1, 0, 1); W[:, IDX['head']] = h; W[:, IDX['upperChest']] = (1 - h) * .75; W[:, IDX['neck']] = (1 - h) * .25
        bh.append(({'V': X, 'N': N, 'UV': np.column_stack([np.tile(u, nv) * 1.5, np.repeat(np.linspace(0, 2, nv), nu)]), 'W': W, 'I': I}, v.bahan('Pelitup', None, hx(warna) ** 2.2 * (1 if L == 0 else .8), .93, dua=True)))
    v.nodus('Pelitup', bh, pakai)
def cermin(v, n0='Business_Female_02', dy=.072, dz=-.064, gelap=(.012, .012, .015), pakai=None): # cermin mata hitam
    p = Potong(n0, bahan='glasses'); p.V = p.V.copy(); p.V[:, 0] *= 1.04; p.V[:, 2] = (p.V[:, 2] - 1.61) * 1.55 + 1.61 + dy; p.V[:, 1] += dz; v.nodus('CerminMata', [(p, v.bahan('Alat', None, gelap, .12, dua=True))], pakai)
# lelaki
def jubah(nama, tajuk, kef=None, warnaKef=None, baju=None, muka='Male_Adult_21', lebih=None):
    v = VRM(tajuk, muka); p, _ = badan(v, muka, ubah=(lambda T, p: cat(T, (~tapis(T) & (lum(T) > .32)), baju, had=(.5, 1.3))) if baju else None, stokin=(.75, .75, .73)); T = kecil(tex(muka, 'head'), SK)
    if kef: kepala(v, muka, T, 'kopiah', 'KepalaTutup'); K = kecil(tex(kef, 'kef'), SK); K = warnaKef(K) if warnaKef else K; v.nodus('Kopiah', [(Potong(kef, bahan='kef'), v.bahan('Kopiah', K, kasar=.9, dua=True, n=kecil(normal(kef, 'kef'), SN)))], 'kopiah')
    rambut15(v, muka); lebih and lebih(v); siap(v, nama, p)
def kopiah15(nama, tajuk, baju=None, capw=None, lebih=None, muka='Male_Adult_15'):
    n = 'Male_Adult_15'; v = VRM(tajuk, n); p, _ = badan(v, n, ubah=(lambda T, p: cat(T, (~tapis(T) & (lum(T) > .32)), baju, had=(.5, 1.3))) if baju else None, stokin=(.75, .75, .73)); T = kecil(tex(n, 'head'), SK); T = mukaBaru(T, kecil(tex(muka, 'head'), SK)) if muka != n else T; kepala(v, n, T, 'kopiah', 'KepalaTutup', lambda p: ~cap15(p)); rambut15(v, muka); q = Potong(n, bahan='head'); v.nodus('Kopiah', [(q.ambil(cap15(q)), v.bahan('Kopiah', capw(T) if capw else T, kasar=.9))], 'kopiah'); lebih and lebih(v); siap(v, nama, p)
def berkopiah(nama, tajuk, n, warna, songkok, badanN=None, muka=None):
    b = badanN or n; v = VRM(tajuk, b); p, _ = badan(v, b); kepala(v, n, mukaBaru(kecil(tex(n, 'head'), SK), kecil(tex(muka, 'head'), SK)) if muka else None); kopiah(v, n, warna, songkok); siap(v, nama, p)
def ridak(v, c='#0f7f78', n='Male_Adult_15'): # selendang bahu: turun di belakang tengkuk, melalui bahu, tergantung di dada
    p = Potong(n, bahan='body'); X3 = p.V[p.d['T'][p.t]]; X3 = X3[(np.abs(X3[..., 0]).max(1) < .3) & (X3[..., 2].min(1) > .8)]; rg = np.random.default_rng(2); V = np.einsum('tkc,tcd->tkd', rg.dirichlet((1, 1, 1), (len(X3), 60)), X3).reshape(-1, 3); ts = v.tulang(p.d, np.unique(p.d['T'][p.t])); VV = p.V[np.unique(p.d['T'][p.t])]; bh = []
    for sg in (1, -1):
        nu = 13; G = []; L1, L2, L3 = np.linspace(1.3, 1.47, 9), np.linspace(1, 0, 15), np.linspace(1.45, .98 + .05 * (sg > 0), 26)
        for i in range(nu):
            f = i / (nu - 1); xa = .185 * f; xb = .06 + .115 * f; kol = []; e = lambda x, z, d: V[(np.abs(V[:, 0] - sg * x) < .012) & (np.abs(V[:, 2] - z) < .012)][:, 1]
            for z in L1: t = (z - 1.3) / .17; x = xa * (1 - t) + xb * t; q = e(x, z, 1); kol.append([x, (q.max() if len(q) else .08) + .012, z])
            q0 = np.array(kol[-1]); z9 = L3[0]; q = e(xb, z9, -1); q1 = np.array([xb, (q.min() if len(q) else -.09) - .012, z9])
            for t in L2[1:-1]: y = q1[1] + (q0[1] - q1[1]) * t; q = V[(np.abs(V[:, 0] - sg * xb) < .014) & (np.abs(V[:, 1] - y) < .014)]; kol.append([xb, y, max((q[:, 2].max() if len(q) else 1.5) + .012, z9)])
            for z in L3: q = e(xb, z, -1); kol.append([xb - .02 * (1.45 - z), (q.min() if len(q) else -.1) - .012, z])
            G.append(kol)
        G = np.array(G).transpose(1, 0, 2); nv = len(G)
        for _ in range(3): G[1:-1, :, 1:] = (G[:-2, :, 1:] + 2 * G[1:-1, :, 1:] + G[2:, :, 1:]) / 4; G[:, 1:-1, 1:] = (G[:, :-2, 1:] + 2 * G[:, 1:-1, 1:] + G[:, 2:, 1:]) / 4
        for j in range(24, nv): G[j, :, 1] = np.minimum(G[j, :, 1], G[j - 1, :, 1] + .003)
        fo = np.cos(np.linspace(0, 14, nu))[None] * .006; G[:, :, 1] -= fo * np.where(G[:, :, 1] < 0, 1, -1); G[:, :, 0] *= sg; G = G.reshape(-1, 3); J = np.arange(nu * nv).reshape(nv, nu); I = np.concatenate([np.stack([J[:-1, :-1], J[1:, :-1], J[:-1, 1:]], -1).reshape(-1, 3), np.stack([J[:-1, 1:], J[1:, :-1], J[1:, 1:]], -1).reshape(-1, 3)]); X = G @ GL.T; f = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); pusat = np.array([0, 1.3, 0]); 
        if ((X[I].mean(1) - pusat) * f).sum() < 0: I = I[:, ::-1]; f = -f
        N = np.zeros_like(X)
        for k in range(3): np.add.at(N, I[:, k], f)
        W = ts[np.array([((VV - g) ** 2).sum(1).argmin() for g in G])]; bh.append(({'V': X, 'N': N, 'UV': G[:, [0, 2]] * 4, 'W': W, 'I': I}, v.bahan('Tudung', None, hx(c) ** 2.2, .9, dua=True)))
    v.nodus('Ridak', bh, 'kopiah')
# muslimah
F10, F06, F08, F16 = 'Female_Adult_10', 'Female_Adult_06', 'Female_Adult_08', 'Female_Adult_16'
def pulau10(p): k = komponen(p, True); return k
def besar(p): # tudung labuh F10 = pulau UV yang sampai ke dada
    k = komponen(p, True); o = np.zeros(len(k), bool); V = p.V[p.d['T'][p.t]]; h = p.wt('Hand', 'Finger')
    for i in np.unique(k):
        q = k == i
        if V[q][..., 2].max() > 1.1 and h[q].mean() < .5: o |= q
    return o
def topengUV(p, m, S): return ~np.isnan(raster(p.ambil(m), S)[..., 0])
def kulitTangan(T0, S): return kecil(T0, S)
def labuh(v, tudung, dress, pakai, nama, belah=None, kaki='#23222a', lapik=None, S=1024): # badan berjubah dan tudung labuh (F10), warna apa pun
    p = Potong(F10, bahan='body'); A = kecil(tex(F16, ''), S); H = kecil(tex(F10, 'body'), S); b = besar(p); C = kulit(p.warna(tex(F10, 'body'))); tangan = C & (p.wt('Hand', 'Finger') > .3); k = kasut(p) | ((p.c[:, 2] < .1) & (p.wt('Foot', 'Toe0') > .5)); mT, mD, mS, mK = (topengUV(p, m, S) for m in (b, ~b & ~tangan & ~k, tangan, k)); O = H.copy()
    O[mT] = kain(A, mT, tudung, .9, had=(.45, 1.35))[mT]; O[mD] = kain(A, mD, dress, .9, had=(.5, 1.3))[mD]; O[mK & ~mS] = kain(H, mK, kaki, .5, had=(.6, 1.5))[mK & ~mS]
    if belah: # abaya terbuka di tengah: jubah dalam dan jalur emas
        Q = raster(p.ambil(~b & ~tangan & ~k), S); x = np.abs(np.nan_to_num(Q[..., 0], nan=9)); y = np.nan_to_num(Q[..., 1], nan=9); z = np.nan_to_num(Q[..., 2]); w = .035 + .05 * np.clip((.95 - z) / .95, 0, 1); d = (y < 0) & (x < w) & mD; O[d] = kain(A, mD, belah[0], .7, had=(.6, 1.25))[d]; e = (y < 0) & (np.abs(x - w - .006) < .006) & mD; O[e] = hx(belah[1]) * (.8 + .4 * lum(A)[e][:, None])
    O = alir(O, mT | mD | mS | mK); N = kecil(normal(F10, 'body'), SN); m = v.bahan('Baju', O, n=N, dua=True); v.nodus(nama, [(p.ambil(~k), m)], pakai); v.nodus('Kasut' + nama, [(p.ambil(k), v.bahan('Kasut', O, kasar=.6, n=N))], pakai, {'kasut': 1, 'stokin': [.7, .68, .66]}); return p, O
def telekung(v, c='#f6f4f0'): labuh(v, c, c, 'telekung', 'Telekung', S=512)
def dalaman(v, tunik, seluar, muka, pakai): # tanpa tudung (bilik tidur sahaja): baju tidur lengan panjang
    n = FP; p = Potong(n, bahan='body'); T = kecil(tex(n, 'body'), 512); Q = raster(p, 512); z = np.nan_to_num(Q[..., 2]); m = ~tapis(T); T = cat(cat(T, m & (z > .93), tunik, .5), m & (z > .1) & (z <= .93), seluar, .5); T = tutupDada(T, p, tunik, 1.42); k = kasut(p); v.nodus('Dalam', [(p.ambil(~k), v.bahan('Baju', T, n=kecil(normal(n, 'body'), SN)))], pakai); v.nodus('KasutDalam', [(p.ambil(k), v.bahan('Kasut', None, hx('#d9d2cc') ** 2.2, .9))], pakai, {'kasut': 1, 'stokin': [.7, .68, .66]})
def rambutP(v, muka, pakai='rambut', leher='#8fa3b8'): T = mukaBaru(kecil(tex(FP, 'head'), SK), kecil(tex(muka, 'head'), SK)); kepala(v, FP, tutupDada(T, Potong(FP, bahan='head'), leher, 1.42), pakai, 'KepalaRambut')
def abaya(nama, tajuk, tudung, dress, belah=None, nq=None, dalam='#8fa3b8', nqb=1.2, kaki='#23222a'):
    v = VRM(tajuk, F10); p, _ = labuh(v, tudung, dress, 'tudung', 'Luar', belah, kaki); kepala(v, F10, None, 'tudung telekung', 'KepalaTutup'); telekung(v); dalaman(v, dalam, dalam, F10, 'rambut'); rambutP(v, F10, leher=dalam); nq and niqab(v, F10, nq[0], nq[1], nqb); siap(v, nama, p)
def tunik(nama, tajuk, tudung, baju, seluar=None, muka=F06, tdg=None): # baju kurung dan tudung bawal (F06)
    n = F06; v = VRM(tajuk, n); p = Potong(n, bahan='body'); S = SB; T = kecil(tex(n, 'body'), S); Q = raster(p, S); m = ~tapis(T) & (lum(T) > .1); T = cat(T, m, baju, had=(.45, 1.4)); N = kecil(normal(n, 'body'), SN); k = kasut(p); v.nodus('Badan', [(p.ambil(~k), v.bahan('Baju', T, n=N, dua=True))], 'tudung'); v.nodus('KasutBadan', [(p.ambil(k), v.bahan('Kasut', T, kasar=.6))], 'tudung', {'kasut': 1, 'stokin': [.7, .68, .66]})
    H = kecil(tex(n, 'head'), SK); q = Potong(n, bahan='head'); u = q.uvc; C = kulit(q.warna(tex(n, 'head'))); isl = komponen(q, True); kn = np.zeros(len(isl), bool)
    for i in np.unique(isl):
        w = isl == i; cc = q.warna(tex(n, 'head'))[w].mean(0)
        if cc.min() > .5 and cc.max() - cc.min() < .1: kn |= w
    if tdg is not None: kn = tdg
    mK = topengUV(q, kn, SK); H2 = cat(H, mK, tudung, .9, had=(.5, 1.12)); v.nodus('KepalaTutup', [(q.ambil(~kn), v.bahan('Muka', H, kasar=.52))], 'tudung telekung', muka=True); A = tex(n, 'opacity'); mm = Potong(n, bahan='opacity'); bulu = mm.c[:, 2] > 1.5; Ab = np.asarray(Image.fromarray((A * 255).astype(np.uint8)).resize((1024, 256), Image.LANCZOS)).astype(np.float32) / 255; Ar = Ab.copy(); Ar[..., :3] = np.clip(hx(tudung) * (lum(Ab) / .8)[..., None], 0, 1)
    v.nodus('Tudung', [(q.ambil(kn), v.bahan('Tudung', H2, kasar=.9, dua=True)), (mm.ambil(~bulu), v.bahan('Tudung', Ar, kasar=.9, alfa=.4, dua=True))], 'tudung'); v.nodus('Bulu', [(mm.ambil(bulu), v.bahan('Rambut', Ab, alfa=.42, dua=True))], 'tudung telekung', muka=True); telekung(v); dalaman(v, baju, baju, n, 'rambut'); rambutP(v, n, leher=baju); siap(v, nama, p)
def sopan(nama, n, tajuk, c, z=1.44, lebih=()): # leher baju ditutup
    v = VRM(tajuk, n); p, _ = badan(v, n, ubah=lambda T, p: tutupDada(T, p, c, z)); T = kecil(tex(n, 'head'), SK); kepala(v, n, tutupDada(T, Potong(n, bahan='head'), c, z))
    for b in lebih: q = Potong(n, bahan=b); v.nodus('Alat_' + b, [(q, v.bahan('Alat', kecil(tex(n, b), 256), kasar=.4))])
    siap(v, nama, p)
R = {}
R['rompi'] = lambda: biasa('rompi', 'Business_Male_01', 'Lelaki pejabat')
R['lelaki-langit'] = lambda: biasa('lelaki-langit', 'Business_Male_02', 'Langit')
R['hud'] = lambda: biasa('hud', 'Male_Adult_20', 'Lelaki hud')
R['staf-a'] = lambda: biasa('staf-a', 'Business_Male_03', 'Staf')
R['staf-b'] = lambda: biasa('staf-b', 'Business_Male_06', 'Staf')
R['malam'] = lambda: sopan('malam', 'Business_Female_04', 'Perempuan pejabat', '#eceaf0')
R['manis'] = lambda: sopan('manis', 'Female_Adult_05', 'Perempuan blazer', '#c9d8ea')
R['putih'] = lambda: sopan('putih', 'Female_Adult_14', 'Perempuan kardigan', '#3b2b2a')
R['hijau'] = lambda: sopan('hijau', 'Business_Female_02', 'Perempuan formal', '#5a5550', 1.4, ('glasses',))
R['polis'] = lambda: biasa('polis', 'Police_Male_03', 'Polis', ('equ',))
def tanpaLambang(T, p): # lengan baju polis: buang bendera dan lencana, tampal dengan kain di bawahnya
    O = T.copy(); S = len(T); f = S / 1000
    for x0, x1, y0, y1 in ((108, 182, 495, 551), (815, 889, 489, 565)): a, b, c, d = (int(k * f) for k in (x0, x1, y0, y1)); h = d - c; m = np.minimum(1, np.minimum.outer(np.minimum(np.arange(h), np.arange(h)[::-1]), np.minimum(np.arange(b - a), np.arange(b - a)[::-1])) / (5 * f))[..., None]; O[c:d, a:b, :3] = T[c:d, a:b, :3] * (1 - m) + T[c + h + 4:d + h + 4, a:b, :3] * m
    return O
R['polis2'] = lambda: biasa('polis2', 'Police_Male_01', 'Polis', ('equ',), ubah=tanpaLambang)
R['teknisyen'] = lambda: biasa('teknisyen', 'Construction_Male_05', 'Juruteknik', ('helmet',))
R['teknisyen2'] = lambda: biasa('teknisyen2', 'Construction_Male_06', 'Juruteknik', ('helmet', 'tools'))
R['lelaki-serban'] = lambda: jubah('lelaki-serban', 'Izzul', 'Male_Adult_21', putihkan)
R['lelaki-kafiyeh'] = lambda: jubah('lelaki-kafiyeh', 'Zayn', 'Male_Adult_21', None, '#232a44', lebih=lambda v: cermin(v))
R['lelaki-jubah'] = lambda: jubah('lelaki-jubah', 'Faris', 'Male_Adult_19', None, None, 'Male_Adult_19', lebih=lambda v: niqab(v, 'Male_Adult_19', '#1f1f25', 1, 1.585, 1.668, 'kopiah', 1.35, -.045, True))
R['lelaki-ridak'] = lambda: kopiah15('lelaki-ridak', 'Idris', '#f1efe8', None, ridak)
R['lelaki-adam'] = lambda: berkopiah('lelaki-adam', 'Adam', 'Business_Male_06', '#f4f1ea', False, 'Male_Adult_13')
R['lelaki-hakim'] = lambda: berkopiah('lelaki-hakim', 'Hakim', 'Male_Adult_07', '#17171c', True)
R['muslimah-salwani'] = lambda: abaya('muslimah-salwani', 'Salwani', '#24335f', '#3566b5', ('#141a30', '#c9a24a'), ('#1d1d23', 2), '#5b74a6', 1.17)
R['muslimah-sakura'] = lambda: tunik('muslimah-sakura', 'Sakura', '#cf6f8e', '#efdfdc')
R['muslimah-salju'] = lambda: abaya('muslimah-salju', 'Salju', '#f3f1ee', '#e9e6e2', dalam='#c9ccd6')
R['muslimah-puteri'] = lambda: abaya('muslimah-puteri', 'Puteri', '#d68d9c', '#f1e4e0', dalam='#e6c3c8')
R['muslimah-biru'] = lambda: abaya('muslimah-biru', 'Biru', '#5f8bbd', '#dfe6f0', nq=('#5f8bbd', 1), dalam='#a9c0dc', nqb=1.42)
R['muslimah-raya'] = lambda: tunik('muslimah-raya', 'Raya', '#dfa58f', '#b5735f')
# lapan orang ikut prompt user (alat/wajah.py)
def lembaran(f, a, b): return (baca(f, (0, 0, a, 720), 2), baca(f, (a, 0, b, 720), 2)), baca(f, (640, 0, 1280, 720), 2) # depan, belakang, potret
def _awamL(): g, m = lembaran('awam-l.webp', 360, 690); awam('awam-l', 'Lelaki polo', 'Male_Adult_09', 'Male_Adult_10', m, g, kasutW='#d8d5ce', kn=.45, lengan_=True)
def _hudL(): g, m = lembaran('hud-l.webp', 348, 625); awam('hud-l', 'Lelaki hoodie', 'Male_Adult_17', 'Business_Male_01', m, g, kn=.45)
def _guardL(): g, m = lembaran('guard-l.webp', 350, 640); awam('guard-l', 'Pengawal keselamatan', 'Police_Male_01', 'Business_Male_02', m, g, kn=.5)
def tutupW(c, z=1.44): return dict(tutup=lambda T, p: tutupDada(T, p, c, z), ubah=lambda T, p, Q, kt: tutupDada(T, p, c, z)) # leher baju wanita ditutup
def _pakcik(): awam('pakcik', 'Pak cik', 'Male_Adult_08', 'Business_Male_06', baca('pakcik.webp', None, 2), kasutW='#2b211a', uban=.12, lengan_=True)
def _awamP(): awam('awam-p', 'Wanita blaus', 'Female_Adult_01', 'Business_Female_04', baca('awam-p.webp', None, 2), kasutW='#e4e1da', **tutupW('#f3efe9'))
def jaketG(T, p, Q, kt): # jaket kulit berkilat jadi jaket kanvas kelabu
    z = np.nan_to_num(Q[..., 2]); x = np.abs(np.nan_to_num(Q[..., 0])); T = tutupDada(T, p, '#d9d8d4', 1.44); l = lum(T); m = ((z > 1.02) | (x > .22) & (z > .8)) & ~kt & ~((np.nan_to_num(Q[..., 1]) < 0) & (x < .075) & (z > 1.31) & (l > .5)); f = .74 + np.clip((l - nd.gaussian_filter(l, 2.5)) * 1.6, -.22, .12); return campur(T, hx('#74767a') * f[..., None] * 1.25, halus(m, 2))
def _gayaP(): awam('gaya-p', 'Wanita jaket', 'Female_Adult_04', 'Female_Adult_05', baca('gaya-p.webp', None, 2), tutup=tutupW('#d9d8d4')['tutup'], ubah=jaketG, leher='#d9d8d4')
def _makcik(): awam('makcik', 'Mak cik', 'Female_Adult_09', 'Female_Adult_09', baca('makcik.webp', None, 2), rambut='#3b3835', kelabu=1, **tutupW('#efe9df'))
def _hijabP(): # muka potret pada kepala bertudung F06
    n = F06; V, H, TK, kulitB = wajah(n, baca('hijab-p.webp', None, 3)); d = D(n); T = kecil(tex(n, 'head'), len(TK))[..., :3]; q = Potong(n, bahan='head'); isl = komponen(q, True); kn = np.zeros(len(isl), bool)
    for i in np.unique(isl): w = isl == i; c = q.warna(tex(n, 'head'))[w].mean(0); kn |= w & (c.min() > .5 and c.max() - c.min() < .1)
    m = topengUV(q, kn, len(TK)); T = np.where(m[..., None], T, TK); asal = d['P'], d['H'], _t.get((n, 'head')); d['P'], d['H'] = V, H; _t[n, 'head'] = np.dstack([T, np.ones(T.shape[:2])]).astype(np.float32); tunik('hijab-p', 'Wanita berhijab', '#8d9ab5', '#a9bbd0', tdg=kn); d['P'], d['H'] = asal[:2]
R.update({'awam-l': _awamL, 'hud-l': _hudL, 'guard-l': _guardL, 'pakcik': _pakcik, 'awam-p': _awamP, 'gaya-p': _gayaP, 'makcik': _makcik, 'hijab-p': _hijabP}); BARU = set(R) & {'awam-l', 'hud-l', 'guard-l', 'pakcik', 'awam-p', 'gaya-p', 'hijab-p', 'makcik'}
if not PILIH or BARU & set(PILIH): exec(open(__file__.replace('orang.py', 'wajah.py')).read())
for k in (PILIH or R): R[k]()
