"""CAMAR: VTOL sayap tetap, rentang 2.4 m. Empat kipas angkat pada batang karbon, kipas tolak di belakang, ekor V terbalik, turet kamera di hidung."""
from kit import *
M = Model('camar', (0, 452, -88))
W = lengkung([(-560, 30), (-470, 52), (-300, 74), (0, 88), (250, 88), (450, 74), (600, 48), (700, 20)]); T = lengkung([(-560, 34), (-420, 58), (-150, 84), (60, 90), (260, 84), (450, 60), (600, 28), (700, 2)]); B = lengkung([(-560, -10), (-420, -34), (-200, -62), (100, -72), (380, -68), (540, -48), (640, -32), (700, -20)])
CA = lengkung([(-560, 16), (0, 44), (700, 14)]); CB = lengkung([(-560, 12), (0, 34), (700, 10)])
BX = 345.; BZ = 40.
def badan(x, y, z): return fius(x, y, z, W, T, B, CA, CB, -562, 706, 16, .0016, .8, .3)
def sadel(x, y, z):  # peralihan licin badan ke sayap
    a = np.abs(x); u = np.clip((130 - y) / 300, 0, 1); t = 5 * .17 * 300 * (.2969 * np.sqrt(u) - .126 * u - .3516 * u ** 2 + .2843 * u ** 3 - .1036 * u ** 4); return smax(smax(np.abs(z - 52) - t, np.maximum(y - 128, -166 - y), 4), a - 150, 3)
def pejal(x, y, z): return smin(badan(x, y, z), sadel(x, y, z), 30)
def r_kan(x, y, z): return smax(np.abs(x) - 40 + .16 * np.maximum(y - 380, 0), np.maximum(205 - y + .35 * np.abs(x), y - 560), 6)
def r_bat(x, y, z): return smax(np.abs(x) - 46, np.maximum(-134 - y, y - 178), 8)
def liang(x, y, z): return smax(petak(y - 262 + .8 * (z - 4), z - 2, (54, 11), 5), 60 - np.abs(x), 2)
def belah(x, y, z): return z + 20 - .035 * y
def turetr(x, y, z): return smax(np.sqrt(x * x + (y - 452) ** 2) - 44, z + 44, 2)
def cang(x, y, z):
    p = pejal(x, y, z); d = smax(p, -belah(x, y, z) + .8, 1); d = smax(d, -r_kan(x, y, z) + 1, 1); d = tolak(d, smax(liang(x, y, z), 74 - np.abs(x), 1), 3); d = garis(d, r_bat(x, y, z), .8, 1.8)
    for q in (186, -196, -420): d = garis(d, y - q + .25 * np.abs(x), .6, 1.4)
    for i in range(7): d = ceruk(d, smax(petak(y + 300 + i * 9 + .3 * np.abs(x), np.abs(x) - 26, (2.4, 17), 2.2), 20 - z, 1), 5, 1.2)
    a = np.abs(x)
    for sy in (-110, 154): d = ceruk(d, silinder(a - 34, y - sy, 0 * z, 5, 1, .1), 1.2, .5)
    return d
def bwh(x, y, z):
    p = pejal(x, y, z); d = smax(p, belah(x, y, z) + .8, 1); d = tolak(d, turetr(x, y, z), 2); d = tolak(d, smax(liang(x, y, z), 74 - np.abs(x), 1), 3)
    for q in (186, -196, -420): d = garis(d, y - q + .25 * np.abs(x), .6, 1.4)
    for i in range(8): d = ceruk(d, smax(petak(x, y + 40 + i * 12, (32, 3), 2.8), z + 20, 1), 6, 1.6)
    return d
