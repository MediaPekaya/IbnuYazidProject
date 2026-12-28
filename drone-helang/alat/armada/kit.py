"""Kit bersama armada: bahagian sepunya (lensa, sensor, skru), penempatan, bilah kipas, sayap dan daftar bahagian setiap model. Unit mm, x kanan, y hadapan, z atas."""
import os, sys, numpy as np, trimesh
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sdf import *
import bentuk as b

def letak(pos=(0, 0, 0), rz=0, ry=0, rx=0, s=1.0, cermin=False):  # darjah; cermin = pantul pada x selepas diletak
    c, d = np.cos, np.sin; a, e, f = np.radians([rx, ry, rz]); X = np.array([[1, 0, 0], [0, c(a), -d(a)], [0, d(a), c(a)]]); Y = np.array([[c(e), 0, d(e)], [0, 1, 0], [-d(e), 0, c(e)]]); Z = np.array([[c(f), -d(f), 0], [d(f), c(f), 0], [0, 0, 1]])
    m = np.eye(4); m[:3, :3] = Z @ Y @ X * s; m[:3, 3] = pos; return np.diag([-1., 1, 1, 1]) @ m if cermin else m
def dua(*a, **k): return [letak(*a, **k), letak(*a, **{**k, 'cermin': True})]  # kanan dan kiri
def arah(A, B, atas=(0, 0, 1), s=1.0):  # rangka: x tempatan sepanjang A ke B
    R = Rangka(A, B, atas); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2] = R.u * s, R.v * s, R.w * s; m[:3, 3] = R.A; return m
def cerminkan(L): return list(L) + [np.diag([-1., 1, 1, 1]) @ m for m in L]
def skala(f, k): return lambda x, y, z: f(x / F(k), y / F(k), z / F(k)) * F(k)
def geser(f, p): return lambda x, y, z: f(x - F(p[0]), y - F(p[1]), z - F(p[2]))
def okt(l, h, w, H, c, r=1.6): a, q = np.abs(l), np.abs(h); return smax(smax(a - w, q - H, r), (a + q) * F(.70711) - (w + H) * F(.70711) + c, r)  # keratan lapan segi
def garis(d, p, lebar=.5, dalam=1.0, k=.5): return tolak(d, smax(np.abs(p) - lebar, -(d + dalam), .3), k)  # garis panel
def ceruk(d, p, dalam=2.0, k=.8): return tolak(d, smax(p, -(d + dalam), .4), k)  # lekuk ikut permukaan
def fius(x, y, z, W, T_, B_, CA, CB, y0, y1, k=6, kubah=.0008, muka=.45, blk=.35):  # badan licin bersegi
    a = np.abs(x); w, t, q, c, e = W(y), T_(y), B_(y), CA(y), CB(y)
    sisi = a - w + .12 * np.abs(z - (t + q) * .5); atas = z + kubah * a * a - t; baw = q - z + kubah * a * a
    d = smax(smax(sisi, (a + z) * .7071 - (w + t - c) * .7071, k * .6), smax(atas, baw, k * .5), k); d = smax(d, (a - z) * .7071 - (w - q - e) * .7071, k * .8)
    return smax(d, np.maximum((y - y1 + muka * np.abs(z - (t + q) * .5) + .2 * a) * .85, (y0 - y + blk * np.abs(z - (t + q) * .5) + .15 * a) * .9), k)

