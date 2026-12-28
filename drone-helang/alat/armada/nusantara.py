"""NUSANTARA: kapal istana terbang 420 m. Badan bujur tebal dengan muncung emas di hadapan, dua puluh lapan kipas dalam empat belas serombong, tiga tingkat kaca terang bergaya kapal layar mewah, taman dan kolam di dek hadapan, sayap besar, sirip ekor dan lima ekzos berapi. Diukir pada 1/485."""
from kit import *
import mahkota as mb
M = Model('nusantara', (0, 380, -66)); M.skala = 485.
rr = lambda x, y: np.sqrt(x * x + y * y)
A, BF, BR, PF, PR = 200., 500., 312., 1.42, 2.5
KS = lengkung([(-150, .30), (-138, .46), (-112, .64), (-80, .80), (-45, .925), (-10, .99), (10, 1), (34, .985), (46, .955)]); YS = lengkung([(-150, .34), (-112, .56), (-70, .76), (-30, .93), (0, 1), (46, .985)])  # susut lebar dan panjang ikut aras
def kulit(x, y, z): k, q = KS(z), YS(z); return bujur(x / k, y / q, A, BF, BR, 0., PF, PR) * np.minimum(k, q)
def lambung(x, y, z): return smax(kulit(x, y, z), np.maximum(z - 44, -148 - z), 5)
# serombong menyusur sisi: hadapan dibiar kosong untuk muncung
RI, RO, HD = 35.5, 49., 34.
_P, _N = bujur_t(A, BF, BR, 0., PF, PR, 1., 16.); _m = (_P[:, 0] > 0) & (_P[:, 1] < 212); _P, _N = _P[_m], _N[_m]; _o = np.argsort(-_P[:, 1]); _P, _N = _P[_o], _N[_o]; _L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(_P, axis=0), axis=1))]
KP = [(float(np.interp(i * 85.5, _L, _P[:, 0])), float(np.interp(i * 85.5, _L, _P[:, 1])), np.degrees(np.arctan2(np.interp(i * 85.5, _L, _N[:, 1]), np.interp(i * 85.5, _L, _N[:, 0])))) for i in range(7)]; NDK = len(KP)
def dk(x, y): a = np.abs(x); d = 1e9; return np.sqrt(np.minimum.reduce([(a - F(p)) ** 2 + (y - F(q)) ** 2 for p, q, _ in KP]))
T1, T2, T3, T4 = (108, 288, 222, -22), (86, 226, 196, -44), (64, 164, 160, -66), (44, 104, 116, -86); TZ = [(T1, 44, 72), (T2, 72, 98), (T3, 98, 122), (T4, 122, 142)]
o_ = lambda x, y, T, k=0.: bujur(x, y, T[0], T[1], T[2], T[3], 1.5, 2.6) - k
TM = (146, 392, 228, 0.); tmn = lambda x, y: smax(bujur(x, y, *TM, 1.7, 2.4), -o_(x, y, T1, 7), 2)  # jalur taman keliling istana
def badan(x, y, z):
    q = dk(x, y); d = lambung(x, y, z); d = smin(d, smax(np.abs(q - (RI + RO) / 2) - (RO - RI) / 2 - 3.6 * np.clip(1 - (z / HD) ** 2, 0, 1) * (q > 42), np.abs(z) - HD, 7), 10); d = tolak(d, q - RI - 3.5 * np.clip((np.abs(z) - 21) / 13, 0, 1) ** 2, 1.4); d = tolak(d, smax(tmn(x, y), 32 - z, 2), 1.4)
    for z0 in (-22, -56, -92, -120): d = garis(d, smax(np.abs(z - z0), -kulit(x, y, z) - 20, 1), .8, 1.5)
    for y0 in (300, 240, -280): d = garis(d, smax(np.abs(y - y0), z - 8, 1), .8, 1.5)
    return d
