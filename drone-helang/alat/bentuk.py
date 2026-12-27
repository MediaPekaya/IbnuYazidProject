"""HELANG X: semua bahagian drone sebagai medan jarak. Unit mm, x kanan, y hadapan, z atas."""
import numpy as np
from sdf import *

W = lengkung([(-172, 25), (-150, 41), (-110, 53), (-55, 57), (0, 58), (55, 60), (100, 55), (135, 45), (160, 33), (178, 22)])
T = lengkung([(-172, 20), (-140, 33), (-90, 42), (-30, 48), (20, 49), (70, 43), (115, 33), (150, 21), (178, 9)])
B = lengkung([(-172, -14), (-140, -27), (-90, -35), (0, -38), (70, -36), (120, -27), (155, -17), (178, -8)])
CUT = lengkung([(-172, 9), (-90, 17), (0, 18), (80, 17), (178, 7)])
SAB = lengkung([(-172, 4), (-60, 5), (40, 2), (120, -2), (178, -3)])  # garis lipatan sisi

def badan(x, y, z):
    a = np.abs(x); w, t, b, c, s = W(y), T(y), B(y), CUT(y), SAB(y)
    sisi = (a + .30 * np.abs(z - s) - w) * .957
    atas = z + .0011 * a * a - t
    bahu = a * .60 + z * .80 - (w * .60 + t * .80 - c)
    baw = a * .62 - z * .785 - (w * .62 - b * .785 - c * 1.05)
    dasar = b - z
    muka = (y + .55 * np.abs(z + 2) + .22 * a - 176) * .86
    blk = (-y + .35 * np.abs(z - 4) + .12 * a - 168) * .93
    d = smax(smax(sisi, bahu, 3), smax(atas, muka, 5), 7); d = smax(d, smax(baw, dasar, 5), 4); return smax(d, blk, 5)

# --- kawasan panel (dilihat dari atas atau sisi) ---
CW = lengkung([(-86, 15), (-60, 22), (-10, 27), (50, 26), (95, 19), (128, 9)])
def r_kanopi(x, y, z): return np.maximum(np.abs(x) - CW(y), np.maximum(-86 - y, y - 128)) * .97
def ceruk_gimbal(x, y, z): return smax(petak(x, y - 150, (31, 47), 10), z + 1 - .10 * (150 - y), 5)
def liang_sisi(x, y, z):  # liang udara sisi
    a = np.abs(x); q = petak(y + 6 + .55 * (z - 2), z - 3, (31, 8.6), 3.5); return smax(q, 44 - a, 1)
def liang_blk(x, y, z): return smax(petak(np.abs(x) - 24, z - 5, (11, 8), 3), -y - 400, 1) * 1.0
AH, AB_ = Rangka((44, 72, 3), (236, 214, 24)), Rangka((42, -78, 1), (236, -214, 24))  # lengan hadapan, belakang
def soket(x, y, z, k=0.):
    a = np.abs(x); d = 1e9
    for R in (AH, AB_):
        s, l, h = R(a, y, z); d = np.minimum(d, smax(petak(l, h, (17.5 + k, 12.5 + k), 5), -s - 2, 3))
    return d
def bahu_lengan(x, y, z):  # bonjol bahu tempat lengan keluar
    a = np.abs(x); d = 1e9
    for R, p in ((AH, 34), (AB_, 34)):
        s, l, h = R(a, y, z); w = 21 - .10 * s; H = 16.5 - .10 * s
        d = np.minimum(d, smax(smax(smax(np.abs(l) - w, np.abs(h) - H, 3), np.abs(l) * .7071 + np.abs(h) * .7071 - (w + H) * .7071 + 6, 3), np.abs(s - p / 2 + 10) - p / 2 - 10, 3))
    return d
def pejal(x, y, z): return smin(badan(x, y, z), bahu_lengan(x, y, z), 11)

def belah(x, y, z): return z - (SAB(y) - 7)  # garis belah atas/bawah
def r_bateri(x, y, z): return smax(y + 92 + .18 * np.abs(x), 0 * x - 50, 1)
def lurah(d, p, l=.7, k=.8):  # panel: tepi berjejari pada sempadan
    return smax(d, p + l, k)
