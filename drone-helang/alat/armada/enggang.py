"""ENGGANG: drone kargo berat sepaksi X8, 1230 mm. Badan pejal, peti kargo berkunci, empat lengan dengan kipas atas dan bawah."""
from kit import *
M = Model('enggang', (0, 292, -72))
W = lengkung([(-300, 96), (-240, 132), (-120, 146), (60, 146), (190, 126), (280, 92), (340, 58)]); T = lengkung([(-300, 48), (-220, 82), (-80, 100), (60, 100), (180, 78), (280, 44), (340, 18)]); B = lengkung([(-300, -34), (-200, -56), (200, -56), (280, -40), (340, -20)])
CA = lengkung([(-300, 30), (0, 52), (340, 26)]); CB = lengkung([(-300, 18), (0, 24), (340, 16)])
XM, YM = 440., 430.; AH, AB = Rangka((92, 122, 8), (XM, YM, 26)), Rangka((92, -142, 8), (XM, -YM, 26))
def badan(x, y, z): return fius(x, y, z, W, T, B, CA, CB, -306, 344, 14, .0009, .5, .3)
def bahu(x, y, z):
    a = np.abs(x); d = 1e9
    for R in (AH, AB): s, l, h = R(a, y, z); d = np.minimum(d, smax(okt(l, h, 48 - .11 * s, 41 - .09 * s, 14, 5), np.maximum(-s - 10, s - 128), 6))
    return d
def pejal(x, y, z): return smin(badan(x, y, z), bahu(x, y, z), 26)
def soket(x, y, z):
    a = np.abs(x); d = 1e9
    for R in (AH, AB): s, l, h = R(a, y, z); d = np.minimum(d, smax(okt(l, h, 28, 24, 8), 40 - s, 2))
    return d
def r_kan(x, y, z): return smax(np.abs(x) - 44 - .07 * (150 - y) + .30 * np.maximum(y - 180, 0), np.maximum(20 - y + .3 * np.abs(x), y - 268), 7)
def r_bat(x, y, z): return smax(np.abs(x) - 74, np.maximum(-210 - y, y + 14 + .3 * np.abs(x)), 7)
def liang(x, y, z): return smax(petak(y - 22 + .6 * (z - 8), z - 10, (62, 15), 6), 110 - np.abs(x), 2)
def belah(x, y, z): return z + 14 - .02 * y
def alur(x, y, z): return smax(np.abs(np.abs(x) - 58 - .07 * (150 - y) + .30 * np.maximum(y - 180, 0)) - 2.6, np.abs(y - 126) - 100, 1)
def cang(x, y, z):
    p = pejal(x, y, z); d = smax(p, -belah(x, y, z) + .7, 1); d = smax(d, -r_kan(x, y, z) + 1, 1); d = smax(d, -r_bat(x, y, z) + 1, 1); d = tolak(d, soket(x, y, z), 1.5); d = tolak(d, smax(liang(x, y, z), 118 - np.abs(x), 1), 4); d = tolak(d, smax(alur(x, y, z), -(p + 3), .5), 1)
    d = garis(d, y - 176 + .4 * np.abs(x), .7, 1.6); a = np.abs(x)
    for i in range(6): d = ceruk(d, smax(petak(y + 258 - i * 8 + .2 * a, a - 40, (2.2, 26), 2), 20 - z, 1), 6, 1.2)
    return d
def bwh(x, y, z):
    p = pejal(x, y, z); d = smax(p, belah(x, y, z) + .7, 1); d = tolak(d, soket(x, y, z), 1.5); d = tolak(d, smax(liang(x, y, z), 118 - np.abs(x), 1), 4); d = garis(d, y - 176 + .4 * np.abs(x), .7, 1.6); return ceruk(d, smax(petak(np.abs(x) - 118, y + 180, (30, 34), 5), z + 0, 1), 1.5, 1)
def bat(x, y, z):
    p = pejal(x, y, z); d = smax(p - .5, r_bat(x, y, z), 2); d = smax(d, 40 - z, 1); d = garis(d, np.abs(x) - .1, .8, 1.6)
    for i in range(9): d = ceruk(d, smax(petak(np.abs(x) - 38, y + 176 - i * 13 + .3 * np.abs(x), (22, 3), 2.6), 40 - z, 1), 3.4, 1.4)
    return d
