"""LAYANG: FPV cinewhoop. Empat saluran kipas karbon, kipas lima bilah, kamera aksi di atas, rangka karbon bertiang emas."""
from kit import *
M = Model('layang', (0, 60, 50)); C = 57.5; RD = 46.6
PM = [(C, C), (C, -C)]
def salur(x, y): a, q = np.abs(x) - C, np.abs(y) - C; return np.sqrt(a * a + q * q)
def cincin(r, z):  # keratan saluran: dinding nipis, bibir loceng di atas, hujung bawah menebal
    ri = RD + 5.5 * np.clip((z - 3) / 9, 0, 1) ** 2.2 + .9 * np.clip((-z - 8) / 14, 0, 1); ro = RD + 5.2 + 2.6 * np.clip((z - 2) / 10, 0, 1) ** 1.6 + 1.0 * np.clip((-z - 14) / 6, 0, 1)
    return smax(smax(r - ro, ri - r, 1.0), np.maximum(z - 12, -20 - z), 2.0)
def rangka(x, y, z):
    r = salur(x, y); d = cincin(r, z); a, q = np.abs(x), np.abs(y)
    web = smax(smax(smax(a - 26, q - 30, 6), np.abs(z + 4) - 9, 3), RD + 2 - r, 2); d = smin(d, web, 6)
    t = smax(smax(np.minimum(smax(a - 12, np.abs(q - C) - 9, 4), smax(q - 12, np.abs(a - C) - 9, 4)), np.abs(z + 5) - 10, 3), RD + 2 - r, 2); d = smin(d, t, 6)  # jambatan antara saluran
    p, u = a - C, q - C; g = kutub(p, u, 3, .26 + np.pi / 4); sp = smax(smax(np.abs(g[1]) - 1.5 - .6 * np.clip(r / 46, 0, 1), np.abs(z + 14.5) - 4.0 + .02 * r, .9), np.maximum(r - RD - 2, 5 - r), .5); d = smin(d, sp, 2.5)
    d = smin(d, silinder(p, u, z + 14.5, 11.5, 4.2, 1.4), 2); d = tolak(d, smax(np.abs(z + 5) - 5.5, smax(np.abs(np.abs(np.minimum(p, u)) + 0 * z) * 0 + np.maximum(a, q) * 0 + 1, 0 * r + 1, .1), .1), .1) if False else d
    dd = garis(d, z - 6.5, .3, .5); return garis(dd, z + 16, .3, .5)
M.t('rangka', rangka, ((-116, -116, -22), (116, 116, 14)), .52, 150000, 'Cat')
M.t('bibir', lambda x, y, z: smax(tiub(x, y, z - 11.6, RD + 6.6, RD + 5.0, .75, .5), -400 + 0 * x, .1), ((-56, -56, 10), (56, 56, 14)), .34, 16000, 'Emas', di=cerminkan([letak((*p, 0)) for p in PM]))
def led(x, y, z): r = np.sqrt(x * x + y * y); t = np.arctan2(y, x) - np.pi / 4; return smax(smax(np.abs(r - RD - 5.35) - .55, np.abs(z + 5) - .9, .3), (np.abs(np.arctan2(np.sin(t), np.cos(t))) - 1.15) * 40, .4)
M.t('led_h', led, ((-20, -20, -7), (54, 54, -3)), .28, 9000, 'LED', di=dua((C, C, 0))); M.t('led_b', lambda x, y, z: led(x, -y, z), ((-20, -54, -7), (54, 20, -3)), .28, 9000, 'LEDMerah', di=dua((C, -C, 0)))
M.t('grip', lambda x, y, z: smax(smax(np.abs(np.sqrt(x * x + y * y) - RD - 6.4) - 1.3, np.abs(z + 13.5) - 2.2, .9), (np.abs(np.arctan2(y, x) - np.pi / 4) - .95) * 40, 1), ((0, 0, -17), (56, 56, -10)), .34, 9000, 'Getah', di=cerminkan([letak((C, C, 0)), letak((C, -C, 0), rz=-90)]))
M.t('kaki', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (3, 3, -11), 3.4), silinder(x - 3.4, y - 3.4, z + 12.5, 5.2, 1.6, 1.2), 2), ((-5, -5, -15), (10, 10, 4)), .28, 4000, 'Getah', di=cerminkan([letak((C + 33, C + 33, -19)), letak((C + 33, -C - 33, -19), rz=-90)]))
# plat karbon dan tiang
def plat(w, l, z0, t, lub):
    def f(x, y, z):
        a = np.abs(x); d = smax(smax(smax(a - w + .0035 * np.maximum(np.abs(y) - l * .45, 0) ** 2, np.abs(y) - l, 4), a + np.abs(y) - (w + l) + 14, 3), np.abs(z - z0) - t, .5)
        for (cx, cy, hx, hy) in lub: d = tolak(d, petak(a - cx, y - cy, (hx, hy), 2.4), .5)
        return d
    return f
