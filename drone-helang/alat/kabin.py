"""Kabin juruterbang setiap drone: badan tertutup 360 darjah (dinding, bumbung, lantai, tempat duduk), papan pemuka, kawalan dan skrin. Mata di asalan; mm, x kanan, y hadapan, z atas.
Guna: python3 kabin.py model [keluar.glb]    KASAR=1.6 pratonton cepat.  Cahaya: lorek ruang dan cahaya langit melalui tingkap dipanggang ke warna bucu (embree)."""
import os, sys, json, struct, numpy as np, trimesh
from multiprocessing import Pool
from sdf import *
KS = float(os.environ.get('KASAR', 1)); D2 = F(np.pi / 180)
def az_el(x, y, z): h = np.sqrt(x * x + y * y); return np.arctan2(x, y) / D2, np.arctan2(z, h) / D2, np.sqrt(h * h + z * z)
def tk(a, e, a0, a1, e0, e1, r=6): return petak(a - F((a0 + a1) / 2), e - F((e0 + e1) / 2), ((a1 - a0) / 2, (e1 - e0) / 2), r)  # tingkap bersegi bulat (darjah)
def dua_(f): return lambda a, e: f(np.abs(a), e)
def gabung(*L): return lambda a, e: np.minimum.reduce([f(a, e) for f in L])
BOLA32 = None
def bola32():
    global BOLA32
    if BOLA32 is None: g = (1 + 5 ** .5) / 2; v = [(0, s, t * g) for s in (1, -1) for t in (1, -1)]; v += [(q[1], q[2], q[0]) for q in v[:4]] + [(q[2], q[0], q[1]) for q in v[:4]]; w = [(a, b, c) for a in (1, -1) for b in (1, -1) for c in (1, -1)] + [q for s in (1, -1) for t in (1, -1) for q in ((0, s / g, t * g), (s / g, t * g, 0), (t * g, 0, s / g))]; L = np.array(v + w, float); BOLA32 = L / np.linalg.norm(L, axis=1)[:, None]
    return BOLA32

