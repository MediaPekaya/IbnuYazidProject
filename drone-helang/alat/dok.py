"""Dok pelancaran (pintu cengkerang dua belah) dan kokpit juruterbang."""
import numpy as np
from sdf import *
from functools import partial
def cem(x, y, wx, wy, c): a, b = np.abs(x), np.abs(y); return smax(smax(a - wx, b - wy, 6), (a + b) * .7071 - (wx + wy - c) * .7071, 10)
ZP = 400.
def badan(x, y, z):
    d = smax(cem(x, y, 470, 430, 60), np.abs(z - 215) - 165, 14); a, b = np.abs(x), np.abs(y)
    d = tolak(d, smax(petak(x, z - 215, (330, 118), 26), 424 - b, 3), 4)  # ceruk panel depan/belakang
    d = tolak(d, smax(petak(y, z - 215, (270, 118), 26), 464 - a, 3), 4)
    d = tolak(d, np.maximum(np.abs(z - 352) - 1.5, -(d + 4)), 1.5); return d
def panel(x, y, z):  # penutup servis pada ceruk
    a, b = np.abs(x), np.abs(y); d = 1e9
    for cx, w in ((-165, 152), (165, 152)): d = np.minimum(d, smax(petak(x - cx, z - 215, (w, 106), 20), np.abs(b - 424) - 5, 2.5))
    e = smax(petak(y, z - 215, (258, 106), 20), np.abs(a - 464) - 5, 2.5); d = np.minimum(d, e)
    for i in range(8): d = tolak(d, smax(petak(x + 165, z - 160 - i * 15.5, (118, 4.2), 4), 0 * y - 1 + 0 * b, 2), 2) if False else d
    k = z - 215 - 13 * np.round(np.clip((z - 215) / 13, -6, 6)); d = tolak(d, smax(petak(y, k, (205, 3.6), 3.4), 460 - a, 2), 2)
    k = z - 262 - 13 * np.round(np.clip((z - 262) / 13, -2, 2)); return tolak(d, smax(smax(petak(x + 165, k, (112, 3.6), 3.4), 420 - b, 2), y, 2), 2)
def kekisi(x, y, z): a, b = np.abs(x), np.abs(y); return np.minimum(smax(petak(y, z - 215, (240, 95), 4), np.abs(a - 455) - 2, 1), smax(petak(x + 165, z - 262, (130, 40), 4), np.abs(b - 415) - 2, 1))
def dek(x, y, z):
    d = smax(cem(x, y, 492, 452, 66), np.abs(z - 392) - 14, 7); d = tolak(d, smax(cem(x, y, 432, 402, 60), 398 - z, 3), 4); return d
def led_dek(x, y, z): return smax(np.abs(cem(x, y, 441, 411, 60)) - 2.2, np.abs(z - 403.5) - 2.6, 1.2)
def pad(x, y, z): return smax(cem(x, y, 430, 400, 59), np.abs(z - 396) - 5, 2)
def cincin(x, y, z):
    r = np.sqrt(x * x + y * y); d = np.minimum(np.abs(r - 300) - 4, np.abs(r - 318) - 1.2); d = np.maximum(d, -(np.abs(np.abs(x) - np.abs(y)) - 0)) if False else d
    a, b = np.abs(x), np.abs(y); h = np.minimum(np.maximum(np.abs(a - 72) - 13, b - 105), np.maximum(a - 72, b - 12)); return smax(np.minimum(d, h), np.abs(z - 401) - .9, .5)
def kaki(x, y, z): a, b = np.abs(x) - 350, np.abs(y) - 330; d = kotak(a, b, z - 27, (95, 70, 27), 8); k = a - 58 * np.round(np.clip(a / 58, -1, 1)); return tolak(d, petak(k, z - 28, (15, 17), 14), 2)
def luar_pintu(x, y, z): return smax(isi_pintu(x, y, z), 408 - z, 4)
def isi_pintu(x, y, z):  # tanpa tapak: bawah pintu terbuka supaya drone muat di dalam
    d = cem(x, y, 488 , 448, 64); s = (np.abs(x) - 488) * .94 + (z - 560) * .34; q = (np.abs(y) - 448) * .94 + (z - 600) * .34
    return smax(smax(d, s, 12), smax(q, z - 690 + .00007 * x * x, 16), 12)
