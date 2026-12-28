"""CAKERA: drone UFO 1.9 m. Cakera logam berkubah kaca, dua gelang kipas berputar bertentangan di keliling kubah, lampu berpusing di tepi, tiga kaki pendaratan. Diukir pada 1/2.6."""
from kit import *
M = Model('cakera', (0, 0, -96)); M.skala = 2.6
rr = lambda x, y: np.sqrt(x * x + y * y)
ZT = lengkung([(0, 64), (118, 56), (205, 38), (290, 18), (345, 6), (362, 1)]); ZB = lengkung([(0, -56), (110, -54), (205, -40), (290, -20), (345, -7), (362, -1)])
def pejal(x, y, z): r = rr(x, y); d = smax((z - ZT(r)) * .96, (ZB(r) - z) * .96, 5); return smax(d, r - 360, 3)
def liang(r, z): return smax(np.abs(r - 172) - 38 - 5 * np.clip((np.abs(z) - 26) / 22, 0, 1) ** 2, 0 * r - 1, .5)
def badan(x, y, z):
    r = rr(x, y); d = pejal(x, y, z); d = tolak(d, liang(r, z), 3); g = kutub(x, y, 16, np.pi / 16); d = garis(d, smax(np.abs(g[1]), 224 - r, .5), 1.1, 2.2, .8); d = garis(d, np.abs(r - 262), 1.1, 2.2, .8)
    h = kutub(x, y, 16); d = ceruk(d, smax(petak(h[0] - 243, h[1], (9, 24), 6), -z, 1), 2, 1.2); d = tolak(d, smax(np.sqrt((h[0] - 312) ** 2 + h[1] ** 2) - 11.5, 0 * z - np.abs(z) + 2, .5) + 0 * z, .8) if False else d
    d = ceruk(d, np.sqrt((h[0] - 306) ** 2 + h[1] ** 2) - 11, 3.4, 1); d = tolak(d, smax(np.abs(z) - 5.2, 351 - r, 1), 1.2); return tolak(d, silinder(x, y, z - 66, 110, 12, 2), 1.5)
M.t('badan', badan, ((-364, -364, -60), (364, 364, 68)), 1.25, 260000, 'Cat')
LA = [letak((306 * np.cos(np.radians(a)), 306 * np.sin(np.radians(a)), 0), rz=a) for a in np.arange(0, 360, 22.5)]
M.t('lampu_a', lambda x, y, z: smin(silinder(x, y, z - ZT(306.) + 1.6 + .215 * x, 8.4, 2.4, 1.6), smax(np.sqrt(x * x + y * y + (z - ZT(306.) + 9) ** 2) - 12.4, np.sqrt(x * x + y * y) - 8.2, .6), 1), ((-10, -10, 0), (10, 10, 24)), .6, 2600, 'LEDPusar', di=LA); M.t('lampu_ae', lambda x, y, z: tiub(x, y, z - ZT(306.) + .2 + .215 * x, 11.4, 8.9, 1.8, .7), ((-13, -13, 6), (13, 13, 22)), .55, 3000, 'Emas', di=LA)
M.t('lampu_b', lambda x, y, z: smax(np.sqrt(x * x + y * y + (z - ZB(306.) - 9) ** 2) - 12.6, np.sqrt(x * x + y * y) - 8.4, .6), ((-10, -10, -24), (10, 10, 4)), .6, 2000, 'LEDPusar', di=LA); M.t('lampu_be', lambda x, y, z: tiub(x, y, z - ZB(306.) - .2 - .24 * x, 11.4, 8.9, 1.8, .7), ((-13, -13, -24), (13, 13, -6)), .55, 3000, 'Emas', di=LA)
M.t('rim_l', lambda x, y, z: smax(np.abs(rr(x, y) - 352.6) - 1.6, np.abs(z) - 3.4, .8), ((-356, -356, -5), (356, 356, 5)), 1.2, 46000, 'LEDPusar'); M.t('rim_e', lambda x, y, z: smax(np.abs(rr(x, y) - 357.5) - 2.4, np.abs(np.abs(z) - 6.6) - 1.7, .8), ((-362, -362, -10), (362, 362, 10)), 1.1, 70000, 'Emas')
# pemegun jejari atas dan bawah: memegang teras kubah pada cakera
def ram(n, z0, h, cond, t=1.7):
    def f(x, y, z): r = rr(x, y); g = kutub(x, y, n); return smax(smax(np.abs(g[1] + (z - z0) * cond) - t, np.abs(z - z0) - h, 1.2), np.abs(r - 172) - 45, 1)
    return f
