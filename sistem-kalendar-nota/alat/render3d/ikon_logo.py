"""Buat semua ikon aplikasi daripada render logo. Guna: python ikon_logo.py <logo-penuh.png> <logo-objek.png> [folder PNG untuk dikongsi]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S = os.path.dirname(os.path.abspath(__file__)); AKAR = os.path.join(S, '../..'); IK = os.path.join(AKAR, 'public/aset/ikon'); RES = os.path.join(AKAR, 'android/res/drawable-nodpi')
penuh = Image.open(sys.argv[1]).convert('RGB'); objek = Image.open(sys.argv[2]).convert('RGBA'); N = penuh.width


def bulat(im, r=.225):
    k = 4; w = im.width; t = Image.new('L', (w, w), 0); q = Image.new('L', (w * 2, w * 2), 0); ImageDraw.Draw(q).rounded_rectangle((0, 0, w * 2 - 1, w * 2 - 1), int(w * 2 * r), fill=255)
    o = im.convert('RGBA'); o.putalpha(q.resize((w, w), Image.LANCZOS)); return o


def latar(w):
    """latar biru sama seperti dalam render"""
    yy, xx = np.mgrid[0:w, 0:w] / (w - 1); t = np.clip(xx * .45 + yy * .75, 0, 1)[..., None]
    g = np.array([120, 200, 250.]) * (1 - t) + np.array([22, 84, 226.]) * t; h = np.exp(-(((xx - .22) ** 2 + (yy - .12) ** 2) / .09))[..., None]; g = g * (1 - .4 * h) + 255 * .4 * h
    return Image.fromarray(g.clip(0, 255).astype('uint8'))


def susun(w, k):
    """objek pada skala k di tengah latar, dengan bayang lembut (untuk ikon yang dipotong bulat oleh telefon)"""
    b = latar(w).convert('RGBA'); kot = objek.getbbox(); o = objek.crop(kot); s = w * k / max(o.size); o = o.resize((round(o.width * s), round(o.height * s)), Image.LANCZOS); x, y = (w - o.width) // 2, (w - o.height) // 2
    a = Image.new('L', (w, w), 0); a.paste(o.getchannel('A'), (x + int(w * .012), y + int(w * .03))); a = a.filter(ImageFilter.GaussianBlur(w * .022)).point(lambda v: int(v * .42)); by = Image.new('RGBA', (w, w), (8, 28, 92, 0)); by.putalpha(a); b.alpha_composite(by); b.alpha_composite(o, (x, y)); return b


def simpan(im, n, w, d=IK, **k): im.resize((w, w), Image.LANCZOS).save(os.path.join(d, n), optimize=True, **k)


ik = bulat(penuh)
simpan(ik, 'logo-512.png', 512); simpan(ik, 'logo-192.png', 192); simpan(ik, 'logo-64.png', 64)
simpan(penuh, 'logo-apple-180.png', 180)
simpan(susun(1024, .7).convert('RGB'), 'logo-maskable-512.png', 512)
# ikon penyesuai Android: lapisan depan 432 px (zon selamat 66/108), latar berasingan
kot = objek.getbbox(); o = objek.crop(kot); w = 864; s = w * .49 / max(o.size); o = o.resize((round(o.width * s), round(o.height * s)), Image.LANCZOS); d = Image.new('RGBA', (w, w), (0, 0, 0, 0)); x, y = (w - o.width) // 2, (w - o.height) // 2
a = Image.new('L', (w, w), 0); a.paste(o.getchannel('A'), (x + 8, y + 20)); a = a.filter(ImageFilter.GaussianBlur(15)).point(lambda v: int(v * .42)); by = Image.new('RGBA', (w, w), (8, 28, 92, 0)); by.putalpha(a); d.alpha_composite(by); d.alpha_composite(o, (x, y))
simpan(d, 'ikon_depan.png', 432, RES); simpan(latar(864), 'ikon_latar.png', 432, RES)
if len(sys.argv) > 3:
    K = sys.argv[3]; os.makedirs(K, exist_ok=True); ik.save(os.path.join(K, 'logo-calendar-note.png'), optimize=True); objek.save(os.path.join(K, 'logo-calendar-note-lutsinar.png'), optimize=True)
print({n: os.path.getsize(os.path.join(IK, n)) for n in os.listdir(IK)})
