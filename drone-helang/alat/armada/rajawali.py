"""RAJAWALI: heksakopter sinema, 1140 mm. Kamera sinema besar, bateri berkembar, kaki pendaratan tinggi."""
from kit import *
M = Model('rajawali', (0, 24, -168)); RM = 570.
def heksa(x, y, r):  # prisma enam segi, bucu menghala ke lengan
    a, q = np.abs(x), np.abs(y); return np.maximum(a * .5 + q * .8660254, a) - r
def dalaman(x, y, z, k=0.):
    r = heksa(y, x, 132 + k); sq = 1 - .0000045 * 0; d = smax(r, np.maximum(z - 40 + .0011 * (x * x + y * y), -30 - z), 9); return smax(d, (r + z * 1.0 - 14) * .7071, 7)
def soket(x, y, z, k=0.):
    g = kutub(y, x, 6, np.pi / 6); return smax(okt(g[1], z - 2, 21 + k, 17 + k, 6), 96 - g[0], 2)
def telinga(x, y, z):  # bonjol tempat lengan
    g = kutub(y, x, 6, np.pi / 6); w = 34 - .05 * np.maximum(g[0] - 100, 0); return smax(smax(okt(g[1], z - 2, w, 27, 9, 3), g[0] - 176, 4), 60 - g[0], 4)
def pejal(x, y, z): return smin(dalaman(x, y, z), telinga(x, y, z), 14)
def r_kan(x, y, z): return smax(np.abs(x) - 27 - .10 * y, np.maximum(-52 - y, y - 104 + .55 * np.abs(x)), 5)
def cang(x, y, z):
    d = pejal(x, y, z); d = smax(d, 3.0 - z, .8); d = tolak(d, soket(x, y, z, .6), 1); d = smax(d, -r_kan(x, y, z) + .8, .8); g = kutub(y, x, 6, np.pi / 6); d = garis(d, g[0] - 128, .5, 1.2); h = kutub(y, x, 6)
    d = ceruk(d, smax(petak(h[0] - 121, h[1], (3.2, 34), 2.5), 4 - z, .5), 2.2, .8)  # lurah LED tepi
    for i in range(7): d = ceruk(d, smax(petak(np.abs(x) - 0, y + 118 - i * 7, (24 - abs(i - 3) * 1.5, 1.8), 1.6), 10 - z, .5), 4, 1)
    return d
def bwh(x, y, z):
    d = pejal(x, y, z); d = smax(d, z - 2.4, .8); d = tolak(d, soket(x, y, z, .6), 1)
    for i in range(9): d = tolak(d, smax(petak(x, y + 98 - i * 8, (30, 2), 1.8), z + 24, .6), 1)
    h = kutub(y, x, 6); return ceruk(d, smax(petak(h[0] - 0, z + 14, (400, 1.0), .8), np.abs(h[1]) - 40, .5), 1.4, .5)
M.t('cang', cang, ((-182, -182, 0), (182, 182, 46)), .9, 90000, 'Cat'); M.t('bwh', bwh, ((-182, -182, -34), (182, 182, 5)), .9, 70000, 'Karbon')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.2, r_kan(x, y, z), 3), 20 - z, 1), ((-44, -60, 16), (44, 112, 46)), .5, 14000, 'KacaHitam'); M.t('bing', lambda x, y, z: smax(smax(pejal(x, y, z) - .5, np.abs(r_kan(x, y, z) - .4) - 1.0, .7), 18 - z, 1), ((-46, -62, 14), (46, 114, 46)), .42, 14000, 'Emas')
M.t('ledtepi', lambda x, y, z: smax(smax(petak(x - 121, y, (2.2, 32.5), 2), np.abs(pejal(y, x, z) + 1.0) - .8, .4), 5 - z, .5), ((116, -36, 3), (126, 36, 36)), .4, 5000, 'LED', di=[letak(rz=90 + 60 * i) for i in (-1, 0, 1)]); M.t('ledtepi2', lambda x, y, z: smax(smax(petak(x - 121, y, (2.2, 32.5), 2), np.abs(pejal(y, x, z) + 1.0) - .8, .4), 5 - z, .5), ((116, -36, 3), (126, 36, 36)), .4, 5000, 'LEDMerah', di=[letak(rz=90 + 60 * i) for i in (2, 3, 4)])
# lengan: x tempatan keluar dari pusat
SUD = [60, 0, -60, -120, 180, 120]; RZ = [letak((0, 0, 2), rz=q + 0) for q in SUD]
def lengan(x, y, z):
    d = smax(okt(y, z, 16, 13.5, 5.2, 1.8), np.maximum(150 - x, x - RM + 26), 1); return tolak(d, smax(np.abs(z) - 2.2, smax(np.abs(np.abs(y) - 16.4) - 2, np.abs(x - 385) - 118, 1), .6), .6)