M.t('badan', badan, ((-280, -326, -152), (280, 504, 48)), 1.4, 640000, 'Cat')
LD = [letak((p, q, 0), rz=r) for p, q, r in KP]; LD = LD + [np.diag([-1., 1, 1, 1]) @ m for m in LD]
for i, z in enumerate((HD - .6, -HD + .6)): gelung(M, f'bibir{i}', bulatan(RI + 7.4, z, 90)[0], np.tile([0., 0, 1], (90, 1)), 3.8, 2, 'Emas', di=LD)
for i, z in enumerate((24, -24)): gelung(M, f'cahaya{i}', *[(p, -n) for p, n in [bulatan(RI + .5, z, 80)]][0], 1.6, 1.3, 'LEDPusar', di=LD)
M.t('kisi', lambda x, y, z: smin(smax(smax(np.abs(kutub(x, y, 8)[1]) - 1.2, np.abs(z) - 4, 1), rr(x, y) - RI - 2, .5), silinder(x, y, z, 7.5, 9, 3), 3), ((-RI - 4, -RI - 4, -11), (RI + 4, RI + 4, 11)), .75, 12000, 'Emas', di=LD)
for i, (p, q, _) in enumerate(KP):
    for n, z, s in (('A', 13, 1), ('B', -17, -1)):
        for sis, c in (('Ka', 1), ('Ki', -1)): M.motor(f'{n}{i}{sis}', (c * p, q, z), .22, RI - 1.1, s * c * (1 if i % 2 else -1), z=1.2, hab=False)
