"""Rumah (dok) khas setiap drone armada: PIPIT atas tiang, LAYANG kapsul kaca berkaki tiga, RAJAWALI lapan segi, ENGGANG depoh kargo, CAMAR hangar.
Paksi mm: x ke sisi (engsel pintu di x = +-W), y hadapan, z atas; permukaan pelapik di z = H. Guna: python3 rumah.py [nama ...]  (KASAR=2 pratonton)"""
import sys, os, time, numpy as np
from multiprocessing import Pool
from sdf import *
A_ = os.path.abspath
K = os.path.join(os.path.dirname(A_(__file__)), '_binaan')
def cem(x, y, wx, wy, c, r=10): a, b = np.abs(x), np.abs(y); return smax(smax(a - wx, b - wy, r * .6), (a + b) * .7071 - (wx + wy - c) * .7071, r)
def ulang(q, j, n): return q - j * np.round(np.clip(q / j, -n, n))  # n ulangan setiap belah
def ulang2(q, j, n): return q - j * (np.clip(np.floor(q / j), -n, n - 1) + .5)  # genap
class Rumah:
    def __init__(s, W, D, H, T, c, sudut, lantai, cin, vx=2.6, kulit='Mutiara', bdn='Mutiara', lean=.55, plat=(0, 0), putar=0):
        s.W, s.D, s.H, s.T, s.c, s.sudut, s.lantai, s.cin, s.vx, s.lean, s.putar, s.kulit, s.bdn = W, D, H, T, c, sudut, lantai, cin, vx, lean, putar, kulit, bdn; s.P = {}; s.teks = []; s.skala = 1.; s.ex = (W + 27, 0, H + 4); s.ye = D * .56
    def t(s, n, f, kot, vx, tri, bh, nod='dok'): s.P[n] = (f, kot, vx, tri, bh, nod)
    def pelan(s, x, y, m=0): return cem(x, y, s.W + m, s.D + m, s.c + m * .6, min(12, s.c * .3))
    # --- pintu cengkerang ---
    def luar(s, x, y, z): return smax(s.isi(x, y, z), s.H + 7 - z, 4)  # kulit luar; bawah terbuka supaya drone muat di dalam
    def isi(s, x, y, z):
        W, D, H, T = s.W, s.D, s.H, s.T; k = min(16, T * .09); d = s.pelan(x, y, 18); q = (np.abs(x) - W - 18) * .94 + (z - H - T * s.lean) * .34; w = (np.abs(y) - D - 18) * .94 + (z - H - T * (s.lean + .13)) * .34
        return smax(smax(d, q, k), smax(w, z - H - T + .055 * T * (x / W) ** 2, k * 1.3), k)
    def pintu(s, x, y, z):
        T, H, D = s.T, s.H, s.D; tb = 13 if T > 200 else 7; d = s.luar(x, y, z); e = smax(smax(d, -(s.isi(x, y, z) + tb), 3), 2 - x, 3); a = np.abs(y)
        e = tolak(e, np.maximum(np.abs(a - D * .68 - .35 * (z - H - T * .5)) - max(1.4, s.vx * .8), -(d + max(3.5, s.vx * 1.5))), 1.2)
        u, v = s.lampu_pintu(); return tolak(e, smax(smax(petak(y, z - H - T * .42, (u + 45 * T / 290, v), v * .43), s.W * .9 - x, 4), -(d + 6 * tb / 13), 2), 4)
    def lampu_pintu(s): return s.D * .245, s.T * .155
    def hiasan(s, x, y, z): d = s.luar(x, y, z); u, v = s.lampu_pintu(); return smax(smax(np.abs(petak(y, z - s.H - s.T * .42, (u + 45 * s.T / 290 + 6, v + 6), v * .43 + 6)) - 1.7, s.W * .9 - x, 1), np.abs(d) - 1.6, .8)
    def ledp(s, x, y, z): d = s.luar(x, y, z); u, v = s.lampu_pintu(); return smax(smax(petak(y, z - s.H - s.T * .42, (u, max(2.4, v * .07)), 2.4), s.W * .9 - x, 1), np.abs(d + 5.2 * (1 if s.T > 200 else .55)) - 1.8, .6)
    def dalam(s, x, y, z): tb, w = (10, 14) if s.T > 200 else (5.5, 5); d = s.isi(x, y, z) + tb; return smax(smax(smax(d, -(d + w), 1), 9 - x, 2), s.H + 16 - z, 1)
    # --- dek ---
    def dek(s, x, y, z): H = s.H; d = smax(s.pelan(x, y, 22), np.abs(z - H + 9) - 14, 7); return tolak(d, smax(s.pelan(x, y, -38 if s.W > 300 else -18), H - 3 - z, 3), 4)
    def leddek(s, x, y, z): m = -29 if s.W > 300 else -11; return smax(np.abs(s.pelan(x, y, m)) - (2.2 if s.W > 300 else 1.5), np.abs(z - s.H - 2.5) - 2.6, 1.2)
    def pad(s, x, y, z): return smax(s.pelan(x, y, -40 if s.W > 300 else -20), np.abs(z - s.H + 5) - 5, 2)
    def cincin(s, x, y, z):
        R = s.cin; k = R / 310; r = np.sqrt(x * x + y * y); d = np.minimum(np.abs(r - R) - 4 * k, np.abs(r - R - 17 * k) - 1.2 * k); a, b = (np.abs(x), np.abs(y)) if not s.putar else (np.abs(y), np.abs(x))
        return smax(np.minimum(d, np.minimum(np.maximum(np.abs(a - 72 * k) - 13 * k, b - 105 * k), np.maximum(a - 72 * k, b - 12 * k))), np.abs(z - s.H) - .9, .5)
    def engsel(s, x, y, z):
        big = s.W > 300; r = 13 if big else 7; h = 46 if big else 24; g = 23 if big else 12; a = np.abs(x) - s.ex[0]; b = np.abs(np.abs(y)) - s.ye; d = silinder(a, z - s.ex[2], b, r, h, r * .22)
        return tolak(d, np.maximum(np.abs(np.abs(ulang(b, g, 1)) - g / 2) - .8, r - 1 - np.sqrt(a * a + (z - s.ex[2]) ** 2)), .6)
    def tutup(s):  # bahagian sepunya
        W, D, H, T, v = s.W, s.D, s.H, s.T, s.vx; m = 40; big = W > 300; LU = ((-W - m, -D - m, H - 30), (W + m, D + m, H + 12)); PT = ((-2, -D - 26, H), (W + 24, D + 26, H + T + 3)); u, w = s.lampu_pintu(); u += 45 * T / 290 + 14; w += 14
        s.t('dek', s.dek, LU, 2 if big else 1.2, 30000, 'CatGelap'); s.t('led', s.leddek, ((-W, -D, H - 2), (W, D, H + 8)), 1.4 if big else .8, 12000, 'LED'); s.t('pad', s.pad, ((-W, -D, H - 12), (W, D, H + 2)), 2.6 if big else 1.4, 3000, 'Getah')
        R = s.cin * 1.08 + 4; s.t('cincin', s.cincin, ((-R, -R, H - 2), (R, R, H + 2)), 1.1 if big else .6, 16000, 'Emas'); hx, e = s.ex[0], (15, 48) if big else (9, 27); s.t('engsel', s.engsel, [((hx - e[0], q * s.ye - e[1], H - 13), (hx + e[0], q * s.ye + e[1], H + 20)) for q in ((1, -1) if s.ye else (1,))], .9 if big else .5, 9000, 'Titan')
        if s.kulit: s.t('p_kulit', s.pintu, PT, v, 130000, s.kulit, 'dok_pintu'); s.t('p_dalam', s.dalam, PT, v * 1.1, 36000, 'Gelap', 'dok_pintu'); LP = ((W * .88, -u, H + T * .42 - w), (W + 24, u, H + T * .42 + w)); s.t('p_emas', s.hiasan, LP, .9 if big else .5, 12000, 'Emas', 'dok_pintu'); s.t('p_led', s.ledp, LP, .8 if big else .45, 3000, 'LED', 'dok_pintu')
    # --- butang kecemasan dan palam pada muka belakang (-y) ---
    def alat(s, X, zE, zP, yb, kabel=True):
        s.t('estop_t', lambda x, y, z: tolak(kotak(x - X, y - yb + 10, z - zE, (34, 9, 34), 6), silinder(x - X, z - zE, y - yb + 20, 26, 4, 1), 1), ((X - 42, yb - 26, zE - 40), (X + 42, yb + 4, zE + 40)), .8, 4000, 'Kuning')
        s.t('estop', lambda x, y, z: np.minimum(silinder(x - X, z - zE, y - yb + 22, 14, 14, 1), silinder(x - X, z - zE, y - yb + 34, 23, 7, 4)), ((X - 28, yb - 46, zE - 30), (X + 28, yb - 1, zE + 30)), .8, 5000, 'Merah')
        def palam(x, y, z):
            d = 1e9
            for zz in (zP, zP - 55): d = np.minimum(d, smin(silinder(x - X, z - zz, y - yb + 21, 15, 16, 2), kapsul(x, y, z, (X, yb - 34, zz), (X + 4, yb - 66, zz - 22), 8), 6))
            return d
        s.t('palam', palam, ((X - 22, yb - 80, zP - 95), (X + 28, yb, zP + 22)), .8, 6000, 'Gelap')
        L = []
        for k, zz in enumerate((zP, zP - 55)): p = [np.array((X + 4, yb - 66, zz - 20.)), np.array((X + 8 + 14 * k, yb - 86 - 10 * k, zz - 90.)), np.array((X - 62 + 40 * k, yb - 76 - 12 * k, 22.)), np.array((X - 212 + 60 * k, yb - 46., 9.)), np.array((X - 272 + 30 * k, yb + 124, 9.))]; q = [((1 - t) ** 4 * p[0] + 4 * (1 - t) ** 3 * t * p[1] + 6 * (1 - t) ** 2 * t ** 2 * p[2] + 4 * (1 - t) * t ** 3 * p[3] + t ** 4 * p[4]) for t in np.linspace(0, 1, 13)]; L += list(zip(q, q[1:]))
        def kbl(x, y, z):
            d = 1e9
            for a, b in L: d = np.minimum(d, kapsul(x, y, z, a, b, 7.5))
            return d
        if kabel: s.t('kabel', kbl, ((X - 290, yb - 122, 0), (X + 50, yb + 135, zP - 10)), 1.7, 9000, 'Getah')
    def kaki(s, px, py, h=(95, 70, 27)):
        def f(x, y, z): a, b = np.abs(x) - px, np.abs(y) - py; d = kotak(a, b, z - h[2], h, 8); return tolak(d, petak(ulang(a, 58, 1), z - 28, (15, 17), 14), 2)
        s.t('kaki', f, ((-px - h[0] - 5, -py - h[1] - 5, -2), (px + h[0] + 5, py + h[1] + 5, 2 * h[2] + 4)), 2.4, 16000, 'Gelap')