M.t('lengan', lengan, ((148, -18, -15), (RM, 18, 15)), .62, 16000, 'Karbon', di=RZ); M.t('ledl', lambda x, y, z: smax(smax(np.abs(z) - 1.6, np.abs(np.abs(y) - 15.0) - .8, .4), np.abs(x - 385) - 115, .8), ((268, -17, -3), (502, 17, 3)), .45, 3000, 'LED', di=RZ[:3:2] + [RZ[1], RZ[4]]); M.t('ledl2', lambda x, y, z: smax(smax(np.abs(z) - 1.6, np.abs(np.abs(y) - 15.0) - .8, .4), np.abs(x - 385) - 115, .8), ((268, -17, -3), (502, 17, 3)), .45, 3000, 'LEDMerah', di=[RZ[3], RZ[5]])
def engsel(x, y, z):  # blok engsel titanium
    d = smax(okt(y, z, 22.5, 19.5, 7, 3), np.abs(x - 205) - 34, 2.5); d = garis(d, np.abs(x - 205) - 14, .7, 1.2); d = tolak(d, smax(np.abs(np.abs(x - 205) - 24) - 3.2, 17.0 - np.abs(z), .5), 1); return smin(d, silinder(x - 205, y, z, 15, 22.5, 2), 2)
M.t('engsel', engsel, ((168, -25, -25), (242, 25, 25)), .5, 20000, 'Titan', di=RZ); M.t('tutupe', lambda x, y, z: tolak(silinder(x - 205, y, np.abs(z) - 22.8, 11.5, 1.6, .8), tiub(x - 205, y, np.abs(z) - 24.4, 8, 6.8, .8, .1), .4), ((192, -13, -26), (218, 13, 26)), .35, 8000, 'Emas', di=RZ)
M.t('kolar', lambda x, y, z: smax(okt(y, z, 18.6, 16.2, 6, 2), np.minimum(np.abs(x - 246) - 4, np.abs(x - 526) - 3.4), 1), ((240, -20, -18), (531, 20, 18)), .5, 12000, 'Emas', di=RZ); M.skru([m @ letak((205 + sx * 24, sy * 14, 19.7)) @ np.diag([1.6, 1.6, 1.6, 1]) for m in RZ for sx in (1, -1) for sy in (1, -1)])
def rumah(x, y, z):
    r = np.sqrt(x * x + y * y); d = silinder(x, y, z + 2, 35.5, 19, 4); d = smin(d, smax(okt(y, z, 20, 17.5, 6, 3), np.maximum(-x - 60, x), 3), 9); d = garis(d, smax(np.abs(z - 8) - .1, -400 + 0 * x, .1), .6, 1); g = kutub(x, y, 28); return tolak(d, smax(petak(g[1], z + 12, (1.7, 6), 1.2), 22 - r, .8), .8)
M.t('rumah', rumah, ((-62, -37, -23), (37, 37, 21)), .55, 26000, 'Cat', di=[m @ letak((RM, 0, 0)) for m in RZ]); M.t('cincinm', lambda x, y, z: tiub(x, y, z - 17.8, 34.6, 28, 1.3, .6), ((-36, -36, 15), (36, 36, 20)), .45, 7000, 'Emas', di=[m @ letak((RM, 0, 0)) for m in RZ]); M.t('ledm', lambda x, y, z: tiub(x, y, z + 21.4, 22, 17, 1.0, .5), ((-23, -23, -24), (23, 23, -20)), .45, 3000, 'LED', di=[RZ[i] @ letak((RM, 0, 0)) for i in (0, 1, 4, 5)]); M.t('ledm2', lambda x, y, z: tiub(x, y, z + 21.4, 22, 17, 1.0, .5), ((-23, -23, -24), (23, 23, -20)), .45, 3000, 'LEDMerah', di=[RZ[i] @ letak((RM, 0, 0)) for i in (2, 3)])
# dua bateri di atas
def bateri(x, y, z):
    d = kotak(x, y, z, (30, 72, 24), 5); d = garis(d, y - 50, .6, 1.2); d = smin(d, kotak(x, y + 60, z - 4, (20, 14, 26), 5), 6)
    for i in range(8): d = ceruk(d, smax(petak(y + 34 - i * 9, z, (1.8, 15), 1.7), 26 - np.abs(x), .4), 2.2, .8)
    return tolak(d, smax(petak(x, y + 58, (13, 6), 3), 24 - z, .5), 1)