M.t('plat_bwh', plat(24, 74, 7.5, 1.3, [(0, 30, 6, 11), (0, -30, 6, 11), (15, 0, 3, 16)]), ((-26, -76, 5), (26, 76, 10)), .3, 16000, 'Karbon'); M.t('plat_ats', plat(21, 74, 33, 1.3, [(0, -58, 7, 5), (14.6, -8, 2.6, 20), (0, 30, 5, 6)]), ((-24, -76, 31), (24, 76, 35)), .3, 16000, 'Karbon')
TG = [(17.5, 60), (17.5, 22), (17.5, -28), (17.5, -62)]
def tiang(x, y, z): d = silinder(x, y, z, 2.9, 12.2, .5); g = kutub(x, y, 14); return tolak(tolak(d, smax(np.abs(z) - 6, -(silinder(x, y, z, 2.45, 20, .1)), .2), .4), smax(smax(np.abs(g[1]) - .22, 2.3 - np.sqrt(x * x + y * y), .1), np.abs(z) - 5.6, .1), .1)
M.t('tiang', tiang, ((-3.2, -3.2, -12.5), (3.2, 3.2, 12.5)), .16, 6000, 'Emas', di=cerminkan([letak((*p, 20.2)) for p in TG])); M.skru(cerminkan([letak((*p, 35)) for p in TG]))
# elektronik antara plat
def papan(x, y, z):
    d = kotak(x, y, z, (17, 17, .8), .4)
    for i, (px, py, w, l, h) in enumerate([(0, 0, 5.5, 5.5, 1.4), (10, 7, 3, 4, 1.8), (-10, 7, 3, 4, 1.8), (10, -7, 2.4, 5, 1.2), (-10, -7, 2.4, 5, 1.2), (0, 12.5, 5, 1.8, 2.4), (0, -12.5, 6, 1.6, 1.6)]): d = np.minimum(d, kotak(x - px, y - py, z - h - .6, (w, l, h), .4))
    return d
M.t('papan', papan, ((-18, -18, -2), (18, 18, 6)), .3, 9000, 'Gelap', di=[letak((0, -4, 13.5)), letak((0, -4, 20.5)), letak((0, -4, 27), s=.92)]); M.t('spacer', lambda x, y, z: silinder(np.abs(x) - 15, np.abs(y) - 15, z, 1.5, 9, .3), ((-17, -17, -10), (17, 17, 10)), .3, 3000, 'Kuprum', di=[letak((0, -4, 20))])
M.t('kapasitor', lambda x, y, z: silinder(x, z, y, 5, 9, 1.2), ((-6, -10, -6), (6, 10, 6)), .25, 2600, 'Titan', di=[letak((9, -44, 15.5)), letak((-9, -44, 15.5))])
# bateri atas dan tali
def bateri(x, y, z): d = kotak(x, y, z, (17.5, 36, 14), 2.6); d = garis(d, np.abs(y) - 32, .4, .6); d = tolak(d, smax(petak(y, z, (26, 9), 2.5), 17.1 - np.abs(x), .3), .4); return d
M.t('bateri', bateri, ((-19, -38, -15), (19, 38, 15)), .36, 16000, 'CatGelap', di=[letak((0, -27, 49))]); M.t('tali', lambda x, y, z: smax(smax(np.abs(petak(x, z, (18.0, 14.5), 3)) - .8, np.abs(np.abs(y) - 15) - 6, .5), -z - 14.8, .2), ((-20, -22, -16), (20, 22, 17)), .3, 14000, 'Kulit', di=[letak((0, -27, 49))])
M.t('kancing', lambda x, y, z: tolak(kotak(x, y, z, (5, 6.6, 1.2), .6), kotak(x, y, z, (2.4, 4.6, 3), .5), .3), ((-6, -8, -2), (6, 8, 2)), .2, 2000, 'Emas', di=[letak((0, -12, 64.8)), letak((0, -42, 64.8))])
M.t('wayar', lambda x, y, z: np.minimum(kapsul(np.abs(x) - 4.5, y, z, (0, 0, 0), (0, -9, -6), 2.2), kapsul(np.abs(x) - 4.5, y, z, (0, -9, -6), (0, -8, -22), 2.2)), ((-8, -13, -26), (8, 3, 4)), .28, 4000, 'Merah', di=[letak((0, -62, 48))])
# kamera FPV pandu di hadapan, dalam sangkar
def sangkar(x, y, z): d = smax(okt(y, z, 14, 13.5, 5, 2), np.abs(np.abs(x) - 14.5) - 1.3, .4); return tolak(tolak(d, petak(y - 1, z, (5.6, 5.6), 2), .4), silinder(y - 8.6, np.abs(z) - 7.5, 0 * x, 1.3, 1, .1), .3)
M.t('sangkar', sangkar, ((-17, -15, -14), (17, 15, 14)), .28, 9000, 'Karbon', di=[letak((0, 70, 20.2))]); M.t('fpv', lambda x, y, z: garis(kotak(x, y, z, (10.5, 9, 9.5), 2), y + 2, .3, .5), ((-11, -10, -10), (11, 10, 10)), .28, 6000, 'Titan', di=[letak((0, 71, 20.2), rx=16)]); M.lensa((0, 82, 23.4), 8.4, 'Badan', rx=16, tanda='f')
# antena
def antena(x, y, z): d = kapsul(x, y, z, (0, 0, 0), (0, 0, 34), 1.3); d = smin(d, silinder(x, y, z - 40, 6.6, 5.6, 2.6), 2); return garis(d, z - 40, .3, .5)
M.t('antena', antena, ((-8, -8, -2), (8, 8, 47)), .28, 6000, 'CatGelap', di=dua((13, -72, 33), rx=28, ry=18)); M.t('antena_c', lambda x, y, z: silinder(x, y, z - 5, 2.6, 5, .6), ((-3, -3, -1), (3, 3, 11)), .2, 2000, 'Emas', di=dua((13, -72, 33), rx=28, ry=18))
M.t('dudukan', lambda x, y, z: tolak(kotak(x, y, z, (17, 6, 4), 2), silinder(np.abs(x) - 8, z, y, 2, 9, .2), .4), ((-18, -7, -5), (18, 7, 5)), .3, 5000, 'Cat', di=[letak((0, -72, 30))])
# kamera aksi 4K pada pelekap condong
def pek(x, y, z): a = np.abs(x); d = smax(kotak(a - 23.5, y + 2, z + 3, (2.2, 8, 15), 2), -z - 17, .3); return smin(d, kotak(x, y + 2, z + 17.0, (25.5, 13, 1.6), 1.2), 3)
M.t('g_pelekap', pek, ((-28, -17, -20), (28, 13, 14)), .32, 10000, 'Getah', 'GimbalTetap'); M.t('g_tombol', lambda x, y, z: garis(silinder(y, z, np.abs(x) - 26.6, 5.2, 1.6, .7), np.sqrt(y * y + z * z) - 3.2, .25, .4), ((-29, -6, -6), (29, 6, 6)), .22, 6000, 'Emas', 'GimbalRoll')
def aksi(x, y, z):
    d = kotak(x, y, z, (20.8, 11, 14.8), 3.2); d = tolak(d, smax(petak(x, z, (18.6, 12.6), 2.6), 10.2 - y, .3), .5); d = tolak(d, smax(petak(x, z, (17, 10.6), 1.6), y + 10.4, .3), .4)
    for i in range(7): d = tolak(d, smax(petak(x - (i - 3) * 4, y + 3, (.8, 4), .6), 14 - z, .3), .4)
    return garis(d, y + 7.6, .3, .6)