class Model:
    def __init__(s, nama, gp, skala_gimbal=1): s.nama = nama; s.gp = gp; s.P = {}; s.J = {}; s.K = []; s.motor_ = {}; s.teks = []
    def t(s, nama, f, kotakan, vx, tri, bahan, nod='Badan', di=None): s.P[nama] = (f, kotakan, vx, tri, bahan, nod, di or [np.eye(4)])
    def jaring(s, nama, v, t, n, bahan, nod='Badan', di=None): s.J[nama] = (v, t, n, bahan, nod, di or [np.eye(4)])
    def k(s, fail, nod='Badan', di=None, bahan=None, nama=None): s.K.append((fail, nama or fail, nod, di or [np.eye(4)], bahan))  # bahagian sedia ada
    def motor(s, nama, pos, k, R, arah, rx=0, z=None, hab=True):  # arah 1 / -1, rx = paksi condong (darjah)
        s.motor_[nama] = dict(pos=list(map(float, pos)), k=k, R=R, arah=arah, rx=rx, z=27 * k if z is None else z, hab=hab)
    def lensa(s, pos, r, nod='Kamera', ry=0, rx=0, rz=0, tanda=''):  # lensa lengkap, paksi y
        for q in ('laras', 'cincin', 'elemen', 'iris', 'dasar', 'kaca'): s.k('_l_' + q, nod, [letak(pos, rz, ry, rx, r / 17.6)], nama=f'l{tanda}_{q}')
    def mata(s, L, nama='mata'):  # sensor kecil, paksi y; L = senarai penempatan
        for q in ('cincin', 'dasar', 'kaca'): s.k('_m_' + q, 'Badan', L, nama=f'{nama}_{q}')
    def skru(s, L, nod='Badan', nama='skru'): s.k('_skru', nod, L, nama=nama)
    def tulis(s, nama, isi, saiz, pos, ux, uy, bahan='Tulisan', jarak=1.3, medan=None, nod='Badan', angkat=.08): s.teks.append(dict(nama=nama, isi=isi, saiz=saiz, pos=pos, ux=ux, uy=uy, bahan=bahan, jarak=jarak, medan=medan, nod=nod, angkat=angkat))

# --- bahagian sepunya, dibina sekali dalam _binaan/_*.npz ---
def _satu(f, y0=31, z0=-11.5, R=19.): return lambda x, y, z: smax(f(x, y + F(y0), z + F(z0)), np.sqrt(x * x + z * z) - R, .1)
def _ln(f): return lambda x, y, z: f(x, y, z)
KL = ((-20, -34, -20), (20, 7, 20))
def m_cincin(x, y, z): return tiub(x, z, y, 7.0, 5.2, 3.2, .7)
def m_dasar(x, y, z): return tolak(silinder(x, z, y + .8, 5.9, 2, .3), silinder(x, z, y - 1.6, 3, 1.6, .2), .4)
def m_kaca(x, y, z): return smax(np.sqrt(x * x + z * z + (y + 6.6) ** 2) - 9.1, np.sqrt(x * x + z * z) - 5.3, .3)
def skru_(x, y, z): d = silinder(x, y, z, 2.25, 1.2, .3); g = kutub(x, y, 6); return tolak(d, np.maximum(g[0] - 1.15, .3 - z), .2)
KONGSI = {
 '_l_laras': (_satu(lambda x, y, z: b.g_laras(x, y, z, 0)), KL, .3, 20000, 'Gelap'), '_l_cincin': (_satu(b.g_cincin), KL, .3, 7000, 'Emas'), '_l_elemen': (_satu(b.g_elemen), KL, .35, 4000, 'LensaDalam'),
 '_l_iris': (_satu(b.g_iris), KL, .35, 5000, 'Gelap'), '_l_dasar': (_satu(b.g_dasar), KL, .5, 1200, 'Gelap'), '_l_kaca': (_satu(b.g_kaca), KL, .3, 5000, 'Kaca'),
 '_m_cincin': (m_cincin, ((-8, -4, -8), (8, 4, 8)), .22, 3500, 'Emas'), '_m_dasar': (m_dasar, ((-8, -4, -8), (8, 4, 8)), .3, 1400, 'Gelap'), '_m_kaca': (m_kaca, ((-8, -17, -8), (8, 4, 8)), .25, 1600, 'LensaDalam'),
 '_skru': (skru_, ((-3, -3, -2), (3, 3, 2)), .15, 700, 'Titan'),
}