def pegang(x, y, z): q = petak(y, z - 24, (30, 11), 8); return smax(smax(np.abs(q) - 3.4, np.abs(x) - 5.5, 1.8), 21 - z, 1)
DB = dua((66, -14, 58)); M.t('bateri', bateri, ((-33, -78, -26), (33, 76, 33)), .5, 34000, 'CatGelap', di=DB); M.t('pegang', pegang, ((-7, -36, 18), (7, 36, 40)), .4, 6000, 'Titan', di=dua((66, 0, 58))); M.t('ledbat', lambda x, y, z: smax(petak(x - (np.round(np.clip(x / 8, -1.5, 1.5) - .5) + .5) * 8, y + 72.5, (2.8, 1.4), 1), np.abs(z - 30) - .8, .4), ((-17, -75, 28), (17, -70, 32)), .35, 2000, 'LED', di=DB); M.t('selakb', lambda x, y, z: garis(kotak(x, y, z, (13, 3.2, 9), 2), z, .6, .8), ((-14, -5, -10), (14, 5, 10)), .4, 4000, 'Emas', di=dua((66, 59.5, 58)))
# GPS, antena, suar
def gps(x, y, z): d = smin(silinder(x, y, z - 58, 21, 6.5, 4), kapsul(x, y, z, (0, 0, 0), (0, 0, 56), 4), 5); return garis(d, z - 58, .4, .7)
M.t('gps', gps, ((-23, -23, -6), (23, 23, 66)), .5, 12000, 'Cat', di=[letak((0, -112, 24))]); M.t('gpsc', lambda x, y, z: tiub(x, y, z - 64.2, 13, 11.5, .7, .3), ((-14, -14, 63), (14, 14, 66)), .3, 4000, 'Emas', di=[letak((0, -112, 24))]); M.t('suar', lambda x, y, z: smax(bola(x, y, z, 7), -z, .5), ((-8, -8, -1), (8, 8, 8)), .35, 2400, 'LEDMerah', di=[letak((0, -112, 88))])
M.t('antena', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (0, 0, 104), 3.2), silinder(x, y, z - 4, 6, 8, 1.6), 3), ((-7, -7, -6), (7, 7, 109)), .5, 5000, 'Getah', di=dua((34, -126, 18), rx=22, ry=14))
# kaki pendaratan
KA_, KB_ = (92, 0, -22), (196, 0, -322); RK = Rangka(KA_, KB_, (0, 1, 0))
M.t('kaki', lambda x, y, z: smax(okt(y, z, 11.5 - .012 * x, 15 - .02 * x, 5, 1.6), np.maximum(-x, x - RK.L), 1), ((-1, -13, -16), (RK.L + 1, 13, 16)), .6, 8000, 'Karbon', di=cerminkan([arah(KA_, KB_, (0, 1, 0))])); M.t('sendi', lambda x, y, z: garis(smax(okt(y, z, 15.5, 19, 6, 2.4), np.abs(x - 12) - 22, 2), x - 26, .6, 1), ((-12, -17, -21), (36, 17, 21)), .5, 9000, 'Titan', di=cerminkan([arah(KA_, KB_, (0, 1, 0))])); M.t('kolark', lambda x, y, z: smax(okt(y, z, 13.6, 17, 5.4, 2), np.abs(x - 40) - 3, 1), ((35, -16, -19), (45, 16, 19)), .4, 5000, 'Emas', di=cerminkan([arah(KA_, KB_, (0, 1, 0))]))
M.t('luncur', lambda x, y, z: smin(kapsul(x, y, z, (0, -168, 0), (0, 168, 0), 9.5), kotak(x + 1, y, z - 3, (14, 21, 15), 6), 6), ((-18, -180, -14), (18, 180, 22)), .6, 16000, 'Karbon', di=dua((198, 0, -326))); M.t('busa', lambda x, y, z: garis(kapsul(x, np.abs(y), z, (0, 112, 0), (0, 166, 0), 14), np.abs(np.abs(y) - 138) - 12, .8, 1.2), ((-16, -182, -16), (16, 182, 16)), .7, 12000, 'Getah', di=dua((198, 0, -326))); M.t('cincinl', lambda x, y, z: smax(np.sqrt(x * x + z * z) - 15, np.abs(np.abs(y) - 106) - 2.2, 1), ((-16, -110, -16), (16, 110, 16)), .5, 6000, 'Emas', di=dua((198, 0, -326)))
# plat peredam dan gimbal (guna gimbal HELANG dibesarkan)
GS = 1.92; SG = [np.diag([GS, GS, GS, 1.])]
M.t('peredam', lambda x, y, z: tolak(smax(petak(x, y - 10, (74, 66), 16), np.abs(np.abs(z + 48) - 9) - 1.6, .8), smax(petak(np.abs(x) - 42, y - 10, (18, 38), 8), 0 * z - 1, .1), 1), ((-78, -60, -62), (78, 80, -34)), .6, 16000, 'Karbon'); M.t('bebola', lambda x, y, z: smin(bola(x, y, z, 7.4), silinder(x, y, z, 5, 8, 1), 2), ((-8, -8, -9), (8, 8, 9)), .4, 2400, 'Getah', di=cerminkan([letak((62, y, -48)) for y in (-42, -6, 26, 62)])); M.t('tiangp', lambda x, y, z: silinder(x, y, z, 5.4, 6, 1), ((-6, -6, -7), (6, 6, 7)), .4, 2000, 'Emas', di=cerminkan([letak((44, y, -34)) for y in (-38, 58)]))
M.t('g_leher', lambda x, y, z: silinder(x, y + 8, z - 82, 30, 28, 4), ((-32, -40, 52), (32, 24, 112)), .6, 6000, 'Titan', 'GimbalTetap')
for q, n in (('g_yaw', 'GimbalYaw'), ('g_roll', 'GimbalRoll'), ('g_tutup', 'GimbalRoll')): M.k(q, n, SG)
def kam(x, y, z):  # badan kamera sinema
    d = kotak(x, y + 12, z, (66, 58, 58), 7); d = smax(d, (np.abs(x) + np.abs(z)) * .7071 - 80, 3); d = garis(d, y - 16, .6, 1.3); d = garis(d, y + 40, .6, 1.3); d = tolak(d, smax(petak(y + 12, z + 4, (20, 26), 5), 63.4 - np.abs(x), .6), 1)
    for i in range(9): d = tolak(d, smax(petak(x - (i - 4) * 9, y + 12, (2.2, 20), 2), 54.5 - z, .6), 1)
    for i in range(6): d = tolak(d, smax(petak(x, z - (i - 2.5) * 13, (42, 2.6), 2.2), y + 65.5, .6), 1)
    return d