K1 = ((-190, -312, -66), (190, 348, 108))
M.t('cang', cang, ((-210, -312, -24), (210, 348, 108)), 1.05, 130000, 'Cat'); M.t('bwh', bwh, ((-210, -312, -66), (210, 348, -4)), 1.05, 80000, 'Karbon'); M.t('bat', bat, ((-80, -216, 38), (80, -10, 108)), .7, 40000, 'CatGelap')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.6, r_kan(x, y, z), 4), 20 - z, 1), ((-64, 10, 18), (64, 274, 108)), .7, 24000, 'KacaHitam'); M.t('bing', lambda x, y, z: smax(smax(pejal(x, y, z) - .6, np.abs(r_kan(x, y, z) - .5) - 1.4, 1), 18 - z, 1), ((-68, 8, 16), (68, 276, 108)), .55, 20000, 'Emas'); M.t('ledats', lambda x, y, z: smax(alur(x, y, z) + .3, np.abs(pejal(x, y, z) + 1.6) - 1, .5), ((-84, 20, 16), (84, 232, 108)), .55, 9000, 'LED')
M.t('gril', lambda x, y, z: tolak(smax(np.abs(np.abs(x) - 126) - 2, liang(x, y, z) - 1.5, .5), heks(y, z, 9) - 3.7, .6), ((-130, -56, -10), (130, 100, 32)), .7, 34000, 'Gelap'); M.t('bibir', lambda x, y, z: smax(smax(np.abs(petak(y - 22 + .6 * (z - 8), z - 10, (62, 15), 6) + .6) - 1.3, pejal(x, y, z) - .8, .8), -(pejal(x, y, z) + 7), .8), ((-160, -56, -10), (160, 100, 32)), .6, 20000, 'Emas')
M.t('selakb', lambda x, y, z: garis(kotak(x, y, z, (15, 9, 5), 3), y, .7, 1), ((-16, -10, -6), (16, 10, 6)), .4, 4000, 'Emas', di=dua((38, -200, 88.5), rx=-12))
# lengan
LA = lambda R: cerminkan([arah(R.A, R.A + R.u * R.L)])
for n, R in (('h', AH), ('b', AB)):
    L = R.L; DI = LA(R)
    M.t('lengan_' + n, lambda x, y, z, L=L: tolak(smax(okt(y, z, 26, 21.5, 8, 2.4), np.maximum(40 - x, x - L + 34), 1.5), smax(np.abs(z) - 3, smax(np.abs(np.abs(y) - 26.6) - 2.6, np.abs(x - L * .63) - L * .21, 1.4), .8), .8), ((38, -28, -23), (L, 28, 23)), .85, 16000, 'Karbon', di=DI)
    M.t('led_' + n, lambda x, y, z, L=L: smax(smax(np.abs(z) - 2.2, np.abs(np.abs(y) - 24.6) - 1, .6), np.abs(x - L * .63) - L * .205, 1), ((L * .4, -27, -4), (L * .86, 27, 4)), .55, 3000, 'LED' if n == 'h' else 'LEDMerah', di=DI)
    M.t('engsel_' + n, lambda x, y, z: smin(garis(smax(okt(y, z, 34, 29, 10, 4), np.abs(x - 152) - 38, 3), np.abs(x - 152) - 16, .8, 1.4), silinder(x - 152, y, z, 22, 33, 2.5), 3), ((110, -37, -37), (194, 37, 37)), .75, 20000, 'Titan', di=DI)
    M.t('tutupe_' + n, lambda x, y, z: tolak(silinder(x - 152, y, np.abs(z) - 33.4, 17, 2, 1), tiub(x - 152, y, np.abs(z) - 35.4, 12, 10.4, 1, .2), .5), ((134, -18, -37), (170, 18, 37)), .5, 8000, 'Emas', di=DI)
    M.t('kolar_' + n, lambda x, y, z, L=L: smax(okt(y, z, 29.5, 25, 9, 2.6), np.minimum(np.abs(x - 198) - 5.5, np.abs(x - L + 58) - 4.4), 1.4), ((190, -31, -27), (L - 50, 31, 27)), .75, 12000, 'Emas', di=DI)
    M.skru([m @ letak((152 + sx * 27, sy * 21, 29.2), s=2.1) for m in DI for sx in (1, -1) for sy in (1, -1)], nama='skru_' + n)
    M.t('rumah_' + n, lambda x, y, z: rumah(x, y, z), ((-84, -47, -46), (47, 47, 46)), .85, 34000, 'Cat', di=cerminkan([arah(R.A + R.u * L, R.A + R.u * (L + 1), (0, 0, 1))]))
def rumah(x, y, z):
    r = np.sqrt(x * x + y * y); a = np.abs(z); d = silinder(x, y, z, 44, 27, 5); d = smin(d, silinder(x, y, z, 38, 38, 4), 6); d = smin(d, smax(okt(y, z, 31, 26, 9, 4), np.maximum(-x - 80, x), 4), 14); g = kutub(x, y, 30); return tolak(garis(d, a - 14, .7, 1.3), smax(petak(g[1], z, (2.0, 8), 1.6), 38 - r, .8), 1)