bl, hj = bilah(RI - 1.1, 5, 10, 11, 0, piuh=1.4, tebal=.85, sapu=1.2, nr=22, nc=14); M.jaring('bilah', *bl, 'Bilah', 'Motor'); M.jaring('hujung', *hj, 'Emas', 'Motor')
# sabuk nila berkisi berlian pada dinding luar serombong
RL = RO + 4.; ds = lambda x, y, z: rr(x, y) - RL + 3.6 * (z / HD) ** 2
def kisi_b(u, v, j, w): a, b = (u + v) * F(.70711), (u - v) * F(.70711); return np.minimum(np.abs(a - j * np.round(a / j)), np.abs(b - j * np.round(b / j))) - w  # jalinan berlian
M.t('sabuk', lambda x, y, z: smax(smax(np.abs(ds(x, y, z)) - .9, np.abs(z) - 8, .4), -x - 8, .4), ((-14, -57, -10), (57, 57, 10)), .8, 7000, 'Nila', di=LD); M.t('sabuk_k', lambda x, y, z: smax(np.abs(ds(x, y, z)) - 1.6, np.maximum(np.minimum(np.abs(np.abs(z) - 8) - .9, np.maximum(kisi_b(np.arctan2(y, x) * F(RL), z, 8., .5), np.abs(z) - 8)), -x - 8), .3), ((-14, -58, -11), (58, 58, 11)), .65, 20000, 'Emas', di=LD)
def ikat(n): M.J[n] = M.J[n][:5] + (LD,)
for i, z in enumerate((12.6, -12.6)): t = np.linspace(-1.7, 1.7, 54); N = np.stack([np.cos(t), np.sin(t), 0 * t], 1); pita(M, f'sabuk_l{i}', N * (RL - 3.6 * (z / HD) ** 2) + [0, 0, z], N, .95, 1.4, 'LEDPusar', cermin=False); ikat(f'sabuk_l{i}')
t = np.arange(-1.5, 1.51, 3.3 / RL); P = np.concatenate([np.c_[np.cos(t) * 80, np.sin(t) * 80, np.full(len(t), z)] for z in (17.6, 22, -17.6, -22)]); D = np.concatenate([np.c_[-np.cos(t), -np.sin(t), 0 * t]] * 4); tampal(M, 'tk_s', lambda x, y, z: smax(rr(x, y) - RL + .5 + 3.6 * (z / HD) ** 2, np.abs(z) - HD, 1), P, D, (0, 0, 1), (1.3, .95), 'Tingkap', cermin=False, angkat=.9); ikat('tk_s')
# garis keliling lambung: emas, nila, cahaya
def kel(z, jr=6., luar=0.): k, q = float(KS(np.array(z, F))), float(YS(np.array(z, F))); P, N = bujur_t(A * k, BF * q, BR * q, 0., PF, PR, jr, luar); return tiga(P, N, z)
for i, (z, w, h, b) in enumerate(((31.5, 1.7, 2.2, 'Emas'), (43, 1.1, 2.0, 'LEDPusar'), (-36, 2.0, 2.0, 'Emas'), (-41, 1.0, 1.7, 'LEDPusar'), (-74, 1.8, 2, 'Emas'), (-78.5, 1.0, 1.7, 'LEDPusar'), (-106, 1.8, 2, 'Emas'), (-110, 1.0, 1.7, 'LEDPusar'), (-134, 2.2, 2, 'LEDPusar'))): gelung(M, f'kel{i}', *kel(z), w, h, b)
Pt, Nt = [], []
for z in (27, 21, 15, 9, 3, -3, -9, -15, -28, -47, -53, -62, -68, -85, -91, -98, -115, -121): p, n = kel(z, 4.4, 26.); Pt.append(p); Nt.append(-n)
M.nt = tampal(M, 'tingkap', badan, np.concatenate(Pt), np.concatenate(Nt), (0, 0, 1), (1.15, 1.2), 'Tingkap', cermin=False, angkat=.5, jauh=60., had=lambda Q: (dk(Q[:, 0], Q[:, 1]) > RO + 8) & ((petak(Q[:, 1] - 400, Q[:, 2] - 2, (76, 24), 4) > 0) | (Q[:, 1] < 200)) & ((np.abs(Q[:, 1] - 262) > 62) | (np.abs(Q[:, 2] - 13) > 11)))
M.t('pinggang', lambda x, y, z: smax(smax(kulit(x, y, z) - 1.2, -kulit(x, y, z) - 2.5, .4), np.abs(z - 37) - 4.6, .4), ((-206, -320, 30), (206, 504, 44)), 1.05, 60000, 'Nila')
# muncung emas dan jalur cahaya haluan
def haluan(x, y, z, a, b): d = kulit(x, y, z); return smax(d - a, -d - b, .4)
M.t('haluan', lambda x, y, z: smax(smax(haluan(x, y, z, 1.5, 4), np.maximum(np.minimum(np.abs(x) - 4.5, 466 + .25 * np.abs(z) - y), 150 - y), .6), z - 43, .5), ((-84, 100, -156), (84, 506, 46)), 1.1, 50000, 'Emas'); M.t('haluan_l', lambda x, y, z: smax(haluan(x, y, z, 2.5, 2), np.maximum(np.abs(x) - 1.4, 200 - y), .4), ((-5, 190, -150), (5, 510, 46)), .8, 9000, 'LEDPusar')
M.t('permata', mb.berlian, ((-13, -13, -15), (13, 13, 7)), .35, 5000, 'Permata', di=[letak((0, 452, 58), s=1.1)]); M.t('tapak_p', lambda x, y, z: np.minimum(smax(np.abs(kutub(x, y, 6)[1]) - 1.6 , np.maximum(np.abs(rr(x, y) - 7 - .32 * (z + 6)) - 1.2, np.abs(z - 2) - 12), .5), silinder(x, y, z + 9, 13, 3, 1)), ((-16, -16, -13), (16, 16, 16)), .45, 9000, 'Emas', di=[letak((0, 452, 52))])
# dek hadapan: taman, laluan dan kolam renang mewah
ZR = 32.6; rg_ = lambda x, y, z, f, t0, t1: smax(np.maximum(f, tmn(x, y) + .8), np.maximum(z - ZR - t1, ZR + t0 - z), .3); KT = ((-150, -232, 28), (150, 396, 38))
kl = lambda x, y: np.minimum(petak(x, y - 312, (19, 30), 17), petak(np.abs(x) - 118 + .0011 * (y - 40) ** 2, y - 40, (5.5, 60), 5)); jl = lambda x, y: np.minimum(np.abs(kl(x, y) - 5) - 1.5, np.minimum(np.abs(x) - 2.2, np.abs(y - 58 * np.round(y / 58)) - 1.4) + 60 * (kl(x, y) < 5))
M.t('taman', lambda x, y, z: rg_(x, y, z, tmn(x, y), -1.6, .4), KT, 1.3, 30000, 'Hijau'); M.t('jalan', lambda x, y, z: rg_(x, y, z, jl(x, y), -.4, 1.1), KT, .9, 60000, 'Mutiara'); M.t('kolam', lambda x, y, z: rg_(x, y, z, kl(x, y), -.4, 1.4), KT, .9, 20000, 'Air'); M.t('kolam_e', lambda x, y, z: rg_(x, y, z, np.abs(kl(x, y)) - .9, -.4, 2.2), KT, .75, 30000, 'Emas')
rg = np.random.default_rng(7); PK = []
while len(PK) < 420:
    x, y = np.float32(rg.uniform(-148, 148)), np.float32(rg.uniform(-226, 388))
    if tmn(x, y) > -4 or jl(x, y) < 1.8 or kl(x, y) < 7: continue
    PK.append(letak((x, y, ZR), rz=rg.uniform(0, 360), s=rg.uniform(.7, 1.5)))
