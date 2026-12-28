"""Dinosaur dan haiwan laut: diukir dengan medan jarak (SDF), diberi tulang dan gerakan berjalan/berenang yang dikira (IK kaki), kemudian dipadatkan oleh padat.mjs.
guna: python3 haiwan.py folder_keluar [nama ...]   Paksi: +z hadapan, y atas, meter."""
import sys, json, struct, numpy as np
from scipy import ndimage as nd
from skimage import measure
K = sys.argv[1]; PILIH = sys.argv[2:]; TAU = 2 * np.pi
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
class M:
    def __init__(s, nama, kotak, vox): s.nama = nama; s.kotak = kotak; s.vox = vox; s.d = None; s.tamb = []; ax = [np.arange(a - 3 * vox, b + 3 * vox, vox, dtype=np.float32) for a, b in zip(*kotak)]; s.ax = ax; s.X, s.Y, s.Z = np.meshgrid(*ax, indexing='ij'); s.AX = np.abs(s.X)
    def u(s, d, k=.1): s.d = d if s.d is None else smin(s.d, d, k)
    def tolak(s, d, k=.05): s.d = -smin(-s.d, d, k)
    def loft(s, L, k=.1, ambil=False):  # L: (y, z, rx, ry) sepanjang tulang belakang
        d = None
        for a, b in zip(L[:-1], L[1:]):
            ay, az, a1, a2 = a; by, bz, b1, b2 = b; vy, vz = by - ay, bz - az; t = np.clip(((s.Y - ay) * vy + (s.Z - az) * vz) / (vy * vy + vz * vz + 1e-9), 0, 1); rx = a1 + (b1 - a1) * t; ry = a2 + (b2 - a2) * t; q = np.sqrt((s.X / rx) ** 2 + ((s.Y - ay - vy * t) ** 2 + (s.Z - az - vz * t) ** 2) / ry ** 2); e = (q - 1) * np.minimum(rx, ry); d = e if d is None else smin(d, e, .25 * min(a1, a2, b1, b2) + .001)
        if ambil: return d
        s.u(d, k)
    def kap(s, a, b, r1, r2, k=.1, pipih=1.0, ambil=False, paksi=0):  # kapsul tirus bercermin; pipih: nisbah tebal pada paksi
        P = [s.AX, s.Y, s.Z]; a = np.array(a, float); b = np.array(b, float); v = b - a; W = np.array([1, 1, 1.]); W[paksi] = 1 / pipih; t = np.clip(sum((P[i] - a[i]) * v[i] for i in range(3)) / (v @ v + 1e-9), 0, 1); q = np.sqrt(sum(((P[i] - a[i] - v[i] * t) * W[i]) ** 2 for i in range(3))); d = (q - (r1 + (r2 - r1) * t)) * min(1, pipih)
        if ambil: return d
        s.u(d, k)
    def bulat(s, c, r, k=.1, ambil=False): P = [s.AX, s.Y, s.Z]; q = np.sqrt(sum(((P[i] - c[i]) / r[i]) ** 2 for i in range(3))); d = (q - 1) * min(r);  return d if ambil else s.u(d, k)
    def sirip(s, akar, hujung, tebal, k=.05, tengah=True):  # sirip: segi empat (z,y) atau (x,z) yang ditipiskan; akar/hujung = ((p depan),(p belakang))
        A, B = [np.array(q, float) for q in akar]; C, D = [np.array(q, float) for q in hujung]; X = s.X if tengah else s.AX; P = np.stack([X, s.Y, s.Z], -1); O = (A + B) / 2; e1 = (C + D) / 2 - O; L = np.linalg.norm(e1); e1 /= L; e2 = A - B; e2 -= e1 * (e2 @ e1); w0 = np.linalg.norm(e2) ; e2 /= w0; n = np.cross(e1, e2); q = P - O; u = np.clip(q @ e1 / L, 0, 1); v = q @ e2; h = q @ n; f0, b0 = (A - O) @ e2, (B - O) @ e2; f1, b1 = (C - O) @ e2, (D - O) @ e2; f = f0 + (f1 - f0) * u; b = b0 + (b1 - b0) * u; m = (f + b) / 2; hw = np.maximum((f - b) / 2, .001); t = tebal * (1 - .72 * u); e = np.sqrt(((v - m) / hw) ** 2 + (h / t) ** 2) - 1; d1 = e * t; du = (q @ e1) - L; d = np.maximum(d1, np.maximum(du, -(q @ e1) - tebal)); s.u(d, k)
    def kon(s, a, b, r, bh, lengkung=(0, 0, 0), n=8, cermin=True, tl=None, m=5):  # tanduk, gigi, kuku: jala berasingan
        a, b, c = np.array(a, float), np.array(b, float), np.array(lengkung, float)
        for sx in ((1, -1) if cermin else (1,)):
            V, F = [], []
            for i in range(m + 1):
                t = i / m; p = a + (b - a) * t + c * np.sin(t * np.pi / 2) ** 2; d = b - a + c * t; d /= np.linalg.norm(d); e = np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [0, 1., 0]); e /= np.linalg.norm(e); f = np.cross(d, e); R = r * (1 - t) ** .8 + .0005
                for j in range(n): w = j / n * TAU; V.append(p + (e * np.cos(w) + f * np.sin(w)) * R)
            for i in range(m):
                for j in range(n): x, y = i * n + j, i * n + (j + 1) % n; F += [(x, y, x + n), (y, y + n, x + n)]
            V = np.array(V) * [sx, 1, 1]; F = np.array(F); s.tamb.append((V, F if sx > 0 else F[:, ::-1], bh, tl))
    def mata(s, c, r, tl=None): 
        for sx in (1, -1):
            th, ph = np.meshgrid(np.linspace(0, np.pi, 9), np.linspace(0, TAU, 13), indexing='ij'); V = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3) * r + np.array(c) * [sx, 1, 1]; F = [(i * 13 + j, i * 13 + j + 1, (i + 1) * 13 + j) for i in range(8) for j in range(12)] + [(i * 13 + j + 1, (i + 1) * 13 + j + 1, (i + 1) * 13 + j) for i in range(8) for j in range(12)]; s.tamb.append((V, np.array(F), 1, tl))
    def jala(s):
        d = nd.gaussian_filter(s.d.astype(np.float32), .8); V, F, _, _ = measure.marching_cubes(d, 0, spacing=[s.vox] * 3); V += [a[0] for a in s.ax]; lab = measure.label  # buang serpihan kecil
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc; n, L = cc(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (len(V), len(V)))); b = np.bincount(L).argmax(); ok = L[F[:, 0]] == b; F = F[ok]; u, inv = np.unique(F, return_inverse=True); return V[u], inv.reshape(-1, 3)
def normal(V, F): n = np.zeros_like(V); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); [np.add.at(n, F[:, i], f) for i in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
Rx = lambda a: np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Ry = lambda a: np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); Rz = lambda a: np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
class Rangka:
    def __init__(s): s.n = []; s.H = []; s.E = []; s.ib = []; s.r = []
    def t(s, nama, induk, H, E, r=1.): s.n.append(nama); s.ib.append(s.n.index(induk) if induk else -1); s.H.append(np.array(H, float)); s.E.append(np.array(E, float)); s.r.append(r); return s
    def pasang(s, L):  # kaki kiri dan kanan daripada senarai (nama, induk, H, E, r)
        for sd, k in (('L', 1), ('R', -1)):
            for nm, ind, H, E, r in L: s.t(nm + sd, ind if ind in s.n else ind + sd, np.array(H) * [k, 1, 1], np.array(E) * [k, 1, 1], r)
        return s
