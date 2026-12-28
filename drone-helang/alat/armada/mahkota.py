"""MAHKOTA: pesawat peribadi mewah 42 m. Badan tebal tiga dek bertingkap terang dengan muncung besar, sayap, sirip ekor, empat ekzos berapi, tayar boleh masuk, enam belas kipas dalam lapan serombong gemuk, bumbung nila berkhatam emas dan mahkota berpermata. Diukir pada 1/45."""
from kit import *
M = Model('mahkota', (0, 300, -128)); M.skala = 45.
def mahk(x, y, z):
    r = np.sqrt(x * x + y * y); d = smax(np.abs(r - 15.5) - 1.5, np.abs(z - 2.4) - 2.8, .8); g = kutub(x, y, 8); R = 15.5 + .10 * z + 1.6 * np.sin(np.clip(z / 17, 0, 1) * 2.4); p = smax(smax(np.abs(g[1]) - 4.6 * np.clip(1 - (z - 3) / 15, .03, 1) ** .8, np.abs(g[0] - R) - .9, .4), np.maximum(z - 18, 2 - z), .4); d = smin(d, p, 1.2); d = np.minimum(d, np.sqrt((g[0] - 15.5 - 1.8 - .9) ** 2 + g[1] ** 2 + (z - 19) ** 2) - 1.5); h = kutub(x, y, 8, np.pi / 8); q = smax(smax(np.abs(h[1]) - 2.6 * np.clip(1 - (z - 3) / 8, .03, 1), np.abs(h[0] - 15.7) - .8, .3), np.maximum(z - 11, 2 - z), .3); d = np.minimum(d, q); return np.minimum(d, np.minimum(np.sqrt((r - 17) ** 2 + (z - .3) ** 2), np.sqrt((r - 17) ** 2 + (z - 4.6) ** 2)) - .75)
def berlian(x, y, z, R=11.5):
    d = np.maximum(z - .52 * R, -1.25 * R - z)
    for n, k, h, f in ((8, .62, 1., 0), (16, .95, 1.005, np.pi / 16), (8, .35, .87, np.pi / 8)): g = kutub(x, y, n, f)[0]; d = np.maximum(d, (g + z * k - R * h) / np.sqrt(1 + k * k))
    for n, k, f in ((8, .80, 0), (16, .74, np.pi / 16)): g = kutub(x, y, n, f)[0]; d = np.maximum(d, (g - z * k - R * 1.0) / np.sqrt(1 + k * k))
    return d

LX, LY, LR = 150., 338., 138.  # pelan badan: bujur gemuk
KZ = lengkung([(-128, .78), (-95, .62), (-55, .49), (0, .455), (25, .46), (29, .66), (63, .66), (67, .72), (70, .86), (102, .86), (106, .93), (134, 1)]); YM = 150.  # muncung: hujung hadapan diregang keluar, paling jauh di paras lambung
TP = lengkung([(-400, 1), (0, 1), (150, .96), (300, .86), (450, .74), (600, .62)])  # tirus ke hadapan
def regang(y, z): return np.where(y > YM, YM + (y - YM) * KZ(z), y)
def pelan(x, y, z): return petak(x / TP(y), regang(y, z), (LX, LY), LR)
INS = lengkung([(-128, 74), (-118, 46), (-96, 22), (-62, 7), (-20, 0), (16, 1), (28, 5)])
INA = lengkung([(56, 9), (64, 11), (70, 17)]); INB = lengkung([(98, 45), (106, 49), (118, 62), (128, 84), (134, 112)])
def pejal(x, y, z):  # lambung, gelang dek 1, gelang dek 2 dan bumbung
    p = pelan(x, y, z); d = smax(p + INS(z), np.maximum(z - 28, -128 - z), 5); d = np.minimum(d, smax(p + 21, np.abs(z - 42) - 18, 1)); d = np.minimum(d, smax(p + INA(z), np.maximum(z - 70, 55 - z), 4)); d = np.minimum(d, smax(p + 57, np.abs(z - 84) - 18, 1)); return np.minimum(d, smax(p + INB(z), np.maximum(z - 132, 97 - z), 4))
