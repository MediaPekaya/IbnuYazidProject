"""Kenderaan kecemasan (kereta polis, ambulans, jentera bomba, lori kontraktor, helikopter) diukir dengan SDF: badan melengkung, lurah pintu, cermin, rim, jalur dan tulisan sebenar.
mm; x kanan, y hadapan, z atas, asalan di tanah. Guna: FON=fon.ttf python3 kecemasan.py keluar.json [nama ...]   KASAR=1.6 pratonton. Kemudian padatpejal.mjs pejal.json pejal.bin keluar.json"""
import os, sys, json, numpy as np; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sdf import *; import kabin
from scipy.ndimage import distance_transform_edt, map_coordinates
from PIL import Image, ImageDraw, ImageFont
A_ = np.abs; mn = lambda *L: __import__('functools').reduce(np.minimum, L)
# bahan: warna, tanda (lihat src/pejal.js: 255 biasa, 200 lampu, 120 kaca, 80/40 lampu berkelip merah/biru, 225 krom, 240 getah dan plastik hitam, 180 jalur pantul cahaya)
W = dict(Putih=('#eef0f1', 255), Merah=('#b80d14', 255), Biru=('#0b2a7c', 255), BiruG=('#0a1738', 255), Kuning=('#f2b90f', 255), Jingga=('#e8720c', 255), Kaca=('#06090c', 120), Krom=('#c9ccd0', 225), Aluminium=('#a9adb2', 225), Hitam=('#0e0f11', 240), Tayar=('#121213', 240), Kelabu=('#4b4f55', 240), Sasis=('#17181a', 240),
         Lampu=('#fff4dc', 200), LampuBelakang=('#c20a10', 200), Isyarat=('#ff8a10', 200), Merah80=('#ff1020', 80), Biru40=('#1040ff', 40), PKuning=('#d9e021', 180), PPutih=('#dfe4e8', 180), PMerah=('#d01018', 180), PBiru=('#1238b0', 180), Kayu=('#6d4a2a', 240), Pasir=('#9a8361', 240))
class K_:
    def __init__(s): s.P = {}; s.L = []
    def t(s, nama, f, kot, vx, tri, bahan): s.P[nama] = (f, kot, vx, tri, bahan); return s
def poli(a, b, P):  # jarak bertanda ke poligon 2D
    P = np.array(P, float); d = None; s = None
    for i in range(len(P)):
        p, q = P[i], P[i - 1]; ex, ey = q - p; wx, wy = a - F(p[0]), b - F(p[1]); t = np.clip((wx * F(ex) + wy * F(ey)) / F(ex * ex + ey * ey), 0, 1); bx, by = wx - F(ex) * t, wy - F(ey) * t; dd = bx * bx + by * by; d = dd if d is None else np.minimum(d, dd)
        c1, c2, c3 = b >= F(p[1]), b < F(q[1]), F(ex) * wy > F(ey) * wx; g = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s = np.where(g, -1, 1) if s is None else np.where(g, -s, s)
    return np.sqrt(d) * s
def garis(a, b, L):  # jarak ke garis patah 2D
    d = None
    for (x0, y0), (x1, y1) in zip(L, L[1:]): ex, ey = x1 - x0, y1 - y0; t = np.clip(((a - F(x0)) * F(ex) + (b - F(y0)) * F(ey)) / F(ex * ex + ey * ey), 0, 1); q = (a - F(x0) - F(ex) * t) ** 2 + (b - F(y0) - F(ey) * t) ** 2; d = q if d is None else np.minimum(d, q)
    return np.sqrt(d)
def tulis(teks, tinggi, fon=None):
    f = ImageFont.truetype(fon or os.environ['FON'], 120)
    try: f.set_variation_by_axes([700] if len(f.get_variation_axes()) == 1 else [a['maximum'] if a['name'] in (b'Weight', 'Weight') and a['maximum'] < 800 else 700 if a['name'] in (b'Weight', 'Weight') else a['default'] for a in f.get_variation_axes()])
    except Exception: pass
    b = f.getbbox(teks); im = Image.new('L', (b[2] - b[0] + 60, b[3] - b[1] + 60)); ImageDraw.Draw(im).text((30 - b[0], 30 - b[1]), teks, 255, f, stroke_width=3, stroke_fill=255); g = np.array(im) > 127; d = distance_transform_edt(~g) - distance_transform_edt(g); s = tinggi / (b[3] - b[1]); h, w = d.shape
    def q(u, v): u, v = np.broadcast_arrays(u, v); return (map_coordinates(d, [h / 2 - v / s, u / s + w / 2], order=1, mode='nearest') * s).astype(F)
    q.l = (w - 60) * s; return q
def lurah(d, g, dalam=7, l=5): return d + F(dalam) * np.exp(-(g / F(l)) ** 2)
def roda(K, n, x, y, R, l, rim='Krom', jari=5, ganda=False, r1=.62, vx=6):
    """tayar berbunga, rim berjejari dan cakera brek; simetri kiri kanan"""
    kx = (x - l / 2 - 12, x + l / 2 + 12); L = [(-1, 'l'), (1, 'r')]
    for s, h in L:
        kot = ((min(s * kx[0], s * kx[1]), y - R - 6, -4), (max(s * kx[0], s * kx[1]), y + R + 6, 2 * R + 6))
        def ty(X, Y, Z, s=s): a, b, c = Y - F(y), Z - F(R), X * s - F(x); r = np.sqrt(a * a + b * b); d = tolak(silinder(a, b, c, R, l / 2, 34), silinder(a, b, c, R * r1, l, 4), 8); th = np.arctan2(b, a) * F(R); g = A_(c) - l * .16; g2 = A_(th / 46 - np.round(th / 46) + 0) * 46; return np.maximum(d, np.where(r > R - 14, np.maximum(8 - A_(g), 0) * .8 - (R - r) * 0, -9) + (r - R) * .9 if False else smax(d, -(np.maximum(A_(g) - 5, R - 9 - r)), 2))
        K.t(f'{n}ty{h}', ty, kot, vx, 1500, 'Tayar')
        def rm(X, Y, Z, s=s):
            a, b, c = Y - F(y), Z - F(R), X * s - F(x); r = np.sqrt(a * a + b * b); Rr = R * r1 + 4; muka = l / 2 - 14 - 26 * np.clip(1 - r / Rr, 0, 1); bibir = np.maximum(np.maximum(r - Rr, Rr - 20 - r), A_(c) - l / 2 + 10); cak = np.maximum(r - Rr + 8, A_(c - l * .05) - 12) if not ganda else np.maximum(r - Rr + 6, A_(c - l * .22) - 14)
            u, v = kutub(a, b, jari, .3); j = smax(smax(A_(v) - (R * .052 + u * .055), A_(c - muka + 10) - 10, 5), np.maximum(r - Rr + 4, -u), 3); hb = silinder(a, b, c - (l / 2 - 30), R * .15, 22, 5); d = np.minimum(smin(j, bibir, 6), hb)
            if ganda: u2, v2 = kutub(a, b, 10); d = np.minimum(tolak(np.maximum(r - Rr + 4, A_(c - l * .32) - 8), np.hypot(u2 - Rr * .68, v2) - R * .075, 4), np.minimum(bibir, smin(silinder(a, b, c - l * .38, R * .22, 34, 8), 1e4, 1))); u3, v3 = kutub(a, b, 10, .31); d = np.minimum(d, silinder(u3 - Rr * .42, v3, c - l * .36, R * .035, 12, 2))
            return d
        K.t(f'{n}rm{h}', rm, kot, vx * .8, 2600, rim)
        K.t(f'{n}ck{h}', lambda X, Y, Z, s=s: silinder(Y - F(y), Z - F(R), X * s - F(x) + F(l * .12), R * r1 - 8, 8, 2), kot, vx * 1.4, 160, 'Sasis')
def spatbor(K, n, y, R, r, x0, x1): K.t(n, lambda X, Y, Z: smax(np.maximum(A_(np.hypot(Y - F(y), Z - F(R)) - F(r - 4)) - 7, F(R - 60) - Z), np.minimum(A_(A_(X) - F((x0 + x1) / 2)) - F((x1 - x0) / 2), np.maximum(np.hypot(Y - F(y), Z - F(R)) - F(r), A_(A_(X) - F(x0 - 6)) - 8)), 2), ((-x1 - 4, y - r - 6, R - 66), (x1 + 4, y + r + 6, R + r + 6)), 12, 900, 'Sasis')  # rongga roda
def lampubar(K, y, z, l, n=4, d=135, vx=6):
    K.t('barB', lambda X, Y, Z: smin(kotak(X, Y - F(y), Z - F(z), (l / 2, d, 26), 18), np.minimum(kotak(A_(X) - l * .33, Y - F(y), Z - F(z - 32), (26, d * .7, 24), 6), 1e4), 6), ((-l / 2 - 3, y - d - 3, z - 60), (l / 2 + 3, y + d + 3, z + 30)), vx, 700, 'Hitam'); w = (l - 30) / n
    for i in range(n): c = -l / 2 + 15 + w * (i + .5); K.t(f'bar{i}', lambda X, Y, Z, c=c: smax(kotak(X - F(c), Y - F(y), Z - F(z + 62), (w / 2 - 5, d - 8, 48), 34), -(Z - F(z + 24)), 3), ((c - w / 2, y - d, z + 20), (c + w / 2, y + d, z + 114)), vx, 420, 'Merah80' if i < n / 2 else 'Biru40')
