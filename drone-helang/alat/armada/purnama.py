"""PURNAMA: drone bebola 53 cm. Dua gelang bilah berputar bertentangan mengelilingi bebola pusat, dalam saluran bulat dan sangkar karbon."""
from kit import *
M = Model('purnama', (0, 0, -168)); RB = 104.
rr = lambda x, y: np.sqrt(x * x + y * y)
KW = [(52, 63, 13), (-44, 78, 10), (15, 88, 7), (96, 48, 9), (140, 66, 12), (200, 55, 8), (250, 70, 14), (300, 50, 10), (160, 40, 6), (225, 84, 6)]; KW = [(RB * np.cos(np.radians(e)) * np.cos(np.radians(a)), RB * np.cos(np.radians(e)) * np.sin(np.radians(a)), RB * np.sin(np.radians(e)), r) for a, e, r in KW]
def teras(x, y, z):
    d = bola(x, y, z, RB); d = garis(d, np.abs(z) - 40, 1.0, 2, .8); t = kutub(x, y, 6, np.pi / 6); d = garis(d, smax(np.abs(t[1]), np.maximum(z - 2, 42 + z), .5), 1.0, 2, .8)
    for cx, cy, cz, r in KW: q = np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2); d = tolak(d, np.sqrt((x - cx * 1.055) ** 2 + (y - cy * 1.055) ** 2 + (z - cz * 1.055) ** 2) - r, r * .35)  # kawah
    return garis(d, smax(np.abs(rr(x, y) - 30), -z, 1), 1.0, 2, .8)
M.t('teras', teras, ((-106,) * 3, (106,) * 3), .95, 120000, 'Cat')
def saluran(x, y, z):  # saluran bulat + bilah pemegun di tengah
    r = rr(x, y); a = np.abs(z); ri = 238 + 7 * np.clip((a - 22) / 20, 0, 1) ** 2; ro = 250 + 3.5 * np.cos(np.clip(a / 42, 0, 1) * 1.5708); d = smax(smax(r - ro, ri - r, 2), a - 42, 4); d = garis(d, a - 13, .7, 1.3)
    g = kutub(x, y, 9, np.pi / 18 * 1); v = smax(smax(np.abs(g[1] + z * .35) - 2.0, a - 9.5, 1.5), np.maximum(r - 240, 98 - r), 1); return smin(d, v, 3)
M.t('saluran', saluran, ((-256, -256, -44), (256, 256, 44)), 1.25, 170000, 'CatGelap')
M.t('sal_e', lambda x, y, z: np.sqrt((rr(x, y) - 248) ** 2 + (np.abs(z) - 42) ** 2) - 2.4, ((-253, -253, -46), (253, 253, 46)), 1.0, 60000, 'Emas'); M.t('sal_l', lambda x, y, z: smax(np.abs(rr(x, y) - 253) - 1.5, np.abs(z) - 2.6, .8), ((-256, -256, -5), (256, 256, 5)), .95, 40000, 'LEDPusar')
# sangkar: tiga gelung menegak (arah hadapan kekal lapang) dan gelang tapak
def sangkar(x, y, z):
    d = 1e9
    for a in (0, 60, 120): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); u, w = x * c + y * s, -x * s + y * c; d = np.minimum(d, np.sqrt((np.sqrt(u * u + z * z) - 262) ** 2 + w * w) - 4.6)
    d = smin(d, np.sqrt((rr(x, y) - 132) ** 2 + (z + 226.5) ** 2) - 5.2, 5); d = smin(d, silinder(x, y, z - 262, 17, 5, 2), 4); return smax(d, -231.5 - z, 1)