class Kabin:
    def __init__(s, nama, A, Bf, Br, Ct, Cb, n=2.6, pusat=(0, 0, 0), lantai=-1080, tingkap=None, had=None, sill=-330, tebal=46, vx=8.5, bawah='Kulit', atas='CatGelap', bibir='Emas', kilt=0, warna=None, jalur='LED', lantai_b='Getah', panel=15, aras=(-620,), pintu=True):
        Cb = max(Cb, (pusat[2] - lantai) * 1.4); s.nama = nama; s.P = {}; s.S = []; s.L = []; s.warna = warna or {}; s.dim = (A, Bf, Br, Ct, Cb, n, pusat, lantai); s.tebal = tebal
        kot = ((pusat[0] - A - 4, pusat[1] - Br - 4, lantai - 30), (pusat[0] + A + 4, pusat[1] + Bf + 4, pusat[2] + Ct + 4)); s.kot = kot
        def d(x, y, z):
            u, v, w = x - F(pusat[0]), y - F(pusat[1]), z - F(pusat[2]); B = np.where(v > 0, F(Bf), F(Br)); C = np.where(w > 0, F(Ct), F(Cb)); g = (np.abs(u / F(A)) ** F(n) + np.abs(v / B) ** F(n) + np.abs(w / C) ** F(n)) ** F(1 / n); r = np.sqrt(u * u + v * v + w * w); return r * (1 - 1 / np.maximum(g, F(.05)))
        def win(x, y, z): a, e, r = az_el(x, y, z); return tingkap(a, e) * r * D2 * F(.95) if tingkap else r * 0 + 9e3
        if had: win = had(win)
        s.d, s.win = d, win
        def kulit(x, y, z): t = d(x, y, z); return smax(t, -(t + F(tebal)), 4), t
        def cut(q, x, y, z): return tolak(q, win(x, y, z), 16)
        def lurah(q, t, x, y, z, sisi):  # sambungan panel dan bingkai pintu di dinding belakang
            a, e, r = az_el(x, y, z); h = np.sqrt(x * x + y * y) * D2; g = np.abs(a - panel * np.round(a / panel)) * h
            if sisi: g = np.minimum(g, np.abs((z - F(aras[0]))) if len(aras) == 1 else np.minimum(np.abs(z - F(aras[0])), np.abs(z - F(aras[1]))))
            else: g = np.minimum(np.where(e < 52, g, F(9e3)), np.abs(e - 52) * r * D2)
            if pintu: b = 180 - np.abs(a); p = petak(np.where(a > 0, -b, b) * h, z - F((lantai + 150 + min(330, Ct * .55)) / 2), (290, (min(330, Ct * .55) - lantai - 150) / 2), 70); g = np.where(p < 40, np.abs(p), g)
            return np.maximum(q, -(t + F(tebal) - F(5 + vx * .25) * np.exp(-(g / F(4 + vx * .35)) ** 2)))
        def bw(x, y, z):
            q, t = kulit(x, y, z)
            if kilt: a, e, r = az_el(x, y, z); u = a * F(9.5); j = kilt; p, k = (u + z) / j, (u - z) / j; g = np.minimum(np.abs(p - np.round(p)), np.abs(k - np.round(k))) * j * F(.707); q = np.maximum(q, -(t + F(tebal) - 11 * np.exp(-(g / 13) ** 2)))
            elif panel: q = lurah(q, t, x, y, z, True)
            return smax(cut(q, x, y, z), np.maximum(z - F(sill), F(lantai) - z), 5)
        def at(x, y, z): q, t = kulit(x, y, z); return smax(cut(lurah(q, t, x, y, z, False) if panel else q, x, y, z), F(sill) - z, 5)
        s.t('dinding', bw, kot, vx, 26000, bawah); s.t('bumbung', at, kot, vx, 34000, atas)
        if bibir and tingkap: s.t('bibir', lambda x, y, z: np.sqrt((win(x, y, z) - 2) ** 2 + (d(x, y, z) + tebal + 1) ** 2) - F(6.5), kot, vx * .62, 30000, bibir)
        s.t('jalur', lambda x, y, z: smax(np.sqrt((z - F(sill)) ** 2 + (d(x, y, z) + tebal) ** 2) - 7, -(win(x, y, z) - 14), 2), ((kot[0][0], kot[0][1], sill - 12), (kot[1][0], kot[1][1], sill + 12)), vx * .6, 14000, jalur) if jalur else None
        s.t('lantai', lambda x, y, z: smax(np.abs(z - F(lantai)) - 12, d(x, y, z) + tebal * .6, 2), ((kot[0][0], kot[0][1], lantai - 14), (kot[1][0], kot[1][1], lantai + 14)), vx * 1.3, 2500, lantai_b)
    def t(s, nama, f, kot, vx, tri, bahan): s.P[nama] = (f, kot, vx, tri, bahan); return s
    def dlm(s, f, jarak=2): return lambda x, y, z: smax(f(x, y, z), s.d(x, y, z) + F(s.tebal - jarak - 6), 3)  # potong pada dinding
    def skrin(s, i, pusat, w, h, hala=None, tilt=0, bezel=14, badan=None, tebal=16, warna='Gelap', emas='Emas'):  # skrin menghadap mata; hala = titik yang dipandang
        c = np.array(pusat, float); n = np.array(hala if hala is not None else (0, 0, 0), float) - c; n /= np.linalg.norm(n); r = np.cross((0, 0, 1.), n); r /= np.linalg.norm(r); r = -r if np.dot(np.cross(r, n), (0, 0, 1)) > 0 else r; u = np.cross(n, r); u = u if u[2] > 0 else -u; r = np.cross(u, n)
        if tilt: a = np.radians(tilt); u, n = u * np.cos(a) + n * np.sin(a), n * np.cos(a) - u * np.sin(a)
        s.S.append((i, c + n * 2.5, r, u, w / 2, h / 2)); L = lambda x, y, z: [(x - F(c[0])) * F(e[0]) + (y - F(c[1])) * F(e[1]) + (z - F(c[2])) * F(e[2]) for e in (r, u, n)]; R = np.hypot(w, h) / 2 + bezel + 26; k = (c - R, c + R)
        def bd(x, y, z): a, b, m = L(x, y, z); q = petak(a, b, (w / 2 + bezel, h / 2 + bezel), 12); g = smax(q, np.abs(m + tebal - 4) - tebal, 5); return tolak(g, smax(petak(a, b, (w / 2 + 1, h / 2 + 1), 5), -m - 14, .5), 1.5)
        def lp(x, y, z): a, b, m = L(x, y, z); q = petak(a, b, (w / 2 + bezel, h / 2 + bezel), 12); return np.sqrt(q * q + (m - 2) ** 2) - F(3.2)
        j = len(s.S); s.t(f'sk_b{j}', bd, k, max(3, min(5, R / 60)), 3600, warna); emas and s.t(f'sk_e{j}', lp, k, max(2.2, R / 100), 5000, emas); return s
    def titik(s, a, e, jarak=0):  # titik pada muka dalam dinding pada arah (azimut, dongak)
        a, e = np.radians(a), np.radians(e); d = np.array([np.sin(a) * np.cos(e), np.cos(a) * np.cos(e), np.sin(e)]); r = 100.
        for _ in range(120): r -= float(s.d(*[np.array([q * r], F) for q in d])[0] + s.tebal + jarak) * .8
        return d * r
    def tiang(s, nama, L, r, bahan='CatGelap', vx=6, tri=6000, k=20):
        P = np.array([p for q in L for p in q], float); kot = (P.min(0) - r - 3, P.max(0) + r + 3)
        def f(x, y, z):
            d = None
            for q in L:
                for a, b in zip(q, q[1:]): e = kapsul(x, y, z, a, b, r); d = e if d is None else smin(d, e, k)
            return d
        return s.t(nama, f, kot, vx, tri, bahan)