def pisah(K, nama, badan, kot, vx, tri, dasar, jalur):  # jalur (nama, kawasan(X,Y,Z), bahan, tri) memotong badan supaya sempadan warna tajam tanpa bertindih
    def asas(X, Y, Z): d = badan(X, Y, Z); return np.maximum(d, -mn(*[j[1](X, Y, Z) for j in jalur])) if jalur else d
    K.t(nama, asas, kot, vx, tri, dasar)
    for i, (n, f, bh, tr) in enumerate(jalur): atas = [j[1] for j in jalur[:i]]; K.t(nama + n, lambda X, Y, Z, f=f, atas=atas: np.maximum(badan(X, Y, Z), np.maximum(f(X, Y, Z), -mn(*[a(X, Y, Z) for a in atas])) if atas else f(X, Y, Z)), kot, vx, tr, bh)

def polis():
    """SUV peronda: badan melengkung, rumah kaca condong, jalur biru dan tulisan POLIS"""
    K = K_(); yf, yb, R = 1335, -1335, 362
    S = [(2150, 300), (2262, 420), (2275, 700), (2205, 905), (2000, 985), (1080, 1110), (-2130, 1165), (-2235, 1010), (-2262, 700), (-2215, 380), (-2080, 300)]
    lb = lambda Y, Z: 915 - 150 * np.clip((A_(Y - 10) - 1500) / 760, 0, 1.2) ** 2.2 - 46 * np.clip((Z - 820) / 340, 0, 1) ** 2 - 40 * np.clip((560 - Z) / 260, 0, 1) ** 2
    lb2 = lambda Y, Z: 905 - 210 * np.clip((A_(Y - 10) - 1500) / 760, 0, 1.2) ** 2 - 72 * np.clip((Z - 820) / 340, 0, 1) ** 2 - 40 * np.clip((560 - Z) / 260, 0, 1) ** 2 + 12 * np.exp(-((Z - 905) / 34) ** 2) - 10 * np.exp(-((Z - 640) / 90) ** 2)
    def bawah(X, Y, Z): return smax(poli(Y, Z, S) - 0, (A_(X) - lb2(Y, Z)) * .95, 90)
    G = [(1130, 1040), (330, 1625), (60, 1688), (-1250, 1700), (-1900, 1590), (-2110, 1080)]
    gw = lambda Z: 846 - 215 * np.clip((Z - 1090) / 600, 0, 1.1) ** 1.25
    def rumah(X, Y, Z): return smax(poli(Y, Z, G), (A_(X) - gw(Z)) * .94, 60)
    sisi = lambda Y, Z: mn(poli(Y, Z, [(745, 1160), (232, 1545), (-215, 1580), (-215, 1160)]), poli(Y, Z, [(-300, 1160), (-300, 1580), (-1130, 1570), (-1130, 1160)]), poli(Y, Z, [(-1215, 1165), (-1215, 1560), (-1560, 1520), (-1790, 1190)])) - 22
    def kaca(X, Y, Z): kd = smax(sisi(Y, Z), 560 - A_(X), 3); dp = smax(smax(A_(X) - (gw(Z) - 95), 215 - Y, 3), smax(1125 - Z, Z - 1600, 3), 30); bl = smax(smax(A_(X) - (gw(Z) - 110), Y + 1760, 3), smax(1190 - Z, Z - 1540, 3), 34); return mn(kd, dp, bl)
    pintu = lambda Y, Z: mn(garis(Y, Z, [(880, 1130), (905, 560), (800, 430), (-240, 430), (-258, 1160)]), garis(Y, Z, [(-258, 430), (-930, 430), (-1010, 640), (-1175, 840), (-1175, 1160)]))
    ark = lambda Y, Z, r: np.minimum(np.hypot(Y - yf, Z - R), np.hypot(Y - yb, Z - R)) - r
    def badan(X, Y, Z):
        d = smin(bawah(X, Y, Z), rumah(X, Y, Z), 60); s = np.where(A_(X) > 700, pintu(Y, Z), F(99)); h = np.where(Z > 900, np.where(Y > 1000, A_(A_(X) - (745 - 60 * np.clip((Y - 1000) / 1100, 0, 1))), F(99)), F(99)); h = np.where((Y > 1000) & (Y < 2140), h, F(99)); ek = np.where(Y < -1800, garis(A_(X), Z, [(690, 1180), (740, 760), (560, 600), (0, 600)]), F(99))
        d = lurah(lurah(lurah(d, s), h), ek); d = tolak(d, np.maximum(ark(Y, Z, 418), 560 - A_(X)), 10); d = tolak(d, smax(kaca(X, Y, Z), -(rumah(X, Y, Z) + 16), 1), 4); d = np.maximum(d, 330 - Z)
        gr = np.maximum(petak(X, Z - 700, (560, 88), 40), 2050 - Y); d = tolak(d, np.maximum(gr, -(bawah(X, Y, Z) + 34)), 6); lt = np.maximum(petak(A_(X) - 665, Z - 830 + (A_(X) - 665) * -.12, (165, 44), 34), 1880 - Y); return tolak(d, np.maximum(lt, -(bawah(X, Y, Z) + 20)), 4)
    kot = ((-930, -2275, 320), (930, 2290, 1712)); T1 = tulis('POLIS', 190); T2 = tulis('POLIS', 210); T3 = tulis('POLIS', 120)
    pisah(K, 'badan', badan, kot, 9.5, 26000, 'Putih', [
        ('ts', lambda X, Y, Z: np.maximum(np.where(X > 0, T1(Y * 1. - 330 + 0, Z - 770), T1(-(Y - 330), Z - 770)), 700 - A_(X)), 'PPutih', 2600),
        ('th', lambda X, Y, Z: np.maximum(np.maximum(T2(-X, 1560 - Y), 900 - Z), 1300 - Y), 'Biru', 1800),
        ('jb', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 770 - (Y + 200) * .02) - 135, 600 - A_(X)), np.maximum(-(Y + 2050), Y - 1880 + (Z - 770) * .9)), 'Biru', 7000),
        ('jk', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 610 - (Y + 200) * .02) - 22, 600 - A_(X)), np.maximum(-(Y + 2050), Y - 2010)), 'PKuning', 2400)])
    K.t('kaca', lambda X, Y, Z: smax(smax(rumah(X, Y, Z) + 9, kaca(X, Y, Z) - 5, 2), -(rumah(X, Y, Z) + 40), 2), ((-900, -2200, 1100), (900, 1150, 1700)), 9, 4200, 'Kaca')
    K.t('trim', lambda X, Y, Z: mn(smax(smax(A_(ark(Y, Z, 440)) - 26, A_(X) - lb2(Y, Z) - 10, 6), np.maximum(700 - A_(X), 290 - Z), 4), smax(kotak(A_(X) - 850, Y, Z - 345, (62, 960, 70), 26), 330 - Z - 60, 2), tolak(smax(smax(bawah(X, Y, Z) - 5, Z - 420, 8), 290 - Z, 3), ark(Y, Z, 418), 4), smax(smax(petak(A_(X) - 640, Z - 540, (150, 60), 40), A_(bawah(X, Y, Z) - 1) - 8, 3), 2000 - Y, 3), smax(smax(petak(X, Z - 470, (430, 34), 24), A_(bawah(X, Y, Z) - 1) - 8, 3), 2000 - Y, 3)), ((-940, -2290, 285), (940, 2300, 820)), 10, 6000, 'Hitam')
    K.t('grilB', lambda X, Y, Z: np.maximum(np.maximum(petak(X, Z - 700, (562, 90), 40), A_(bawah(X, Y, Z) + 32) - 7), 2000 - Y), ((-580, 2000, 600), (580, 2290, 800)), 8, 500, 'Hitam')
    K.t('gril', lambda X, Y, Z: np.maximum(np.maximum(petak(X, Z - 700, (560, 88), 40), A_(bawah(X, Y, Z) + 14) - 8), np.maximum(np.minimum(A_((Z - 700) / 44 - np.round((Z - 700) / 44)) * 44 - 7, 12 - A_(petak(X, Z - 700, (560, 88), 40)) * 1. + 0 - 0 * X if False else A_(petak(X, Z - 700, (552, 80), 36)) - 8), 2000 - Y)), ((-580, 2000, 600), (580, 2290, 800)), 6, 3000, 'Krom')
    K.t('lampuD', lambda X, Y, Z: np.maximum(np.maximum(petak(A_(X) - 665, Z - 830 + (A_(X) - 665) * -.12, (160, 39), 32), A_(bawah(X, Y, Z) + 9) - 13), 1880 - Y), ((-850, 1880, 760), (850, 2290, 900)), 6, 1500, 'Lampu')
    K.t('lampuB', lambda X, Y, Z: np.maximum(np.maximum(poli(A_(X), Z, [(430, 960), (900, 905), (900, 1050), (760, 1075), (430, 1015)]) - 6, A_(bawah(X, Y, Z)) - 6), Y + 1960), ((-930, -2290, 880), (930, -1950, 1100)), 7, 900, 'LampuBelakang')
    K.t('cermin', lambda X, Y, Z: smin(np.sqrt(((A_(X) - 1000) / 118) ** 2 + ((Y - 700 - (A_(X) - 1000) * -.2) / 78) ** 2 + ((Z - 1195) / 76) ** 2) * 78 - 78, kapsul(A_(X), Y, Z, (850, 700, 1135), (960, 705, 1160), 22), 20), ((-1125, 600, 1100), (1125, 800, 1280)), 8, 1500, 'Hitam')
    K.t('pemegang', lambda X, Y, Z: mn(*[kotak(A_(X) - 893, Y - F(y), Z - 985, (17, 95, 15), 12) for y in (-130, -1050)]), ((-915, -1150, 965), (915, -30, 1005)), 5, 700, 'Putih')
    K.t('relbumbung', lambda X, Y, Z: mn(kapsul(A_(X), Y, Z, (560, 60, 1722), (560, -1420, 1728), 15), kapsul(A_(X), Y, Z, (560, 60, 1722), (575, 150, 1660), 14), kapsul(A_(X), Y, Z, (560, -1420, 1728), (575, -1520, 1670), 14)), ((-600, -1540, 1640), (600, 170, 1745)), 7, 900, 'Hitam')
    PL = lambda s: tulis(s, 62); P1 = PL('POLIS 999')
    K.t('plat', lambda X, Y, Z: mn(kotak(X, Y - 2290, Z - 520, (240, 6, 52), 4), kotak(X, Y + 2268, Z - 830, (240, 6, 52), 4)), ((-245, -2280, 460), (245, 2300, 890)), 8, 200, 'Hitam')
    K.t('platT', lambda X, Y, Z: mn(np.maximum(P1(-X, Z - 520), A_(Y - 2297) - 3), np.maximum(P1(X, Z - 830), A_(Y + 2275) - 3)), ((-245, -2280, 460), (245, 2302, 890)), 5, 1700, 'Putih')
    K.t('sasis', lambda X, Y, Z: mn(kotak(X, Y, Z - 330, (720, 2050, 60), 20), silinder(Y - yf, Z - R, X, 60, 720, 5), silinder(Y - yb, Z - R, X, 60, 720, 5)), ((-730, -2060, 265), (730, 2060, 430)), 22, 300, 'Sasis')
    lampubar(K, -230, 1775, 1180, 6); spatbor(K, 'spd', yf, R, 418, 562, 880); spatbor(K, 'spb', yb, R, 418, 562, 880); roda(K, 'd', 792, yf, R, 235); roda(K, 'b', 792, yb, R, 235); return K, 2.3

