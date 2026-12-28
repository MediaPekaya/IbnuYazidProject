"""NUSANTARA: istana terbang 420 m berbentuk bulan sabit. Taman di bawah kubah kaca, istana bertingkat, enam kipas gergasi, gelang halo emas dan lima enjin. Diukir pada 1/600."""
from kit import *
import mahkota as mb
M = Model('nusantara', (0, 300, -37)); M.skala = 600.
ID = lengkung([(0, 402), (9, 388), (24, 336), (46, 262), (78, 206), (120, 168), (180, 122), (240, 58), (300, -36), (335, -126), (350, -190)]); IB = lengkung([(0, -330), (44, -322), (60, -236), (84, -122), (124, -44), (180, -34), (240, -82), (300, -168), (335, -224), (350, -246)])
TB = lengkung([(0, 118), (28, 110), (56, 82), (90, 56), (130, 42), (200, 33), (280, 21), (350, 6)]); BT = lengkung([(0, 0), (80, 2), (200, 10), (300, 26), (350, 38)])
pejal = manta(ID, IB, TB, BT, 84., 350.); rr = lambda x, y: np.sqrt(x * x + y * y)
KP = [(124, 66, 5, 53.), (214, 10, 12, 42.), (287, -86, 24, 27.)]; NZ = [(0, 28, 15.), (30, 14, 14.), (17, -12, 13.)]
YH, ZH, RH = -268., 26., 172.  # gelang halo
def vault(x, y): a = np.abs(x); return (np.sqrt((a / 31.) ** 2 + ((y - 176) / 128.) ** 2 + 1e-6) - 1) * 28  # taman berkubah
def istana(x, y, k=0.): return smax(np.sqrt((np.abs(x) / 1.) ** 2 + np.maximum(np.abs(y + 100) - 62, 0) ** 2) - 46 + k, np.abs(y + 100) - 104 + k, 6)
TK = [(0, 40, 88), (11, 86, 105), (21, 103, 120)]
def badan(x, y, z):
    a = np.abs(x); d = pejal(x, y, z)
    for px, py, pz, R in KP: q = np.sqrt((a - px) ** 2 + (y - py) ** 2); h = .2 * R; d = smin(d, smax(np.abs(q - R - 4) - 5, np.abs(z - pz) - h, 4), 8); d = tolak(d, q - R - 1 - 3 * np.clip((z - pz - h * .4) / 7, 0, 1) ** 2, 2)
    for nx, nz, r in NZ: d = tolak(d, smax(np.sqrt((a - nx) ** 2 + (z - nz) ** 2) - r - 1, y + 290, 1), 1.2)
    d = tolak(d, smax(vault(x, y), -(pejal(x, y, z) + 13), 1), 1)
    for j in range(4): d = garis(d, smax(np.abs(pejal.u(x, y) - .30 - j * .17) * 180, 90 - a, 1), .8, 1.5)
    for q in (92, 166, 250, 316): d = garis(d, a - q, .8, 1.5)
    for y0 in (20, -20, -60, -210, -250): d = garis(d, smax(np.abs(y - y0), a - 90, 1), .8, 1.5)
    return garis(d, smax(np.abs(z - BT(a) + 3), 40 - a, 1), .6, 1.4)
M.t('badan', badan, ((-354, -334, -50), (354, 406, 80)), 1.2, 520000, 'Cat')
# istana bertingkat di tengah
def tingkat(x, y, z):
    d = 1e9
    for k, z0, z1 in TK: d = np.minimum(d, smax(istana(x, y, k), np.maximum(z - z1, z0 - z), 1.6)); d = np.minimum(d, smax(np.abs(istana(x, y, k + 1.2)) - 1.0, np.abs(z - z1 - 1) - 1.4, .4))
    return d