# ---------- perabot sepunya ----------
def kerusi(K, x0=0, y0=0, badan='Kulit', rangka='CatGelap', emas='Emas', lebar=1., tinggi=1., kepala=True, jahit=True, jenis='sukan', nama=''):
    """tempat duduk juruterbang; punggung di bawah mata, sandaran di belakang"""
    z0 = -760; A = lambda x: np.abs(x - F(x0)) / F(lebar); lt = K.dim[7]
    def kus(x, y, z): a, v = A(x), y - F(y0); d = kotak(a, v - 60, z - (z0 + .10 * (v - 60)), (225, 250, 62), 46); t = kotak(a - 232, v - 60, z - z0 - 42, (48, 245, 60), 42); return smin(d, t, 26)
    def san(x, y, z):
        a, v = A(x), y - F(y0) + (z + 760) * F(.20); w = 215 + 20 * np.sin((z + 760) / F(620) * 3.1); h = F(560 * tinggi); d = smax(smax(np.abs(v + 175) - 52, a - w, 46), np.abs(z + 760 - h * .52) - h * .56, 60); t = smax(smax(np.abs(v + 128) - 66, np.abs(a - w + 8) - 42, 36), np.abs(z + 760 - h * .46) - h * .44, 60)
        return smin(d, t, 24) if jenis != 'raja' else smin(d, smax(np.abs(z + 760 - h * 1.03) - 34, smax(a - 190, np.abs(v + 160) - 54, 20), 24), 20)
    def ju(x, y, z): a = A(x); d = np.minimum(kus(x, y, z), san(x, y, z)); q = np.minimum(np.abs(a - 120), 9e3); g = 9e3 if jenis == 'raja' else np.abs((z + 760) - 86 * np.round((z + 760) / 86)) + 60 * (a > 118); return d, np.minimum(q, g)
    def alur(x, y, z): d, g = ju(x, y, z); return d + 9 * np.exp(-(g / 9) ** 2) * (np.abs(d) < 40)
    k = ((x0 - 300 * lebar, y0 - 420, z0 - 80), (x0 + 300 * lebar, y0 + 330, z0 + 640 * tinggi + 40)); K.t('ker_b' + nama, alur, k, 6.5, 15000, badan)
    def ran(x, y, z): a, v = A(x), y - F(y0); d = kotak(a, v - 50, z - z0 + 92, (250, 250, 34), 20); c = smax(smax(np.abs(v + (z + 760) * F(.20) + 232) - 16, a - 262, 14), np.abs(z + 760 - 300 * tinggi) - 330 * tinggi, 40); l = silinder(a * lebar, v - 30, z - (z0 - 100 + lt) / 2, 70, (z0 - 100 - lt) / 2, 14); p = silinder(a * lebar, v - 30, z - lt - 14, 230, 14, 6); return np.minimum(smin(d, c, 20), smin(l, p, 60))
    K.t('ker_r' + nama, ran, ((x0 - 300 * lebar, y0 - 400, lt - 2), (x0 + 300 * lebar, y0 + 310, z0 + 640 * tinggi + 40)), 8, 7000, rangka)
    if emas: K.t('ker_e' + nama, lambda x, y, z: smax(np.sqrt((A(x) - 262) ** 2 + (y - F(y0) + (z + 760) * F(.20) + 232) ** 2) - 6, np.abs(z + 760 - 300 * tinggi) - 290 * tinggi, 5), ((x0 - 280 * lebar, y0 - 400, z0 - 20), (x0 + 280 * lebar, y0 - 180, z0 + 620 * tinggi)), 4.5, 5000, emas)
    if kepala: K.t('ker_k' + nama, lambda x, y, z: kotak(A(x), y - F(y0) + 285, z + 90, (128, 46, 92), 40), ((x0 - 140 * lebar, y0 - 340, -190), (x0 + 140 * lebar, y0 - 230, 10)), 6, 3500, badan)
