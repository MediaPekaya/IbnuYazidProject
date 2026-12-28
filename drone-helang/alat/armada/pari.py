"""PARI: drone air bentuk pari manta, 2.4 m lebar. Dua kipas besar dalam sayap mengangkatnya di udara; di dalam air dua pendorong bersaluran di belakang memecutnya. Diukir pada 1/2.5."""
from kit import *
M = Model('pari', (0, 150, -46)); M.skala = 2.5
LT = 480.
YL = lengkung([(0, 176), (40, 178), (74, 170), (120, 132), (200, 74), (300, 22), (390, -30), (450, -84), (480, -132)]); YT = lengkung([(0, -214), (50, -208), (110, -168), (190, -128), (290, -112), (390, -118), (450, -138), (480, -150)])
TB = lengkung([(0, 47), (50, 44), (120, 31), (200, 21), (300, 13), (400, 7), (480, 2.4)]); ZC = lengkung([(0, 0), (150, 2), (260, 12), (360, 34), (440, 66), (480, 90)])
def u_(a, y): l, t = YL(a), YT(a); return np.clip((l - y) / np.maximum(l - t, 6), 0, 1)
def sayapm(x, y, z):  # badan pari: keratan airfoil, hujung sayap melentik ke atas
    a = np.abs(x); u = u_(a, y); h = TB(a) * 2.45 * np.sqrt(u + .0004) * (1 - u) ** .86 + 1.1; q = z - ZC(a); p = np.maximum(y - YL(a), YT(a) - y) * .72; return smax((np.where(q > 0, q, -q * 1.35) - h) * .78, np.maximum(p, a - LT), 3)
def tulang(x, y, z): return (np.sqrt((x / 52) ** 2 + ((z - 9) / 40) ** 2 + ((y - 6) / 208) ** 2) - 1) * 38  # badan tengah
def tanduk(x, y, z):  # sirip kepala melengkung ke hadapan
    a = np.abs(x); d = kapsul(a, y, z, (66, 150, 2), (62, 214, -5), 15); d = smin(d, kapsul(a, y, z, (62, 214, -5), (47, 244, -12), 10.5), 12); return smax(d, np.abs(a - 58 - .1 * (200 - y)) - 9, 6)
def nasel(x, y, z): a = np.abs(x); r = np.sqrt((a - 62) ** 2 + (z - 16) ** 2); return smax(r - lengkung([(-262, 30), (-236, 37), (-170, 40), (-90, 33), (-30, 12)])(y), np.maximum(y + 34, -262 - y), 6)
CF = (196., -26.); RF = 74.
def lubang(x, y, m=0.): return np.sqrt((np.abs(x) - CF[0]) ** 2 + (y - CF[1]) ** 2) - RF - m
def cincinf(x, y, z): return smax(np.abs(lubang(x, y, 7)) - 9, np.abs(z - 5) - lengkung([(0, 21), (400, 21)])(x), 7)
def pejal(x, y, z): return smin(smin(smin(smin(sayapm(x, y, z), tulang(x, y, z), 22), tanduk(x, y, z), 14), nasel(x, y, z), 16), cincinf(x, y, z), 14)
def r_kan(x, y, z): return smax(np.sqrt((x / 31) ** 2 + ((y - 78) / 78) ** 2) * 31 - 31, 14 - z, 1.5)
def liang(x, y, z): a = np.abs(x); return smax(silinder(a - 62, z - 16, y + 262, 30.5, 74, 2), 0 * x - 1e3, 1)
def masuk(x, y, z): a = np.abs(x); return smax(petak(a - 62, (z - 40) + .30 * (y + 92), (15, 7), 5), np.abs(y + 92) - 44, 3)  # liang air masuk
def cang(x, y, z):
    a = np.abs(x); d = pejal(x, y, z); d = tolak(d, lubang(x, y), 3); d = tolak(d, liang(x, y, z), 2); d = tolak(d, masuk(x, y, z), 3); d = smax(d, -r_kan(x, y, z) + .5, .8)
    for i in range(5): d = tolak(d, smax(petak(a - 34 - 5 * i - .22 * (y - 60 + 20 * i), y - 96 + 20 * i, (13, 1.7), 1.5), z + 6, 1), 1)  # insang
    for p in (a - 300 - .25 * y, a - 390 - .3 * y, smax(np.abs(a - 104 - .12 * y), 60 - y, 1) * 0 + (a - 112 + .1 * y)): d = garis(d, p, .9, 1.7)
    d = garis(d, smax(np.abs(u_(a, y) - .80) * 230, np.maximum(118 - a, a - 430), 1), .9, 1.7); return tolak(d, bola(x, y - 150, z + 46, 19.5), 2)