M.t('istana', tingkat, ((-50, -208, 38), (50, 8, 124)), 1.0, 90000, 'Mutiara')
M.t('istana_e', lambda x, y, z: np.minimum(np.minimum(*[np.maximum(np.abs(istana(x, y, k)) - 1.4, np.abs(z - z1 + .8) - .9) for k, _, z1 in TK[:2]]), np.maximum(np.abs(istana(x, y, 21)) - 1.4, np.abs(z - 119.2) - .9)), ((-50, -208, 80), (50, 8, 124)), .8, 90000, 'Emas')
for i, (k, z0, z1) in enumerate(TK):  # tingkap istana
    P, D = [], []
    for zz in ([66, 71, 76, 81] if i == 0 else [z0 + 5, z0 + 10, z0 + 14.5]):
        for y in np.arange(-196, -2, 3.3): P.append((90, y, zz)); D.append((-1, 0, 0))
        for x in np.arange(1.6, 46, 3.3): P += [(x, 40, zz), (x, -240, zz)]; D += [(0, -1, 0), (0, 1, 0)]
    tampal(M, f'tk_i{i}', tingkat, P, D, (0, 0, 1), (1.35, .8), 'Tingkap', had=lambda Q: Q[:, 0] > .5)
KB = lambda x, y, z, k=0.: (np.sqrt((x / (21. + k)) ** 2 + ((y + 100) / (21. + k)) ** 2 + ((z - 120) / (25. + k)) ** 2 + 1e-6) - 1) * (21 + k)
M.t('kubah', lambda x, y, z: smax(KB(x, y, z), 119 - z, .5), ((-23, -123, 117), (23, -77, 148)), .7, 26000, 'Nila')
def rus(x, y, z): g = kutub(x, y + 100, 16); d = smax(np.abs(KB(x, y, z)) - .7, np.abs(g[1]) - .55, .4); r = rr(x, y + 100); d = np.minimum(d, smax(np.abs(r - 21.5) - 1.4, np.abs(z - 120.5) - 1.8, .5)); return smax(np.minimum(d, kapsul(x, y + 100, z, (0, 0, 144), (0, 0, 162), 1.0 + .0 * z)), 118 - z, .3)
M.t('kubah_e', lambda x, y, z: np.minimum(rus(x, y, z), np.minimum(bola(x, y + 100, z - 149, 2.6), bola(x, y + 100, z - 155, 1.7))), ((-25, -125, 117), (25, -75, 164)), .55, 60000, 'Emas')
def menara(x, y, z): r = rr(x, y); g = kutub(x, y, 8); return smax(np.minimum(np.maximum(g[0], r * .96) - lengkung([(40, 6.4), (100, 5.2), (128, 4.4), (129, 6.2), (133, 6.2), (134, 3.9), (146, 3.6)])(z), r * 0 + 1e3), np.maximum(z - 146, 40 - z), .5)
MN = dua((41, -8, 0)) + dua((41, -192, 0)); M.t('menara', menara, ((-8, -8, 38), (8, 8, 148)), .6, 14000, 'Mutiara', di=MN); M.t('menara_e', lambda x, y, z: np.minimum(np.maximum(rr(x, y) - lengkung([(146, 4.6), (149, 4.4), (156, 2.4), (166, .9), (176, .25)])(z), np.maximum(z - 176, 145.6 - z)), smax(np.abs(rr(x, y) - 6.3) - .7, np.abs(z - 131) - 2, .3)), ((-8, -8, 126), (8, 8, 178)), .45, 14000, 'Emas', di=MN); M.t('menara_l', lambda x, y, z: smax(np.maximum(kutub(x, y, 8)[0], rr(x, y) * .96) - 3.95, np.abs(z - 140) - 3, .2), ((-5, -5, 136), (5, 5, 144)), .45, 3000, 'Lampu', di=MN)
# taman di bawah kubah kaca
lt = lambda x, y, z: pejal(x, y, z) + 12.4
M.t('taman', lambda x, y, z: smax(np.abs(lt(x, y, z)) - 1.0, np.maximum(vault(x, y) + .6, 10 - z), .3), ((-34, 44, 10), (34, 308, 70)), 1.1, 22000, 'Hijau'); M.t('jalan', lambda x, y, z: smax(np.abs(lt(x, y, z) - .8) - .8, np.maximum(vault(x, y) + .8, np.minimum(np.abs(np.abs(x) - 11 - 3 * np.sin(y * .05)) - 1.3, np.maximum(np.abs(y - 30 * np.round(y / 30)) - 1.2, np.abs(x) - 26))), .2), ((-34, 44, 10), (34, 308, 72)), .8, 26000, 'Mutiara'); M.t('kolam', lambda x, y, z: smax(np.abs(lt(x, y, z) - .9) - .6, np.maximum(vault(x, y) + 5, np.abs(x) - 5 - 3.5 * np.cos(y * .11) ** 2), .2), ((-12, 50, 10), (12, 302, 72)), .8, 12000, 'Air')
rg = np.random.default_rng(7); PK = []
while len(PK) < 230:
    x, y = rg.uniform(-28, 28), rg.uniform(54, 298)
    if vault(np.float32(x), np.float32(y)) > -3.5 or abs(x) < 9.5 or abs(abs(x) - 11 - 3 * np.sin(y * .05)) < 2.2: continue
    z = 80.
    for _ in range(60): z -= float(lt(np.float32(x), np.float32(y), np.float32(z))) * .8
    PK.append(letak((x, y, z), rz=rg.uniform(0, 360), s=rg.uniform(.7, 1.35)))
