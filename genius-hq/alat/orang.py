# Bina watak manusia sebenar (aset/*.vrm) daripada Microsoft Rocketbox (lesen MIT): badan, kepala, tudung, rambut dan kopiah digabung ikut watak office.
# Data mentah: <RB>/npz/*.npz (dibaca daripada FBX) dan <RB>/dl/<nama>/*.tga. Guna: python3 alat/orang.py <RB> <folder keluar> [nama ...]
import sys, glob, json, struct, io, math, numpy as np
from PIL import Image, ImageFilter
RB, KEL = sys.argv[1], sys.argv[2]; PILIH = sys.argv[3:]
_z, _t = {}, {}
def D(n):
    if n not in _z: _z[n] = dict(np.load(f'{RB}/npz/{n}.npz', allow_pickle=False)); _z[n]['nama'] = n
    return _z[n]
def tex(n, k):
    if (n, k) not in _t:
        f = [x for x in glob.glob(f'{RB}/dl/{n}/*_color.tga') if k in x.split('/')[-1]] or glob.glob(f'{RB}/dl/{n}/*_color.tga')
        im = Image.open(f[0]); _t[n, k] = np.asarray(im.convert('RGBA' if im.mode == 'RGBA' else 'RGB')).astype(np.float32) / 255
    return _t[n, k]
_n = {}
def normal(n, k):
    if (n, k) not in _n: _n[n, k] = normal0(n, k)
    return _n[n, k]
def normal0(n, k): return np.asarray(Image.open([x for x in glob.glob(f'{RB}/dl/{n}/*_normal.tga') if k in x][0]).convert('RGB')).astype(np.float32) / 255
GL = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float) # Blender (muka -Y, atas Z) kepada VRM 0 (muka -Z, atas Y)

# ---- tulang: nama Rocketbox kepada nama VRM, dan induk
B = [('hips', 'Pelvis', None), ('spine', 'Spine', 'hips'), ('chest', 'Spine1', 'spine'), ('upperChest', 'Spine2', 'chest'), ('neck', 'Neck', 'upperChest'), ('head', 'Head', 'neck'), ('leftEye', 'LEye', 'head'), ('rightEye', 'REye', 'head')]
JARI = [('Index', 1), ('Middle', 2), ('Ring', 3), ('Little', 4)]
for s, S in (('left', 'L'), ('right', 'R')):
    B += [(s + 'Shoulder', S + ' Clavicle', 'upperChest'), (s + 'UpperArm', S + ' UpperArm', s + 'Shoulder'), (s + 'LowerArm', S + ' Forearm', s + 'UpperArm'), (s + 'Hand', S + ' Hand', s + 'LowerArm')]
    B += [(s + 'ThumbProximal', S + ' Finger0', s + 'Hand'), (s + 'ThumbIntermediate', S + ' Finger01', s + 'ThumbProximal'), (s + 'ThumbDistal', S + ' Finger02', s + 'ThumbIntermediate')]
    for j, i in JARI: B += [(s + j + 'Proximal', f'{S} Finger{i}', s + 'Hand'), (s + j + 'Intermediate', f'{S} Finger{i}1', s + j + 'Proximal'), (s + j + 'Distal', f'{S} Finger{i}2', s + j + 'Intermediate')]
    B += [(s + 'UpperLeg', S + ' Thigh', 'hips'), (s + 'LowerLeg', S + ' Calf', s + 'UpperLeg'), (s + 'Foot', S + ' Foot', s + 'LowerLeg'), (s + 'Toes', S + ' Toe0', s + 'Foot')]