def pintu(x, y, z):  # sebelah kanan (x>0)
    d = luar_pintu(x, y, z); e = smax(d, -(isi_pintu(x, y, z) + 13), 3); e = smax(e, 2.5 - x, 3); a = np.abs(y)
    e = tolak(e, np.maximum(np.abs(a - 300 - .35 * (z - 540)) - 1.4, -(d + 3.5)), 1.2)
    e = tolak(e, smax(smax(petak(y, z - 520, (150, 46), 20), 455 - x, 4), -(d + 6), 2), 4); return e
def pintu_hiasan(x, y, z): d = luar_pintu(x, y, z); return smax(smax(np.abs(petak(y, z - 520, (156, 52), 26)) - 1.7, 440 - x, 1), np.abs(d) - 1.6, .8)
def pintu_led(x, y, z): d = luar_pintu(x, y, z); return smax(smax(petak(y, z - 520, (105, 3.2), 3), 440 - x, 1), np.abs(d + 5.2) - 1.8, .6)
def pintu_dalam(x, y, z): d = isi_pintu(x, y, z) + 14.5; return smax(smax(smax(d, -(d + 5), 1), 9 - x, 2), 416 - z, 1)
def engsel(x, y, z): a, b = np.abs(x) - 497, np.abs(y) - 250; d = silinder(a, z - 404, b, 13, 46, 3); k = b - 23 * np.round(np.clip(b / 23, -1, 1)); return tolak(d, np.maximum(np.abs(np.abs(k) - 11.5) - .8, 12 - np.sqrt(a * a + (z - 404) ** 2)), .6)
def estop_t(x, y, z): return tolak(kotak(x - 392, y + 434, z - 300, (34, 9, 34), 6), silinder(x - 392, z - 300, y + 444, 26, 4, 1), 1)
def estop(x, y, z): return np.minimum(silinder(x - 392, z - 300, y + 446, 14, 14, 1), silinder(x - 392, z - 300, y + 458, 23, 7, 4))
def palam(x, y, z):
    d = 1e9
    for zz in (215, 160): d = np.minimum(d, smin(silinder(x - 392, z - zz, y + 445, 15, 16, 2), kapsul(x, y, z, (392, -458, zz), (396, -490, zz - 22), 8), 6))
    return d
def kabel(x, y, z):
    d = 1e9
    for k, zz in enumerate((215, 160)):
        p = [np.array((396, -490, zz - 20.)), np.array((400 + 14 * k, -510 - 10 * k, zz - 90.)), np.array((330 + 40 * k, -500 - 12 * k, 22.)), np.array((180 + 60 * k, -470., 9.)), np.array((120 + 30 * k, -300, 9.))]; q = [((1 - t) ** 4 * p[0] + 4 * (1 - t) ** 3 * t * p[1] + 6 * (1 - t) ** 2 * t ** 2 * p[2] + 4 * (1 - t) * t ** 3 * p[3] + t ** 4 * p[4]) for t in np.linspace(0, 1, 13)]
        for a, b in zip(q, q[1:]): d = np.minimum(d, kapsul(x, y, z, a, b, 7.5))
    return d
B_ = ((-505, -465, 40), (505, 465, 420)); PT = ((-2, -470, 400), (505, 470, 700))
# --- kokpit: mata di asalan, mm ---
def rt(x, y): return np.sqrt(x * x + (y + 120) ** 2), np.arctan2(x, y + 120)
SKR = []  # skrin: pusat, lebar
for th, w in ((-40, 118), (0, 165), (40, 118)): SKR.append((np.radians(th), w))
def rk(th): c = np.array([np.sin(th) * 690, np.cos(th) * 690 - 120, -305.]); f = np.array([np.sin(th), np.cos(th), 0]); a = np.radians(24); u = f * np.sin(a) + np.array([0, 0, 1.]) * np.cos(a); return Rangka(c, c + u, tuple(-(f * np.cos(a) - np.array([0, 0, 1.]) * np.sin(a))))
def tudung(x, y, z):
    r, t = rt(x, y); q = np.abs(t) * 700
    d = smax(smax((r - 1010) , 690 - r + (z + 300) * .45, 10), smax(z + 212 + .16 * (r - 740) + .00009 * q * q * .3, -600 - z, 12), 14)
    d = smax(d, smax(780 - r - (z + 232) * 9 * 0 - 200, q - 1020, 20), 14)
    for th, w in SKR:
        R = rk(th); u, l, k = R(x, y, z); d = tolak(d, smax(petak(l, u, (w + 8, 74), 14), np.abs(k) - 34, 3), 5)
    return d