PM = [(XM, YM, 26), (XM, -YM, 26)]
M.t('cincinm', lambda x, y, z: tiub(x, y, np.abs(z) - 39.2, 37.4, 28, 1.7, .7), ((-39, -39, -42), (39, 39, 42)), .55, 10000, 'Emas', di=cerminkan([letak(p) for p in PM]))
for n, R in (('h', AH), ('b', AB)): pass
# kaki di luar peti: dua tiang setiap sisi dan luncur
for n, sy in (('h', 1), ('b', -1)):
    A, Bb = (206, sy * 214, 4), (252, sy * 196, -362); R = Rangka(A, Bb, (0, 1, 0)); DI = cerminkan([arah(A, Bb, (0, 1, 0))])
    M.t('kaki_' + n, lambda x, y, z, L=R.L: tolak(smax(okt(y, z, 20 - .022 * x, 13 - .010 * x, 5, 2), np.maximum(-x, x - L), 1), smax(petak(x - L * .5, y, (L * .26, 5.4), 5), 0 * z - 1, 1), 2.4), ((-2, -22, -15), (R.L + 1, 22, 15)), .8, 16000, 'Karbon', di=DI); M.t('sendik_' + n, lambda x, y, z: garis(smax(okt(y, z, 25, 19, 7, 3), np.abs(x - 22) - 26, 2.4), x - 38, .7, 1.2), ((-6, -27, -21), (50, 27, 21)), .7, 8000, 'Titan', di=DI)
M.t('luncur', lambda x, y, z: smin(smin(kapsul(x, y, z, (0, -262, 0), (0, 262, 0), 13), kapsul(x, np.abs(y), z, (0, 262, 0), (0, 318, 26), 13), 10), smax(kotak(x + 2, np.abs(y) - 196, z - 6, (18, 30, 20), 7), -400 + 0 * x, 1), 8), ((-22, -334, -16), (18, 334, 42)), .95, 20000, 'Karbon', di=dua((253, 0, -368))); M.t('busa', lambda x, y, z: garis(kapsul(x, np.abs(y), z, (0, 60, 0), (0, 140, 0), 18), np.abs(np.abs(y) - 100) - 20, 1, 1.6), ((-20, -162, -20), (20, 162, 20)), 1.0, 12000, 'Getah', di=dua((253, 0, -368))); M.t('cincinl', lambda x, y, z: smax(np.sqrt(x * x + z * z) - 20, np.minimum(np.abs(np.abs(y) - 40) - 3, np.abs(np.abs(y) - 252) - 3), 1.2), ((-21, -256, -21), (21, 256, 21)), .8, 9000, 'Emas', di=dua((253, 0, -368)))
# peti kargo
PX, PY, PZ = 168., 196., 116.; PP = (0, -22, -186)
def bentukp(x, y, z, k=0.): d = smax(petak(x, y, (PX + k, PY + k), 16), np.abs(z) - PZ - k, 6); return smax(d, (np.maximum(np.abs(x) - PX, np.abs(y) - PY) + np.abs(z) - PZ + 12) * .7071, 3)
def peti(x, y, z):
    d = bentukp(x, y, z); a, q = np.abs(x), np.abs(y); p = d; d = garis(d, z - 66, 1.0, 3)
    for c in (-72, 0, 72): d = ceruk(d, smax(petak(y - c, z + 24, (27, 62), 8), 120 - a, 1), 3.5, 1.6)
    for c in (-94, 94): d = ceruk(d, smax(petak(x - c, z + 24, (32, 62), 8), 150 - q, 1), 3.5, 1.6)
    d = ceruk(d, smax(petak(x, z + 14, (52, 34), 8), 150 - y, 1), 2.0, 1.2); return ceruk(d, smax(petak(x, y, (118, 146), 14), 60 + z, 1), 3, 1.4)