KP = [(330., 255., 0.), (330., 85., 0.), (330., -85., 0.), (330., -255., 0.)]; RI = 70.; HD = 40.  # serombong
def dk(x, y): a = np.abs(x) - 330.; k = y - 170. * np.round(np.clip((y - 85.) / 170., -2, 1)) - 85.; return np.sqrt(a * a + k * k)
def badan(x, y, z):
    a = np.abs(x); q = dk(x, y); d = pejal(x, y, z); e = np.maximum((y - 392 + .52 * (a - 100)) * .887, -290 - y); t = 5 + (25 - .035 * np.maximum(a - 150, 0)) * np.sqrt(np.clip(-e / 120, 0, 1))
    d = smin(d, smax(np.maximum(petak(a - 210, y - 50, (128, 350), 60), e), np.abs(z + 6) - t, 9), 26)
    d = smin(d, smax(np.abs(q - RI - 11) - 12 - 6 * np.clip(1 - (z / 40.) ** 2, 0, 1) * (q > RI + 11), np.abs(z) - HD, 11), 10); d = tolak(d, q - RI - 6 * np.clip((np.abs(z) - 24) / 16, 0, 1) ** 2, 1.5)
    for z0 in (-44, -78): d = garis(d, smax(np.abs(z - z0), -(pelan(x, y, z) + 40), 1), 1, 1.8)
    d = garis(d, smax(np.abs(np.abs(y) - 170), 175 - a, 1), 1, 1.8); return garis(d, smax(np.abs(np.abs(y) - 120), smax(a - 150, z + 30, 1), 1), 1, 1.8)
M.t('badan', badan, ((-432, -358, -132), (432, 590, 138)), 1.5, 480000, 'Cat')
def garisan(z, ins, jr=7.):  # titik dan normal keliling pelan pada inset tertentu
    P, N = [], []; R = LR - ins; L = LY - LR; X = LX - LR; u = np.arange(-L, L, jr); th = np.linspace(0, np.pi, max(8, int(np.pi * R / jr)), endpoint=False)
    P += [(X + R, v) for v in u] + [(X * np.cos(w) + R * np.cos(w), L + R * np.sin(w)) for w in th] + [(-X - R, -v) for v in u] + [(-X * np.cos(w) - R * np.cos(w), -L - R * np.sin(w)) for w in th]; N += [(1, 0)] * len(u) + [(np.cos(w), np.sin(w)) for w in th] + [(-1, 0)] * len(u) + [(-np.cos(w), -np.sin(w)) for w in th]
    P, N = np.array(P), np.array(N); k = float(KZ(np.array(z, F))); m = P[:, 1] > YM; P[m, 1] = YM + (P[m, 1] - YM) / k; N[m, 1] *= k; w = TP(P[:, 1].astype(F)).astype(float); P[:, 0] *= w; N[:, 0] /= w; N /= np.linalg.norm(N, axis=1)[:, None]
    L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0, append=P[:1]), axis=1))]; q = np.linspace(0, L_[-1], int(L_[-1] / jr), endpoint=False); it = lambda V: np.stack([np.interp(q, L_, np.r_[V[:, w], V[0, w]]) for w in (0, 1)], 1); P, N = it(P), it(N); N /= np.linalg.norm(N, axis=1)[:, None]; return np.c_[P, np.full(len(P), float(z))], np.c_[N, np.zeros(len(N))]
def kulit(x, y, z, a, b): d = pelan(x, y, z) + INS(z); return smax(d - a, -d - b, .4)
# kaca panorama tiap dek dan tiang emas
for n, z0, h, ins in (('dek1', 42, 13.6, 20), ('dek2', 84, 13.6, 56)):
    M.t(n, lambda x, y, z, z0=z0, h=h, ins=ins: smax(np.abs(pelan(x, y, z) + ins) - .8, np.abs(z - z0) - h, .3), ((-150, -340, z0 - 16), (156, 490, z0 + 16)), 1.3, 60000, 'KacaHitam')
    P, N = garisan(z0, ins, 13.); tampal(M, n + '_l', lambda x, y, z, ins=ins: pelan(x, y, z) + ins, P + N * 9, -N, (0, 0, 1), (10.5, 5.1), 'Tingkap', angkat=1.6, cermin=False); PT, NT = garisan(z0, ins, 13.); PT = PT + np.roll(PT, -1, 0); PT /= 2; M.t(n + '_t', lambda x, y, z: silinder(x, y, z, 1.1, 14, .4), ((-2, -2, -15), (2, 2, 15)), .5, 160, 'Emas', di=[letak(p + v * 2.2) for p, v in zip(PT, NT)])
    for k, zz in enumerate((z0 - 13, z0 + 13)): gelung(M, f'{n}_e{k}', *[(p + v * 1.5, v) for p, v in [garisan(zz, ins, 6.)]][0], 1.7, 2.2)