M.t('cang', cang, ((-154, -566, -46), (154, 710, 104)), 1.25, 130000, 'Cat'); M.t('bwh', bwh, ((-154, -566, -78), (154, 710, 8)), 1.25, 80000, 'Karbon')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.4, r_kan(x, y, z), 4), -z + 4, 1), ((-54, 198, 2), (54, 566, 104)), .8, 26000, 'KacaHitam'); M.t('bing', lambda x, y, z: smax(smax(pejal(x, y, z) - .5, np.abs(r_kan(x, y, z) - .5) - 1.5, 1), 2 - z, 1), ((-56, 194, 0), (56, 570, 104)), .65, 22000, 'Emas')
M.t('gril', lambda x, y, z: tolak(smax(np.abs(np.abs(x) - 80) - 1.8, liang(x, y, z) - 1.5, .5), heks(y, z, 7) - 2.9, .5), ((-84, 190, -14), (84, 334, 18)), .65, 26000, 'Gelap'); M.t('bibir', lambda x, y, z: smax(smax(np.abs(petak(y - 262 + .8 * (z - 4), z - 2, (54, 11), 5) + .5) - 1.1, pejal(x, y, z) - .7, .7), -(pejal(x, y, z) + 6), .7), ((-96, 190, -14), (96, 334, 18)), .5, 18000, 'Emas')
M.t('ledsisi', lambda x, y, z: smax(smax(np.abs(z - 22 + .02 * y) - 1.5, np.abs(y - 440) - 88, 1), np.abs(pejal(x, y, z)) - .8, .5), ((-92, 346, 4), (92, 534, 24)), .5, 6000, 'LED')
# sayap: bahagian utama, kepak dan aileron berasingan, hujung melengkung naik
def st(x): u = np.clip((x - 120) / 1000, 0, 1); return np.array([x, 120 - 78 * u, 52 + 26 * u]), 286 - 126 * u, 2.2 - 2.4 * u, (-.026, 0, 1)
X0, XA, XB = 96., 150., 1104.
utama = [st(x) for x in np.linspace(X0, XB, 40)]; UF = .735
hj_ = []
for i, t in enumerate(np.linspace(0, 1, 26)):  # hujung sayap: lengkung ke atas
    a = t * np.radians(74); P, c, pi, _ = st(XB); r = 92.; q = P + [r * np.sin(a) + 62 * max(0, t - .6) / .4 * np.cos(np.radians(74)), -58 * t ** 1.4, r * (1 - np.cos(a)) + 62 * max(0, t - .6) / .4 * np.sin(np.radians(74))]; hj_.append((q, c * (1 - .52 * t ** 1.2), pi * (1 - t), (-np.sin(a) - .026, 0, np.cos(a))))
D2 = dua(); M.jaring('sayap', *sayap(utama, 0, UF, .125, .022), 'Cat', di=D2); M.jaring('lentik', *sayap(hj_, 0, 1, .11, .015), 'Cat', di=D2)
seg = [(152, 306, 'k1'), (384, 700, 'k2'), (706, 1100, 'k3')]
for a, b_, n in seg: M.jaring('kepak_' + n, *sayap([st(x) for x in np.linspace(a, b_, 14)], UF + .012, 1, .125, .022), 'Karbon' if n != 'k3' else 'CatGelap', di=D2)
for a, b_, n in ((96, 150, 'a'), (308, 382, 'b'), (1101, XB, 'c')): M.jaring('tetap_' + n, *sayap([st(x) for x in np.linspace(a, b_, 6)], UF - .01, 1, .125, .022), 'Cat', di=D2)
def tepi(x0, x1, u, naik, lebar, nama, bh, n=30):  # jalur nipis di permukaan atas sayap
    A = []; tb = .125
    for x in np.linspace(x0, x1, n):
        P, c, pi, nn = st(x); a = np.radians(pi); nn = np.array(nn, float) / np.linalg.norm(nn); bk = np.array([0, -np.cos(a), 0]) - nn * np.sin(a); up = nn * np.cos(a); f = lambda q: .022 * 4 * q * (1 - q) + 5 * tb * (.2969 * np.sqrt(q) - .126 * q - .3516 * q * q + .2843 * q ** 3 - .1036 * q ** 4) + .0012; du = lebar / c; A.append(np.array([P + bk * c * q + up * (c * f(q) + h) for q, h in ((u, naik), (u + du, naik), (u + du, -1.5), (u, -1.5))]))
    M.jaring(nama, *loft(np.array(A)), bh, di=D2)
