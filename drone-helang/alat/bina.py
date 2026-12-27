"""Bina semua jejaring drone -> _binaan/*.npz. Guna: python3 bina.py [nama ...]"""
import sys, os, time, numpy as np
from multiprocessing import Pool
import bentuk as b
from sdf import *
from functools import partial
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_binaan'); os.makedirs(K, exist_ok=True)
BAD = ((-92, -178, -44), (92, 180, 56)); G3 = ((-54, -52, -34), (54, 36, 54))
def lg(R, x0=20): return ((-268, 55 if R is b.AH else -245, -8), (268, 245 if R is b.AH else -55, 44))
MM = ((-24, -24, -1), (24, 24, 35)); KA = [((200, 188, -134), (276, 250, 26)), ((200, -250, -134), (276, -188, 26))]
def kiri(f): return lambda x, y, z: smax(f(x, y, z), x, .01)
def kk(f): return f
# nama: (fungsi, kotak, voksel, segi tiga, bahan, nod)
P = {
 'cangkerang': (b.cangkerang, BAD, .62, 150000, 'Cat', 'Badan'),
 'bateri': (b.bateri, ((-50, -176, -32), (50, -80, 40)), .5, 50000, 'CatGelap', 'Badan'),
 'selak': (b.selak, ((-62, -136, -4), (62, -100, 12)), .4, 9000, 'Emas', 'Badan'),
 'bawah': (b.bawah, ((-92, -110, -46), (92, 150, 6)), .62, 90000, 'Karbon', 'Badan'),
 'teras': (b.teras, BAD, 1.0, 40000, 'Gelap', 'Badan'),
 'kanopi': (b.kanopi, ((-34, -92, 14), (34, 134, 56)), .6, 26000, 'KacaHitam', 'Badan'),
 'bingkai': (b.bingkai, ((-34, -92, 12), (34, 134, 54)), .4, 30000, 'Emas', 'Badan'),
 'visor': (b.visor, ((-56, 118, -14), (56, 180, 22)), .42, 30000, 'KacaHitam', 'Badan'),
 'cincin_mata': (b.cincin_mata, ((-44, 146, -6), (44, 180, 16)), .3, 9000, 'Emas', 'Badan'),
 'dasar_mata': (b.dasar_mata, ((-44, 140, -6), (44, 176, 16)), .4, 4000, 'Gelap', 'Badan'),
 'kaca_mata': (b.kaca_mata, ((-44, 146, -6), (44, 180, 16)), .35, 5000, 'LensaDalam', 'Badan'),
 'jalur_led': (b.jalur_led, ((-46, -76, 20), (46, 118, 52)), .4, 14000, 'LED', 'Badan'),
 'gril': (b.gril, ((-54, -52, -10), (54, 40, 18)), .4, 40000, 'Gelap', 'Badan'),
 'bibir_liang': (b.bibir_liang, ((-66, -54, -12), (66, 42, 20)), .36, 16000, 'Emas', 'Badan'),
 'gril_bawah': (b.gril_bawah, ((-34, -56, -34), (34, 16, -29)), .4, 30000, 'Gelap', 'Badan'),
 'lengan_h': (partial(b.lengan, b.AH, muka=1), lg(b.AH), .6, 26000, 'Karbon', 'Badan'),
 'lengan_b': (partial(b.lengan, b.AB_, muka=0), lg(b.AB_), .6, 26000, 'Karbon', 'Badan'),
 'led_lengan_h': (partial(b.led_lengan, b.AH), lg(b.AH), .4, 5000, 'LED', 'Badan'),
 'led_lengan_b': (partial(b.led_lengan, b.AB_), lg(b.AB_), .4, 5000, 'LED', 'Badan'),
 'kolar_h': (partial(b.kolar, b.AH), lg(b.AH), .45, 12000, 'Emas', 'Badan'),
 'kolar_b': (partial(b.kolar, b.AB_), lg(b.AB_), .45, 12000, 'Emas', 'Badan'),
 'knuckle_h': (partial(b.knuckle, b.AH), ((-92, 55, -16), (92, 120, 28)), .45, 26000, 'Titan', 'Badan'),
 'knuckle_b': (partial(b.knuckle, b.AB_), ((-92, -120, -16), (92, -55, 28)), .45, 26000, 'Titan', 'Badan'),
 'pelekap': (b.pelekap, ((-262, -240, 8), (262, 240, 40)), .6, 60000, 'Cat', 'Badan'),
 'cincin_motor': (b.cincin_motor, ((-262, -240, 36), (262, 240, 42)), .45, 12000, 'Emas', 'Badan'),
 'kaki': (b.kaki, KA, .6, 44000, 'Karbon', 'Badan'),
 'led_kaki_h': (partial(b.led_kaki, i=0), KA[:1], .4, 1500, 'LED', 'Badan'),
 'led_kaki_b': (partial(b.led_kaki, i=1), KA[1:], .4, 1500, 'LEDMerah', 'Badan'),
 'tapak': (b.tapak, KA, .45, 12000, 'Getah', 'Badan'),
 'butang': (b.butang, ((-9, -157, 16), (9, -139, 36)), .3, 5000, 'Titan', 'Badan'),
 'led_bateri': (b.led_bateri, ((-18, -170, 18), (18, -128, 40)), .3, 2400, 'LED', 'Badan'),
 'antena': (b.antena, ((-10, -82, 42), (10, -62, 53)), .35, 4000, 'Titan', 'Badan'),
 'suar': (b.suar, ((-9, -81, 49), (9, -63, 56)), .35, 2400, 'LEDMerah', 'Badan'),
 'sensor_bawah': (b.sensor_bawah, ((-24, 36, -42), (24, 84, -30)), .32, 14000, 'Titan', 'Badan'),
 'kaca_bawah': (b.kaca_bawah, ((-24, 36, -42), (24, 84, -30)), .4, 4000, 'LensaDalam', 'Badan'),
 'lampu_bawah': (b.lampu_bawah, ((-7, 53, -38), (7, 67, -31)), .35, 2000, 'Lampu', 'Badan'),
 'loceng': (b.motor, MM, .32, 40000, 'Titan', 'Motor'), 'gelung': (b.gelung, MM, .32, 16000, 'Kuprum', 'MotorTetap'), 'stator': (b.stator, MM, .32, 12000, 'Gelap', 'MotorTetap'),
 'hab': (b.hab, ((-22, -11, 22), (22, 11, 34)), .3, 18000, 'Emas', 'Motor'), 'skru_hab': (b.skru_hab, ((-19, -4, 26), (19, 4, 31)), .22, 4000, 'Titan', 'Motor'),
 'g_plat': (b.g_plat, G3, .42, 12000, 'Titan', 'GimbalTetap'), 'g_getah': (b.g_getah, G3, .42, 9000, 'Getah', 'GimbalTetap'),
 'g_yaw': (b.g_yaw, G3, .42, 24000, 'Cat', 'GimbalYaw'), 'g_roll': (b.g_roll, ((-54, -52, -20), (54, 20, 20)), .42, 40000, 'Cat', 'GimbalRoll'), 'g_tutup': (b.g_tutup, ((-53, -14, -14), (53, 14, 14)), .35, 12000, 'Emas', 'GimbalRoll'),
 'g_kamera': (b.g_kamera, G3, .42, 60000, 'Cat', 'Kamera'), 'g_muka': (b.g_muka, ((-34, 10, -36), (34, 36, 36)), .4, 30000, 'KacaHitam', 'Kamera'),
 'g_laras0': (partial(b.g_laras, k=0), ((-19, 16, -31), (19, 40, 8)), .28, 50000, 'Gelap', 'Kamera'), 'g_laras1': (partial(b.g_laras, k=1), ((-27, 12, 4), (-3, 34, 28)), .28, 20000, 'Gelap', 'Kamera'), 'g_laras2': (partial(b.g_laras, k=2), ((3, 12, 4), (27, 34, 28)), .28, 20000, 'Gelap', 'Kamera'),
 'g_cincin': (b.g_cincin, ((-28, 26, -31), (28, 34, 28)), .3, 14000, 'Emas', 'Kamera'), 'g_elemen': (b.g_elemen, ((-28, 8, -31), (28, 34, 28)), .35, 9000, 'LensaDalam', 'Kamera'),
 'g_iris': (b.g_iris, ((-28, 12, -31), (28, 34, 28)), .35, 9000, 'Gelap', 'Kamera'), 'g_dasar': (b.g_dasar, ((-28, 8, -31), (28, 34, 28)), .5, 3000, 'Gelap', 'Kamera'),
 'g_kaca': (b.g_kaca, ((-28, 24, -31), (28, 36, 28)), .3, 14000, 'Kaca', 'Kamera'), 'g_sensor': (b.g_sensor, ((-32, 22, -26), (32, 28, -12)), .3, 3000, 'LensaDalam', 'Kamera'),
}
SASAR = dict(cangkerang=95000, bateri=34000, bawah=56000, teras=9000, kanopi=9000, bingkai=16000, visor=16000, gril=26000, bibir_liang=9000, gril_bawah=22000, pelekap=42000, kaki=30000, knuckle_h=16000, knuckle_b=16000, g_roll=26000, g_kamera=40000, g_muka=16000, g_laras0=26000, loceng=22000, gelung=10000, stator=5000, hab=10000, g_yaw=14000, g_kaca=6000, lengan_h=18000, lengan_b=18000, jalur_led=6000)
for q, w in SASAR.items(): P[q] = (*P[q][:3], w, *P[q][4:])
import dok; P.update(dok.P)
def bilah():  # bilah kipas: airfoil berpiuh, hujung melengkung ke belakang
    R0, R1, nr, nc = 13., 184., 90, 34; r = np.linspace(0, 1, nr); V = []
    kord = lengkung([(0, 11), (.08, 15), (.22, 27), (.4, 27.5), (.65, 21.5), (.85, 15.5), (.95, 11), (1, 4.5)]); piuh = lengkung([(0, 24), (.2, 22), (.5, 13), (.8, 8.5), (1, 6)]); sapu = lengkung([(0, 0), (.25, 2.5), (.6, 1.2), (.85, -4), (.95, -9), (1, -14)]); tebal = lengkung([(0, .42), (.1, .24), (.25, .125), (1, .085)])
    t = np.linspace(0, 2 * np.pi, nc, endpoint=False); c = (1 + np.cos(t)) / 2
    yt = 5 * (.2969 * np.sqrt(c) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4)
    for u in r:
        k, a, s, th = float(kord(u)), np.radians(float(piuh(u))), float(sapu(u)), float(tebal(u)); cam_ = .055 * np.sin(np.pi * c) * k
        X = (c - .35) * -k; Z = np.where(t < np.pi, 1, -1) * yt * th * k + cam_
        V.append(np.stack([np.full(nc, R0 + (R1 - R0) * u), X * np.cos(a) - Z * -np.sin(a) * 1 + s, -X * -np.sin(a) * -1 * -1 + Z * np.cos(a) + 27 + 3.5 * u ** 2], 1))
    V = np.concatenate(V); T = []
    for i in range(nr - 1):
        for j in range(nc): a, b_, c_, d = i * nc + j, i * nc + (j + 1) % nc, (i + 1) * nc + (j + 1) % nc, (i + 1) * nc + j; T += [(a, b_, c_), (a, c_, d)]
    for i, o in ((0, 1), (nr - 1, 0)): m = len(V); V = np.vstack([V, V[i * nc:(i + 1) * nc].mean(0)]); T += [((i * nc + j, i * nc + (j + 1) % nc, m) if not o else (i * nc + (j + 1) % nc, i * nc + j, m)) for j in range(nc)]
    T = np.array(T); n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    if (f * (V[T].mean(1) - V.mean(0)))[:, 2].sum() < 0: T = T[:, ::-1]; f = -f
    for i in range(3): np.add.at(n, T[:, i], f)
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
    for nama, pilih in (('bilah', lambda q: q < 168), ('hujung', lambda q: q >= 168)):
        q = V[T][:, :, 0].mean(1); t_ = T[pilih(q)]; Vv = np.vstack([V, V * [-1, -1, 1]]); np.savez(f'{K}/{nama}.npz', v=Vv, t=np.vstack([t_, t_ + len(V)]), n=np.vstack([n, n * [-1, -1, 1]]), bahan='Bilah' if nama == 'bilah' else 'Emas', nod='Motor')
def kerja(nama):
    f, kot, vx, sas, bahan, nod = P[nama]; t0 = time.time()
    try:
        if isinstance(kot, list):  # kotak kecil di sebelah kanan, dicermin ke kiri
            v = np.zeros((0, 3)); n = v; t = np.zeros((0, 3), int)
            for q in kot:
                a, c, d = jejaring(f, q, vx, sas / 2 / len(kot)); m = np.array([-1, 1, 1.]); k = len(v); t = np.vstack([t, c + k, c[:, ::-1] + k + len(a)]); v = np.vstack([v, a, a * m]); n = np.vstack([n, d, d * m])
        else: v, t, n = jejaring(f, kot, vx, sas)
    except Exception as e: return f'{nama}: GAGAL {type(e).__name__} {e}'
    np.savez(f'{K}/{nama}.npz', v=v, t=t, n=n, bahan=bahan, nod=nod); return f'{nama}: {len(t)} segi tiga, {time.time() - t0:.0f}s'
if __name__ == '__main__':
    bilah(); L = [q for q in P if not sys.argv[1:] or any(q.startswith(w) for w in sys.argv[1:])]
    with Pool(3) as p:
        for r in p.imap_unordered(kerja, L, chunksize=1): print(r, flush=True)