def tulisan(s, isi, saiz, zt, yb, xt=0, saiz_pad=None, ypad=None):
    s.teks.append((isi, saiz, (xt, yb, zt), (1, 0, 0), (0, 0, 1)))
    if saiz_pad: s.teks.append((isi, saiz_pad, *(((0, ypad, s.H), (1, 0, 0), (0, 1, 0)) if not s.putar else ((ypad, 0, s.H), (0, -1, 0), (1, 0, 0)))))
R = {}
def pipit():  # sarang kecil atas tiang ramping
    s = R['pipit'] = Rumah(182, 178, 620, 104, 44, 110, .039, 118, 1.2, kulit='Mutiara', lean=.5); W, D, H = s.W, s.D, s.H; Z = H - 74
    def bdn(x, y, z): d = smax(s.pelan(x, y, 4), np.abs(z - Z) - 56, 9); d = smax(d, s.pelan(x, y, 4) * .8 - (z - Z + 26) * .6, 10); d = tolak(d, np.maximum(np.abs(z - Z - 30) - 1.1, -(d + 3)), 1); k = ulang(z - Z - 2, 9, 2); return tolak(d, smax(petak(y, k, (92, 2.4), 2.2), W - 6 - np.abs(x), 1.5), 1.5)
    s.t('badan', bdn, ((-W - 10, -D - 10, Z - 62), (W + 10, D + 10, Z + 60)), 1.5, 60000, 'Mutiara')
    def tiang(x, y, z): t = np.clip((z - 40) / (Z - 90), 0, 1); w = 1 - .22 * np.sin(np.pi * t); d = smax(petak(x, y, (62, 44), 22) + (1 - w) * 60, np.abs(z - 285) - 275, 4); return tolak(d, smax(np.abs(x) - 9, 30 - np.abs(y), 1), 1.5)
    s.t('tiang', tiang, ((-70, -52, 5), (70, 52, 565)), 1.5, 40000, 'CatGelap')
    s.t('tiang_led', lambda x, y, z: smax(petak(x, np.abs(y) - 24, (3, 3), 1.5), np.abs(z - 270) - 175, 1), ((-6, -30, 90), (6, 30, 450)), 1, 4000, 'LED')
    def kolar(x, y, z): q = petak(x, y, (72, 54), 28); return smax(np.abs(q) - 9, np.minimum(np.abs(z - 36) - 6, np.abs(z - Z + 62) - 6), 2)
    s.t('kolar', kolar, ((-90, -72, 26), (90, 72, 496)), 1.4, 16000, 'Emas')
    def tapak(x, y, z): return smax(smax(cem(x, y, 188, 172, 60, 16), np.abs(z - 16) - 14, 8), cem(x, y, 188, 172, 60, 16) * .6 + (z - 20) * .8, 4)
    s.t('tapak', tapak, ((-192, -176, 0), (192, 176, 32)), 1.6, 20000, 'CatGelap'); s.t('bolt', lambda x, y, z: tolak(silinder(np.abs(x) - 135, np.abs(y) - 118, z - 28, 9, 7, 1.4), np.maximum(kutub(np.abs(x) - 135, np.abs(y) - 118, 6)[0] - 4.5, 30 - z), .5), ((-150, -132, 20), (150, 132, 38)), 1, 5000, 'Titan')
    s.tutup(); tulisan(s, 'PIPIT', 26, Z + 8, -D, 0, 15, -112)