def r_visor(x, y, z): return smax(128 - y + .30 * np.abs(z - 2), np.abs(z - 4 - .02 * (178 - y)) - 10, 3)
def alur(x, y, z):  # alur lampu sepanjang bahu
    a = np.abs(x); return np.maximum(np.abs(a - CW(y) - 9.2) - 1.5, np.maximum(-70 - y, y - 112))
def skru(x, y, z, T_, n, r):  # lubang skru: titik T_, arah n
    d = 1e9
    a = np.abs(x)
    for p in T_:
        R = Rangka(np.array(p, float) - np.array(n) * 4, np.array(p, float) + np.array(n) * 4, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0)); s, l, h = R(a, y, z); d = np.minimum(d, silinder(l, h, s - 4, r, 4, .2))
    return d

def cangkerang(x, y, z):
    d = pejal(x, y, z); d = lurah(d, -belah(x, y, z)); d = lurah(d, -r_kanopi(x, y, z) + 2.4 - .0, .5); d = lurah(d, -r_visor(x, y, z))
    d = lurah(d, -r_bateri(x, y, z), .6)
    d = tolak(d, smax(alur(x, y, z), -(pejal(x, y, z) + 2.2), .5), .8); d = tolak(d, liang_sisi(x, y, z), 2.4); d = tolak(d, ceruk_gimbal(x, y, z), 2)
    d = tolak(d, soket(x, y, z), 1.2); a = np.abs(x)
    g = np.maximum(np.abs(y - 58 + .5 * a) - .45, 30 - a); d = tolak(d, smax(g, -(pejal(x, y, z) + 1.1), .3), .5)  # garis panel melintang
    g = np.maximum(np.abs(y + 52 - .5 * a) - .45, 30 - a); d = tolak(d, smax(g, -(pejal(x, y, z) + 1.1), .3), .5)
    return smax(d, -(pejal(x, y, z) + 5.5), .6)
def bateri(x, y, z):
    p = pejal(x, y, z); d = lurah(p + .4, r_bateri(x, y, z), .6)
    a = np.abs(x); q = y + 150
    for i in range(6): d = tolak(d, smax(np.maximum(np.abs(y + 104 + i * 6.2 + .18 * a) - 1.35, np.abs(a - 17) - 12), -(p + 3.2), .6), 1.0)  # sirip penyejuk
    d = tolak(d, smax(silinder(x, y + 148, z - 27, 8.6, 60, .2), -(p + 1.5), .3), .7)  # telaga butang kuasa
    d = tolak(d, smax(np.maximum(np.abs(z - 3) - .5, -belah(x, y, z) * 0 - 1), -(p + 1.0), .3), .5)
    d = tolak(d, smax(petak(a - 21, z - 1, (10, 6.5), 2.5), y + 150, 1), 1.4)
    for s in (1,): d = tolak(d, smax(petak(y + 118, z - 4, (13, 5), 3), -(p + 1.8), .5), .9)  # selak
    return d
def selak(x, y, z): p = pejal(x, y, z); a = np.abs(x); d = smax(smax(petak(y + 118, z - 4, (12.2, 4.2), 2.6), p - .2, .8), -(p + 4), .6); return tolak(d, smax(np.abs((y + 118) - 4 * np.round(np.clip((y + 118) / 4, -2, 2))) - .7, -(p + .7), .3), .5)
def bawah(x, y, z):
    p = pejal(x, y, z); d = lurah(p, belah(x, y, z)); d = lurah(d, -r_visor(x, y, z)); d = lurah(d, -r_bateri(x, y, z), .6)
    d = tolak(d, ceruk_gimbal(x, y, z), 2); d = tolak(d, liang_sisi(x, y, z), 2.4); d = tolak(d, soket(x, y, z), 1.2)
    for i in range(9): d = tolak(d, smax(petak(x, y + 48 - i * 7, (30 - abs(i - 4) * 1.6, 1.8), 1.6), z + 25, 1), 1.0)  # kekisi bawah
    a = np.abs(x)
    for (px, py) in ((15, 46), (15, 74)): d = tolak(d, silinder(a - px, y - py, z + 38, 7.2, 5.4, .3), .8)
    d = tolak(d, petak(x, y - 60, (7, 9), 2) if False else silinder(x, y - 60, z + 40, 7.5, 5.5, .3), .8)
    return smax(d, -(p + 9), .6)
