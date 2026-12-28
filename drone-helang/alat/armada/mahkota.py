"""MAHKOTA: helang diraja 42 m. Badan mutiara bersatu dengan sayap, bulu sayap bertulang emas, empat kipas tersembunyi, tiga enjin, mahkota emas berpermata di puncak. Diukir pada 1/50."""
from kit import *
M = Model('mahkota', (0, 236, -47)); M.skala = 50.
ID = lengkung([(0, 402), (8, 392), (22, 352), (40, 282), (62, 204), (92, 134), (140, 66), (210, -14), (290, -112), (345, -196), (374, -254)]); IB = lengkung([(0, -300), (60, -296), (84, -262), (120, -232), (200, -222), (280, -248), (340, -274), (374, -290)])
TB = lengkung([(0, 100), (22, 95), (44, 74), (70, 48), (104, 35), (160, 29), (240, 19), (320, 10), (374, 4)]); BT = lengkung([(0, 0), (60, -1), (140, 3), (240, 14), (330, 32), (374, 46)])
pejal = manta(ID, IB, TB, BT, 92.)
KP = [(146, -98, 3, 62.), (250, -158, 15, 38.)]  # kipas angkat: x, y, z, jejari
NZ = [(0, 6, 25.), (52, 4, 20.)]
def r_kan(x, y, z): a = np.abs(x); e = np.sqrt((a / 27.) ** 2 + ((y - 196) / 148.) ** 2 + 1e-6); return smax((e - 1) * 24, 10 - .05 * (y - 196) - z, 3)
def jalurk(x, y, z): return smax(np.abs(z - 9 + .028 * (y - 100)) - 3.4, smax(y - 262, -176 - y, 2), 1.4)
def badan(x, y, z):
    a = np.abs(x); d = pejal(x, y, z)
    for px, py, pz, R in KP: q = np.sqrt((a - px) ** 2 + (y - py) ** 2); d = smin(d, smax(np.abs(q - R - 5) - 6, np.abs(z - pz) - (13 if R > 50 else 8.5), 5), 9); d = tolak(d, q - R - 1.5 - 3.5 * np.clip((z - pz - 5) / 8, 0, 1) ** 2, 2.5)
    for nx, nz, r in NZ: d = tolak(d, smax(np.sqrt((a - nx) ** 2 + (z - nz) ** 2) - r - 1.2, y + 252, 1), 1.5)
    d = tolak(d, smax(r_kan(x, y, z) - .6, -(pejal(x, y, z) + 7), 1), 1.2)
    for y0, k in ((92, .55), (-40, .72), (-150, .35)): d = garis(d, smax(np.abs(y - y0 + k * a), a - 330, 1) - 0, .8, 1.5)
    d = garis(d, smax(np.abs(a - 88 + .10 * (y + 60)), y - 60, 1), .8, 1.5); d = garis(d, smax(np.abs(a - 204), 4 - z, 1), .8, 1.5)
    return ceruk(d, smax(petak(a - 58 + .22 * (y - 120), y - 116, (4.5, 34), 4), 4 - z, 1), 6, 1.5)  # salur udara bertepi emas