def layang():  # kapsul bulat berkubah kaca, tiga kaki karbon
    s = R['layang'] = Rumah(178, 178, 430, 150, 44, 112, .034, 104, 1.1, kulit=None); W, H = s.W, s.H; r_ = lambda x, y: np.sqrt(x * x + y * y); s.pelan = lambda x, y, m=0: r_(x, y) - W - m; s.ex = (W + 24, 0, H + 4); s.ye = 0.
    s.isi = lambda x, y, z: (np.sqrt((x / (W + 14)) ** 2 + (y / (W + 14)) ** 2 + (np.maximum(z - H - 34, 0) / (s.T - 34)) ** 2) - 1) * (s.T - 20)
    def bdn(x, y, z): r = r_(x, y); q = z - H + 18; d = smax(r - W - 6, np.abs(q + 45) - 45, 8); d = smax(d, (r - W + 14) * .62 - (q + 34) * .78, 22); d = tolak(d, np.maximum(np.abs(q + 30) - 1.2, -(d + 3)), 1); a, b = kutub(x, y, 24); return tolak(d, smax(smax(np.abs(b) - 5, np.abs(q + 17) - 7, 2), W - 4 - r, 1), 1.5)
    s.t('badan', bdn, ((-W - 12, -W - 12, H - 112), (W + 12, W + 12, H - 12)), 1.5, 70000, 'Cat')
    sud = [np.radians(q) for q in (90, 210, 330)]; pt = [((np.cos(a) * 92, np.sin(a) * 92, H - 88), (np.cos(a) * 285, np.sin(a) * 285, 14)) for a in sud]
    def batang(m, r1, a=0., b=1.):
        def f(x, y, z):
            d = 1e9
            for A, B in pt: A, B = np.array(A), np.array(B); d = np.minimum(d, kapsul(x, y, z, A + (B - A) * a, A + (B - A) * b, r1))
            return d
        return f
    KK = ((-300, -200, -2), (300, 312, H - 60)); s.t('kaki_k', batang(0, 11.5), KK, 1.8, 26000, 'Karbon')
    def sendi(x, y, z):
        d = 1e9
        for A, B in pt:
            f = Rangka(A, B)
            for u in (.06, .52, .93): q, v, w = f(x, y, z); d = np.minimum(d, silinder(v, w, q - f.L * u, 16.5, 9, 3))
        return d
    s.t('kaki_e', sendi, KK, 1.7, 16000, 'Emas'); 
    def tapak(x, y, z):
        d = 1e9
        for A, B in pt: d = np.minimum(d, silinder(x - F(B[0]), y - F(B[1]), z - 9, 30, 9, 5))
        return d
    s.t('kaki_t', tapak, ((-300, -200, -2), (300, 320, 20)), 1.6, 8000, 'Getah')
    s.t('modul', lambda x, y, z: smin(silinder(x, y, z - H + 128, 46, 34, 10), silinder(x, y, z - H + 172, 24, 14, 6), 4), ((-52, -52, H - 190), (52, 52, H - 88)), 1.2, 12000, 'CatGelap'); s.t('modul_e', lambda x, y, z: tiub(x, y, z - H + 150, 47.6, 40, 2.4, 1), ((-50, -50, H - 155), (50, 50, H - 145)), .8, 6000, 'Emas'); s.t('modul_l', lambda x, y, z: silinder(x, y, z - H + 187, 13, 2, 1), ((-16, -16, H - 191), (16, 16, H - 183)), .6, 2000, 'LED')
    s.tutup(); PT = ((-1, -W - 20, H), (W + 20, W + 20, H + s.T + 6))
    s.t('p_kaca', lambda x, y, z: smax(smax(smax(s.isi(x, y, z) + 2, -(s.isi(x, y, z) + 6), 1), 2 - x, 1), H + 17 - z, 1), PT, 1.6, 26000, 'Kaca', 'dok_pintu')
    def rangka(x, y, z): d = s.luar(x, y, z); e = smax(d, -(s.isi(x, y, z) + 8), 1.5); th = np.arctan2(y, np.maximum(x, 1e-3)); r = r_(x, y); rib = np.minimum(np.minimum(x - 8, z - H - 26), np.abs(r * np.sin(np.minimum(np.abs(th - .5236), np.abs(th + .5236)))) - 5); return smax(smax(e, rib, 3), 1.5 - x, 1)
    s.t('p_rangka', rangka, PT, 1.1, 70000, 'Karbon', 'dok_pintu'); s.t('p_emas', lambda x, y, z: smax(smax(np.abs(s.isi(x, y, z)) - 1.4, np.minimum(np.abs(z - H - 22) - 1.6, np.abs(x - 9) - 1.2), .6), np.maximum(2 - x, H + 8 - z), .5), PT, .9, 16000, 'Emas', 'dok_pintu'); s.t('p_led', lambda x, y, z: smax(smax(np.abs(s.luar(x, y, z)) - 1.2, np.abs(z - H - 13) - 1.8, .5), W * .55 - x, 1), PT, .9, 6000, 'LED', 'dok_pintu')
    tulisan(s, 'LAYANG', 15, H - 48, -W - 6, 0, 13, -84)
def rajawali():  # stesen lapan segi dengan laci bateri
    s = R['rajawali'] = Rumah(905, 835, 430, 545, 330, 130, .341, 520, 4.4, kulit='Cat', lean=.6); W, D, H = s.W, s.D, s.H
    LX = lambda x: ulang2(x, 250, 2); LZ = lambda z: z - 232 - 65 * np.sign(z - 232)
    def bdn(x, y, z): d = smax(s.pelan(x, y, 0), np.abs(z - 232) - 180, 16); a = np.abs(x); d = tolak(d, smax(petak(x, z - 232, (512, 142), 24), y + D - 12, 3), 4); d = tolak(d, smax(petak(y, z - 232, (420, 118), 26), W - 10 - a, 3), 4); d = tolak(d, smax(petak(x, z - 232, (440, 118), 26), D - 10 - y, 3), 4); return tolak(d, np.maximum(np.abs(z - 392) - 3.4, -(d + 6)), 1.5)
    B = ((-W - 6, -D - 6, 48), (W + 6, D + 6, 416)); s.t('badan', bdn, B, 4.2, 110000, 'CatGelap')
    def laci(x, y, z): d = kotak(LX(x), y + D - 4, LZ(z), (119, 12, 59), 6); return tolak(d, smax(petak(LX(x), LZ(z) + 14, (66, 17), 14), y + D - 3, 1), 3)  # lapan laci bateri
    BL = ((-506, -D - 12, 100), (506, -D + 20, 364)); s.t('laci', laci, BL, 2, 70000, 'Karbon'); s.t('laci_p', lambda x, y, z: kapsul(LX(x), y, LZ(z), (-52, -D + 1, -11), (52, -D + 1, -11), 5), BL, 1.4, 22000, 'Emas'); s.t('laci_l', lambda x, y, z: kotak(LX(x) - 92, y + D + 7.5, LZ(z) - 36, (9, 2, 3), 1.5), BL, 1.1, 6000, 'LED')
    def panel(x, y, z): a = np.abs(x); d = smax(petak(y, z - 232, (408, 106), 20), np.abs(a - W + 6) - 5, 2.5); d = tolak(d, smax(petak(y, ulang(z - 232, 17, 5), (350, 4.6), 4.4), W - 10 - a, 2), 2); e = smax(petak(ulang2(x, 440, 1), z - 232, (206, 106), 20), np.abs(y - D + 6) - 5, 2.5); return np.minimum(d, e)
    s.t('panel', panel, B, 3, 80000, 'Mutiara'); s.t('kekisi', lambda x, y, z: smax(petak(y, z - 232, (395, 96), 4), np.abs(np.abs(x) - W + 16) - 2, 1), B, 3, 2000, 'Gelap'); s.kaki(610, 560); s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 1.8, np.abs(z - 402) - 2.4, .8), B, 2.4, 14000, 'Emas'); s.alat(585, 305, 215, -D); s.tutup(); tulisan(s, 'RAJAWALI', 78, 0, 0, 0, 62, -640); s.teks[0] = ('RAJAWALI', 62, (-W * .33, -D - 18, H + 130), (1, 0, 0), (0, 0, 1), 'PintuKi')
def enggang():  # depoh kargo: badan beralun, bucu besi, dua peti simpanan, jalur amaran
    s = R['enggang'] = Rumah(812, 806, 520, 665, 90, 126, .388, 430, 4.2, kulit='Cat', lean=.62); W, D, H = s.W, s.D, s.H; Z = 277
    def bdn(x, y, z):
        d = smax(s.pelan(x, y, -4), np.abs(z - Z) - 225, 8); a, b = np.abs(x), np.abs(y); al = lambda q: smax(np.abs(ulang2(q, 74, 9)) - 21, 0 * q - 1, 1)
        d = tolak(d, smax(smax(al(y), np.abs(z - Z) - 178, 6), W - 24 - a + 0 * y, 8), 8); d = tolak(d, smax(smax(al(x), np.abs(z - Z) - 178, 6), D - 24 - y, 8), 8); return tolak(d, smax(petak(x + 90, z - Z, (520, 168), 18), y + D - 26, 3), 4)
    B = ((-W - 20, -D - 24, 40), (W + 20, D + 20, 510)); s.t('badan', bdn, B, 4, 170000, 'CatGelap')
    LX = lambda x: ulang2(x + 90, 508, 1)
    def peti(x, y, z): d = kotak(LX(x), y + D - 12, z - Z, (246, 14, 158), 8); d = tolak(d, np.maximum(np.abs(petak(LX(x), z - Z, (212, 124), 12)) - 2, y + D - 2), 2); return tolak(d, smax(petak(LX(x), z - Z + 92, (72, 20), 16), y + D - 6, 1), 4)
    BL = ((-620, -D - 24, 100), (440, -D + 30, 450)); s.t('peti', peti, BL, 2.4, 60000, 'Titan'); s.t('peti_p', lambda x, y, z: np.minimum(kapsul(LX(x), y, z - Z + 92, (-60, -D + 4, 0), (60, -D + 4, 0), 6.5), kotak(np.abs(LX(x)) - 170, y + D + 4, z - Z - 104, (15, 9, 24), 4)), BL, 1.4, 16000, 'Emas'); s.t('peti_l', lambda x, y, z: kotak(LX(x), y + D + 2.5, z - Z - 104, (60, 2.4, 3), 1.6), BL, 1.2, 4000, 'LED')
    def bucu(x, y, z): a, b = np.abs(x) - W + 34, np.abs(y) - D + 34; u = np.minimum(np.abs(z - 84), np.abs(z - 470)); d = smax(petak(a, b, (50, 50), 12), u - 36, 8); return tolak(tolak(d, petak(a, u, (17, 15), 12), 3), petak(b, u, (17, 15), 12), 3)
    s.t('bucu', bucu, B, 2.8, 50000, 'Titan')
    def serong(m):  # jalur amaran condong keliling
        def f(x, y, z): a, b = np.abs(x), np.abs(y); q = np.where(a - W > b - D, y, x) + z; k = np.abs(q - 64 * np.round(q / 64 + m * .5) + m * 32) - 15; return smax(smax(np.abs(s.pelan(x, y, 23)) - 1.4, np.abs(z - H + 9) - 11.5, .6), k, .6)
        return f
    s.t('amaran', serong(0), ((-W - 26, -D - 26, H - 20), (W + 26, D + 26, H + 2)), 2, 22000, 'Kuning')
    s.t('mata', lambda x, y, z: smax(np.sqrt((np.sqrt((np.abs(x) - W * .62) ** 2 + (z - H - 660) ** 2) - 24) ** 2 + (np.abs(y) - 300) ** 2) - 6, H + 643 - z, 1), ((W * .62 - 34, -312, H + 640), (W * .62 + 34, 312, H + 694)), 1.4, 9000, 'Titan', 'dok_pintu')
    s.kaki(640, 640, (110, 90, 27)); s.alat(655, 390, 285, -D - 8); s.tutup(); s.teks = [('ENGGANG', 70, (-W * .48, -D - 18, H + 160), (1, 0, 0), (0, 0, 1), 'PintuKi'), ('ENGGANG', 56, (0, -555, H), (1, 0, 0), (0, 1, 0)), ('KARGO', 22, (-90 - 254, -D - 2, Z + 12), (1, 0, 0), (0, 0, 1)), ('KARGO', 22, (-90 + 254, -D - 2, Z + 12), (1, 0, 0), (0, 0, 1))]