def teras(x, y, z):
    d = pejal(x, y, z) + 2.6; d = tolak(d, ceruk_gimbal(x, y, z) - 2, 2); d = tolak(d, smax(liang_sisi(x, y, z) - .5, 40 - np.abs(x), 1), 1); d = tolak(d, soket(x, y, z, .8), 1)
    d = tolak(d, smax(petak(x, y + 20, (33, 36), 4), z + 30.5, 1), 1); return d
def kanopi(x, y, z):
    d = lurah(pejal(x, y, z) - 1.3, r_kanopi(x, y, z), .3, 2.6); return smax(d, 18 - z, 1)
def bingkai(x, y, z):  # bingkai emas kanopi
    r = r_kanopi(x, y, z); d = smax(smax(pejal(x, y, z) - .55, np.abs(r - 1.1) - .95, .7), 14 - z, 1); return smax(d, -(pejal(x, y, z) + 5), .5)
def visor(x, y, z):
    d = lurah(pejal(x, y, z) + .15, r_visor(x, y, z), .35, 1.2); d = tolak(d, ceruk_gimbal(x, y, z), 1.5)
    for q in (22,): d = tolak(d, mata(x, y, z, 7.3, 9), .6)
    return smax(d, -(pejal(x, y, z) + 6), .5)
MATA = Rangka((26, 138, 4.6), (31, 166, 5.4))
def mata(x, y, z, r, h):
    s, l, k = MATA(np.abs(x), y, z); return silinder(l, k, s - 16, r, h, .4)
def cincin_mata(x, y, z): s, l, k = MATA(np.abs(x), y, z); return tiub(l, k, s - 17.6, 7.0, 5.3, 4.6, .5)
def dasar_mata(x, y, z): s, l, k = MATA(np.abs(x), y, z); return tolak(silinder(l, k, s - 12.6, 6, 5, .3), silinder(l, k, s - 18.6, 3.2, 3.5, .2), .5)
def kaca_mata(x, y, z): s, l, k = MATA(np.abs(x), y, z); return smax(np.sqrt(l * l + k * k + (s - 12.1) ** 2) - 9.3, np.sqrt(l * l + k * k) - 5.4, .3)
def jalur_led(x, y, z): p = pejal(x, y, z); return smax(smax(alur(x, y, z) + .25, p + .9, .5), -(p + 3), .4)
def gril(x, y, z):  # jaring heksagon liang sisi
    a = np.abs(x); d = smax(np.abs(a - 49 + .06 * np.abs(y)) - 1.1, liang_sisi(x, y, z) - 1.0, .3); return tolak(d, heks(y, z, 5.2) - 2.15, .4)
def bibir_liang(x, y, z):  # bibir emas liang sisi
    p = pejal(x, y, z); q = petak(y + 6 + .55 * (z - 2), z - 3, (31, 8.6), 3.5); return smax(smax(np.abs(q + .4) - .75, p - .35, .6), -(p + 4), .4)
def gril_bawah(x, y, z): d = smax(petak(x, y + 20, (32, 34), 4), np.abs(z + 31.5) - .9, .4); return tolak(d, heks(x, y, 4.4) - 1.75, .3)

# --- lengan ---
def lengan(R, x, y, z, muka):
    a = np.abs(x); s, l, h = R(a, y, z); u = np.clip(s / R.L, 0, 1); w, H = 14.6 - 4.6 * u, 10.6 - 3.0 * u
    d = smax(smax(np.abs(l) - w, np.abs(h) - H, 2), (np.abs(l) + np.abs(h)) * .7071 - (w + H) * .7071 + 3.6, 1.6)
    d = smax(d, np.maximum(6 - s, s - R.L + 12), 1)
    d = tolak(d, smax(np.abs(h) - 1.4, smax(np.abs(np.abs(l) - w - .3) - 1.5, np.abs(s - R.L * .56) - R.L * .27, 1), .6), .6)  # alur sisi
    return d
