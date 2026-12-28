"""NUSANTARA: kota istana terbang 420 m berbentuk teratai. Badan tebal bertingkat, enam belas serombong gergasi (tiga puluh dua kipas), taman keliling, istana berkubah nila, lapan menara dan candelier cahaya di perut. Diukir pada 1/590."""
from kit import *
import mahkota as mb
M = Model('nusantara', (0, 262, -96)); M.skala = 590.
rr = lambda x, y: np.sqrt(x * x + y * y)
ND, RD, RI, RO, HD = 16, 289., 43., 60., 44.  # serombong: bilangan, jarak pusat, jejari dalam, luar, separuh tinggi
ZT = lengkung([(0, 66), (150, 66), (168, 60), (225, 58), (240, 46), (270, 40), (350, 34)]); ZB = lengkung([(0, -168), (40, -166), (70, -152), (120, -128), (165, -98), (215, -68), (270, -46), (350, -36)])
def teras(x, y, z):  # badan putaran tebal bertangga
    r = rr(x, y); s = 5 * np.abs(np.sin(r * F(.09))) * (r > 60) * (r < 235); return smax(smax((z - ZT(r)) * .85, (ZB(r) + s - z) * .8, 4), r - 296, 4)
def serom(x, y): a, b = kutub(x, y, ND, np.pi / ND); return a - RD, b
def badan(x, y, z):
    a, b = serom(x, y); q = np.sqrt(a * a + b * b); d = teras(x, y, z); d = smin(d, smax(np.abs(q - (RI + RO) / 2) - (RO - RI) / 2 - 4 * np.clip(1 - (z / HD) ** 2, 0, 1) * (q > 52), np.abs(z) - HD, 8), 9); d = tolak(d, q - RI - 4 * np.clip((np.abs(z) - 28) / 16, 0, 1) ** 2, 1.5)
    r = rr(x, y); d = tolak(d, smax(np.abs(r - 196) - 24, 51 - z, 2), 1.5)  # parit taman
    for z0 in (-60, -88, -118, -146): d = garis(d, smax(np.abs(z - z0), r - 250, 1), .9, 1.6)
    return d
M.t('badan', badan, ((-354, -354, -172), (354, 354, 70)), 1.5, 640000, 'Cat')
LD = [letak((RD * np.cos(t), RD * np.sin(t), 0), rz=np.degrees(t)) for t in (np.arange(ND) + .5) * 2 * np.pi / ND]
for i, z in enumerate((HD - .6, -HD + .6)): gelung(M, f'bibir{i}', bulatan(RI + 9, z, 100)[0], np.tile([0., 0, 1], (100, 1)), 4.4, 2.2, 'Emas', di=LD)
for i, z in enumerate((32, -32)): gelung(M, f'cahaya{i}', *[(p, -n) for p, n in [bulatan(RI + .5, z, 90)]][0], 1.7, 1.3, 'LEDPusar', di=LD)
M.t('kisi', lambda x, y, z: smin(smax(smax(np.minimum(np.abs(kutub(x, y, 8)[1]), np.abs(rr(x, y) - 25)) - 1.3, np.abs(z) - 5, 1), rr(x, y) - RI - 2, .5), silinder(x, y, z, 9, 11, 3), 3), ((-RI - 4, -RI - 4, -13), (RI + 4, RI + 4, 13)), .8, 16000, 'Emas', di=LD)
for i, m in enumerate(LD):
    for n, z, s in (('A', 16, 1), ('B', -20, -1)): M.motor(f'{n}{i}', (m[0, 3], m[1, 3], z), .27, RI - 1.2, s * (1 if i % 2 else -1), z=1.5, hab=False)