def camar():  # hangar panjang; dibina melintang (x = hadapan/belakang drone), diputar 90 darjah dalam aplikasi
    s = R['camar'] = Rumah(935, 1300, 400, 610, 470, 124, .207, 420, 5, kulit='Mutiara', lean=.62, putar=1); W, D, H = s.W, s.D, s.H; Z = 215
    def bdn(x, y, z): d = smax(s.pelan(x, y, 0), np.abs(z - Z) - 165, 16); d = tolak(d, smax(petak(y, z - Z, (770, 112), 26), W - 10 - np.abs(x), 3), 4); return tolak(d, np.maximum(np.abs(z - 352) - 4, -(d + 6)), 1.5)
    B = ((-W - 6, -D - 6, 40), (W + 6, D + 6, 388)); s.t('badan', bdn, B, 5, 100000, 'CatGelap')
    LY = lambda y: ulang2(y, 380, 2)
    def panel(x, y, z): a = np.abs(x); d = smax(petak(LY(y), z - Z, (182, 100), 20), np.abs(a - W + 6) - 5, 2.5); return tolak(d, smax(smax(petak(y, ulang(z - Z, 17, 4), (330, 4.6), 4.4), np.abs(np.abs(LY(y))) - 160, 2), W - 10 - a, 2), 2)
    s.t('panel', panel, B, 3.2, 90000, 'Mutiara'); s.t('kekisi', lambda x, y, z: smax(petak(y, z - Z, (360, 92), 4), np.abs(np.abs(x) - W + 16) - 2, 1), B, 3, 2000, 'Gelap'); s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 1.8, np.abs(z - 362) - 2.4, .8), B, 2.6, 14000, 'Emas'); s.kaki(560, 900)
    tkp = lambda x, y, m: petak(np.abs(y) - 520, x - 470, (330 + m, 150 + m), 70 + m); p0 = s.pintu; s.pintu = lambda x, y, z: tolak(p0(x, y, z), smax(tkp(x, y, 0), H + 420 - z, 2), 3); d0 = s.dalam; s.dalam = lambda x, y, z: tolak(d0(x, y, z), smax(tkp(x, y, 4), H + 420 - z, 2), 1)  # tingkap langit
    PT = ((280, -900, H + 440), (650, 900, H + 612)); s.t('p_kaca', lambda x, y, z: smax(smax(s.luar(x, y, z) + 4, -(s.luar(x, y, z) + 8), 1), tkp(x, y, 2), 1), PT, 3, 9000, 'Kaca', 'dok_pintu'); s.t('p_bingkai', lambda x, y, z: smax(np.abs(tkp(x, y, 3)) - 3, np.abs(s.luar(x, y, z)) - 2.4, 1), PT, 1.8, 26000, 'Emas', 'dok_pintu'); s.t('p_jalur', lambda x, y, z: smax(smax(np.abs(s.luar(x, y, z)) - 1.5, np.abs(z - H - 78) - 26, .6), 6 - x, 1), ((0, -D - 26, H + 40), (W + 26, D + 26, H + 112)), 3, 16000, 'Cat', 'dok_pintu')
    s.alat(300, 290, 205, -D); s.tutup(); s.teks = [('CAMAR', 84, (W + 18, D * .4, H + 190), (0, 1, 0), (0, 0, 1), 'PintuKa'), ('CAMAR', 84, (-W - 18, D * .4, H + 190), (0, -1, 0), (0, 0, 1), 'PintuKi'), ('CAMAR', 70, (-560, 0, H), (0, -1, 0), (1, 0, 0))]
# --- rumah armada kedua. `skala`: ukiran dibuat pada skala lain, seperti dronenya ---
rr_ = lambda x, y: np.sqrt(x * x + y * y)
def bulat(s, bawah=34):  # pelan bulat, pintu dua belahan kubah
    s.pelan = lambda x, y, m=0: rr_(x, y) - s.W - m; s.ex = (s.W + 24, 0, s.H + 4); s.ye = 0.; k = 20 if s.T < 200 else 26
    s.isi = lambda x, y, z: (np.sqrt((x / (s.W + 14)) ** 2 + (y / (s.W + 14)) ** 2 + (np.maximum(z - s.H - bawah, 0) / (s.T - bawah)) ** 2) - 1) * (s.T - k)