def ambulans():
    """van bumbung tinggi: hadapan menyerong, pintu gelangsar, jalur pantul cahaya, bintang kehidupan"""
    K = K_(); yf, yb, R = 1900, -1560, 355
    S = [(2700, 330), (2830, 440), (2850, 760), (2790, 1010), (2560, 1190), (1760, 2080), (1330, 2440), (900, 2540), (-2700, 2540), (-2800, 2440), (-2830, 900), (-2800, 380), (-2700, 330)]
    w = lambda Y, Z: 1000 - 190 * np.clip((Y - 1900) / 950, 0, 1.1) ** 2.2 - 95 * np.clip((Z - 1150) / 1400, 0, 1) ** 1.6 - 26 * np.clip((620 - Z) / 280, 0, 1) ** 2 + 9 * np.exp(-((Z - 860) / 26) ** 2)
    def luar(X, Y, Z): return smax(poli(Y, Z, S), (A_(X) - w(Y, Z)) * .97, 110)
    dw = lambda X, Y, Z: np.maximum(np.maximum(A_(X) - (w(Y, Z) - 120), 1500 - Y), smax(1250 - Z + 0, Z - 2060, 20))
    sisi = lambda Y, Z: poli(Y, Z, [(2130, 1330), (1640, 1880), (1160, 1910), (1160, 1330)]) - 30
    sisi2 = lambda Y, Z: petak(Y - 420, Z - 1640, (440, 230), 60)
    blk = lambda X, Y, Z: np.maximum(petak(A_(X) - 410, Z - 1760, (285, 300), 60), Y + 2650)
    def kaca(X, Y, Z): return mn(dw(X, Y, Z), np.maximum(mn(sisi(Y, Z), sisi2(Y, Z)), 600 - A_(X)), blk(X, Y, Z))
    ark = lambda Y, Z, r: np.minimum(np.hypot(Y - yf, Z - R), np.hypot(Y - yb, Z - R)) - r
    pintu = lambda Y, Z: mn(garis(Y, Z, [(2260, 1250), (2330, 900), (2230, 760)]), garis(Y, Z, [(1420, 480), (1060, 480), (1060, 2000), (1650, 2000), (2260, 1250)]), garis(Y, Z, [(1000, 440), (1000, 2080), (-260, 2080), (-260, 440), (1000, 440)]), garis(Y, Z, [(-260, 1180), (-2300, 1180)]))
    def badan(X, Y, Z):
        l = luar(X, Y, Z); g = np.where(A_(X) > 720, pintu(Y, Z), F(99)); b = np.where(Y < -2700, np.minimum(A_(X), garis(A_(X), Z, [(800, 520), (800, 2200), (0, 2200)])), F(99)); h = np.where((Y > 2150) & (Z > 1000), garis(A_(X), Y, [(700, 2150), (690, 2700), (560, 2790), (0, 2800)]), F(99)); d = lurah(lurah(lurah(l, g), b), h); d = tolak(d, np.maximum(ark(Y, Z, 415), 600 - A_(X)), 10); d = tolak(d, np.maximum(kaca(X, Y, Z), -(l + 16)), 4)
        gr = np.maximum(petak(X, Z - 830, (480, 95), 40), 2500 - Y); lt = np.maximum(poli(A_(X), Z, [(560, 800), (850, 860), (850, 1120), (700, 1080), (580, 960)]) - 14, 2300 - Y); return np.maximum(tolak(tolak(d, np.maximum(gr, -(l + 34)), 5), np.maximum(lt, -(l + 20)), 4), 360 - Z)
    T = tulis('AMBULANS', 250); T2 = tulis('AMBULANS', 150); T3 = tulis('999', 230)
    def bintang(a, b, r): u, v = kutub(a, b, 6, np.pi / 6); return np.maximum(A_(v) - r * .2, u - r)
    kot = ((-1010, -2840, 350), (1010, 2860, 2550)); sx = lambda X, Y: np.where(X > 0, Y, -Y)
    pisah(K, 'badan', badan, kot, 11.5, 30000, 'Putih', [
        ('ts', lambda X, Y, Z: np.maximum(np.where(X > 0, T(Y + 1310, Z - 2230), T(-(Y + 1310), Z - 2230)), 600 - A_(X)), 'Merah', 4200),
        ('bt', lambda X, Y, Z: np.maximum(np.minimum(bintang(Y + 1320, Z - 1680, 260), np.maximum(bintang(A_(X) - 0, Z - 9e4, 1), 0) + 9e3), 600 - A_(X)), 'PBiru', 1500),
        ('th', lambda X, Y, Z: np.maximum(np.maximum(T2(-X, Z - 1085), 2480 - Y), 900 - Z), 'Merah', 2400),
        ('tb', lambda X, Y, Z: np.maximum(T2(X, Z - 1320), Y + 2650), 'Merah', 1800),
        ('jm', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 1010) - 100, np.minimum(620 - A_(X), Y + 2700)), Y - 2380 + (Z - 1010) * .8), 'PMerah', 7000),
        ('jk', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 838) - 48, np.minimum(620 - A_(X), Y + 2700)), Y - 2440 + (Z - 838) * .8), 'PKuning', 5200)])
    K.t('kaca', lambda X, Y, Z: smax(smax(luar(X, Y, Z) + 9, kaca(X, Y, Z) - 5, 2), -(luar(X, Y, Z) + 42), 2), ((-1000, -2840, 1200), (1000, 2700, 2120)), 11, 4200, 'Kaca')
    K.t('trim', lambda X, Y, Z: mn(smax(smax(A_(ark(Y, Z, 436)) - 24, A_(X) - w(Y, Z) - 9, 6), np.maximum(760 - A_(X), 320 - Z), 4), tolak(smax(smax(luar(X, Y, Z) - 7, Z - 520 + 60 * np.clip((A_(Y) - 2500) / 200, 0, 1) * -1, 10), 315 - Z, 4), ark(Y, Z, 415), 4)), ((-1020, -2850, 310), (1020, 2870, 830)), 11, 6500, 'Hitam')
    K.t('gril', lambda X, Y, Z: np.maximum(np.maximum(petak(X, Z - 830, (478, 93), 40), A_(luar(X, Y, Z) + 22) - 10), np.maximum(-A_((Z - 830) / 46 - np.round((Z - 830) / 46)) * 46 + 7, 2450 - Y)), ((-490, 2450, 720), (490, 2860, 940)), 7, 1800, 'Hitam')
    K.t('lampuD', lambda X, Y, Z: np.maximum(np.maximum(poli(A_(X), Z, [(560, 800), (850, 860), (850, 1120), (700, 1080), (580, 960)]) - 9, A_(luar(X, Y, Z) + 10) - 8), 2300 - Y), ((-890, 2300, 770), (890, 2870, 1150)), 7, 1000, 'Lampu')
    K.t('lampuB', lambda X, Y, Z: np.maximum(np.maximum(petak(A_(X) - 885, Z - 1180, (62, 300), 30), A_(luar(X, Y, Z)) - 7), Y + 2600), ((-1000, -2850, 860), (1000, -2600, 1500)), 8, 700, 'LampuBelakang')
    K.t('cermin', lambda X, Y, Z: smin(kotak(A_(X) - 1115, Y - 1990, Z - 1420, (85, 55, 165), 42), kapsul(A_(X), Y, Z, (930, 2020, 1330), (1090, 1995, 1340), 24), 20), ((-1210, 1900, 1240), (1210, 2070, 1600)), 9, 1300, 'Hitam')
    K.t('pemegang', lambda X, Y, Z: mn(*[kotak(A_(X) - F(x), Y - F(y), Z - F(z), (18, 90, 17), 12) for x, y, z in ((1003, 1190, 1130), (1006, -120, 1130))], kotak(X - 70, Y + 2836, Z - 1130, (16, 16, 110), 10)), ((-1026, -2860, 1010), (1026, 1290, 1245)), 6, 900, 'Hitam')
    K.t('rel', lambda X, Y, Z: mn(kotak(A_(X) - 985, Y + 1250, Z - 1190, (10, 1040, 12), 4)), ((-1000, -2300, 1170), (1000, -200, 1210)), 6, 300, 'Kelabu')
    K.t('tangga', lambda X, Y, Z: kotak(X, Y + 2890, Z - 420, (640, 90, 24), 14), ((-650, -2990, 390), (650, -2790, 450)), 10, 200, 'Aluminium')
    P1 = tulis('AMB 995', 62); K.t('plat', lambda X, Y, Z: mn(kotak(X, Y - 2866, Z - 560, (240, 6, 52), 4), kotak(X, Y + 2838, Z - 640, (240, 6, 52), 4)), ((-245, -2850, 500), (245, 2876, 700)), 9, 200, 'Hitam')
    K.t('platT', lambda X, Y, Z: mn(np.maximum(P1(-X, Z - 560), A_(Y - 2873) - 3), np.maximum(P1(X, Z - 640), A_(Y + 2845) - 3)), ((-245, -2850, 500), (245, 2878, 700)), 5.5, 1700, 'Putih')
    K.t('ac', lambda X, Y, Z: smax(kotak(X, Y + 1500, Z - 2590, (520, 520, 95), 60), 2500 - Z, 4), ((-530, -2030, 2500), (530, -970, 2690)), 12, 700, 'Putih')
    K.t('sasis', lambda X, Y, Z: mn(kotak(X, Y, Z - 380, (760, 2600, 80), 20), silinder(Y - yf, Z - R, X, 65, 760, 5), silinder(Y - yb, Z - R, X, 65, 760, 5)), ((-770, -2610, 285), (770, 2610, 470)), 26, 300, 'Sasis')
    K.t('kabinHitam', lambda X, Y, Z: smax(luar(X, Y, Z) + 60, np.maximum(1200 - Z, Z - 2150), 5), ((-960, -2800, 1190), (960, 2600, 2160)), 40, 400, 'Sasis')
    lampubar(K, 1130, 2590, 1500, 6, 150); K.t('strobM', lambda X, Y, Z: mn(kotak(X + 620, Y + 2700, Z - 2590, (150, 60, 60), 30), kotak(A_(X) - 940, Y + 1300, Z - 2440, (26, 120, 40), 20) + np.where(X > 0, 0, 99)), ((-980, -2770, 2390), (980, -1170, 2660)), 8, 500, 'Merah80'); K.t('strobB', lambda X, Y, Z: mn(kotak(X - 620, Y + 2700, Z - 2590, (150, 60, 60), 30), kotak(A_(X) - 940, Y + 1300, Z - 2440, (26, 120, 40), 20) + np.where(X < 0, 0, 99)), ((-980, -2770, 2390), (980, -1170, 2660)), 8, 500, 'Biru40')
    spatbor(K, 'spd', yf, R, 415, 602, 930); spatbor(K, 'spb', yb, R, 415, 602, 930); roda(K, 'd', 860, yf, R, 235, 'Aluminium', 6); roda(K, 'b', 860, yb, R, 235, 'Aluminium', 6); return K, 2.9