M.t('sangkar', sangkar, ((-268, -268, -268), (268, 268, 268)), 1.9, 90000, 'Karbon')
def sendi(x, y, z): g = kutub(x, y, 6); return smax(kotak(g[0] - 258, g[1], z, (9, 11, 30), 3), 252 - rr(x, y), 1)
M.t('sendi', sendi, ((-272, -272, -32), (272, 272, 32)), 1.1, 40000, 'Titan'); M.t('butang', lambda x, y, z: garis(silinder(x, y, z - 268, 12, 3, 1.2), rr(x, y) - 7, .4, .8), ((-14, -14, 262), (14, 14, 273)), .4, 6000, 'Emas'); M.t('tapak', lambda x, y, z: smax(np.sqrt((rr(x, y) - 132) ** 2 + (z + 230) ** 2) - 6.4, z + 229, .8), ((-142, -142, -240), (142, 142, -227)), 1.2, 16000, 'Getah')
M.t('tiang', lambda x, y, z: smax(rr(x, y) - lengkung([(-128, 17), (-112, 24), (-98, 40), (-90, 48)])(z), np.maximum(z + 90, -128 - z), .8), ((-50, -50, -130), (50, 50, -88)), .9, 24000, 'Karbon')
# lingkaran lampu di bawah teras, suar di puncak, kamera tergantung di bawah teras
M.t('teras_l', lambda x, y, z: smax(np.abs(bola(x, y, z, RB)) - 1.3, np.abs(rr(x, y) - 62) - 3.2, .6) + 300 * (z > 0), ((-70, -70, -90), (70, 70, -74)), .6, 26000, 'LEDPusar'); M.t('teras_e', lambda x, y, z: np.minimum(np.sqrt((rr(x, y) - 67.5) ** 2 + (z + 79.4) ** 2), np.sqrt((rr(x, y) - 56.5) ** 2 + (z + 87.6) ** 2)) - 1.6, ((-71, -71, -91), (71, 71, -76)), .7, 30000, 'Emas')
M.t('suar', lambda x, y, z: smin(silinder(x, y, z - 105, 17, 3, 1.4), bola(x, y, z - 107, 8.5), 1), ((-20, -20, 100), (20, 20, 118)), .55, 6000, 'LED'); M.t('suar_e', lambda x, y, z: tiub(x, y, z - 104.5, 21, 17, 2.4, 1), ((-23, -23, 100), (23, 23, 109)), .5, 8000, 'Emas'); M.t('led_b', lambda x, y, z: smax(petak(np.abs(x) - 30, z - 62, (12, 1.8), 1.6), np.abs(bola(x, y, z, RB)) - 1.2, .4) + 200 * (y > 0), ((-44, -90, 58), (44, -70, 66)), .5, 6000, 'LEDMerah')
def yoke(x, y, z):
    a = np.abs(x); d = silinder(x, y, z - 41, 19, 4, 1.6); l = smax(smax(np.sqrt(y * y + np.minimum(z, 0) ** 2) - 12, np.abs(a - 39) - 3.4, 1.6), z - 40, 2); d = smin(d, l, 4); return smin(d, smax(np.abs(z - 40) - 3.4, np.maximum(a - 41, np.abs(y) - 11), 2), 4)
M.t('g_yoke', yoke, ((-44, -21, -14), (44, 21, 47)), .55, 20000, 'Titan', 'GimbalYaw'); M.t('g_paksi', lambda x, y, z: silinder(y, z, np.abs(x) - 43, 8, 1.6, .7), ((-46, -9, -9), (46, 9, 9)), .5, 6000, 'Emas', 'GimbalYaw')
def bolak(x, y, z): d = bola(x, y, z, 34); d = tolak(d, silinder(x, z, y - 33, 23, 7, .6), .8); d = garis(d, y - 2, .4, .8); return garis(d, y + 14, .4, .8)
M.t('g_bola', bolak, ((-35, -35, -35), (35, 35, 35)), .5, 30000, 'Cat', 'Kamera'); M.t('g_ring', lambda x, y, z: smax(np.abs(bola(x, y, z, 34)) - .8, np.abs(y - 8) - 1, .4), ((-35, 5, -35), (35, 11, 35)), .4, 9000, 'Emas', 'Kamera'); M.lensa((0, 30.5, 0), 22.5)
for n, z, a in (('A', 24, 1), ('B', -24, -1)): M.motor(n, (0, 0, z), .3, 232, a, z=1.2, hab=False)
bl, hj = bilah(232, 112, 34, 9, 0, piuh=1.35, tebal=.9, sapu=.8); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.t('gelang', lambda x, y, z: garis(tiub(x, y, z, 115, 103.6, 7.5, 1.6), z, .5, .8), ((-117, -117, -9), (117, 117, 9)), .9, 40000, 'Emas', 'Motor')
M.tulis('t_nama', 'PURNAMA', 10, (0, -76, 74), (1, 0, 0), (0, .7, .7), medan=teras, jarak=1.5); M.tulis('t_gd', 'GENIUS DIGITAL', 5, (0, 76, 74), (-1, 0, 0), (0, -.7, .7), 'TulisanPutih', medan=teras, jarak=1.35)