# --- jejaring berparameter: sayap dan bilah ---
def loft(S, sudut=38):  # S = (ns, nc, 3) gelung tertutup; hujung ditutup
    ns, nc, _ = S.shape; V = S.reshape(-1, 3); T = []
    for i in range(ns - 1):
        for j in range(nc): p, q = i * nc + j, i * nc + (j + 1) % nc; T += [(p, q, q + nc), (p, q + nc, p + nc)]
    V = np.vstack([V, S[0].mean(0), S[-1].mean(0)]); m = ns * nc
    for j in range(nc): T += [((j + 1) % nc, j, m), ((ns - 1) * nc + j, (ns - 1) * nc + (j + 1) % nc, m + 1)]
    g = trimesh.Trimesh(V, T, process=False); g.fix_normals()
    if g.volume < 0: g.invert()
    g = trimesh.graph.smooth_shade(g, np.radians(sudut)); return np.array(g.vertices), np.array(g.faces), np.array(g.vertex_normals)
def airfoil(n=44, tebal=.12, lengkok=.02, u0=0., u1=1.):  # gelung (u, w): u 0 hidung .. 1 ekor
    t = (1 - np.cos(np.linspace(0, np.pi, n))) / 2; u = u0 + (u1 - u0) * t; yt = 5 * tebal * (.2969 * np.sqrt(u) - .126 * u - .3516 * u ** 2 + .2843 * u ** 3 - .1036 * u ** 4) + .0012; c = lengkok * 4 * u * (1 - u)
    return np.concatenate([np.stack([u, c + yt], 1), np.stack([u, c - yt], 1)[::-1][(0 if u1 < 1 else 0):(-1 if u0 == 0 else None)]])
def sayap(st, u0=0., u1=1., tebal=.12, lengkok=.02, n=44):
    """st: [(titik hidung xyz, korda, piuh darjah, arah tebal xyz)] sepanjang rentang; korda ke belakang (-y)."""
    A = airfoil(n, tebal, lengkok, u0, u1); S = []
    for P, c, pi, nn in st: a = np.radians(pi); nn = np.array(nn, float); nn /= np.linalg.norm(nn); bk = np.array([0, -np.cos(a), 0]) - nn * np.sin(a); up = nn * np.cos(a) + np.array([0, -1, 0]) * np.sin(a); S.append(np.array(P, float) + A[:, :1] * c * bk + A[:, 1:] * c * up)
    return loft(np.array(S))
def bilah(R, R0, kord, nb=2, z=0., piuh=1., tebal=1., hujung=.913, nr=64, nc=30, sapu=1.):
    """Bilah kipas airfoil berpiuh. Pulangkan (bilah, hujung) untuk arah +1 (lawan jam dari atas)."""
    ko = lengkung([(0, 11), (.08, 15), (.22, 27), (.4, 27.5), (.65, 21.5), (.85, 15.5), (.95, 11), (1, 4.5)]); pi = lengkung([(0, 24), (.2, 22), (.5, 13), (.8, 8.5), (1, 6)]); sp = lengkung([(0, 0), (.25, 2.5), (.6, 1.2), (.85, -4), (.95, -9), (1, -14)]); tb = lengkung([(0, .42), (.1, .24), (.25, .125), (1, .085)])
    t = np.linspace(0, 2 * np.pi, nc, endpoint=False); c = (1 + np.cos(t)) / 2; yt = 5 * (.2969 * np.sqrt(c) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4); r = np.linspace(0, 1, nr) ** .95; S = []
    for u in r:
        k, a, s, th = float(ko(u)) * kord / 27.5, np.radians(float(pi(u)) * piuh), float(sp(u)) * R / 184 * sapu, float(tb(u)) * tebal; X = (c - .35) * -k; Z = np.where(t < np.pi, 1, -1) * yt * th * k + .055 * np.sin(np.pi * c) * k
        S.append(np.stack([np.full(nc, R0 + (R - R0) * u), X * np.cos(a) + Z * np.sin(a) + s, -X * np.sin(a) + Z * np.cos(a) + z + .019 * R * u ** 2], 1))
    S = np.array(S); m = int(np.searchsorted(r, hujung)); out = []
    for q in (S[:m + 1], S[m:]):
        v, f, n = loft(q, 60); L = [letak(rz=360 / nb * i)[:3, :3] for i in range(nb)]; out.append((np.vstack([v @ M.T for M in L]), np.vstack([f + i * len(v) for i in range(nb)]), np.vstack([n @ M.T for M in L])))
    return out