def tuil(K, x0, y0, z0, h=165, badan='Kulit', emas='Emas', nama='', condong=0):  # kayu kawalan bergenggam
    def f(x, y, z): u, v, w = x - F(x0), y - F(y0) - (z - F(z0)) * F(condong), z - F(z0); but = smin(silinder(u, v, w, 42, 10, 6), smax(np.sqrt(u * u + v * v) - 34 + w * .45, np.abs(w - 26) - 22, 8), 10); g = smax(np.sqrt((u * 1.12) ** 2 + v * v) - (19 + 4 * np.cos(np.clip((w - h * .62) / 26, -3, 3) * 2)), np.abs(w - h * .66) - h * .36, 14); k = kotak(u, v + 4, w - h * 1.03, (27, 24, 20), 12); return smin(np.minimum(but, kapsul(u, v, w, (0, 0, 20), (0, 0, h * .4), 10)), smin(g, k, 12), 10)
    K.t('tuil' + nama, f, ((x0 - 48, y0 - 60, z0 - 14), (x0 + 48, y0 + 60 + h * abs(condong), z0 + h * 1.2)), 3.4, 6000, badan)
    if emas: K.t('tuil_e' + nama, lambda x, y, z: np.minimum(tiub(x - F(x0), y - F(y0), z - F(z0 + 8), 47, 40, 4, 2), silinder(x - F(x0), z - F(z0 + h * 1.05), y - F(y0 + h * 1.05 * condong) + 26, 9, 5, 2)), ((x0 - 52, y0 - 52, z0 - 2), (x0 + 52, y0 + 60 + h * abs(condong), z0 + h * 1.2)), 2.6, 3500, emas)
def pendikit(K, x0, y0, z0, n=2, badan='Gelap', emas='Emas', nama='', h=120, jr=58):  # tuil kuasa pada alur melengkung
    a = lambda x: (x - F(x0)) - F(jr) * np.clip(np.round((x - F(x0)) / F(jr) + (n - 1) / 2), 0, n - 1) + F(jr * (n - 1) / 2)
    K.t('pdk' + nama, lambda x, y, z: smin(kapsul(a(x), y - F(y0), z - F(z0), (0, 0, -10), (0, -26, h * .8), 7), kotak(a(x), y - F(y0) + 30, z - F(z0 + h), (jr * .40, 17, 20), 11), 8), ((x0 - jr * n / 2 - 8, y0 - 60, z0 - 20), (x0 + jr * n / 2 + 8, y0 + 20, z0 + h + 26)), 3.2, 3600 * n, badan)
    K.t('pdk_e' + nama, lambda x, y, z: smax(np.abs(petak(a(x), y - F(y0) + 6, (9, 92), 8)) - 3, np.abs(z - F(z0)) - 5, 1.5), ((x0 - jr * n / 2 - 8, y0 - 104, z0 - 6), (x0 + jr * n / 2 + 8, y0 + 92, z0 + 6)), 2.4, 2600 * n, emas)
def punat(K, pusat, u, v, nu, nv, jr=(34, 34), saiz=(11, 11), bahan='Gelap', nama='', pola=None, tinggi=7, bulat=False):  # tatasusunan punat pada satah (u, v)
    c = np.array(pusat, float); u = np.array(u, float); u /= np.linalg.norm(u); v = np.array(v, float); v /= np.linalg.norm(v); n = np.cross(u, v); V, T, N = [], [], []; g = {}
    f = lambda x, y, z: smax(petak(x, y, saiz, min(saiz) * (.99 if bulat else .35)), np.abs(z) - tinggi, 2.6); vv, tt, nn = jejaring(f, ((-saiz[0] - 1, -saiz[1] - 1, -1), (saiz[0] + 1, saiz[1] + 1, tinggi + 1)), max(1.1, min(saiz) / 5.5), 150 if not bulat else 190); M = np.stack([u, v, n], 1)
    for i in range(nu):
        for j in range(nv):
            q = pola(i, j) if pola else bahan
            if not q: continue
            o = c + u * (i - (nu - 1) / 2) * jr[0] + v * (j - (nv - 1) / 2) * jr[1]; g.setdefault(q, []).append(o)
    for q, L in g.items(): K.L.append((f'pn_{nama}_{q}', np.vstack([vv @ M.T + o for o in L]), np.vstack([tt + k * len(vv) for k in range(len(L))]), np.vstack([nn @ M.T for _ in L]), q))
def warnaPunat(benih=1, p=(.10, .06, .05)): r = np.random.default_rng(benih); return lambda i, j: (lambda q: 'LED' if q < p[0] else 'LEDMerah' if q < p[0] + p[1] else 'Emas' if q < p[0] + p[1] + p[2] else 'Gelap')(r.random())
def papan_sisi(K, x0=520, y0=60, w=95, l=430, z0=-560, badan='Karbon', emas='Emas', benih=3, tuilk=True, sisi=(1, -1), pd=2, wt='Kulit'):  # konsol kiri kanan
    for q in sisi:
        X = q * x0; m = 'ka' if q > 0 else 'ki'; f = lambda x, y, z, X=X: tolak(kotak(x - F(X), y - F(y0), z - F(z0 - 130), (w, l, 130), 28), smax(petak(x - F(X), y - F(y0 - l * .12), (w - 22, l * .62), 12), F(z0 - 7) - z, 1), 3)
        K.t('kon_' + m, K.dlm(f), ((X - w - 2, y0 - l - 2, z0 - 262), (X + w + 2, y0 + l + 2, z0 + 2)), 6.5, 7000, badan); emas and K.t('kon_e' + m, lambda x, y, z, X=X: smax(np.sqrt(np.abs(petak(x - F(X), y - F(y0 - l * .12), (w - 22, l * .62), 12)) ** 2 + (z - F(z0)) ** 2) - 3.4, K.d(x, y, z) + F(K.tebal + 4), 2), ((X - w, y0 - l, z0 - 5), (X + w, y0 + l, z0 + 5)), 3, 5000, emas)
        punat(K, (X, y0 - l * .36, z0 - 6), (1, 0, 0), (0, 1, 0), max(2, int((w * 2 - 60) / 32)), 5, (32, 36), (11, 12), nama='kon' + m, pola=warnaPunat(benih + (q > 0)))
        if tuilk: tuil(K, X, y0 + l * .34, z0 - 6, badan=wt, emas=emas, nama=m) if q > 0 else pendikit(K, X, y0 + l * .30, z0 - 6, pd, emas=emas, nama=m)