NB = [b[0] for b in B]; IDX = {b: i for i, b in enumerate(NB)}; RBI = {'Bip01 ' + b[1]: i for i, b in enumerate(B)}; INDUK = [IDX[b[2]] if b[2] else -1 for b in B]
def ayun(a, b): # putaran terpendek daripada arah a ke arah b
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def rangka(d):
    H = {}; L = list(d['B'])
    for i, (n, r, _) in enumerate(B): H[n] = GL @ d['H'][L.index('Bip01 ' + r)]
    R = {n: np.eye(3) for n in NB}
    for s, k in (('left', -1.), ('right', 1.)):
        X = np.array([k, 0, 0]); r = ayun(H[s + 'LowerArm'] - H[s + 'UpperArm'], X); R[s + 'UpperArm'] = r; r = ayun(r @ (H[s + 'Hand'] - H[s + 'LowerArm']), X) @ r; R[s + 'LowerArm'] = r
        r = ayun(r @ (H[s + 'MiddleProximal'] - H[s + 'Hand']), X) @ r
        # tapak tangan menghala ke bawah: putar pada paksi lengan sampai garis buku jari mendatar
        g = r @ (H[s + 'IndexProximal'] - H[s + 'LittleProximal']); a = math.atan2(g[1], -g[2]); a = -a if k > 0 else a; q = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); q2 = q.T
        r = min((q @ r, q2 @ r), key=lambda m: abs((m @ (H[s + 'IndexProximal'] - H[s + 'LittleProximal']))[1])); R[s + 'Hand'] = r
        for j, _ in JARI:
            f = R[s + 'Hand'] @ (H[s + j + 'Intermediate'] - H[s + j + 'Proximal']); u = np.array([k, 0, np.clip(f[2] / abs(f[0]), -.16, .16)]); rr = ayun(f, u) @ R[s + 'Hand']; R[s + j + 'Proximal'] = rr
            rr = ayun(rr @ (H[s + j + 'Distal'] - H[s + j + 'Intermediate']), u) @ rr; R[s + j + 'Intermediate'] = R[s + j + 'Distal'] = rr
        for t in ('ThumbProximal', 'ThumbIntermediate', 'ThumbDistal'): R[s + t] = R[s + 'Hand']
        Y = np.array([0, -1., 0]); r = ayun(H[s + 'LowerLeg'] - H[s + 'UpperLeg'], Y); R[s + 'UpperLeg'] = r; R[s + 'LowerLeg'] = ayun(r @ (H[s + 'Foot'] - H[s + 'LowerLeg']), Y) @ r
    P = {}
    for n, _, p in B: P[n] = H[n].copy() if not p else P[p] + R[p] @ (H[n] - H[p])
    dy = .1 * 0 + H['leftFoot'][1] - P['leftFoot'][1]
    for n in P: P[n] = P[n] + [0, dy, 0]
    return H, R, P

# ---- potongan jaring: segi tiga dipilih daripada satu model
class Potong:
    def __init__(s, n, pilih=None, bahan=None):
        d = s.d = D(n); m = list(d['mats']); ok = np.ones(len(d['T']), bool)
        if bahan: ok &= np.isin(d['mt'], [i for i, x in enumerate(m) if any(b in x for b in bahan.split('|'))])
        s.t = np.nonzero(ok)[0]; s.V = d['P'].copy(); s.K = d['K']; s.kembang = 0
        if pilih is not None: s.t = s.t[pilih(s)]
    @property
    def c(s): return s.V[s.d['T'][s.t]].mean(1) # tengah setiap segi tiga (ruang Blender)
    @property
    def uvc(s): return s.d['uv'][s.d['L'][s.t]].mean(1)
    def warna(s, T): h, w = T.shape[:2]; u = s.uvc; return T[(np.clip(1 - u[:, 1] % 1, 0, .9999) * h).astype(int), (u[:, 0] % 1 * w).astype(int)]
    def wt(s, *k): L = list(s.d['B']); w = s.d['w'][:, [i for i, b in enumerate(L) if any(q in b for q in k)]].sum(1); return w[s.d['T'][s.t]].mean(1)
    def ambil(s, m): q = object.__new__(Potong); q.__dict__ = dict(s.__dict__); q.t = s.t[m]; return q