def kabinLori(K, yF, w, z0, z1, pj, warna, dua=False, jalur=(), teks=None, vx=11, nama='kabin'):
    """kabin lori atas enjin: cermin depan besar melengkung, gril, bampar, cermin sisi, pintu"""
    h = z1 - z0; yB = yF - pj; S = [(yF - 40, z0), (yF, z0 + 120), (yF + 6, z0 + h * .38), (yF - 60, z0 + h * .62), (yF - 210, z1 - 60), (yF - 330, z1), (yB, z1), (yB, z0)]
    ww = lambda Y, Z: w - 90 * np.clip((Y - yF + 420) / 420, 0, 1.1) ** 2.4 - 60 * np.clip((Z - z0 - h * .4) / (h * .6), 0, 1) ** 2
    luar = lambda X, Y, Z: smax(poli(Y, Z, S), (A_(X) - ww(Y, Z)) * .97, 90); zt = z0 + h * .47; za = z1 - 230
    px = lambda Y, Z: poli(Y, Z, [(yF - 170, zt + 10), (yF - 330, za), (yF - 1000, za), (yF - 1000, zt - 60), (yF - 420, zt - 60)]) - 24
    px2 = lambda Y, Z: petak(Y - (yF - 1560), Z - (zt - 30 + za) / 2, (360, (za - zt + 30) / 2), 30)
    def kaca(X, Y, Z): q = np.maximum(px(Y, Z), 700 - A_(X)); q = np.minimum(q, np.maximum(px2(Y, Z), 700 - A_(X))) if dua else q; return np.minimum(q, np.maximum(smax(A_(X) - (ww(Y, Z) - 95), smax(zt - 40 - Z, Z - za, 3), 60), yF - 520 - Y))
    pt = lambda Y, Z: mn(garis(Y, Z, [(yF - 300, z0 + 60), (yF - 1080, z0 + 60), (yF - 1080, za + 60), (yF - 370, za + 60)]), garis(Y, Z, [(yF - 1160, z0 + 60), (yF - 2010, z0 + 60), (yF - 2010, za + 60), (yF - 1160, za + 60), (yF - 1160, z0 + 60)]) if dua else F(999))
    def badan(X, Y, Z):
        l = luar(X, Y, Z); d = lurah(l, np.where(A_(X) > 800, pt(Y, Z), F(99)), 8, 7); d = lurah(d, np.where(Y > yF - 300, np.minimum(A_(Z - zt + 95), np.where(Z < zt - 95, A_(A_(X) - 780), F(99))), F(99)), 8, 7); d = tolak(d, np.maximum(kaca(X, Y, Z), -(l + 18)), 5); gr = np.maximum(petak(X, Z - z0 - h * .25, (640, h * .085), 40), yF - 300 - Y); return tolak(d, np.maximum(gr, -(l + 40)), 6)
    kot = ((-w - 6, yB - 6, z0 - 6), (w + 6, yF + 16, z1 + 6)); J = list(jalur)
    if teks: T = tulis(teks, 190); J.insert(0, ('tk', lambda X, Y, Z: np.maximum(np.maximum(T(-X, Z - z0 - h * .405), yF - 300 - Y), -9e3), 'PKuning', 2200))
    pisah(K, nama, badan, kot, vx, 18000, warna, J)
    K.t(nama + 'kc', lambda X, Y, Z: smax(smax(luar(X, Y, Z) + 11, kaca(X, Y, Z) - 6, 2), -(luar(X, Y, Z) + 46), 2), kot, vx, 3200, 'Kaca')
    K.t(nama + 'gl', lambda X, Y, Z: np.maximum(np.maximum(petak(X, Z - z0 - h * .25, (636, h * .085 - 4), 38), A_(luar(X, Y, Z) + 24) - 12), np.maximum(-A_((Z - z0) / 52 - np.round((Z - z0) / 52)) * 52 + 8, yF - 300 - Y)), ((-650, yF - 200, z0 + h * .14), (650, yF + 16, z0 + h * .36)), vx * .7, 1500, 'Krom')
    K.t(nama + 'bp', lambda X, Y, Z: tolak(smax(kotak(X, Y - yF + 160, Z - z0 + 70, (w + 6, 270, 190), 70), -(Y - yF + 420), 4), mn(kotak(A_(X) - w + 260, Y - yF - 110, Z - z0 + 60, (170, 60, 66), 20), kotak(X, Y - yF - 110, Z - z0 + 90, (520, 30, 60), 20)), 5), ((-w - 12, yF - 430, z0 - 270), (w + 12, yF + 120, z0 + 126)), vx, 2200, 'Putih' if warna == 'Merah' else 'Hitam')
    K.t(nama + 'lp', lambda X, Y, Z: mn(silinder(A_(X) - w + 335, Z - z0 + 60, Y - yF - 62, 58, 26, 10), silinder(A_(X) - w + 195, Z - z0 + 60, Y - yF - 62, 58, 26, 10)), ((-w, yF + 20, z0 - 130), (w, yF + 100, z0 + 10)), 7, 900, 'Lampu')
    K.t(nama + 'is', lambda X, Y, Z: kotak(A_(X) - w + 60, Y - yF - 40, Z - z0 + 60, (30, 34, 50), 12), ((-w, yF - 10, z0 - 130), (w, yF + 90, z0 + 10)), 8, 200, 'Isyarat')
    K.t(nama + 'cm', lambda X, Y, Z: mn(kotak(A_(X) - w - 190, Y - yF + 130, Z - zt - 330, (100, 46, 230), 40), kotak(A_(X) - w - 190, Y - yF + 130, Z - zt + 10, (96, 42, 80), 36), kapsul(A_(X), Y, Z, (w - 60, yF - 220, zt + 520), (w + 180, yF - 140, zt + 500), 15), kapsul(A_(X), Y, Z, (w - 60, yF - 220, zt - 40), (w + 180, yF - 140, zt - 20), 15)), ((-w - 296, yF - 260, zt - 100), (w + 296, yF - 70, zt + 580)), 9, 1800, 'Hitam')
    K.t(nama + 'pg', lambda X, Y, Z: mn(*[kapsul(A_(X), Y, Z, (w + 26, y, z0 + 160), (w + 20, y, zt + 40), 15) for y in ((yF - 1125, yF - 2050) if dua else (yF - 1125,))], *[kotak(A_(X) - w - 2, Y - F(y), Z - zt + 180, (18, 80, 18), 12) for y in ((yF - 1000, yF - 1930) if dua else (yF - 1000,))]), ((-w - 44, yF - 2070, z0 + 140), (w + 44, yF - 900, zt + 60)), 7, 900, 'Krom')
    K.t(nama + 'wp', lambda X, Y, Z: mn(*[kapsul(X, Y, Z, (x, yF - 40, zt - 50), (x - 330, yF - 62, zt + 190), 9) for x in (-250, 250, 720)]), ((-600, yF - 130, zt - 70), (740, yF + 20, zt + 210)), 7, 300, 'Hitam')
    return luar, zt

