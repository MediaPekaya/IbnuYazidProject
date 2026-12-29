"""Penduduk bandar: 16 jenis orang daripada data MakeHuman (CC0), rangka 20 tulang, gerakan CMU + pose sendiri.
Guna: MH=<folder assets MakeHuman> python3 orang.py <folder keluar>    kemudian: node padat.mjs"""
import gzip, json, struct, base64, os, sys, trimesh, numpy as np
from PIL import Image, ImageFilter
R = os.environ['MH'].rstrip('/') + '/'; K = sys.argv[1]; os.makedirs(K, exist_ok=True); SINI = os.path.dirname(os.path.abspath(__file__))
def buka(f):
    b = gzip.decompress(open(R + f, 'rb').read()); assert b[:4] == b'MHP1'; n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n].rstrip(b'\0 ')); D = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1', 'Uint16Array': '<u2'}
    return h['meta'], {a['name']: np.frombuffer(b, D[a['type']], a['length'], 8 + n + a['offset']).copy() for a in h['arrays']}
BM, BA = buka('base.pack'); P0 = BA['positions'].reshape(-1, 3); NV = len(P0)
def sasar(n):
    m, a = buka(f'web/targets/{n}.pack'); d = np.zeros((NV, 3), np.float32); s = list(m['targets'].values())[0][2]
    for i, k in enumerate('xyz'): d[a['idx'], i] = (a[k + 'lo'].astype(np.uint16) | (a[k + 'hi'].astype(np.uint16) << 8)).astype(np.int16) * s
    d[0] = d[[1, 6, 4848, 6757]].mean(0); return d  # bucu 0 (kelopak mata) rosak dalam data asal: tanpa ini satu duri panjang keluar dari mata
# ---- rangka 20 tulang (nama VRM) ----
T20 = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand', 'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'rightUpperLeg', 'rightLowerLeg', 'rightFoot']
IB = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 0, 17, 18]
MULA = {'hips': 'root', 'spine': 'spine05', 'chest': 'spine03', 'upperChest': 'spine01', 'neck': 'neck01', 'head': 'head'}
for s, S in (('left', 'L'), ('right', 'R')): MULA.update({s + 'Shoulder': 'clavicle.' + S, s + 'UpperArm': 'upperarm01.' + S, s + 'LowerArm': 'lowerarm01.' + S, s + 'Hand': 'wrist.' + S, s + 'UpperLeg': 'upperleg01.' + S, s + 'LowerLeg': 'lowerleg01.' + S, s + 'Foot': 'foot.' + S})
IND = {b['name']: b for b in BM['bones']}; BALIK = {v: k for k, v in MULA.items()}
def ke20(n):
    while n and n not in BALIK: n = IND[n]['parent']
    return T20.index(BALIK[n]) if n else 0
PB = [ke20(b['name']) for b in BM['bones']]; W0 = np.zeros((NV, 20), np.float32)
for v in range(NV):
    for j in range(BA['wOff'][v], BA['wOff'][v + 1]): W0[v, PB[BA['wBone'][j]]] += BA['wVal'][j]
W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-6)
def sendi(P):
    J = BM['joints']; o = np.zeros((20, 3))
    for i, n in enumerate(T20): h = IND[MULA[n]]['head']; o[i] = P[J[h] if isinstance(h, str) else h].mean(0) if not (isinstance(h, list) and len(h) == 3 and isinstance(h[0], float)) else h
    return o
# ---- gerakan ----
def qm(q): x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def e(x=0, y=0, z=0):
    c, s = np.cos, np.sin; X = np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]]); return X @ Y @ Z
G = json.load(open(SINI + '/../../../genius-hq/aset/gerak.json'))
def mocap(k, a=0, b=None, langkah=2):
    c = G[k]; n = c['n']; q = {t: np.frombuffer(base64.b64decode(s), '<i2').reshape(-1, 4) / 32767 for t, s in c['q'].items()}; p = np.frombuffer(base64.b64decode(c['p']), '<i2').reshape(-1, 3) / 8000; b = b or n; F = np.arange(a, b, langkah); return [({t: qm(q[t][i] / np.linalg.norm(q[t][i])) for t in T20}, p[i].copy()) for i in F]
def I(): return {t: np.eye(3) for t in T20}
def lengan(P, s, x=0, y=0, z=1.25, siku=0, pusing=0): # z: turun dari pose T; x: ke depan
    k = 1 if s == 'left' else -1; P[s + 'UpperArm'] = e(-x) @ e(0, 0, -k * z) @ e(0, -k * y, 0); P[s + 'LowerArm'] = e(pusing, -k * siku, 0)
def lari(n=14):
    L = []
    for i in range(n):
        t = i / n * 2 * np.pi; P = I(); s = np.sin; P['hips'] = e(.2, .12 * s(t)); P['spine'] = e(.06, -.12 * s(t)); P['chest'] = e(.04, -.12 * s(t)); P['head'] = e(-.2)
        for sd, f in (('left', t), ('right', t + np.pi)):
            k = 1 if sd == 'left' else -1; P[sd + 'UpperLeg'] = e(-.35 - .95 * s(f)); P[sd + 'LowerLeg'] = e(.35 + 1.25 * max(0, np.cos(f + .35)) ** 1.0 + .25 * max(0, s(f))); P[sd + 'Foot'] = e(.15 + .35 * max(0, -s(f))); P[sd + 'UpperArm'] = e(1.0 * s(f) + .1) @ e(0, 0, -k * 1.3); P[sd + 'LowerArm'] = e(0, -k * 1.6, 0)
        L.append((P, np.array([0, -.03 + .05 * abs(np.cos(t)), 0]) + [0, 1, 0]))
    return L
def campur(A, B, u):
    o = {}
    for t in T20:
        M = A[t] * (1 - u) + B[t] * u; U, _, V = np.linalg.svd(M); o[t] = U @ V
    return o
def baring():
    P = I(); P['hips'] = e(-np.pi / 2 + .04); lengan(P, 'left', 0, 0, .55, .7); lengan(P, 'right', 0, 0, .9, .3); P['leftUpperLeg'] = e(-.12, 0, .16); P['rightUpperLeg'] = e(-.55, 0, -.2); P['rightLowerLeg'] = e(.95); P['head'] = e(.05, .6); P['leftFoot'] = e(.5); P['rightFoot'] = e(.4); return P, np.array([0, .13, 0])
def pegun(): return mocap('tunggu', 0, 2)[0]
def jatuh(n=14):
    A, pa = pegun(); B, pb = baring(); M = campur(A, B, .45); M['hips'] = e(-.35); M['leftLowerLeg'] = e(1.5); M['rightLowerLeg'] = e(1.7); M['leftUpperLeg'] = e(-1.); M['rightUpperLeg'] = e(-1.3); lengan(M, 'left', 1.1, 0, .5, .6); lengan(M, 'right', .7, 0, .4, .9); pm = np.array([0, .55, -.15]); L = []
    for i in range(n):
        u = i / (n - 1); u = u * u * (3 - 2 * u)
        if u < .45: k = u / .45; L.append((campur(A, M, k), pa * (1 - k) + pm * k))
        else: k = (u - .45) / .55; L.append((campur(M, B, k), pm * (1 - k) + pb * k))
    return L