def siap(m, R, klip, warna, tinggi, kuasa=5):
    V, F = m.jala(); UV = np.zeros((len(V), 2)); N = normal(V, F); g = np.clip(.5 + N[:, 1] * .62, 0, 1); UV[:, 0] = nd.uniform_filter1d(g, 1); H, E = np.array(R.H), np.array(R.E); nb = len(H)
    def berat(V):
        W = np.zeros((len(V), nb))
        for b in range(nb): v = E[b] - H[b]; t = np.clip((V - H[b]) @ v / (v @ v + 1e-9), 0, 1); W[:, b] = 1 / (np.linalg.norm(V - H[b] - t[:, None] * v, axis=1) / R.r[b] + .02 * tinggi) ** kuasa
        return W / W.sum(1, keepdims=True)
    W = berat(V)
    # haluskan berat di atas jala supaya sendi melentur lembut
    from scipy.sparse import coo_matrix; e = np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]; A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(V),) * 2).tocsr(); A = A + A.T; D = np.asarray(A.sum(1)).clip(1)
    for _ in range(14): W = .5 * W + .5 * (A @ W) / D
    if m.mulut is not None: bhn = m.mulut(V, N); UV[:, 1] = bhn / 8
    Vs, Ns, Us, Ws, Fs = [V], [N], [UV], [W], [F]; of = len(V)
    for v, f, bh, tl in m.tamb: q = v - v.mean(0); f = f if np.einsum('ij,ij->', q[f[:, 0]], np.cross(q[f[:, 1]], q[f[:, 2]])) > 0 else f[:, ::-1]; Vs.append(v); Ns.append(normal(v, f)); Us.append(np.tile([.5, bh / 8], (len(v), 1))); w = berat(v) if tl is None else np.eye(nb)[[R.n.index(tl)] * len(v)]; c = w.mean(0); Ws.append(np.tile(c, (len(v), 1)) if tl is None else w); Fs.append(f + of); of += len(v)
    vol = np.einsum('ij,ij->', Vs[0][F[:, 0]], np.cross(Vs[0][F[:, 1]], Vs[0][F[:, 2]])); assert vol > 0, 'muka jala terbalik'
    V, N, UV, W, F = map(np.concatenate, (Vs, Ns, Us, Ws, Fs)); w4 = np.argsort(-W, 1)[:, :4]; wv = np.take_along_axis(W, w4, 1); wv /= wv.sum(1, keepdims=True); out = []; info = {}
    for nm, (n, ulang, f) in klip.items():
        info[nm] = [len(out), n, ulang]
        for i in range(n):
            u = i / n if ulang else i / max(1, n - 1); q = f(u, R); G = [None] * nb; X = [None] * nb; Mx = np.zeros((nb, 3, 4))
            for b in range(nb): r = q.get(R.n[b], np.eye(3)); G[b] = r if R.ib[b] < 0 else G[R.ib[b]] @ r; X[b] = H[b] + np.array(q.get('gerak', (0, 0, 0))) if R.ib[b] < 0 else X[R.ib[b]] + G[R.ib[b]] @ (H[b] - H[R.ib[b]]); Mx[b, :, :3] = G[b]; Mx[b, :, 3] = X[b] - G[b] @ H[b]
            out.append(Mx)
    Fr = np.array(out, np.float32)
    with open(f'{K}/{m.nama}.raw', 'wb') as fo: fo.write(struct.pack('<III', len(V), len(F), len(Fr))); [fo.write(a.tobytes()) for a in (V.astype('<f4'), N.astype('<f4'), UV.astype('<f4'), w4.astype('u1'), (wv * 255).round().astype('u1'), F.astype('<u4'), Fr.astype('<f4'))]
    j = {'nama': m.nama, 'tinggi': 0, 'tinggiB': tinggi, 'klip': info, 'tulang': nb, 'warna': warna, 'panjang': float(V[:, 2].max() - V[:, 2].min())}; json.dump(j, open(f'{K}/{m.nama}.json', 'w')); print(m.nama, len(V), len(F), 'tulang', nb, 'panjang %.1f' % j['panjang'], 'bingkai', len(Fr), flush=True)
# ---------- gerakan kaki: tapak mengikut laluan sebenar, lutut dikira ----------
def kaki(q, R, sd, fasa, langkah, angkat, nama, pinggul=np.zeros(3), condong=0., pijak=.6):  # nama = (atas, bawah, tapak)
    a, b, c = [R.n.index(x + sd) for x in nama]; H = R.H; f = fasa % 1; h, k, t = H[a], H[b], H[c]; hy = h + pinggul
    if f < pijak: s = f / pijak; dz = langkah * (.5 - s); dy = 0; pt = -.5 * max(0, s - .72) / .28
    else: s = (f - pijak) / (1 - pijak); e = s * s * (3 - 2 * s); dz = langkah * (e - .5); dy = angkat * np.sin(np.pi * s); pt = .85 * np.sin(np.pi * min(1, s * 1.15)) - .5 * (1 - s) ** 3
    T = t + [0, dy + max(0, -pt) * .28 * abs(t[1]), dz]; l1 = np.hypot(*(k - h)[1:]); l2 = np.hypot(*(t - k)[1:]); v = (T - hy)[1:]; L = min(np.hypot(*v), (l1 + l2) * .999); ar = np.arctan2(v[0], v[1]); r0 = np.arctan2(*(k - h)[1:]); r1 = np.arctan2(*(t - k)[1:]); arah = np.sign(np.sin(r1 - r0)) or 1; A = np.arccos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)); n0 = ar - arah * A; ky = hy[1:] + l1 * np.array([np.sin(n0), np.cos(n0)]); n1 = np.arctan2(hy[1] + v[0] * L / np.hypot(*v) - ky[0], hy[2] + v[1] * L / np.hypot(*v) - ky[1])
    p0 = -(n0 - r0); p1 = -(n1 - r1); induk = condong; q[nama[0] + sd] = Rx(p0 - induk); q[nama[1] + sd] = Rx(p1 - p0); q[nama[2] + sd] = Rx(pt - p1)
def ekor(q, L, amp, fasa, paksi='y', lamb=.16, asas=0):
    for i, n in enumerate(L): r = (Ry if paksi == 'y' else Rx)(amp * (.5 + .5 * i / len(L)) * np.sin(TAU * (fasa - i * lamb)) + asas); q[n] = q.get(n, np.eye(3)) @ r
