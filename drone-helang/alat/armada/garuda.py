"""GARUDA: drone gergasi 8.2 m. Badan sebesar van dengan kokpit kaca, empat kipas berserombong di hujung sayap, kaki beroda. Diukir pada 1/5.6."""
from kit import *
M = Model('garuda', (0, 262, -92)); M.skala = 5.6
W = lengkung([(-350, 34), (-290, 66), (-180, 96), (0, 106), (130, 102), (230, 82), (290, 54), (325, 26)]); T = lengkung([(-350, 66), (-250, 92), (-80, 104), (80, 104), (170, 92), (250, 52), (300, 14), (325, -12)]); B = lengkung([(-350, 14), (-280, -26), (-190, -68), (-60, -84), (150, -82), (250, -66), (310, -44), (325, -30)])
CA = lengkung([(-350, 24), (0, 52), (200, 44), (325, 14)]); CB = lengkung([(-350, 20), (0, 34), (325, 14)])
def pejal(x, y, z): return fius(x, y, z, W, T, B, CA, CB, -352, 328, 12, .0010, .3, .1)
def r_kan(x, y, z): a = np.abs(x); return smax(smax(150 - y + .30 * a, 4 + .10 * (y - 150) - z, 6), y - 292, 4)
def rusukk(x, y, z): a = np.abs(x); return np.minimum(np.minimum(np.abs(a - 30 - .02 * (y - 150)), np.abs(y - 214 + .3 * a)), np.abs(z - 44 + .25 * (y - 200)) + 60 * (a < 40)) - 2.2
TK = [110, 66, 22, -22, -66, -110]
def tingkap(y, z, m=0.):
    d = 1e9
    for q in TK: d = np.minimum(d, petak(y - q, z - 28, (14 + m, 18 + m), 9 + m))
    return d
def pintu(y, z): return petak(y - 0, z + 28, (46, 34), 8)
def cang(x, y, z):
    a = np.abs(x); d = pejal(x, y, z); d = smax(d, -r_kan(x, y, z) + 1.2, 1.5); d = tolak(d, smax(tingkap(y, z), 78 - a, 1) if True else d, 1.6); d = garis(d, smax(np.abs(petak(y + 155, z + 6, (52, 54), 10)), 40 - a, 1), 1.2, 2.2); d = garis(d, smax(np.abs(petak(y - 20, z + 34, (62, 30), 8)), 40 - a, 1), 1.2, 2.2)
    for q in (142, -88, -228): d = garis(d, y - q, 1.1, 2.1)
    d = garis(d, smax(np.abs(z - 62), np.abs(y + 60) - 200, 1), 1.0, 2)
    for i in range(7): d = ceruk(d, smax(petak(y + 262 + i * 9 + .2 * z, z - 48, (2.6, 17), 2.4), 20 - a, 1), 5, 1.2)
    d = garis(d, smax(np.abs(petak(x, y + 40, (44, 70), 12)), -z, 1), 1.0, 2); return tolak(d, silinder(x, y - 262, z + 92, 27, 40, 2), 2)
BB = ((-110, -356, -90), (110, 332, 110)); M.t('cang', cang, BB, 1.15, 220000, 'Cat')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) + .6, r_kan(x, y, z), 2.5), -(pejal(x, y, z) + 9), 1), ((-100, 140, -6), (100, 300, 104)), 1.0, 40000, 'KacaHitam'); M.t('kan_e', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.4, np.minimum(np.abs(r_kan(x, y, z) - .4) - 1.8, np.maximum(rusukk(x, y, z), r_kan(x, y, z))), .8), -(pejal(x, y, z) + 5), 1), ((-104, 136, -10), (104, 304, 106)), .95, 70000, 'Emas')
M.t('tkp', lambda x, y, z: smax(smax(pejal(x, y, z) + 2.4, tingkap(y, z, -.4), .8), -(pejal(x, y, z) + 6), 1), ((-110, -128, 6), (110, 128, 50)), .9, 16000, 'Lampu'); M.t('tkp_e', lambda x, y, z: smax(np.abs(tingkap(y, z, .9)) - 1.2, np.maximum(pejal(x, y, z) - 1, -(pejal(x, y, z) + 4)), .6) + 100 * (np.abs(x) < 50), ((-110, -130, 4), (110, 130, 52)), .8, 40000, 'Emas')
M.t('jalur', lambda x, y, z: smax(np.abs(pejal(x, y, z)) - .9, smax(np.abs(z - 6 - .02 * y) - 3.2, np.maximum(y - 150, -300 - y), .5), .5) + 100 * (np.abs(x) < 24), ((-110, -302, -6), (110, 154, 16)), .9, 40000, 'Emas')
# sayap penghubung dan serombong
NP = [(470, 178, 16), (500, -318, 70)]; RI = 206.
def nas(x, y, z):  # serombong keratan aerofoil
    r = np.sqrt(x * x + y * y); q = np.clip((z + 62) / 124, 0, 1); ri = RI + 17 * np.clip((q - .62) / .38, 0, 1) ** 2 + 5 * np.clip((.3 - q) / .3, 0, 1); ro = RI + 31 - 20 * np.clip((.62 - q) / .62, 0, 1) ** 1.7 - 7 * np.clip((q - .75) / .25, 0, 1) ** 2; d = smax(smax(r - ro, ri - r, 4), np.abs(z) - 62, 7)
    for h in (30, -18): d = garis(d, z - h, 1.4, 2.4)
    g = kutub(x, y, 12); return garis(d, smax(np.abs(g[1]), np.abs(z - 6) - 24, .5), 1.4, 2.4)