def atas(asas, f): # tindih bahagian atas badan pada gerakan asas
    L = []
    for i, (P, p) in enumerate(asas): P = dict(P); f(P, i / len(asas)); L.append((P, p))
    return L
def telefon(P, u): lengan(P, 'right', .75, .5, 1.15, 2.45); P['head'] = e(.08, -.12 + .06 * np.sin(u * 6.28), -.12)
def gotong(P, u): lengan(P, 'left', .25, 0, 1.42, .35); lengan(P, 'right', .25, 0, 1.42, .35)
def gari(P, u): lengan(P, 'left', -.55, 0, 1.45, -.0, .0); lengan(P, 'right', -.55, 0, 1.45, 0); P['leftLowerArm'] = e(.5, 0, -.5); P['rightLowerArm'] = e(.5, 0, .5); P['head'] = e(.45); P['chest'] = P['chest'] @ e(.08)
def pancut(P, u): lengan(P, 'left', 1.15, 0, 1.2, .35); lengan(P, 'right', .55, 0, 1.25, 1.35); P['chest'] = e(.05, .15 + .12 * np.sin(u * 6.28)); P['leftUpperLeg'] = e(-.3); P['leftLowerLeg'] = e(.25); P['rightUpperLeg'] = e(.22)
def tukul(P, u): a = .5 + .5 * np.cos(u * 6.28); a = a ** 1.6; lengan(P, 'right', .7 + 1.5 * a, 0, 1.1, .5 + 1.1 * a); lengan(P, 'left', .9, .2, 1.1, .6); P['spine'] = e(.25 - .15 * a); P['head'] = e(.2)
def takut(P, u): lengan(P, 'left', 2.4 + .3 * np.sin(u * 6.28), 0, .9, 1.2); lengan(P, 'right', 2.2 - .3 * np.sin(u * 6.28), 0, .9, 1.4)
def kawal(P, u): lengan(P, 'left', .55, 0, 1.3, 1.25); lengan(P, 'right', .55, 0, 1.3, 1.25); P['head'] = e(-.15 + .1 * np.sin(u * 6.28), .25 * np.sin(u * 6.28 * 2))
def melutut():
    P = I(); P['hips'] = e(.1); P['leftUpperLeg'] = e(-1.65); P['leftLowerLeg'] = e(1.65); P['rightUpperLeg'] = e(-.1); P['rightLowerLeg'] = e(1.75); P['rightFoot'] = e(.7); P['spine'] = e(.35); P['chest'] = e(.15); P['head'] = e(.25); return P, np.array([0, .54, 0])
def rawat(n=16):
    L = []
    for i in range(n): P, p = melutut(); s = .06 * np.sin(i / n * 6.283 * 2); lengan(P, 'left', 1.1 + s, 0, 1.35, .25); lengan(P, 'right', 1.1 - s, 0, 1.35, .25); L.append((P, p))
    return L
dm = lambda: mocap('tunggu', 0, 90)
KLIP = {'diam': (dm(), 1), 'jalan': (mocap('jalan'), 1), 'lari': (lari(), 1), 'panik': (atas(lari(), takut), 1), 'cakap': (mocap('cakap1', 0, 100), 1), 'telefon': (atas(mocap('tunggu', 0, 40), telefon), 1), 'jatuh': (jatuh(), 0), 'baring': ([baring()], 0), 'gotong': (atas(mocap('jalan'), gotong), 1), 'gari': (atas(mocap('jalan'), gari), 1), 'pancut': (atas(mocap('tunggu', 0, 40), pancut), 1), 'tukul': (atas(mocap('tunggu', 0, 28), tukul), 1), 'rawat': (rawat(), 1), 'kawal': (atas(mocap('tunggu', 0, 60), kawal), 1), 'duduk': (mocap('dudukdiam', 0, 2), 0)}
# ---- pakaian ----
def pasang(P, nama):
    m, a = buka(f'proxies/{nama}.pack'); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); o = a['offsets'].reshape(-1, 3); sc = np.array([(abs(P[s[0], i] - P[s[1], i]) / s[2]) if s else 1. for i, s in enumerate(m['scale'])]) if m.get('scale') else np.ones(3)
    V = (P[r] * w[..., None]).sum(1) + o * sc; W = (W0[r] * np.abs(w)[..., None]).sum(1); W /= np.maximum(W.sum(1, keepdims=True), 1e-6); return m, a, V, W
def muka(fs, fv, fu): # poligon -> segi tiga
    T, U = [], []; i = 0
    for n in map(int, fs):
        for k in range(1, n - 1): T.append((fv[i], fv[i + k], fv[i + k + 1])); U.append((fu[i], fu[i + k], fu[i + k + 1]))
        i += n
    return np.array(T), np.array(U)
FB, UB = BA['faceVerts'].reshape(-1, 4), BA['faceUVs'].reshape(-1, 4); UVB = BA['uvs'].reshape(-1, 2); 
def normal(V, T):
    n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
ATLAS = int(os.environ.get('ATLAS', 3072)); SEL = 512
atlas = Image.new('RGB', (ATLAS, ATLAS), (128, 128, 128)); lapik = Image.new('L', (ATLAS, ATLAS), 0)
WR = {'short01': np.array([30, 26, 25.]), 'short02': np.array([40, 31, 27.]), 'short03': np.array([28, 25, 25.]), 'bob02': np.array([46, 33, 27.])}
JENIS = [ # nama, jantina, umur, kaum, pakaian, kasut, rambut, tambahan  (urutan 10 yang pertama jangan diubah: hidup.js guna nombornya)
 ('lkaos', 'male', 'young', 'asian', 'male_casualsuit04', 'shoes02', 'short02', None), ('lkemeja', 'male', 'old', 'asian', 'male_casualsuit03', 'shoes04', None, 'kopiah'), ('lsut', 'male', 'middleage', 'asian', 'male_elegantsuit01', 'shoes04', 'short01', None),
 ('pjubah', 'female', 'young', 'asian', 'mindfront_kimono', 'shoes03', None, 'tudung'), ('psut', 'female', 'middleage', 'asian', 'male_casualsuit03', 'shoes03', None, 'tudung'), ('pkaos', 'female', 'young', 'asian', 'female_casualsuit01', 'shoes02', 'bob02', None),
 ('pekerja', 'male', 'middleage', 'african', 'male_worksuit01', 'shoes04', 'short04', 'helmet'), ('polis', 'male', 'young', 'asian', 'male_casualsuit03', 'shoes04', 'short04', 'topi'), ('bomba', 'male', 'young', 'asian', 'male_casualsuit03', 'shoes04', 'short04', 'bomba'), ('medik', 'male', 'young', 'asian', 'male_casualsuit03', 'shoes02', 'short04', None),
 ('lindia', 'male', 'middleage', 'african', 'male_casualsuit03', 'shoes04', 'short01', None), ('lcina', 'male', 'young', 'asian', 'male_casualsuit03', 'shoes02', 'short04', None), ('lpelancong', 'male', 'middleage', 'caucasian', 'male_casualsuit04', 'shoes02', 'short02', None),
 ('pcina', 'female', 'young', 'asian', 'female_casualsuit01', 'shoes02', 'ponytail01', None), ('pindia', 'female', 'young', 'african', 'female_casualsuit01', 'shoes02', 'braid01', None), ('ptua', 'female', 'old', 'asian', 'mindfront_kimono', 'shoes03', None, 'tudung')]