BB = ((-482, -266, -52), (482, 260, 96)); M.t('cang', cang, BB, 1.2, 320000, 'Cat')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.8, r_kan(x, y, z), 2), 12 - z, 1), ((-34, -4, 10), (34, 160, 56)), .7, 24000, 'KacaHitam'); M.t('kan_e', lambda x, y, z: smax(smax(pejal(x, y, z) - .8, np.abs(r_kan(x, y, z) - .8) - 1.1, .5), 14 - z, 1), ((-36, -6, 12), (36, 162, 56)), .6, 22000, 'Emas')
M.t('bibir', lambda x, y, z: smax(np.abs(lubang(x, y, 1.6)) - 1.9, np.abs(np.abs(z - 5) - 19.5) - 3.2, 1), ((-276, -106, -20), (276, 54, 30)), .85, 60000, 'Emas'); M.t('led_c', lambda x, y, z: smax(np.abs(lubang(x, y, .2)) - 1.1, np.abs(z - 5) - 2.4, .4), ((-274, -104, 1), (274, 52, 9)), .7, 24000, 'LEDPusar')
def ram(x, y, z): r = np.sqrt(x * x + y * y); g = kutub(x, y, 7, .3); d = smax(smax(np.abs(g[1]) - 1.8, np.abs(z + 6) - 4, .8), np.maximum(r - RF - 1, 3 - r), .5); return smin(d, silinder(x, y, z + 6, 17, 5, 1.4), 3)
M.t('ram', ram, ((-76, -76, -12), (76, 76, 0)), .75, 22000, 'Titan', di=dua((CF[0], CF[1], 4)))
# jalur emas dan cahaya di sepanjang tepi depan sayap
aa = np.r_[np.linspace(88, 440, 90), np.linspace(444, 474, 12)]
def tepi(dy, z_): p = np.stack([aa, YL(aa) - dy, ZC(aa) + z_ * 0], 1); return p
def jalur(nama, dy, w, bh, atas=1):
    x = aa; y = np.asarray(YL(aa), float) - dy; P = np.stack([x, y, np.full(len(x), 130. * atas)], 1); g = lambda p: pejal(*[p[:, i].astype(F) for i in range(3)]).astype(float)
    for _ in range(170): P[:, 2] -= atas * np.clip(g(P) * .8, -4, 9)
    N = np.stack([g(P + np.eye(3)[i] * 1.2) - g(P - np.eye(3)[i] * 1.2) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1)[:, None]; pita(M, nama, P, N, w * np.clip((480 - aa) / 140, .25, 1), 1.0, bh)
jalur('jl_a', 15, 2.6, 'Emas'); jalur('jl_l', 23, 1.7, 'LED'); jalur('jl_b', 17, 2.2, 'LED', -1)
# sirip tegak hujung sayap dan ekor berantai
def ekor(x, y, z): t = np.clip((-200 - y) / 300, 0, 1); r = 11 * (1 - t) ** .8 + 2.6; s = 24.; d = np.sqrt(x * x + (z - 4 - 26 * t * t) ** 2) - r; return smax(garis(d, y - s * np.round(y / s), .8, 1.3), np.maximum(y + 190, -500 - y), 2)
M.t('ekor', ekor, ((-15, -502, -10), (15, -186, 36)), .7, 26000, 'Titan'); M.t('ekor_h', lambda x, y, z: (np.sqrt((x / 5) ** 2 + ((y + 506) / 15) ** 2 + ((z - 30) / 5) ** 2) - 1) * 5, ((-6, -522, 24), (6, -490, 36)), .4, 3000, 'LEDMerah')
v, t, n = sayap([((0, -196 - 6 * i * .9, 20 + 9.5 * i), 74 - 7 * i, 0, (1, 0, 0)) for i in range(8)], tebal=.10, lengkok=0.); M.jaring('sirip', v, t, n, 'Cat'); v, t, n = sayap([((0, -196 - 6 * i * .9 - (74 - 7 * i) * .93, 20 + 9.5 * i), (74 - 7 * i) * .09, 0, (1, 0, 0)) for i in range(8)], tebal=.6, lengkok=0.); M.jaring('sirip_e', v, t, n, 'Emas')
# pendorong bersaluran
DN = dua((62, -262, 16)); M.t('mun', lambda x, y, z: smax(np.abs(np.sqrt(x * x + z * z) - lengkung([(-20, 29.5), (0, 33), (16, 35)])(y)) - 2.1, np.maximum(y - 14, -20 - y), 1), ((-38, -22, -38), (38, 16, 38)), .6, 30000, 'Titan', di=DN); M.t('mun_e', lambda x, y, z: np.sqrt((np.sqrt(x * x + z * z) - 30) ** 2 + (y + 20) ** 2) - 2.4, ((-34, -24, -34), (34, -16, 34)), .5, 14000, 'Emas', di=DN); M.t('mun_l', lambda x, y, z: tiub(x, z, y - 10, 30.4, 28.6, 2, .5), ((-32, 7, -32), (32, 13, 32)), .6, 8000, 'LEDPusar', di=DN)
M.t('stat', lambda x, y, z: smin(smax(smax(np.abs(kutub(x, z, 5)[1] + .22 * (y - 24)) - 1.2, np.abs(y - 24) - 10, .6), np.sqrt(x * x + z * z) - 31, .4), smax(np.sqrt(x * x + z * z) - lengkung([(-34, 1), (-10, 8), (20, 9.5), (44, 9)])(y), np.maximum(y - 44, -34 - y), 1), 2), ((-32, -36, -32), (32, 46, 32)), .7, 22000, 'Titan', di=DN)
M.t('tutup', lambda x, y, z: silinder(x, z, y - 66, 31, 2, .5), ((-33, 62, -33), (33, 70, 33)), .9, 3000, 'Gelap', di=DN)
M.t('gril', lambda x, y, z: smax(smax(np.abs((np.abs(x) - 62) - 6 * np.round((np.abs(x) - 62) / 6)) - .8, masuk(x, y, z), .4), np.abs((z - 40) + .30 * (y + 92)) - 3, .4), ((-82, -140, 14), (82, -44, 66)), .7, 16000, 'Emas')
# lampu tanduk dan mata sensor

M.t('lampu', lambda x, y, z: (np.sqrt((x / 7.5) ** 2 + (y / 7) ** 2 + (z / 6) ** 2) - 1) * 6.4, ((-9, -9, -8), (9, 9, 8)), .4, 5000, 'Lampu', di=dua((46.5, 250, -12.5))); M.t('lampu_e', lambda x, y, z: smax(np.sqrt(x * x + z * z) - 10.4, np.abs(y) - 2.6, 1) + 50 * (np.sqrt(x * x + z * z) < 6), ((-12, -4, -12), (12, 4, 12)), .4, 6000, 'Emas', di=dua((47.4, 243, -11.8)))
M.mata(dua((20, 174, 6), rz=-12, s=1.05)); M.t('nav', lambda x, y, z: kapsul(x, y, z, (0, -9, 0), (0, 9, 0), 2.4), ((-4, -13, -4), (4, 13, 4)), .4, 2500, 'LEDMerah', di=dua((474, -140, 86)))
# kaki luncur
for i, (px, py, L) in enumerate(((78, 92, 62), (92, -112, 62))):
    D = dua((px, py, -10)); M.t(f'kaki_{i}', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (10, 0, -58), 4.2), kapsul(x, y, z, (0, -16, 0), (8, -2, -44), 2.6), 4), ((-7, -20, -64), (18, 7, 6)), .5, 9000, 'Titan', di=D); M.t(f'tapak_{i}', lambda x, y, z: garis(kapsul(x, y, z, (11, -24, -62), (11, 24, -62), 6), np.abs(y) - 12, .7, .8), ((3, -32, -70), (19, 32, -54)), .5, 7000, 'Getah', di=D)