for k, (z, ins, w, h, b) in enumerate(((26, 4, 3.4, 2.6, 'Emas'), (66, 11.5, 2.4, 2.2, 'Emas'), (103, 47, 2.4, 2.2, 'Emas'), (-104, 28, 2.6, 2.2, 'Emas'), (61, 9.4, 1.0, 1.7, 'LEDPusar'), (-111, 35.5, 1.6, 1.9, 'LEDPusar'), (109, 50.5, 1.0, 1.8, 'LEDPusar'))): gelung(M, f'jalur{k}', *garisan(z, ins, 6.), w, h, b)
M.t('pinggang', lambda x, y, z: smax(kulit(x, y, z, 1.0, 2), np.abs(z - 15) - 7, .4), ((-156, -346, 6), (156, 590, 24)), 1.2, 60000, 'Nila')
for k, (z, w, h, b) in enumerate(((7, 1.5, 2.2, 'Emas'), (22.5, .9, 2.2, 'LEDPusar'), (-61, 1.5, 2.0, 'Emas'), (-66, .9, 1.7, 'LEDPusar'))): gelung(M, f'ping{k}', *garisan(z, float(INS(np.array(z, F))), 6.), w, h, b)
# susur dek
for n, z, ins in (('s1', 81, 21), ('s0', 38, 9)): gelung(M, n, *garisan(z, ins, 6.), .7, .7); P, N = garisan(z - 6, ins, 14.); M.t(n + 't', lambda x, y, z: silinder(x, y, z, .55, 6, .2), ((-1, -1, -7), (1, 1, 7)), .35, 90, 'Emas', di=[letak(p) for p in P])
# tingkap bulat dan jalur lampu di lambung
P, N = garisan(-30, 0, 15.); M.nt = tampal(M, 'tk0', pejal, np.r_[P + N * 30, P + N * 30 - [0, 0, 26]], np.r_[-N, -N], (0, 0, 1), (4.2, 4.6), 'Tingkap', angkat=.5, cermin=False, had=lambda Q: (Q[:, 1] < -306) | (Q[:, 2] < -48))
P, N = garisan(-88, 0, 11.); tampal(M, 'tk1', pejal, P + N * 40, -N, (0, 0, 1), (2.2, 3.6), 'Tingkap', angkat=.5, cermin=False)
# lambung hadapan: ruang tamu kaca besar
def muka(x, y, z): return smax(petak(y - 420, z + 24 + .05 * (y - 420), (110, 24), 22), 14 - np.abs(x), 3)  # dua jalur kaca besar di kiri kanan muncung
M.t('muka', lambda x, y, z: smax(kulit(x, y, z, .9, 3), muka(x, y, z), .6), ((-150, 300, -64), (150, 590, 12)), 1.1, 40000, 'KacaHitam'); M.t('muka_e', lambda x, y, z: smax(kulit(x, y, z, 2.2, 3), np.minimum(np.abs(muka(x, y, z)) - 2, np.maximum(np.minimum(np.abs(y - 9 - 36 * np.round((y - 9) / 36)) - 1.1, 90), muka(x, y, z))), .6), ((-150, 300, -66), (150, 592, 14)), .9, 90000, 'Emas')
yy, zz = np.meshgrid(np.arange(324, 530, 12.), [-36., -14.]); yy, zz = yy.ravel() - .4 * zz.ravel() * 0, zz.ravel(); tampal(M, 'muka_l', lambda x, y, z: pelan(x, y, z) + INS(z), np.stack([0 * yy + 220, yy, zz], 1), (-1, 0, 0), (0, 1, 0), (4.6, 8.4), 'Tingkap', angkat=1.3, gelap=.12, had=lambda Q: muka(*Q.T) < -7)
M.t('hidung', lambda x, y, z: smax(kulit(x, y, z, 1.6, 4), np.maximum(np.minimum(np.abs(x) - 5.5 - .10 * np.maximum(y - 540, 0), 542 - y), np.maximum(250 - y, z - 6)), .8), ((-60, 240, -140), (60, 600, 14)), 1.2, 40000, 'Emas'); M.t('hidung_l', lambda x, y, z: smax(kulit(x, y, z, 2.6, 2), np.maximum(np.abs(x) - 1.7, np.maximum(330 - y, z - 2)), .5), ((-6, 320, -126), (6, 604, 8)), .9, 9000, 'LEDPusar')
# lapan serombong, dua kipas setiap satu
DN = cerminkan([letak(p) for p in KP]); r_ = lambda x, y: np.sqrt(x * x + y * y)
for i, (R, z, w, h, b) in enumerate(((RI + 11.5, HD - 1, 5.5, 2.6, 'Emas'), (RI + 12.5, -HD + 1, 4.5, 2.4, 'Emas'))): gelung(M, f'bibir{i}', bulatan(R, z, 120)[0], np.tile([0., 0, 1], (120, 1)), w, h, b, di=DN)
for i, z in enumerate((29, -29)): gelung(M, f'cahaya{i}', *[(p, -n) for p, n in [bulatan(RI + .6, z, 110)]][0], 1.8, 1.5, 'LEDPusar', di=DN)
def kelilings(x, y, z): return badan(x + F(330), y + F(255), z)
RL = RI + 28.6  # sabuk nila berkhatam, cahaya dan emas di keliling serombong
def dkt(x, y, z): return r_(x, y) - RL + 6 * (z / 40.) ** 2
M.t('sabuk', lambda x, y, z: smax(np.abs(dkt(x, y, z)) - 1.2, np.abs(z) - 13, .5), ((-103, -103, -16), (103, 103, 16)), 1.1, 30000, 'Nila', di=DN); M.t('sabuk_k', lambda x, y, z: smax(np.abs(dkt(x, y, z)) - 2.1, np.maximum(khatam(np.arctan2(y, x) * F(RL), z, 2 * np.pi * RL / 26, .9), np.maximum(np.abs(z) - 12.5, 46 - np.abs(y))), .4), ((-104, -104, -16), (104, 104, 16)), .9, 90000, 'Emas', di=DN)
for i, (z, w, h, b) in enumerate(((14.5, 1.7, 2.6, 'Emas'), (-14.5, 1.7, 2.6, 'Emas'), (20, 1.3, 1.9, 'LEDPusar'), (-20, 1.3, 1.9, 'LEDPusar'))): gelung(M, f'sabuk_g{i}', *bulatan(RL - 6 * (z / 40.) ** 2, z, 120), w, h, b, di=DN)
M.t('kisi', lambda x, y, z: smin(smax(smax(np.abs(kutub(x, y, 6)[1]) - 2.4, np.abs(z) - 7, 1.5), r_(x, y) - RI - 3, .5), silinder(x, y, z, 15, 13, 5), 4), ((-RI - 5, -RI - 5, -15), (RI + 5, RI + 5, 15)), 1.0, 26000, 'Emas', di=DN)
for i, (px, py, pz) in enumerate(KP):
    for lap, z, s in (('A', 17, 1), ('B', -22, -1)):
        for sis, q in (('Ka', 1), ('Ki', -1)): M.motor(f'{lap}{i}{sis}', (q * px, py, z), .42, RI - 1.5, s * q * (1 if i % 2 else -1), z=2, hab=False)