def kelip():  # tanglung kaca atas tangkai, macam kelip-kelip hinggap di pokok berembang
    s = R['kelip'] = Rumah(178, 178, 780, 150, 44, 112, .0119, 104, 1.1, kulit=None); s.skala = 1 / 3; bulat(s); W, H = s.W, s.H
    def bdn(x, y, z): r = rr_(x, y); q = z - H + 12; ro = lengkung([(-150, 22), (-120, 34), (-84, 74), (-48, 132), (-18, 172), (0, 178)])(q); d = smax(smax((r - ro) * .72, q, 6), -150 - q, 3); a, b = kutub(x, y, 12); return garis_(d, np.abs(b) - .0, 1.4)
    def garis_(d, p, w): return tolak(d, np.maximum(np.abs(p) - w, -(d + 2.6)), 1.2)
    s.t('badan', bdn, ((-W - 4, -W - 4, H - 164), (W + 4, W + 4, H - 8)), 1.4, 60000, 'Cat')
    def kelopak(x, y, z):  # enam kelopak memeluk mangkuk
        r = rr_(x, y); a, b = kutub(x, y, 6, np.pi / 12); q = z - H + 12; ro = lengkung([(-150, 24), (-120, 37), (-84, 78), (-48, 137), (-18, 178), (0, 186)])(q); lb = lengkung([(-150, 10), (-110, 22), (-70, 34), (-30, 20), (-6, 1)])(q); return smax(smax(np.abs(r - ro) * .72 - 2.2, np.abs(b) - lb, 2), np.maximum(q + 4, -148 - q), 2)
    s.t('kelopak', kelopak, ((-W - 14, -W - 14, H - 164), (W + 14, W + 14, H - 10)), 1.2, 60000, 'Emas')
    P = [np.array(p, float) for p in ((-70, 0, 30), (-120, 0, 260), (70, 0, 420), (0, 0, H - 156))]; q = [((1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]) for t in np.linspace(0, 1, 15)]
    def tangkai(x, y, z):
        d = 1e9
        for a, b in zip(q, q[1:]): d = np.minimum(d, kapsul(x, y, z, a, b, 12.5))
        return d
    s.t('tangkai', tangkai, ((-110, -20, 14), (60, 20, H - 140)), 1.5, 14000, 'Karbon')
    def daun(x, y, z):
        d = 1e9
        for i, sg in ((5, -1), (8, 1), (10, -1)):
            c = q[i]; u, v, w = (x - F(c[0])) * sg, y, z - F(c[2]); t = np.clip(u / 118, 0, 1); lb = 27 * np.sin(np.pi * t ** .8); zz = w - 46 * t + 34 * t * t - .006 * v * v; d = np.minimum(d, smax(smax(np.abs(zz) * .8 - 1.8, np.abs(v) - lb, 1), np.maximum(-u, u - 118), 1))
        return d
    s.t('daun', daun, ((-190, -32, 180), (190, 32, 620)), 1.3, 30000, 'Emas')
    def titik(x, y, z):  # titik cahaya kelip-kelip di hujung ranting
        d = 1e9
        for i, sg in ((5, -1), (8, 1), (10, -1)): c = q[i]; d = np.minimum(d, bola(x - F(c[0] + sg * 124), y, z - F(c[2] + 13), 7.5))
        return d
    s.t('titik', titik, ((-190, -10, 180), (190, 10, 620)), 1.1, 6000, 'LED')
    s.t('tapak', lambda x, y, z: np.minimum(silinder(x, y, z - 11, 150, 11, 6), silinder(x + 70, y, z - 30, 26, 16, 8)), ((-154, -154, 0), (154, 154, 48)), 1.6, 20000, 'CatGelap'); s.t('tapak_e', lambda x, y, z: tiub(x, y, z - 21.5, 136, 131, 2.2, 1), ((-140, -140, 18), (140, 140, 25)), 1, 14000, 'Emas'); s.t('tapak_l', lambda x, y, z: smax(np.abs(rr_(x, y) - 150) - 1.4, np.abs(z - 10) - 1.8, .6), ((-154, -154, 7), (154, 154, 13)), .9, 14000, 'LED')
    s.tutup(); PT = ((-1, -W - 20, H), (W + 20, W + 20, H + s.T + 6))
    s.t('p_kaca', lambda x, y, z: smax(smax(smax(s.isi(x, y, z) + 2, -(s.isi(x, y, z) + 6), 1), 2 - x, 1), H + 17 - z, 1), PT, 1.6, 26000, 'Kaca', 'dok_pintu')
    def rangka(x, y, z): d = s.isi(x, y, z); g = kutub(x, y, 12, np.pi / 12); rib = np.minimum(np.minimum(x - 6, z - H - 20), np.minimum(np.abs(g[1]) - 2.4, rr_(x, y) - 34)); return smax(smax(smax(d, -(d + 7), 1.5), rib, 2), np.maximum(1.5 - x, H + 7 - z), 1)
    s.t('p_rangka', rangka, PT, 1.1, 70000, 'Emas', 'dok_pintu')
    s.teks = [('KELIP', 13, (0, -84, H), (1, 0, 0), (0, 1, 0))]
def tebuan():  # sarang heksagon: panel sel madu, pintu bersegi
    s = R['tebuan'] = Rumah(232, 292, 300, 172, 90, 116, .0594, 118, 1.3, kulit='Cat', lean=.55); W, D, H = s.W, s.D, s.H
    s.pelan = lambda x, y, m=0: smax(np.abs(x) - W - m, np.abs(x) * .5 + np.abs(y) * .866 - (D + m) * .866 - (0 * m), 6)
    def isi(x, y, z): k = 10; T = s.T; d = s.pelan(x, y, 16); q = (np.abs(x) - W - 16) * .9 + (z - H - T * .42) * .44; w = (np.abs(x) * .5 + np.abs(y) * .866 - (D + 16) * .866) * .86 + (z - H - T * .5) * .5; return smax(smax(d, q, k), smax(w, z - H - T, k), k)
    s.isi = isi; s.ye = 96
    sel = lambda x, y, z: np.where(np.abs(x) * .5 + np.abs(y) * .866 - D * .866 > np.abs(x) - W, 0, 0)  # (tidak digunakan untuk pahatan)
    def bdn(x, y, z):
        d = smax(s.pelan(x, y, 0), np.abs(z - H / 2 - 8) - H / 2 + 22, 7); a, b = np.abs(x), np.abs(y); hdp = s.pelan(x, y, 0); sisi = a - W > a * .5 + b * .866 - D * .866; u = np.where(sisi, y, (b * .5 - a * .866) * np.sign(y) * np.sign(x)); g = heks(u, z - 150, 46) - 19.5
        return tolak(d, smax(smax(g, -(hdp + 11), 2), np.abs(z - 150) - 96, 2), 2)
    B = ((-W - 6, -D - 62, 24), (W + 6, D + 62, H - 10)); s.t('badan', bdn, B, 2, 150000, 'CatGelap')
    def madu(x, y, z): a, b = np.abs(x), np.abs(y); hdp = s.pelan(x, y, 0); sisi = a - W > a * .5 + b * .866 - D * .866; u = np.where(sisi, y, (b * .5 - a * .866) * np.sign(y) * np.sign(x)); return smax(smax(np.abs(hdp + 9) - 2.4, heks(u, z - 150, 46) - 18.6, 1), np.abs(z - 150) - 94, 1)
    s.t('madu', madu, B, 1.8, 90000, 'Emas'); s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 1.7, np.abs(z - 266) - 3, .8), B, 1.5, 20000, 'LED'); s.t('kaki', lambda x, y, z: smax(s.pelan(x, y, -34), np.abs(z - 16) - 16, 5), B[:1] + ((W, D + 50, 34),) if False else ((-W, -D - 40, -2), (W, D + 40, 34)), 2.2, 8000, 'Getah')
    s.tutup(); s.teks = [('TEBUAN', 20, (0, -152, H), (1, 0, 0), (0, 1, 0))]
def purnama():  # bulan bulat berkawah, terbelah dua bila pintu dibuka
    s = R['purnama'] = Rumah(262, 262, 300, 556, 60, 128, .2368, 218, 3, kulit='Mutiara'); bulat(s, 60); W, H, T = s.W, s.H, s.T; RS = 320.; ZS = H + 236
    s.isi = lambda x, y, z: np.sqrt(x * x + y * y + (z - ZS) ** 2) - RS
    KW = [(18, 12, 60), (-34, 8, 46), (58, 32, 40), (-8, 48, 34), (-62, 34, 54), (34, -18, 30), (76, -8, 40), (-78, -12, 32), (8, -24, 26), (-50, 60, 26), (45, 62, 34), (-20, -14, 22), (30, 38, 20), (70, 58, 24)]
    def kws(x, y, z):  # kawah cetek berbibir
        d, e_ = 1e9, 0.
        for a, e, r in KW: a, e = np.radians(a), np.radians(e); L = RS + r * .82; d = np.minimum(d, np.sqrt((x - F(L * np.cos(e) * np.cos(a))) ** 2 + (y - F(L * np.cos(e) * np.sin(a))) ** 2 + (z - ZS - F(L * np.sin(e))) ** 2) - r)
        return d
    PT = ((-2, -RS - 4, H), (RS + 4, RS + 4, H + T + 4))
    s.t('p_bulan', lambda x, y, z: tolak(smax(smax(smax(s.isi(x, y, z), H + 7 - z, 4), 2 - x, 3), -(s.isi(x, y, z) + 18), 3), kws(x, y, z), 7), PT, 2.6, 170000, 'Mutiara', 'dok_pintu')
    s.kulit = None; s.t('p_dalam', lambda x, y, z: smax(smax(smax(s.isi(x, y, z) + 19, -(s.isi(x, y, z) + 25), 1), 9 - x, 2), H + 16 - z, 1), PT, 4, 30000, 'Gelap', 'dok_pintu')
    s.t('p_emas', lambda x, y, z: smax(tiub(x, y, z - ZS, RS + 17, RS - 6, 5, 2), 3 - x, .6), ((-2, -RS - 20, ZS - 8), (RS + 20, RS + 20, ZS + 8)), 1.9, 40000, 'Emas', 'dok_pintu'); s.t('p_led', lambda x, y, z: smax(smax(np.abs(rr_(x, y) - RS - 17) - 1.4, np.abs(z - ZS) - 2, .6), 5 - x, 1), ((-2, -RS - 22, ZS - 5), (RS + 22, RS + 22, ZS + 5)), 1.4, 20000, 'LED', 'dok_pintu')
    def bdn(x, y, z): r = rr_(x, y); d = smax(r - lengkung([(0, 290), (34, 286), (110, 196), (190, 186), (254, 246), (292, 276)])(z), np.abs(z - 146) - 144, 8); a, b = kutub(x, y, 20); return tolak(d, smax(smax(np.abs(b) - 8, np.abs(z - 150) - 60, 3), -(d + 9), 2), 2)
    s.t('badan', bdn, ((-300, -300, 0), (300, 300, 294)), 2.4, 90000, 'CatGelap'); s.t('gelang', lambda x, y, z: np.minimum(np.sqrt((rr_(x, y) - 288) ** 2 + (z - 34) ** 2) - 6, np.sqrt((rr_(x, y) - 272) ** 2 + (z - 276) ** 2) - 6), ((-298, -298, 24), (298, 298, 286)), 2.2, 50000, 'Emas')
    s.t('cahaya', lambda x, y, z: smax(np.abs(rr_(x, y) - 287) - 5, np.abs(z - 13) - 4, 2), ((-300, -300, 7), (300, 300, 19)), 2, 20000, 'LED'); s.tutup(); s.teks = [('PURNAMA', 22, (0, -200, H), (1, 0, 0), (0, 1, 0))]