J = {}
def daftar(f): J[f.__name__] = f; return f
@daftar
def trex():
    m = M('trex', ((-1.5, -.05, -7.2), (1.5, 6.2, 5.9)), .05)
    m.loft([(4.55, 2.9, .5, .62), (4.1, 1.6, .74, .92), (3.75, .3, .82, 1.02), (3.7, -.9, .68, .86), (3.72, -2.3, .44, .56), (3.7, -3.9, .27, .34), (3.62, -5.4, .14, .17), (3.55, -7.0, .03, .035)])
    m.loft([(4.55, 2.9, .5, .62), (4.95, 3.5, .42, .54), (5.15, 4.0, .42, .5)], .25)
    atas = m.loft([(5.22, 3.95, .46, .42), (5.28, 4.45, .42, .36), (5.14, 5.0, .30, .27), (5.0, 5.5, .22, .19)], ambil=True); m.u(atas, .18); m.bulat((.26, 5.52, 4.42), (.14, .10, .28), .09); m.kap((.16, 5.42, 4.9), (.11, 5.2, 5.5), .06, .04, .07)
    m.bulat((.36, 4.98, 4.15), (.16, .30, .32), .15)
    baw = m.loft([(4.82, 4.02, .36, .19), (4.62, 4.6, .29, .16), (4.52, 5.12, .22, .12), (4.55, 5.42, .15, .09)], ambil=True); m.u(baw, .05)
    m.kap((.62, 3.7, .1), (.72, 2.45, .72), .66, .40, .28, .72); m.kap((.72, 2.45, .72), (.72, 1.15, -.35), .38, .17, .14, .85); m.kap((.72, 1.15, -.35), (.74, .42, .02), .17, .15, .08); m.bulat((.72, 1.95, .12), (.24, .5, .3), .15)
    for dx, z1 in ((-.18, .72), (.02, .86), (.22, .7)): m.kap((.74 + dx * .4, .3, .05), (.74 + dx * 1.5, .12, z1), .16, .10, .07); m.kon((.74 + dx * 1.5, .13, z1 + .02), (.74 + dx * 1.75, .03, z1 + .3), .075, 2, (0, .05, 0), tl=None)
    m.kap((.5, 3.75, 2.25), (.62, 3.3, 2.5), .17, .12, .16); m.kap((.62, 3.3, 2.5), (.58, 3.22, 2.86), .11, .07, .05)
    for dy in (-.05, .06): m.kon((.58, 3.2 + dy, 2.9), (.56, 3.08 + dy, 3.08), .035, 2, tl=None)
    for i in range(11): z = 4.42 + i * .1; r = np.interp(z, [4.45, 5.0, 5.5], [.36, .27, .17]); h = .15 if i % 3 else .20; m.kon((r, np.interp(z, [4.4, 5, 5.5], [5.02, 4.93, 4.86]), z), (r * .96, np.interp(z, [4.4, 5, 5.5], [5.02, 4.93, 4.86]) - h, z - .03), .035, 2, tl='kepala', m=3, n=6)
    for i in range(9): z = 4.5 + i * .1; r = np.interp(z, [4.5, 5.1, 5.45], [.27, .2, .12]); m.kon((r, np.interp(z, [4.5, 5.1, 5.4], [4.74, 4.62, 4.62]), z), (r, np.interp(z, [4.5, 5.1, 5.4], [4.74, 4.62, 4.62]) + .12, z), .028, 2, tl='rahang', m=3, n=6)
    m.mata((.385, 5.36, 4.44), .062, 'kepala'); m.mulut = lambda V, N: np.where((V[:, 2] > 4.2) & (V[:, 1] < 5.0) & (V[:, 1] > 4.62) & (np.abs(V[:, 0]) < .27) & (np.abs(N[:, 1]) > .45), 3, 0)
    R = Rangka().t('pinggul', None, (0, 3.75, 0), (0, 3.75, -.6), 1.4).t('dada', 'pinggul', (0, 3.9, .9), (0, 4.3, 2.3), 1.4).t('leher', 'dada', (0, 4.5, 2.8), (0, 5.05, 3.7)).t('kepala', 'leher', (0, 5.1, 3.95), (0, 5.15, 5.4)).t('rahang', 'kepala', (0, 4.9, 4.05), (0, 4.5, 5.4), .62)
    for i, (z0, z1) in enumerate(((-1.2, -2.4), (-2.4, -3.8), (-3.8, -5.2), (-5.2, -7))): R.t(f'ekor{i}', f'ekor{i-1}' if i else 'pinggul', (0, 3.7, z0), (0, 3.65, z1))
    R.pasang([('paha', 'pinggul', (.62, 3.6, .1), (.72, 2.45, .72), 1.2), ('betis', 'paha', (.72, 2.45, .72), (.72, 1.15, -.35), .8), ('tapak', 'betis', (.72, 1.15, -.35), (.74, .1, .75), .6), ('lengan', 'dada', (.5, 3.75, 2.25), (.6, 3.2, 2.9), .3)])
    N = ('paha', 'betis', 'tapak'); E = [f'ekor{i}' for i in range(4)]
    def gait(st, ank, amp, cond, pj, bob, mulut=0.):
        def f(u, R):
            q = {}; g = np.array([0, bob * np.sin(2 * TAU * u) - bob, 0]); q['gerak'] = g; q['pinggul'] = Rx(cond)
            for sd, o in (('L', 0), ('R', .5)): kaki(q, R, sd, u + o, st, ank, N, g + Rx(cond) @ (R.H[R.n.index('paha' + sd)] - R.H[0]) - (R.H[R.n.index('paha' + sd)] - R.H[0]), cond, pj)
            s = np.sin(TAU * u); q['dada'] = Ry(amp * s) @ Rz(.03 * s); q['leher'] = Ry(-.5 * amp * s) @ Rx(-cond * .5 + .05 * np.sin(2 * TAU * u)); q['kepala'] = Ry(-.5 * amp * s) @ Rx(-cond * .5 - .05 * np.sin(2 * TAU * u)); q['rahang'] = Rx(mulut * (1 + .15 * s)); ekor(q, E, amp * 1.3, u); return q
        return f
    def ngaum(u, R): e = np.sin(np.pi * np.clip(u * 1.25, 0, 1)) ** .6; q = {'leher': Rx(-.28 * e), 'kepala': Rx(-.30 * e) @ Ry(.05 * np.sin(u * 60) * e), 'rahang': Rx(.62 * e), 'dada': Rx(-.10 * e)}; ekor(q, E, .12, u * 1.5); return q
    def diam(u, R): q = {'leher': Ry(.28 * np.sin(TAU * u)), 'kepala': Ry(.2 * np.sin(TAU * u - .6)) @ Rx(.04 * np.sin(TAU * 2 * u)), 'dada': Rx(.015 * np.sin(TAU * 2 * u)), 'rahang': Rx(.08 + .05 * np.sin(TAU * 2 * u))}; ekor(q, E, .14, u); return q
    def mati(u, R): e = u * u * (3 - 2 * u); q = {'pinggul': Rz(1.45 * e), 'gerak': (0, -2.85 * e, 0), 'leher': Rx(.22 * e), 'kepala': Rx(.2 * e), 'rahang': Rx(.35 * e), 'pahaL': Rx(-.35 * e), 'pahaR': Rx(.3 * e), 'betisR': Rx(.4 * e)}; return q
    siap(m, R, {'jalan': (24, 1, gait(2.7, .7, .10, .02, .62, .06)), 'lari': (12, 1, gait(3.4, 1.0, .12, .10, .45, .10, .22)), 'ngaum': (36, 0, ngaum), 'diam': (60, 1, diam), 'mati': (18, 0, mati)}, [0x5a4a32, 0xa8946a], 5.6)