bl, hj = bilah(RI - 1.2, 6, 12, 11, 0, piuh=1.4, tebal=.85, sapu=1.2, nr=22, nc=14); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
# sabuk nila berkhatam pada dinding luar serombong
RL = RO + 4.6; ds = lambda x, y, z: rr(x, y) - RL + 4 * (z / HD) ** 2
M.t('sabuk', lambda x, y, z: smax(smax(np.abs(ds(x, y, z)) - .9, np.abs(z) - 9, .4), -x - 12, .4), ((-16, -67, -11), (67, 67, 11)), .9, 9000, 'Nila', di=LD); M.t('sabuk_k', lambda x, y, z: smax(np.abs(ds(x, y, z)) - 1.7, np.maximum(np.minimum(np.abs(np.abs(z) - 9) - .9, np.maximum(khatam(np.arctan2(y, x) * F(RL), z, 2 * np.pi * RL / 24, .7), np.abs(z) - 9)), -x - 12), .3), ((-16, -68, -12), (68, 68, 12)), .7, 26000, 'Emas', di=LD)
def lengk(z, s=1.0): t = np.linspace(-1.75, 1.75, 60); N = np.stack([np.cos(t), np.sin(t), 0 * t], 1); return N * (RL - 4 * (z / HD) ** 2) + [0, 0, z], N
for i, z in enumerate((14, -14)): pita(M, f'sabuk_l{i}', *lengk(z), 1.0, 1.5, 'LEDPusar', cermin=False); M.J[f'sabuk_l{i}'] = M.J[f'sabuk_l{i}'][:5] + (LD,)
# tingkap serombong (tiga baris atas, tiga bawah) dan perut
def sinar(R, zz, jr, th0=0., cond=0.):  # sinar ke arah paksi dari bulatan jejari R
    P, D = [], []
    for z in zz: n = int(2 * np.pi * R / jr); t = np.arange(n) * 2 * np.pi / n + th0; P.append(np.c_[np.cos(t) * R, np.sin(t) * R, np.full(n, float(z))]); D.append(np.c_[-np.cos(t), -np.sin(t), np.full(n, cond)])
    return np.concatenate(P), np.concatenate(D)
t = np.arange(-1.5, 1.51, 3.4 / RL); P = np.concatenate([np.c_[np.cos(t) * 90, np.sin(t) * 90, np.full(len(t), z)] for z in (20, 25, -20, -25)]); D = np.concatenate([np.c_[-np.cos(t), -np.sin(t), 0 * t]] * 4); W = lambda x, y, z: smax(rr(x, y) - RL + .6 + 4 * (z / HD) ** 2, np.abs(z) - HD, 1); tampal(M, 'tk_s', W, P, D, (0, 0, 1), (1.5, .95), 'Tingkap', cermin=False, angkat=.9); M.J['tk_s'] = M.J['tk_s'][:5] + (LD,)
tj = []
for r0, r1 in ((228, 78),):
    for r in np.arange(r1, r0, 8.5): n = int(2 * np.pi * r / 4.6); th = np.arange(n) * 2 * np.pi / n; tj.append(np.c_[np.cos(th) * r, np.sin(th) * r, np.full(n, -230.)])