def turet(M, s=1., bahan='Cat', warna='Emas'):
    """Turet EO/IR berbola: tapak, yoke dan bola dua lensa + laser. Pusat bola di asalan, jejari 34 x s."""
    D = [np.diag([s, s, s, 1.])]
    M.t('g_tapak', lambda x, y, z: garis(silinder(x, y, z - 45, 27, 7, 2.5), z - 44, .4, .7), ((-29, -29, 37), (29, 29, 53)), .4, 9000, 'Titan', 'GimbalTetap', D); M.t('g_cincint', lambda x, y, z: tiub(x, y, z - 38.6, 25.5, 20, 1.1, .5), ((-27, -27, 37), (27, 27, 41)), .35, 5000, warna, 'GimbalYaw', D)
    def yoke(x, y, z):
        a = np.abs(x); d = silinder(x, y, z - 33.5, 27.5, 4.5, 2); l = smax(smax(np.sqrt(y * y + np.minimum(z - 2, 0) ** 2) - 19 - .25 * np.maximum(z - 2, 0), np.abs(a - 39) - 4.6, 2.4), z - 36, 2); d = smin(d, l, 5); d = smin(d, smax(np.abs(z - 33) - 4.2, np.maximum(a - 40, np.abs(y) - 17), 3), 5)
        return tolak(d, bola(x, y, z, 35.4), 1.2)
    M.t('g_yoke', yoke, ((-46, -30, -20), (46, 30, 40)), .42, 26000, bahan, 'GimbalYaw', D)
    M.t('g_paksi', lambda x, y, z: garis(silinder(y, z, np.abs(x) - 43.6, 12.5, 1.8, .9), np.sqrt(y * y + z * z) - 8.5, .35, .6), ((-47, -14, -14), (47, 14, 14)), .35, 9000, warna, 'GimbalYaw', D)
    LB = [(-11.5, 5.5, 14.2), (14.6, 9.0, 8.4), (14.0, -11.6, 6.6)]
    def bolak(x, y, z):
        d = bola(x, y, z, 34); d = smax(d, y - 25.5, 1.6); d = garis(d, y + 4, .35, .7); d = garis(d, x * .8660254 + z * .5 + 60, .3, .5)
        for cx, cz, r in LB: d = tolak(d, silinder(x - cx, z - cz, y - 24, r + .5, 5, .3), .7)
        for i in range(5): d = tolak(d, smax(petak(x, z + 16 - i * 8, (13, 1.6), 1.3), y + 28, .5), .8)
        return d
    M.t('g_bola', bolak, ((-35, -35, -35), (35, 27, 35)), .42, 40000, bahan, 'Kamera', D)
    M.t('g_ring', lambda x, y, z: smax(np.abs(bola(x, y, z, 34)) - .7, np.abs(y - 21.6) - .9, .4), ((-30, 19, -30), (30, 24, 30)), .3, 9000, warna, 'Kamera', D)
    for i, (cx, cz, r) in enumerate(LB): M.lensa((cx * s, 27.4 * s, cz * s), r * s, tanda=str(i))
def tambah_teks_sisi(M, nama, isi, saiz, x, y, z, medan, bahan='Tulisan', jarak=1.35):
    for q in (1, -1): M.tulis(f'{nama}{q}', isi, saiz, (q * x, y, z), (0, q, 0), (0, 0, 1), bahan, jarak, medan)