def pokok(x, y, z): d = np.minimum(np.minimum(bola(x, y, (z - 4.2) * 1.05, 2.5), bola(x - 1.2, y + .6, z - 3.2, 1.7)), bola(x + 1.1, y - .9, z - 3.4, 1.8)); return np.minimum(d + .22 * np.sin(x * 3.1) * np.sin(y * 3.3) * np.sin(z * 2.9), kapsul(x, y, z, (0, 0, -1), (0, 0, 3), .4))
M.t('pokok', pokok, ((-4, -4, -1.5), (4, 4, 8)), .4, 320, 'Hijau', di=PK)
P, N = bujur_t(*TM, 1.7, 2.4, 6.); gelung(M, 'tebing', np.c_[P, np.full(len(P), 45.)], np.tile([0., 0, 1], (len(P), 1)), 1.7, 1.6)
# tiga tingkat kaca terang berbumbung melayang, condong ke belakang seperti kapal layar mewah
def tgk(x, y, z):
    d = 1e9
    for T, z0, z1 in TZ: r = .44 * (z - z0) * (y > T[3]); d = np.minimum(d, smax(o_(x, y, T) + r * .5, np.maximum(z - z1, z0 - 1 - z), 1.4)); d = np.minimum(d, smax(o_(x, y, T, 7), np.abs(z - z1 + 2.2) - 2.6, 2.4))
    T, zz = T4, 144.; return np.minimum(d, smax(o_(x, y, T, 7) + 34 * np.clip((z - 141) / 20, 0, 1.2) ** 1.6, np.maximum(139 - z, z - 161), 3))
M.t('istana', tgk, ((-120, -258, 40), (120, 290, 164)), 1.15, 220000, 'Mutiara')
for i, (T, z0, z1) in enumerate(TZ):
    zt = (z0 + z1 - 5) / 2; h = (z1 - z0) / 2 - 3.4; M.t(f'kaca{i}', lambda x, y, z, T=T, z0=z0, zt=zt, h=h: smax(np.abs(o_(x, y, T) + .22 * (z - z0) * (y > T[3])) - 1.0, np.abs(z - zt) - h, .3), ((-112, -250, z0), (112, 270, z1)), 1.2, 50000, 'KacaHitam')
    P, N = bujur_t(*T, 1.5, 2.6, 4.7, 18.); zs = np.arange(zt - h + 2.8, zt + h - 1.5, 5.2); tampal(M, f'tk_i{i}', lambda x, y, z, T=T, z0=z0: o_(x, y, T) + .22 * (z - z0) * (y > T[3]) - 1.0, np.concatenate([np.c_[P, np.full(len(P), q)] for q in zs]), np.concatenate([np.c_[-N, 0 * N[:, 0]]] * len(zs)), (0, 0, 1), (2.05, 2.0), 'Tingkap', gelap=.10, cermin=False, angkat=.35)
    gelung(M, f'ist_e{i}', *tiga(*bujur_t(*T, 1.5, 2.6, 6., 7.2), z1 - 2.2), 1.3, 1.6); gelung(M, f'ist_l{i}', *tiga(*bujur_t(*T, 1.5, 2.6, 6., 5.4), z1 - 5.4), .8, 1.2, 'LEDPusar')