P = np.concatenate(tj); M.nt = tampal(M, 'tk_p', teras, P, (0, 0, 1), (1, .3, 0), (1.3, .9), 'Tingkap', cermin=False, angkat=.5)
# gelang emas dan cahaya di perut serta candelier kristal
for i, (r, b, w) in enumerate(((236, 'Emas', 2.4), (229, 'LEDPusar', 1.4), (168, 'Emas', 2.2), (162, 'LEDPusar', 1.4), (112, 'Emas', 2.2), (106, 'LEDPusar', 1.4), (66, 'Emas', 2.4), (56, 'LEDPusar', 2.0))): z = float(ZB(np.array(r, F))) + (5 * abs(np.sin(r * .09)) if 60 < r < 235 else 0); gelung(M, f'perut{i}', bulatan(r, z, 200)[0], bulatan(r, z, 200)[1] * .5 + [0, 0, -.86], w, 1.8, b)
def lampu_g(x, y, z): return np.minimum(np.minimum(np.sqrt((rr(x, y) - 34) ** 2 + (z + 176) ** 2) - 2.2, np.sqrt((rr(x, y) - 24) ** 2 + (z + 186) ** 2) - 2.0), np.minimum(np.sqrt((rr(x, y) - 14) ** 2 + (z + 196) ** 2) - 1.8, smax(np.abs(kutub(x, y, 8)[1]) - .9, np.maximum(np.abs(rr(x, y) + (z + 186) * -1.0 - 24) - 1, np.abs(z + 183) - 17), .3)))
M.t('candelier', lampu_g, ((-48, -48, -206), (48, 48, -164)), .8, 40000, 'Emas'); tk = [(R * np.cos(a), R * np.sin(a), z) for R, z, n in ((34, -181, 24), (24, -191, 16), (14, -201, 10)) for a in np.arange(n) * 2 * np.pi / n]; M.t('kristal', lambda x, y, z: smax(kutub(x, y, 6)[0] * .9 + np.abs(z + 2) * .35 - 1.9, np.abs(z + 2) - 5, .3), ((-3, -3, -8), (3, 3, 4)), .3, 160, 'Lampu', di=[letak(p) for p in tk]); M.t('permata_b', lambda x, y, z: mb.berlian(x, y, z, 11.), ((-13, -13, -15), (13, 13, 7)), .35, 5000, 'Permata', di=[letak((0, 0, -200))])
# taman keliling: rumput, laluan, kolam, pokok
ZR = 51.8
M.t('taman', lambda x, y, z: smax(np.abs(rr(x, y) - 196) - 23.6, np.abs(z - ZR + .8) - 1, .4), ((-222, -222, 48), (222, 222, 54)), 1.3, 26000, 'Hijau'); jl = lambda x, y: np.minimum(np.abs(rr(x, y) - 196 - 6 * np.sin(8 * np.arctan2(y, x))) - 1.5, np.abs(kutub(x, y, 32, np.pi / 32)[1]) - 1.2); kl = lambda x, y: np.sqrt(((kutub(x, y, 16)[0] - 196) / 1.) ** 2 + (kutub(x, y, 16)[1] * .55) ** 2) - 9
M.t('jalan', lambda x, y, z: smax(np.maximum(np.minimum(jl(x, y), np.abs(kl(x, y)) - 1.2), np.abs(rr(x, y) - 196) - 23), np.abs(z - ZR - .3) - .5, .3), ((-222, -222, 50), (222, 222, 54)), .95, 70000, 'Mutiara'); M.t('kolam', lambda x, y, z: smax(kl(x, y), np.abs(z - ZR - .5) - .5, .3), ((-222, -222, 50), (222, 222, 54)), 1.1, 20000, 'Air')
rg = np.random.default_rng(7); PK = []
while len(PK) < 520:
    a, r = rg.uniform(0, 2 * np.pi), rg.uniform(176, 216); x, y = np.float32(r * np.cos(a)), np.float32(r * np.sin(a))
    if jl(x, y) < 1.6 or kl(x, y) < 2.6: continue
    PK.append(letak((x, y, ZR), rz=rg.uniform(0, 360), s=rg.uniform(.7, 1.45)))
def pokok(x, y, z): d = np.minimum(np.minimum(bola(x, y, (z - 4.2) * 1.05, 2.5), bola(x - 1.2, y + .6, z - 3.2, 1.7)), bola(x + 1.1, y - .9, z - 3.4, 1.8)); return np.minimum(d + .22 * np.sin(x * 3.1) * np.sin(y * 3.3) * np.sin(z * 2.9), kapsul(x, y, z, (0, 0, -1), (0, 0, 3), .4))
M.t('pokok', pokok, ((-4, -4, -1.5), (4, 4, 8)), .4, 320, 'Hijau', di=PK)
for i, (r, z, b, w) in enumerate(((221.5, 58.5, 'Emas', 1.8), (170.5, 60.5, 'Emas', 1.8), (225, 58.6, 'LEDPusar', 1.0))): gelung(M, f'tebing{i}', bulatan(r, z, 220)[0], np.tile([0., 0, 1], (220, 1)), w, 1.6, b)
# istana: empat tingkat bersegi enam belas, setiap tingkat berdinding kaca terang
TK = [(150, 64, 90), (118, 90, 114), (88, 114, 136), (60, 136, 152)]
def tgk(x, y, z):
    g = kutub(x, y, 16, np.pi / 16)[0]; g = np.maximum(g, rr(x, y) * .985); d = 1e9
    for R, z0, z1 in TK: d = np.minimum(d, smax(g - R, np.maximum(z - z1, z0 - z), 1.6)); d = np.minimum(d, smax(g - R - 3.5, np.abs(z - z1 + 1.6) - 1.6, .8)); d = np.minimum(d, smax(np.abs(g - R - 2.6) - .5, np.abs(z - z1 - 1.4) - 1.8, .3))
    return d
