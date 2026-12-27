"""Pulau: gunung, hakisan air, teluk berpasir dan dasar laut. Keluar: pulau.png (tinggi 16-bit dalam R,G; B = aliran air/lembap)."""
import numpy as np, sys, json
from numba import njit
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
from PIL import Image
N, L = 1024, 2400.; K = sys.argv[1]; r = np.random.default_rng(11)
def bunyi(f, s):  # hingar kecerunan licin
    q = np.random.default_rng(s); g = q.standard_normal((f + 3, f + 3)); y, x = np.mgrid[0:N, 0:N] / N * f + 1; return map_coordinates(g, [y, x], order=3, mode='wrap')
def fbm(f, o, s, g=.5):
    a = np.zeros((N, N)); w = 1.; t = 0.
    for i in range(o): a += w * bunyi(int(f * 2 ** i), s + i); t += w; w *= g
    return a / t
def rabung(f, o, s, g=.5):
    a = np.zeros((N, N)); w = 1.; t = 0.; p = 1.
    for i in range(o): n = np.clip(1 - np.abs(bunyi(int(f * 2 ** i), s + i)) * .9, 0, 1) ** 2; a += w * n * p; p = np.clip(n * 1.4, 0, 1); t += w; w *= g
    return a / t
y, x = np.mgrid[0:N, 0:N] / (N - 1) * 2 - 1  # y+ = selatan
wx, wy = x + .13 * fbm(3, 4, 50), y + .13 * fbm(3, 4, 60)
rr = np.sqrt((wx * .92) ** 2 + (wy * 1.02 + .10) ** 2); jis = 1 - np.clip((rr - .34) / .44, 0, 1); jis = jis * jis * (3 - 2 * jis)
tel = np.exp(-(((wx - .06) / .26) ** 2 + ((wy - .50) / .34) ** 2) ** 1.5); jis = np.clip(jis - tel * .98, 0, 1)  # teluk selatan
gn = np.exp(-(((x + .10) / .34) ** 2 + ((y + .28) / .24) ** 2)) + .55 * np.exp(-(((x - .36) / .18) ** 2 + ((y + .05) / .26) ** 2)) + .35 * np.exp(-(((x + .46) / .14) ** 2 + ((y - .16) / .20) ** 2))
def piuh(a, k, s): return map_coordinates(a, [(y + 1) / 2 * (N - 1) + k * fbm(5, 4, s), (x + 1) / 2 * (N - 1) + k * fbm(5, 4, s + 9)], order=1, mode='nearest')
RB = piuh(.62 * rabung(3, 6, 20) + .38 * rabung(7, 5, 40), 62, 300)
h = jis * (16 + 60 * (fbm(4, 5, 5) * .5 + .3).clip(0) + 470 * gn * RB * (.6 + jis * .4)) - (1 - jis) * 46 + fbm(24, 4, 80) * 3 * jis
for px, py, R, H in ((.60, .56, .050, 88), (.69, .47, .032, 58), (-.50, .66, .044, 72), (-.60, .60, .026, 40), (.86, -.12, .05, 80), (-.86, .10, .038, 62)):  # pulau batu kapur
    d = np.hypot(x - px, y - py) * (1 + .22 * fbm(14, 3, int(abs(px) * 900))); w = np.clip(1.35 - d / R, 0, 1); w = w * w * (3 - 2 * w); h = np.maximum(h, -30 + (H + 30) * w * (1 + .10 * fbm(40, 3, 7)))