def tudung(K, r0=690, r1=980, zt=-215, zb=-640, had=84, SK=(), badan='Karbon', kulit='Kulit', emas='Emas', curam=.16, vx=6.5, cekung=.00004, jahit=True):
    """papan pemuka melengkung keliling juruterbang. SK = [(skrin i, sudut, pusat z, lebar, tinggi)]"""
    rt = lambda x, y: (np.sqrt(x * x + y * y), np.arctan2(x, y) / D2); atas = lambda r, a: F(zt) - F(curam) * (r - F(r0)) - F(cekung) * (a * 12) ** 2; k = ((-r1 - 5, -60 if had > 85 else r0 * np.cos(np.radians(had)) - 60, zb - 5), (r1 + 5, r1 + 5, zt + 30))
    PK = []
    def f(x, y, z):
        r, a = rt(x, y); q = smax(smax(r - F(r1), F(r0) - r + (z - F(zt)) * F(.34), 14), smax(z - atas(r, a), F(zb) - z, 14), 18); q = smax(q, (np.abs(a) - F(had)) * r * D2, 24)
        for c, e, u, n, w, t in PK: X = (x - c[0], y - c[1], z - c[2]); D = [X[0] * F(v[0]) + X[1] * F(v[1]) + X[2] * F(v[2]) for v in (e, u, n)]; q = tolak(q, smax(petak(D[0], D[1], (w / 2 + 17, t / 2 + 17), 14), np.maximum(-24 - D[2], D[2] - 130), 4), 9)
        return q
    K.t('dash', K.dlm(f), k, vx, 20000, badan)
    def h(x, y, z): r, a = rt(x, y); q = smax(np.abs(z - atas(r, a) - 5) - 9, np.abs(r - F((r0 + r1) / 2 - 12)) - F((r1 - r0) / 2 + 10), 8); return smax(q, (np.abs(a) - F(had + .5)) * r * D2, 14)
    K.t('dash_k', K.dlm(h), k, vx * .9, 12000, kulit)
    def j(x, y, z): r, a = rt(x, y); u = a * r * D2; u = u - 13 * np.round(u / 13); return smax(np.sqrt((r - F(r0 + 6)) ** 2 + (z - atas(r, a) - 14) ** 2 + (u * .42) ** 2) - 2.2, (np.abs(a) - F(had - 2)) * r * D2, 1)
    if jahit: K.t('dash_j', j, ((k[0][0], k[0][1], zt - 90), (k[1][0], r0 + 16, zt + 22)), 1.9, 16000, emas or 'Titan')
    for i, a, z, w, t in SK: q = np.radians(a); R = r0 - 18 - (z - zt) * -.0 + 0; R = r0 + (z - zt) * .34 - 10; K.skrin(i, (np.sin(q) * R, np.cos(q) * R, z), w, t, emas=emas, tilt=6); _, c, e, u, *_ = K.S[-1]; n = np.cross(e, u); PK.append((c, e, u, n if n @ c < 0 else -n, w, t))
    zz = min([z - t / 2 for _, _, z, _, t in SK] + [-430]) - 62; K.t('dash_e', lambda x, y, z: (lambda r, a: smax(np.sqrt((r - F(r0) - (z - F(zt)) * F(.34)) ** 2 + (z - F(zz + 34)) ** 2) - 4.5, (np.abs(a) - F(had - 3)) * r * D2, 2))(*rt(x, y)), (k[0], (k[1][0], k[1][1], zz + 44)), 3.4, 9000, emas or 'Titan')
    A = sorted(a for _, a, *_ in SK); L = [(a + b) / 2 for a, b in zip(A, A[1:])] or [-22, 22]
    for a in L + ([A[-1] + 24, A[0] - 24] if A[-1] + 32 < had else []):
        q = np.radians(a); R = r0 + (zz - zt) * .34 + 1; punat(K, (np.sin(q) * R, np.cos(q) * R, zz), (np.cos(q), -np.sin(q), 0), (-.32 * np.sin(q), -.32 * np.cos(q), -1) if False else (.32 * np.sin(q), .32 * np.cos(q), 1), 6, 2, (31, 30), (11, 9), nama=f'd{a:.0f}', pola=warnaPunat(int(a) + 77))