def pokok(x, y, z): d = np.minimum(np.minimum(bola(x, y, (z - 4.2) * 1.05, 2.5), bola(x - 1.2, y + .6, z - 3.2, 1.7)), bola(x + 1.1, y - .9, z - 3.4, 1.8)); return np.minimum(d + .22 * np.sin(x * 3.1) * np.sin(y * 3.3) * np.sin(z * 2.9), kapsul(x, y, z, (0, 0, -1), (0, 0, 3), .4))
M.t('pokok', pokok, ((-4, -4, -1.5), (4, 4, 8)), .4, 420, 'Hijau', di=PK)
M.t('kaca', lambda x, y, z: smax(smax(np.abs(pejal(x, y, z) - .4) - .5, vault(x, y) - .4, .3), 10 - z, .3), ((-35, 42, 10), (35, 310, 82)), 1.0, 30000, 'Kaca')
def rk(x, y, z): v = vault(x, y); t = y - 176 + .30 * np.abs(x); k = t - 14 * np.round(t / 14); k2 = y - 176 - .55 * np.abs(x); k2 = k2 - 28 * np.round(k2 / 28); return np.minimum(np.abs(v) - 1.7, np.maximum(np.minimum(np.minimum(np.abs(k) - .5, np.abs(k2) - .4), np.abs(x) - .8), v))
M.t('kaca_e', lambda x, y, z: smax(np.abs(pejal(x, y, z) - .6) - 1.0, np.maximum(rk(x, y, z), 10 - z), .3), ((-37, 40, 10), (37, 312, 84)), .75, 150000, 'Emas')
# kipas gergasi
for i, (px, py, pz, R) in enumerate(KP):
    L = dua((px, py, pz)); h = .2 * R; M.t(f'rim{i}', lambda x, y, z, R=R, h=h: np.sqrt((rr(x, y) - R - 5.4) ** 2 + (z - h + .4) ** 2) - 2.2, ((-R - 9, -R - 9, h - 4), (R + 9, R + 9, h + 3)), .8, 36000, 'Emas', di=L); M.t(f'riml{i}', lambda x, y, z, R=R: smax(np.abs(rr(x, y) - R - .8) - .8, np.abs(z - 1) - .9, .4), ((-R - 3, -R - 3, -1), (R + 3, R + 3, 3)), .65, 26000, 'LEDPusar', di=L)
    M.t(f'bin{i}', lambda x, y, z, R=R, h=h: smin(smax(smax(np.minimum(np.abs(kutub(x, y, 12)[1] + (z + h * .5) * .3), np.abs(rr(x, y) - R * .55)) - .7, np.abs(z + h * .5) - h * .3, .5), rr(x, y) - R - 2, .4), silinder(x, y, z + h * .35, R * .15, h * .4, 1.5), 1.5), ((-R - 4, -R - 4, -h), (R + 4, R + 4, 2)), .8, 40000, 'Emas', di=L)
for i, (n, (px, py, pz, R), a) in enumerate((('HKa', KP[0], 1), ('TKa', KP[1], -1), ('BKa', KP[2], 1))):
    bl, hj = bilah(R - 1.2, R * .13, R * .22, 15, 0, piuh=1.4, tebal=.8, sapu=1.2, nr=28, nc=16)
    for q, s in (('Ka', 1), ('Ki', -1)): M.motor(n[0] + q, (s * px, py, pz - 1), R / 140, R - 1.2, a * s, z=2, hab=False)
    M.jaring(f'bilah{i}', *bl, 'Bilah', f'Motor:{n[0]}Ka,{n[0]}Ki'); M.jaring(f'hujung{i}', *hj, 'Emas', f'Motor:{n[0]}Ka,{n[0]}Ki')
