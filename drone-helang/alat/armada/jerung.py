"""JERUNG: drone air bentuk jerung, 2 m panjang, paling laju di dalam air. Empat kipas bergelang mengangkatnya di udara; di dalam air pendorong pam di ekor memecutnya seperti torpedo. Diukir pada 1/2."""
from kit import *
M = Model('jerung', (0, 236, -62)); M.skala = 2.
W = lengkung([(-420, 26), (-360, 34), (-260, 45), (-120, 60), (20, 69), (150, 69), (260, 60), (350, 44), (420, 25), (462, 8), (472, 1)]); H = lengkung([(-420, 26), (-360, 35), (-260, 47), (-120, 63), (20, 71), (150, 68), (260, 55), (350, 37), (420, 20), (462, 7), (472, 1)]); ZC = lengkung([(-420, 0), (0, 0), (250, 2), (400, -7), (472, -13)])
def badan(x, y, z): w, h = W(y), H(y); q = z - ZC(y); r = np.sqrt((x / w) ** 2 + (q / h) ** 2 + 1e-6); e = 2.3; r2 = (np.abs(x / w) ** e + np.abs(q / h) ** e + 1e-6) ** (1 / e); return smax((r * .35 + r2 * .65 - 1) * np.minimum(w, h) * .92, np.maximum(y - 471, -420 - y), 4)
CK = [(168., 142.), (156., -132.)]; RF = 72.
def gel(x, y, m=0.): a = np.abs(x); return np.minimum(*[np.sqrt((a - c[0]) ** 2 + (y - c[1]) ** 2) for c in CK]) - RF - m
def cincinf(x, y, z): return smax(smax(np.abs(gel(x, y, 9)) - 9, np.abs(z - 8) - 24, 8), 0 * x - 1e3, 1)  # saluran bibir tebal
def lengan(x, y, z):  # sayap pendek menyambung badan ke gelang
    a = np.abs(x); d = 1e9
    for cx, cy in CK:
        t = np.clip((a - 40) / 70, 0, 1); yc = cy + 14 * (1 - t); k = 58 - 14 * t; u = np.clip((yc + k - y) / (2 * k), 0, 1); th = 2.6 * (15 - 3 * t) * np.sqrt(u + .0004) * (1 - u) ** .8 + .8; d = np.minimum(d, smax((np.abs(z - 6) - th) * .8, np.maximum(np.abs(y - yc) - k, a - (cx - RF - 2)), 3))
    return d
def pejal(x, y, z): return smin(smin(badan(x, y, z), lengan(x, y, z), 16), cincinf(x, y, z), 12)
def r_kan(x, y, z): return smax(np.sqrt((x / 40) ** 2 + ((y - 262) / 92) ** 2) * 40 - 40, 16 - z, 1.5)
def cang(x, y, z):
    a = np.abs(x); d = pejal(x, y, z); d = tolak(d, gel(x, y), 3); d = smax(d, -r_kan(x, y, z) + .5, .8); d = tolak(d, silinder(x, z, y + 420, 24, 60, 1), 1)
    for i in range(5): d = tolak(d, smax(smax(np.abs(y - 88 + 19 * i + .32 * (z - 4)) - 1.9, np.abs(z - 4) - 27 + 1.5 * i, 1), 40 - a, 1), 1.2)  # insang
    mul = z + 22 - .12 * (y - 330) + .0009 * (y - 330) ** 2; d = garis(d, smax(np.abs(mul), 322 - y, 1), 1.1, 2)  # garis mulut
    for q in (y - 366, y - 118 * 0 - 206, y + 214, y + 330): d = garis(d, q + .0016 * x * x, .9, 1.8)
    d = garis(d, smax(np.abs(z - 30 + .02 * (y + 100)), np.maximum(y - 60, -330 - y), 1), .9, 1.7); return tolak(d, bola(x, y - 236, z + 62, 22), 2)