# --- kapal besar: badan bersatu dengan sayap, lampu tingkap dan corak ---
def tampal(M, nama, medan, P, D, ux, saiz, bahan='Lampu', angkat=.25, cermin=True, jauh=400., had=None, gelap=None):
    """Petak nipis (tingkap, lampu) dilekat pada permukaan: sinar dari P ke arah D, setiap satu dua segi tiga."""
    P = np.array(P, float); D = np.broadcast_to(np.array(D, float), P.shape).copy(); D /= np.linalg.norm(D, axis=1)[:, None]; s = np.zeros(len(P)); g = lambda p: medan(*[p[:, i].astype(F) for i in range(3)]).astype(float)
    for _ in range(150): d = g(P + D * s[:, None]); s += np.clip(d * .8, -4, 9)
    Q = P + D * s[:, None]; gl = np.random.default_rng(len(P)).random(len(P)) > ((.22 if gelap is None else gelap) if bahan == 'Tingkap' else -1); ok = gl & (np.abs(g(Q)) < .3) & (s < jauh)
    if had is not None: ok &= had(Q)
    Q = Q[ok]; N = np.stack([g(Q + np.eye(3)[i] * .5) - g(Q - np.eye(3)[i] * .5) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1)[:, None]; U = np.broadcast_to(np.array(ux, float), P.shape)[ok]; U = U - (U * N).sum(1)[:, None] * N; U /= np.linalg.norm(U, axis=1)[:, None]; W = np.cross(N, U); z = np.broadcast_to(np.array(saiz, float), (len(P), 2))[ok]
    V = np.stack([Q + N * angkat + U * a * z[:, :1] + W * b * z[:, 1:] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 1).reshape(-1, 3); T = np.array([[0, 1, 2], [0, 2, 3]])[None] + np.arange(len(Q))[:, None, None] * 4; M.jaring(nama, V, T.reshape(-1, 3), np.repeat(N, 4, 0), bahan, di=dua() if cermin else None); return len(Q)
def khatam(a, b, j, w=.7):  # corak bintang lapan (songket / khatam) bersambung, jarak sel j: garis setebal w
    p, q = a - j * np.round(a / j), b - j * np.round(b / j); s = j * F(.36); k1 = np.maximum(np.abs(p), np.abs(q)) - s; k2 = (np.abs(p) + np.abs(q)) * F(.70711) - s; bt = np.abs(np.minimum(k1, k2)); r = np.minimum(np.abs(p), np.abs(q)); sb = np.maximum(r, -np.minimum(k1, k2)); p2, q2 = np.abs(p) - j * F(.5), np.abs(q) - j * F(.5); ti = np.abs((np.abs(p2) + np.abs(q2)) * F(.70711) - j * F(.17)); return np.minimum(np.minimum(bt, sb), ti) - F(w)
def inlay(medan, p, tinggi=.7, dalam=2.): return lambda x, y, z: smax(smax(medan(x, y, z) - F(tinggi), -(medan(x, y, z) + F(dalam)), .3), p(x, y, z), .4)
def turun(medan, x, y, z0=130.):  # titik dan normal permukaan atas di (x, y)
    P = np.stack([np.asarray(x, float), np.asarray(y, float), np.full(len(x), float(z0))], 1); g = lambda p: medan(*[p[:, i].astype(F) for i in range(3)]).astype(float)
    for _ in range(160): P[:, 2] -= np.clip(g(P) * .8, -4, 9)
    N = np.stack([g(P + np.eye(3)[i] * 1.2) - g(P - np.eye(3)[i] * 1.2) for i in range(3)], 1); return P, N / np.linalg.norm(N, axis=1)[:, None]
def pita(M, nama, P, N, w, h, bahan='Emas', cermin=True, n=10):
    """Jalur timbul licin sepanjang titik P (normal N), separuh lebar w, tinggi h. w boleh berubah sepanjang laluan."""
    P, N = np.asarray(P, float), np.asarray(N, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = N - (N * T).sum(1)[:, None] * T; N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); w = np.broadcast_to(np.asarray(w, float), (len(P),)); a = np.linspace(0, 2 * np.pi, n, endpoint=False); c, s = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .7, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .7
    v, t, nn = loft(np.array([P[i] + B[i] * w[i] * c[:, None] + N[i] * h * s[:, None] for i in range(len(P))]), 55); M.jaring(nama, v, t, nn, bahan, di=dua() if cermin else None)
def pita_atas(M, nama, medan, x, y, w, h=1.1, bahan='Emas', cermin=True): M_ = turun(medan, x, y); pita(M, nama, *M_, w, h, bahan, cermin)
def gelung(M, nama, P, N, w, h, bahan='Emas', di=None):  # jalur timbul tertutup (P tanpa titik ulangan)
    k = len(P); q = np.r_[np.arange(k), 0, 1]; P, N = np.asarray(P, float)[q], np.asarray(N, float)[q]; a = np.linspace(0, 2 * np.pi, 10, endpoint=False); c, s = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .6, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .6; T = np.roll(P[:k], -1, 0) - np.roll(P[:k], 1, 0); T = T[q % k]; T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(T, N)
    v, t, nn = loft(np.array([P[i] + B[i] * w * c[:, None] + N[i] * h * s[:, None] for i in range(k + 1)]), 50); M.jaring(nama, v, t, nn, bahan, di=di)
def bulatan(R, z, n=240): a = np.linspace(0, 2 * np.pi, n, endpoint=False); N = np.stack([np.cos(a), np.sin(a), 0 * a], 1); return N * R + [0, 0, z], N
def bujur(x, y, A, Bf, Br, y0=0., pf=1.6, pr=2.4):  # medan 2D bentuk bujur: hadapan runcing, belakang tumpul
    v = y - F(y0); B, p = np.where(v > 0, F(Bf), F(Br)), np.where(v > 0, F(pf), F(pr)); w = np.abs(v) / B; g = (x / F(A)) ** 2 + w ** p - 1; gx, gy = 2 * x / F(A * A), p * np.maximum(w, 1e-4) ** (p - 1) / B; return g / np.sqrt(gx * gx + gy * gy + F(1.0 / (A * A)) * np.clip(-g, 0, 1))
def bujur_t(A, Bf, Br, y0=0., pf=1.6, pr=2.4, jr=6., luar=0.):  # titik dan normal berjarak sekata di sempadan bujur
    t = np.linspace(0, 2 * np.pi, 6001)[:-1]; s = np.sin(t); B, p = np.where(s > 0, Bf, Br), np.where(s > 0, pf, pr); P = np.stack([A * np.cos(t), np.sign(s) * B * np.abs(s) ** (2 / p)], 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0, append=P[:1]), axis=1))]; q = np.linspace(0, L[-1], max(12, int(L[-1] / jr)), endpoint=False); Q = np.stack([np.interp(q, L, np.r_[P[:, i], P[0, i]]) for i in (0, 1)], 1)
    b, pp = np.where(Q[:, 1] > 0, Bf, Br), np.where(Q[:, 1] > 0, pf, pr); N = np.stack([2 * Q[:, 0] / A ** 2, np.sign(Q[:, 1]) * pp * np.maximum(np.abs(Q[:, 1]) / b, 1e-4) ** (pp - 1) / b], 1); N /= np.linalg.norm(N, axis=1)[:, None]; return Q + N * luar + [0, y0], N
