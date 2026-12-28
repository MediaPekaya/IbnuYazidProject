"""PIPIT: drone saku boleh lipat, 247 mm. Badan licin kecil, kamera tunggal gimbal 3 paksi."""
from kit import *
M = Model('pipit', (0, 74, -9.5))
W = lengkung([(-78, 19), (-58, 28), (-10, 32.5), (40, 31), (66, 25), (84, 19)]); T = lengkung([(-78, 13), (-45, 24), (5, 27), (45, 22), (84, 11)]); B = lengkung([(-78, -12), (-35, -21), (20, -21), (46, -15), (84, 0)])
CA = lengkung([(-78, 8), (0, 13), (84, 8)]); CB = lengkung([(-78, 7), (0, 9), (84, 7)])
AH, AB = Rangka((27, 38, 7), (93, 82, 12)), Rangka((27, -50, 0), (93, -84, 8)); MZ = {0: 12., 1: 8.}
def badan(x, y, z): return fius(x, y, z, W, T, B, CA, CB, -80, 86, 6, .0022)
def engsel(x, y, z):
    a = np.abs(x); return np.minimum(silinder(a - 28, y - 39, z - 7, 12.5, 11, 3), silinder(a - 28, y + 51, z - 0, 12.5, 11, 3))
def pejal(x, y, z): return smin(badan(x, y, z), engsel(x, y, z), 9)
def ceruk_kam(x, y, z): return smax(smax(47 - y, z - 8.6 - .02 * (y - 60), 4), np.abs(x) - 40, 2)
def slot(x, y, z):  # celah engsel lengan
    a = np.abs(x); d = 1e9
    for R in (AH, AB): s, l, h = R(a, y, z); d = np.minimum(d, smax(np.abs(h) - 5.6, np.maximum(-s - 2, np.abs(l) - 14), 1))
    return d
def r_bat(x, y, z): return smax(y + 14 + .22 * np.abs(x), -(z - 3 + .06 * (y + 40)), 2)
def r_kan(x, y, z): return smax(np.abs(x) - 11.5 - .06 * (y + 10), np.maximum(-8 - y + .22 * np.abs(x), y - 60 + .5 * np.abs(x)), 2)
def liang(x, y, z): return smax(petak(y - 2 + .5 * z, z - 1, (15, 4.2), 2), 24 - np.abs(x), 1)
def cang(x, y, z):
    d = pejal(x, y, z); p = d; d = tolak(d, ceruk_kam(x, y, z), 2); d = tolak(d, slot(x, y, z), .8); d = lurah(d, -r_bat(x, y, z), .3, .7) if False else smax(d, -r_bat(x, y, z) + .3, .8); d = smax(d, -r_kan(x, y, z) + .5, .6)
    d = garis(d, z + 4 - .03 * y, .35, .8); d = tolak(d, liang(x, y, z), 1.2)
    for i in range(6): d = tolak(d, smax(petak(x, y + 30 - i * 5, (15, 1), .9), z + 17, .6), .6)
    a = np.abs(x); d = tolak(d, smax(petak(a - 9, z + 1, (5.5, 4), 1.6), y + 74, 1), .8); return d
def bat(x, y, z):
    p = pejal(x, y, z); d = smax(p + .15, r_bat(x, y, z) + .25, .7)
    for i in range(5): d = ceruk(d, np.maximum(np.abs(y + 40 + i * 5.2 + .22 * np.abs(x)) - 1.0, np.abs(np.abs(x) - 11) - 7.5), 1.5, .7)
    return ceruk(d, np.sqrt(x * x + (y + 25.5) ** 2) - 5.6, 1.1, .5)
def kan(x, y, z): return smax(smax(pejal(x, y, z) - .5, r_kan(x, y, z) + .15, 1.4), 12 - z, 1)
def bing(x, y, z): return smax(smax(pejal(x, y, z) - .15, np.abs(r_kan(x, y, z) - .3) - .5, .4), 12 - z, 1)
def leng(R, w0, w1, h0, h1):
    L = R.L
    def f(x, y, z): u = np.clip(x / L, 0, 1); w, H = w0 + (w1 - w0) * u, h0 + (h1 - h0) * u; d = okt(y, z, w, H, 2.2, 1.6); d = smax(d, np.maximum(-x - 6, x - L + 3), 2); d = smin(d, silinder(x, y, z, 10.5, h0 + .3, 1.2), 3); return tolak(d, smax(np.abs(z) - .9, smax(np.abs(np.abs(y) - w) - 1, np.abs(x - L * .55) - L * .22, .6), .4), .4)
    return f
