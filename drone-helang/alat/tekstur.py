"""Tekstur bahan dijana sendiri: anyaman karbon twill 2x2, cat metalik, logam berus. Keluar: normal, kekasaran (ORM) dan warna."""
import numpy as np, os
from PIL import Image
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_binaan'); os.makedirs(K, exist_ok=True)
def normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; n = np.stack([-dx, dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return Image.fromarray(((n * .5 + .5) * 255 + .5).astype(np.uint8))
def bising(N, a, b, s):  # hingar berulang, a/b = kelebaran kekerapan
    r = np.random.default_rng(s); f = np.fft.fft2(r.standard_normal((N, N))); y, x = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, indexing='ij'); f *= np.exp(-(x / a) ** 2 - (y / b) ** 2); g = np.fft.ifft2(f).real; return g / g.std()
N = 512; n = 4; y, x = np.mgrid[0:N, 0:N] / N * n; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j
atas = ((i + j) % 4) < 2  # lungsin di atas
sil = lambda t: np.sqrt(np.clip(1 - (2 * t - 1) ** 2 * .92, 0, 1))
fr = lambda t: ((x + y) * 0 + np.where(((i + j) % 4 == 0) | ((i + j) % 4 == 2), t, t + 1)) / 2  # kedudukan sepanjang apungan
h = np.where(atas, sil(u) * (.55 + .45 * np.sin(np.pi * np.clip(np.where((i + j) % 4 == 0, 1 - v, 2 - v) / 2, 0, 1))), sil(v) * (.55 + .45 * np.sin(np.pi * np.clip(np.where((i + j) % 4 == 2, 1 - u, 2 - u) / 2, 0, 1))))
gent = np.where(atas, np.tile(bising(N, 200, 3, 1), 1), bising(N, 3, 200, 2)); 
normal(h * 14 + gent * .35, .16).save(f'{K}/karbon_n.png')
w = np.clip(np.where(atas, 44, 27) + gent * 3.0 + h * 9 - 6, 6, 90); Image.fromarray(np.stack([w * .97, w, w * 1.05], -1).clip(0, 255).astype(np.uint8)).save(f'{K}/karbon_w.png')
r = np.clip(np.where(atas, 92, 122) + gent * 9, 0, 255); Image.fromarray(np.stack([np.full_like(r, 255), r, np.full_like(r, 0)], -1).astype(np.uint8)).save(f'{K}/karbon_r.png')
g = bising(N, 90, 90, 3); g2 = bising(N, 14, 14, 4); normal(g * .5 + g2 * .5, .16).save(f'{K}/halus_n.png')
b = bising(N, 220, 2.2, 5); r = np.clip(150 + b * 26 + g * 5, 0, 255); Image.fromarray(np.stack([np.full_like(r, 255), r, np.full_like(r, 255)], -1).astype(np.uint8)).save(f'{K}/berus_r.png'); normal(b * .6, .12).save(f'{K}/berus_n.png')