def tudung_kulit(x, y, z): r, t = rt(x, y); q = np.abs(t) * 700; d = np.abs(z + 206 + .16 * (r - 740) + .000027 * q * q) - 6; return smax(smax(d, np.abs(r - 850) - 172, 8), q - 1026, 10)
def jahitan(x, y, z): r, t = rt(x, y); q = t * 700; k = q - 11 * np.round(q / 11); return smax(np.sqrt((r - 700) ** 2 + (z + 200 + .16 * (r - 740) + .000027 * q * q) ** 2 + (k * .42) ** 2) - 1.9, np.abs(q) - 1000, .5)
def rangka_skrin(x, y, z):
    d = 1e9
    for th, w in SKR: u, l, k = rk(th)(x, y, z); q = petak(l, u, (w + 5, 71), 12); d = np.minimum(d, smax(smax(q, -(q + 7), 1.5), np.abs(k) - 9, 2))
    return d
def bibir_skrin(x, y, z):
    d = 1e9
    for th, w in SKR: u, l, k = rk(th)(x, y, z); q = petak(l, u, (w + 7.5, 73.5), 14); d = np.minimum(d, smax(np.abs(q) - 1.4, np.abs(np.abs(k) - 9.0) - 1.4, .8))
    return d
def laluan(n):
    for sg in (1,): return [np.array(p, float) for p in ((760, 330, -300), (770, 470, -120), (690, 600, 110), (520, 560, 330), (300, 380, 450), (150, 100, 500), (0, -100, 505))]
TG = [np.array(p, float) for p in ((905, 40, -330), (880, 120, -60), (700, 150, 260), (420, 120, 440), (0, 90, 500))]
TG2 = [np.array(p, float) for p in ((470, 770, -250), (430, 730, -40), (330, 620, 190), (190, 420, 380), (90, 120, 480), (90, -200, 500))]
def licin(P, n=22):
    from scipy.interpolate import CubicSpline; t = np.linspace(0, 1, len(P)); c = CubicSpline(t, np.array(P)); return c(np.linspace(0, 1, n))
def tiang(x, y, z, k=0.):
    a = np.abs(x); d = 1e9
    for L, r in ((TG, 24), (TG2, 20)):
        q = licin(L); e = 1e9
        for A, B in zip(q, q[1:]): e = np.minimum(e, kapsul(a, y, z, A, B, r + k))
        d = smin(d, e, 40)
    return d
def tiang_emas(x, y, z):
    a = np.abs(x); d = 1e9
    for L, r in ((TG, 24), (TG2, 20)):
        q = licin(L); q = q + (-q / np.linalg.norm(q, axis=1)[:, None]) * (r - .5)
        for A, B in zip(q, q[1:]): d = np.minimum(d, kapsul(a, y, z, A, B, 2.6))
    return smax(d, -tiang(x, y, z) - 4, .5) if False else d
def konsol(x, y, z): a = np.abs(x) - 470; d = kotak(a, y - 200, z + 470, (110, 420, 50), 26); return tolak(d, silinder(a, y - 390, z + 418, 58, 9, 3), 4)
def konsol_emas(x, y, z): a = np.abs(x) - 470; return tiub(a, y - 390, z + 419, 59.5, 55, 3, 1)
def tuas(x, y, z):  # kayu kawalan
    a = np.abs(x) - 470; d = smin(silinder(a, y - 390, z + 420, 34, 10, 6), kapsul(a, y, z, (0, 390, -412), (0, 402, -345), 9), 14); g = kapsul(a, y, z, (0, 398, -355), (-6, 412, -262), 19); g = smax(g, np.abs(a + 3) - 17, 6); k = z + 310 - 13 * np.round(np.clip((z + 310) / 13, -2, 2)); g = tolak(g, smax(np.sqrt((y - 382) ** 2 + k * k) - 6, 0 * a - 1, 1) * 1.0, 3) if False else g
    return smin(d, g, 8)