BB = ((-378, -304, -44), (378, 406, 74)); M.t('badan', badan, BB, 1.15, 480000, 'Cat')
M.t('kan', lambda x, y, z: smax(smax(pejal(x, y, z) + .5, r_kan(x, y, z), 1.4), -(pejal(x, y, z) + 5), .8), ((-32, 40, 0), (32, 350, 74)), 1.0, 60000, 'KacaHitam')
def rus(x, y, z): t = y - 196 + .5 * np.abs(x); k = t - 36 * np.round(np.clip(t / 36, -3, 3)); return np.minimum(np.abs(r_kan(x, y, z)) - 1.3, smax(np.minimum(np.abs(k) - .8, np.abs(x) - .8), r_kan(x, y, z), .5))
M.t('kan_e', lambda x, y, z: smax(smax(pejal(x, y, z) - 1.1, rus(x, y, z), .5), -(pejal(x, y, z) + 3), .6), ((-34, 38, -2), (34, 352, 76)), .9, 90000, 'Emas')
for i, (px, py, pz, R) in enumerate(KP):  # bibir emas, cahaya, kisi iris
    L = dua((px, py, pz)); h = 13 if R > 50 else 8.5; M.t(f'rim{i}', lambda x, y, z, R=R, h=h: np.sqrt((np.sqrt(x * x + y * y) - R - 6.5) ** 2 + (z - h + .6) ** 2) - 2.4, ((-R - 10, -R - 10, h - 5), (R + 10, R + 10, h + 4)), .8, 40000, 'Emas', di=L); M.t(f'riml{i}', lambda x, y, z, R=R, h=h: smax(np.abs(np.sqrt(x * x + y * y) - R - 1.2) - .9, np.abs(z - 2) - 1.1, .5), ((-R - 4, -R - 4, 0), (R + 4, R + 4, 4)), .7, 30000, 'LEDPusar', di=L)
    M.t(f'bin{i}', lambda x, y, z, R=R, h=h: smin(smax(smax(np.abs(kutub(x, y, 8)[1] + (z + h * .5) * .3) - .9, np.abs(z + h * .5) - h * .32, .8), np.sqrt(x * x + y * y) - R - 3, .5), silinder(x, y, z + h * .35, R * .16, h * .4, 2), 2), ((-R - 5, -R - 5, -h), (R + 5, R + 5, 2)), .9, 30000, 'Emas', di=L)
# bulu sayap: helaian mutiara bertulang emas
def bulu(x, y, z):  # y dari 0 (pangkal) ke -1 x panjang; bentuk helaian
    q = -y; w = lengkung([(-10, 6), (10, 12), (60, 16.5), (105, 14), (128, 8), (138, 1)])(q); return smax(smax(np.abs(x) - w, np.maximum(-10 - q, q - 138), 2), np.abs(z - .0012 * q * q * .8 + .010 * x * x) - 1.5 + .006 * q, .8)
