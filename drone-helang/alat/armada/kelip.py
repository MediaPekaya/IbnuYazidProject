"""KELIP: drone mikro 9 cm berbentuk kelip-kelip. Cangkerang sayap keras berkilat, perut bercahaya, empat saluran kipas. Diukir 3 kali ganda, kemudian dikecilkan (skala)."""
from kit import *
M = Model('kelip', (0, 71, -3)); M.skala = 1 / 3
W = lengkung([(-86, 3), (-78, 17), (-58, 32), (-25, 42), (8, 44), (36, 38), (56, 27), (64, 18)]); T = lengkung([(-86, 3), (-76, 15), (-52, 30), (-15, 39), (16, 37), (42, 27), (58, 18), (64, 12)]); B = lengkung([(-86, 3), (-76, 10), (-45, 19), (0, 22), (40, 18), (64, 11)])
def telur(x, y, z, k=0.): w, h = W(y) + k, np.where(z > 0, T(y), B(y)) + k; q = np.sqrt((x / w) ** 2 + (z / h) ** 2 + 1e-6); return np.maximum((q - 1) * np.minimum(w, h), np.abs(y + 11) - 75 - k)
def celah(x, y): return np.abs(x) - 1.0 - np.maximum(-y - 22, 0) * .13  # belahan sayap keras, terbuka di ekor
def r_say(x, y, z): return smax(smax(y - 24 + .008 * x * x, -z - 1 - .10 * (y + 30), 1.5), -celah(x, y), 1.5)
def sayapk(x, y, z):
    d = telur(x, y, z, 3.4); d = smax(d, -(telur(x, y, z, -1.0)), 1); d = smax(d, r_say(x, y, z), 2.2)
    for q in (.33, .62): d = ceruk(d, np.maximum(np.abs(np.abs(x) - W(y) * q) - .8, np.abs(y + 24) - 38), 1.0, .8)
    return d
M.t('sayapk', sayapk, ((-50, -92, -12), (50, 28, 46)), .5, 60000, 'Cat')
M.t('rim', lambda x, y, z: smax(smax(np.abs(telur(x, y, z, 3.6)) - .9, np.abs(r_say(x, y, z) + 1.3) - .8, .4), y - 26, .5), ((-50, -92, -12), (50, 28, 46)), .42, 22000, 'Emas')
def badan(x, y, z):
    d = smax(telur(x, y, z), -y - 14, 2)
    for q in (30, 40): d = garis(d, y - q + .006 * x * x, .5, .9)
    d = tolak(d, smax(petak(np.abs(x) - 40, y - 34, (12, 5), 2.5), np.abs(z - 6) - 5, 1), .8); return tolak(d, bola(x, y - 71, z + 3, 20.5), 1)
M.t('badan', badan, ((-46, -16, -24), (46, 66, 40)), .5, 40000, 'CatGelap')
def perut(x, y, z):
    d = telur(x, y, z, -1.6); d = smax(d, y + 15, 1)
    for q in range(6): d = garis(d, y + 24 + q * 10, .9, 1.4, .8)
    return d
M.t('perut', perut, ((-46, -88, -24), (46, -13, 40)), .55, 26000, 'LED')
for s in (1, -1): M.t(f'mata_{"ka" if s > 0 else "ki"}', (lambda s: lambda x, y, z: bola((x - s * 24) * 1.0, (y - 50) * .88, (z - 9) * 1.0, 13.4))(s), ((s * 24 - 16, 33, -7), (s * 24 + 16, 68, 25)), .42, 9000, 'KacaHitam')
M.t('mata_e', lambda x, y, z: smax(np.abs(bola(np.abs(x) - 24, (y - 50) * .88, z - 9, 13.4)) - .9, np.abs((np.abs(x) - 24) * .55 + (y - 50) * .55 + (z - 9) * .3 + 1.5) - 1.0, .4), ((-40, 32, -8), (40, 68, 26)), .36, 14000, 'Emas')
def sesungut(r, u0=0., u1=1.):
    P = [np.array(p, float) for p in ((13, 52, 22), (19, 66, 40), (30, 84, 48), (44, 97, 46))]; q = [((1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]) for t in np.linspace(0, 1, 11)]
    def f(x, y, z):
        a, d = np.abs(x), 1e9
        for i in range(10): d = np.minimum(d, kapsul(a, y, z, q[i], q[i + 1], r))
        return d
    return f