if os.environ.get('HANYA'): JENIS = [j for j in JENIS if j[0] in os.environ['HANYA'].split(',')]  # contoh HANYA=pekerja,polis,bomba,medik (orang awam datang dari alat/manusia)
# Muka rekaan sendiri: bentuk (sasaran MakeHuman, dua belah sekali), warna kulit, kening, misai/janggut. Bukan muka orang sebenar.
MUKA = {
 'lkaos': dict(b={'head_head-oval': .5, 'nose_nose-width2-incr': .4, 'chin_chin-prominent-incr': .3}, k=(206, 158, 124), kening=2, jg=(0, 0, .10)),
 'lkemeja': dict(b={'head_head-rectangular': .5, 'nose_nose-hump-incr': .5, 'nose_nose-flaring-incr': .4, 'cheek_*-cheek-inner-decr': .4, 'ears_*-ear-scale-incr': .4}, k=(184, 134, 102), kening=9, uban=.75, jg=(.75, .8, .3)),
 'lsut': dict(b={'head_head-square': .5, 'chin_chin-jaw-drop-incr': .3, 'nose_nose-scale-horiz-incr': .3, 'head_head-fat-incr': .25}, k=(192, 142, 108), kening=4, jg=(.8, .75, .28)),
 'pjubah': dict(b={'head_head-oval': .7, 'eyes_*-eye-scale-incr': .4, 'nose_nose-scale-horiz-decr': .4, 'mouth_mouth-upperlip-volume-incr': .3}, k=(218, 172, 140), kening=10, bibir=.55),
 'psut': dict(b={'head_head-round': .7, 'cheek_*-cheek-volume-incr': .5, 'nose_nose-width3-incr': .4}, k=(200, 150, 116), kening=1, bibir=.45),
 'pkaos': dict(b={'head_head-invertedtriangular': .5, 'eyes_*-eye-epicanthus-in': .5, 'nose_nose-volume-decr': .3}, k=(228, 188, 160), kening=8, bibir=.5),
 'pekerja': dict(b={'head_head-rectangular': .4, 'nose_nose-scale-horiz-incr': .5, 'mouth_mouth-lowerlip-volume-incr': .4}, k=(142, 98, 72), kening=12, jg=(.85, .1, .32)),
 'polis': dict(b={'head_head-square': .6, 'chin_chin-width-incr': .5, 'chin_chin-prominent-incr': .4}, k=(194, 146, 112), kening=3, jg=(.5, 0, .16)),
 'bomba': dict(b={'head_head-diamond': .5, 'chin_chin-bones-incr': .4, 'nose_nose-curve-convex': .3}, k=(188, 138, 104), kening=2, jg=(0, 0, .22)),
 'medik': dict(b={'head_head-oval': .4, 'nose_nose-point-width-incr': .3, 'head_head-fat-decr': .3}, k=(212, 166, 134), kening=4, jg=(0, 0, .08)),
 'lindia': dict(b={'head_head-oval': .5, 'nose_nose-greek-incr': .5, 'eyes_*-eye-scale-incr': .35, 'nose_nose-hump-incr': .4}, k=(136, 94, 68), kening=12, jg=(1., .9, .5)),
 'lcina': dict(b={'head_head-round': .6, 'eyes_*-eye-epicanthus-in': .8, 'nose_nose-greek-decr': .4, 'eyes_*-eye-height2-decr': .3}, k=(226, 184, 154), kening=5, jg=(0, 0, .05)),
 'lpelancong': dict(b={'head_head-rectangular': .5, 'nose_nose-scale-depth-incr': .5, 'chin_chin-cleft-incr': .5}, k=(228, 182, 160), kening=4, mata='eyes_blue', rbt=(98, 72, 48), jg=(.45, .5, .35)),
 'pcina': dict(b={'head_head-round': .5, 'eyes_*-eye-epicanthus-in': .7, 'chin_chin-height-decr': .3, 'nose_nose-scale-horiz-decr': .3}, k=(234, 194, 168), kening=5, bibir=.6),
 'pindia': dict(b={'head_head-oval': .6, 'eyes_*-eye-scale-incr': .6, 'nose_nose-greek-incr': .4, 'mouth_mouth-lowerlip-volume-incr': .4}, k=(154, 108, 80), kening=2, bibir=.55),
 'ptua': dict(b={'head_head-round': .5, 'cheek_*-cheek-inner-decr': .3, 'chin_chin-width-incr': .3}, k=(198, 150, 118), kening=7, uban=.5, bibir=.25)}
WR.update({'short04': np.array([28, 25, 24.]), 'ponytail01': np.array([32, 26, 24.]), 'braid01': np.array([24, 20, 20.])})
def bentukmuka(q):
    d = np.zeros((NV, 3), np.float32)
    lelaki = {'chin_chin-bones-incr': .35, 'chin_chin-width-incr': .25, 'eyes_*-eye-scale-decr': .2, 'neck_neck-scale-horiz-incr': .3} if 'jg' in q else {}
    for n, w in [*{'mouth_mouth-angles-up': .95, 'eyebrows_eyebrows-angle-up': .55, 'eyebrows_eyebrows-trans-up': .3}.items(), *lelaki.items(), *q['b'].items()]:
        for x in ((n.replace('*', 'l'), n.replace('*', 'r')) if '*' in n else (n,)): d += sasar(x) * w
    return d
def imej(n):
    for x in ('.jpg', '.png'):
        if os.path.exists(R + 'textures/' + n + x): return Image.open(R + 'textures/' + n + x).convert('RGBA')