def papan_atas(K, y0=260, z0=520, w=300, l=230, badan='Gelap', benih=9, emas='Emas', condong=.35):
    n = np.array([0, -condong, -1.]); n /= np.linalg.norm(n); v = np.array([0, 1, -condong]); v /= np.linalg.norm(v); c = np.array([0, y0, z0]); L = lambda x, y, z: (x, (y - F(y0)) * F(v[1]) + (z - F(z0)) * F(v[2]), (y - F(y0)) * F(n[1]) + (z - F(z0)) * F(n[2]))
    def f(x, y, z): a, b, m = L(x, y, z); q = kotak(a, b, m + 30, (w, l, 34), 20); return tolak(q, smax(petak(np.abs(a) - F(w / 2), b, (w / 2 - 16, l - 20), 8), 1 - m, 1), 2)
    K.t('ats', f, ((-w - 4, y0 - l - 30, z0 - 130), (w + 4, y0 + l + 30, z0 + 150)), 5.5, 7000, badan)
    if emas: K.t('ats_e', lambda x, y, z: (lambda a, b, m: np.sqrt(petak(a, b, (w, l), 20) ** 2 + (m - 0) ** 2) - 3.6)(*L(x, y, z)), ((-w - 8, y0 - l - 30, z0 - 130), (w + 8, y0 + l + 30, z0 + 150)), 3.6, 6000, emas)
    for q in (1, -1): punat(K, c + np.array([q * w / 2, 0, 0]) + n * .5, (1, 0, 0), -v, int((w - 40) / 34), int((2 * l - 50) / 40), (34, 40), (10, 12), nama=f'ats{q}', pola=warnaPunat(benih + q, (.16, .05, .07)), tinggi=9)
def stereng(K, y0=430, z0=-300, r=150, badan='Karbon', kulit='Kulit', emas='Emas', yoke=False, skrin=None):  # stereng lumba atau yoke kapal terbang
    n = np.array([0, -1., .36]); n /= np.linalg.norm(n); u = np.array([0, .36, 1.]); u /= np.linalg.norm(u); c = np.array([0, y0, z0]); L = lambda x, y, z: (x, (y - F(y0)) * F(u[1]) + (z - F(z0)) * F(u[2]), (y - F(y0)) * F(n[1]) + (z - F(z0)) * F(n[2])); k = ((-r - 60, y0 - 90, z0 - r - 40), (r + 60, y0 + 330, z0 + r + 40))
    def gen(x, y, z): a, b, m = L(x, y, z); q = np.abs(a); e = kapsul(q, b, m, (r, -r * .52, 6), (r + 6, r * .46, 0), 19); e = smax(e, -(np.sqrt((q - r - 30) ** 2 + (b - 14) ** 2) - 14) , 6); return e if yoke else smin(e, kapsul(q, b, m, (r, -r * .52, 6), (r * .5, -r * .72, 4), 15), 16)
    def bd(x, y, z): a, b, m = L(x, y, z); q = np.abs(a); e = smax(petak(a, b, (r * .74, r * .47), 26), np.abs(m) - 15, 7); e = smin(e, kapsul(q, b, m, (r * .62, r * .26, 0), (r - 2, r * .36, 0), 13), 14); e = smin(e, kapsul(q, b, m, (r * .62, -r * .26, 0), (r - 2, -r * .40, 3), 13), 14); return smin(e, kapsul(a, b, m, (0, 0, -20), (0, -10, -300), 26), 20)
    K.t('str_g', gen, k, 3.6, 7000, kulit); K.t('str_b', bd, k, 4.2, 9000, badan)
    if skrin is not None: K.skrin(skrin, c + n * 17 + u * 8, r * .92, r * .5, hala=c + n * 400, bezel=6, tebal=5, emas=emas)
    for q in (1, -1): punat(K, c + np.array([q * r * .60, 0, 0]) + n * 13 - u * r * .0, (1, 0, 0), u, 1, 3, (30, 32), (11, 11), nama=f'str{q}', pola=lambda i, j, q=q: ('LEDMerah', 'LED', 'Kuning')[(j + (q > 0)) % 3], bulat=True, tinggi=10); punat(K, c + np.array([q * r * .33, 0, 0]) + n * 13 - u * r * .36, (1, 0, 0), u, 2, 1, (32, 30), (10, 10), nama=f'strb{q}', pola=lambda i, j, q=q: ('Emas', 'LED')[(i + (q > 0)) % 2], bulat=True, tinggi=12)