M.t('ram_a', ram(48, 36, 7.5, .55), ((-220, -220, 26), (220, 220, 46)), 1.1, 110000, 'Karbon'); M.t('ram_b', ram(24, -32, 9, -.5, 2.1), ((-220, -220, -44), (220, 220, -20)), 1.2, 70000, 'Titan')
M.t('bibir', lambda x, y, z: np.minimum(np.sqrt((rr(x, y) - 131) ** 2 + (z - 54.5) ** 2), np.sqrt((rr(x, y) - 213.5) ** 2 + (z - 37) ** 2)) - 2.5, ((-218, -218, 32), (218, 218, 59)), 1.0, 60000, 'Emas'); M.t('gelang_l', lambda x, y, z: smax(np.abs(rr(x, y) - 127) - 1.5, np.abs(z - 56) - 2, .6), ((-130, -130, 53), (130, 130, 59)), .9, 20000, 'LED')
# kubah kaca dan teras tenaga di dalam
KB = lambda x, y, z, k=0.: (np.sqrt((x / (104 + k)) ** 2 + (y / (104 + k)) ** 2 + ((z - 60) / (92 + k)) ** 2 + 1e-6) - 1) * (92 + k)
M.t('kubah', lambda x, y, z: smax(smax(KB(x, y, z), -KB(x, y, z, -3.), .6), 60 - z, .5), ((-106, -106, 58), (106, 106, 154)), 1.4, 24000, 'Kaca')
def rusuk(x, y, z): g = kutub(x, y, 6, np.pi / 6); d = smax(smax(np.abs(KB(x, y, z)) - 1.8, np.abs(g[1]) - 1.7, .8), 60 - z, .5); d = np.minimum(d, smax(np.abs(rr(x, y) - 104.5) - 3.4, np.abs(z - 62) - 5, 1.4)); return np.minimum(d, silinder(x, y, z - 152, 13, 3.4, 1.6))
M.t('rusuk', rusuk, ((-110, -110, 55), (110, 110, 158)), 1.0, 60000, 'Emas')
M.t('lantai', lambda x, y, z: garis(silinder(x, y, z - 58, 101, 4, 1.5), rr(x, y) - 76, .7, 1), ((-103, -103, 52), (103, 103, 64)), 1.3, 16000, 'KacaHitam')
def teras(x, y, z):
    r = rr(x, y); d = r - lengkung([(60, 40), (66, 34), (76, 20), (96, 11), (118, 14), (126, 8), (132, 2)])(z); d = smax(d, np.maximum(60 - z, z - 132), .8); g = kutub(x, y, 12); return tolak(d, smax(np.abs(g[1]) - 1.2, 9 - r, .5) + 40 * (z > 92), .6)