@njit(cache=True)
def hakis(h, n, seed):
    N = h.shape[0]; np.random.seed(seed)
    for k in range(n):
        px, py = np.random.random() * (N - 4) + 1, np.random.random() * (N - 4) + 1; dx = dy = 0.; v = 1.; a = 1.; s = 0.
        for t in range(48):
            i, j = int(px), int(py); u, w = px - i, py - j; h00, h10, h01, h11 = h[j, i], h[j, i + 1], h[j + 1, i], h[j + 1, i + 1]
            gx = (h10 - h00) * (1 - w) + (h11 - h01) * w; gy = (h01 - h00) * (1 - u) + (h11 - h10) * u; H = h00 * (1 - u) * (1 - w) + h10 * u * (1 - w) + h01 * (1 - u) * w + h11 * u * w
            if H < -4: break
            dx = dx * .12 - gx * .88; dy = dy * .12 - gy * .88; l = np.sqrt(dx * dx + dy * dy)
            if l < 1e-6: break
            dx /= l; dy /= l; qx, qy = px + dx, py + dy
            if qx < 1 or qy < 1 or qx > N - 3 or qy > N - 3: break
            I, J = int(qx), int(qy); U, W = qx - I, qy - J; G = h[J, I] * (1 - U) * (1 - W) + h[J, I + 1] * U * (1 - W) + h[J + 1, I] * (1 - U) * W + h[J + 1, I + 1] * U * W; d = G - H
            c = max(-d, .02) * v * a * 5.
            if s > c or d > 0:
                m = min(d, s) if d > 0 else (s - c) * .25; s -= m; h[j, i] += m * (1 - u) * (1 - w); h[j, i + 1] += m * u * (1 - w); h[j + 1, i] += m * (1 - u) * w; h[j + 1, i + 1] += m * u * w
            else:
                m = min((c - s) * .28, -d); s += m
                for q in range(-2, 3):
                    for p in range(-2, 3):
                        jj, ii = j + q, i + p
                        if 0 <= jj < N and 0 <= ii < N: h[jj, ii] -= m * max(0., 1 - np.sqrt(p * p + q * q) / 2.6) * .152
            v = np.sqrt(max(v * v - d * .5, .05)); a *= .982; px, py = qx, qy
    return h
@njit(cache=True)
def alir(h):  # pengumpulan aliran air
    N = h.shape[0]; o = np.argsort(-h.ravel()); A = np.ones(N * N, np.float32)
    for k in o:
        j, i = k // N, k % N; b = 0.; t = -1
        for q in range(-1, 2):
            for p in range(-1, 2):
                if (p or q) and 0 <= j + q < N and 0 <= i + p < N:
                    s = (h[j, i] - h[j + q, i + p]) / np.sqrt(p * p + q * q)
                    if s > b: b = s; t = (j + q) * N + i + p
        if t >= 0: A[t] += A[k]
    return A.reshape(N, N)
h = hakis(h.copy(), 520000, 3); h = gaussian_filter(h, .55)
# pantai: landaikan sekitar paras laut
b = np.clip(1 - np.abs(h - 1) / 9, 0, 1); lembut = gaussian_filter(h, 7); h = h * (1 - b * .85) + lembut * b * .85; k = h > 0; h = np.where(k & (h < 7), 7 * (np.clip(h, 0, 7) / 7) ** 1.55, h); h = np.where(~k, -46 * (np.clip(-h, 0, 46) / 46) ** 1.12, h)
# dataran dok: titik (px, pz) meter, diratakan
P = [36., 452.]; X, Z = x * L / 2, y * L / 2
def rata(h, px, pz, R, tebing, H=None): d = np.hypot(X - px, Z - pz); H = H if H is not None else float(np.median(h[d < R])); w = np.clip((d - R) / tebing, 0, 1); w = w * w * (3 - 2 * w); return H * (1 - w) + h * w, H
J = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
if J:
    for n, v in J.items(): h, v['h'] = rata(h, v['x'], v['z'], v['R'], v['t'], v.get('h'))
A = alir(h); basah = np.clip(np.log(A) / 9, 0, 1); basah = gaussian_filter(basah, .8)
lo, hi = -48., 400.; q = ((h - lo) / (hi - lo)).clip(0, 1) * 65535; q = q.astype(np.uint32); Image.fromarray(np.stack([q >> 8, q & 255, (basah * 255).astype(np.uint32)], -1).astype(np.uint8)).save(f'{K}/pulau.png', optimize=True)
json.dump({'N': N, 'L': L, 'lo': lo, 'hi': hi, 'tapak': J}, open(f'{K}/pulau.json', 'w')); print(h.min(), h.max(), J)
g = np.gradient(h, L / N); n = np.stack([-g[1], np.ones_like(h), -g[0]], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); s = (n @ np.array([.55, .6, .55])).clip(0, 1); c = np.where((h > 0)[..., None], np.array([.45, .55, .3]) * s[..., None] * 1.3 + (h / 500)[..., None], np.array([.1, .35, .5]) * (1 + h / 60)[..., None]); c = np.where(((h > 0) & (h < 3))[..., None], np.array([.9, .8, .6]) * s[..., None], c); Image.fromarray((c.clip(0, 1) * 255).astype(np.uint8)).save(f'{sys.argv[3]}' if len(sys.argv) > 3 else '/tmp/p.png')