tepi(180, 1096, .055, .35, 5, 'jalur1', 'Emas'); tepi(400, 1096, .60, .35, 3, 'jalur2', 'Emas'); tepi(860, 1060, .30, .3, 60, 'jalur3', 'KacaHitam')
M.t('navk', lambda x, y, z: smax(kotak(x, y, z, (3.2, 34, 3.2), 2.8), 0 * x - 100, 1), ((-4, -36, -4), (4, 36, 4)), .4, 3000, 'LED', di=[letak((XB + 96, -26, 142), ry=-16)]); M.t('navm', lambda x, y, z: kotak(x, y, z, (3.2, 34, 3.2), 2.8), ((-4, -36, -4), (4, 36, 4)), .4, 3000, 'LEDMerah', di=[letak((XB + 96, -26, 142), ry=-16, cermin=True)])
# batang karbon
YA, YB = 452., -742.; PM = [(BX, 372, BZ), (BX, -352, BZ)]
M.t('batang', lambda x, y, z: smax(okt(x, z, 17, 19, 7, 2.4), np.maximum(y - YA, YB - y), 2), ((-19, YB - 1, -21), (19, YA + 1, 21)), .95, 20000, 'Karbon', di=dua((BX, 0, BZ))); M.t('hidungb', lambda x, y, z: smax(np.sqrt((x / 20) ** 2 + (z / 22) ** 2 + (np.maximum(y, 0) / 56) ** 2 + .0001) * 19 - 19, -y - 12, 2), ((-22, -14, -24), (22, 58, 24)), .6, 9000, 'Cat', di=dua((BX, YA - 4, BZ))); M.t('cincinb', lambda x, y, z: smax(okt(x, z, 20.5, 22.5, 8, 2.6), np.minimum(np.abs(y - YA + 16) - 4, np.minimum(np.abs(y - 262) - 4, np.abs(y + 262) - 4)), 1.4), ((-22, -268, -24), (22, YA - 10, 24)), .75, 12000, 'Emas', di=dua((BX, 0, BZ)))
M.t('sadelb', lambda x, y, z: garis(smin(smax(okt(x, z, 25, 25, 9, 4), np.abs(y + 20) - 150, 14), smax(okt(x, z, 34, 17, 7, 4), np.abs(y + 20) - 96, 16), 8), y + 20, .7, 1.4), ((-36, -174, -28), (36, 134, 28)), .85, 20000, 'Cat', di=dua((BX, 0, BZ + 2)))
def rumah(x, y, z): r = np.sqrt(x * x + y * y); d = silinder(x, y, z - 8, 32.5, 21, 4); d = smin(d, smax(okt(x, z, 24, 23, 8, 4), np.abs(y) - 66, 10), 12); d = garis(d, z - 17, .6, 1.2); g = kutub(x, y, 26); return tolak(d, smax(petak(g[1], z - 6, (1.7, 5.5), 1.3), 27 - r, .8), .8)
M.t('rumah', rumah, ((-36, -68, -25), (36, 68, 32)), .65, 26000, 'Cat', di=cerminkan([letak(p) for p in PM])); M.t('cincinm', lambda x, y, z: tiub(x, y, z - 29.7, 31, 24, 1.4, .6), ((-32, -32, 27), (32, 32, 32)), .45, 7000, 'Emas', di=cerminkan([letak(p) for p in PM]))
M.t('ledb', lambda x, y, z: smax(smax(np.abs(z) - 1.7, np.abs(x - 16.8) - .8, .5), np.abs(y + 560) - 110, 1), ((14, -672, -3), (19, -448, 3)), .5, 3000, 'LEDMerah', di=dua((BX, 0, BZ)))
# ekor V terbalik
def ekr(u0, u1, a, b_):
    P0, P1 = np.array([BX, -622., BZ + 10]), np.array([0, -676., 282.]); d = P1 - P0; n = np.cross(d, [0, 1, 0]); n = n / np.linalg.norm(n); n = n if n[2] > 0 else -n; return sayap([(P0 + d * t, 172 - 44 * t, 0, n) for t in np.linspace(a, b_, 18)], u0, u1, .10, 0)
M.jaring('ekor', *ekr(0, .66, 0, 1), 'Cat', di=D2); M.jaring('kemudi', *ekr(.675, 1, .10, .93), 'Karbon', di=D2); M.jaring('ekort1', *ekr(.65, 1, 0, .095), 'Cat', di=D2); M.jaring('ekort2', *ekr(.65, 1, .935, 1), 'Cat', di=D2)
M.t('puncak', lambda x, y, z: garis(smax(np.sqrt((x / 15) ** 2 + (z / 17) ** 2) * 15 - 15 * np.sqrt(np.clip(1 - ((y + 736) / 104) ** 2, 0, 1)), np.abs(y + 736) - 103, 1), y + 690, .5, .8), ((-17, -842, -19), (17, -630, 19)), .7, 9000, 'Cat', di=[letak((0, 0, 282))]); M.t('kaskus', lambda x, y, z: garis(smax(okt(x, z, 23, 25, 9, 4), np.abs(y + 702) - 92, 12), y + 620, .6, 1), ((-25, -796, -27), (25, -608, 27)), .75, 12000, 'Cat', di=dua((BX, 0, BZ))); M.t('suar', lambda x, y, z: smax(bola(x, y, z, 9), -z, .6), ((-10, -10, -1), (10, 10, 10)), .4, 3000, 'LEDMerah', di=[letak((0, -736, 297)), letak((0, -20, 88))])
# kaki pendaratan
for n, y0, y1 in (('h', 330, 352), ('b', -330, -356)):
    A, Bb = (BX, y0, BZ - 12), (BX + 10, y1, -196); R = Rangka(A, Bb, (0, 1, 0)); DI = cerminkan([arah(A, Bb, (0, 1, 0))])
    M.t('kaki_' + n, lambda x, y, z, L=R.L: tolak(smax(okt(y, z, 17 - .030 * x, 9 - .012 * x, 3.4, 1.8), np.maximum(-x, x - L), 1), smax(petak(x - L * .5, y, (L * .25, 4), 3.6), 0 * z - 1, 1), 2), ((-2, -19, -11), (R.L + 1, 19, 11)), .6, 12000, 'Karbon', di=DI); M.t('sendi_' + n, lambda x, y, z: garis(smax(okt(y, z, 21, 14, 5, 2.4), np.abs(x - 20) - 18, 2), x - 30, .6, 1), ((0, -23, -16), (40, 23, 16)), .55, 7000, 'Titan', di=DI); M.t('tapak_' + n, lambda x, y, z: garis(kapsul(x, y, z, (0, -24, 0), (0, 24, 0), 9.5), np.abs(y) - 12, .7, 1), ((-11, -36, -11), (11, 36, 11)), .5, 5000, 'Getah', di=dua((BX + 10, y1, -198)))
