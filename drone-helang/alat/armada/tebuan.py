"""TEBUAN: drone pelumba. Badan titisan air berbelang, empat strut aerofoil, motor condong ke depan, sengat di ekor."""
from kit import *
M = Model('tebuan', (0, 143, -3))
R_ = lengkung([(-196, 5), (-150, 14), (-90, 24.5), (-20, 32), (45, 34), (100, 29), (134, 21), (150, 15)])
def pejal(x, y, z): r = R_(y); q = np.sqrt((x / 1.0) ** 2 + (z / np.where(z > 0, 1.12, .92)) ** 2); return smax((q - r) * .95, np.maximum(-196 - y, y - 150), 2)
def r_kan(x, y, z): return smax(-(z - 8 - .10 * np.abs(y - 60)), np.abs(y - 62) - 58, 3)
def r_jal(x, y, z): q = y + .55 * np.abs(x) + .25 * z; return smax(np.abs(ulang(q + 95, 44, 1.5)) - 10.5, np.maximum(q + 28, -q - 172), .5)
def ulang(q, j, n): return q - j * np.round(np.clip(q / j, -n, n))
def liang(x, y, z): return smax(petak(y - 34 + .9 * (z + 8), z + 8, (17, 4.6), 2.2), 21 - np.abs(x), 1)
def cang(x, y, z):
    d = pejal(x, y, z); d = smax(d, -r_kan(x, y, z) + .4, .7); d = smax(d, -r_jal(x, y, z) + .35, .5); d = tolak(d, liang(x, y, z), 1.4); d = garis(d, y - 112, .35, .8); d = garis(d, smax(np.abs(z + 14) - .0, -y - 20, .5), .35, .7)
    for i in range(5): d = ceruk(d, smax(petak(x, y + 34 + i * 6, (9, 1.2), 1), 0 - z, .5), 1.4, .6)
    return tolak(d, bola(x, y - 143, z + 3, 20.8), 1)
BB = ((-36, -198, -34), (36, 152, 42))
M.t('cang', cang, BB, .5, 110000, 'Cat'); M.t('jalur', lambda x, y, z: smax(pejal(x, y, z) + .15, r_jal(x, y, z), .5), BB, .5, 36000, 'CatGelap'); M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) - .4, r_kan(x, y, z), 1.6), 10 - z, 1), ((-37, 0, 5), (37, 126, 44)), .42, 22000, 'KacaHitam')
M.t('bing', lambda x, y, z: smax(smax(pejal(x, y, z) - .1, np.abs(r_kan(x, y, z) - .3) - .55, .4), 8 - z, 1), ((-34, 0, 4), (34, 124, 42)), .32, 18000, 'Emas'); M.t('gril', lambda x, y, z: tolak(smax(smax(np.abs(np.abs(x) - 25) - .8, liang(x, y, z) - .6, .3), pejal(x, y, z) + 2, .3), heks(y, z, 2.8) - 1.1, .3), ((-34, 6, -16), (34, 62, 0)), .3, 12000, 'Gelap')
M.t('sengat', lambda x, y, z: smax(np.sqrt(x * x + z * z) - lengkung([(-246, .2), (-230, 1.5), (-205, 4.2), (-190, 7), (-186, 7.6)])(y), np.maximum(y + 186, -247 - y), .6), ((-9, -249, -9), (9, -184, 9)), .26, 6000, 'Emas')
# strut dan pod motor: condong 14 darjah ke depan
PO = [(104, 84, 8), (104, -92, 8)]; CON = -14
for n, (px, py, pz), y0 in (('h', PO[0], 62), ('b', PO[1], -46)):
    s = np.sign(py); st = [((x, y0 + 17 + (py + 13 - y0 - 17) * u, -2 + 8 * u), 36 - 12 * u, 0, (0, 0, 1)) for u, x in ((0, 18), (.3, 44), (.65, 72), (1, 100))]; v, t, nn = sayap(st, tebal=.22, lengkok=0.); M.jaring('strut_' + n, v, t, nn, 'Karbon', di=dua())
    v, t, nn = sayap([((x + .0, y + .6, z), 3.4, 0, (0, 0, 1)) for (x, y, z), c, _, _ in st], tebal=.9, lengkok=0.); M.jaring('strut_e' + n, v, t, nn, 'Emas', di=dua())
