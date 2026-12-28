"""KILAT: drone jet 1.6 m, paling laju. Badan siluman bersegi, sayap delta dengan dua kipas angkat, kipas hidung, enjin jet dan dua sirip condong. Diukir pada 1/2.5."""
from kit import *
M = Model('kilat', (0, 226, -40)); M.skala = 2.5
W = lengkung([(-292, 27), (-200, 42), (-70, 50), (60, 46), (150, 38), (230, 25), (300, 11), (338, 2)]); T = lengkung([(-292, 25), (-170, 34), (-30, 38), (90, 38), (170, 34), (240, 20), (300, 6), (338, -4)]); B = lengkung([(-292, -22), (-120, -29), (80, -28), (200, -22), (290, -14), (338, -8)])
CA = lengkung([(-292, 14), (0, 26), (200, 20), (338, 2)]); CB = lengkung([(-292, 12), (0, 20), (200, 14), (338, 2)])
def badan(x, y, z): return fius(x, y, z, W, T, B, CA, CB, -294, 340, 5, .0012, .4, .1)
def pelan(a, y):  # pelan delta (a = |x|): tepi depan, hujung, tepi belakang bergigi
    return np.maximum(np.maximum((y - 150 + 1.12 * (a - 34)) * .666, a - 262), np.maximum(-214 - y + .30 * np.abs(a - 150), -400 - y))
def sayapd(x, y, z): a = np.abs(x); p = pelan(a, y); th = np.minimum(11.5 - .026 * a, 1.2 + .15 * np.maximum(-p, 0)); return smax(np.abs(z + 2 - .035 * a) - th, p, .8)
KA = [(118, -92), (0, 128)]; RK = [47., 31.]
def lubang(x, y, z, m=0.): a = np.abs(x); return np.minimum(np.sqrt((a - 118) ** 2 + (y + 92) ** 2) - RK[0] - m, np.sqrt(x * x + (y - 128) ** 2) - RK[1] - m)
def r_kan(x, y, z): return smax(np.abs(x) - 21 + .0032 * (y - 215) ** 2, 12 - z, 1.5)
def liang(x, y, z): a = np.abs(x); return smax(petak(a - 53 - .1 * (y - 60), z - 3, (13, 15), 3), -(y - 20), 1)
def salur(x, y, z):  # serombong udara di sisi badan
    a = np.abs(x); u = np.clip((78 - y) / 200, 0, 1); d = okt(a - 50 + 8 * u, z - 3 + 2 * u, 19 - 8 * u, 19 - 6 * u, 6, 3); return smax(d, np.maximum(y - 78 + .55 * (a - 40) + .35 * z, -170 - y), 3)
def pejal(x, y, z): return smin(smin(badan(x, y, z), salur(x, y, z), 6), sayapd(x, y, z), 9)
def cang(x, y, z):
    a = np.abs(x); d = pejal(x, y, z); d = tolak(d, lubang(x, y, z), 2); d = tolak(d, smax(okt(a - 51, z - 3, 15.5, 15.5, 5, 2), 26 - y, 1), 1.2); d = smax(d, -r_kan(x, y, z) + .5, .8); d = tolak(d, silinder(x, z - 1, y + 300, 21.5, 44, 1), 1)
    for p in (y - 176 + .5 * a, y - 60 + .5 * a, y + 30 - .5 * a, y + 160 - .35 * a): d = garis(d, smax(np.abs(p), a - 48, 1), .9, 1.9)
    d = garis(d, smax(np.abs(y + 176 - .3 * np.abs(a - 150)), 60 - a, 1), .9, 1.9); d = garis(d, smax(np.abs(a - 78) + 0 * y, np.maximum(y + 30, -176 - y), 1), .9, 1.7); d = garis(d, smax(np.abs(a - 196), np.maximum(y + 60, -176 - y), 1), .9, 1.7)
    return tolak(d, bola(x, y - 226, (z + 40), 16.5), 1)