def cakera():  # pelabuhan bulat berkubah, tingkap keliling dan tanjakan bercahaya
    s = R['cakera'] = Rumah(1130, 1130, 340, 1060, 60, 128, .3838, 700, 5, kulit='Cat'); bulat(s, 90); W, H, T = s.W, s.H, s.T; k_ = s.kulit; s.kulit = None; PT = ((-2, -W - 26, H), (W + 26, W + 26, H + T + 6)); g = lambda x, y: kutub(x, y, 12, np.pi / 12)
    tkp = lambda x, y, z, m: smax(petak(g(x, y)[1], z - H - 330, (86 + m, 118 + m), 70), 300 - rr_(x, y), 2)
    def kulit(x, y, z): i = s.isi(x, y, z); d = smax(smax(smax(i, -(i + 26), 4), 3 - x, 4), H + 7 - z, 4); d = tolak(d, tkp(x, y, z, 0), 4); a, b = kutub(x, y, 12); d = tolak(d, smax(smax(np.abs(b) - 3.4, 240 - rr_(x, y), 1), -(i + 9), 1), 2); return tolak(d, np.maximum(np.minimum(np.abs(z - H - 640), np.abs(z - H - 120)) - 4, -(i + 10)), 2)
    s.t('p_kulit', kulit, PT, 6, 190000, 'Cat', 'dok_pintu'); s.t('p_kaca', lambda x, y, z: smax(smax(smax(s.isi(x, y, z) + 8, -(s.isi(x, y, z) + 15), 1), tkp(x, y, z, 4), 2), 6 - x, 1), PT, 4.5, 30000, 'Kaca', 'dok_pintu')
    s.t('p_bing', lambda x, y, z: smax(smax(np.abs(tkp(x, y, z, 5)) - 6, np.abs(s.isi(x, y, z)) - 6, 2), 5 - x, 1), PT, 3.6, 90000, 'Emas', 'dok_pintu'); s.t('p_dalam', lambda x, y, z: smax(smax(smax(smax(s.isi(x, y, z) + 36, -(s.isi(x, y, z) + 48), 2), -tkp(x, y, z, 14), 4), 12 - x, 2), H + 18 - z, 1), PT, 7, 50000, 'Gelap', 'dok_pintu')
    s.t('p_led', lambda x, y, z: smax(smax(np.abs(s.isi(x, y, z) + 3) - 3.4, np.minimum(np.abs(z - H - 640), np.abs(z - H - 120)) - 3.4, 1), 14 - x, 1), PT, 2.8, 50000, 'LED', 'dok_pintu'); s.t('p_mahkota', lambda x, y, z: smax(np.minimum(silinder(x, y, z - H - T + 6, 150, 22, 8), tiub(x, y, z - H - T - 14, 96, 74, 14, 5)), 3 - x, 1), ((-2, -160, H + T - 30), (160, 160, H + T + 26)), 3, 16000, 'Titan', 'dok_pintu')
    def bdn(x, y, z): r = rr_(x, y); d = smax(r - lengkung([(0, 1128), (60, 1120), (150, 1060), (240, 1078), (322, 1140)])(z), np.abs(z - 164) - 162, 12); a, b = kutub(x, y, 36); return tolak(d, smax(smax(np.abs(b) - 58, np.abs(z - 150) - 70, 14), -(d + 18), 4), 5)
    s.t('badan', bdn, ((-W - 16, -W - 16, 0), (W + 16, W + 16, 330)), 6, 150000, 'CatGelap'); s.t('gelang', lambda x, y, z: np.minimum(np.sqrt((rr_(x, y) - 1116) ** 2 + (z - 66) ** 2), np.sqrt((rr_(x, y) - 1136) ** 2 + (z - 300) ** 2)) - 11, ((-W - 24, -W - 24, 50), (W + 24, W + 24, 316)), 4.6, 80000, 'Emas'); s.t('cahaya', lambda x, y, z: smax(smax(np.abs(rr_(x, y) - 1052) - 6, np.abs(z - 150) - 5, 2), np.abs(kutub(x, y, 36)[1]) - 50, 2), ((-1070, -1070, 140), (1070, 1070, 160)), 4, 50000, 'LED')
    # tangga servis di belakang
    def tgg(x, y, z):
        d = 1e9
        for i in range(5): d = np.minimum(d, kotak(x, y + 1128 + 70 * (4 - i) + 20, z - 34 - 62 * i, (250, 62, 34 + 0 * i), 6))
        return d
    s.t('tangga', tgg, ((-256, -1500, -2), (256, -1080, 322)), 5, 12000, 'Titan'); s.t('tangga_l', lambda x, y, z: np.minimum.reduce([kotak(x, y + 1128 + 70 * (4 - i) + 82, z - 62 - 62 * i, (236, 3, 3.4), 2) for i in range(5)]), ((-245, -1500, 40), (245, -1190, 330)), 3, 8000, 'LED')
    s.t('susur', lambda x, y, z: np.minimum(np.minimum(kapsul(np.abs(x), y, z, (268, -1476, 300), (268, -1150, 590), 10), kapsul(np.abs(x), y, z, (268, -1476, 0), (268, -1476, 300), 10)), kapsul(np.abs(x), y, z, (268, -1160, 300), (268, -1160, 582), 10)), ((-282, -1490, 0), (282, -1136, 604)), 4, 12000, 'Emas')
    s.tutup(); s.teks = [('CAKERA', 92, (0, -880, H), (1, 0, 0), (0, 1, 0))]