M.t('istana', tgk, ((-156, -156, 62), (156, 156, 156)), 1.15, 200000, 'Mutiara')
for i, (R, z0, z1) in enumerate(TK):
    gelung(M, f'ist_e{i}', *bulatan(R + 3.6, z1 - 1.6, 200), 1.0, 1.4); gelung(M, f'ist_l{i}', *bulatan(R + 1.4, z1 - 4.4, 200), .7, 1.0, 'LEDPusar'); P, D = sinar(R + 14, np.arange(z0 + 4.5, z1 - 6, 4.4), 3.5); tampal(M, f'tk_i{i}', tgk, P, D, (0, 0, 1), (1.55, 1.15), 'Tingkap', cermin=False, angkat=.35); n = 32 if i < 2 else 16; h = (z1 - z0) / 2 - 1.8; M.t(f'tiang{i}', lambda x, y, z, h=h: np.minimum(silinder(x, y, z, 1.25, h, .3), np.minimum(silinder(x, y, z - h + 1, 2.0, 1, .4), silinder(x, y, z + h - 1, 2.0, 1, .4))), ((-3, -3, -h - 1), (3, 3, h + 1)), .45, 500, 'Emas', di=[letak((np.cos(a) * (R + 2.2), np.sin(a) * (R + 2.2), (z0 + z1) / 2 - 1.6)) for a in np.arange(n) * 2 * np.pi / n])