def bintang(K, n=260, benih=5, zmin=300, saiz=5, bahan='LED'):  # titik cahaya pada bumbung
    r = np.random.default_rng(benih); A, Bf, Br, Ct, Cb, p, c, _ = K.dim; V, T, N = [], [], []; k = 0
    while k < n:
        d = r.normal(size=3); d[2] = abs(d[2]) + .3; d /= np.linalg.norm(d); a, e, _ = az_el(*[np.array([q], F) for q in d]); s = 200.
        for _ in range(90): s += max(1, float(-(K.d(*[np.array([q * s], F) for q in d])[0]) - K.tebal - 1) * .7)
        P = d * s
        if P[2] < zmin or float(K.win(*[np.array([q], F) for q in P])[0]) < 40: k += .2; continue
        b = saiz * r.uniform(.5, 1.3); g = np.cross(d, (0, 0, 1)); g /= np.linalg.norm(g); h = np.cross(d, g); m = len(V) * 6; V.append(np.stack([P - d * 1.5 + (g * np.cos(t) + h * np.sin(t)) * b for t in np.arange(6) * np.pi / 3])); T += [(m, m + i, m + i + 1) for i in range(1, 5)]; N.append(np.tile(-d, (6, 1))); k += 1
    K.L.append(('bintang', np.vstack(V), np.array(T), np.vstack(N), bahan))
def cincin(K, pusat, R, r, bahan, nama, rz=None, vx=5, tri=7000): c = pusat; K.t(nama, lambda x, y, z: np.sqrt((np.sqrt((x - F(c[0])) ** 2 + (y - F(c[1])) ** 2) - F(R)) ** 2 + (z - F(c[2])) ** 2) - F(r), ((c[0] - R - r - 2, c[1] - R - r - 2, c[2] - r - 2), (c[0] + R + r + 2, c[1] + R + r + 2, c[2] + r + 2)), vx, tri, bahan)

# ---------- eksport ----------
def kerja(q):
    n, i = q; f, kot, vx, tri, bh = K.P[n]
    for k in (KS, KS * .6, KS * .36):
        try: v, t, nn = jejaring(f, kot, vx * k, tri / KS); return n, v, t, nn, bh
        except ValueError as e:
            if 'Surface level' not in str(e): raise
    return n, [], [], [], bh
def satukan(K):
    out = list(K.L)
    with Pool(4) as p:
        for r in p.imap_unordered(kerja, [(n, 0) for n in sorted(K.P, key=lambda n: -np.prod((np.array(K.P[n][1][1]) - np.array(K.P[n][1][0])) / K.P[n][2]))], chunksize=1): out.append(r) if len(r[2]) else print('KOSONG', r[0])
    return out
PANCAR = ('LED', 'LEDMerah', 'Lampu', 'LEDPusar', 'Kaca')
def panggang(L, n=56):
    """cahaya setiap bucu: bahagian langit yang nampak melalui tingkap + lorek jarak dekat"""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    S = [(v, t) for _, v, t, _, b in L if b != 'Kaca']; o = np.cumsum([0] + [len(v) for v, _ in S]); M = trimesh.Trimesh(np.vstack([v for v, _ in S]), np.vstack([t + k for (_, t), k in zip(S, o)]), process=False); R = RayMeshIntersector(M); rg = np.random.default_rng(3); u = (np.arange(n) + .5) / n; ph = np.arange(n) * 2.39996; h = np.stack([np.sqrt(u) * np.cos(ph), np.sqrt(u) * np.sin(ph), np.sqrt(1 - u)], 1); out = []
    fn = M.face_normals; tr = M.triangles[:, 0]
    for _, v, t, nn, b in L:
        if b in PANCAR: out.append(np.ones(len(v))); continue
        a = np.where(np.abs(nn[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); p = np.cross(a, nn); p /= np.linalg.norm(p, axis=1)[:, None]; q = np.cross(nn, p); th = rg.uniform(0, 6.283, len(v)); lang, dk = np.zeros(len(v)), np.zeros(len(v))
        for k in range(n):
            c, s = np.cos(th), np.sin(th); x, y = h[k, 0] * c - h[k, 1] * s, h[k, 0] * s + h[k, 1] * c; d = p * x[:, None] + q * y[:, None] + nn * h[k, 2]; O = v + nn * 1.6; f = R.intersects_first(O, d); hit = f >= 0; lang += ~hit; j = np.full(len(v), 1.); i = np.where(hit)[0]; den = (fn[f[i]] * d[i]).sum(1); den[np.abs(den) < 1e-6] = 1e-6; j[i] = np.clip(((tr[f[i]] - O[i]) * fn[f[i]]).sum(1) / den / 420, 0, 1); dk += j
        lang, dk = lang / n, dk / n; out.append(np.clip(.10 + .34 * dk ** 1.3 + .95 * lang ** .8, 0, 1))
    from scipy.sparse import coo_matrix, diags  # ratakan bintik sinar rawak, kekalkan bayang
    for i, (_, v, t, nn, b) in enumerate(L):
        if b in PANCAR: continue
        e = np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); w = np.clip((nn[e[:, 0]] * nn[e[:, 1]]).sum(1), 0, 1) ** 4 + 1e-3; A = coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v),) * 2).tocsr(); s = np.asarray(A.sum(1)).ravel(); P = diags(1 / np.maximum(s, 1e-9)) @ A; c = out[i]
        for _ in range(7): c = np.where(s > 0, .35 * c + .65 * (P @ c), c)
        out[i] = c
    return out