DN = cerminkan([letak(p) for p in NP]); M.t('nas', nas, ((-242, -242, -66), (242, 242, 66)), 1.6, 170000, 'Cat', di=DN)
M.t('nas_e', lambda x, y, z: smax(np.abs(np.sqrt(x * x + y * y) - RI - 22.5) - 3.2, np.abs(z - 61) - 2.4, 1.6), ((-236, -236, 56), (236, 236, 67)), 1.1, 50000, 'Emas', di=DN); M.t('nas_l', lambda x, y, z: smax(np.abs(np.sqrt(x * x + y * y) - RI - 27.6) - 2, np.abs(z + 2) - 1.8, .8), ((-240, -240, -6), (240, 240, 2)), 1.1, 46000, 'LEDPusar', di=DN)
def ram(x, y, z): r = np.sqrt(x * x + y * y); g = kutub(x, y, 7, .2); d = smax(smax(np.abs(g[1] + (z + 30) * .22) - 3.4, np.abs(z + 30) - 19, 3), np.maximum(r - RI - 4, 20 - r), 1); return smin(d, r_pod(r, z), 5)
def r_pod(r, z): return smax(r - lengkung([(-98, 4), (-80, 20), (-50, 34), (-20, 40), (-8, 40)])(z), np.maximum(z + 8, -98 - z), 2)
M.t('ram', ram, ((-212, -212, -100), (212, 212, -6)), 1.6, 70000, 'CatGelap', di=DN); M.t('pod_e', lambda x, y, z: smax(np.abs(np.sqrt(x * x + y * y) - 40) - 1.6, np.abs(z + 14) - 3, .8), ((-43, -43, -19), (43, 43, -9)), .8, 12000, 'Emas', di=DN)
for n, (px, py, pz), y0, z0, c0 in (('h', NP[0], 96, 40, 170), ('b', NP[1], -176, 66, 190)):
    e = px - RI - 22; yb = py + 52; st = [((60 + (e - 60) * u, y0 + c0 * .45 + (yb - y0 - c0 * .45) * u ** .85, z0 + (pz - z0) * u), c0 + (104 - c0) * u ** .7, 0, (0, 0, 1)) for u in (0, .12, .35, .6, .85, 1, 1.05)]; v, t, nn = sayap(st, tebal=.21, lengkok=.012); M.jaring('sayap_' + n, v, t, nn, 'Cat', di=dua()); v, t, nn = sayap([((x, y + 1.6, z + .2), 13, 0, (0, 0, 1)) for (x, y, z), c, _, _ in st[1:-1]], tebal=.8, lengkok=0.); M.jaring('sayap_e' + n, v, t, nn, 'Emas', di=dua())
