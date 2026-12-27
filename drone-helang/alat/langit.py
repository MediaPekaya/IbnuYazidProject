"""HDRI Poly Haven (CC0) -> langit tajam 8K (separuh atas, julat dinamik dimampat) + cahaya persekitaran HDR kecil + arah matahari."""
import cv2, numpy as np, json, sys
from PIL import Image
H, K = sys.argv[1:3]; J = {}
def ibl(s, f): e = (s / (1 + s)) ** (1 / 2.2); Image.fromarray((e * 255 + .5).clip(0, 252).astype(np.uint8)[:, :, ::-1]).save(f, quality=96, method=6)
q = cv2.imread(f'{H}/brown_photostudio_02.hdr', -1).astype(np.float32); q = cv2.resize(q, (1024, 512), interpolation=cv2.INTER_AREA); q /= np.median(q.mean(2)); ibl(np.minimum(q, 40), f'{K}/studio-ibl.webp')
for n in ('siang', 'petang', 'senja', 'malam'):
    k = cv2.imread(f'{H}/{n}.1k.hdr', -1).astype(np.float32); l = k.mean(2); med = float(np.median(l[:240])); y, x = np.unravel_index(cv2.GaussianBlur(l[:256], (0, 0), 1.2).argmax(), (256, 1024)); y, x = float(y), float(x)
    k /= med; el, az = np.radians(90 - (y + .5) / 512 * 180), (x + .5) / 1024 * 2 * np.pi
    # arah ikut pemetaan equirect three.js: u = atan2(z, x)/2pi + .5
    a = az - np.pi; arah = [float(np.cos(el) * np.cos(a)), float(np.sin(el)), float(np.cos(el) * np.sin(a))]
    s = np.minimum(k, 9.0); w = k[max(0, int(y) - 14):int(y) + 14, max(0, int(x) - 14):int(x) + 14].reshape(-1, 3); wm = w[w.mean(1) > np.percentile(w.mean(1), 70)].mean(0)[::-1]; wm = wm / wm.max()
    g = s[240:256].mean((0, 1)); t = np.linspace(0, 1, 256)[:, None, None] ** .5; tanah = np.array([.62, .60, .46], np.float32) * s[:200].mean((0, 1)) * .55; s[256:] = s[256:] * .45 * (1 - t) + tanah * t
    ibl(s, f'{K}/{n}-ibl.webp')
    b = cv2.imread(f'{H}/{n}.8k.hdr', -1).astype(np.float32)[:2176] / med; b = b / (1 + b); b = np.where(b <= .0031308, b * 12.92, 1.055 * np.maximum(b, 1e-6) ** (1 / 2.4) - .055); b += (np.random.default_rng(1).random(b.shape, np.float32) - .5) / 255
    b = (b * 255 + .5).clip(0, 252).astype(np.uint8)[:, :, ::-1]; Image.fromarray(b).save(f'{K}/{n}.webp', quality=92, method=5); Image.fromarray(cv2.resize(b, (4096, 1088), interpolation=cv2.INTER_AREA)).save(f'{K}/{n}-4k.webp', quality=92, method=5)
    J[n] = {'matahari': arah, 'warna': [round(float(q), 3) for q in wm], 'tinggi': round(float(np.degrees(el)), 1), 'ufuk': [round(float(q), 3) for q in k[250:256].mean((0, 1))[::-1]]}; print(n, J[n])
json.dump(J, open(f'{K}/langit.json', 'w'))