def led_lengan(R, x, y, z): a = np.abs(x); s, l, h = R(a, y, z); w = 14.6 - 4.6 * np.clip(s / R.L, 0, 1); return smax(smax(np.abs(h) - 1.05, np.abs(np.abs(l) - w + .75) - .55, .3), np.abs(s - R.L * .56) - R.L * .265, .5)
def kolar(R, x, y, z):  # kolar emas + engsel
    a = np.abs(x); s, l, h = R(a, y, z); d = 1e9
    for c, t in ((34, 2.6), (R.L - 31, 1.9)):
        u = np.clip(c / R.L, 0, 1); w, H = 16.0 - 4.6 * u, 12.0 - 3.0 * u
        q = smax(smax(np.abs(l) - w, np.abs(h) - H, 2), (np.abs(l) + np.abs(h)) * .7071 - (w + H) * .7071 + 3.6, 1.6); d = np.minimum(d, smax(q, np.abs(s - c) - t, .9))
    return d
def knuckle(R, x, y, z):  # sarung titanium di pangkal lengan
    a = np.abs(x); s, l, h = R(a, y, z); w, H = 16.8, 12.4
    d = smax(smax(np.abs(l) - w, np.abs(h) - H, 3), (np.abs(l) + np.abs(h)) * .7071 - (w + H) * .7071 + 4.2, 2); d = smax(d, np.abs(s - 16) - 14.5, 1.4)
    d = tolak(d, smax(np.abs(np.abs(s - 16) - 6) - .5, -(d + .8), .2), .4)
    for sg in (-1, 1):
        q = silinder(s - 16, l * 1.0, h - sg * 12.4, 6.2, 1.6, .5); d = tolak(d, q, .5); e = silinder(s - 16, l, h - sg * 11.2, 5.4, 1.4, .5); hx = kutub(s - 16, l, 6); e = tolak(e, np.maximum(np.maximum(hx[0] - 2.4, 0 * h - 1), -(np.abs(h) - 10.9)), .3); d = np.minimum(d, e)
    return d
MOT = [(236, 214), (236, -214)]; ZM = 24.
def pelekap(x, y, z):  # rumah motor
    a = np.abs(x); d = 1e9
    for i, (mx, my) in enumerate(MOT):
        p, q = a - mx, y - my; r = np.sqrt(p * p + q * q); h = z - ZM; R = AH if i == 0 else AB_
        c = silinder(p, q, h - .5, 23.2, 13.5, 3); s, l, k = R(a, y, z); u = smax(smax(np.abs(l) - 12.2, np.abs(k) - 9.4, 3), np.abs(s - R.L + 14) - 17, 2)
        c = smin(c, u, 7); c = tolak(c, np.maximum(np.abs(h - 6.5) - .5, 22.4 - r), .5)
        g = kutub(p, q, 24); c = tolak(c, smax(petak(g[1], h + 13.5, (1.1, 3.2), .8), 13 - r, .6), .6)
        d = np.minimum(d, c)
    return d
def cincin_motor(x, y, z):
    a = np.abs(x); d = 1e9
    for mx, my in MOT: d = np.minimum(d, tiub(a - mx, y - my, z - ZM - 14.8, 22.6, 17, 1.0, .5))
    return d
def kaki_r(i): s = 1 if i == 0 else -1; return Rangka((236, 214 * s, 14), (252, 232 * s, -124), (0, 1, 0))
def kaki(x, y, z):
    a = np.abs(x); d = 1e9
    for i in (0, 1):
        R = kaki_r(i); s, l, h = R(a, y, z); u = np.clip(s / R.L, 0, 1); w = 17.5 - 9.5 * u ** .8; t = 6.6 - 2.6 * u; th = l  # l: sepanjang x, h: sepanjang y
        k = smax(smax(np.abs(l) - w, np.abs(h) - t, 1.2), (np.abs(l) * .5 + np.abs(h) * .866) - (w * .5 + t * .866) + 2.2, 1.4); k = smax(k, np.maximum(-s, s - R.L + 7), 1.5)
        v = smax(np.abs(l) - w * .48, np.abs(s - R.L * .42) - R.L * .16, 4); k = tolak(k, smax(v, -np.abs(h) + 0 * h - 9, 1), 2.0)  # tingkap ringan
        k = tolak(k, smax(smax(np.abs(l) - 1.5, np.abs(s - R.L * .75) - R.L * .10, 1), 1.6 * 1 - np.abs(h), .5), .5)
        d = np.minimum(d, k)
    return d
