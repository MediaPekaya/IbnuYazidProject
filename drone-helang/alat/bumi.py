"""Tekstur bumi (Poly Haven CC0) + peta riak air."""
import sys, numpy as np, os; from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); T, K = sys.argv[1:3]
for a, b in dict(pasir='coast_sand_01', rumput='leafy_grass', hutan='forrest_ground_01', batu='rock_face_03', konkrit='granular_concrete').items():
    Image.open(f'{T}/{b}_w.jpg').convert('RGB').save(f'{K}/{a}_w.webp', quality=84, method=6); Image.open(f'{T}/{b}_n.jpg').convert('RGB').save(f'{K}/{a}_n.webp', quality=84, method=6)
N = 512; r = np.random.default_rng(4); k = np.fft.fftfreq(N) * N; X, Y = np.meshgrid(k, k); q = np.hypot(X, Y); q[0, 0] = 1; A = np.exp(-(q / 60) ** 2) * q ** -1.55 * (np.abs(X * .8 + Y * .6) / q) ** 1.2 * (q > 2); h = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * A).real; h /= h.std(); h = np.sign(h) * np.abs(h) ** .9 + .18 * np.maximum(h, 0) ** 2
dx, dy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0); s = 1.9 / np.hypot(dx, dy).std() / 3; n = np.stack([-dx * s, -dy * s, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); Image.fromarray(((n * .5 + .5) * 255 + .5).astype(np.uint8)).save(f'{K}/air_n.webp', quality=90, method=6)