def tiga(P, N, z): return np.c_[P, np.full(len(P), float(z))], np.c_[N, np.zeros(len(N))]
def ekzos(M, D, panjang=9.):  # enjin: muncung berfaset, cincin emas, bara dan semburan api; jejari 25, menghala ke -y
    r_ = lambda x, z: np.sqrt(x * x + z * z)
    def mun(x, y, z): r = r_(x, z); g = kutub(x, z, 20); R = lengkung([(-46, 21), (-20, 24.5), (0, 26), (24, 26)])(y); return smax(smax(g[0] - R, R - 3 - r, .6), np.maximum(y - 22, -46 - y), .8)
    M.t('mun', lambda x, y, z: garis(mun(x, y, z), kutub(x, z, 20, np.pi / 20)[1], .5, 1.1), ((-28, -49, -28), (28, 25, 28)), .8, 24000, 'Titan', di=D); M.t('mun_e', lambda x, y, z: np.minimum(np.sqrt((r_(x, z) - 26.4) ** 2 + ((y + 2) * .5) ** 2) - 2, np.sqrt((r_(x, z) - 20.6) ** 2 + (y + 45) ** 2) - 1.6), ((-30, -48, -30), (30, 5, 30)), .8, 16000, 'Emas', di=D); M.t('mun_l', lambda x, y, z: tiub(x, z, y + 34, 21, 18.6, 1.4, .5), ((-23, -37, -23), (23, -31, 23)), .7, 5000, 'LEDPusar', di=D)
    M.t('bara', lambda x, y, z: garis(silinder(x, z, y - 2, 23, 2, .5), smax(np.abs(kutub(x, z, 12)[1]), 5 - r_(x, z), .3), .6, 2), ((-25, -2, -25), (25, 6, 25)), .8, 6000, 'Bara', di=D); M.t('teras_e', lambda x, y, z: smax(r_(x, z) - lengkung([(-34, .6), (-18, 7), (0, 10)])(y), np.maximum(y - 2, -34 - y), 1), ((-12, -36, -12), (12, 5, 12)), .7, 4000, 'Titan', di=D)
    for i, (R, q) in enumerate(((19.5, 1.), (11., .72))):
        u = np.linspace(0, 1, 34); rr_ = R * np.interp(u, [0, .06, .2, .5, .8, 1], [1, 1.10, 1.02, .66, .28, .01]); a = np.linspace(0, 2 * np.pi, 28, endpoint=False); v, t, n = loft(np.array([np.stack([r * np.cos(a), np.full(28, -30 - w * 25 * panjang * q), r * np.sin(a)], 1) for r, w in zip(rr_, u)]), 60); M.jaring(f'api{i}', v, t, n, 'Api', di=D)