def topeng(nm, A): # 1 = baju (warna pertama), .5 = seluar/kain (warna kedua), 0 = kekal
    h, w = A.shape[:2]; r, g, b = [A[..., i].astype(float) for i in range(3)]; M = np.zeros((h, w)); lum = (r * .3 + g * .55 + b * .15) / 255; yy = np.arange(h)[:, None] / h * np.ones((1, w)); xx = np.arange(w)[None] / w * np.ones((h, 1))
    if nm in ('male_casualsuit04', 'female_casualsuit01'): j = (yy < .41) if nm.startswith('male') else (yy < .425) | ((xx > .72) & (yy > .56)); M[j] = 1; M[~j] = .5; g_ = ~j & (lum > .16); lum = np.where(j, .62, np.where(g_, lum, np.median(lum[g_])))
    elif nm == 'male_casualsuit03': j = (yy < .59) & (xx > .05) & (xx < .835) & ~((yy > .265) & (((xx > .431) & (xx < .478)) | (xx < .148) | (xx > .79))); M[~j] = 1; M[j] = .5; g_ = j & (lum > .16) & (r < g * 1.2); lum = np.where(j, np.where(g_, lum, np.median(lum[g_])), .62)
    elif nm in ('mindfront_kimono',): M[:] = 1; lum[:] = .66
    elif nm == 'toigo_female_suit': j = (lum < .35) & (yy < .97); M[j] = 1; lum = np.where(j, .45 + (lum - .2) * 1.5, lum)
    elif nm == 'male_worksuit01': j = b > r * 1.12; M[j] = .5; lum = np.where(j, lum * 1.15, lum)
    elif nm == 'male_elegantsuit01': M[(lum < .3)] = 1; lum = np.where(lum < .3, .3 + lum * 1.2, lum)
    k = M > 0; B = A[..., :3].astype(float).copy(); B[k] = np.clip(lum[k], 0, 1)[:, None] * 255; return B.astype(np.uint8), (M * 255).astype(np.uint8)
def tampal(im, x, y, s, m=None): atlas.paste(im.convert('RGB').resize((s, s), Image.LANCZOS), (x, y)); lapik.paste(m.resize((s, s), Image.NEAREST) if m else 0, (x, y, x + s, y + s))
hasil = []; kotak = {}
def tapak(n):
    if n not in kotak: kotak[n] = None
    return kotak[n]
# susun atlas: baju 512 (6 unik+), kulit 512 (4), kasut 256, rambut 256
kini = [0, 0, 0]
def tempat(s, t=None):
    t = t or s; x, y, h = kini
    if x + s > ATLAS: x, y, h = 0, y + h, 0
    kini[:] = [x + s, y, max(h, t)]; assert y + t <= ATLAS, 'atlas penuh'; return x, y
PETA = {}
def letak(k, s, buat):
    if k not in PETA: im, m = buat(); x, y = tempat(s); tampal(im, x, y, s, m); PETA[k] = (x, y, s)
    return PETA[k]
urutan = [('b_' + j[4], 512) for j in JENIS] + [('k_%s_%s_%s' % (j[2], j[3], j[1]), 512) for j in JENIS]
def buat_baju(n):
    def f(): A = np.array(imej('outfit_' + n)); B, M = topeng(n, A); return Image.fromarray(B), Image.fromarray(M)
    return f
KX0, KY0, KX1, KY1 = .632, .17, 1.0, .86  # petak kepala dalam tekstur kulit
SK = {}
TK = lambda n: ((np.abs(sasar(n)).sum(1) > 1e-4) & (np.arange(NV) < 13380))
def peta_kepala(w, h): # setiap piksel tekstur kepala -> segi tiga + koordinat barisentrik
    Tq = np.concatenate([FB[:, [0, 1, 2]], FB[:, [0, 2, 3]]]); Uq = np.concatenate([UB[:, [0, 1, 2]], UB[:, [0, 2, 3]]]); m = (Tq < 13380).all(1); Tq, Uq = Tq[m], Uq[m]
    u = UVB[Uq]; X = (u[..., 0] - KX0) / (KX1 - KX0) * w - .5; Y = ((1 - u[..., 1]) - KY0) / (KY1 - KY0) * h - .5; return raster(X, Y, w, h), Tq
def raster(X, Y, w, h):
    it = np.full((h, w), -1, np.int32); bc = np.zeros((h, w, 3), np.float32)
    for i in np.where((X.max(1) >= 0) & (X.min(1) < w) & (Y.max(1) >= 0) & (Y.min(1) < h))[0]:
        x0, x1 = max(0, int(np.floor(X[i].min()))), min(w - 1, int(np.ceil(X[i].max()))); y0, y1 = max(0, int(np.floor(Y[i].min()))), min(h - 1, int(np.ceil(Y[i].max())))
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); (ax, bx, cx), (ay, by, cy) = X[i], Y[i]; D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(D) < 1e-9: continue
        l0 = ((by - cy) * (gx - cx) + (cx - bx) * (gy - cy)) / D; l1 = ((cy - ay) * (gx - cx) + (ax - cx) * (gy - cy)) / D; l2 = 1 - l0 - l1; k = (l0 > -.02) & (l1 > -.02) & (l2 > -.02); r = it[y0:y1 + 1, x0:x1 + 1]; r[k] = i; bc[y0:y1 + 1, x0:x1 + 1][k] = np.stack([l0, l1, l2], -1)[k]
    return it, bc
def cap(P, nama, tek, px, py, pz, dz): # unjur jaring nipis (kening, bulu mata) dari depan ke atas kulit: pulangkan alfa setiap piksel
    m, a, V, W = pasang(P, nama); T, U = muka(a['faceSizes'], a['faceVerts'], a['faceUVs']); uv = a['uvs'].reshape(-1, 2)[U]; sk = 700; lo = V[:, :2].min(0) - .02; hi = V[:, :2].max(0) + .02; w, h = ((hi - lo) * sk).astype(int); (it, bc) = raster((V[T][..., 0] - lo[0]) * sk, (V[T][..., 1] - lo[1]) * sk, w, h); im = np.array(imej(tek))[..., 3].astype(float) / 255; q = (uv[it] * bc[..., None]).sum(2); al = im[((1 - q[..., 1]) * (im.shape[0] - 1)).astype(int) % im.shape[0], (q[..., 0] * (im.shape[1] - 1)).astype(int) % im.shape[1]] * (it >= 0)
    ix = ((px - lo[0]) * sk).astype(int); iy = ((py - lo[1]) * sk).astype(int); ok = (ix >= 0) & (ix < w) & (iy >= 0) & (iy < h) & (pz > V[:, 2].min() - dz); o = np.zeros(px.shape); o[ok] = al[iy[ok], ix[ok]]; return o