def pod(x, y, z): r = np.sqrt(x * x + y * y); d = r - lengkung([(-46, 1.5), (-36, 6), (-20, 11.5), (-6, 13.6), (3, 13.2)])(z); d = smax(d, np.maximum(z - 3, -46 - z), 1.2); return garis(garis(d, z + 4, .3, .6), z + 26, .3, .6)
DP = cerminkan([letak(p, rx=CON) for p in PO]); M.t('pod', pod, ((-15, -15, -48), (15, 15, 5)), .36, 16000, 'Cat', di=DP); M.t('pod_e', lambda x, y, z: tiub(x, y, z - 2.8, 14, 11.6, .8, .4), ((-15, -15, 1), (15, 15, 5)), .26, 6000, 'Emas', di=DP); M.t('pod_l', lambda x, y, z: smax(np.abs(np.sqrt(x * x + y * y) - 13.2) - .7, np.abs(z + 9) - .8, .3), ((-15, -15, -11), (15, 15, -7)), .26, 5000, 'LED', di=DP)
M.t('kaki', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (0, 5, -24), 1.7), kapsul(x, y, z, (0, -5, -26), (0, 15, -26), 2.3), 2), ((-4, -9, -30), (4, 19, 3)), .3, 4000, 'Titan', di=cerminkan([letak((p[0], p[1] - 9, -29)) for p in PO])); M.t('kaki_g', lambda x, y, z: kapsul(x, y, z, (0, -4, 0), (0, 14, 0), 2.9), ((-4, -8, -4), (4, 18, 4)), .3, 2000, 'Getah', di=cerminkan([letak((p[0], p[1] - 9, -56.5)) for p in PO]))
# sirip ekor X
for i, a in enumerate((38, 142, 218, 322)):
    c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); st = [((c * r, -96 - (r - 14) * .95, s * r), 74 - (r - 14) * .62, 0, (-s, 0, c)) for r in (14, 30, 48, 62)]; v, t, nn = sayap(st, tebal=.07, lengkok=0.); M.jaring(f'sirip_{i}', v, t, nn, 'CatGelap'); st = [((c * r, -96 - (r - 14) * .95 + 1.4, s * r), 6, 0, (-s, 0, c)) for r in (24, 40, 62)]; v, t, nn = sayap(st, tebal=.5, lengkok=0.); M.jaring(f'sirip_e{i}', v, t, nn, 'Emas')
    M.t(f'sirip_l{i}', (lambda c, s: lambda x, y, z: kapsul(x, y, z, (c * 63, -150, s * 63), (c * 63, -182, s * 63), 1.5))(c, s), ((c * 63 - 3, -185, s * 63 - 3), (c * 63 + 3, -147, s * 63 + 3)), .26, 1800, 'LEDMerah')
def antena(x, y, z): return smin(kapsul(x, y, z, (0, -60, 28), (0, -92, 56), 1.4), silinder(x, y + 94, z - 60, 5.4, 4.4, 2), 2)
M.t('antena', antena, ((-7, -102, 24), (7, -54, 67)), .3, 5000, 'Gelap')
# kamera di hidung
M.t('g_soket', lambda x, y, z: smax(np.abs(bola(x, y, z, 20.4)) - .9, np.abs(y - 2) - 1.5, .5), ((-22, -1, -22), (22, 5, 22)), .34, 9000, 'Emas', 'GimbalTetap'); M.t('g_bola', lambda x, y, z: tolak(garis(bola(x, y, z, 18.2), y + 2, .3, .6), silinder(x, z, y - 17, 11.4, 5, .4), .5), ((-19, -19, -19), (19, 19, 19)), .34, 18000, 'Titan', 'Kamera'); M.lensa((0, 16.2, 0), 11.2)
for n, p, a in (('HKa', PO[0], 1), ('BKa', PO[1], -1)): M.motor(n, p, .5, 66, a, rx=CON); M.motor(n[0] + 'Ki', (-p[0], p[1], p[2]), .5, 66, -a, rx=CON)
bl, hj = bilah(66, 6.4, 15, 3, 27 * .5, piuh=1.7, tebal=1.1); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
tambah_teks_sisi(M, 't_nama', 'TEBUAN', 9, 33, 84, -10, cang); M.tulis('t_gd', 'GENIUS DIGITAL', 3.4, (0, -8, 36), (-1, 0, 0), (0, -1, 0), 'TulisanPutih', medan=pejal, jarak=1.3)