BU = []
for i in range(15): u = i / 14; xx = 176 + 190 * u; BU.append(((xx, float(IB(np.array(xx, F))) + 26 - 6 * u, float(BT(np.array(xx, F))) - .6 - 1.3 * (i % 2)), 5 + 24 * u, .62 + .5 * np.sin(np.pi * (.28 + .62 * u))))
LB = []
for p, a, s in BU: m = letak(p, rz=a, s=s); LB += [m, np.diag([-1., 1, 1, 1]) @ m]
M.t('bulu', bulu, ((-18, -141, -4), (18, 12, 22)), .7, 5200, 'Cat', di=LB); M.t('bulu_e', lambda x, y, z: smax(np.minimum(np.abs(x) - 1.5 - .006 * (y + 138), np.abs(np.abs(x) - lengkung([(-10, 6), (10, 12), (60, 16.5), (105, 14), (128, 8), (138, 1)])(-y)) - 1.7), smax(bulu(x, y, z) - .5, -(y + 139), .3), .3), ((-19, -142, -5), (19, 12, 23)), .6, 7000, 'Emas', di=LB)
# bulu ekor
LE = []
for i, a in enumerate((-20, -7, 7, 20)): LE.append(letak((np.sign(a) * (24 if abs(a) < 10 else 78), -262, 12 if abs(a) < 10 else 8), rz=a, s=.92 if abs(a) < 10 else .82))
M.t('ekor', bulu, ((-18, -141, -4), (18, 12, 22)), .7, 5200, 'Nila', di=LE); M.t('ekor_e', M.P['bulu_e'][0], ((-19, -142, -5), (19, 12, 23)), .6, 7000, 'Emas', di=LE)
# enjin: muncung berfaset, cincin emas, bara
DZ = [letak((0, -262, NZ[0][1]))] + dua((NZ[1][0], -260, NZ[1][1]), s=.8)
def muncung(x, y, z): r = np.sqrt(x * x + z * z); g = kutub(x, z, 18); R = lengkung([(-58, 18.5), (-30, 22), (0, 25), (20, 25)])(y); return smax(smax(g[0] - R, R - 2.6 - r, .6), np.maximum(y - 18, -58 - y - 3 * np.cos(9 * np.arctan2(z, x)) ** 2), .8)
M.t('muncung', lambda x, y, z: garis(muncung(x, y, z), kutub(x, z, 18, np.pi / 18)[1], .4, 1), ((-28, -64, -28), (28, 20, 28)), .7, 40000, 'Titan', di=DZ); M.t('mun_e', lambda x, y, z: np.sqrt((np.sqrt(x * x + z * z) - 25.4) ** 2 + ((y + 4) * .5) ** 2) - 1.6, ((-29, -10, -29), (29, 3, 29)), .7, 16000, 'Emas', di=DZ); M.t('mun_e2', lambda x, y, z: smax(np.sqrt(x * x + z * z) - lengkung([(-46, 1), (-30, 8), (-8, 13), (6, 13)])(y), np.maximum(y - 6, -46 - y), 1), ((-14, -48, -14), (14, 8, 14)), .7, 9000, 'Emas', di=DZ); M.t('bara', lambda x, y, z: tiub(x, z, y + 14, 21, 12, 1.2, .5), ((-22, -17, -22), (22, -11, 22)), .7, 9000, 'Bara', di=DZ)
# sirip menegak melengkung
st = [((92 + 40 * u + 16 * u * u, -190 - 96 * u - 10 * u * u, 12 + 92 * u), 100 - 66 * u, 0, (1, 0, -.42 - .2 * u)) for u in np.linspace(0, 1, 9)]; v, t, n = sayap(st, tebal=.075, lengkok=0.); M.jaring('sirip', v, t, n, 'Cat', di=dua()); v, t, n = sayap([((x, y + .9, z), c * .10, p, q) for (x, y, z), c, p, q in st], tebal=.9, lengkok=0.); M.jaring('sirip_e', v, t, n, 'Emas', di=dua()); v, t, n = sayap([((x, y - c * .93, z), c * .10, p, q) for (x, y, z), c, p, q in st], tebal=.5, lengkok=0.); M.jaring('sirip_l', v, t, n, 'LEDMerah', di=dua())
# tatahan emas: garis pinggir sayap, garis badan, corak khatam di belakang mahkota
def tepi(u, x0, x1, n=150): a = np.linspace(x0, x1, n); return a, ID(a.astype(F)).astype(float) * (1 - u) + IB(a.astype(F)).astype(float) * u
tp = np.r_[np.linspace(.15, 1, 12), np.ones(126), np.linspace(1, .15, 12)]
for q, (u, x0, w) in enumerate(((.045, 12, 2.7), (.088, 30, .9))): pita_atas(M, f'tatah{q}', pejal, *tepi(u, x0, 366), w * tp)
yy = np.linspace(-232, 176, 150); pita_atas(M, 'tatah2', pejal, 46 - .035 * (yy - 60) + 14 * np.clip((60 - yy) / 300, 0, 1), yy, 1.5 * tp)
def pola(x, y, z): return smax(khatam(x, y + 128, 15.4, .85), smax(np.abs(x) - 31 , np.abs(y + 128) - 100.2, .2), .2)
M.t('khatam', inlay(pejal, lambda x, y, z: smax(pola(x, y, z), 6 - z, .5), 1.2, 1.4), ((-33, -230, 6), (33, -26, 72)), .62, 170000, 'Emas'); M.t('khatam_n', inlay(pejal, lambda x, y, z: smax(petak(x, y + 128, (33.5, 102.8), 3), 6 - z, .5), .7, 1.6), ((-35, -233, 6), (35, -23, 72)), .9, 30000, 'Nila'); M.t('khatam_r', inlay(pejal, lambda x, y, z: smax(np.abs(petak(x, y + 128, (33.5, 102.8), 3)) - 1.5, 6 - z, .5), 1.0, 1.0), ((-36, -234, 6), (36, -22, 72)), .8, 30000, 'Emas')
# sayap dalam berlapis nila, dipisahkan garis emas
def lap(x, y, z): a = np.abs(x); u = pejal.u(x, y); return smax(np.abs(u - .20) - .085, np.maximum(100 - a, a - 352), .02)
M.t('nila', inlay(pejal, lambda x, y, z: lap(x, y, z) * 120, .7, 1.8), ((-356, -240, -14), (356, 140, 60)), 1.3, 90000, 'Nila'); 
xa = np.linspace(101, 351, 130); yk = lambda u, a: ID(a.astype(F)).astype(float) * (1 - u) + IB(a.astype(F)).astype(float) * u; ua, ub = np.linspace(.115, .285, 24), np.linspace(.285, .115, 24)
gx = np.r_[xa, np.full(24, 351.), xa[::-1], np.full(24, 101.)]; gu = np.r_[np.full(130, .115), ua, np.full(130, .285), ub]; pita_atas(M, 'nila_e', pejal, gx, yk(gu, gx), 1.3, 1.5)
# muncung hidung bersalut emas
M.t('hidung', inlay(pejal, lambda x, y, z: 372 + .9 * np.abs(z) - y, .8, 2.5), ((-22, 366, -26), (22, 406, 30)), .7, 16000, 'Emas'); M.t('hidung2', inlay(pejal, lambda x, y, z: np.abs(362 + .9 * np.abs(z) - y) - 1.4, .8, 1.5), ((-24, 352, -26), (24, 402, 30)), .7, 12000, 'Emas')
# mahkota berpermata di puncak badan
ZP = 60.5; CP = [letak((0, 16, ZP - 2.))]
def mahk(x, y, z):
    r = np.sqrt(x * x + y * y); d = smax(np.abs(r - 15.5) - 1.5, np.abs(z - 2.4) - 2.8, .8); g = kutub(x, y, 8); R = 15.5 + .10 * z + 1.6 * np.sin(np.clip(z / 17, 0, 1) * 2.4); p = smax(smax(np.abs(g[1]) - 4.6 * np.clip(1 - (z - 3) / 15, .03, 1) ** .8, np.abs(g[0] - R) - .9, .4), np.maximum(z - 18, 2 - z), .4); d = smin(d, p, 1.2); d = np.minimum(d, np.sqrt((g[0] - 15.5 - 1.8 - .9) ** 2 + g[1] ** 2 + (z - 19) ** 2) - 1.5); h = kutub(x, y, 8, np.pi / 8); q = smax(smax(np.abs(h[1]) - 2.6 * np.clip(1 - (z - 3) / 8, .03, 1), np.abs(h[0] - 15.7) - .8, .3), np.maximum(z - 11, 2 - z), .3); d = np.minimum(d, q); return np.minimum(d, np.minimum(np.sqrt((r - 17) ** 2 + (z - .3) ** 2), np.sqrt((r - 17) ** 2 + (z - 4.6) ** 2)) - .75)
