"""Ukiran medan jarak (SDF): bentuk pejal ditakrif dengan rumus, jadi tepi, lurah panel dan peralihan licin tepat seperti acuan kilang."""
import numpy as np
from skimage.measure import marching_cubes
from scipy.interpolate import PchipInterpolator
import pyfqmr

F = np.float32
def lengkung(pts):
    p = PchipInterpolator(*np.array(sorted(pts), float).T); lo, hi = p.x[0], p.x[-1]
    return lambda y: p(np.clip(y, lo, hi)).astype(F)
def smax(a, b, k=1.0): h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * k * .25
def smin(a, b, k=1.0): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def tolak(a, b, k=.8): return smax(a, -b, k)
def cam(a, b, r):  # cantuman bercemper
    return np.minimum(np.minimum(a, b), (a - r + b) * .7071)
def kotak(x, y, z, h, r=1.0):
    qx, qy, qz = np.abs(x) - h[0] + r, np.abs(y) - h[1] + r, np.abs(z) - h[2] + r
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r
def petak(a, b, h, r=0.0):  # kotak 2D
    qa, qb = np.abs(a) - h[0] + r, np.abs(b) - h[1] + r
    return np.sqrt(np.maximum(qa, 0) ** 2 + np.maximum(qb, 0) ** 2) + np.minimum(np.maximum(qa, qb), 0) - r
def silinder(a, b, c, R, h, r=.6):  # paksi c, separuh tinggi h
    q, s = np.sqrt(a * a + b * b) - R + r, np.abs(c) - h + r
    return np.sqrt(np.maximum(q, 0) ** 2 + np.maximum(s, 0) ** 2) + np.minimum(np.maximum(q, s), 0) - r
def tiub(a, b, c, R, r1, h, r=.5): return smax(silinder(a, b, c, R, h, r), r1 - np.sqrt(a * a + b * b), r)
def bola(x, y, z, r): return np.sqrt(x * x + y * y + z * z) - r
def kapsul(x, y, z, A, B, r):
    A, B = np.array(A, F), np.array(B, F); d = B - A; px, py, pz = x - A[0], y - A[1], z - A[2]
    t = np.clip((px * d[0] + py * d[1] + pz * d[2]) / (d @ d), 0, 1)
    return np.sqrt((px - t * d[0]) ** 2 + (py - t * d[1]) ** 2 + (pz - t * d[2]) ** 2) - r
def kutub(a, b, n, fasa=0.0):  # ulang n kali keliling paksi
    t = np.arctan2(b, a) + fasa; s = 2 * np.pi / n; t = t - s * np.round(t / s); q = np.sqrt(a * a + b * b); return q * np.cos(t), q * np.sin(t)
def heks(a, b, d):  # jarak ke sel heksagon berjarak d
    s = np.array([1, 1.7320508], F) * d; def_ = lambda u, v: (u - s[0] * np.round(u / s[0]), v - s[1] * np.round(v / s[1]))
    a1, b1 = def_(a, b); a2, b2 = def_(a - s[0] / 2, b - s[1] / 2); g = a1 ** 2 + b1 ** 2 < a2 ** 2 + b2 ** 2
    u, v = np.abs(np.where(g, a1, a2)), np.abs(np.where(g, b1, b2)); return np.maximum(u, u * .5 + v * .8660254)
class Rangka:  # rangka tempatan sepanjang garis A ke B
    def __init__(s, A, B, atas=(0, 0, 1)):
        s.A = np.array(A, float); d = np.array(B, float) - s.A; s.L = np.linalg.norm(d); s.u = d / s.L
        s.v = np.cross(atas, s.u); s.v /= np.linalg.norm(s.v); s.w = np.cross(s.u, s.v)
    def __call__(s, x, y, z):
        p = (x - F(s.A[0]), y - F(s.A[1]), z - F(s.A[2])); f = lambda e: p[0] * F(e[0]) + p[1] * F(e[1]) + p[2] * F(e[2]); return f(s.u), f(s.v), f(s.w)
    def titik(s, a, b=0, c=0): return s.A + s.u * a + s.v * b + s.w * c

def jejaring(f, kotakan, vx, sasaran=None, simetri=False):
    """Hasilkan jejaring + normal tepat daripada kecerunan medan."""
    lo, hi = np.array(kotakan, float); lo -= vx * 2.5; hi += vx * 2.5
    ax = [np.arange(l, h + vx, vx, dtype=F) for l, h in zip(lo, hi)]; V = np.empty([len(a) for a in ax], F)
    for i in range(0, len(ax[0]), 24):
        V[i:i + 24] = f(ax[0][i:i + 24][:, None, None], ax[1][None, :, None], ax[2][None, None, :])
    v, t, _, _ = marching_cubes(V, 0, spacing=(vx,) * 3); v = v + lo; t = t[:, ::-1]
    if sasaran and len(t) > sasaran: q = pyfqmr.Simplify(); q.setMesh(v.astype(np.float64), t.astype(np.int32)); q.simplify_mesh(target_count=int(sasaran), aggressiveness=4, preserve_border=False, verbose=0); v, t, _ = q.getMesh()
    v = v.astype(np.float64)
    def grad(p, e):
        g = np.stack([(f(*[(p[:, j] + (e if j == i else 0)).astype(F) for j in range(3)]) - f(*[(p[:, j] - (e if j == i else 0)).astype(F) for j in range(3)])) / (2 * e) for i in range(3)], 1).astype(float); return g
    for _ in range(2):
        g = grad(v, vx * .4); d = f(*v.T.astype(F)); n2 = np.maximum((g * g).sum(1), .2); s = np.clip(d / n2, -vx * .5, vx * .5); v -= g * s[:, None]
    g = grad(v, vx * .45); n = g / np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
    e1, e2 = v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]; fn = np.cross(e1, e2)
    if (fn * n[t].mean(1)).sum() < 0: t = t[:, ::-1]; fn = -fn
    ok = np.linalg.norm(fn, axis=1) > 1e-9; return v, t[ok], n