def lembut(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
HP = (752, 1416); PK = None
def kepala(j, P): # tekstur kepala khas setiap orang: warna kulit, kening, garis bulu mata, bibir, misai dan janggut
    global PK
    if PK is None: PK = peta_kepala(*HP)
    q = MUKA[j[0]]; (it, bc), Tq = PK; ada = it >= 0; pos = (P[Tq[it]] * bc[..., None]).sum(2); px, py, pz = [np.where(ada, pos[..., i], -99) for i in range(3)]
    A = np.array(warna(j).crop([int(v * 2048) for v in (KX0, KY0, KX1, KY1)]).resize(HP, Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 90, 2))).astype(float); rng = np.random.default_rng(len(j[0]) * 7 + ord(j[0][1]))
    m_, a_, Ve, _ = pasang(P, 'eyes_low-poly'); mata = Ve.mean(0); mul = P[TK('mouth_mouth-scale-vert-incr')].mean(0); hdg = P[TK('nose_nose-scale-vert-incr')].mean(0); depan = pz > mata[2] - .55; dagu = P[TK('chin_chin-height-incr')][:, 1].min()
    def campurw(al, c): A[:] = A * (1 - al[..., None]) + np.array(c, float) * al[..., None]
    ub = q.get('uban', 0); bulu = np.array([30, 23, 20.]) * (1 - ub) + np.array([205, 192, 172.]) * ub if 'rbt' not in q else np.array(q['rbt']) * .75
    # teduhan lembut: kelopak mata, tepi hidung, bawah bibir
    for sx in (-1, 1): e_ = np.hypot((px - sx * Ve[Ve[:, 0] > 0][:, 0].mean()) / .22, (py - mata[1] - .03) / .13); A *= 1 - .20 * (np.exp(-e_ ** 2) * depan)[..., None] * np.array([.8, 1, 1.05])
    pipi = sum(np.exp(-((px - sx * .47) / .2) ** 2 - ((py - (mata[1] + mul[1]) / 2 + .02) / .17) ** 2) for sx in (-1, 1)) * depan; A *= 1 + pipi[..., None] * np.array([.05, -.05, -.05])
    # bibir: ikut kemerahan asal kulit di sekitar mulut
    dl = np.exp(-(np.abs(px / .27) ** 3 + np.abs((py - mul[1]) / .13) ** 3)) * depan; rd = A[..., 0] / (A[..., 1] + 1); r0 = np.median(rd[ada & (dl > .02)]); bb = dl * lembut(rd, r0 * 1.04, r0 * 1.22); kl = np.array(q['k'], float); campurw(bb * q.get('bibir', .22), kl * [.86, .52, .52])
    # misai, janggut, tunggul
    kmi, kja, ktu = q.get('jg', (0, 0, 0)); nz = rng.random(HP[::-1]); nz = np.array(Image.fromarray((nz * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float) / 255; nz = lembut(nz, .36, .62); luar = 1 - np.clip(dl * 0 + np.exp(-(np.abs(px / .25) ** 4 + np.abs((py - mul[1]) / .085) ** 4)) * 1.5, 0, 1)
    ym = mul[1] + .165 - .32 * px ** 2 - .10 * lembut(np.abs(px), .2, .34); mi = np.exp(-((py - ym) / .062) ** 4) * lembut(-np.abs(px), -.36, -.24) * depan * luar
    ja = lembut(-np.abs(px), -.30, -.16) * lembut(-py, -(mul[1] - .13), -(mul[1] - .20)) * lembut(py, dagu - .1, dagu) * depan * luar; ja = np.maximum(ja, np.exp(-((np.abs(px) - .30) / .05) ** 2) * lembut(-py, -(mul[1] + .1), -mul[1]) * lembut(py, dagu, dagu + .1) * depan * .8)
    yt = mul[1] + .02 + .75 * np.maximum(0, np.abs(px) - .34); tu = lembut(-py, -yt - .1, -yt + .12) * lembut(py, dagu - .45, dagu - .1) * (pz > mata[2] - 1.0) * luar; tu = np.maximum(tu, mi)
    campurw(tu * ktu * (.55 + .45 * nz), bulu * .6 + kl * .25); campurw(np.clip(mi * kmi * (.5 + .6 * nz), 0, .95), bulu); campurw(np.clip(ja * kja * (.45 + .65 * nz), 0, .95), bulu)
    kn = cap(P, 'eyebrows_eyebrow%03d' % q['kening'], 'eyebrows_eyebrow%03d' % q['kening'], px, py - .11 * (.3 - np.abs(px)), pz, .25); kn = np.array(Image.fromarray((kn * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9))).astype(float) / 255; campurw(np.clip(kn * 1.25, 0, .93), bulu)
    bm = cap(P, 'eyelashes_eyelashes0%d' % (1 if j[1] == 'female' else 2), 'eyelashes_eyelashes0%d' % (1 if j[1] == 'female' else 2), px, py, pz, .12); bm = np.array(Image.fromarray((bm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(float) / 255; campurw(np.clip(bm * (1.2 if j[1] == 'female' else .7), 0, .9), [26, 19, 17])
    return Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))
WS = {}
def warna(j): # kulit asas dibawa ke warna sasaran orang itu; butiran kulit dikekalkan
    if j[0] not in WS:
        A = np.array(kulit(j)).astype(float); m = A[int(.44 * 2048):int(.58 * 2048), int(.80 * 2048):int(.90 * 2048)].reshape(-1, 3); m = np.median(m, 0); WS[j[0]] = Image.fromarray(np.clip((A / m) ** 1.08 * np.array(MUKA[j[0]]['k'], float), 0, 255).astype(np.uint8))
    return WS[j[0]]
def kulit(j):
    k = f'{j[2]}_{j[3]}_{j[1]}'
    if k not in SK:
        A = np.array(imej(f'skin_{k}').resize((2048, 2048)))[..., :3].astype(float)
        if j[3] == 'african': A = A * .5 + np.array(imej(f'skin_{j[2]}_asian_{j[1]}').resize((2048, 2048)))[..., :3].astype(float) * .5
        A = A * .82 + A.mean(2, keepdims=True) * .18; rata = A[260:330, 560:900].mean((0, 1)); yy, xx = np.mgrid[0:2048, 0:2048] / 2048; tr = (xx > .14) & (xx < .62) & (yy > .1) & (yy < .8); A[tr] = rata; SK[k] = Image.fromarray(np.clip(A * .97, 0, 255).astype(np.uint8))  # badan di bawah baju: warna rata sahaja
    return SK[k]
for j in JENIS: letak('b_' + j[4], 512, buat_baju(j[4]))
BADAN = {}
for j in JENIS:
    P = (P0 + sum((sasar(f'macrodetails_{j[3]}-{j[1]}-{u}') + sasar(f'macrodetails_universal-{j[1]}-{u}-averagemuscle-averageweight')) * w for u, w in ({'middleage': (('young', .62), ('old', .38))}.get(j[2], ((j[2], 1),)))) + bentukmuka(MUKA[j[0]])).astype(np.float64); BADAN[j[0]] = P
    w, h = 376, 708; x, y = tempat(w, h); atlas.paste(kepala(j, P).resize((w, h), Image.LANCZOS), (x, y)); PETA['h_' + j[0]] = (x, y, w, h)
for j in JENIS: letak('k_' + j[0], 160, lambda: (warna(j), None))
def pejal(k, c, m): return letak('w_' + k, 32, lambda: (Image.new('RGB', (32, 32), c), Image.new('L', (32, 32), m)))
for ji, j in enumerate(JENIS):
    nm, jan, umur, kaum, baju, kasut, rambut, extra = j; P = BADAN[nm]
    bahag = [] # (V, W, T, U, uvs, kotak, ofsZ)
    mb, ab, Vb, Wb = pasang(P, 'outfit_' + baju); T, U = muka(ab['faceSizes'], ab['faceVerts'], ab['faceUVs']); bahag.append((Vb, Wb, T, U, ab['uvs'].reshape(-1, 2), PETA['b_' + baju])); buang = np.zeros(NV, bool); buang[ab['deleteVerts']] = 1
    if kasut: ms, as_, Vs, Ws = pasang(P, 'shoes_' + kasut); T, U = muka(as_['faceSizes'], as_['faceVerts'], as_['faceUVs']); m = (Vs[T][..., 1].max(1) < Vs[:, 1].min() + 1.0) | (baju != 'female_casualsuit01'); T, U = T[m], U[m]; kk = letak('s_' + kasut, 128, lambda: (imej('outfit_' + kasut), None)); bahag.append((Vs, Ws, T, U, as_['uvs'].reshape(-1, 2), kk)); buang[as_['deleteVerts']] = 1
    if rambut: mr, ar, Vr, Wr = pasang(P, 'hair_' + rambut); T, U = muka(ar['faceSizes'], ar['faceVerts'], ar['faceUVs']); 
    if rambut:
        ima = np.array(imej('hair_' + rambut))[..., 3].astype(float) / 255; qa = ar['uvs'].reshape(-1, 2)[U]; al = np.zeros(len(T))
        for w_ in ((1 / 3, 1 / 3, 1 / 3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8), (.45, .45, .1), (.45, .1, .45), (.1, .45, .45)): t_ = (qa * np.array(w_)[None, :, None]).sum(1); al += ima[((1 - t_[:, 1]) % 1 * (ima.shape[0] - 1)).astype(int), (t_[:, 0] % 1 * (ima.shape[1] - 1)).astype(int)] / 7
        T, U = T[al > .42], U[al > .42]  # hujung rambut yang lut sinar dibuang, supaya tepi rambut tidak jadi kepingan hitam
        def br(): im = imej('hair_' + rambut); A = np.array(im).astype(float); a = A[..., 3:] / 255; c = (A[..., :3] * a).sum((0, 1)) / max(a.sum(), 1); B = A[..., :3] * a + c * (1 - a); B = B.mean(2, keepdims=True) / max(c.mean(), 1); return Image.fromarray(np.clip(B ** 1.25 * np.array(MUKA[nm].get('rbt', WR[rambut])), 0, 255).astype(np.uint8)), None  # rambut hitam atau perang gelap, urat kekal
        bahag.append((Vr, Wr, T, U, ar['uvs'].reshape(-1, 2), letak('r_' + rambut + ('_' + nm if 'rbt' in MUKA[nm] else ''), 256, br)))
    me, ae, Ve, We = pasang(P, 'eyes_low-poly'); T, U = muka(ae['faceSizes'], ae['faceVerts'], ae['faceUVs']); bahag.append((Ve, We, T, U, ae['uvs'].reshape(-1, 2), letak('m_' + MUKA[nm].get('mata', 'eyes_darkbrown'), 192, lambda: (imej(MUKA[nm].get('mata', 'eyes_darkbrown')), None))))
    # kulit yang tidak dilindungi baju
    reg = BA['regions']; badan = np.zeros(NV, bool); badan[:13380] = 1; H = sendi(P); hd = H[5]
    J_ = np.arange(NV); F = FB[(badan[FB]).all(1)]; UF = UB[(badan[FB]).all(1)]
    if extra == 'tudung':
        mt = Ve.mean(0); d = P - [0, mt[1] - .22, mt[2]]; el = np.where(d[:, 2] > -.75, np.sqrt((d[:, 0] / .6) ** 2 + (d[:, 1] / np.where(d[:, 1] > 0, .66, .84)) ** 2), 9)  # bukaan muka
        ka = (P[:, 1] > H[3][1] - .75) & (np.abs(P[:, 0]) < 2.05) & badan; sel = ka & (el > 1); Fk = F[sel[F].all(1)]; T = np.concatenate([Fk[:, [0, 1, 2]], Fk[:, [0, 2, 3]]]); n = normal(P, T); V = P.copy(); ada = np.unique(T); V[ada] += n[ada] * np.where(P[ada, 1] > H[4][1] + .3, .2, .5)[:, None]
        ek = np.sort(np.concatenate([Fk[:, [a, (a + 1) % 4]] for a in range(4)]), 1); ue, ce = np.unique(ek, axis=0, return_counts=True); tepi = np.unique(ue[ce == 1]); bawah = tepi[P[tepi, 1] < H[4][1] + .1]; mk = tepi[(P[tepi, 1] >= H[4][1] - .3) & (el[tepi] < 3)]
        E = np.concatenate([Fk[:, [a, (a + 1) % 4]] for a in range(4)]); E = np.concatenate([E, E[:, ::-1]]); dg = np.bincount(E[:, 0], minlength=NV)[:, None]
        for it in range(26):
            s = np.zeros_like(V); np.add.at(s, E[:, 0], V[E[:, 1]]); L = s / np.maximum(dg, 1); k = np.where(P[:, 1:2] < H[5][1] + .1, .75, .45); V[ada] = (V + (L - V) * k)[ada]
            dd = ((V - P) * n).sum(1); kur = np.where(P[:, 1] > H[4][1] + .4, 0, np.maximum(0, .4 - dd)); V[ada] += (n * kur[:, None])[ada]
        bawah = bawah[~np.isin(bawah, mk)]; y0 = H[3][1] - .95; V[bawah, 1] = y0 + .05 * np.cos(V[bawah, 0] * 3); V[bawah, 0] *= 1.04; V[bawah, 2] += np.where(V[bawah, 2] > 0, .1, -.06); dm = V[mk] - [0, mt[1] - .22, mt[2]]; r_ = np.sqrt((dm[:, 0] / .57) ** 2 + (dm[:, 1] / np.where(dm[:, 1] > 0, .62, .86)) ** 2).clip(.3); V[mk, 0] = dm[:, 0] / r_; V[mk, 1] = mt[1] - .22 + dm[:, 1] / r_
        # kain jatuh lurus dari rahang ke bahu dan dada, dengan lipatan lembut
        zc = H[4][2]; ya, yb = mt[1] - .95, H[3][1] - .25; an = np.arctan2(V[:, 0], V[:, 2] - zc); rj = np.hypot(V[:, 0], V[:, 2] - zc); nb = 40; bn = ((an + np.pi) / (2 * np.pi) * nb)
        def cincin(y, l): # jejari pada satu aras untuk setiap arah
            g = ada[np.abs(V[ada, 1] - y) < l]; q = np.array([np.nan if not len(k := g[np.abs((bn[g] - i + nb / 2) % nb - nb / 2) < 1.6]) else np.percentile(rj[k], 80) for i in range(nb)]); ok = ~np.isnan(q); q = np.interp(np.arange(nb), np.arange(nb)[ok], q[ok], period=nb); return (np.roll(q, 1) + 2 * q + np.roll(q, -1)) / 4
        ra, rb = cincin(ya, .3), cincin(yb, .3); u = ((ya - V[:, 1]) / (ya - yb)).clip(0, 1); I = np.arange(nb + 1); A_ = np.interp(bn % nb, I, np.r_[ra, ra[0]]); B_ = np.interp(bn % nb, I, np.r_[rb, rb[0]]); sas = A_ + (B_ - A_) * u ** .85 + .05 * np.sin(an * 11 + V[:, 1] * 2.2) * np.sin(np.pi * u) ; kn = (V[:, 1] < ya) & (V[:, 1] > yb) & np.isin(np.arange(NV), ada) & ~np.isin(np.arange(NV), mk); rn = np.where(kn, np.maximum(rj, sas), rj); fk = rn / np.maximum(rj, .01); V[:, 0] *= fk; V[:, 2] = zc + (V[:, 2] - zc) * fk
        for it in range(3): s = np.zeros_like(V); np.add.at(s, E[:, 0], V[E[:, 1]]); L = s / np.maximum(dg, 1); g = ada[~np.isin(ada, tepi)]; V[g] += (L[g] - V[g]) * .5
        gl = ada[~np.isin(ada, tepi) & (V[ada, 1] < ya + .1) & (V[ada, 1] > yb - .45) & (np.abs(V[ada, 0]) < .85)]
        for it in range(16): s = np.zeros_like(V); np.add.at(s, E[:, 0], V[E[:, 1]]); L = s / np.maximum(dg, 1); V[gl] += (L[gl] - V[gl]) * .6  # lipatan bawah dagu diratakan
        # berat tulang ikut kedudukan kain, bukan kulit asal: tanpa ini kain di leher terbelah bila kepala menoleh
        WT = W0.copy(); WT[:, 4] += WT[:, 5]; WT[:, 5] = 0
        for it in range(14): sw = np.zeros_like(WT); np.add.at(sw, E[:, 0], WT[E[:, 1]]); WT[ada] = (WT * .4 + sw / np.maximum(dg, 1) * .6)[ada]
        ak = (lambda t: t * t * (3 - 2 * t))(np.clip((V[:, 1] - H[4][1] + .15) / (mt[1] - .75 - H[4][1] + .15), 0, 1))[:, None]; ev = np.sqrt((V[:, 0] / .6) ** 2 + ((V[:, 1] - mt[1] + .22) / np.where(V[:, 1] > mt[1] - .22, .66, .84)) ** 2); ak = np.maximum(ak, np.where(V[:, 2] > mt[2] - .9, 1 - lembut(ev, 1.06, 1.5), 0)[:, None]); WT = WT / np.maximum(WT.sum(1, keepdims=True), 1e-6) * (1 - ak); WT[:, 5] += ak[:, 0]
        uv = np.full((1, 2), .5); bahag.append((V, WT, T, np.zeros_like(T), uv, pejal('tudung', (175, 175, 175), 128))); buang |= sel & (el > 1.12) & (P[:, 1] > H[4][1] - .2)
    F = F[~buang[F].any(1)]; 
    m2 = (badan[FB]).all(1) & ~buang[FB].any(1); F = FB[m2]; UF = UB[m2]; T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); U = np.concatenate([UF[:, [0, 1, 2]], UF[:, [0, 2, 3]]]); kp_ = W0[:, 4] + W0[:, 5] > .5; tg = W0[:, 9] + W0[:, 13] > .35; ln = W0[:, 7] + W0[:, 11] + W0[:, 8] + W0[:, 12] + W0[:, 9] + W0[:, 13] > .5; nampak = kp_ | (ln if baju in ('male_casualsuit04', 'female_casualsuit01', 'male_worksuit01') else tg) | (0 if kasut else W0[:, 16] + W0[:, 19] > .5) | ((P[:, 1] > H[4][1] - .55) & (np.abs(P[:, 0]) < .75)); m3 = nampak[T].any(1); T, U = T[m3], U[m3]
    uk = UVB[U]; kk_ = ((uk[..., 0] > KX0) & (1 - uk[..., 1] > KY0) & (1 - uk[..., 1] < KY1)).all(1); bahag.append((P, W0, T[~kk_], U[~kk_], UVB, PETA['k_' + nm])); hx, hy, hw, hh = PETA['h_' + nm]; UVH = np.stack([(UVB[:, 0] - KX0) / (KX1 - KX0), 1 - ((1 - UVB[:, 1]) - KY0) / (KY1 - KY0)], 1).clip(0, 1); bahag.append((P, W0, T[kk_], U[kk_], UVH, (hx, hy, hw, hh)))
    # topi: jasad putaran pada kepala
    KW = np.zeros((1, 20)); KW[0, 5] = 1; kp = P[(P[:, 1] > hd[1] + .2) & badan]; cx, cz = 0, (kp[:, 2].max() + kp[:, 2].min()) / 2 - .06; ty = kp[:, 1].max(); rx = np.abs(kp[:, 0]).max() * .93; rz = (kp[:, 2].max() - kp[:, 2].min()) / 2 * .97
    def putar(prof, kunci, lonjong=1.0, depan=0., n=20): # prof: (jejari berganda, tinggi relatif puncak dm)
        V, T = [], []
        for r, y in prof:
            for i in range(n): a = i / n * 2 * np.pi; f = max(0, np.sin(a)); q = r * (1 + (depan * f ** 3 if r > 1.14 else 0)); V.append((cx + np.cos(a) * rx * q, ty + y, cz + np.sin(a) * rz * lonjong * q))
        for k in range(len(prof) - 1):
            for i in range(n): a, b = k * n + i, k * n + (i + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
        V = np.array(V); T = np.array(T); bahag.append((V, np.repeat(KW, len(V), 0), T, np.zeros_like(T), np.full((1, 2), .5), kunci))
    if extra == 'kopiah': putar([(1.05, -.86), (1.115, -.82), (1.09, .06), (1.02, .13), (.0, .15)], pejal('kopiah', (30, 30, 34), 0))
    if extra == 'helmet': putar([(1.02, -.92), (1.42, -.95), (1.44, -.9), (1.16, -.82), (1.15, -.4), (.98, .05), (.62, .26), (.0, .34)], pejal('helmet', (236, 178, 20), 0), depan=.3)
    if extra == 'bomba': putar([(1.02, -.98), (1.5, -1.1), (1.52, -1.02), (1.2, -.82), (1.2, -.4), (1.02, .1), (.62, .36), (.0, .44)], pejal('bomba', (196, 34, 22), 0), depan=.15); putar([(1.215, -.78), (1.23, -.76), (1.23, -.6), (1.215, -.58)], pejal('pantul', (230, 230, 190), 0))
    if extra == 'topi': putar([(1.04, -.88), (1.1, -.86), (1.09, -.5), (1.36, -.12), (1.3, .02), (.9, .1), (0, .14)], pejal('topi', (18, 24, 46), 0)); putar([(1.105, -.86), (1.32, -.93), (1.34, -.9), (1.105, -.8)], pejal('hitam', (12, 12, 14), 0), depan=.35); putar([(1.112, -.72), (1.118, -.6)], pejal('emas', (205, 160, 60), 0))
    # rambut di bawah topi dibuang, supaya topi duduk kemas dan rambut tepi sahaja kelihatan
    if rambut and extra in ('helmet', 'topi', 'bomba'):
        i = [k for k, b in enumerate(bahag) if b[0] is Vr][0]; b = bahag[i]; rj = np.hypot(b[0][:, 0] / rx, (b[0][:, 2] - cz) / rz); jahat = (b[0][:, 1] > ty - .84) | (rj > 1.13) | ((b[0][:, 2] > Ve[:, 2].max() - .35) & (b[0][:, 1] < ty - .8)); m = ~jahat[b[2]].any(1); bahag[i] = (b[0], b[1], b[2][m], b[3][m], *b[4:])
    # muka yang tidak mungkin kelihatan (rongga mulut, dalam soket mata, kulit bawah kain) dibuang, jadi bajet segi tiga pergi ke muka dan tangan
    Vs_ = np.concatenate([np.asarray(b[0], float) for b in bahag]); of = np.cumsum([0] + [len(b[0]) for b in bahag]); Ts_ = np.concatenate([b[2] + o for b, o in zip(bahag, of)]); ms_ = trimesh.Trimesh(Vs_, Ts_, process=False); a_, b_, c_ = [Vs_[Ts_[:, k]] for k in range(3)]; fn = np.cross(b_ - a_, c_ - a_); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); nl = np.concatenate([np.full(len(b[2]), b[0] is not P) for b in bahag]); rg = np.random.default_rng(3)
    ml = P[TK('mouth_mouth-scale-vert-incr')]; gm = (a_ + b_ + c_) / 3; nl |= (np.abs(gm[:, 0]) < .34) & (np.abs(gm[:, 1] - ml[:, 1].mean()) < .13) & (gm[:, 2] > ml[:, 2].max() - .32)  # celah bibir tetap berlatar
    for it in range(40):
        g = np.where(~nl)[0]; d = rg.normal(size=(len(g), 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d += fn[g] * 1.02; d /= np.linalg.norm(d, axis=1, keepdims=True); w_ = rg.dirichlet((1, 1, 1), len(g)); o_ = a_[g] * w_[:, :1] + b_[g] * w_[:, 1:2] + c_[g] * w_[:, 2:] + fn[g] * .004; nl[g[~ms_.ray.intersects_any(o_, d)]] = 1
    of = np.cumsum([0] + [len(b[2]) for b in bahag]); bahag = [(b[0], b[1], b[2][nl[of[i]:of[i + 1]]], b[3][nl[of[i]:of[i + 1]]], *b[4:]) for i, b in enumerate(bahag)]
    # cantum: pecah ikut (bucu, uv)
    VV, NN, UU, WW, TT = [], [], [], [], []; of = 0
    for V, W, T, U, uv, (kx, ky, ks, *kt) in bahag:
        if not len(T): continue
        kt = kt[0] if kt else ks
        n = normal(np.asarray(V, float), T); kk = T.reshape(-1).astype(np.int64) * 200000 + U.reshape(-1); u, inv = np.unique(kk, return_inverse=True); vi, ui = u // 200000, u % 200000; q = uv[ui] % 1.0001; VV.append(np.asarray(V)[vi]); NN.append(n[vi]); WW.append(np.asarray(W)[vi]); UU.append(np.stack([(kx + .5 + q[:, 0] * (ks - 1)) / ATLAS, (ky + .5 + (1 - q[:, 1]) * (kt - 1)) / ATLAS], 1)); TT.append(inv.reshape(-1, 3) + of); of += len(u)
    V, N, UV, W, T = map(np.concatenate, (VV, NN, UU, WW, TT)); lo = V[:, 1].min(); 
    # pose rehat -> pose T, skala meter
    A = [np.eye(3)] * 20; SK = .1
    def putarke(a, b): a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + k + k @ k / (1 + c)
    for s, k in (('left', 1), ('right', -1)):
        i = T20.index(s + 'UpperArm'); A[i] = putarke(H[i + 1] - H[i], np.array([k, 0, 0.])); A[i + 1] = putarke(H[i + 2] - H[i + 1], np.array([k, 0, 0.])); A[i + 2] = A[i + 1]; i = T20.index(s + 'UpperLeg'); A[i] = putarke(H[i + 1] - H[i], np.array([0, -1., 0])); A[i + 1] = putarke(H[i + 2] - H[i + 1], np.array([0, -1., 0]))
    F_ = []; info = {}
    for k, (L, ul) in KLIP.items():
        info[k] = [len(F_), len(L), ul]
        for Pq, p in L:
            G_ = [None] * 20; X = [None] * 20; ph = (H[0][1] - lo) * SK; M = np.zeros((20, 3, 4))
            for b in range(20):
                G_[b] = Pq[T20[b]] if IB[b] < 0 else G_[IB[b]] @ Pq[T20[b]]; Rb = G_[b] @ A[b]; X[b] = np.array([p[0] * ph, p[1] * ph, p[2] * ph]) if IB[b] < 0 else X[IB[b]] + (G_[IB[b]] @ A[IB[b]]) @ ((H[b] - H[IB[b]]) * SK); M[b, :, :3] = Rb; M[b, :, 3] = X[b] - Rb @ (H[b] - [0, lo, 0]) * SK
            F_.append(M)
    V = (V - [0, lo, 0]) * SK; F_ = np.array(F_, np.float32)
    # tapak kaki sentiasa di tanah: laras tinggi setiap bingkai
    w4 = np.argsort(-W, 1)[:, :4]; wv = np.take_along_axis(W, w4, 1); wv /= wv.sum(1, keepdims=True); sm = np.random.default_rng(1).choice(len(V), 2500)
    for f in range(len(F_)):
        Mv = (F_[f][w4[sm]] * wv[sm][..., None, None]).sum(1); y = (Mv[:, 1, :3] * V[sm]).sum(1) + Mv[:, 1, 3]; ym = np.partition(y, 12)[12]
        nama = [k for k, i in info.items() if i[0] <= f < i[0] + i[1]][0]; F_[f][:, 1, 3] -= ym if nama not in ('lari', 'panik', 'duduk') else (ym if ym < 0 else 0) if nama != 'duduk' else 0
    with open(f'{K}/{nm}.raw', 'wb') as fo: fo.write(struct.pack('<III', len(V), len(T), len(F_))); [fo.write(a.tobytes()) for a in (V.astype('<f4'), N.astype('<f4'), UV.astype('<f4'), w4.astype('u1'), (wv * 255).round().astype('u1'), T.astype('<u4'), F_.astype('<f4'))]
    hasil.append({'nama': nm, 'tinggi': float(V[:, 1].max()), 'klip': info}); print(nm, len(V), len(T), 'tinggi %.2f' % V[:, 1].max(), 'bingkai', len(F_), flush=True)
a = Image.merge('RGBA', (*atlas.split(), lapik)); a.save(f'{K}/orang.png'); json.dump({'jenis': hasil, 'laju': G['jalan']['v']}, open(f'{K}/orang.json', 'w'))
# PENTING: bila menukar orang.png kepada WebP (termasuk orang-ringan.webp), guna exact=True. Saluran alfa menyimpan jenis kain, bukan lut sinar;
# tanpa exact, warna kulit (alfa 0) dibuang dan semua orang jadi hitam di telefon.