def kilat():  # hangar siluman bersegi dengan pengadang ekzos
    s = R['kilat'] = Rumah(770, 985, 360, 560, 260, 126, .1742, 420, 4.4, kulit='Cat', lean=.5); W, D, H, T = s.W, s.D, s.H, s.T
    s.pelan = lambda x, y, m=0: smax(smax(np.abs(x) - W - m, np.abs(y) - D - m, 4), np.abs(x) * .62 + np.abs(y) * .785 - (W * .62 + D * .785 - 150 + m), 6)
    def isi(x, y, z): a, b = np.abs(x), np.abs(y); q = z - H; d = s.pelan(x, y, 18); f1 = (a - W - 18) * .93 + (q - T * .40) * .37; f2 = (a * .42 + (q - T) * .907); f3 = (b - D - 18) * .86 + (q - T * .34) * .51; f4 = a * .3 + b * .52 + (q - T - 480) * .8; return smax(smax(smax(d, f1, 5), smax(f2, f3, 5), 5), f4, 5)
    s.isi = isi; tkp = lambda x, y, m: smax(np.abs(np.abs(y) - 30 - .55 * (x - 300)) - 0 * m - 34 - m, np.abs(x - 430) - 190 - m, 4)
    p0 = s.pintu; s.pintu = lambda x, y, z: tolak(p0(x, y, z), smax(np.abs(np.abs(y) - 420 - .7 * np.abs(x - 420)) - 5, -(s.luar(x, y, z) + 9), 1), 2)
    s.t('p_chev', lambda x, y, z: smax(smax(np.abs(s.luar(x, y, z)) - 1.8, np.minimum.reduce([np.abs(np.abs(x - 400) * .62 + y * .785 - q) for q in (-330, -230, -130)]) - 15, .8), np.maximum(np.abs(x - 400) - 230, H + 300 - z), 1), ((150, -720, H + 280), (660, 60, H + T + 10)), 2.6, 40000, 'Emas', 'dok_pintu')
    s.t('p_l2', lambda x, y, z: smax(smax(np.abs(s.luar(x, y, z) + 1) - 2.4, np.abs(np.abs(y) - 420 - .7 * np.abs(x - 420)) - 4, .8), 30 - x, 1), ((0, -D - 30, H), (W + 30, D + 30, H + T + 10)), 2.6, 50000, 'LED', 'dok_pintu')
    def bdn(x, y, z): d = smax(s.pelan(x, y, 0), np.abs(z - 190) - 148, 6); c = np.abs(x) - W + 60; d = smax(d, (s.pelan(x, y, 0) + 60) * .7 - (z - 60) * .72, 5); return tolak(d, smax(smax(np.abs(ulang(y + .8 * np.abs(z - 200), 92, 6)) - 24, np.abs(z - 200) - 84, 3), W - 26 - np.abs(x), 3), 4)
    s.t('badan', bdn, ((-W - 6, -D - 6, 30), (W + 6, D + 6, 344)), 4.6, 120000, 'CatGelap'); s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 2, np.abs(z - 314) - 4, .8), ((-W - 6, -D - 6, 300), (W + 6, D + 6, 326)), 2.8, 26000, 'Emas'); s.kaki(540, 720, (110, 100, 34))
    def adang(x, y, z): q = y + D + 330; d = smax(np.abs((q + 0) * .82 + (z - 330) * .57) - 13, np.maximum(np.abs(x) - 400, np.maximum(40 - z, z - 640)), 4); d = tolak(d, smax(np.abs(ulang(z - 340, 62, 4)) - 13, np.abs(np.abs(x) - 195) - 160, 8), 3); return np.minimum(d, smax(np.minimum(np.abs(x), np.abs(np.abs(x) - 370)) - 13, np.maximum(np.maximum((q + 0) * .82 + (z - 330) * .57, -(q + 260 + 0 * z)), np.maximum(20 - z, z - 560)), 4))
    s.t('pengadang', adang, ((-406, -D - 600, 14), (406, -D - 60, 646)), 6, 60000, 'Titan'); s.t('pengadang_t', lambda x, y, z: kotak(x, y + D + 380, z - 14, (430, 240, 14), 6), ((-436, -D - 624, -2), (436, -D - 134, 30)), 5, 3000, 'Gelap'); s.t('pengadang_l', lambda x, y, z: kapsul(np.abs(x), y, z, (30, -D - 547, 640), (380, -D - 547, 640), 6), ((-390, -D - 556, 630), (390, -D - 538, 650)), 2.4, 4000, 'LEDMerah')
    s.tutup(); s.teks = [('KILAT', 74, (0, -760, H), (1, 0, 0), (0, 1, 0))]
def garuda():  # hangar gergasi: pintu besar bertingkap, tangga dan susur keliling
    s = R['garuda'] = Rumah(700, 935, 190, 620, 200, 118, .9288, 330, 4.6, kulit='Cat', lean=.6, putar=1); s.skala = 5.; s.lantai = .9288 / 5; W, D, H, T = s.W, s.D, s.H, s.T
    B = ((-W - 6, -D - 6, 14), (W + 6, D + 6, 180)); s.t('badan', lambda x, y, z: tolak(tolak(smax(s.pelan(x, y, 0), np.abs(z - 97) - 78, 8), smax(petak(ulang2(y, 230, 3), z - 97, (96, 44), 10), W - 14 - np.abs(x), 3), 3), smax(petak(ulang2(x, 230, 2), z - 97, (96, 44), 10), D - 14 - np.abs(y), 3), 3), B, 4.6, 110000, 'CatGelap')
    s.t('panel', lambda x, y, z: smax(smax(np.minimum(np.maximum(petak(ulang2(y, 230, 3), z - 97, (90, 38), 7), W - 16 - np.abs(x)), np.maximum(petak(ulang2(x, 230, 2), z - 97, (90, 38), 7), D - 16 - np.abs(y))), np.abs(s.pelan(x, y, -9)) - 4, 1.5), -np.abs(ulang(z - 97, 11, 3)) + 1.6, 1.4), B, 3.2, 120000, 'Titan')
    s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 2, np.abs(z - 164) - 3.4, .8), B, 2.6, 26000, 'Emas'); s.t('jalur_l', lambda x, y, z: smax(np.abs(s.pelan(x, y, 1)) - 1.8, np.abs(z - 30) - 2.6, .8), B, 2.4, 26000, 'LED'); s.kaki(500, 720, (120, 110, 16))
    tkp = lambda x, y, m: petak(ulang2(y, 280, 2), x - 380, (100 + m, 130 + m), 40 + m); p0 = s.pintu; s.pintu = lambda x, y, z: tolak(p0(x, y, z), smax(tkp(x, y, 0), H + 420 - z, 2), 3); d0 = s.dalam; s.dalam = lambda x, y, z: tolak(d0(x, y, z), smax(tkp(x, y, 4), H + 420 - z, 2), 1)
    PT = ((230, -600, H + 420), (530, 600, H + T + 4)); s.t('p_kaca', lambda x, y, z: smax(smax(s.luar(x, y, z) + 4, -(s.luar(x, y, z) + 8), 1), tkp(x, y, 2), 1), PT, 3, 14000, 'Kaca', 'dok_pintu'); s.t('p_bingkai', lambda x, y, z: smax(np.abs(tkp(x, y, 3)) - 3, np.abs(s.luar(x, y, z)) - 2.4, 1), PT, 2, 40000, 'Emas', 'dok_pintu')
    # tangga dan susur tangan pada saiz manusia (1 unit = 5 mm)
    def tgg(x, y, z): return np.minimum.reduce([kotak(np.abs(x) - W - 150 + 27 * i, y, z - 9 - 20 * i, (15, 130, 9), 2) for i in range(5)] + [kapsul(np.abs(x) - W, np.abs(y) - 132, z, (150, 0, 2), (30, 0, 92), 5)])
    TG = [((W + 14, -142, -2), (W + 176, 142, 112))]; s.t('tangga', tgg, TG, 2.4, 20000, 'Titan'); s.t('tangga_s', lambda x, y, z: np.minimum(np.minimum(kapsul(np.abs(x) - W, np.abs(y) - 132, z, (150, 0, 180), (30, 0, 272), 3.6), kapsul(np.abs(x) - W, np.abs(y) - 132, z, (150, 0, 0), (150, 0, 180), 3.4)), np.minimum(kapsul(np.abs(x) - W, np.abs(y) - 132, z, (30, 0, 90), (30, 0, 272), 3.4), kapsul(np.abs(x) - W, np.abs(y) - 132, z, (90, 0, 46), (90, 0, 226), 3))), [((W + 22, -140, -2), (W + 158, 140, 280))], 1.6, 20000, 'Emas'); s.t('tangga_l', lambda x, y, z: np.minimum.reduce([kotak(np.abs(x) - W - 166.4 + 27 * i, y, z - 15 - 20 * i, (1.2, 122, 1.8), .8) for i in range(5)]), [((W + 54, -126, 8), (W + 170, 126, 100))], 1.3, 8000, 'LED')
    s.tutup(); s.teks = [('GARUDA', 96, (W + 18, D * .42, H + 200), (0, 1, 0), (0, 0, 1), 'PintuKa'), ('GARUDA', 96, (-W - 18, D * .42, H + 200), (0, -1, 0), (0, 0, 1), 'PintuKi'), ('GARUDA', 60, (-460, 0, H), (0, -1, 0), (1, 0, 0))]