def sayap_mewah(M, nama, st, tebal=.10, di=None, lampu='LEDPusar'):
    """Sayap penuh: badan mutiara, tepi depan emas, jalur cahaya di tepi belakang. st seperti sayap()."""
    di = di or dua(); v, t, n = sayap(st, tebal=tebal, lengkok=.01); M.jaring(nama, v, t, n, 'Cat', di=di); v, t, n = sayap([(tuple(np.array(P) + [0, c * .012, 0]), c * .13, p, q) for P, c, p, q in st], tebal=tebal * 6.4, lengkok=0.); M.jaring(nama + '_e', v, t, n, 'Emas', di=di); v, t, n = sayap([(tuple(np.array(P) - [0, c * .955, 0]), c * .055, p, q) for P, c, p, q in st], tebal=tebal * 5, lengkok=0.); M.jaring(nama + '_l', v, t, n, lampu, di=di)
def lenggok(A, B, c0, c1, n=8, sapu=.0, tegak=(0, 0, 1), hujung=None, pk=.8):  # stesen sayap dari A ke B; hujung = (naik, luar) untuk sirip hujung
    A, B = np.array(A, float), np.array(B, float); st = [(tuple(A + (B - A) * u - np.array([0, sapu * u * u, 0])), c0 + (c1 - c0) * u ** pk, 0, tegak) for u in np.linspace(0, 1, n)]
    if hujung:
        P, c, _, _ = st[-1]; s = np.sign(B[0] - A[0])
        for u in np.linspace(0, 1, 7)[1:]: th = u * np.pi * .42; st.append((tuple(np.array(P) + [s * hujung[1] * np.sin(th), -c1 * .5 * u, hujung[0] * (1 - np.cos(th)) / (1 - np.cos(np.pi * .42))]), c1 * (1 - .55 * u), 0, (-s * np.sin(th), 0, np.cos(th))))
    return st