# bumbung nila tirus dan gerbang emas melengkung (gaya radar kapal mewah)
M.t('bumbung', lambda x, y, z: smax(o_(x, y, T4, 7.9) + 34 * np.clip((z - 141) / 20, 0, 1.2) ** 1.6, np.maximum(144.5 - z, z - 162), 1), ((-56, -214, 142), (56, 30, 164)), .9, 20000, 'Nila')
st = [((62 * np.cos(u), -150 - 52 * np.sin(u), 126 + 66 * np.sin(u)), 30 + 22 * np.sin(u), 0, (np.cos(u), 0, np.sin(u))) for u in np.linspace(0, np.pi, 25)]; v, t, n = sayap(st, tebal=.17, lengkok=0.); M.jaring('gerbang', v, t, n, 'Emas'); v, t, n = sayap([((x * 1.0, y - c * .96, z), c * .09, p, q) for (x, y, z), c, p, q in st], tebal=1.2, lengkok=0.); M.jaring('gerbang_l', v, t, n, 'LEDPusar')
# sayap utama, sayap kecil hadapan, sirip ekor berkembar
sayap_mewah(M, 'sayap', lenggok((236, 74, -6), (404, -168, 10), 268, 112, sapu=54, hujung=(66, 24)), .12); sayap_mewah(M, 'kanard', lenggok((92, 372, -24), (246, 262, -12), 132, 48, sapu=24, hujung=(22, 9)), .11); sayap_mewah(M, 'sirip', lenggok((104, -168, 40), (160, -302, 178), 156, 70, sapu=18, tegak=(1, 0, -.40)), .10, lampu='LEDMerah')
ekzos(M, [letak((0, -318, -20), s=1.25)] + dua((62, -312, -22), s=1.05) + dua((114, -296, -22), s=.78), 7.)
M.t('suar', lambda x, y, z: bola(x, y, z, 2.6), ((-4, -4, -4), (4, 4, 4)), .5, 400, 'LEDMerah', di=dua((430, -281, 78)))
turet(M, .3)
p, n = kel(13, 2.); i = np.argmin(np.abs(p[:, 1] - 262) + 1e3 * (p[:, 0] < 0)); p, n = p[i], n[i]
for q in (1, -1): M.tulis(f't_n{q}', 'NUSANTARA', 17, (q * (p[0] + n[0] * 3), p[1] + n[1] * 3, 13), (-n[1], q * n[0], 0), (0, 0, 1), medan=lambda x, y, z: smax(kulit(x, y, z) - .5, np.abs(z) - 40, 1), jarak=1.35)
# ruang tamu haluan: kaca panorama di kiri kanan muncung
def muka(x, y, z): return smax(petak(y - 400, z - 2 + .06 * (y - 400), (70, 17), 15), 12 - np.abs(x), 3)
M.t('muka', lambda x, y, z: smax(haluan(x, y, z, .9, 3), muka(x, y, z), .6), ((-110, 325, -26), (110, 480, 30)), 1.0, 30000, 'KacaHitam'); M.t('muka_e', lambda x, y, z: smax(haluan(x, y, z, 2., 3), np.minimum(np.abs(muka(x, y, z)) - 1.6, np.maximum(np.minimum(np.abs(y - 16 * np.round(y / 16)) - .8, np.abs(z - 2 + .06 * (y - 400)) - .8), muka(x, y, z))), .6), ((-110, 325, -28), (110, 480, 32)), .8, 80000, 'Emas')
yy, zz = np.meshgrid(np.arange(336, 470, 8.), [-7., 10.]); yy, zz = yy.ravel(), zz.ravel(); tampal(M, 'muka_l', kulit, np.stack([0 * yy + 200, yy, zz - .06 * (yy - 400)], 1), (-1, 0, 0), (0, 1, 0), (3.1, 6), 'Tingkap', angkat=1.2, gelap=.1, had=lambda Q: muka(*Q.T) < -5)