M.t('g_kam', kam, ((-68, -72, -60), (68, 48, 60)), .62, 50000, 'Cat', 'Kamera'); M.t('g_skrin', lambda x, y, z: smax(petak(y + 12, z + 4, (18.6, 24.6), 4), np.abs(np.abs(x) - 63.4) - 1, .4), ((-66, -34, -34), (66, 10, 24)), .5, 4000, 'KacaHitam', 'Kamera')
def pasak(x, y, z): d = silinder(x, z, y - 48, 50, 5, 2); g = kutub(x, z, 4); d = smin(d, silinder(g[0] - 50, g[1], y - 48, 7, 5, 2), 3); return d
M.t('g_pasak', pasak, ((-60, 42, -60), (60, 54, 60)), .55, 9000, 'Emas', 'Kamera')
def laras(x, y, z):  # laras lensa sinema dengan gear fokus
    r = np.sqrt(x * x + z * z); d = silinder(x, z, y - 82, 44, 32, 2); d = smin(d, silinder(x, z, y - 122, 50, 10, 2.5), 2); g = kutub(x, z, 90)
    for c in (66, 92): d = np.minimum(d, smax(silinder(x, z, y - c, 48.5, 6, .8), -(petak(g[0] - 49.4, g[1], (2.0, .75), .3)), .3))
    for c in (77, 80.5, 104, 107): d = garis(d, y - c, .4, .8)
    return tolak(d, silinder(x, z, y - 126, 43.5, 12, .5), .8)