def tuas_emas(x, y, z): a = np.abs(x) - 470; return np.minimum(silinder(a + 6, y - 410, z + 240, 7, 6, 2), tiub(a, y - 396, z + 366, 14, 9, 3, 1.5))
def rendah(f, dz=130): return lambda x, y, z: f(x, y, z + dz)
CK = ((-960, 380, -620), (960, 900, -150))
P = {
 'dok_badan': (badan, B_, 2.6, 90000, 'Mutiara', 'dok'), 'dok_panel': (panel, B_, 2.2, 60000, 'Mutiara', 'dok'), 'dok_kekisi': (kekisi, B_, 3, 3000, 'Gelap', 'dok'), 'dok_dek': (dek, ((-500, -460, 370), (500, 460, 412)), 2, 30000, 'CatGelap', 'dok'),
 'dok_led': (led_dek, ((-450, -420, 398), (450, 420, 410)), 1.1, 9000, 'LED', 'dok'), 'dok_pad': (pad, ((-440, -410, 388), (440, 410, 404)), 2.4, 3000, 'Getah', 'dok'), 'dok_cincin': (cincin, ((-325, -325, 399), (325, 325, 404)), .9, 16000, 'Emas', 'dok'),
 'dok_kaki': (kaki, ((-450, -405, -2), (450, 405, 58)), 2.2, 16000, 'Gelap', 'dok'), 'dok_engsel': (engsel, [((480, 195, 388), (513, 300, 420)), ((480, -300, 388), (513, -195, 420))], .9, 9000, 'Titan', 'dok'),
 'dok_estop_t': (estop_t, ((350, -450, 260), (430, -420, 340)), .8, 4000, 'Kuning', 'dok'), 'dok_estop': (estop, ((365, -470, 270), (420, -425, 330)), .8, 5000, 'Merah', 'dok'), 'dok_palam': (palam, ((370, -505, 125), (420, -424, 235)), .8, 6000, 'Gelap', 'dok'), 'dok_kabel': (kabel, ((100, -545, 0), (440, -290, 210)), 1.6, 9000, 'Getah', 'dok'),
 'dok_p_kulit': (pintu, PT, 2.2, 130000, 'Mutiara', 'dok_pintu'), 'dok_p_emas': (pintu_hiasan, ((430, -170, 455), (500, 170, 585)), .8, 12000, 'Emas', 'dok_pintu'), 'dok_p_led': (pintu_led, ((430, -112, 510), (500, 112, 530)), .7, 3000, 'LED', 'dok_pintu'), 'dok_p_dalam': (pintu_dalam, PT, 2.6, 36000, 'Gelap', 'dok_pintu'),
 'kok_dash': (tudung, CK, 3, 170000, 'Karbon', 'kokpit'), 'kok_kulit': (tudung_kulit, CK, 2.4, 30000, 'Kulit', 'kokpit'), 'kok_jahit': (jahitan, CK, 1.5, 30000, 'Emas', 'kokpit'), 'kok_bezel': (rangka_skrin, CK, 1.8, 16000, 'Gelap', 'kokpit'), 'kok_bibir': (bibir_skrin, CK, 1.2, 20000, 'Emas', 'kokpit'),
 'kok_tiang': (tiang, ((-960, -240, -360), (960, 830, 545)), 4, 30000, 'CatGelap', 'kokpit'), 'kok_tiang_e': (tiang_emas, ((-960, -240, -360), (960, 830, 545)), 2.2, 16000, 'Emas', 'kokpit'), 'kok_konsol': (rendah(konsol), [((350, -230, -660), (590, 640, -530))], 2.4, 16000, 'Karbon', 'kokpit'), 'kok_k_emas': (rendah(konsol_emas), [((400, 320, -556), (540, 460, -542))], 1, 5000, 'Emas', 'kokpit'), 'kok_tuas': (rendah(tuas), [((420, 340, -570), (520, 450, -360))], 1.2, 12000, 'Kulit', 'kokpit'), 'kok_t_emas': (rendah(tuas_emas), [((440, 370, -505), (490, 425, -355))], .7, 5000, 'Emas', 'kokpit'),
}