M.t('peti', peti, ((-172, -200, -120), (172, 200, 120)), 1.15, 80000, 'CatGelap', di=[letak(PP)])
def bucu(x, y, z): a, q, u = np.abs(x), np.abs(y), np.abs(z); d = smax(np.abs(bentukp(x, y, z) - .8) - 2.2, -(a - PX + q - PY + u - PZ + 62), 2); return d
M.t('bucu', bucu, ((90, 110, 40), (174, 202, 122)), .75, 9000, 'Emas', di=[np.array(letak(PP)) @ np.diag([sx, sy, sz, 1.]) for sx in (1, -1) for sy in (1, -1) for sz in (1, -1)])
M.t('kancing', lambda x, y, z: smin(garis(kotak(x, y, z, (5, 18, 22), 3), z - 4, .8, 1.4), kotak(x - 4, y, z + 10, (4, 12, 5), 2.4), 3), ((-6, -20, -24), (10, 20, 24)), .6, 8000, 'Titan', di=[np.array(letak(PP)) @ m for m in dua((170, 110, 64)) + dua((170, -110, 64))]); M.t('plakt', lambda x, y, z: smax(petak(x, z, (50, 32), 7), np.abs(y) - 1.2, .8), ((-52, -3, -34), (52, 3, 34)), .5, 5000, 'KacaHitam', di=[letak((PP[0], PP[1] + PY - 1.6, PP[2] - 14))])
M.t('ledpeti', lambda x, y, z: smax(petak(x, z, (90, 2.4), 2), np.abs(y) - 1.4, .5), ((-92, -3, -4), (92, 3, 4)), .5, 3000, 'LED', di=[letak((0, PP[1] + PY, PP[2] + 84))]); M.t('ledpetib', lambda x, y, z: smax(petak(x, z, (90, 2.4), 2), np.abs(y) - 1.4, .5), ((-92, -3, -4), (92, 3, 4)), .5, 3000, 'LEDMerah', di=[letak((0, PP[1] - PY, PP[2] + 84))])
M.t('cangkuk', lambda x, y, z: smin(kotak(x, y, z, (13, 150, 10), 3), smax(kotak(x, np.abs(y) - 104, z, (22, 20, 14), 4), -400 + 0 * x, 1), 4), ((-24, -152, -15), (24, 152, 15)), .85, 12000, 'Titan', di=dua((96, -22, -62)))
# belakang: payung kecemasan, suar, antena
M.t('payung', lambda x, y, z: garis(silinder(x, y, z, 25, 20, 4), z - 9, .7, 1.4), ((-27, -27, -22), (27, 27, 22)), .55, 9000, 'Titan', di=[letak((0, -244, 68), rx=16)]); M.t('payungc', lambda x, y, z: tiub(x, y, z - 20.2, 18, 15.6, 1, .4), ((-20, -20, 18), (20, 20, 23)), .45, 4000, 'Emas', di=[letak((0, -244, 68), rx=16)])
M.t('suar', lambda x, y, z: smin(smax(bola(x, y, z, 11), -z, .6), 0 * x + 99, .1), ((-12, -12, -1), (12, 12, 12)), .45, 3000, 'LEDMerah', di=dua((104, -150, 70), ry=38)); M.t('antena', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (0, 0, 150), 4), silinder(x, y, z - 6, 9, 12, 2.4), 4), ((-10, -10, -8), (10, 10, 156)), .7, 5000, 'Getah', di=dua((70, -268, 44), rx=26, ry=10))
M.mata(dua((44, 322, 18), rz=-22, s=1.9)); M.mata([letak((sx * 128, -180, -57), rx=-90, s=1.8) for sx in (1, -1)], 'mb')
turet(M, 1.0)
for n, (px, py, pz), ar in (('H', PM[0], 1), ('B', PM[1], -1)):
    for q, sx in (('Ka', 1), ('Ki', -1)): M.motor(n + q, (sx * px, py, pz + 39), 1.75, 292, ar * sx); M.motor(n + q + 'w', (sx * px, py, pz - 39), 1.75, 292, ar * sx, rx=180)
bl, hj = bilah(292, 23, 42, 2, 27 * 1.75, tebal=.9); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.tulis('t_nama', 'ENGGANG', 17, (0, 128, 100), (1, 0, 0), (0, 1, 0), medan=lambda x, y, z: pejal(x, y, z) - 1.6, jarak=1.3); M.tulis('t_x8', 'X8', 20, (0, 164, 96), (1, 0, 0), (0, 1, 0), 'TulisanPutih', medan=lambda x, y, z: pejal(x, y, z) - 1.6)
yp = PP[1] + PY - .3; M.tulis('t_plak', 'GENIUS', 17, (0, yp + .2, PP[2] - 5), (-1, 0, 0), (0, 0, 1), jarak=1.2); M.tulis('t_plak2', 'DIGITAL KARGO', 9, (0, yp + .2, PP[2] - 26), (-1, 0, 0), (0, 0, 1), 'TulisanPutih', jarak=1.2)
for s in (1, -1): M.tulis(f't_sisi{s}', 'ENGGANG KARGO', 20, (s * (PX + .2), PP[1], PP[2] + 90), (0, s, 0), (0, 0, 1), jarak=1.4)
for s in (1, -1):
    for R, n in ((AH, 'h'), (AB, 'b')): u = R.u * [s, 1, 1] * s; c = R.titik(R.L * .6) * [s, 1, 1]; w = np.cross([0, 0, 1], u); w /= np.linalg.norm(w); M.tulis(f't_l{n}{s}', 'GENIUS DIGITAL', 17, c + np.cross(u, w) * 21.7, u, w, 'Tulisan' if n == 'h' else 'TulisanPutih', jarak=1.4)