# gelang halo: pemacu utama
def halo(x, y, z, k=0.): r = rr(x, z - ZH); c = np.clip((y - YH + 26) / 52, 0, 1); t = lengkung([(0, .8), (.15, 5.2), (.45, 7.6), (.75, 6), (.93, 3), (1, .8)])(1 - c); return smax(np.abs(r - RH) - t + k, np.abs(y - YH) - 26 + k, 2)
BH_ = ((-184, -298, -158), (184, -238, 210)); M.t('halo', lambda x, y, z: garis(garis(halo(x, y, z), y - YH - 9, .6, 1.2), smax(np.abs(kutub(x, z - ZH, 24)[1]), 0 * x - 1, .3), .5, 1.0), BH_, 1.4, 160000, 'Cat')
M.t('halo_e', lambda x, y, z: smax(np.abs(halo(x, y, z)) - .8, np.minimum(np.abs(y - YH - 21) - 6.5, np.abs(y - YH + 22) - 4.5), .4), BH_, 1.1, 200000, 'Emas'); M.t('halo_l', lambda x, y, z: smax(np.abs(halo(x, y, z)) - .9, np.maximum(np.abs(y - YH - 3) - 1.5, 0 * x - 1), .4), BH_, 1.1, 90000, 'LEDPusar')
kh = lambda x, y, z: khatam(np.arctan2(z - F(ZH), x) * F(RH / 1.0), y - F(YH + 0) + 9.5, 2 * np.pi * RH / 84, .55)
M.t('halo_n', lambda x, y, z: smax(np.abs(halo(x, y, z)) - .7, np.abs(y - YH + 9.5) - 6.6, .3), BH_, 1.1, 90000, 'Nila'); M.t('halo_k', lambda x, y, z: smax(np.abs(halo(x, y, z)) - 1.2, np.maximum(kh(x, y, z), np.abs(y - YH + 9.5) - 6.4), .3), BH_, .9, 260000, 'Emas')
for q, (th, r0) in enumerate(((38, 34), (-34, 30))):
    c, s = np.cos(np.radians(th)), np.sin(np.radians(th)); st = [((c * r, YH + 34 - 20 * u, ZH - 8 * (1 - u) + s * r), 62 - 24 * u, 0, (-s, 0, c)) for u in np.linspace(0, 1, 7) for r in [r0 + (RH - 3 - r0) * u]]; v, t, n = sayap(st, tebal=.10, lengkok=0.); M.jaring(f'tiang{q}', v, t, n, 'Cat', di=dua()); v, t, n = sayap([((x, y + .6, z), k * .12, p, w) for (x, y, z), k, p, w in st], tebal=.95, lengkok=0.); M.jaring(f'tiang_e{q}', v, t, n, 'Emas', di=dua())