BB = ((-264, -296, -34), (264, 342, 42)); M.t('cang', cang, BB, 1.0, 280000, 'Cat')
M.t('kan', lambda x, y, z: smax(smax(badan(x, y, z) - 1.6, r_kan(x, y, z), 2), np.abs(y - 215) - 78, 1), ((-24, 134, 8), (24, 296, 42)), .6, 24000, 'KacaHitam'); M.t('kan_e', lambda x, y, z: smax(smax(badan(x, y, z) - .7, np.abs(r_kan(x, y, z) - .6) - .9, .5), np.abs(y - 215) - 76, 1), ((-26, 132, 6), (26, 298, 42)), .5, 20000, 'Emas')
M.t('bibir_k', lambda x, y, z: smax(np.abs(lubang(x, y, z, 1.4)) - 1.6, np.maximum(pejal(x, y, z) - .9, -pejal(x, y, z) - 3.4), .6), ((-168, -142, -34), (168, 162, 42)), .85, 60000, 'Emas')
M.t('bibir_s', lambda x, y, z: smax(smax(np.abs(okt(np.abs(x) - 51, z - 3, 15.5, 15.5, 5, 2) - 1.2) - 1.3, salur(x, y, z) - .5, .5), 60 - y - .3 * np.abs(x), .5), ((-74, 36, -20), (74, 86, 26)), .6, 18000, 'Emas'); M.t('dalam_s', lambda x, y, z: smax(okt(np.abs(x) - 51, z - 3, 15, 15, 5, 2), np.abs(y - 30) - 2, .5), ((-70, 26, -16), (70, 34, 22)), .8, 4000, 'Gelap')
def ramk(r0, n, pos):  # pemegang motor kipas angkat + kelopak
    def f(x, y, z): r = np.sqrt(x * x + y * y); g = kutub(x, y, n, .4); d = smax(smax(np.abs(g[1]) - 1.5, np.abs(z + 5.5) - 2.8, .8), np.maximum(r - r0 - 1, 3 - r), .5); return smin(d, silinder(x, y, z + 5.5, 11 * r0 / 47, 3.4, 1), 2)
    return f
M.t('ram_s', ramk(47., 5, 0), ((-49, -49, -10), (49, 49, 0)), .6, 16000, 'Karbon', di=dua((118, -92, 2))); M.t('ram_h', ramk(31., 5, 0), ((-33, -33, -10), (33, 33, 0)), .55, 10000, 'Karbon', di=[letak((0, 128, 16))])
# enjin: muncung berkelopak, turbin, cahaya
def muncung(x, y, z): q = z - 1; r = np.sqrt(x * x + q * q); g = kutub(x, q, 16); ro = lengkung([(-330, 17), (-306, 21.5), (-288, 24.5), (-270, 25)])(y); d = smax(smax(r - ro, ro - 2.6 - r, .5), np.maximum(y + 268, -330 - y), .8); return tolak(d, smax(np.abs(g[1]) - .55, y + 292, .3), .4)
M.t('muncung', muncung, ((-27, -332, -26), (27, -266, 28)), .5, 50000, 'Titan'); M.t('muncung_e', lambda x, y, z: smax(np.abs(np.sqrt(x * x + (z - 1) ** 2) - 25) - 1.6, np.abs(y + 288) - 2, .6), ((-28, -292, -28), (28, -284, 30)), .5, 9000, 'Emas'); M.t('turbin', lambda x, y, z: smin(smax(np.sqrt(x * x + (z - 1) ** 2) - np.maximum(0, (y + 312) * .32), y + 276, .5), smax(smax(np.abs(kutub(x, z - 1, 14)[1] + (y + 280) * .5) - .7, np.abs(y + 280) - 4, .4), np.sqrt(x * x + (z - 1) ** 2) - 21, .4), .6), ((-22, -314, -21), (22, -274, 23)), .5, 26000, 'Kuprum'); M.t('bara', lambda x, y, z: silinder(x, z - 1, y + 272, 21, 1.2, .4), ((-22, -275, -21), (22, -269, 23)), .6, 2000, 'Bara')
# sirip condong, kanad
def sirip(x, y, z):  # rangka tempatan: z ke atas sirip
    p = np.maximum(np.maximum((y + 196 + .95 * z) * .72, z - 92), np.maximum(-292 - y - .18 * z, -6 - z)); return smax(np.abs(x) - np.minimum(3.6 - .018 * z, .9 + .12 * np.maximum(-p, 0)), p, .6)