# hidung: pitot dan sensor; belakang: motor tolak
M.t('pitot', lambda x, y, z: np.minimum(silinder(x, z, y - 742, 2.4, 46, 1), silinder(x, z, y - 700, 5.4, 9, 2)), ((-7, 686, -7), (7, 792, 7)), .4, 4000, 'Titan', di=[letak((0, 0, -8))]); M.mata(dua((25, 654, -2), rz=-26, s=1.5)); M.mata([letak((0, q, -71), rx=-90, s=1.7) for q in (250, 212)], 'mb')
M.t('antena', lambda x, y, z: smax(np.abs(x) - 2.6 * np.clip(1 - z / 90, .3, 1), np.maximum(np.maximum(y - 22 + .55 * z, -20 - y - .25 * z), np.maximum(z - 62, -z - 8)), 1.6), ((-4, -40, -9), (4, 28, 63)), .5, 6000, 'CatGelap', di=[letak((0, -260, 78)), letak((0, 60, -72), rx=180)])
M.t('dudukt', lambda x, y, z: garis(silinder(x, z, y, 29, 13, 3.5), y + 6, .6, 1), ((-31, -15, -31), (31, 15, 31)), .5, 9000, 'Titan', di=[letak((0, -566, 12))]); M.t('spinner', lambda x, y, z: garis(smax(np.sqrt(x * x + y * y + (np.maximum(z - 38, 0) * .62) ** 2) - 22, 34 - z, 2), z - 41, .5, .8), ((-24, -24, 32), (24, 24, 76)), .45, 9000, 'Emas', 'Motor:T')
turet(M, 1.08)
for n, p, a in (('HKa', PM[0], 1), ('BKa', PM[1], -1)): q = (p[0], p[1], p[2] + 29); M.motor(n, q, 1.32, 205, a); M.motor(n[0] + 'Ki', (-q[0], q[1], q[2]), 1.32, 205, -a)
M.motor('T', (0, -579, 12), 1.25, 188, 1, rx=90, z=44, hab=False)
bl, hj = bilah(205, 17, 31, 2, 27 * 1.32); M.jaring('bilah', *bl, 'Bilah', 'Motor:HKa,HKi,BKa,BKi'); M.jaring('hujung', *hj, 'Emas', 'Motor:HKa,HKi,BKa,BKi')
bl, hj = bilah(188, 14, 30, 3, 44, piuh=1.7); M.jaring('bilaht', *bl, 'Bilah', 'Motor:T'); M.jaring('hujungt', *hj, 'Emas', 'Motor:T')
M.tulis('t_nama', 'CAMAR', 20, (0, 300, 96), (1, 0, 0), (0, 1, 0), medan=lambda x, y, z: pejal(x, y, z) - 1.4, jarak=1.35)
for s in (1, -1): M.tulis(f't_sayap{s}', 'GENIUS DIGITAL', 34, (s * 610, 12, 86), (1, 0, 0), (0, 1, 0), 'Tulisan', jarak=1.3, medan=lambda x, y, z: (z - (52 + 26 * (np.abs(x) - 120) / 1000 + (286 - .126 * (np.abs(x) - 120)) * .078)) * .98); tambah = None
for s in (1, -1): M.tulis(f't_sisi{s}', 'CAMAR VTOL', 22, (s * 80, -60, 6), (0, s, 0), (0, 0, 1), 'TulisanPutih', jarak=1.3, medan=pejal)