M.t('permata', lambda x, y, z: mb.berlian(x, y, z, 9.), ((-11, -11, -13), (11, 11, 7)), .3, 6000, 'Permata', di=[letak((0, YH + 2, ZH + RH + 21))])
M.t('permata_m', mb.mahk, ((-22, -22, -2), (22, 22, 22)), .4, 50000, 'Emas', di=[letak((0, YH + 2, ZH + RH + 6), s=.78)])
# enjin belakang
DZ = [letak((0, -304, NZ[0][1]), s=.62)] + dua((NZ[1][0], -302, NZ[1][1]), s=.58) + dua((NZ[2][0], -302, NZ[2][1]), s=.54)
for q, bh, tr in (('muncung', 'Titan', 20000), ('mun_e', 'Emas', 9000), ('mun_e2', 'Emas', 6000), ('bara', 'Bara', 6000)): f, k, vx, _, _, _, _ = mb.M.P[q]; M.t(q, f, k, vx, tr, bh, di=DZ)
# tatahan emas, jalur nila, haluan emas
def lin(jr, x0, x1, n=170, blk=False): a = np.linspace(x0, x1, n); return a, (IB(a.astype(F)) + jr if blk else ID(a.astype(F)) - jr).astype(float)
tp = np.r_[np.linspace(.15, 1, 12), np.ones(146), np.linspace(1, .15, 12)]
pita_atas(M, 'tatah0', pejal, *lin(7, 22, 338), 3.0 * tp, 1.2); pita_atas(M, 'tatah1', pejal, *lin(14.5, 34, 332), .9 * tp, 1.1)
def lap(x, y): a = np.abs(x); c = ID(a) - IB(a); u = pejal.u(x, y); return smax(np.abs((1 - u) * c - 17) - 6.4, np.maximum(92 - a, a - 336), .5)
M.t('nila', inlay(pejal, lambda x, y, z: np.maximum(lap(x, y), BT(np.abs(x)) - z), .7, 1.8), ((-340, -236, 0), (340, 0, 50)), 1.1, 70000, 'Nila'); M.t('nila_e', inlay(pejal, lambda x, y, z: np.maximum(np.minimum(np.abs(lap(x, y)) - 1.0, np.maximum(khatam(x, y - IB(np.abs(x)) - 17, 12.8, .7), lap(x, y))), BT(np.abs(x)) - z), 1.2, 1.4), ((-340, -236, 0), (340, 0, 50)), .8, 260000, 'Emas')
M.t('haluan', lambda x, y, z: smax(smax(pejal(x, y, z) - .9, -(pejal(x, y, z) + 3), .5), smax(np.abs(x) - 1.6 - .02 * np.maximum(y - 306, 0) ** 1.35, 300 - y, .5), .5), ((-24, 296, -40), (24, 408, 60)), .9, 40000, 'Emas')
# beribu tingkap: tepi depan sabit, tepi dalam sabit, sisi badan
P, D = [], []
for j in (-2, 0, 2):
    for x in np.arange(8, 330, 3.0): P.append((x, 480, float(BT(np.array(x, F))) + 1.5 + j * 3.1)); D.append((-.25, -1, 0))
    for x in np.arange(80, 326, 3.0): P.append((x, -330, float(BT(np.array(x, F))) + 1.2 + j * 2.6)); D.append((0, 1, 0))
for j in (0, 1, 3, 4, 6, 7):
    for y in np.arange(-150, 330, 3.2): P.append((150, y, 58 - j * 4.2 + 26)); D.append((-1, 0, -.35))
M.nt = tampal(M, 'tingkap', pejal, P, D, (1, .3, 0), (.95, .5), 'Tingkap', had=lambda Q: (Q[:, 0] > 3) & (np.array([np.abs(np.hypot(Q[:, 0] - a, Q[:, 1] - b)) > R + 10 for a, b, _, R in KP]).all(0)) & (vault(Q[:, 0], Q[:, 1]) > 4) & ((istana(Q[:, 0], Q[:, 1]) > 3) | (Q[:, 2] < 30)))
# tapak pendaratan armada
PD = dua((78, 22, 0)) + dua((74, -18, 0)); pd = [(78, 22), (74, -18)]
def tpk(x, y): a = np.abs(x); return np.minimum(*[np.minimum(np.abs(np.sqrt((a - q) ** 2 + (y - w) ** 2) - 12) - .8, np.maximum(np.minimum(np.abs(np.abs(a - q) - 3.6) - .8, np.abs(y - w) - .8), np.maximum(np.abs(a - q) - 4.4, np.abs(y - w) - 5.5))) for q, w in pd])
M.t('tapak', inlay(pejal, lambda x, y, z: np.maximum(tpk(x, y), 8 - z), 1.0, 1.2), ((-94, -34, 8), (94, 38, 60)), .7, 50000, 'Emas'); 
M.t('suar', lambda x, y, z: bola(x, y, z, 2.2), ((-3, -3, -3), (3, 3, 3)), .5, 500, 'LEDMerah', di=dua((347, -222, 38)) + [letak((0, 401, 0))])
turet(M, .2)
for q in (1, -1): M.tulis(f't_n{q}', 'NUSANTARA', 15, (q * 40, -250, 40), (0, q, 0), (-q * .8, 0, .6), medan=pejal, jarak=1.35)