DS = dua((40, 0, 18), ry=26); M.t('sirip', lambda x, y, z: garis(sirip(x, y, z), smax(np.abs(y + 262 + .1 * z), 6 - z, 1), .5, .8), ((-6, -316, -8), (6, -186, 94)), .7, 26000, 'Cat', di=DS); M.t('sirip_l', lambda x, y, z: smax(np.abs(x) - 1.5, petak(y + 292 + .0 * z, z - 86, (16, 1.8), 1), .4), ((-3, -310, 82), (3, -274, 90)), .5, 2000, 'LEDMerah', di=DS)
M.t('sirip_e', lambda x, y, z: smax(sirip(x, y, z) - .5, 88 - z, .4), ((-6, -316, 84), (6, -270, 94)), .5, 5000, 'Emas', di=DS)
def kanad(x, y, z): a = np.abs(x); p = np.maximum(np.maximum((y - 196 + .9 * (a - 24)) * .74, a - 84), 150 - y - .25 * (a - 24)); return smax(np.abs(z - 4) - np.minimum(2.6, .3 + .14 * np.maximum(-p, 0)), np.maximum(p, 24 - a), .6)
M.t('kanad', kanad, ((-86, 134, 0), (86, 200, 8)), .7, 16000, 'CatGelap')
M.t('hujung_s', lambda x, y, z: smax(kapsul(np.abs(x), y, z, (263, -112, 7.2), (263, -216, 7.2), 3), -500 - y, .3), ((-268, -221, 2), (268, -106, 12)), .7, 8000, 'Emas'); M.t('nav_ka', lambda x, y, z: kapsul(x, y, z, (263, -100, 7.2), (263, -109, 7.2), 2.8), ((258, -114, 2), (268, -95, 12)), .4, 1500, 'LED'); M.t('nav_ki', lambda x, y, z: kapsul(x, y, z, (-263, -100, 7.2), (-263, -109, 7.2), 2.8), ((-268, -114, 2), (-258, -95, 12)), .4, 1500, 'LEDMerah')
M.t('led_s', lambda x, y, z: smax(smax(np.abs(np.abs(x) - 47.6 + .02 * (y - 0)) - 1.0, np.abs(z - 24) - 5, .3), np.abs(pejal(x, y, z)) - .8, .3) + 100 * (np.abs(y + 30) > 56), ((-54, -88, 14), (54, 28, 32)), .5, 8000, 'LED')
# gear pendaratan beroda
def kakir(L, rd):
    def f(x, y, z): d = smin(kapsul(x, y, z, (0, 0, 4), (0, 2, -L), 3.2), kapsul(x, y, z, (0, 20, 2), (0, 2, -L * .55), 1.8), 3); return smin(d, silinder(y - 2, z + L, x, 4, 7, 1), 2)
    return f
GR = [((0, 176, -20), 38, 0), ((70, -132, -6), 52, 1)]
for i, (p, L, c) in enumerate(GR):
    Dg = dua(p) if c else [letak(p)]; M.t(f'gear_{i}', kakir(L, 0), ((-9, -6, -L - 7), (9, 24, 9)), .5, 8000, 'Titan', di=Dg); M.t(f'roda_{i}', lambda x, y, z, L=L: np.sqrt((np.sqrt((y - 2) ** 2 + (z + L) ** 2) - 7.5) ** 2 + (np.abs(x) - 5.6) ** 2) - 4.2, ((-11, -12, -L - 13), (11, 16, -L + 13)), .5, 7000, 'Getah', di=Dg); M.t(f'rim_{i}', lambda x, y, z, L=L: tolak(silinder(y - 2, z + L, np.abs(x) - 5.6, 5.4, 2.8, .7), smax(np.abs(np.sqrt((y - 2) ** 2 + (z + L) ** 2) - 3.4) - .5, 7.4 - np.abs(x), .2), .3), ((-10, -5, -L - 7), (10, 9, -L + 7)), .4, 5000, 'Emas', di=Dg)
turet(M, .44)
for n, p, a in (('HKa', (118, -92, 2), 1), ('HKi', (-118, -92, 2), -1)): M.motor(n, p, .42, 45.5, a, z=8)
M.motor('N', (0, 128, 16), .28, 29.5, 1, z=5.4)
bl, hj = bilah(45.5, 6, 17, 6, 8, piuh=1.4, tebal=1.); M.jaring('bilah', *bl, 'Bilah', 'Motor:HKa,HKi'); M.jaring('hujung', *hj, 'Emas', 'Motor:HKa,HKi'); bl, hj = bilah(29.5, 4, 12, 6, 5.4, piuh=1.4, tebal=1.); M.jaring('bilah_n', *bl, 'Bilah', 'Motor:N'); M.jaring('hujung_n', *hj, 'Emas', 'Motor:N')
for s in (1, -1): M.tulis(f't_nama{s}', 'KILAT', 15, (s * 207, -128, 20), (1, 0, 0), (0, 1, 0), medan=pejal, jarak=1.35)
M.tulis('t_gd', 'GENIUS DIGITAL', 6.5, (0, -40, 40), (1, 0, 0), (0, 1, 0), 'TulisanPutih', medan=badan, jarak=1.3)