M.t('sesungut', sesungut(1.5), ((-52, 46, 16), (52, 104, 56)), .42, 10000, 'Karbon'); M.t('sesungut_l', lambda x, y, z: bola(np.abs(x) - 44, y - 97, z - 46, 3.6), ((-50, 91, 40), (50, 103, 52)), .4, 4000, 'LED')
# saluran kipas
PM = [(90, 57), (90, -57)]; RD = 42.; Z0 = -4.
def saluran(x, y, z):
    r = np.sqrt(x * x + y * y); q = z - Z0; ri = RD + 4.5 * np.clip((q - 3) / 8, 0, 1) ** 2; ro = RD + 4.2 + 2.4 * np.clip((q - 1) / 9, 0, 1) ** 1.6; d = smax(smax(r - ro, ri - r, .9), np.abs(q) - 11, 1.6)
    g = kutub(x, y, 3, .5); s = smax(smax(np.abs(g[1]) - 1.5, np.abs(q + 6.5) - 3, .8), np.maximum(r - RD - 1, 4 - r), .5); d = smin(d, s, 2); return garis(smin(d, silinder(x, y, q + 6.5, 9, 3.4, 1.2), 2), q + 4, .3, .5)
def dahan(x, y, z):
    d = 1e9
    for cy in (57, -57): d = np.minimum(d, smax(okt(y - cy * .82 - (np.abs(x) - 40) * .10 * np.sign(cy), z + 5, 10 - .05 * np.abs(x), 5, 2.5, 1.5), np.maximum(np.abs(x) - 52, 20 - np.abs(x)), 1))
    return d
D4 = cerminkan([letak((*p, 0)) for p in PM])
M.t('saluran', saluran, ((-50, -50, -17), (50, 50, 9)), .5, 40000, 'Karbon', di=D4); M.t('dahan', dahan, ((-54, -64, -12), (54, 64, 2)), .5, 16000, 'CatGelap')
M.t('bibir', lambda x, y, z: tiub(x, y, z - Z0 - 10.8, RD + 6.2, RD + 4.6, .8, .5), ((-50, -50, 5), (50, 50, 9)), .36, 14000, 'Emas', di=D4)
M.t('led_s', lambda x, y, z: smax(tiub(x, y, z - Z0 + 4, RD + 4.9, RD + 3.4, .7, .3), (1.2 - np.abs(np.arctan2(y, x))) * -40, .4), ((0, -50, -10), (50, 50, -6)), .36, 6000, 'LED', di=[letak((90, 57, 0), rz=35), letak((-90, 57, 0), rz=145)]); M.t('led_b', lambda x, y, z: smax(tiub(x, y, z - Z0 + 4, RD + 4.9, RD + 3.4, .7, .3), (1.2 - np.abs(np.arctan2(y, x))) * -40, .4), ((0, -50, -10), (50, 50, -6)), .36, 6000, 'LEDMerah', di=[letak((90, -57, 0), rz=-35), letak((-90, -57, 0), rz=-145)])
M.t('kaki', lambda x, y, z: smin(kapsul(x, y, z, (0, 0, 0), (5, 0, -15), 2.4), bola(x - 6, y, z + 18, 3.6), 3), ((-4, -5, -23), (11, 5, 4)), .36, 4000, 'Getah', di=[letak((90 * a + 32 * a, 57 * b + 32 * b, -14), rz=45 * (1 if b > 0 else -1) if a > 0 else (135 if b > 0 else -135)) for a in (1, -1) for b in (1, -1)])
# kamera: bebola kecil di muka
M.t('g_soket', lambda x, y, z: smax(np.abs(bola(x, y, z, 20)) - 1, np.abs(y + 6) - 1.6, .5), ((-22, -10, -22), (22, -2, 22)), .36, 8000, 'Emas', 'GimbalTetap')
M.t('g_bola', lambda x, y, z: tolak(garis(bola(x, y, z, 17.5), y + 3, .3, .5), silinder(x, z, y - 17, 10.6, 5, .4), .5), ((-18, -18, -18), (18, 18, 18)), .36, 16000, 'Cat', 'Kamera'); M.lensa((0, 15.5, 0), 10.4)
for n, p, a in (('HKa', PM[0], 1), ('BKa', PM[1], -1)): M.motor(n, (*p, Z0 - 3), .34, 40, a); M.motor(n[0] + 'Ki', (-p[0], p[1], Z0 - 3), .34, 40, -a)
bl, hj = bilah(40, 4.4, 13, 4, 27 * .34, piuh=1.3, tebal=1.1); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
M.tulis('t_ka', 'KELIP', 6, (17, -26, 42), (-1, 0, 0), (0, -1, 0), medan=sayapk, jarak=1.5); M.tulis('t_ki', 'GD', 6, (-17, -26, 42), (-1, 0, 0), (0, -1, 0), medan=sayapk, jarak=1.5)