BB = ((-262, -424, -76), (262, 474, 76)); M.t('cang', cang, BB, 1.15, 320000, 'Cat')
M.t('perut', lambda x, y, z: smax(smax(badan(x, y, z) - 1.3, z + 31 - .10 * np.abs(y - 60) * .3, 2), smax(np.abs(y - 20) - 330, 26 - np.sqrt(x * x + (y - 236) ** 2 + (z + 62) ** 2), 2), 1.5), ((-72, -312, -76), (72, 352, -14)), 1.1, 60000, 'Mutiara')
M.t('kan', lambda x, y, z: smax(smax(badan(x, y, z) - 1.8, r_kan(x, y, z), 2), 14 - z, 1), ((-44, 166, 12), (44, 358, 74)), .8, 26000, 'KacaHitam'); M.t('kan_e', lambda x, y, z: smax(smax(badan(x, y, z) - .8, np.abs(r_kan(x, y, z) - .9) - 1.2, .5), 15 - z, 1), ((-46, 164, 12), (46, 360, 74)), .65, 24000, 'Emas')
M.t('insang', lambda x, y, z: smax(smax(smax(np.abs(y - 88 + 19 * np.round((88 - y - .32 * (z - 4)) / 19).clip(0, 4) + .32 * (z - 4)) - 1.6, np.abs(z - 4) - 25, 1), 40 - np.abs(x), 1), np.abs(badan(x, y, z) + 3) - .8, .4), ((-74, -8, -28), (74, 104, 36)), .7, 12000, 'LED')
M.t('bibir', lambda x, y, z: smax(np.abs(gel(x, y, 1.6)) - 2, np.abs(np.abs(z - 8) - 23) - 3.2, 1), ((-246, -212, -20), (246, 220, 36)), .9, 70000, 'Emas'); M.t('led_c', lambda x, y, z: smax(np.abs(gel(x, y, 18.2)) - 1.1, np.maximum(np.abs(z - 8) - 2.4, 14 - np.abs(np.abs(x) - 162) * 0 - 1e3), .4), ((-262, -226, 4), (262, 236, 12)), .8, 26000, 'LEDPusar')
def ram(x, y, z): r = np.sqrt(x * x + y * y); g = kutub(x, y, 5, .4); d = smax(smax(np.abs(g[1]) - 2, np.abs(z + 7) - 5, .8), np.maximum(r - RF - 1, 3 - r), .5); return smin(d, silinder(x, y, z + 7, 17, 5, 1.4), 3)
M.t('ram', ram, ((-74, -74, -14), (74, 74, 0)), .75, 20000, 'Titan', di=[m for c in CK for m in dua((c[0], c[1], 8))])
# sirip belakang, sirip dada dan ekor bulan sabit
D2 = dua()
def sirip(nama, st, di, teb=.11, tepi='Emas'):
    v, t, n = sayap(st, tebal=teb, lengkok=0.); M.jaring(nama, v, t, n, 'Cat', di=di); v, t, n = sayap([(tuple(np.array(P) + [0, c * .012, 0]), c * .10, p, q) for P, c, p, q in st], tebal=teb * 6.6, lengkok=0.); M.jaring(nama + '_e', v, t, n, tepi, di=di)
