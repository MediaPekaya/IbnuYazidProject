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
        s.W, s.D, s.H, s.T, s.c, s.sudut, s.lantai, s.cin, s.vx, s.lean, s.putar, s.kulit, s.bdn = W, D, H, T, c, sudut, lantai, cin, vx, lean, putar, kulit, bdn; s.P = {}; s.teks = []; s.ex = (W + 27, 0, H + 4); s.ye = D * .56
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
for f_ in (pipit, layang, rajawali, enggang, camar): f_()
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