bl, hj = bilah(RI - 1.5, 9, 21, 9, 0, piuh=1.4, tebal=.85, sapu=1.2, nr=26, nc=16); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
# panel nila berkhatam di dek sayap dan bumbung
def sisi(x, y): return np.maximum(petak(np.abs(x) - 193, y, (31, 268), 10), RI + 27 - dk(x, y))
def ld(z, a, b): return np.maximum(z - 24 - a, 24 - b - z)
M.t('nila_s', lambda x, y, z: smax(sisi(x, y), ld(z, .8, 3), .3), ((-228, -272, 18), (228, 272, 28)), 1.0, 60000, 'Nila'); M.t('nila_se', lambda x, y, z: smax(np.minimum(np.abs(sisi(x, y)) - 1.5, np.maximum(khatam(np.abs(x) - 193, y, 20.6, .62), sisi(x, y))), ld(z, 1.5, 2.5), .4), ((-230, -274, 20), (230, 274, 28)), .85, 240000, 'Emas')
def bb(x, y): return pelan(x, y, F(134)) + 118
M.t('atap', lambda x, y, z: smax(bb(x, y), np.maximum(z - 133.2, 128 - z), .5), ((-40, -230, 126), (40, 230, 135)), 1.0, 20000, 'Nila'); M.t('atap_e', lambda x, y, z: smax(np.minimum(np.abs(bb(x, y)) - 1.8, np.maximum(np.maximum(khatam(x, y, 16., .55), bb(x, y)), 42 - r_(x, y))), np.maximum(z - 134.4, 130 - z), .4), ((-42, -232, 129), (42, 232, 137)), .8, 120000, 'Emas')
for k, (ins, w, h, b) in enumerate(((74, 1.4, 1.6, 'LEDPusar'), (96, 1.4, 1.6, 'Emas'))): z = float(np.interp(ins, [62, 84, 112], [118, 128, 134])); P, N = garisan(z, ins, 6.); gelung(M, f'bumbung{k}', P, np.tile([0., 0, 1], (len(P), 1)) * .8 + N * .6, w, h, b)
CP = letak((0, 0, 133), s=2.0); M.t('mahkota', mahk, ((-22, -22, -2), (22, 22, 22)), .32, 60000, 'Emas', di=[CP]); M.t('permata', berlian, ((-13, -13, -15), (13, 13, 7)), .3, 6000, 'Permata', di=[letak((0, 0, 164), s=2.0)]); gelung(M, 'cincinm', *bulatan(40, 134, 90), 1.6, 1.6, 'LEDPusar')
# perut: gelang cahaya dan lampu gantung kristal
for i, (R, b) in enumerate(((44, 'LEDPusar'), (30, 'Emas'))): gelung(M, f'perut{i}', bulatan(R, -128, 90)[0], np.tile([0., 0, -1], (90, 1)), 2.4, 2, b, di=[letak(), letak((0, -150, 0)), letak((0, 150, 0))])
# kaki dan tayar (nod Kaki: masuk ke dalam badan bila terbang), pintu petak tayar
def kaki(x, y, z): return np.minimum(smin(kapsul(x, y, z, (0, 0, 24), (0, 0, -26), 8), kapsul(x, y, z, (0, -26, 20), (0, -2, -18), 4.6), 5), silinder(y, z + 28, x, 6, 24, 2))
KKi = [(74, 210, -138), (74, -178, -138)]; DK = dua(KKi[0]) + dua(KKi[1]); M.t('kaki', kaki, ((-28, -34, -38), (28, 12, 36)), 1.0, 9000, 'Titan', 'Kaki', di=DK); M.t('roda', lambda x, y, z: silinder(y, z + 28, np.abs(x) - 16, 17, 7, 3), ((-26, -20, -48), (26, 20, -8)), 1.0, 8000, 'Getah', 'Kaki', di=DK); M.t('rim_r', lambda x, y, z: silinder(y, z + 28, np.abs(x) - 16, 10, 8, 1.2), ((-26, -12, -40), (26, 12, -16)), .9, 5000, 'Emas', 'Kaki', di=DK)
# empat ekzos berapi di belakang
ekzos(M, dua((44, -352, -22), s=1.35) + dua((104, -318, -26), s=.95), 8.)
# sayap utama selepas serombong, sayap kecil di muncung, sirip ekor berkembar dan sayap ekor
sayap_mewah(M, 'sayap', lenggok((392, 150, -2), (560, -70, 8), 330, 130, sapu=60, hujung=(74, 26)), .13); sayap_mewah(M, 'kanard', lenggok((84, 470, 4), (262, 372, 14), 132, 50, sapu=26, hujung=(24, 10)), .11)
sayap_mewah(M, 'sirip', lenggok((84, -196, 104), (150, -330, 252), 176, 82, sapu=20, tegak=(1, 0, -.42)), .10, lampu='LEDMerah')
M.t('suar', lambda x, y, z: bola(x, y, z, 4), ((-5, -5, -5), (5, 5, 5)), .7, 500, 'LEDMerah', di=dua((588, -196, 84)))
turet(M, .55)
[M.tulis(f't_n{q}{i}', 'MAHKOTA', 14.5, (q * 430, y, 0), (0, q, 0), (0, 0, 1), medan=lambda x, y, z: np.maximum(np.minimum(dk(x, y) - RL - 1.2 + 6 * (z / 40.) ** 2, 400), np.abs(z) - 13), jarak=1.35) for q in (1, -1) for i, (_, y, _) in enumerate(KP)]; M.tulis('t_blk', 'GENIUS DIGITAL', 20, (0, -338, 40), (1, 0, 0), (0, 0, 1), medan=pejal, jarak=1.35)