turet(M, .52)
for n, s, a in (('HKa', 1, 1), ('HKi', -1, -1)): M.motor(n, (s * CF[0], CF[1], 4), .62, 72, a, z=9)
for n, s, a in (('PKa', 1, 1), ('PKi', -1, -1)): M.motor(n, (s * 62, -266, 16), .3, 28.5, a, rx=90, z=0, hab=False)
bl, hj = bilah(72, 8, 24, 7, 9, piuh=1.35, tebal=1.); M.jaring('bilah', *bl, 'Bilah', 'Motor:HKa,HKi'); M.jaring('hujung', *hj, 'Emas', 'Motor:HKa,HKi'); bl, hj = bilah(28.5, 7, 17, 7, 0, piuh=2.1, tebal=1.3); M.jaring('bilah_p', *bl, 'Emas', 'Motor:PKa,PKi'); M.jaring('hujung_p', *hj, 'Emas', 'Motor:PKa,PKi')
for s in (1, -1): M.tulis(f't_nama{s}', 'PARI', 22, (s * 330, -62, 60), (1, 0, 0), (0, 1, 0), medan=pejal, jarak=1.4)
M.tulis('t_gd', 'GENIUS DIGITAL', 7.5, (0, -58, 60), (1, 0, 0), (0, 1, 0), 'TulisanPutih', medan=pejal, jarak=1.3)
