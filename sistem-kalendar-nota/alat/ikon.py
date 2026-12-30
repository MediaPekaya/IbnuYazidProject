"""Buat semua ikon aplikasi daripada satu logo bulat (PNG lutsinar). Guna: python alat/ikon.py <logo.png>
Menghasilkan public/aset/ikon/logo-*.png dan android/res/drawable-nodpi/ikon_*.png. Selepas itu naikkan ?N pada rujukan ikon (index.html, manifest, sw.js, masuk-app.html, js)."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IK = os.path.join(AKAR, 'public/aset/ikon'); RES = os.path.join(AKAR, 'android/res/drawable-nodpi')
im = Image.open(sys.argv[1]).convert('RGBA'); A = np.asarray(im).astype(float); h, w = A.shape[:2]
# tepi gelang emas: cari jejari yang masih pejal pada setiap arah, kemudian padankan elips supaya bintik di luar gelang dibuang
r, g, b, a = [A[..., i] for i in range(4)]; pejal = (a > 200) & (np.minimum(np.minimum(r, g), b) < 235); cx, cy = w / 2, h / 2; P = []
for t in np.linspace(0, 2 * np.pi, 720, endpoint=False):
    R = np.arange(w * .42, w * .5, .5); X = np.clip((cx + np.cos(t) * R).round().astype(int), 0, w - 1); Y = np.clip((cy + np.sin(t) * R).round().astype(int), 0, h - 1); s = pejal[Y, X]
    k = np.argmax(~s) if (~s).any() else len(R) - 1; P.append((X[k], Y[k]))
P = np.array(P, float)
for _ in range(6):
    x, y = P[:, 0] - cx, P[:, 1] - cy; M = np.c_[x * x, y * y, x, y]; c = np.linalg.lstsq(M, np.ones(len(M)), rcond=None)[0]; x0, y0 = -c[2] / 2 / c[0], -c[3] / 2 / c[1]; q = 1 + c[2] ** 2 / 4 / c[0] + c[3] ** 2 / 4 / c[1]; rx, ry = (q / c[0]) ** .5, (q / c[1]) ** .5
    d = np.hypot((x - x0) / rx, (y - y0) / ry); P = P[np.abs(d - 1) < max(.004, 2.2 * d.std())]
x0 += cx; y0 += cy; print('pusat', round(x0, 1), round(y0, 1), 'jejari', round(rx, 1), round(ry, 1))
rx -= 5; ry -= 5; K = 4; m = Image.new('L', (w * K, h * K), 0); ImageDraw.Draw(m).ellipse([(x0 - rx) * K, (y0 - ry) * K, (x0 + rx) * K, (y0 + ry) * K], fill=255); m = m.resize((w, h), Image.LANCZOS)
rgb = Image.new('RGB', (w, h), (214, 158, 30)); rgb.paste(im.convert('RGB'), mask=im.getchannel('A')); L = rgb.convert('RGBA'); L.putalpha(m); L = L.crop((round(x0 - rx) - 1, round(y0 - ry) - 1, round(x0 + rx) + 1, round(y0 + ry) + 1)); n = max(L.size); L = L.resize((n, n), Image.LANCZOS)


def latar(s):
    yy, xx = np.mgrid[0:s, 0:s] / (s - 1); t = np.clip(np.hypot(xx - .5, yy - .42) / .72, 0, 1)[..., None]
    return Image.fromarray((np.array([124, 18, 152.]) * (1 - t) + np.array([38, 4, 58.]) * t).astype('uint8')).convert('RGBA')


def susun(s, k, dasar=True):
    o = latar(s) if dasar else Image.new('RGBA', (s, s), (0, 0, 0, 0)); z = round(s * k); q = L.resize((z, z), Image.LANCZOS); x = (s - z) // 2
    by = Image.new('L', (s, s), 0); by.paste(q.getchannel('A'), (x, x + round(s * .012))); by = by.filter(ImageFilter.GaussianBlur(s * .014)).point(lambda v: int(v * .55)); d = Image.new('RGBA', (s, s), (18, 0, 30, 0)); d.putalpha(by); o.alpha_composite(d); o.alpha_composite(q, (x, x)); return o


simpan = lambda o, nama, s, d=IK: o.resize((s, s), Image.LANCZOS).save(os.path.join(d, nama), optimize=True)
for s in (512, 192, 64): simpan(L, f'logo-{s}.png', s)
simpan(susun(1024, .93).convert('RGB'), 'logo-apple-180.png', 180); simpan(susun(1024, .79).convert('RGB'), 'logo-maskable-512.png', 512)
simpan(susun(864, .625, False), 'ikon_depan.png', 432, RES); simpan(latar(432).convert('RGB'), 'ikon_latar.png', 432, RES)
if len(sys.argv) > 2: L.save(sys.argv[2], optimize=True)