# kubah utama bawang berusuk emas, empat kubah kecil, lapan menara
KU = lengkung([(152, 45), (160, 47.5), (172, 48), (186, 44), (200, 34), (212, 20), (222, 9), (232, 3.4), (240, 1.2)])
M.t('kubah', lambda x, y, z: smax((rr(x, y) - KU(z)) * .75, np.maximum(151 - z, z - 238), .8), ((-50, -50, 149), (50, 50, 240)), .95, 40000, 'Nila')
def rusu(x, y, z): k = kutub(x, y, 16); e = (rr(x, y) - KU(z)) * .75; j = khatam(np.arctan2(y, x) * F(48), z - 170, 2 * np.pi * 48 / 24, .7); return smax(smax(np.abs(e) - 1.1, np.minimum(np.abs(k[1]) - .8, np.maximum(j, np.abs(z - 170) - 10)), .4), np.maximum(152 - z, z - 238), .3)
M.t('kubah_e', lambda x, y, z: np.minimum(rusu(x, y, z), np.minimum(np.minimum(bola(x, y, z - 241, 4), bola(x, y, z - 249, 2.8)), np.minimum(kapsul(x, y, z, (0, 0, 236), (0, 0, 262), .9), tiub(x, y, z - 153, 49.5, 45, 2.2, .8)))), ((-52, -52, 149), (52, 52, 264)), .75, 160000, 'Emas')
KK = [letak((96 * np.cos(a), 96 * np.sin(a), 0), rz=np.degrees(a)) for a in np.arange(8) * np.pi / 4 + np.pi / 8]; Kk = lengkung([(112, 11.5), (124, 11.5), (126, 12.8), (133, 13), (140, 9), (146, 4), (152, .8)])
M.t('kubah_k', lambda x, y, z: smax((rr(x, y) - Kk(z)) * .75, np.maximum(125.5 - z, z - 151), .5), ((-15, -15, 124), (15, 15, 153)), .6, 7000, 'Nila', di=KK); M.t('kubah_kd', lambda x, y, z: smax(kutub(x, y, 8, np.pi / 8)[0] - 11.2, np.maximum(z - 125.5, 113 - z), .5), ((-14, -14, 112), (14, 14, 127)), .6, 3000, 'Mutiara', di=KK); M.t('kubah_ke', lambda x, y, z: np.minimum(smax(smax(np.abs(rr(x, y) - Kk(z)) - .6, np.abs(kutub(x, y, 8)[1]) - .4, .2), np.maximum(125.5 - z, z - 151), .2), np.minimum(tiub(x, y, z - 125.6, 13, 11, 1, .3), np.minimum(bola(x, y, z - 153.6, 1.5), kapsul(x, y, z, (0, 0, 150), (0, 0, 160), .45)))), ((-15, -15, 124), (15, 15, 162)), .5, 12000, 'Emas', di=KK)
tampal(M, 'kk_l', lambda x, y, z: kutub(x, y, 8, np.pi / 8)[0] - 11.2, np.c_[20 * np.cos(np.arange(8) * np.pi / 4 + np.pi / 8), 20 * np.sin(np.arange(8) * np.pi / 4 + np.pi / 8), np.full(8, 119.5)], -np.c_[np.cos(np.arange(8) * np.pi / 4 + np.pi / 8), np.sin(np.arange(8) * np.pi / 4 + np.pi / 8), np.zeros(8)], (0, 0, 1), (4, 2.6), 'Tingkap', cermin=False, angkat=.3); M.J['kk_l'] = M.J['kk_l'][:5] + (KK,)
MN = [letak((161 * np.cos(a), 161 * np.sin(a), 0), rz=np.degrees(a)) for a in np.arange(8) * np.pi / 4 + np.pi / 8]; RM = lengkung([(58, 8.6), (90, 7), (150, 5.6), (151, 8.6), (155, 8.6), (156, 5), (178, 4.4), (179, 6.8), (183, 6.8), (184, 3.8), (196, 3.5)])
M.t('menara', lambda x, y, z: smax(np.maximum(kutub(x, y, 8)[0], rr(x, y) * .96) - RM(z), np.maximum(z - 196, 58 - z), .5), ((-11, -11, 57), (11, 11, 198)), .75, 12000, 'Mutiara', di=MN); M.t('menara_e', lambda x, y, z: np.minimum(np.maximum(rr(x, y) - lengkung([(196, 4.8), (199, 4.6), (207, 2.6), (218, 1.0), (230, .3)])(z), np.maximum(z - 230, 195.4 - z)), np.minimum(smax(np.abs(rr(x, y) - 8.6) - .8, np.abs(z - 153) - 2.2, .3), smax(np.abs(rr(x, y) - 6.8) - .7, np.abs(z - 181) - 2.2, .3))), ((-11, -11, 148), (11, 11, 232)), .6, 14000, 'Emas', di=MN); M.t('menara_l', lambda x, y, z: smax(np.maximum(kutub(x, y, 8)[0], rr(x, y) * .96) - 4.2, np.abs(z - 190) - 4, .2), ((-5, -5, 185), (5, 5, 195)), .5, 1500, 'Lampu', di=MN)
P = np.array([(20 * np.cos(a), 20 * np.sin(a), z) for z in np.arange(70, 148, 9) for a in np.arange(8) * np.pi / 4]); tampal(M, 'mn_t', lambda x, y, z: np.maximum(kutub(x, y, 8)[0], rr(x, y) * .96) - RM(z), P, -P * [1, 1, 0], (0, 0, 1), (2.2, .9), 'Tingkap', cermin=False, angkat=.3); M.J['mn_t'] = M.J['mn_t'][:5] + (MN,)
# permata di puncak, tapak pendaratan di belakang
M.t('permata', mb.berlian, ((-13, -13, -15), (13, 13, 7)), .35, 5000, 'Permata', di=[letak((0, 0, 264), s=.5)])
TP = [letak((232 * np.cos(a), 232 * np.sin(a), 0), rz=np.degrees(a) - 90) for a in np.arange(16) * 2 * np.pi / 16]
M.t('tapak', lambda x, y, z: silinder(x, y, z - 55, 13.5, 3, 1), ((-15, -15, 50), (15, 15, 60)), .8, 1500, 'Nila', di=TP); M.t('tapak_e', lambda x, y, z: smax(np.minimum(np.abs(rr(x, y) - 12) - .9, np.maximum(np.minimum(np.abs(np.abs(x) - 3.6) - .9, np.abs(y) - .9), np.maximum(np.abs(x) - 4.5, np.abs(y) - 6))), np.abs(z - 58) - .6, .3), ((-14, -14, 56), (14, 14, 60)), .6, 5000, 'Emas', di=TP)
M.t('suar', lambda x, y, z: bola(x, y, z, 2.2), ((-3, -3, -3), (3, 3, 3)), .5, 400, 'LEDMerah', di=[letak(((RD + RL + 1) * np.cos(t), (RD + RL + 1) * np.sin(t), 0)) for t in (np.arange(ND) + .5) * 2 * np.pi / ND])
turet(M, .25)