M.t('g_aksi', aksi, ((-22, -12, -16), (22, 12, 16)), .3, 20000, 'Titan', 'Kamera'); M.t('g_muka', lambda x, y, z: tolak(smax(petak(x, z, (18.3, 12.3), 2.4), np.abs(y - 9.8) - 1.2, .5), silinder(x - 6, z - 1.5, y, 9, 40, .1), .4), ((-19, 8, -13), (19, 12, 13)), .26, 7000, 'KacaHitam', 'Kamera')
M.t('g_skrin', lambda x, y, z: smax(petak(x, z, (16.7, 10.3), 1.4), np.abs(y + 10.3) - .5, .3), ((-18, -12, -11), (18, -9, 11)), .28, 2000, 'KacaHitam', 'Kamera'); M.lensa((6, 15.4, 1.5), 9.2); M.t('g_led', lambda x, y, z: silinder(x + 13.5, z + 8, y - 11, .9, .5, .2), ((-15, 10, -10), (-12, 12, -6)), .1, 500, 'LEDMerah', 'Kamera')
M.t('g_butang', lambda x, y, z: silinder(x + 11, y, z - 15, 3.6, .9, .4), ((-15, -4, 13.8), (-7, 4, 16.2)), .16, 1600, 'Emas', 'Kamera')
for i, (sx, sy, n) in enumerate([(1, 1, 'HKa'), (-1, 1, 'HKi'), (1, -1, 'BKa'), (-1, -1, 'BKi')]): M.motor(n, (sx * C, sy * C, -11), .5, 45, 1 if n in ('HKa', 'BKi') else -1, z=11.4, hab=False)
bl, hj = bilah(45, 5.0, 13.5, 5, 11.4, piuh=1.5, tebal=1.1, sapu=1.4); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.t('hab5', lambda x, y, z: garis(smin(silinder(x, y, z - 11.4, 6.2, 3, 1.2), silinder(x, y, z - 15, 3.4, 2.4, 1), 1), z - 13.6, .2, .3), ((-7, -7, 8), (7, 7, 18)), .2, 5000, 'Emas', 'Motor')
M.tulis('t_nama', 'LAYANG', 6.6, (0, 48.5, 34.4), (1, 0, 0), (0, 1, 0), jarak=1.4); M.tulis('t_bat', 'GENIUS DIGITAL', 2.9, (0, -27, 63.1), (1, 0, 0), (0, 1, 0), 'TulisanPutih', jarak=1.1)
for s in (1, -1): M.tulis(f't_sisi{s}', 'FPV 4K', 6.2, (s * 17.3, -27, 49), (0, s, 0), (0, 0, 1), 'Tulisan', jarak=1.3)
