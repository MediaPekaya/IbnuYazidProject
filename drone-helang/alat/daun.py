"""Tekstur butiran daun berjubin (R: terang daun, G: tutupan) supaya tepi pokok kekal tajam dari dekat walaupun atlas pokok kecil."""
import numpy as np
from PIL import Image
N, S = 512, 3; M = N * S; r = np.random.default_rng(7); T = np.full((M, M), .30, np.float32); G = np.zeros((M, M), np.float32)
for k in range(1500):  # dari bawah ke atas: daun atas lebih terang
    t = k / 1500; L = r.uniform(13, 21) * S; W = L * r.uniform(.30, .42); a = r.uniform(0, 6.283); cx, cy = r.uniform(0, M, 2); R = int(L) + 2; y, x = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32); u = (x * np.cos(a) + y * np.sin(a)) / L; v = (-x * np.sin(a) + y * np.cos(a)) / W
    lebar = np.clip(1 - np.abs(u) ** 1.8, 0, 1) ** .8 * (1 - .25 * u); m = (np.abs(v) < lebar) & (np.abs(u) < 1); b = (.30 + .52 * t) * r.uniform(.78, 1.2) * (1 + .22 * np.sign(v) * r.uniform(.3, 1)) * (1 - .35 * np.exp(-(v / .10) ** 2)); iy = (np.arange(-R, R + 1) + int(cy)) % M; ix = (np.arange(-R, R + 1) + int(cx)) % M; q = np.ix_(iy, ix); A = T[q]; A[m] = np.clip(b, 0, 1.4)[m]; T[q] = A; B = G[q]; B[m] = .18 + .82 * t; G[q] = B
k = lambda A: A.reshape(N, S, N, S).mean((1, 3)); T, G = k(T), k(G); T = np.clip(T / T.mean() * .5, 0, 1); o = np.argsort(np.argsort(G.ravel())).reshape(G.shape) / G.size  # G sekata 0..1, purata .5
Image.fromarray((np.stack([T, o, np.zeros_like(T)], -1) * 255).astype(np.uint8)).save('../aset/dunia/daun.webp', quality=88, method=6); print(T.mean(), o.mean())