def jentera():
    """jentera bomba: kabin dua baris, pintu gulung, panel pam, hos bergulung, tangga dan muncung pancutan di bumbung"""
    K = K_(); yf, yb, R, w, t0 = 2620, -2180, 505, 1240, 3080; yF = 4120
    jm = lambda z, t, y0=-9e3, y1=9e3: lambda X, Y, Z: np.maximum(np.maximum(A_(Z - z) - t, np.minimum(900 - A_(X), 9e3)), np.maximum(y0 - Y, Y - y1))
    ark = lambda Y, Z, r: np.minimum(np.hypot(Y - yf, Z - R), np.hypot(Y - yb, Z - R)) - r
    kabinLori(K, yF, w, 760, t0, 2560, 'Merah', True, [('jp', jm(1330, 62, 1500, 3950), 'PPutih', 2200), ('jk', jm(1240, 26, 1500, 3980), 'PKuning', 1500)], 'BOMBA')
    # potong rongga roda hadapan
    for n in [k for k in K.P if k in ('kabin', 'kabinbp')]: f, kot, vx, tri, bh = K.P[n]; K.P[n] = (lambda X, Y, Z, f=f: tolak(f(X, Y, Z), ark(Y, Z, 590), 8), kot, vx, tri, bh)
    y0, y1, z0, z1 = -4150, 1500, 700, 3020; kot = ((-w - 6, y0 - 8, z0 - 6), (w + 6, y1 + 6, z1 + 6)); luar = lambda X, Y, Z: kotak(X, Y - F((y0 + y1) / 2), Z - F((z0 + z1) / 2), (w, (y1 - y0) / 2, (z1 - z0) / 2), 46)
    RL = [(900, 480), (-190, 520), (-2180, 900), (-3640, 420)]; zg = lambda i: (1500 if i == 2 else 860, 2640)  # pintu gulung: pusat y, separuh lebar
    gul = lambda Y, Z, e=0: mn(*[petak(Y - F(c), Z - F(sum(zg(i)) / 2), (hw - 34 + e, (zg(i)[1] - zg(i)[0]) / 2 + e), 24) for i, (c, hw) in enumerate(RL)])
    bl = lambda X, Z, e=0: petak(X, Z - 1720, (760 + e, 860 + e), 30)
    def badan(X, Y, Z): l = luar(X, Y, Z); d = tolak(l, np.maximum(gul(Y, Z), w - 46 - A_(X)), 5); d = tolak(d, np.maximum(bl(X, Z), Y - y0 - 60), 5); d = tolak(d, np.maximum(ark(Y, Z, 600), 620 - A_(X)), 8); return tolak(d, kotak(X, Y - F((y0 + y1) / 2), Z - z1, (w - 70, (y1 - y0) / 2 - 70, 170), 30), 6)
    T, T2, T3 = tulis('BOMBA', 210), tulis('BOMBA DAN PENYELAMAT', 150), tulis('994', 190)
    pisah(K, 'bdn', badan, kot, 13, 22000, 'Merah', [('ts', lambda X, Y, Z: np.maximum(np.where(X > 0, T2(Y + 1330, Z - 2830), T2(-(Y + 1330), Z - 2830)), w - 40 - A_(X)), 'PKuning', 5200), ('tb', lambda X, Y, Z: np.maximum(np.maximum(T(X, Z - 2830), Y - y0 - 50), -9e3), 'PKuning', 2200), ('jp', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 780) - 46, np.minimum(900 - A_(X), Y + 4000)), -9e3), 'PPutih', 2600), ('cv', lambda X, Y, Z: np.maximum(np.maximum(Y + 4060, 820 - A_(X)), np.maximum(860 - Z, Z - 2620)) if False else np.maximum(np.maximum(Y + 4060, 800 - A_(X)), np.maximum(np.sin((A_(X) + Z) * F(.0245)) * -60, np.maximum(860 - Z, Z - 2560))), 'PKuning', 3400)])
    K.t('gulung', lambda X, Y, Z: np.maximum(np.maximum(gul(Y, Z, 4), A_(A_(X) - w + 34 + 4 * np.cos(Z * F(2 * np.pi / 62))) - 10), -9e3), ((-w - 2, y0, 840), (w + 2, y1, 2660)), 11, 9000, 'Aluminium')
    K.t('gulungP', lambda X, Y, Z: mn(*[kotak(A_(X) - w + 18, Y - F(c), Z - F(zg(i)[0] + 70), (14, hw - 90, 16), 10) for i, (c, hw) in enumerate(RL)]), ((-w - 2, y0, 900), (w + 2, y1, 1600)), 8, 800, 'Hitam')
    K.t('panel', lambda X, Y, Z: np.maximum(bl(X, Z, 4), A_(Y - y0 - 62) - 10), ((-770, y0 + 40, 850), (770, y0 + 84, 2590)), 12, 400, 'Aluminium')
    pam = [(-420, 1230, 92), (0, 1230, 92), (420, 1230, 92), (-420, 1620, 70), (420, 1620, 70)]
    K.t('pam', lambda X, Y, Z: mn(*[tiub(X - F(x), Z - F(z), Y - y0 - 10, r, r * .68, 60, 8) for x, z, r in pam], *[smin(silinder(X - F(x), Z - F(z), Y - y0 - 20, 22, 70, 5), kotak(X - F(x), Y - y0 + 40, Z - F(z), (80, 10, 14), 8), 8) for x, z, r in [(-210, 1450, 0), (210, 1450, 0)]]), ((-530, y0 - 70, 1100), (530, y0 + 80, 1720)), 8, 5200, 'Krom')
    K.t('tolok', lambda X, Y, Z: mn(*[tiub(X - F(x), Z - 1960., Y - y0 - 34, 66, 56, 24, 5) for x in (-480, -240, 0, 240, 480)]), ((-560, y0 + 4, 1880), (560, y0 + 66, 2040)), 7, 1800, 'Hitam'); K.t('tolokM', lambda X, Y, Z: mn(*[silinder(X - F(x), Z - 1960., Y - y0 - 42, 57, 14, 3) for x in (-480, -240, 0, 240, 480)]), ((-560, y0 + 20, 1880), (560, y0 + 60, 2040)), 9, 500, 'Putih')
    def hos(X, Y, Z): r = np.hypot(Y - y0 - 40, Z - 2330.); a = A_(X) - 430; t = X - np.round(X / 52) * 52; return np.maximum(np.minimum(np.hypot(r - 130, t) - 27, np.hypot(r - 88, t) - 26), a)
    K.t('hos', hos, ((-450, y0 - 125, 2160), (450, y0 + 205, 2500)), 9, 7000, 'Kuning'); K.t('hosD', lambda X, Y, Z: tiub(Y - y0 - 40, Z - 2330., A_(X) - 452, 185, 30, 12, 4), ((-470, y0 - 150, 2140), (470, y0 + 230, 2520)), 9, 900, 'Merah')
    K.t('lampuB', lambda X, Y, Z: kotak(A_(X) - w + 120, Y - y0 + 8, Z - 960, (70, 22, 150), 20), ((-w, y0 - 34, 800), (w, y0 + 20, 1120)), 9, 500, 'LampuBelakang')
    K.t('bamB', lambda X, Y, Z: mn(kotak(X, Y - y0 + 110, Z - 610, (w - 10, 170, 50), 26), kotak(X, Y - y0 + 120, Z - 664, (w - 70, 130, 8), 4)), ((-w, y0 - 290, 550), (w, y0 + 70, 680)), 12, 600, 'Aluminium')
    K.t('skirt', lambda X, Y, Z: tolak(kotak(X, Y - 200, Z - 640, (w - 30, 3750, 110), 30), ark(Y, Z, 585), 6), ((-w, -3560, 520), (w, 3960, 760)), 18, 1400, 'Hitam')
    def tangga(X, Y, Z): u = X + 480; r = Y - np.round(Y / 300) * 300; return np.maximum(mn(petak(A_(u) - 235, Z - 3180, (26, 46), 12), np.hypot(r, Z - 3180) - 20, petak(A_(u) - 180, Z - 3280, (22, 40), 10), np.maximum(np.hypot(r - 0, Z - 3280) - 18, A_(u) - 180)) + np.where(A_(u) > 262, A_(u) - 262, 0), A_(Y + 1200) - 2750)
    K.t('tangga', tangga, ((-770, -3960, 3120), (-190, 1560, 3330)), 12, 9000, 'Krom'); K.t('tanggaK', lambda X, Y, Z: mn(*[kotak(X + 480, Y - F(y), Z - 3080, (330, 30, 60), 12) for y in (-3500, -1200, 1100)]), ((-820, -3540, 3010), (-140, 1140, 3150)), 12, 400, 'Hitam')
    K.t('monitor', lambda X, Y, Z: smin(silinder(X - 520, Y + 300, Z - 3090, 130, 90, 14), kapsul(X, Y, Z, (520, -300, 3130), (520, -300, 3300), 62), 26), ((370, -460, 2990), (670, -140, 3380)), 10, 700, 'Merah')
    K.t('peti', lambda X, Y, Z: mn(kotak(X - 780, Y + 1900, Z - 3080, (330, 900, 130), 24), kotak(X - 780, Y + 3300, Z - 3060, (330, 400, 110), 24)), ((440, -3720, 2940), (1120, -980, 3220)), 14, 500, 'Aluminium')
    K.t('sasis', lambda X, Y, Z: mn(kotak(X, Y, Z - 560, (820, 4000, 110), 20), silinder(Y - yf, Z - R, X, 80, 900, 6), silinder(Y - yb, Z - R, X, 80, 900, 6), kotak(X, Y, Z - 1200, (1100, 3900, 420), 20)), ((-1110, -4010, 420), (1110, 4010, 1630)), 34, 600, 'Sasis')
    K.t('dalam', lambda X, Y, Z: kotak(X, Y - 2850, Z - 2150, (1090, 1080, 620), 60), ((-1100, 1760, 1500), (1100, 3940, 2790)), 40, 300, 'Sasis')
    for n, y, r in (('spd', yf, 592), ('spb', yb, 602)): spatbor(K, n, y, R, r, 640, w - 20)
    K.t('spk', lambda X, Y, Z: smax(np.maximum(A_(ark(Y, Z, 604)) - 16, A_(A_(X) - w + 34) - 60), 520 - Z, 4), ((-w - 34, -2810, 500), (w + 34, 3250, 1140)), 13, 1800, 'Hitam')
    lampubar(K, 3560, t0 + 40, 2050, 8, 170, 8)
    K.t('strM', lambda X, Y, Z: mn(kotak(X + 1090, Y + 4080, Z - 3060, (90, 80, 70), 34), kotak(X + w + 6, Y - 1500, Z - 2900, (20, 130, 44), 18), kotak(X - w - 6, Y + 3900, Z - 2900, (20, 130, 44), 18)), ((-1270, -4170, 2840), (1270, 1640, 3140)), 10, 700, 'Merah80'); K.t('strB', lambda X, Y, Z: mn(kotak(X - 1090, Y + 4080, Z - 3060, (90, 80, 70), 34), kotak(X - w - 6, Y - 1500, Z - 2900, (20, 130, 44), 18), kotak(X + w + 6, Y + 3900, Z - 2900, (20, 130, 44), 18)), ((-1270, -4170, 2840), (1270, 1640, 3140)), 10, 700, 'Biru40')
    P1 = tulis('BOMBA 994', 66); K.t('plat', lambda X, Y, Z: mn(kotak(X, Y - 4226, Z - 560, (260, 8, 56), 4), kotak(X - 560, Y - y0 + 14, Z - 760, (260, 6, 52), 4)), ((-270, y0 - 24, 500), (830, 4240, 820)), 10, 200, 'Hitam'); K.t('platT', lambda X, Y, Z: mn(np.maximum(P1(-X, Z - 560), A_(Y - 4235) - 3), np.maximum(P1(X - 560, Z - 760), A_(Y - y0 + 21) - 3)), ((-270, y0 - 26, 500), (830, 4240, 820)), 7, 1900, 'Putih')
    roda(K, 'd', 1070, yf, R, 300, 'Aluminium', 10, True, .56, 9); roda(K, 'b', 960, yb, R, 520, 'Aluminium', 10, True, .56, 9); return K, 4.6