# sirip menegak di atas serombong belakang
def sirip(x, y, z): p = np.maximum(np.maximum((y - 36 + .8 * z) * .78, z - 168), np.maximum(-108 - y - .30 * z, -30 - z)); return smax(np.abs(x) - np.minimum(6.5 - .018 * z, .8 + .13 * np.maximum(-p, 0)), p, 1.4)
DV = dua((500 + 221, -330, 110), ry=8); M.t('sirip', lambda x, y, z: garis(sirip(x, y, z), smax(np.abs(y + 76 + .25 * z), 4 - z, 1), .8, 1.4), ((-9, -164, -34), (9, 66, 172)), 1.2, 30000, 'Cat', di=DV); M.t('sirip_e', lambda x, y, z: smax(sirip(x, y, z) - .8, 158 - z, .6), ((-10, -164, 152), (10, -80, 172)), .9, 6000, 'Emas', di=DV); M.t('sirip_l', lambda x, y, z: kapsul(x, y, z, (0, -112, 172), (0, -140, 172), 3.4), ((-5, -146, 167), (5, -106, 177)), .7, 2000, 'LEDMerah', di=DV)
# kaki beroda, tangga, susur bumbung, antena, lampu suluh
def kaki(x, y, z): d = smin(kapsul(x, y, z, (-26, 0, 34), (0, 0, -34), 7.5), kapsul(x, y, z, (-24, -40, 26), (0, -4, -26), 4.4), 6); d = smin(d, kapsul(x, y, z, (0, 0, -30), (0, 0, -56), 5.4), 3); return smin(d, silinder(y, z + 58, x, 6, 17, 2), 3)
KP = [(84, 124, -84), (84, -126, -84)]; DK = cerminkan([letak(p) for p in KP]); M.t('kaki', kaki, ((-38, -50, -68), (20, 12, 46)), 1.0, 14000, 'Titan', di=DK); M.t('roda', lambda x, y, z: tolak(np.sqrt((np.sqrt(y * y + (z + 58) ** 2) - 15) ** 2 + (np.abs(x) - 13) ** 2 * .8) - 9, np.abs(np.abs(x) - 13) - 1.0 + 100 * (np.sqrt(y * y + (z + 58) ** 2) < 20), .6), ((-26, -26, -84), (26, 26, -32)), .9, 14000, 'Getah', di=DK); M.t('rim', lambda x, y, z: tolak(silinder(y, z + 58, np.abs(x) - 13, 11, 6, 1.4), smax(np.abs(np.sqrt(y * y + (z + 58) ** 2) - 6.5) - 1, 17.4 - np.abs(x), .4), .6), ((-21, -13, -71), (21, 13, -45)), .7, 7000, 'Emas', di=DK)
def tangga(x, y, z): q = y - 0; d = np.minimum(kapsul(x, np.abs(q) - 10, z, (0, 0, 0), (17, 0, -72), 1.9), 1e9); s = ulangz(z + 36, 12, 2.5); return np.minimum(d, smax(kotak(x - (-z / 72 * 17), q, s, (2.6, 11, 1.2), .8), np.abs(z + 36) - 34, .5))
def ulangz(q, j, n): return q - j * np.round(np.clip(q / j, -n, n))
M.t('tangga', tangga, ((-4, -14, -76), (22, 14, 4)), .7, 12000, 'Titan', di=[letak((92, 20, -62))])
def susur(x, y, z): a = np.abs(x); d = smax(np.sqrt((a - 40) ** 2 + (z - 116) ** 2) - 1.7, np.abs(y + 60) - 130, .5); k = y + 60 - 52 * np.round(np.clip((y + 60) / 52, -2.5, 2.5)); return np.minimum(d, smax(np.sqrt((a - 40) ** 2 + k * k) - 1.6, np.maximum(z - 116, 94 - z), .4))
M.t('susur', susur, ((-44, -194, 90), (44, 74, 120)), .8, 22000, 'Titan'); M.t('antena', lambda x, y, z: np.minimum(np.minimum(smin(silinder(x, y + 232, z - 98, 15, 8, 4), silinder(x, y + 232, z - 88, 19, 4, 2), 2), kapsul(x, y, z, (14, -200, 92), (18, -214, 138), 1.6)), kapsul(x, y, z, (-14, -200, 92), (-18, -214, 138), 1.6)), ((-24, -254, 82), (24, -194, 142)), .8, 12000, 'Gelap'); M.t('suar', lambda x, y, z: silinder(x, y - 104, z - 107, 7, 5, 3), ((-9, 95, 100), (9, 113, 114)), .5, 2500, 'LEDMerah')
M.t('suluh', lambda x, y, z: tolak(silinder(np.abs(x) - 40, z + 46, y - 296, 12, 13, 3), silinder(np.abs(x) - 40, z + 46, y - 310, 9.6, 5, .5), .6), ((-54, 280, -60), (54, 312, -32)), .7, 12000, 'Titan'); M.t('suluh_l', lambda x, y, z: silinder(np.abs(x) - 40, z + 46, y - 304.4, 9.4, 1.4, .5), ((-52, 301, -58), (52, 308, -34)), .6, 4000, 'Lampu')
turet(M, .86)
for i, (n, p, a) in enumerate((('HKa', NP[0], 1), ('BKa', NP[1], -1))): M.motor(n, (p[0], p[1], p[2] - 8), 1.5, 203, a); M.motor(n[0] + 'Ki', (-p[0], p[1], p[2] - 8), 1.5, 203, -a)
bl, hj = bilah(203, 21, 52, 7, 27 * 1.5, piuh=1.35, tebal=.9, sapu=1.3); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
tambah_teks_sisi(M, 't_nama', 'GARUDA', 34, 106, -172, 26, pejal, jarak=1.25); tambah_teks_sisi(M, 't_gd', 'GENIUS DIGITAL', 11, 106, -172, -4, pejal, 'TulisanPutih', 1.25); M.tulis('t_atas', 'GARUDA', 24, (0, -40, 104), (1, 0, 0), (0, 1, 0), medan=pejal, jarak=1.4)