def led(R, w0, w1): L = R.L; return lambda x, y, z: smax(smax(np.abs(z) - .65, np.abs(np.abs(y) - (w0 + (w1 - w0) * np.clip(x / L, 0, 1)) + .3) - .5, .2), np.abs(x - L * .55) - L * .21, .3)
def rumah(x, y, z): d = silinder(x, y, z - 1.0, 10.6, 5.2, 1.6); r = np.sqrt(x * x + y * y); return garis(d, z - 2.5, .3, .5)
def kaki(L, dy):
    def f(x, y, z): u = np.clip(-z / L, 0, 1); w, t = 6.4 - 2.6 * u, 3.6 - 1.1 * u; d = okt(x - 3 * u, y - dy * u, w, t, 1.4, 1.1); d = smax(d, np.maximum(z - 1, -L - z), 1.5); return tolak(d, smax(petak(x - 1.5, z + L * .48, (1.7, L * .2), 1.5), np.abs(y) - 9, .5), .6)
    return f
A3 = lambda R: cerminkan([arah(R.A, R.A + R.u * R.L)])
M.t('cang', cang, ((-46, -82, -26), (46, 88, 30)), .36, 90000, 'Cat'); M.t("bat", bat, ((-42, -82, -8), (42, -8, 30)), .34, 34000, 'CatGelap'); M.t('kan', kan, ((-18, -14, 10), (18, 64, 30)), .32, 14000, 'KacaHitam'); M.t('bing', bing, ((-20, -14, 10), (20, 64, 30)), .24, 12000, 'Emas')
for n, R in (('h', AH), ('b', AB)):
    M.t('lengan_' + n, leng(R, 8.6, 6.4, 5.2, 4.3), ((-13, -13, -7), (R.L + 1, 13, 7)), .34, 14000, 'CatGelap', di=A3(R)); M.t('led_' + n, led(R, 8.6, 6.4), ((10, -9, -1), (R.L, 9, 1)), .2, 2400, 'LED', di=A3(R)); q = R.A
    M.t('paksi_' + n, lambda x, y, z: garis(silinder(x, y, z, 6.4, 11.9, 1.0), np.sqrt(x * x + y * y) - 4.4, .25, .4), ((-7, -7, -12.5), (7, 7, 12.5)), .26, 6000, 'Emas', di=dua((28, 39 if n == 'h' else -51, 7 if n == 'h' else 0)))
P_ = [(93, 82, 12), (93, -84, 8)]; Lk = [48., 44.]
M.t('rumah', rumah, ((-11, -11, -5), (11, 11, 7)), .26, 9000, 'Cat', di=cerminkan([letak(p) for p in P_])); M.t('cincin', lambda x, y, z: tiub(x, y, z - 6.5, 10.2, 8.4, .55, .3), ((-11, -11, 5.6), (11, 11, 7.4)), .22, 4000, 'Emas', di=cerminkan([letak(p) for p in P_]))
for i, (p, L) in enumerate(zip(P_, Lk)):
    M.t(f'kaki_{i}', kaki(L, 4 if i == 0 else -4), ((-8, -9, -L - 1), (12, 9, 2)), .3, 8000, 'Karbon', di=dua((p[0], p[1], p[2] - 1))); M.t(f'tapak_{i}', geser(lambda x, y, z: kotak(x, y, z, (4.6, 3.4, 2.6), 1.8), (3, 4 if i == 0 else -4, -L + 1)), ((-3, -9, -L - 3), (9, 9, -L + 5)), .26, 3000, 'Getah', di=dua((p[0], p[1], p[2] - 1)))