def muncung():
    """muncung pancutan bumbung jentera: asalan di paksi putaran, menghala ke hadapan"""
    K = K_(); K.t('laras', lambda X, Y, Z: mn(bola(X, Y, Z, 105), kapsul(X, Y, Z, (0, 0, 0), (0, 760, 0), 50), silinder(X, Z, Y - 420, 66, 40, 8)), ((-120, -120, -120), (120, 830, 120)), 9, 900, 'Merah'); K.t('hujung', lambda X, Y, Z: tolak(smin(kapsul(X, Y, Z, (0, 760, 0), (0, 1010, 0), 64), silinder(X, Z, Y - 1120, 84, 60, 10), 14), silinder(X, Z, Y - 1200, 58, 140, 4), 4), ((-100, 660, -100), (100, 1200, 100)), 7, 900, 'Krom')
    K.t('tuas', lambda X, Y, Z: mn(kapsul(A_(X), Y, Z, (60, -40, 30), (150, -330, 90), 13), kapsul(A_(X), Y, Z, (150, -330, 90), (150, -430, 90), 20)), ((-180, -460, -10), (180, 0, 130)), 7, 400, 'Hitam'); return K, .8

def lori():
    """lori kontraktor: kabin kuning, bak besi berusuk, kren kecil, muatan pasir dan kayu"""
    K = K_(); yf, yb, R, w = 2560, -1900, 480, 1130; yF = 3980; ark = lambda Y, Z, r: np.minimum(np.hypot(Y - yf, Z - R), np.hypot(Y - yb, Z - R)) - r; kabinLori(K, yF, w, 700, 2700, 1750, 'Kuning')
    for n in ('kabin', 'kabinbp'): f, kot, vx, tri, bh = K.P[n]; K.P[n] = (lambda X, Y, Z, f=f: tolak(f(X, Y, Z), ark(Y, Z, 570), 8), kot, vx, tri, bh)
    y0, y1 = -3900, 1300; luar = lambda X, Y, Z, e=0: kotak(X, Y - (y0 + y1) / 2, Z - 1480, (w + 30 + e, (y1 - y0) / 2 + e, 430), 14)
    def bak(X, Y, Z): d = tolak(luar(X, Y, Z), kotak(X, Y - (y0 + y1) / 2, Z - 1560, (w - 30, (y1 - y0) / 2 - 60, 440), 14), 3); r = np.where((A_(X) > w - 40) & (A_(Y + 1300) > 1060), A_(Y - np.round(Y / 520) * 520) - 45, F(99)); return np.minimum(d, np.maximum(np.maximum(r, luar(X, Y, Z, 46)), np.maximum(w - A_(X), 1100 - Z)))
    T = tulis('KONTRAKTOR', 230); pisah(K, 'bak', bak, ((-w - 84, y0 - 8, 1040), (w + 84, y1 + 8, 1920)), 13, 12000, 'Jingga', [('tk', lambda X, Y, Z: np.maximum(np.where(X > 0, T(Y + 1300, Z - 1560), T(-(Y + 1300), Z - 1560)), w - A_(X)), 'Putih', 4600)])
    K.t('pasir', lambda X, Y, Z: (Z - 1480 - 330 * np.exp(-((X / 700) ** 2 + ((Y + 2400) / 1000) ** 2)) - 22 * np.sin(X * F(.013) + Y * F(.009)) * np.cos(Y * F(.017))) * .8 + np.maximum(kotak(X, Y + 1300, Z - 1500, (w - 28, 2540, 600), 5), 0) * 2, ((-w + 24, -3860, 1420), (w - 24, 1250, 1860)), 26, 1600, 'Pasir')
    K.t('kayu', lambda X, Y, Z: mn(*[kotak(X + F(300 - (i % 5) * 150), Y - 150, Z - F(1700 + (i // 5) * 62), (68, 1050, 26), 4) for i in range(13)]), ((-420, -920, 1660), (400, 1220, 1870)), 12, 1500, 'Kayu')
    K.t('kren', lambda X, Y, Z: mn(silinder(X, Y - 1780, Z - 1500, 190, 560, 20), smin(kapsul(X, Y, Z, (0, 1780, 2060), (0, 1780, 2650), 130), 9e3, 1), Rangka((0, 1780, 2640), (0, -900, 3050)) and 9e3), ((-200, 1580, 920), (200, 1980, 2790)), 14, 900, 'Kuning')
    G = Rangka((0, 1780, 2680), (0, -1500, 2960)); G2 = Rangka((0, -1500, 2960), (0, 700, 2560))
    def lengan(X, Y, Z): a, b, c = G(X, Y, Z); q = np.maximum(petak(b, c, (100, 130), 20), A_(a - G.L / 2) - G.L / 2 - 60); a, b, c = G2(X, Y, Z); return mn(q, np.maximum(petak(b, c, (76, 92), 16), A_(a - G2.L / 2) - G2.L / 2 - 40) if False else 9e3, kapsul(X, Y, Z, (0, 1700, 2300), (0, 700, 2740), 58))
    K.t('lengan', lengan, ((-140, -1600, 2230), (140, 1900, 3130)), 14, 1500, 'Kuning'); K.t('cangkuk', lambda X, Y, Z: mn(kapsul(X, Y, Z, (0, -1480, 2900), (0, -1480, 2300), 10), kotak(X, Y + 1480, Z - 2270, (50, 50, 80), 20)), ((-60, -1540, 2180), (60, -1420, 2920)), 10, 300, 'Hitam')
    K.t('sasis', lambda X, Y, Z: mn(kotak(A_(X) - 420, Y, Z - 830, (90, 3850, 150), 10), kotak(X, Y + 1300, Z - 1010, (w - 60, 2550, 40), 6), silinder(Y - yf, Z - R, X, 80, 860, 6), silinder(Y - yb, Z - R, X, 80, 860, 6), kotak(X, Y - 3000, Z - 950, (980, 700, 260), 20)), ((-w, -3860, 390), (w, 3860, 1220)), 26, 900, 'Sasis')
    K.t('dalam', lambda X, Y, Z: kotak(X, Y - 3010, Z - 1900, (980, 760, 520), 60), ((-990, 2240, 1370), (990, 3790, 2430)), 40, 300, 'Sasis')
    K.t('tangki', lambda X, Y, Z: mn(silinder(X - 860, Z - 740, Y - 900, 250, 480, 40), kotak(X + 860, Y - 900, Z - 740, (220, 420, 220), 30)), ((-1090, 410, 480), (1120, 1390, 1000)), 14, 700, 'Aluminium')
    K.t('lb', lambda X, Y, Z: kotak(A_(X) - 860, Y + 3920, Z - 960, (150, 20, 60), 14), ((-1020, -3945, 890), (1020, -3895, 1030)), 9, 300, 'LampuBelakang'); K.t('bmB', lambda X, Y, Z: kotak(X, Y + 3880, Z - 820, (1050, 40, 60), 14), ((-1060, -3930, 750), (1060, -3830, 890)), 14, 200, 'Hitam')
    K.t('biK', lambda X, Y, Z: silinder(X, Y - 3100, Z - 2790, 95, 80, 30), ((-100, 3000, 2700), (100, 3200, 2880)), 9, 300, 'Isyarat')
    K.t('spk', lambda X, Y, Z: smax(np.maximum(A_(ark(Y, Z, 576)) - 14, A_(A_(X) - w + 200) - 230), 560 - Z, 4), ((-w - 34, -2500, 540), (w + 34, 3160, 1080)), 13, 1600, 'Hitam')
    roda(K, 'd', 980, yf, R, 280, 'Aluminium', 10, True, .56, 9); roda(K, 'b', 870, yb, R, 500, 'Aluminium', 10, True, .56, 9); return K, 4.4

def heli():
    """helikopter polis: badan titis air, cermin depan luas, ekor berlengkung dengan kipas berkipas, gelangsar, lampu carian dan kamera"""
    K = K_(); zc = 1750
    yz = lengkung([(-7000, 2500), (-4200, 2330), (-1900, 2080), (-600, 1830), (900, 1700), (2100, 1560), (2900, 1420)]); rw = lengkung([(-7000, 95), (-4200, 190), (-2400, 420), (-1300, 860), (-200, 985), (900, 975), (1900, 800), (2600, 430), (2900, 40)]); ra = lengkung([(-7000, 120), (-4200, 240), (-2400, 480), (-1300, 880), (-200, 1000), (700, 990), (1500, 820), (2300, 440), (2900, 30)]); rb = lengkung([(-7000, 120), (-4200, 230), (-2400, 520), (-1300, 860), (0, 900), (1500, 830), (2400, 540), (2900, 30)])
    def luar(X, Y, Z): c = Z - yz(Y); h = np.where(c > 0, ra(Y), rb(Y)); a = rw(Y); g = (A_(X / a) ** 2.4 + A_(c / h) ** 2.4) ** F(1 / 2.4); return smax((g - 1) * np.minimum(a, h) * .82, A_(Y + 2050) - 4940, 6)
    enj = lambda X, Y, Z: kotak(X, (Y + 500) * .99 + (Z - 2800) * .1, Z - 2830 - (Y + 500) * .04, (440, 1250, 330), 260)
    kd = lambda X, Y, Z: np.maximum(smax(poli(Y, Z, [(3100, 1480), (3100, 2750), (1250, 2750), (930, 2420), (780, 2380), (780, 1660), (1500, 1480), (2300, 1270), (2750, 1370)]) - 20, 38 - A_(X), 14), np.where(A_(X) > 330, 36 - garis(Y, Z, [(1780, 1150), (1330, 2760)]), F(-99)))
    ps = lambda Y, Z: petak(Y + 130, Z - 2080, (640, 330), 120)
    kaca = lambda X, Y, Z: np.minimum(kd(X, Y, Z), np.maximum(ps(Y, Z), 500 - A_(X)))
    pt = lambda Y, Z: mn(garis(Y, Z, [(700, 1160), (700, 2560)]), garis(Y, Z, [(640, 1160), (-900, 1160), (-900, 2540), (640, 2540)]), garis(Y, Z, [(740, 1160), (1750, 1160), (2150, 1330)]))
    sirip = lambda X, Y, Z: smax(poli(Y, Z, [(-6150, 2450), (-6900, 3750), (-7300, 3750), (-7060, 2400), (-7150, 1700), (-6700, 1700)]) - 30, A_(X) - 70, 40)
    def badan(X, Y, Z): d = smin(luar(X, Y, Z), enj(X, Y, Z), 260); d = smin(d, sirip(X, Y, Z), 60); d = tolak(d, silinder(Y + 6720, Z - 2520, X, 390, 300, 10), 10); d = np.minimum(d, tiub(Y + 6720, Z - 2520, X, 470, 392, 120, 30)); d = np.minimum(d, smax(petak(Y + 5700, Z - 2470, (230, 34), 30), A_(X) - 1150, 12)); d = np.minimum(d, smax(petak(Y + 5760 , Z - 2520, (260, 280), 60), A_(A_(X) - 1150) - 24, 8)); d = lurah(d, np.where(A_(X) > 500, pt(Y, Z), F(99)), 8, 7); d = tolak(d, np.maximum(kaca(X, Y, Z), -(luar(X, Y, Z) + 18)), 5); return tolak(d, smax(kotak(A_(X) - 330, Y - 760, Z - 2860, (90, 200, 110), 50), -9e3, 1), 6)
    T = tulis('POLIS', 330); kot = ((-1190, -7340, 760), (1190, 2920, 3800)); b = 17
    pisah(K, 'badan', badan, kot, b, 24000, 'BiruG', [('ts', lambda X, Y, Z: np.maximum(np.where(X > 0, T(Y + 2350, Z - 2110), T(-(Y + 2350), Z - 2110)), 120 - A_(X)), 'PPutih', 2600), ('jk', lambda X, Y, Z: np.maximum(np.maximum(A_(Z - 1395 - np.clip(-Y - 300, 0, 9e3) * .165) - 45, Y - 1500), Y * -1 - 6200), 'PKuning', 4200), ('pt', lambda X, Y, Z: np.maximum(Z - 1350 - np.clip(-Y - 300, 0, 9e3) * .165, Y - 2920), 'Putih', 9000)])
    K.t('kaca', lambda X, Y, Z: smax(smax(luar(X, Y, Z) + 11, kaca(X, Y, Z) - 6, 2), -(luar(X, Y, Z) + 60), 2), ((-1000, -900, 1200), (1000, 2700, 2650)), 14, 5000, 'Kaca')
    K.t('dalam', lambda X, Y, Z: smax(luar(X, Y, Z) + 90, Y - 2200, 5), ((-950, -1200, 900), (950, 2250, 2700)), 50, 400, 'Sasis')
    K.t('ekzos', lambda X, Y, Z: tiub(A_(X) - 260, (Z - 2960) * .98 + (Y + 1700) * .17, (Y + 1700) * .98, 130, 104, 330, 8), ((-420, -2080, 2680), (420, -1320, 3200)), 13, 900, 'Kelabu')
    K.t('gelang', lambda X, Y, Z: mn(kapsul(A_(X), Y, Z, (1010, -1500, 240), (1010, 1500, 240), 52), kapsul(A_(X), Y, Z, (1010, 1500, 240), (990, 2050, 470), 48), *[kapsul(A_(X), Y, Z, (1010, y, 240), (560, y, 1060), 44) for y in (-800, 950)], kotak(A_(X) - 960, Y - 100, Z - 560, (110, 900, 14), 10)), ((-1090, -1560, 180), (1090, 2110, 1120)), 13, 2600, 'Kelabu')
    K.t('tiang', lambda X, Y, Z: mn(silinder(X, Y - 180, Z - 3330, 85, 260, 12), silinder(X, Y - 180, Z - 3130, 190, 70, 20), *[kapsul(X, Y, Z, (150 * np.cos(a), 180 + 150 * np.sin(a), 3120), (110 * np.cos(a), 180 + 110 * np.sin(a), 3540), 14) for a in (0, 1.57, 3.14, 4.71)]), ((-210, -30, 3040), (210, 390, 3600)), 11, 1800, 'Kelabu')
    def fen(X, Y, Z): a, c = Y + 6720, Z - 2520; u, v = kutub(a, c, 10); return mn(np.maximum(np.maximum(A_(v * .8 + X * .6) - 9, A_(v * .6 - X * .8) - 40), np.maximum(u - 384, 60 - u)), silinder(a, c, X, 95, 90, 20), np.maximum(np.maximum(A_(c) - 16, A_(X + 60) - 20), A_(a) - 392))
    K.t('fenek', fen, ((-110, -7120, 2120), (110, -6320, 2920)), 10, 2600, 'Kelabu')
    K.t('carian', lambda X, Y, Z: mn(silinder(X + 380, Z - 850, Y - 1500, 150, 150, 30), kapsul(X, Y, Z, (-380, 1500, 870), (-380, 1450, 1060), 40)), ((-540, 1330, 690), (-220, 1660, 1090)), 11, 700, 'Hitam'); K.t('carianL', lambda X, Y, Z: silinder(X + 380, Z - 850, Y - 1648, 126, 14, 5), ((-520, 1620, 710), (-240, 1670, 990)), 10, 200, 'Lampu')
    K.t('kamera', lambda X, Y, Z: np.minimum(bola(X, Y - 2330, Z - 960, 190), silinder(X, Y - 2330, Z - 1130, 120, 70, 14)), ((-200, 2130, 760), (200, 2530, 1210)), 11, 900, 'Hitam'); K.t('kameraL', lambda X, Y, Z: np.maximum(bola(X, Y - 2330, Z - 960, 194), 120 - np.hypot(X, 9e3) * 0 - (Y - 2330)) + 0 * Z, ((-200, 2430, 760), (200, 2530, 1160)), 11, 200, 'Kaca')
    K.t('lpM', lambda X, Y, Z: mn(silinder(X, Y + 300, Z - 880, 80, 60, 26), silinder(X, Y + 7120, Z - 3790, 50, 50, 20)), ((-90, -7190, 800), (90, -200, 3860)), 10, 300, 'Merah80'); K.t('lpB', lambda X, Y, Z: mn(silinder(X, Y - 900, Z - 850, 80, 60, 26), kotak(X, Y + 1700, Z - 3190, (60, 90, 40), 20)), ((-90, -1810, 760), (90, 1000, 3250)), 10, 300, 'Biru40')
    return K, 7.2
def bilah():
    """rotor utama lima bilah dengan hab"""
    K = K_(); return K.t('bilah', lambda X, Y, Z: (lambda u, v: mn(np.maximum(smax(np.sqrt((v / 150) ** 2 + ((Z - 20 + u * .012 - (v * .06)) / 15) ** 2) * 15 - 15, A_(u - 2750) - 2350, 6), -9e3), kapsul(u, v, Z, (0, 0, 10), (560, 0, 10), 40)))(*kutub(X, Y, 5)), ((-5130, -5130, -70), (5130, 5130, 70)), 17, 2600, 'Hitam').t('hab', lambda X, Y, Z: smin(silinder(X, Y, Z - 20, 170, 60, 20), bola(X, Y, Z - 60, 90), 20), ((-180, -180, -50), (180, 180, 160)), 11, 700, 'Kelabu'), 5
R = dict(polis=polis, ambulans=ambulans, jentera=jentera, lori=lori, heli=heli, bilah=bilah, muncung=muncung)

def lorek(L, n=40):  # bayang sentuhan: langit terlindung oleh badan sendiri dan tanah
    from trimesh.ray.ray_pyembree import RayMeshIntersector; import trimesh
    o = np.cumsum([0] + [len(q[1]) for q in L]); V = np.vstack([q[1] for q in L]); Tt = np.vstack([q[2] + k for q, k in zip(L, o)]); k = len(V); lih = np.zeros(k, bool); R_ = RayMeshIntersector(trimesh.Trimesh(V, Tt, process=False)); N = np.vstack([q[3] for q in L]); u = (np.arange(n) + .5) / n; ph = np.arange(n) * 2.39996; h = np.stack([np.sqrt(u) * np.cos(ph), np.sqrt(u) * np.sin(ph), np.sqrt(1 - u)], 1); a = np.where(A_(N[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); p = np.cross(a, N); p /= np.linalg.norm(p, axis=1)[:, None]; q = np.cross(N, p); th = np.random.default_rng(2).uniform(0, 6.28, k); s = np.zeros(k)
    for i in range(n): c, d = np.cos(th), np.sin(th); D = p * (h[i, 0] * c - h[i, 1] * d)[:, None] + q * (h[i, 0] * d + h[i, 1] * c)[:, None] + N * h[i, 2]; b = ~R_.intersects_any(V + N * 4, D); lih |= b; s += (b & (D[:, 2] > 0)) + .35 * (D[:, 2] < 0)
    nampak = lih; s = np.clip(s / n, 0, 1); from scipy.sparse import coo_matrix, diags; e = np.vstack([Tt[:, [0, 1]], Tt[:, [1, 2]], Tt[:, [2, 0]]]); A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (k, k)).tocsr(); P = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    for _ in range(4): s = .4 * s + .6 * (P @ s)
    return np.split(.30 + .70 * np.clip(s * 1.15, 0, 1), o[1:-1]), np.split(nampak, o[1:-1])
HAD = dict(jentera=(46000, 9000, 1300), bilah=(1800, 700, 240), muncung=(1800, 500, 120))
def kasar(K, L, ao, nampak, vx, tri):  # rupa jauh: satu kulit tertutup daripada semua bahagian, warna diambil daripada bahagian terdekat
    from scipy.spatial import cKDTree; from skimage.measure import marching_cubes; A = [q for q in L if not q[0].startswith('platT')]; lo = np.min([q[1].min(0) for q in A], 0) - vx * 2; hi = np.max([q[1].max(0) for q in A], 0) + vx * 2; ax = [np.arange(a, b + vx, vx, dtype=F) for a, b in zip(lo, hi)]; V = np.full([len(a) for a in ax], F(vx * 3)); tebal = vx * .3
    for n, (f, kot, _, _, _) in K.P.items():
        if n.startswith('platT'): continue
        i = [slice(max(0, int((k0 - vx * 2 - l) // vx)), int((k1 + vx * 2 - l) // vx) + 2) for k0, k1, l in zip(*kot, lo)]; g = f(ax[0][i[0]][:, None, None], ax[1][i[1]][None, :, None], ax[2][i[2]][None, None, :]); V[tuple(i)] = np.minimum(V[tuple(i)], np.broadcast_to(g, V[tuple(i)].shape) - F(tebal))
    v, t, _, _ = marching_cubes(V, 0, spacing=(vx,) * 3); v = v + lo; t = t[:, ::-1]; e = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); vol = np.einsum('ij,ij->i', v[t[:, 0]], e).sum(); t = t if vol > 0 else t[:, ::-1]
    pv = np.vstack([q[1] for q in A]); pn = np.vstack([q[3] for q in A]); hx = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2; pc = np.vstack([np.c_[np.clip(hx(W[q[4]][0])[None] * (np.ones((len(q[1]), 1)) if W[q[4]][1] in (200, 80, 40) else a[:, None]) * 255, 0, 255), np.full(len(q[1]), W[q[4]][1])] for q, a in zip(L, ao) if not q[0].startswith('platT')]); lm = np.concatenate([m for q, m in zip(L, nampak) if not q[0].startswith('platT')]); pv, pn, pc = pv[lm], pn[lm], pc[lm]
    fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); vn = np.zeros_like(v); [np.add.at(vn, t[:, i], fn) for i in range(3)]; vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-9)[:, None]; d, ix = cKDTree(pv).query(v + vn * tebal, k=24); g = ix[np.arange(len(v)), (np.einsum('ijk,ik->ij', pn[ix], vn).clip(-1, .5) * 1.2 - d / vx).argmax(1)]
    r = lambda a, q: np.round(a.ravel(), q).tolist(); return dict(had=tri, P=r(np.stack([-v[:, 0], v[:, 2], v[:, 1]], 1) * .001, 4), N=r(np.stack([-pn[g][:, 0], pn[g][:, 2], pn[g][:, 1]], 1), 3), C=pc[g].round().astype(int).ravel().tolist(), I=t.ravel().tolist())
def bina(nama):  # setiap bahagian ditulis berasingan; padatpejal.mjs memadatkannya satu persatu supaya sempadan warna kekal tajam
    K, l = R[nama](); kabin.K = K; L = kabin.satukan(K); ao, nampak = lorek(L); hx = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2; r = lambda a, d: np.round(a.ravel(), d).tolist(); B = []
    for (n, v, t, nn, b), s, m in zip(L, ao, nampak):
        c, a = W[b]; s = np.ones(len(v)) if a in (200, 80, 40) else s; t = t[m[t].any(1)]
        if not len(t): continue
        u, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); v, nn, s = v[u], nn[u], s[u]; luas = np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1).sum(); sz = np.sort(np.ptp(v, 0))
        B.append(dict(n=n, had=K.P[n][3], luas=float(luas), saiz=[float(sz[1]), float(sz[2])], P=r(np.stack([-v[:, 0], v[:, 2], v[:, 1]], 1) * .001, 4), N=r(np.stack([-nn[:, 0], nn[:, 2], nn[:, 1]], 1), 3), C=np.c_[np.clip(hx(c)[None] * s[:, None] * 255, 0, 255), np.full(len(v), a)].round().astype(int).ravel().tolist(), I=t.ravel().tolist()))
    print(nama, sum(len(q[2]) for q in L), sum(len(b['I']) // 3 for b in B), flush=True); h = HAD.get(nama, (30000, 6500, 1000)); return dict(nama=nama, l=l, had=h[0], bahagian=B, jauh=[kasar(K, L, ao, nampak, vx, t) for vx, t in zip((34, 70) if nama in ('jentera', 'heli') else (26, 26) if nama in ('bilah', 'muncung') else (26, 55), h[1:])])
if __name__ == '__main__': json.dump([bina(n) for n in (sys.argv[2:] or list(R))], open(sys.argv[1], 'w'))