M.t('mahkota', mahk, ((-22, -22, -2), (22, 22, 22)), .32, 90000, 'Emas', di=CP)
def berlian(x, y, z, R=11.5):
    d = np.maximum(z - .52 * R, -1.25 * R - z)
    for n, k, h, f in ((8, .62, 1., 0), (16, .95, 1.005, np.pi / 16), (8, .35, .87, np.pi / 8)): g = kutub(x, y, n, f)[0]; d = np.maximum(d, (g + z * k - R * h) / np.sqrt(1 + k * k))
    for n, k, f in ((8, .80, 0), (16, .74, np.pi / 16)): g = kutub(x, y, n, f)[0]; d = np.maximum(d, (g - z * k - R * 1.0) / np.sqrt(1 + k * k))
    return d
M.t('permata', berlian, ((-13, -13, -15), (13, 13, 7)), .3, 6000, 'Permata', di=[letak((0, 16, ZP + 15.5))]); M.t('permata_k', lambda x, y, z: berlian(x, y, z, 1.5), ((-1.7, -1.7, -2.2), (1.7, 1.7, 1.1)), .08, 500, 'Permata', di=[letak((16.9 * np.cos(np.radians(a)), 16 + 16.9 * np.sin(np.radians(a)), ZP + .5), rz=a, ry=90) for a in np.arange(22.5, 360, 45)])
# tingkap bercahaya sepanjang dek penumpang, jalur bawah
yy = np.arange(-150, 250, 7.6); P = [(130, y, 8 - .028 * (y - 100) + 34 + j * 7) for j in (0, 1) for y in yy]; M.nt = tampal(M, 'tingkap', pejal, P, (-1, 0, -.38), (0, 1, 0), (2.9, 1.25), 'Tingkap', had=lambda Q: (Q[:, 0] > 14) & (Q[:, 2] > 6) & (Q[:, 0] < 74))
xb = np.linspace(96, 368, 160); pita(M, 'bilahd', np.stack([xb, ID(xb.astype(F)) - 1.2, BT(xb.astype(F)) + .3], 1), np.tile([.5, .85, 0], (160, 1)), 1.3, 1.3, 'LED')
# kaki pendaratan beroda dan turet kamera
def kaki(x, y, z): return np.minimum(smin(kapsul(x, y, z, (0, 8, 20), (0, 0, -20), 4.2), kapsul(x, y, z, (0, -16, 16), (0, -1, -14), 2.4), 3), silinder(y, z + 22, x, 3.4, 15, 1))
DK = [letak((0, 150, -40), s=.8)] + dua((66, -128, -30)); M.t('kaki', kaki, ((-17, -20, -28), (17, 14, 26)), .7, 9000, 'Titan', di=DK); M.t('roda', lambda x, y, z: silinder(np.abs(y) * 0 + y, z + 22, np.abs(np.abs(x) - 9) - 0, 10.5, 4, 2), ((-15, -12, -34), (15, 12, -10)), .7, 9000, 'Getah', di=DK); M.t('rim_r', lambda x, y, z: silinder(y, z + 22, np.abs(x) - 9, 6.4, 4.7, .8), ((-15, -8, -30), (15, 8, -14)), .6, 6000, 'Emas', di=DK)
turet(M, .32)
for i, (n, (px, py, pz, R), a) in enumerate((('HKa', KP[0], 1), ('BKa', KP[1], -1))): M.motor(n, (px, py, pz - 2), R / 140, R - 1.5, a, z=3, hab=False); M.motor(n[0] + 'Ki', (-px, py, pz - 2), R / 140, R - 1.5, -a, z=3, hab=False)
bl, hj = bilah(60.5, 8, 15, 13, 0, piuh=1.4, tebal=.8, sapu=1.2, nr=30, nc=18); M.jaring('bilah', *bl, 'Bilah', 'Motor:HKa,HKi'); M.jaring('hujung', *hj, 'Emas', 'Motor:HKa,HKi'); bl, hj = bilah(36.5, 5, 9.5, 11, 0, piuh=1.4, tebal=.8, sapu=1.2, nr=26, nc=16); M.jaring('bilahb', *bl, 'Bilah', 'Motor:BKa,BKi'); M.jaring('hujungb', *hj, 'Emas', 'Motor:BKa,BKi')
for q in (1, -1): M.tulis(f't_n{q}', 'MAHKOTA', 14, (q * 150, -203, 24), (-q * .0 + 1, 0, 0), (0, 1, 0), medan=pejal, jarak=1.35)
M.tulis('t_gd', 'GENIUS DIGITAL', 6.4, (0, -246, 34), (1, 0, 0), (0, 1, 0), medan=pejal, jarak=1.3)