def raster(p, S): # kedudukan 3D setiap piksel tekstur
    O = np.full((S, S, 3), np.nan, np.float32); uv = p.d['uv'][p.d['L'][p.t]].copy(); uv[..., 1] = 1 - uv[..., 1]; uv *= S; V = p.V[p.d['T'][p.t]]
    for a, v in zip(uv, V):
        x0, y0 = np.floor(a.min(0) - 1).astype(int); x1, y1 = np.ceil(a.max(0) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, S), min(y1, S)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); (ax, ay), (bx, by), (cx, cy) = a; q = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(q) < 1e-9: continue
        l = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / q; m = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / q; n = 1 - l - m; k = (l > -.08) & (m > -.08) & (n > -.08); O[y0:y1, x0:x1][k] = (l[..., None] * v[0] + m[..., None] * v[1] + n[..., None] * v[2])[k]
    return O
_k = {}
def kecil(T, S):
    if (id(T), S) not in _k: _k[id(T), S] = (kecil0(T, S), T)
    return _k[id(T), S][0]
def kecil0(T, S): return np.asarray(Image.fromarray((np.clip(T, 0, 1) * 255).astype(np.uint8)).resize((S, S), Image.LANCZOS)).astype(np.float32) / 255
lum = lambda T: T[..., :3] @ np.array([.3, .59, .11], np.float32)
def kain(T, topeng, rgb, kuat=1., rujuk=None, had=(.35, 1.45)): # warnakan semula kain, lipatan asal kekal
    l = lum(T); m = rujuk or np.median(l[topeng]); f = np.clip((l / max(m, .01)), 0, 3) ** kuat; f = np.clip(f, *had); W = np.array([int(rgb[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32); R = np.clip(W * f[..., None], 0, 1); O = T.copy(); O[..., :3] = np.where(topeng[..., None], R, O[..., :3]); return O
def kabur(x, r):
    for ax in (0, 1): c = np.cumsum(np.pad(x, [(r + 1, r) if a == ax else (0, 0) for a in (0, 1)], mode='edge'), ax, dtype=np.float64); n = x.shape[ax]; x = (np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(n), ax)) / (2 * r + 1)
    return x.astype(np.float32)
def alir(T, ada): # panjangkan warna ke luar jalur UV supaya tiada garisan hitam
    a = ada.astype(np.float32); O = T * a[..., None]
    for r in (2, 4, 8, 16):
        g = lambda x: kabur(x, r); w = g(a); Q = np.dstack([g(O[..., i]) for i in range(O.shape[2])]) / np.maximum(w, 1e-4)[..., None]; k = (a < .5) & (w > .003); O[k] = Q[k]; a[k] = 1
    O[a < .5] = O[a > .5].mean(0) if (a > .5).any() else 0; return O

# ---- penulis VRM
KUNCI = {'a': {'AA_VI_10_aa': .9, 'AK_25_JawOpen': .15}, 'u': {'AA_VI_14_U': .9}, 'blink': {'AK_09_EyeBlinkLeft': 1, 'AK_10_EyeBlinkRight': 1}, 'joy': {'AK_44_MouthSmileLeft': .62, 'AK_45_MouthSmileRight': .62, 'AK_07_CheekSquintLeft': .4, 'AK_08_CheekSquintRight': .4}, 'fun': {'AK_44_MouthSmileLeft': .3, 'AK_45_MouthSmileRight': .3}, 'sorrow': {'AK_30_MouthFrownLeft': .6, 'AK_31_MouthFrownRight': .6, 'AK_03_BrowInnerUp': .6}, 'angry': {'AK_01_BrowDownLeft': .8, 'AK_02_BrowDownRight': .8, 'AK_30_MouthFrownLeft': .3, 'AK_31_MouthFrownRight': .3}}
class VRM:
    def __init__(s, tajuk, dasar): s.H, s.R, s.P = rangka(D(dasar)); s.d0 = D(dasar); s.bin = bytearray(); s.bv, s.ac, s.im, s.mat, s.mesh, s.nod, s.tj = [], [], [], [], [], [], tajuk; s.tx = {}
    def view(s, b): s.bin += b'\0' * (-len(s.bin) % 4); s.bv.append({'buffer': 0, 'byteOffset': len(s.bin), 'byteLength': len(b)}); s.bin += b; return len(s.bv) - 1
    def acc(s, a, t, ct, mm=0): a = np.ascontiguousarray(a); q = {'bufferView': s.view(a.tobytes()), 'componentType': ct, 'count': len(a) if t != 'SCALAR' else a.size, 'type': t}; mm and q.update(min=[float(x) for x in a.min(0)], max=[float(x) for x in a.max(0)]); s.ac.append(q); return len(s.ac) - 1
    def gambar(s, T, q=80):
        if id(T) not in s.tx: b = io.BytesIO(); Image.fromarray((np.clip(T, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, exact=T.shape[2] == 4); s.im.append({'bufferView': s.view(b.getvalue()), 'mimeType': 'image/webp'}); s.tx[id(T)] = (len(s.im) - 1, T)
        return s.tx[id(T)][0]
    def bahan(s, nama, T=None, rgb=(1, 1, 1), kasar=.85, n=None, alfa=None, dua=False, kn=.8):
        m = {'name': nama, 'pbrMetallicRoughness': {'baseColorFactor': [*(float(x) for x in rgb), 1], 'metallicFactor': 0, 'roughnessFactor': kasar}, 'doubleSided': dua}
        if T is not None: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': s.gambar(T)}
        if n is not None: m['normalTexture'] = {'index': s.gambar(n, 84), 'scale': kn}
        if alfa: m['alphaMode'] = 'MASK'; m['alphaCutoff'] = alfa
        s.mat.append(m); return len(s.mat) - 1
    def tulang(s, d, v): # pemberat empat tulang bagi setiap bucu
        L = list(d['B']); W = np.zeros((len(v), len(NB)), np.float32); w = d['w'][v]
        for i, b in enumerate(L): W[:, RBI.get(b, IDX['head'])] += w[:, i]
        return W
    def nodus(s, nama, bahagian, pakai=None, ekstra=None, muka=False):
        pr = []
        for p, m in bahagian:
            if isinstance(p, dict): V, N, UV, W, I, K = p['V'], p['N'], p.get('UV'), p['W'], p['I'], None
            else:
                d = p.d; l = d['L'][p.t].ravel(); v = d['T'][p.t].ravel(); u = np.round(d['uv'][l], 5); n = np.round(d['cn'][l], 2); _, a, I = np.unique(np.column_stack([v, u, n]), axis=0, return_index=True, return_inverse=True); I = I.ravel(); v0 = v[a]
                N = d['cn'][l[a]] @ GL.T; V = p.V[v0] @ GL.T + (N * p.kembang if p.kembang else 0); UV = np.column_stack([d['uv'][l[a]][:, 0], 1 - d['uv'][l[a]][:, 1]]); W = s.tulang(d, v0); K = {}
                if muka: K = {k: sum(p.K[list(d['keys']).index(x)][v0] * f for x, f in q.items()) @ GL.T for k, q in KUNCI.items()}
            o = np.argsort(-W, axis=1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-6); o = np.where(w4 > 0, o, 0)
            q = {'attributes': {'POSITION': s.acc(V.astype(np.float32), 'VEC3', 5126, 1), 'NORMAL': s.acc((N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)).astype(np.float32), 'VEC3', 5126), 'JOINTS_0': s.acc(o.astype(np.uint16), 'VEC4', 5123), 'WEIGHTS_0': s.acc(w4.astype(np.float32), 'VEC4', 5126)}, 'indices': s.acc(np.asarray(I).astype(np.uint32).ravel(), 'SCALAR', 5125), 'material': m}
            if UV is not None: q['attributes']['TEXCOORD_0'] = s.acc(UV.astype(np.float32), 'VEC2', 5126)
            if K: q['targets'] = [{'POSITION': s.acc(np.where(np.abs(x) < 2e-5, 0, x).astype(np.float32), 'VEC3', 5126, 1)} for x in K.values()]
            pr.append(q)
        me = {'name': nama, 'primitives': pr}
        if muka: me['extras'] = {'targetNames': list(KUNCI)}; me['weights'] = [0] * len(KUNCI)
        s.mesh.append(me); s.nod.append({'name': nama, 'mesh': len(s.mesh) - 1, 'skin': 0, 'extras': {**({'pakai': pakai} if pakai else {}), **(ekstra or {})}, '_muka': muka})
    def simpan(s, f, ekstra):
        ib = np.zeros((len(NB), 4, 4), np.float32)
        for i, n in enumerate(NB): M = np.eye(4); M[:3, :3] = s.R[n]; M[:3, 3] = -s.R[n] @ s.H[n]; ib[i] = M.T
        aib = s.acc(ib.reshape(-1, 16), 'MAT4', 5126); nn = [{'name': n, 'translation': [float(x) for x in (s.P[n] - s.P[B[i][2]] if B[i][2] else s.P[n])]} for i, n in enumerate(NB)]
        for i, p in enumerate(INDUK):
            if p >= 0: nn[p].setdefault('children', []).append(i)
        o = len(nn); muka = [i for i, x in enumerate(s.nod) if x.pop('_muka')]; nn += s.nod; akar = len(nn); nn.append({'name': 'Watak', 'children': [0, *range(o, akar)], 'extras': ekstra})
        L = lambda i: [{'mesh': s.nod[m]['mesh'], 'index': i, 'weight': 100} for m in muka]
        T3 = {'leftThumbProximal': 'leftThumbProximal'}
        vrm = {'exporterVersion': 'orang.py', 'specVersion': '0.0', 'meta': {'title': s.tj, 'version': '1', 'author': 'Microsoft Rocketbox (MIT)', 'contactInformation': '', 'reference': '', 'allowedUserName': 'Everyone', 'violentUssageName': 'Disallow', 'sexualUssageName': 'Disallow', 'commercialUssageName': 'Allow', 'otherPermissionUrl': '', 'licenseName': 'Other', 'otherLicenseUrl': 'https://github.com/microsoft/Microsoft-Rocketbox'}, 'humanoid': {'humanBones': [{'bone': n, 'node': i, 'useDefaultValues': True} for i, n in enumerate(NB)]}, 'firstPerson': {'lookAtTypeName': 'Bone', **{k: {'curve': [0, 0, 0, 1, 1, 1, 1, 0], 'xRange': 90, 'yRange': 10} for k in ('lookAtHorizontalInner', 'lookAtHorizontalOuter', 'lookAtVerticalDown', 'lookAtVerticalUp')}}, 'blendShapeMaster': {'blendShapeGroups': [{'name': k, 'presetName': k, 'binds': L(i), 'materialValues': [], 'isBinary': False} for i, k in enumerate(KUNCI)]}, 'secondaryAnimation': {'boneGroups': [], 'colliderGroups': []}, 'materialProperties': [{'name': m['name'], 'shader': 'VRM_USE_GLTFSHADER', 'renderQueue': 2000, 'floatProperties': {}, 'vectorProperties': {}, 'textureProperties': {}, 'keywordMap': {}, 'tagMap': {}} for m in s.mat]}
        j = {'asset': {'version': '2.0', 'generator': 'genius-hq alat/orang.py'}, 'extensionsUsed': ['VRM'], 'extensions': {'VRM': vrm}, 'buffers': [{'byteLength': len(s.bin)}], 'bufferViews': s.bv, 'accessors': s.ac, 'images': s.im, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'textures': [{'source': i, 'sampler': 0} for i in range(len(s.im))], 'materials': s.mat, 'meshes': s.mesh, 'skins': [{'joints': list(range(len(NB))), 'inverseBindMatrices': aib, 'skeleton': 0}], 'nodes': nn, 'scenes': [{'nodes': [akar]}], 'scene': 0}
        t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); b = bytes(s.bin) + b'\0' * (-len(s.bin) % 4); open(f, 'wb').write(b'glTF' + struct.pack('<III', 2, 28 + len(t) + len(b), len(t)) + b'JSON' + t + struct.pack('<I', len(b)) + b'BIN\0' + b); print(f, len(t) + len(b) >> 10, 'KB', flush=True)
exec(open(__file__.replace('orang.py', 'orang_rupa.py')).read())