uu = np.linspace(0, 1, 16)
sirip('dorsal', [((0, 60 - 96 * u ** 1.25, 52 + 112 * u), 128 * (1 - u) ** .8 + 13, 0, (1, 0, 0)) for u in uu], [np.eye(4)]); sirip('dorsal2', [((0, -262 - 34 * u, 40 + 34 * u), 44 * (1 - u) ** .8 + 7, 0, (1, 0, 0)) for u in uu], [np.eye(4)])
sirip('dada', [((50 + 118 * u, 62 - 104 * u ** 1.2, -34 - 34 * u), 84 * (1 - u) ** .85 + 12, 0, (.28, 0, 1)) for u in uu], D2)
sirip('ekor', [((0, -372 - 104 * u ** 1.15, 26 + 128 * u), 74 * (1 - u) ** .8 + 12, 0, (1, 0, 0)) for u in uu], [np.eye(4)]); sirip('ekorb', [((0, -372 - 70 * u ** 1.15, -26 - 78 * u), 62 * (1 - u) ** .8 + 12, 0, (1, 0, 0)) for u in uu], [np.eye(4)]); sirip('kemudi', [((26 + 74 * u, -368 - 52 * u, 0), 52 * (1 - u) ** .8 + 11, 0, (0, 0, 1)) for u in uu], D2)
# pendorong pam di ekor
DE = [letak((0, -452, 0))]; r_ = lambda x, z: np.sqrt(x * x + z * z); RP = lengkung([(-40, 37), (0, 45), (30, 47), (48, 44)])
M.t('salur', lambda x, y, z: garis(smax(np.abs(r_(x, z) - RP(y)) - 3.4, np.maximum(y - 46, -40 - y), 2.4), y - 12, .8, 1.2), ((-53, -44, -53), (53, 50, 53)), .8, 50000, 'Cat', di=DE); M.t('salur_e', lambda x, y, z: np.minimum(np.sqrt((r_(x, z) - 37) ** 2 + (y + 40) ** 2) - 3, np.sqrt((r_(x, z) - 44) ** 2 + (y - 46) ** 2) - 3), ((-50, -45, -50), (50, 51, 50)), .7, 24000, 'Emas', di=DE); M.t('salur_l', lambda x, y, z: tiub(x, z, y + 28, 36.4, 34, 2, .5), ((-39, -32, -39), (39, -24, 39)), .7, 9000, 'LEDPusar', di=DE)
M.t('stator', lambda x, y, z: smin(smax(smax(np.abs(kutub(x, z, 7)[1] + .3 * (y - 26)) - 1.5, np.abs(y - 26) - 13, .6), r_(x, z) - 44, .4), smax(r_(x, z) - lengkung([(-56, 1), (-20, 11), (10, 14), (50, 24)])(y), np.maximum(y - 50, -56 - y), 1), 2), ((-46, -58, -46), (46, 52, 46)), .8, 30000, 'Titan', di=DE)
# lampu kepala, sensor hidung, lampu navigasi
M.t('lampu', lambda x, y, z: smax(badan(x, y, z) - 1., np.sqrt((y - 386) ** 2 / 9 + (z - 2 + .12 * (386 - y)) ** 2) - 4.6, 1), ((-40, 366, -10), (40, 406, 14)), .5, 9000, 'Lampu'); M.t('lampu_e', lambda x, y, z: smax(badan(x, y, z) - .7, np.abs(np.sqrt((y - 386) ** 2 / 9 + (z - 2 + .12 * (386 - y)) ** 2) - 6.2) - 1.1, .5), ((-42, 358, -14), (42, 414, 18)), .5, 12000, 'Emas')
M.mata([letak((0, 463, -11), s=1.15)]); M.mata(dua((36, 340, -20), rz=-62, s=1.2), 'ms'); M.t('nav', lambda x, y, z: bola(x, y, z, 4.4), ((-5, -5, -5), (5, 5, 5)), .5, 2500, 'LEDMerah', di=[letak((0, -38, 166)), letak((0, -478, 156))])
# kaki luncur
for i, (px, py) in enumerate(((42, 150), (42, -150))):
    D = dua((px, py, -40)); M.t(f'kaki_{i}', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (34, 0, -62), 5), kapsul(x, y, z, (0, -20, 0), (26, -2, -46), 3), 4), ((-8, -25, -70), (42, 8, 8)), .6, 9000, 'Titan', di=D); M.t(f'tapak_{i}', lambda x, y, z: garis(kapsul(x, y, z, (36, -34, -66), (36, 34, -66), 7), np.abs(y) - 16, .8, .9), ((26, -43, -76), (46, 43, -56)), .6, 7000, 'Getah', di=D)
turet(M, .58)
for n, (cx, cy), a in (('H', CK[0], 1), ('B', CK[1], -1)): M.motor(n + 'Ka', (cx, cy, 8), .64, 70, a, z=10); M.motor(n + 'Ki', (-cx, cy, 8), .64, 70, -a, z=10)
M.motor('T', (0, -470, 0), .4, 34, 1, rx=90, z=0, hab=False)
bl, hj = bilah(70, 8, 24, 5, 10, piuh=1.3, tebal=1.); M.jaring('bilah', *bl, 'Bilah', 'Motor:HKa,HKi,BKa,BKi'); M.jaring('hujung', *hj, 'Emas', 'Motor:HKa,HKi,BKa,BKi'); bl, hj = bilah(34, 9, 19, 9, 0, piuh=2., tebal=1.3); M.jaring('bilaht', *bl, 'Emas', 'Motor:T'); M.jaring('hujungt', *hj, 'Emas', 'Motor:T')
tambah_teks_sisi(M, 't_sisi', 'JERUNG', 25, 64, -130, 16, badan, 'TulisanPutih')
M.tulis('t_gd', 'GENIUS DIGITAL', 9, (0, 128, 70), (1, 0, 0), (0, 1, 0), 'Tulisan', medan=badan, jarak=1.3)