M.t('g_laras', laras, ((-52, 48, -52), (52, 134, 52)), .5, 60000, 'Gelap', 'Kamera'); M.t('g_garis', lambda x, y, z: smax(np.abs(np.sqrt(x * x + z * z) - 44.2) - .5, np.minimum(np.abs(y - 73.5) - .8, np.abs(y - 110) - .8), .3), ((-46, 71, -46), (46, 112, 46)), .45, 8000, 'Emas', 'Kamera'); M.lensa((0, 131, 0), 42.5)
def matte(x, y, z):  # kotak matte
    q = petak(x, z, (62 + .32 * (y - 128), 48 + .28 * (y - 128)), 5); d = smax(np.abs(q) - 1.6, np.abs(y - 146) - 15, .8); p = smax(petak(x, z, (62, 48), 5), np.abs(y - 131) - 2, .8); p = tolak(p, silinder(x, z, y, 47, 400, .1), .8); return smin(d, p, 1.5)
M.t('g_matte', matte, ((-74, 126, -60), (74, 164, 60)), .55, 24000, 'Karbon', 'Kamera'); M.t('g_bendera', lambda x, y, z: smax(smax(np.abs(z - 51.5 - .28 * (y - 128)) - 1.2, np.abs(x) - 62 - .3 * (y - 128), .6), np.abs(y - 176) - 24, .8), ((-84, 150, 52), (84, 202, 78)), .55, 5000, 'Karbon', 'Kamera')
M.t('g_pegang', lambda x, y, z: smax(smax(np.abs(petak(y + 14, z - 62, (44, 15), 9)) - 4, np.abs(x) - 8, 2), 56 - z, 1), ((-9, -64, 54), (9, 36, 83)), .5, 8000, 'Titan', 'Kamera') if False else None
M.t('g_motorf', lambda x, y, z: smin(silinder(x - 62, z + 34, y - 74, 14, 20, 2.5), kapsul(x, y, z, (62, 60, -34), (50, 50, -44), 6), 3), ((40, 42, -56), (78, 98, -18)), .5, 9000, 'Titan', 'Kamera'); M.t('g_antk', lambda x, y, z: smin(kotak(x + 36, y + 30, z - 62, (15, 20, 5), 2), kapsul(x, y, z, (-44, -44, 64), (-50, -58, 96), 2.6), 3), ((-56, -64, 56), (-20, -8, 100)), .45, 6000, 'Gelap', 'Kamera')
M.mata([letak((sx * 27, 121, 21), rz=-sx * 14, s=1.15) for sx in (1, -1)]); M.mata([letak((sx * 62, -92, -29), rx=-90, s=1.4) for sx in (1, -1)] + [letak((0, -112, -29), rx=-90, s=1.2)], 'mb')
n6 = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6']
for i, q in enumerate(SUD): a = np.radians(q); M.motor(n6[i], (RM * np.cos(a), RM * np.sin(a), 20), 1.52, 262, 1 if i % 2 else -1)
bl, hj = bilah(262, 20, 37, 2, 27 * 1.52, tebal=.9); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.tulis('t_nama', 'RAJAWALI', 9.5, (0, 30, 44), (1, 0, 0), (0, 1, 0), medan=lambda x, y, z: pejal(x, y, z) - 1.2, jarak=1.25); M.tulis('t_h6', 'H6', 13, (0, 60, 40), (1, 0, 0), (0, 1, 0), 'TulisanPutih', medan=lambda x, y, z: pejal(x, y, z) - 1.2); M.tulis('t_kam', 'RAJAWALI CINE', 7, (0, -14, 58.6), (1, 0, 0), (0, 1, 0), nod='Kamera') if False else None
for i in (0, 2, 3, 5): a = np.radians(SUD[i]); u = np.array([np.cos(a), np.sin(a), 0]); s = 1 if u[0] > 0 else -1; M.tulis(f't_l{i}', 'GENIUS DIGITAL', 12, u * 385 + [0, 0, 15.6], u * s, np.cross([0, 0, 1], u * s), 'Tulisan' if i in (0, 5) else 'TulisanPutih', jarak=1.4)