def led_kaki(x, y, z, i): a = np.abs(x); R = kaki_r(i); s, l, h = R(a, y, z); return smax(smax(np.abs(l) - 1.25, np.abs(s - R.L * .75) - R.L * .096, .8), np.abs(h) - 3.9, .5)
def tapak(x, y, z):
    a = np.abs(x); d = 1e9
    for i in (0, 1): R = kaki_r(i); s, l, h = R(a, y, z); q = smax(smax(np.abs(l) - 9, np.abs(h) - 5.2, 3), np.abs(s - R.L + 3.5) - 5.5, 2.5); d = np.minimum(d, tolak(q, np.maximum(np.abs(s - R.L + 3 - 2.6 * np.round(np.clip((s - R.L + 3) / 2.6, -1, 1))) - .45, -(q + .6)), .4))
    return d
def motor(x, y, z):  # loceng motor, pusat asalan
    r = np.sqrt(x * x + y * y); d = tiub(x, y, z - 11.5, 21, 18.6, 7.5, .9); tutup = silinder(x, y, z - 19.8, 21, 1.9, 1.4); g = kutub(x, y, 9)
    slot = petak(g[0] - 13.2, g[1], (4.6, 2.9 + 0), 2); tutup = tolak(tutup, smax(slot, np.abs(z - 20) - 6, .5), .8); d = smin(d, tutup, .8); d = smin(d, silinder(x, y, z - 22.4, 8.2, 2.6, .8), 1.5)
    g = kutub(x, y, 36); return tolak(d, np.maximum(petak(g[1], z - 11, (.55, 4.6), .5), 20.35 - r), .35)
def gelung(x, y, z):  # gegelung kuprum
    g = kutub(x, y, 12); d = kotak(g[0] - 13, g[1], z - 10.5, (4.2, 2.7, 6.2), 1.6); return d + .16 * np.cos(z * 7.5)
def stator(x, y, z): g = kutub(x, y, 12); d = silinder(x, y, z - 9, 8.4, 9, .4); return np.minimum(d, np.minimum(kotak(g[0] - 17, g[1], z - 10.5, (.9, 3.9, 6.6), .3), silinder(x, y, z - 2, 20.6, 1.5, .4)))
def hab(x, y, z):  # hab kipas emas
    d = silinder(x, y, z - 27, 9.4, 3.1, 1.1); d = smin(d, smax(np.abs(y) - 5.8, np.abs(x) - 21, 5) * 1.0 if False else kotak(x, y, z - 27, (20.5, 6.4, 2.7), 2.2), 2.5); g = kutub(x, y, 3)
    d = smin(d, silinder(x, y, z - 31, 6.4, 1.9, 1.2), .9); d = tolak(d, tiub(x, y, z - 33, 4.6, 4.0, .8, .1), .3); s = np.abs(x) - 15; return tolak(d, silinder(s, y, z - 30, 2.6, 1.0, .2), .4)
def skru_hab(x, y, z): s = np.abs(x) - 15; d = silinder(s, y, z - 28.8, 2.25, 1.2, .3); g = kutub(s, y, 6); return tolak(d, np.maximum(g[0] - 1.15, 29.2 - z), .2)

# --- gimbal: pusat asalan = pusat kamera; titik gantung di z=+47, y=-?? ---
def g_plat(x, y, z):  # plat peredam (ikut badan)
    d = kotak(x, y, z - 43, (24, 26, 1.7), 1.2); a, b = np.abs(x) - 20, np.abs(y) - 21; d = tolak(d, silinder(a, b, z - 43, 2.2, 5, .3), .3); d = np.minimum(d, silinder(x, y + 4, z - 38.5, 15, 4.6, 1)); return d