@daftar
def brakio():
    m = M('brakio', ((-1.9, -.05, -10.5), (1.9, 12.6, 7.4)), .075)
    m.loft([(6.0, 2.6, 1.0, 1.25), (5.3, 1.0, 1.45, 1.6), (4.8, -1.0, 1.42, 1.5), (4.5, -2.6, 1.05, 1.2), (4.1, -4.2, .6, .72), (3.4, -6.4, .34, .4), (2.7, -8.4, .17, .2), (2.3, -10.2, .05, .06)], .3)
    m.loft([(6.0, 2.6, 1.0, 1.25), (7.4, 3.7, .62, .74), (9.0, 4.6, .44, .52), (10.6, 5.2, .36, .42), (11.6, 5.6, .32, .36)], .5)
    m.loft([(11.65, 5.6, .34, .36), (11.75, 6.1, .33, .33), (11.5, 6.6, .27, .20), (11.45, 6.95, .23, .15)], .2); m.bulat((0, 12.02, 6.1), (.2, .28, .32), .2); m.loft([(11.38, 5.8, .24, .12), (11.22, 6.4, .22, .10), (11.2, 6.85, .17, .08)], .06)
    m.kap((1.0, 5.2, 2.0), (1.12, 3.0, 2.15), .82, .48, .4, .8); m.kap((1.12, 3.0, 2.15), (1.12, .5, 2.0), .44, .34, .2); m.kap((1.12, .45, 2.0), (1.12, .2, 2.15), .40, .42, .12)
    m.kap((.95, 4.5, -2.0), (1.05, 2.5, -1.7), .9, .5, .4, .8); m.kap((1.05, 2.5, -1.7), (1.05, .5, -2.05), .46, .34, .2); m.kap((1.05, .45, -2.0), (1.05, .2, -1.85), .40, .43, .12)
    for z in (2.0, -2.0):
        for dx in (-.22, .05, .3): m.kon((1.1 + dx, .16, z + .5), (1.1 + dx, .04, z + .68), .11, 2, m=2)
    m.mata((.31, 11.88, 6.12), .06, 'kepala'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('pinggul', None, (0, 4.6, -2), (0, 4.8, -.6), 1.5).t('dada', 'pinggul', (0, 5.1, .2), (0, 5.9, 2.4), 1.5).t('leher0', 'dada', (0, 6.3, 2.9), (0, 8.2, 4.1)).t('leher1', 'leher0', (0, 8.2, 4.1), (0, 10, 5.0)).t('leher2', 'leher1', (0, 10, 5.0), (0, 11.4, 5.5)).t('kepala', 'leher2', (0, 11.6, 5.65), (0, 11.5, 6.9))
    P = [(4.3, -3.6), (3.7, -5.4), (3.0, -7.4), (2.3, -10.2)]
    for i in range(3): R.t(f'ekor{i}', f'ekor{i-1}' if i else 'pinggul', (0, *P[i]), (0, *P[i + 1]))
    R.pasang([('depA', 'dada', (1.0, 5.0, 2.0), (1.12, 3.0, 2.15), 1.0), ('depB', 'depA', (1.12, 3.0, 2.15), (1.12, .7, 2.0), .8), ('depC', 'depB', (1.12, .7, 2.0), (1.12, .1, 2.4), .7), ('belA', 'pinggul', (.95, 4.3, -2.0), (1.05, 2.5, -1.7), 1.0), ('belB', 'belA', (1.05, 2.5, -1.7), (1.05, .7, -2.05), .8), ('belC', 'belB', (1.05, .7, -2.05), (1.05, .1, -1.6), .7)])
    E = [f'ekor{i}' for i in range(3)]
    def gait(st, a, bob):
        def f(u, R):
            q = {'gerak': np.array([0, bob * np.sin(2 * TAU * u) - bob, 0])}
            for sd, o in (('L', 0), ('R', .5)): kaki(q, R, sd, u + o + .22, st, a, ('depA', 'depB', 'depC'), q['gerak'], 0, .7); kaki(q, R, sd, u + o, st, a, ('belA', 'belB', 'belC'), q['gerak'], 0, .7)
            s = np.sin(TAU * u); q['leher0'] = Rx(.05 * np.sin(2 * TAU * u)) @ Rz(.03 * s); q['leher1'] = Rz(.04 * np.sin(TAU * u - .5)); q['kepala'] = Rx(-.05 * np.sin(2 * TAU * u)); ekor(q, E, .12, u); return q
        return f
    def diam(u, R): q = {'leher0': Rx(.18 + .10 * np.sin(TAU * u)) @ Rz(.10 * np.sin(TAU * u)), 'leher1': Rx(.10 * np.sin(TAU * u - .6)), 'leher2': Rx(-.12), 'kepala': Rx(.06 * np.sin(TAU * 3 * u)) @ Ry(.2 * np.sin(TAU * u))}; ekor(q, E, .16, u); return q
    def mati(u, R): e = u * u * (3 - 2 * u); return {'pinggul': Rz(1.4 * e), 'gerak': (0, -3.2 * e, 0), 'leher0': Rx(.75 * e), 'leher1': Rx(.4 * e)}
    siap(m, R, {'jalan': (45, 1, gait(2.4, .5, .05)), 'lari': (24, 1, gait(3.4, .8, .09)), 'diam': (90, 1, diam), 'mati': (26, 0, mati)}, [0x6a6f66, 0xb3ad98], 12)
@daftar
def trike():
    m = M('trike', ((-1.35, -.05, -4.3), (1.35, 3.9, 4.6)), .042)
    m.loft([(1.95, 1.9, .72, .78), (2.05, .6, 1.02, 1.05), (2.05, -.7, 1.0, 1.0), (1.85, -1.8, .68, .75), (1.4, -2.9, .3, .36), (1.0, -4.1, .06, .08)], .2)
    m.loft([(1.95, 1.9, .72, .78), (1.95, 2.6, .55, .62), (1.85, 3.2, .44, .48), (1.55, 3.75, .28, .33), (1.3, 4.15, .12, .2)], .2); m.kap((0, 1.36, 3.0), (0, 1.12, 3.95), .22, .14, .1)
    pl = m.bulat((0, 2.75, 2.3), (1.22, 1.12, .16), ambil=True); a = m.Z - 2.3 + (m.Y - 2.2) * .55; q = np.sqrt((m.X / 1.2) ** 2 + ((m.Y - 2.55) / 1.15) ** 2); pl = np.maximum((q - 1) * 1.1, np.abs(a + .16 * q * q) - (.13 - .05 * np.clip(q, 0, 1))); m.u(pl, .14)
    for i in range(15): w = (i / 14 - .5) * 3.9; m.kon((1.16 * np.sin(w), 2.55 + 1.12 * np.cos(w), 2.3 - (.35 + 1.12 * np.cos(w)) * .55 - .16), (1.32 * np.sin(w), 2.55 + 1.29 * np.cos(w), 2.3 - (.35 + 1.29 * np.cos(w)) * .55 - .18), .10, 2, cermin=False, tl='kepala', m=3)
    m.kon((.3, 2.25, 2.95), (.52, 2.95, 4.15), .115, 2, (.05, .14, 0), tl='kepala', n=12, m=9); m.kon((0, 1.78, 3.72), (0, 2.22, 3.98), .09, 2, cermin=False, tl='kepala', n=10); m.mata((.395, 2.02, 3.12), .045, 'kepala')
    m.kap((.72, 1.9, 1.35), (.86, 1.05, 1.15), .42, .25, .2, .8); m.kap((.86, 1.05, 1.15), (.84, .3, 1.35), .23, .17, .1); m.kap((.84, .22, 1.35), (.84, .12, 1.5), .19, .19, .08); m.kap((.7, 1.9, -1.0), (.8, 1.1, -.62), .55, .3, .25, .75); m.kap((.8, 1.1, -.62), (.8, .3, -1.1), .27, .17, .1); m.kap((.8, .22, -1.05), (.8, .12, -.9), .19, .2, .08)
    for z in (1.5, -.9):
        for dx in (-.12, .02, .15): m.kon((.82 + dx, .1, z + .16), (.82 + dx, .03, z + .28), .05, 2, m=2, n=6)
    m.mulut = lambda V, N: np.where((V[:, 2] > 3.85) & (np.abs(V[:, 0]) < .3), 2, 0)
    R = Rangka().t('pinggul', None, (0, 2, -1), (0, 2.05, -.2), 1.4).t('dada', 'pinggul', (0, 2.05, .2), (0, 2, 1.7), 1.4).t('kepala', 'dada', (0, 2.0, 2.15), (0, 1.6, 4.0), 1.5).t('ekor0', 'pinggul', (0, 1.8, -1.9), (0, 1.4, -2.9)).t('ekor1', 'ekor0', (0, 1.4, -2.9), (0, 1, -4.1))
    R.pasang([('depA', 'dada', (.72, 1.85, 1.35), (.86, 1.05, 1.15), .8), ('depB', 'depA', (.86, 1.05, 1.15), (.84, .32, 1.35), .6), ('depC', 'depB', (.84, .32, 1.35), (.84, .05, 1.65), .6), ('belA', 'pinggul', (.7, 1.85, -1.0), (.8, 1.1, -.62), .9), ('belB', 'belA', (.8, 1.1, -.62), (.8, .32, -1.1), .6), ('belC', 'belB', (.8, .32, -1.1), (.8, .05, -.75), .6)])
    def gait(st, a, bob, pj):
        def f(u, R):
            q = {'gerak': np.array([0, bob * np.sin(2 * TAU * u) - bob, 0])}
            for sd, o in (('L', 0), ('R', .5)): kaki(q, R, sd, u + o + .27, st, a, ('depA', 'depB', 'depC'), q['gerak'], 0, pj); kaki(q, R, sd, u + o, st, a, ('belA', 'belB', 'belC'), q['gerak'], 0, pj)
            s = np.sin(TAU * u); q['kepala'] = Rx(.05 * np.sin(2 * TAU * u)) @ Ry(.05 * s); ekor(q, ['ekor0', 'ekor1'], .2, u); return q
        return f
    def diam(u, R): s = np.sin(TAU * u); q = {'kepala': Rx(.24 + .10 * s) @ Ry(.16 * np.sin(TAU * u + 1))}; ekor(q, ['ekor0', 'ekor1'], .2, u); return q
    def mati(u, R): e = u * u * (3 - 2 * u); return {'pinggul': Rz(1.35 * e), 'gerak': (0, -1.05 * e, 0), 'kepala': Rx(.2 * e)}
    siap(m, R, {'jalan': (24, 1, gait(1.15, .28, .03, .66)), 'lari': (12, 1, gait(1.7, .45, .07, .5)), 'diam': (75, 1, diam), 'mati': (16, 0, mati)}, [0x6b5a3e, 0xb59c74], 3)
@daftar
def raptor():
    m = M('raptor', ((-.42, -.02, -2.1), (.42, 1.75, 1.45)), .0155)
    m.loft([(1.12, .55, .13, .17), (1.05, .25, .19, .235), (1.0, -.1, .19, .22), (1.0, -.4, .13, .15), (1.03, -.9, .06, .07), (1.06, -1.5, .035, .04), (1.08, -2.05, .015, .015)], .05); m.loft([(1.12, .55, .13, .17), (1.3, .72, .085, .11), (1.45, .84, .075, .09)], .08)
    m.loft([(1.48, .86, .085, .085), (1.49, 1.0, .075, .07), (1.455, 1.18, .045, .045), (1.43, 1.32, .028, .03)], .04); m.loft([(1.42, .9, .065, .035), (1.375, 1.1, .045, .026), (1.365, 1.28, .026, .018)], .012); m.bulat((.055, 1.55, .99), (.03, .02, .06), .02)
    m.kap((.13, 1.0, -.05), (.17, .72, .14), .135, .085, .06, .75); m.kap((.17, .72, .14), (.17, .38, -.12), .075, .033, .03); m.kap((.17, .38, -.12), (.17, .1, -.02), .034, .028, .02)
    for dx, z1 in ((-.02, .14), (.045, .13)): m.kap((.17 + dx * .3, .06, -.02), (.17 + dx, .025, z1), .028, .018, .015); m.kon((.17 + dx, .03, z1), (.17 + dx, .008, z1 + .06), .013, 2, m=3, n=6)
    m.kon((.135, .09, .03), (.13, .1, .13), .018, 2, (0, -.04, 0), m=5, n=7)
    m.kap((.12, 1.02, .42), (.17, .85, .34), .045, .03, .04); m.kap((.17, .85, .34), (.16, .8, .55), .028, .02, .015); m.kap((.16, .8, .55), (.16, .73, .64), .02, .014, .01)
    for d in (-.012, .012): m.kon((.16 + d, .74, .64), (.16 + d, .66, .68), .009, 2, m=3, n=6)
    for i in range(8): z = 1.05 + i * .035; r = np.interp(z, [1, 1.3], [.055, .024]); m.kon((r, np.interp(z, [1, 1.3], [1.44, 1.412]), z), (r, np.interp(z, [1, 1.3], [1.44, 1.412]) - .032, z - .008), .007, 2, tl='kepala', m=2, n=5)
    m.mata((.072, 1.515, .99), .0165, 'kepala'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('pinggul', None, (0, 1.02, -.1), (0, 1.02, -.3), 1.3).t('dada', 'pinggul', (0, 1.03, .1), (0, 1.1, .5), 1.3).t('leher', 'dada', (0, 1.17, .6), (0, 1.42, .82)).t('kepala', 'leher', (0, 1.46, .86), (0, 1.45, 1.3)).t('rahang', 'kepala', (0, 1.42, .9), (0, 1.36, 1.28), .6)
    for i, (a, b) in enumerate(((-.45, -.8), (-.8, -1.2), (-1.2, -2.05))): R.t(f'ekor{i}', f'ekor{i-1}' if i else 'pinggul', (0, 1.0 + i * .03, a), (0, 1.04 + i * .02, b))
    R.pasang([('paha', 'pinggul', (.13, 1.0, -.05), (.17, .72, .14), 1.2), ('betis', 'paha', (.17, .72, .14), (.17, .38, -.12), .8), ('tapak', 'betis', (.17, .38, -.12), (.17, .03, .1), .7), ('lengan', 'dada', (.12, 1.02, .42), (.16, .78, .6), .5)]); N = ('paha', 'betis', 'tapak'); E = [f'ekor{i}' for i in range(3)]
    def gait(st, a, cond, pj, bob, mlt):
        def f(u, R):
            q = {'gerak': np.array([0, bob * np.sin(2 * TAU * u) - bob * .6, 0]), 'pinggul': Rx(cond)}
            for sd, o in (('L', 0), ('R', .5)): kaki(q, R, sd, u + o, st, a, N, q['gerak'], cond, pj)
            s = np.sin(TAU * u); q['leher'] = Rx(-cond * .4 + .07 * np.sin(2 * TAU * u)); q['kepala'] = Rx(-cond * .6 - .07 * np.sin(2 * TAU * u)); q['rahang'] = Rx(mlt); q['dada'] = Ry(.08 * s); ekor(q, E, .13, u); return q
        return f
    def diam(u, R): q = {'leher': Ry(.35 * np.sin(TAU * u)), 'kepala': Ry(.3 * np.sign(np.sin(TAU * u * 2)) * min(1, abs(np.sin(TAU * u * 2)) * 3)), 'rahang': Rx(.1 + .1 * max(0, np.sin(TAU * 3 * u)))}; ekor(q, E, .2, u); return q
    def mati(u, R): e = u * u * (3 - 2 * u); return {'pinggul': Rz(1.5 * e), 'gerak': (0, -.84 * e, 0), 'leher': Rx(.3 * e), 'rahang': Rx(.3 * e), 'pahaL': Rx(.3 * e)}
    siap(m, R, {'jalan': (14, 1, gait(.62, .16, .0, .6, .015, .05)), 'lari': (9, 1, gait(1.25, .34, .16, .36, .05, .25)), 'diam': (75, 1, diam), 'mati': (12, 0, mati)}, [0x4f5238, 0xb79a5c], 1.6)
@daftar
def ptera():
    m = M('ptera', ((-3.9, -.45, -.95), (3.9, .75, 1.65)), .024)
    m.loft([(0, .3, .17, .19), (-.02, 0, .2, .2), (-.03, -.4, .1, .11), (-.03, -.62, .04, .05)], .06); m.loft([(0, .3, .17, .19), (.14, .55, .08, .09), (.2, .75, .09, .1)], .08); m.loft([(.21, .78, .095, .1), (.19, 1.0, .05, .055), (.13, 1.55, .014, .02)], .05); m.loft([(.21, .75, .035, .06), (.4, .42, .022, .07), (.5, .12, .012, .03)], .05)
    m.kap((.14, .05, .2), (.75, .1, .28), .075, .05, .06); m.kap((.75, .1, .28), (1.45, .06, .5), .045, .036, .03); m.kap((1.45, .06, .5), (2.5, .03, .12), .034, .024, .02); m.kap((2.5, .03, .12), (3.75, 0, -.55), .024, .013, .02)
    # membran nipis
    x = m.AX; zd = np.interp(x, [0, .14, .75, 1.45, 2.5, 3.75], [.2, .2, .28, .5, .12, -.55]); zb = np.interp(x, [0, .2, .9, 1.8, 2.8, 3.75], [-.45, -.5, -.42, -.38, -.52, -.62]); y = np.interp(x, [0, .75, 1.45, 3.75], [.03, .1, .06, 0]) - .04 * np.sin(np.clip((zd - m.Z) / (zd - zb + 1e-3), 0, 1) * np.pi); d = np.maximum(np.maximum(m.Z - zd, zb - m.Z), np.maximum(np.abs(m.Y - y) - .021, x - 3.76)); m.u(d, .02)
    m.kap((.1, -.08, -.4), (.16, -.2, -.75), .045, .025, .04); m.mata((.088, .235, .83), .018, 'kepala'); m.mulut = lambda V, N: np.where((V[:, 2] > 1.0), 2, 0)
    R = Rangka().t('badan', None, (0, 0, 0), (0, 0, .3), 1.2).t('leher', 'badan', (0, .05, .4), (0, .2, .75)).t('kepala', 'leher', (0, .2, .78), (0, .15, 1.5)).pasang([('sayA', 'badan', (.16, .05, .2), (.75, .06, 0), 1), ('sayB', 'sayA', (.75, .1, .2), (1.5, .06, .1), 1), ('sayC', 'sayB', (1.5, .06, .2), (3.7, 0, -.4), 1), ('kakiB', 'badan', (.1, -.08, -.4), (.16, -.2, -.75), .5)])
    def terbang(amp, asas=.12):
        def f(u, R):
            s, c = np.sin(TAU * u), np.sin(TAU * u - .9); q = {'gerak': (0, -.14 * s * amp, 0), 'kepala': Rx(-.03 * s)}
            for sd, k in (('L', 1), ('R', -1)): q['sayA' + sd] = Rz(k * (asas + amp * .55 * s)); q['sayB' + sd] = Rz(k * (amp * .30 * c - .05)); q['sayC' + sd] = Rz(k * (amp * .45 * np.sin(TAU * u - 1.6) - .10)); q['kakiB' + sd] = Rx(.1)
            return q
        return f
    siap(m, R, {'jalan': (24, 1, terbang(1.)), 'lari': (12, 1, terbang(1.25)), 'diam': (60, 1, terbang(.10, .16)), 'mati': (12, 0, lambda u, R: {'sayAL': Rz(.8 * u), 'sayAR': Rz(-.8 * u), 'badan': Rx(.8 * u)})}, [0x6e4a30, 0xc7a071], .6)
# ---------- laut ----------
def renangan(m, R, L, warna, tinggi, amp=.26, paksi='y', n=(30, 15), tambahan=None):
    def f(a, k):
        def g(u, R): q = {}; ekor(q, L, a, u, paksi, .13); q[L[0]] = q[L[0]]; q[R.n[0]] = (Ry if paksi == 'y' else Rx)(-a * .22 * np.sin(TAU * (u + .1))); tambahan and tambahan(q, u, k); return q
        return g
    siap(m, R, {'jalan': (n[0], 1, f(amp, 1)), 'lari': (n[1], 1, f(amp * 1.5, 1.6))}, warna, tinggi)
@daftar
def jerung():
    m = M('jerung', ((-1.15, -1.25, -2.75), (1.15, 1.25, 2.55)), .024); m.loft([(.06, 2.42, .05, .06), (.04, 2.1, .24, .2), (0, 1.5, .42, .42), (0, .5, .52, .58), (0, -.6, .38, .44), (.02, -1.5, .17, .2), (.05, -2.1, .09, .09)], .08)
    m.sirip(((0, .45, .62), (0, .4, -.2)), ((0, 1.12, -.22), (0, 1.12, -.42)), .05); m.sirip(((0, .12, -1.98), (0, .02, -2.25)), ((0, 1.02, -2.62), (0, 1.05, -2.74)), .045); m.sirip(((0, .06, -2.0), (0, .06, -2.25)), ((0, -.62, -2.4), (0, -.64, -2.5)), .04); m.sirip(((.38, -.22, .85), (.34, -.22, .3)), ((1.1, -.52, .05), (1.1, -.52, -.12)), .045, tengah=False); m.sirip(((.15, -.3, -.95), (.12, -.3, -1.2)), ((.36, -.46, -1.25), (.36, -.46, -1.36)), .03, tengah=False); m.sirip(((0, .2, -1.35), (0, .18, -1.55)), ((0, .36, -1.6), (0, .36, -1.66)), .03)
    mul = m.bulat((0, -.27, 1.82), (.30, .10, .30), ambil=True); m.tolak(mul, .03)
    for i in range(9): w = i / 8 * np.pi - np.pi / 2; m.kon((.27 * np.sin(w), -.19, 1.82 + .27 * np.cos(w)), (.255 * np.sin(w), -.27, 1.81 + .25 * np.cos(w)), .022, 2, cermin=False, tl='kepala', m=2, n=5); m.kon((.24 * np.sin(w), -.33, 1.78 + .24 * np.cos(w)), (.235 * np.sin(w), -.27, 1.78 + .235 * np.cos(w)), .018, 2, cermin=False, tl='kepala', m=2, n=5)
    m.mata((.335, .07, 1.86), .032, 'kepala'); m.mulut = lambda V, N: np.where((np.hypot(V[:, 0] / .30, (V[:, 2] - 1.82) / .30) < 1.02) & (V[:, 1] < -.1) & (V[:, 1] > -.34), 3, 0)
    R = Rangka().t('kepala', None, (0, 0, .9), (0, 0, 2.3), 1.3).t('b0', 'kepala', (0, 0, .5), (0, 0, -.4), 1.2).t('b1', 'b0', (0, 0, -.4), (0, 0, -1.2)).t('b2', 'b1', (0, 0, -1.2), (0, .02, -1.95)).t('ekr', 'b2', (0, .03, -1.95), (0, .3, -2.6)).pasang([('sirip', 'kepala', (.38, -.22, .6), (1.1, -.5, 0), .5)])
    renangan(m, R, ['b0', 'b1', 'b2', 'ekr'], [0x4d5a66, 0xdfe4e6], 1, .24)
@daftar
def mosa():
    m = M('mosa', ((-2.6, -1.7, -8.2), (2.6, 1.6, 6.5)), .062); m.loft([(.1, 3.6, .55, .55), (0, 2.2, .85, .9), (0, .4, 1.05, 1.12), (0, -1.6, .85, .95), (0, -3.6, .5, .62), (0, -5.6, .26, .42), (0, -7.9, .07, .16)], .2); m.loft([(.14, 3.6, .55, .52), (.24, 4.4, .56, .40), (.16, 5.2, .37, .26), (.08, 6.25, .15, .14)], .15); m.loft([(-.22, 3.9, .46, .2), (-.36, 5.0, .32, .15), (-.34, 6.1, .13, .1)], .05)
    m.sirip(((0, .2, -5.4), (0, .1, -7.6)), ((0, 1.15, -6.9), (0, 1.0, -7.8)), .09); m.sirip(((0, -.1, -5.8), (0, -.05, -7.8)), ((0, -.9, -7.5), (0, -.8, -8.05)), .08); m.sirip(((.72, -.45, 2.7), (.7, -.5, 1.6)), ((2.4, -1.25, 1.2), (2.35, -1.25, .65)), .13, tengah=False); m.sirip(((.6, -.4, -1.7), (.5, -.45, -2.5)), ((1.75, -1.0, -2.8), (1.7, -1.0, -3.2)), .11, tengah=False)
    for i in range(15): z = 4.4 + i * .125; r = np.interp(z, [4.4, 5.2, 6.2], [.46, .33, .13]); y = np.interp(z, [4.4, 5.2, 6.2], [-.06, -.05, -.03]); m.kon((r, y, z), (r * .98, y - .2, z - .03), .045, 2, tl='kepala', m=3, n=6); m.kon((r * .82, y - .33, z + .05), (r * .82, y - .17, z + .03), .038, 2, tl='rahang', m=3, n=6)
    m.mata((.47, .40, 4.55), .07, 'kepala'); m.mulut = lambda V, N: np.where((V[:, 2] > 4.2) & (V[:, 1] < 0) & (V[:, 1] > -.3) & (np.abs(V[:, 0]) < np.interp(V[:, 2], [4.2, 6.2], [.42, .1])), 3, 0)
    R = Rangka().t('dada', None, (0, 0, 2.0), (0, 0, 3.2), 1.3).t('kepala', 'dada', (0, .1, 3.6), (0, .15, 6.2), 1.1).t('rahang', 'kepala', (0, -.1, 3.9), (0, -.38, 6.1), .55)
    P = [1.4, -.4, -2.2, -4.0, -5.8, -8]
    for i in range(5): R.t(f'b{i}', f'b{i-1}' if i else 'dada', (0, 0, P[i]), (0, 0, P[i + 1]))
    R.pasang([('sirD', 'dada', (.72, -.45, 2.2), (2.4, -1.25, .9), .5), ('sirB', 'b1', (.55, -.42, -2.0), (1.7, -1, -3), .5)])
    def t(q, u, k):
        s = np.sin(TAU * u); q['rahang'] = Rx(.10 * k + .05 * s)
        for sd, e in (('L', 1), ('R', -1)): q['sirD' + sd] = Rz(e * .22 * np.sin(TAU * u)) @ Rx(.2 * np.cos(TAU * u)); q['sirB' + sd] = Rz(e * .18 * np.sin(TAU * u - 1))
    renangan(m, R, [f'b{i}' for i in range(5)], [0x24404a, 0xb9c4b8], 2, .20, n=(45, 24), tambahan=t)
@daftar
def plesio():
    m = M('plesio', ((-3.3, -1.1, -4.4), (3.3, 2.1, 7.2)), .055); m.loft([(.1, 1.9, .5, .5), (0, .7, 1.0, .8), (0, -.8, 1.05, .82), (0, -2.2, .55, .5), (0, -3.4, .2, .2), (0, -4.3, .04, .05)], .2); m.loft([(.1, 1.9, .5, .5), (.35, 3.0, .27, .29), (.8, 4.2, .2, .21), (1.3, 5.3, .17, .18), (1.62, 6.1, .16, .17)], .3); m.loft([(1.66, 6.1, .19, .18), (1.68, 6.5, .19, .15), (1.6, 7.05, .09, .08)], .1); m.loft([(1.52, 6.25, .15, .07), (1.46, 6.95, .08, .05)], .03)
    m.sirip(((.75, -.25, 1.4), (.75, -.3, .5)), ((3.1, -.7, .1), (3.05, -.7, -.35)), .13, tengah=False); m.sirip(((.7, -.25, -1.2), (.65, -.3, -2.0)), ((2.75, -.65, -2.4), (2.7, -.65, -2.8)), .12, tengah=False)
    for i in range(8): z = 6.42 + i * .08; r = np.interp(z, [6.4, 7.0], [.17, .08]); m.kon((r, 1.57, z), (r * 1.1, 1.44, z + .03), .02, 2, tl='kepala', m=2, n=5)
    m.mata((.165, 1.76, 6.46), .034, 'kepala'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('badan', None, (0, 0, 0), (0, 0, 1.2), 1.5).t('l0', 'badan', (0, .1, 1.9), (0, .4, 3.1)).t('l1', 'l0', (0, .4, 3.1), (0, .85, 4.3)).t('l2', 'l1', (0, .85, 4.3), (0, 1.35, 5.4)).t('kepala', 'l2', (0, 1.6, 6.05), (0, 1.6, 7)).t('e0', 'badan', (0, 0, -1.8), (0, 0, -3)).t('e1', 'e0', (0, 0, -3), (0, 0, -4.3)).pasang([('sirD', 'badan', (.75, -.27, .95), (1.9, -.5, .4), .7), ('sirE', 'sirD', (1.9, -.5, .4), (3.05, -.7, -.1), .7), ('sirB', 'badan', (.68, -.27, -1.6), (1.6, -.45, -2.1), .7), ('sirC', 'sirB', (1.6, -.45, -2.1), (2.7, -.65, -2.6), .7)])
    def gg(k):
        def f(u, R):
            s = np.sin(TAU * u); q = {'gerak': (0, -.08 * s * k, 0), 'l0': Ry(.10 * np.sin(TAU * u)) , 'l1': Ry(.10 * np.sin(TAU * u - .8)), 'l2': Ry(.10 * np.sin(TAU * u - 1.6)) @ Rx(.05), 'kepala': Ry(-.2 * np.sin(TAU * u - 1))}; ekor(q, ['e0', 'e1'], .12, u)
            for sd, e in (('L', 1), ('R', -1)): q['sirD' + sd] = Rz(e * .42 * k * s) @ Rx(-.3 * np.cos(TAU * u)); q['sirE' + sd] = Rz(e * .3 * k * np.sin(TAU * u - .8)); q['sirB' + sd] = Rz(-e * .38 * k * s) @ Rx(.3 * np.cos(TAU * u)); q['sirC' + sd] = Rz(-e * .28 * k * np.sin(TAU * u - .8))
            return q
        return f
    siap(m, R, {'jalan': (45, 1, gg(1)), 'lari': (24, 1, gg(1.35))}, [0x4b5b4c, 0xc9c3a4], 2)
@daftar
def badakair():
    m = M('badakair', ((-.95, -.02, -2.5), (.95, 1.75, 2.6)), .021); m.loft([(.98, .9, .55, .56), (.92, .1, .72, .66), (.92, -.9, .7, .66), (1.0, -1.6, .42, .46)], .15); m.loft([(1.02, .9, .55, .56), (1.12, 1.3, .42, .44), (1.1, 1.65, .33, .33), (.98, 2.0, .36, .29), (.95, 2.12, .35, .25)], .15); m.loft([(.82, 1.35, .3, .2), (.72, 2.08, .3, .13)], .04)
    m.bulat((.17, 1.27, 2.12), (.07, .06, .1), .05); m.bulat((.22, 1.45, 1.5), (.075, .085, .09), .05); m.kap((.27, 1.48, 1.2), (.35, 1.62, 1.16), .06, .035, .04, .6); m.kap((0, 1.12, -1.95), (0, .85, -1.98), .05, .06, .05)
    for z, a in ((.75, 'd'), (-1.15, 'b')): m.kap((.42, .7, z), (.45, .32, z), .27, .175, .15); m.kap((.45, .3, z), (.45, .08, z + .02), .165, .155, .06)
    for z in (.75, -1.15):
        for dx in (-.09, 0, .09): m.kon((.45 + dx, .05, z + .16), (.45 + dx, .02, z + .21), .03, 2, m=2, n=5)
    m.mata((.275, 1.475, 1.53), .03, 'kepala'); m.kon((.2, .84, 2.1), (.21, .98, 2.16), .028, 2, tl='rahang', m=3, n=7); m.mulut = lambda V, N: np.where((V[:, 2] > 1.6) & (V[:, 1] < .86) & (V[:, 1] > .76) & (np.abs(V[:, 0]) < .3), 3, 0)
    R = Rangka().t('badan', None, (0, .95, -.3), (0, .95, .6), 1.6).t('kepala', 'badan', (0, 1.05, 1.1), (0, 1.1, 2.1), 1.3).t('rahang', 'kepala', (0, .9, 1.25), (0, .72, 2.1), .6).pasang([('depA', 'badan', (.42, .75, .75), (.45, .5, .72), .6), ('depB', 'depA', (.45, .5, .72), (.45, .2, .75), .6), ('depC', 'depB', (.45, .2, .75), (.45, .04, .95), .5), ('belA', 'badan', (.42, .75, -1.15), (.45, .5, -1.1), .6), ('belB', 'belA', (.45, .5, -1.1), (.45, .2, -1.15), .6), ('belC', 'belB', (.45, .2, -1.15), (.45, .04, -.95), .5)])
    def gait(st, a, bob, pj):
        def f(u, R):
            q = {'gerak': np.array([0, bob * np.sin(2 * TAU * u) - bob, 0])}
            for sd, o in (('L', 0), ('R', .5)): kaki(q, R, sd, u + o + .3, st, a, ('depA', 'depB', 'depC'), q['gerak'], 0, pj); kaki(q, R, sd, u + o, st, a, ('belA', 'belB', 'belC'), q['gerak'], 0, pj)
            q['kepala'] = Rx(.05 * np.sin(2 * TAU * u)); return q
        return f
    def diam(u, R): e = max(0, np.sin(TAU * u)) ** 3; return {'kepala': Rx(-.35 * e), 'rahang': Rx(.75 * e)}
    siap(m, R, {'jalan': (20, 1, gait(.5, .14, .015, .62)), 'lari': (11, 1, gait(.75, .2, .03, .5)), 'diam': (105, 1, diam)}, [0x5a4a48, 0xa8807a], 1.5)
@daftar
def lumba():
    m = M('lumba', ((-.62, -.5, -1.35), (.62, .62, 1.35)), .0125); m.loft([(0, .75, .19, .2), (0, .3, .235, .26), (0, -.2, .2, .23), (0, -.75, .09, .11), (0, -1.12, .035, .045)], .05); m.loft([(0, .75, .19, .2), (-.01, .95, .14, .15), (-.05, 1.08, .06, .055), (-.06, 1.3, .035, .028)], .06); m.sirip(((0, .22, .15), (0, .2, -.2)), ((0, .48, -.18), (0, .48, -.25)), .02); m.sirip(((.16, -.1, .52), (.15, -.1, .32)), ((.48, -.28, .18), (.48, -.28, .1)), .02, tengah=False); m.sirip(((0.0, 0, -1.0), (0.0, 0, -1.16)), ((.38, 0, -1.22), (.38, 0, -1.29)), .02, tengah=False); m.mata((.155, .0, .9), .014, 'kepala'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('kepala', None, (0, 0, .4), (0, 0, 1.2), 1.2).t('b0', 'kepala', (0, 0, .15), (0, 0, -.3)).t('b1', 'b0', (0, 0, -.3), (0, 0, -.7)).t('b2', 'b1', (0, 0, -.7), (0, 0, -1.02)).t('ekr', 'b2', (0, 0, -1.02), (0, 0, -1.25)).pasang([('sirip', 'kepala', (.16, -.1, .42), (.48, -.28, .14), .5)]); renangan(m, R, ['b0', 'b1', 'b2', 'ekr'], [0x46586a, 0xe3e8ea], .5, .26, 'x', (20, 11))
@daftar
def paus():
    m = M('paus', ((-3.6, -2.2, -8.6), (3.6, 1.9, 7.2)), .07); m.loft([(-.2, 6.9, .5, .3), (-.1, 5.4, 1.2, .95), (-.15, 3, 1.62, 1.6), (0, .2, 1.5, 1.6), (.1, -3, .95, 1.1), (.15, -5.6, .4, .55), (.15, -7.4, .16, .2)], .3); m.sirip(((0, 1.0, -2.9), (0, .9, -4)), ((0, 1.65, -3.9), (0, 1.65, -4.2)), .09); m.sirip(((1.2, -.8, 3.3), (1.1, -.85, 2.3)), ((3.5, -1.8, 1.4), (3.45, -1.8, .9)), .13, tengah=False); m.sirip(((0, .15, -6.9), (0, .15, -7.8)), ((2.3, .15, -8.0), (2.3, .15, -8.45)), .11, tengah=False); m.mata((1.22, -.28, 4.7), .07, 'kepala'); m.mulut = lambda V, N: np.where((V[:, 1] < -.35) & (V[:, 2] > .2) & (N[:, 1] < .1), 5, 0)
    R = Rangka().t('kepala', None, (0, 0, 2), (0, 0, 6), 1.3).t('b0', 'kepala', (0, 0, 1.4), (0, 0, -1.2), 1.2).t('b1', 'b0', (0, 0, -1.2), (0, .1, -3.8)).t('b2', 'b1', (0, .1, -3.8), (0, .15, -6.4)).t('ekr', 'b2', (0, .15, -6.7), (0, .15, -8.3)).pasang([('sirip', 'kepala', (1.2, -.82, 2.8), (3.5, -1.8, 1.1), .6)]); renangan(m, R, ['b0', 'b1', 'b2', 'ekr'], [0x26323d, 0xb7c0c4], 2, .15, 'x', (75, 40))
@daftar
def pari():
    m = M('pari', ((-2.7, -.35, -3.3), (2.7, .45, 1.5)), .025); m.loft([(0, 1.0, .3, .1), (.03, .3, .5, .24), (0, -.8, .28, .16), (0, -1.3, .07, .06), (0, -3.2, .012, .014)], .1); m.sirip(((.1, 0, .95), (.1, 0, -.95)), ((2.6, .03, -.55), (2.6, .03, -.75)), .13, .15, tengah=False); m.kap((.3, 0, .95), (.36, -.06, 1.35), .07, .035, .06, .5, paksi=0); m.mata((.42, .04, .92), .028, 'badan'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('badan', None, (0, 0, -.2), (0, 0, .7), 1.2).t('ekr', 'badan', (0, 0, -1.2), (0, 0, -3.2)).pasang([('sA', 'badan', (.4, 0, .05), (1.1, 0, -.15), 1), ('sB', 'sA', (1.1, 0, -.15), (1.8, 0, -.4), 1), ('sC', 'sB', (1.8, 0, -.4), (2.6, .02, -.65), 1)])
    def g(k):
        def f(u, R):
            q = {'gerak': (0, -.1 * np.sin(TAU * u) * k, 0), 'ekr': Rx(.08 * np.sin(TAU * u))}
            for sd, e in (('L', 1), ('R', -1)): q['sA' + sd] = Rz(e * .28 * k * np.sin(TAU * u)); q['sB' + sd] = Rz(e * .26 * k * np.sin(TAU * u - .7)); q['sC' + sd] = Rz(e * .3 * k * np.sin(TAU * u - 1.4))
            return q
        return f
    siap(m, R, {'jalan': (45, 1, g(1)), 'lari': (24, 1, g(1.35))}, [0x1e2a36, 0xd8dfe2], .3)
@daftar
def penyu():
    m = M('penyu', ((-.95, -.25, -.62), (.95, .32, .82)), .0105); m.bulat((0, .02, 0), (.40, .20, .5), .03); m.bulat((0, -.06, 0), (.37, .10, .46), .04); m.loft([(.02, .42, .08, .08), (.05, .6, .08, .08), (.05, .7, .065, .06), (.03, .77, .025, .03)], .04); m.sirip(((.28, 0, .36), (.3, 0, .16)), ((.9, -.03, -.05), (.88, -.03, -.17)), .035, tengah=False); m.sirip(((.22, -.02, -.32), (.16, -.02, -.44)), ((.42, -.05, -.55), (.36, -.05, -.6)), .025, tengah=False); m.mata((.062, .08, .69), .012, 'kepala'); m.mulut = lambda V, N: np.where((np.hypot(V[:, 0] / .40, V[:, 2] / .5) < .985) & (V[:, 1] > .0), 4, 0)
    R = Rangka().t('badan', None, (0, 0, -.2), (0, 0, .3), 2).t('kepala', 'badan', (0, .03, .48), (0, .05, .75)).pasang([('sA', 'badan', (.32, 0, .24), (.6, -.01, .1), .8), ('sB', 'sA', (.6, -.01, .1), (.9, -.03, -.1), .8), ('bl', 'badan', (.2, -.02, -.38), (.4, -.05, -.57), .5)])
    def g(k):
        def f(u, R):
            q = {'gerak': (0, -.02 * np.sin(TAU * u) * k, 0), 'kepala': Rx(.06 * np.sin(TAU * u))}
            for sd, e in (('L', 1), ('R', -1)): q['sA' + sd] = Rz(e * .55 * k * np.sin(TAU * u)) @ Ry(e * .2 * np.cos(TAU * u)); q['sB' + sd] = Rz(e * .35 * k * np.sin(TAU * u - .8)); q['bl' + sd] = Ry(e * .2 * np.sin(TAU * u))
            return q
        return f
    siap(m, R, {'jalan': (40, 1, g(1)), 'lari': (20, 1, g(1.2))}, [0x5b6a3a, 0xc9bd84], .3)
@daftar
def ikan():
    m = M('ikan', ((-.09, -.16, -.26), (.09, .16, .24)), .0042); m.loft([(0, .21, .012, .014), (0, .14, .035, .055), (0, .04, .045, .085), (0, -.07, .032, .06), (0, -.15, .014, .022)], .02); m.sirip(((0, .06, .07), (0, .05, -.09)), ((0, .125, 0), (0, .10, -.1)), .008, .01); m.sirip(((0, -.06, .0), (0, -.045, -.09)), ((0, -.11, -.05), (0, -.095, -.1)), .008, .01); m.sirip(((0, .012, -.14), (0, -.012, -.14)), ((0, .10, -.25), (0, -.10, -.25)), .012, .01)
    w = np.maximum(np.maximum(np.abs(m.X) - .0065, np.abs(m.Y) - np.interp(-m.Z, [.14, .25], [.014, .11])), np.maximum(-.25 - m.Z + .03 * (1 - np.abs(m.Y) / .11), m.Z + .13)); m.u(w, .01); m.sirip(((.035, -.02, .08), (.035, -.03, .06)), ((.08, -.045, .02), (.08, -.05, 0)), .007, .006, tengah=False); m.mata((.031, .015, .155), .0085, 'kepala'); m.mulut = lambda V, N: np.zeros(len(V))
    R = Rangka().t('kepala', None, (0, 0, .08), (0, 0, .2), 1.2).t('b0', 'kepala', (0, 0, .03), (0, 0, -.06)).t('b1', 'b0', (0, 0, -.06), (0, 0, -.14)).t('ekr', 'b1', (0, 0, -.14), (0, 0, -.25)); renangan(m, R, ['b0', 'b1', 'ekr'], [0xff8a1f, 0xfff0d0], .2, .34, n=(12, 7))
for n in PILIH or J: J[n]()