def tulis_glb(fail, K, L, C):
    B = bytearray(); J = dict(asset={'version': '2.0'}, scene=0, scenes=[{'nodes': [0]}], nodes=[{'name': 'KABIN', 'children': [], 'extras': {'warna': K.warna}}], meshes=[], materials=[], accessors=[], bufferViews=[], buffers=[]); mt = {}
    def ac(a, jenis, ct, tgt, norm=False):
        while len(B) % 4: B.append(0)
        J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=tgt)); B.extend(a.tobytes()); q = dict(bufferView=len(J['bufferViews']) - 1, componentType=ct, count=len(a) if a.ndim > 1 else a.size, type=jenis)
        if jenis == 'VEC3' and ct == 5126: q['min'] = a.min(0).tolist(); q['max'] = a.max(0).tolist()
        if norm: q['normalized'] = True
        J['accessors'].append(q); return len(J['accessors']) - 1
    gl = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    def tambah(nama, v, t, n, uv, c, bh):
        if bh not in mt: mt[bh] = len(J['materials']); J['materials'].append({'name': '_' + bh})
        at = {'POSITION': ac((gl(v) * .001).astype(np.float32), 'VEC3', 5126, 34962), 'NORMAL': ac(gl(n).astype(np.float32), 'VEC3', 5126, 34962), 'TEXCOORD_0': ac(uv.astype(np.float32), 'VEC2', 5126, 34962)}
        if c is not None: at['COLOR_0'] = ac(np.repeat((c * 255).round().astype(np.uint8)[:, None], 4, 1) | np.array([0, 0, 0, 255], np.uint8), 'VEC4', 5121, 34962, True)
        J['meshes'].append({'name': nama, 'primitives': [{'attributes': at, 'indices': ac(t.astype(np.uint32).ravel(), 'SCALAR', 5125, 34963), 'material': mt[bh]}]}); J['nodes'].append({'name': nama, 'mesh': len(J['meshes']) - 1}); J['nodes'][0]['children'].append(len(J['nodes']) - 1)
    G = {}
    for (n, v, t, nn, b), c in zip(L, C): G.setdefault(b, []).append((v, t, nn, c))
    for b, q in G.items():  # satu jejaring setiap bahan; UV kotak (dipecah ikut arah muka)
        o = np.cumsum([0] + [len(v) for v, *_ in q]); v = np.vstack([a[0] for a in q]); t = np.vstack([a[1] + k for a, k in zip(q, o)]); nn = np.vstack([a[2] for a in q]); c = np.concatenate([a[3] for a in q]); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); d = np.abs(f).argmax(1); key = t * 3 + d[:, None]; uq, inv = np.unique(key.ravel(), return_inverse=True); vi, di = uq // 3, uq % 3; ix = np.array([[1, 2], [0, 2], [0, 1]])[di]; uv = np.take_along_axis(v[vi], ix, 1) / 8.; tambah('kab_' + b, v[vi], inv.reshape(-1, 3), nn[vi], uv, c[vi], b)
    for i, c, r, u, w, h in K.S: P = np.array([c - r * w - u * h, c + r * w - u * h, c + r * w + u * h, c - r * w + u * h]); n = np.cross(r, u); t = np.array([[0, 1, 2], [0, 2, 3]]); tambah(f'Skrin_{i}', P, t, np.tile(n, (4, 1)), np.array([[0, 1], [1, 1], [1, 0], [0, 0.]]), None, f'Skrin_{i}')
    while len(B) % 4: B.append(0)
    J['buffers'].append({'byteLength': len(B)}); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(fail, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + bytes(B))
if __name__ == '__main__':
    import time, kabin_armada; t0 = time.time(); m = sys.argv[1]; K = kabin_armada.R[m](); L = satukan(K); t1 = time.time(); C = panggang(L, int(32 if KS > 1.2 else 72)); tulis_glb(sys.argv[2], K, L, C); print(m, sum(len(q[2]) for q in L), 'segi tiga', f'{t1 - t0:.0f}s + {time.time() - t1:.0f}s', {q[0]: len(q[2]) for q in L if len(q[2]) > 9000})