M.t('teras', teras, ((-42, -42, 58), (42, 42, 134)), .8, 26000, 'Titan')
M.t('teras_e', lambda x, y, z: np.minimum(np.minimum(np.sqrt((rr(x, y) - 30) ** 2 + (z - 84) ** 2), np.sqrt((rr(x, y) - 24) ** 2 + (z - 97) ** 2)), np.sqrt((rr(x, y) - 30) ** 2 + (z - 110) ** 2)) - 2.1, ((-34, -34, 80), (34, 34, 114)), .7, 24000, 'Emas'); M.t('teras_l', lambda x, y, z: np.minimum(tiub(x, y, z - 97, 14.2, 9, 9, 2), tiub(x, y, z - 63.4, 62, 58, 1.2, .5)), ((-64, -64, 60), (64, 64, 108)), .8, 20000, 'LED')
def konsol(x, y, z): g = kutub(x, y, 3, np.pi / 6); return tolak(smax(kotak(g[0] - 74, g[1], z - 66, (11, 26, 13), 3), (z - 79) * .85 + (74 - g[0]) * .5, 1.5), 0 * z + 9, .1)
M.t('konsol', konsol, ((-90, -90, 52), (90, 90, 84)), .9, 16000, 'CatGelap')
# bawah: cincin cahaya, plat pusat, kaki
M.t('bawah_l', lambda x, y, z: np.minimum(tiub(x, y, z + 55, 104, 95, 2.4, 1), tiub(x, y, z + 57.5, 66, 61, 1.6, .7)), ((-107, -107, -61), (107, 107, -51)), 1.0, 40000, 'LEDPusar'); M.t('bawah_p', lambda x, y, z: garis(silinder(x, y, z + 54, 90, 5.4, 2.5), rr(x, y) - 46, .7, 1.2), ((-93, -93, -61), (93, 93, -47)), 1.1, 20000, 'CatGelap'); M.t('bawah_e', lambda x, y, z: np.minimum(np.sqrt((rr(x, y) - 212) ** 2 + (z + 39) ** 2), np.sqrt((rr(x, y) - 131.5) ** 2 + (z + 52) ** 2)) - 2.4, ((-217, -217, -57), (217, 217, -34)), 1.0, 60000, 'Emas')
def kaki(x, y, z):  # x keluar dari pusat
    d = smin(kapsul(x, y, z, (232, 0, -26), (268, 0, -132), 6.5), kapsul(x, y, z, (250, 0, -78), (286, 0, -24), 4.2), 6); d = smin(d, silinder(y, z + 80, x - 251, 9, 8, 2) if False else bola(x - 250, y, z + 79, 9.5), 3); return smin(d, silinder(x - 270, y, z + 137, 13, 4, 2), 5)
KK = [letak(rz=a) for a in (30, 150, 270)]; M.t('kaki', kaki, ((222, -16, -143), (296, 16, -18)), .9, 14000, 'Titan', di=KK); M.t('kaki_e', lambda x, y, z: tiub((x - 262.5) * .945 + (z + 114) * .326, y, (z + 114) * .945 - (x - 262.5) * .326, 8.6, 5, 6, 1), ((250, -12, -126), (276, 12, -102)), .7, 4000, 'Emas', di=KK); M.t('kaki_g', lambda x, y, z: silinder(x - 270, y, z + 143, 24, 4.6, 2.6), ((244, -26, -149), (296, 26, -137)), .9, 5000, 'Getah', di=KK)
turet(M, .88)
for n, z, a in (('A', 14, 1), ('B', -8, -1)): M.motor(n, (0, 0, z), .6, 207, a, z=1.2, hab=False)
bl, hj = bilah(207, 136, 38, 24, 0, piuh=1.5, tebal=.8, sapu=.5, nr=36, nc=22); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor'); M.t('gelang', lambda x, y, z: tiub(x, y, z, 137, 131, 6, 1.4), ((-139, -139, -8), (139, 139, 8)), 1.1, 24000, 'Titan', 'Motor')
for a in (90, 270): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); M.tulis(f't_nama{a}', 'CAKERA', 15, (277 * c, 277 * s, 30), (s, -c, 0) if a == 270 else (-s, c, 0), (c, s, 0) if a == 270 else (-c, -s, 0) if False else (c, s, 0), medan=badan, jarak=1.5) if a == 270 else None
M.tulis('t_h', 'CAKERA', 15, (0, 277, 30), (-1, 0, 0), (0, -1, 0), medan=badan, jarak=1.5); M.tulis('t_b', 'GENIUS DIGITAL', 9, (0, -277, 30), (1, 0, 0), (0, 1, 0), 'TulisanPutih', medan=badan, jarak=1.35)
del M.teks[0]