def g_getah(x, y, z): a, b = np.abs(x) - 20, np.abs(y) - 21; r = np.sqrt(a * a + b * b); h = z - 47; return smax(r - 4.4 + 1.7 * np.exp(-(h / 1.3) ** 2) , np.abs(h) - 4.4, 1.2)
def g_yaw(x, y, z):  # motor yaw + lengan ke belakang kamera
    d = silinder(x, y + 4, z - 28, 14, 6.2, 1.6); d = tolak(d, np.maximum(np.abs(z - 27) - .45, 13.3 - np.sqrt(x * x + (y + 4) ** 2)), .4)
    q = Rangka((0, -8, 27), (0, -46, 14), (1, 0, 0)); 
    l = smin(kapsul(x * 1.0, y, z, (0, -10, 26), (0, -44, 20), 6.8), kapsul(x, y, z, (0, -44, 20), (0, -46, 0), 7.6), 6); l = smax(l, np.abs(x) - 6.2, 2)
    return smin(d, l, 5)
def g_roll(x, y, z):  # motor roll di belakang + garpu dua sisi
    d = silinder(x, z, y + 42, 13.2, 7, 1.8); d = tolak(d, np.maximum(np.abs(y + 41) - .45, 12.5 - np.sqrt(x * x + z * z)), .4); a = np.abs(x)
    l = smin(kapsul(a, y, z, (0, -36, 0), (43, -30, 0), 6.2), kapsul(a, y, z, (43, -30, 0), (43.6, 0, 0), 6.4), 8); l = smax(l, np.abs(z) - 7.2, 2.4); d = smin(d, l, 6)
    d = smin(d, silinder(y, z, a - 45.4, 14.2, 5.6, 1.8), 4); return tolak(d, silinder(y, z, a - 51.4, 11.2, 1.2, .4), .6)
def g_tutup(x, y, z): a = np.abs(x); d = silinder(y, z, a - 50.0, 10.8, 1.3, .7); d = tolak(d, tiub(y, z, a - 51.5, 7.6, 6.9, .8, .1), .3); return d
KL = [(0, -11.5, 17.6, 31), (-15.2, 15.6, 10.6, 28), (15.2, 15.6, 10.6, 28)]  # x, z, jejari, muka y
def g_kamera(x, y, z):
    a = np.abs(x); d = smax(smax(a - 37, np.abs(z) - 31, 5), smax(a * .78 + z * .625 - 41.5, a * .78 - z * .625 - 41.5, 3), 5); d = smax(d, np.maximum(-26 - y, y - 25 + .012 * (a * a + z * z) * .35), 5)
    d = tolak(d, np.maximum(np.abs(y + 9) - .45, -(d + .9)), .4)
    for i in range(5): d = tolak(d, smax(petak(x, y + 21 - i * 3.6, (17, .9), .8), 26 - z, .6), .7)
    for i in range(6): d = tolak(d, smax(petak(x - (i - 2.5) * 8.2, z, (2.2, 17), 2), y + 21.5, .8), .9)
    return tolak(d, g_muka_r(x, z) - .0 + np.maximum(20 - y, 0) * 9, 1.0)
def g_muka_r(x, z):
    a = np.abs(x); d = 1e9
    for cx, cz, r, _ in KL: d = smin(d, np.sqrt((x - cx) ** 2 + (z - cz) ** 2) - r - 4.2, 14)
    return d
def g_muka(x, y, z):  # plat muka kaca hitam memegang tiga lensa
    d = smax(g_muka_r(x, z) + .5, np.abs(y - 21) - 6.0, 1.4)
    for cx, cz, r, fy in KL: d = tolak(d, silinder(x - cx, z - cz, y - 27, r - .4, 10, .3), .5)
    return d
def g_laras(x, y, z, k):  # laras lensa beralur dalam
    cx, cz, r, fy = KL[k]; p, q = x - cx, z - cz; R = np.sqrt(p * p + q * q); d = tiub(p, q, y - fy + 6, r, r - 2.6, 7, .5); al = np.maximum(np.abs((y - fy) - 1.5 * np.round((y - fy) / 1.5)) - .4, np.abs(R - r + 2.6) - .5)
    d = tolak(d, al, .25); g = kutub(p, q, 60); return tolak(d, np.maximum(petak(g[1], y - fy + 2.4 - 1, (.32, 1.1), .2), r - .5 - R), .2) if k == 0 else d