M.t('gril', lambda x, y, z: tolak(smax(np.abs(np.abs(x) - 27) - .7, liang(x, y, z) - .5, .3), heks(y, z, 2.9) - 1.15, .3), ((-30, -18, -6), (30, 22, 8)), .24, 12000, 'Gelap')
M.t('bibir', lambda x, y, z: smax(smax(np.abs(petak(y - 2 + .5 * z, z - 1, (15, 4.2), 2) + .15) - .45, pejal(x, y, z) - .25, .4), -(pejal(x, y, z) + 2), .3), ((-40, -18, -6), (40, 22, 8)), .22, 9000, 'Emas')
M.t('led_dpn', lambda x, y, z: smax(smax(np.abs(np.abs(x) - 15.5 - .05 * y) - .75, np.abs(y - 26) - 24, .3), np.abs(pejal(x, y, z)) - .35, .3), ((-22, 0, 10), (22, 52, 30)), .2, 6000, 'LED')
M.t('butang', lambda x, y, z: garis(silinder(x, y + 25.5, z - 24.6, 4.7, 1.6, .5), np.sqrt(x * x + (y + 25.5) ** 2) - 2.6, .2, .4), ((-6, -32, 22), (6, -20, 27)), .18, 3000, 'Titan')
M.t('ekor_led', lambda x, y, z: smax(petak(np.abs(x) - 9, z - 7.4, (4.6, .8), .7), np.abs(y + 75.5) - 2.4, .4), ((-16, -79, 5), (16, -72, 9)), .2, 2400, 'LEDMerah')
def nm(x, y, z, r=0): return letak((x, y, z), rz=r)
M.mata([letak((17.5, 78.6, 11.2), rz=-14, rx=8, s=.5), letak((-17.5, 78.6, 11.2), rz=14, rx=8, s=.5)]); M.mata([letak((x, y, -19.9), rx=-90, s=.55) for x, y in ((0, 22), (0, 6), (0, -42))], 'mbw'); M.mata([letak((s * 11, -76.6, 0), rz=180, s=.45) for s in (1, -1)], 'mbk')
# gimbal kecil: pusat kamera di asalan
def g_yaw(x, y, z): d = silinder(x, y + 3, z - 15.4, 8.0, 1.6, .7); l = smin(kapsul(x, y, z, (0, -4, 14.6), (0, -23, 13), 2.6), kapsul(x, y, z, (0, -23, 13), (0, -25, 0), 3.4), 4); return smin(d, smax(l, np.abs(x) - 3.8, 1), 3)
def g_roll(x, y, z):
    d = garis(silinder(x, z, y + 22, 7.6, 3.6, 1.2), y + 22, .25, .5); a = np.abs(x); l = smin(kapsul(x, y, z, (0, -19.5, 0), (21.5, -17, 0), 3.7), kapsul(x, y, z, (21.5, -17, 0), (22, 0, 0), 3.8), 5); d = smin(d, smax(l, np.abs(z) - 4.2, 1.2), 3); return smin(d, silinder(y, z, x - 21.6, 7.8, 3.4, 1.1), 3)
def g_kam(x, y, z):
    d = kotak(x, y, z, (17.4, 12.5, 13.6), 6); d = garis(d, y + 3, .25, .6)
    for i in range(4): d = tolak(d, smax(petak(x, y + 9.4 - i * 2, (9, .45), .4), 11.8 - z, .3), .4)
    return tolak(d, silinder(x + 1.5, z, y - 13, 10.4, 4.5, .4), .5)
M.t('g_getah', lambda x, y, z: silinder(np.abs(x) - 7, y + 3, z - 18.2, 2.1, 1.4, .6), ((-10, -6, 16), (10, 0, 20)), .24, 3000, 'Getah', 'GimbalTetap'); M.t('g_plat', lambda x, y, z: kotak(x, y + 3, z - 17.2, (11, 8, .7), .5), ((-12, -12, 16), (12, 6, 18.5)), .24, 3000, 'Titan', 'GimbalTetap')
M.t('g_yaw', g_yaw, ((-10, -31, -6), (10, 7, 23)), .28, 9000, 'Cat', 'GimbalYaw'); M.t('g_roll', g_roll, ((-9, -27, -9), (28, 9, 9)), .28, 12000, 'Cat', 'GimbalRoll'); M.t('g_tutup', lambda x, y, z: garis(silinder(y, z, x - 25.2, 6, .7, .4), np.sqrt(y * y + z * z) - 4, .2, .3), ((24, -7, -7), (27, 7, 7)), .2, 3000, 'Emas', 'GimbalRoll')
M.t('g_kam', g_kam, ((-18, -13, -14), (18, 13, 14)), .28, 20000, 'Cat', 'Kamera'); M.lensa((-1.5, 15.6, 0), 10.4)
M.t('g_plat2', lambda x, y, z: silinder(x - 13.4, z - 9, y - 11.6, 1.6, .8, .3), ((11, 10, 6), (16, 13, 12)), .16, 900, 'LensaDalam', 'Kamera')
for n, p, a in (('HKa', P_[0], 1), ('BKa', P_[1], -1)): M.motor(n, p, .44, 66, a); M.motor(n[0] + 'Ki', (-p[0], p[1], p[2]), .44, 66, -a)
bl, hj = bilah(66, 5.6, 12.5, 2, 27 * .44, tebal=1.1); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.tulis('t_nama', 'PIPIT', 5.6, (0, 22, 27), (-1, 0, 0), (0, -1, 0), medan=kan, jarak=1.6); M.tulis('t_gd', 'GENIUS DIGITAL', 2.9, (0, -70, 20), (1, 0, 0), (0, 1, .2), 'TulisanPutih', medan=bat, jarak=1.35)