def jerung():  # dok kapal: dinding beralun seperti ombak, tingkap bulat kapal di sisi
    s = R['jerung'] = Rumah(585, 1130, 330, 660, 230, 128, .226, 400, 4.4, kulit='Cat', lean=.56); W, D, H, T = s.W, s.D, s.H, s.T; i0 = s.isi
    s.isi = lambda x, y, z: smax(i0(x, y, z), (z - H - T) * .97 + .00008 * y * y + .05 * np.abs(x), 30)  # bumbung melengkung seperti lunas terbalik
    omb = lambda y, z, k: np.abs((z - H - 118 - 58 * k) - 17 * np.sin(y * .0105 + k * 1.1)); tk_ = lambda y, z, m: np.sqrt((np.abs(np.abs(y) - 560) - 0) ** 2 + (z - H - 330) ** 2) - 104 - m; p0, d0 = s.pintu, s.dalam
    s.pintu = lambda x, y, z: tolak(tolak(p0(x, y, z), smax(np.minimum(omb(y, z, 0), omb(y, z, 1)) - 4.5, -(s.luar(x, y, z) + 9), 1), 2), smax(tk_(y, z, 0), W * .55 - x, 4), 5); s.dalam = lambda x, y, z: tolak(d0(x, y, z), smax(tk_(y, z, 5), W * .55 - x, 2), 2); PT = ((W * .6, -700, H + 190), (W + 30, 700, H + 470))
    s.t('p_kaca', lambda x, y, z: smax(smax(s.luar(x, y, z) + 5, -(s.luar(x, y, z) + 10), 1), smax(tk_(y, z, 3), W * .6 - x, 1), 1), PT, 3.4, 12000, 'Kaca', 'dok_pintu'); s.t('p_bing', lambda x, y, z: smax(smax(np.abs(tk_(y, z, 8)) - 9, np.abs(s.luar(x, y, z) - 2) - 7, 3), W * .6 - x, 1), PT, 2.6, 50000, 'Emas', 'dok_pintu')
    s.t('p_omb', lambda x, y, z: smax(smax(np.minimum(omb(y, z, 0), omb(y, z, 1)) - 3.4, np.abs(s.luar(x, y, z) + 5) - 2.6, 1), 60 - x, 1), ((40, -D - 30, H + 60), (W + 30, D + 30, H + 230)), 2.6, 60000, 'LED', 'dok_pintu')
    def bdn(x, y, z): d = smax(s.pelan(x, y, 0), np.abs(z - 178) - 136, 9); d = smax(d, (s.pelan(x, y, 0) + 90) * .8 - (z - 40) * .6, 14); return tolak(d, smax(smax(np.abs(np.sin(y * .0105 + z * .011)) * 78 - 20, np.abs(z - 200) - 70, 4), W - 24 - np.abs(x), 4), 5)
    s.t('badan', bdn, ((-W - 6, -D - 6, 38), (W + 6, D + 6, 318)), 4.6, 110000, 'CatGelap'); s.t('jalur', lambda x, y, z: smax(np.abs(s.pelan(x, y, 0)) - 2, np.minimum(np.abs(z - 296) - 4, np.abs(z - 276) - 1.6), .8), ((-W - 6, -D - 6, 270), (W + 6, D + 6, 304)), 2.6, 34000, 'Emas'); s.kaki(400, 740, (100, 100, 34)); s.tutup(); s.teks = [('JERUNG', 78, (0, -830, H), (1, 0, 0), (0, 1, 0))]
def pari():  # kerang mutiara gergasi yang terbelah dua, berusuk emas
    s = R['pari'] = Rumah(1420, 1460, 340, 680, 60, 128, .195, 620, 6, kulit=None); W, D, H, T = s.W, s.D, s.H, s.T; dl = lambda x, y, m=0.: (np.sqrt((x / (W + m)) ** 2 + (y / (D + m)) ** 2 + 1e-6) - 1) * W
    s.pelan = lambda x, y, m=0: dl(x, y, m); s.ye = 0.; nr = 26
    def isi(x, y, z): r = np.sqrt((x / (W + 16)) ** 2 + (y / (D + 16)) ** 2 + 1e-6); g = np.abs(np.sin(np.arctan2(x, y + D * .35) * nr * .5)); k = 30 * g ** .7 * np.clip(r * 1.6 - .25, 0, 1); q = (r ** 4 + (np.maximum(z - H - 120, 0) / (T - 120)) ** 4 + 1e-9) ** .25; return (q - 1) * T * .82 - 4 + k * .8
    s.isi = isi; PT = ((-2, -D - 60, H), (W + 60, D + 60, H + T + 40))
    s.t('p_kulit', lambda x, y, z: smax(smax(smax(isi(x, y, z), -(isi(x, y, z) + 24), 4), 3 - x, 4), H + 7 - z, 4), PT, 6.4, 210000, 'Mutiara', 'dok_pintu'); s.t('p_rusuk', lambda x, y, z: smax(smax(smax(np.abs(np.sin(np.arctan2(x, y + D * .35) * nr * .5)) * np.sqrt(x * x + (y + D * .35) ** 2) / nr * 2 - 5.5, np.abs(isi(x, y, z) - 1) - 5, 2), 12 - x, 2), H + 40 - z, 2), PT, 4.2, 120000, 'Emas', 'dok_pintu'); s.t('p_dalam', lambda x, y, z: smax(smax(smax(isi(x, y, z) + 32, -(isi(x, y, z) + 42), 2), 12 - x, 2), H + 18 - z, 1), PT, 9, 40000, 'Kulit', 'dok_pintu')
    s.t('p_led', lambda x, y, z: smax(smax(np.abs(isi(x, y, z) + 8) - 8, np.abs(z - H - 16) - 4.5, 2), 12 - x, 1), ((-2, -D - 60, H + 4), (W + 60, D + 60, H + 28)), 3.4, 40000, 'LED', 'dok_pintu')
    def bdn(x, y, z): r = dl(x, y); g = np.abs(np.sin(np.arctan2(x, y + D * .35) * nr * .5)) ** .7; ro = lengkung([(20, -420), (60, -330), (150, -170), (240, -60), (322, 0)])(z); return smax(r - ro + 22 * g, np.abs(z - 171) - 151, 10) * .8
    s.t('badan', bdn, ((-W - 8, -D - 8, 14), (W + 8, D + 8, 330)), 6.4, 150000, 'Mutiara'); s.t('jalur', lambda x, y, z: np.sqrt(dl(x, y, 4) ** 2 + (z - 318) ** 2) - 9, ((-W - 20, -D - 20, 304), (W + 20, D + 20, 332)), 4.4, 50000, 'Emas'); s.t('tapakr', lambda x, y, z: smax(dl(x, y) + 400, np.abs(z - 13) - 13, 4), ((-W + 380, -D + 380, -2), (W - 380, D - 380, 30)), 7, 6000, 'Titan'); s.t('mutiara', lambda x, y, z: bola(np.abs(x) - 600, y + 1010, z - H - 62, 62), ((500, -1080, H - 6), (670, -940, H + 130)) and ((-670, -1080, H - 6), (670, -940, H + 130)), 4, 12000, 'Mutiara')
    s.tutup(); s.teks = [('PARI', 96, (0, 960, H), (1, 0, 0), (0, 1, 0))]
for f_ in (pipit, layang, rajawali, enggang, camar, kelip, tebuan, purnama, cakera, kilat, garuda, jerung, pari): f_()
def kerja(q):
    m, n = q; f, kot, vx, tri, bh, nod = R[m].P[n]; vx *= float(os.environ.get('KASAR', 1)); t0 = time.time()
    try:
        if isinstance(kot, list):  # kotak kecil kanan, dicermin ke kiri
            v = np.zeros((0, 3)); nn = v; t = np.zeros((0, 3), int)
            for k in kot: a, c, d = jejaring(f, k, vx, tri / 2 / len(kot)); g = np.array([-1, 1, 1.]); j = len(v); t = np.vstack([t, c + j, c[:, ::-1] + j + len(a)]); v = np.vstack([v, a, a * g]); nn = np.vstack([nn, d, d * g])
        else: v, t, nn = jejaring(f, kot, vx, tri); lo, hi = np.array(kot[0]) - v.min(0), v.max(0) - np.array(kot[1])
        pot = '' if isinstance(kot, list) or max(lo.max(), hi.max()) < vx * 1.2 else f' !! TERPOTONG {lo.round()} {hi.round()}'
    except Exception as e: return f'{m}/{n}: GAGAL {type(e).__name__} {e}'
    np.savez(f'{K}/rumah_{m}/{n}.npz', v=v, t=t, n=nn, bahan=bh, nod=nod); return f'{m}/{n}: {len(t)}, {time.time() - t0:.0f}s{pot}'
if __name__ == '__main__':
    L = []
    for m in [q for q in sys.argv[1:] if q in R] or R:
        os.makedirs(f'{K}/rumah_{m}', exist_ok=True); pil = [q for q in sys.argv[1:] if q not in R]
        L += [(m, n) for n in R[m].P if not pil or any(n.startswith(w) for w in pil)]
    with Pool(4) as p:
        for r in p.imap_unordered(kerja, L, chunksize=1): print(r, flush=True)