def g_cincin(x, y, z):
    d = 1e9
    for cx, cz, r, fy in KL: d = np.minimum(d, tiub(x - cx, z - cz, y - fy - 1.1, r - .15, r - 1.5, .55, .35))
    return d
def g_elemen(x, y, z):  # elemen kaca dalam
    d = 1e9
    for cx, cz, r, fy in KL:
        p, q = x - cx, z - cz; R = np.sqrt(p * p + q * q); d = np.minimum(d, smax(np.sqrt(R * R + (y - fy + 8 + r * 1.1) ** 2) - r * 1.35, R - r * .62, .3))
    return d
def g_iris(x, y, z):
    d = 1e9
    for cx, cz, r, fy in KL: p, q = x - cx, z - cz; R = np.sqrt(p * p + q * q); c = (y - fy + 5.2) - (R - r * .62) * .35; d = np.minimum(d, smax(smax(np.abs(c) - .5, R - r + 2.4, .2), r * .6 - R, .3))
    return d
def g_dasar(x, y, z):
    d = 1e9
    for cx, cz, r, fy in KL: d = np.minimum(d, silinder(x - cx, z - cz, y - fy + 14, r - .8, 1, .2))
    return d
def g_kaca(x, y, z):  # kaca hadapan melengkung
    d = 1e9
    for cx, cz, r, fy in KL: p, q = x - cx, z - cz; R2 = p * p + q * q; S = r * 2.3; c = np.sqrt(R2 + (y - fy + S - 2.0) ** 2); d = np.minimum(d, smax(np.abs(c - S + .5) - .5, np.sqrt(R2) - r + 1.6, .2))
    return d
def g_sensor(x, y, z): return smax(kotak(np.abs(x) - 27.6, y - 25.6, z + 19, (2.6, 1.2, 4.6), 1.1), -y, .1)

GP = np.array([0, 150, -52.])  # kedudukan pusat kamera pada badan
def geser(f, p): return lambda x, y, z: f(x - F(p[0]), y - F(p[1]), z - F(p[2]))
# butiran atas badan
def butang(x, y, z): return tolak(silinder(x, y + 148, z - 25, 7.7, 7.2, 1), tiub(x, y + 148, z - 32.4, 4.6, 3.8, .8, .1), .3)
def led_bateri(x, y, z):
    d = 1e9; p = pejal(x, y, z)
    for i in range(4): t = np.pi * (.5 + (i - 1.5) * .22) + np.pi; d = np.minimum(d, silinder(x - 13 * np.cos(t) * 1.0, y + 148 - 13 * np.sin(t) * -1.0, 0 * z, 1.1, 1, .1))
    return smax(smax(d, p - .1, .3), -(p + 2), .2)
def antena(x, y, z):  # kubah GPS / suar atas di belakang kanopi
    r = np.sqrt(x * x + (y + 78) ** 2); return smax(np.sqrt(x * x + (y + 78) ** 2 + ((z - 40) * 1.15) ** 2) - 12, 39 - z, .8) if False else silinder(x, y + 72, z - 47.6, 8.6, 3.4, 2.2)
def suar(x, y, z): return smax(np.sqrt(x * x + (y + 72) ** 2 + (z - 47) ** 2) - 7.6, 50.4 - z, .5)
def sensor_bawah(x, y, z): a = np.abs(x); d = 1e9; \
    return np.minimum(np.minimum(tiub(a - 15, y - 46, z + 35.5, 7.0, 5.2, 2.6, .5), tiub(a - 15, y - 74, z + 34.6, 7.0, 5.2, 2.6, .5)), tiub(x, y - 60, z + 36.4, 7.3, 5.6, 2.6, .5))
def kaca_bawah(x, y, z): a = np.abs(x); q = lambda py, px, zz, r: smax(np.sqrt((a - px) ** 2 + (y - py) ** 2 + (z - zz - 7) ** 2) - 9, np.sqrt((a - px) ** 2 + (y - py) ** 2) - r, .3); return smax(np.minimum(q(46, 15, -35, 5.3), q(74, 15, -34, 5.3)), z + 32, .2)
def lampu_bawah(x, y, z): return silinder(x, y - 60, z + 34.5, 5.7, 2, .6)
