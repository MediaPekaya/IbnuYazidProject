# Baju kerja formal (kot, kemeja, tali leher, seluar slack) untuk watak anime Genius HQ. Baju asal kekal untuk waktu rehat, malam dan solat.
# Guna: python3 kot.py masuk.vrm badan.vrm keluar.vrm gaya    (fail .vrm yang sudah dibuka: node padat.mjs --buka)
#   badan.vrm = model rangka sama yang kulit badannya penuh (hud, rompi, putih, manis, malam, hijau).
# Semuanya dibina dalam ukuran badan lelaki rujukan, kemudian diselaraskan ke rangka model (Ke / Dari).
# Nod yang dihasilkan bertanda extras.baju = 'kerja' | 'rehat'; yang tiada tanda sentiasa dipakai.
import bpy, json, struct, io, sys, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
SRC, BADAN, OUT, GAYA = sys.argv[-4:]
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}; DT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4', 5122: '<i2', 5120: 'i1'}
def buka(f):
    b = open(f, 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+L]); B = b[28+L:]; A = []
    for a in J['accessors']:
        q = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; d = np.dtype(DT[a['componentType']]); st = q.get('byteStride') or d.itemsize*n; o = q.get('byteOffset', 0)+a.get('byteOffset', 0)
        r = np.frombuffer(B, 'u1', st*(a['count']-1)+d.itemsize*n, o); r = np.lib.stride_tricks.as_strided(r, (a['count'], d.itemsize*n), (st, 1)).copy().reshape(-1).view(d).reshape(-1, n)
        if a.get('normalized'): r = (r/np.iinfo(d).max).astype('f4')
        A.append(r.copy())
    return J, B, A
J, B, A = buka(SRC); JS, _, AS = buka(BADAN)
IMG = [bytes(B[J['bufferViews'][im['bufferView']].get('byteOffset', 0):][:J['bufferViews'][im['bufferView']]['byteLength']]) for im in J['images']]
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x)-a)/(b-a), 0, 1))
def cat(C, col, a): return C+(np.array(col, 'f4')-C)*np.clip(a, 0, 1)[..., None]
# gaya: kot, tali leher (None = tiada), panjang kot (ukuran rujukan), longgar
G = {
 'lelaki-serban': ((34, 35, 42), (150, 30, 44), 0), 'lelaki-kafiyeh': ((34, 42, 72), (176, 44, 58), 0), 'lelaki-jubah': ((66, 70, 84), (46, 92, 150), 0), 'lelaki-ridak': ((60, 78, 118), (30, 140, 136), 0),
 'lelaki-langit': ((30, 36, 66), (110, 190, 240), 0), 'hud': ((74, 80, 96), (40, 130, 150), 0), 'rompi': ((44, 50, 76), (232, 128, 48), 0),
 'muslimah-salwani': ((32, 37, 62), None, 2), 'muslimah-sakura': ((84, 80, 96), None, 2), 'muslimah-salju': ((52, 52, 64), None, 2), 'muslimah-puteri': ((112, 66, 84), None, 2), 'muslimah-biru': ((40, 54, 92), None, 2), 'muslimah-raya': ((38, 78, 86), None, 2),
 'manis': ((136, 116, 156), None, 1), 'putih': ((96, 104, 124), None, 1), 'malam': ((58, 46, 92), None, 1), 'hijau': ((70, 104, 78), None, 1),
}[GAYA]; WK, TL, PR = G; HB = (.885, .800, .700)[PR]
# ---------------- 1. rangka model <-> rujukan
def sendi(J):
    par = {c: i for i, x in enumerate(J['nodes']) for c in x.get('children', [])}; hb = {b['bone']: b['node'] for b in J['extensions']['VRM']['humanoid']['humanBones']}
    def w(i):
        p = np.zeros(3)
        while i is not None: p = p+np.array(J['nodes'][i].get('translation', [0, 0, 0])); i = par.get(i)
        return p
    return {k: w(v) for k, v in hb.items()}
sd = sendi(J); REF = dict(y=[0, .121, .545, .964, 1.008, 1.405, 1.545, 1.80], x=[0, .084, .147, .395, .615, .80]); y_ = lambda b: float(sd[b][1]); x_ = lambda b: abs(float(sd[b][0]))
MY = [0, y_('leftFoot'), y_('leftLowerLeg'), y_('leftUpperLeg'), y_('hips'), y_('leftUpperArm'), y_('head'), y_('head')+.255*(y_('head')-y_('hips'))/.537]; MX = [0, x_('leftUpperLeg'), x_('leftUpperArm'), x_('leftLowerArm'), x_('leftHand'), x_('leftHand')+.185*.9]
KZ = (y_('head')-y_('hips'))/.537; lin = lambda v, a, b: np.interp(v, a, b); LR = lambda v, a, b: np.sign(v)*(np.interp(abs(v), a, b))
# x di kawasan kaki dan badan ikut lebar badan, di lengan ikut panjang lengan
def Dari(v): v = np.asarray(v, 'f8'); o = v.copy(); o[..., 1] = lin(v[..., 1], MY, REF['y']); o[..., 0] = LR(v[..., 0], MX, REF['x']); o[..., 2] = v[..., 2]/KZ; return o
def Ke(v): v = np.asarray(v, 'f8'); o = v.copy(); o[..., 1] = lin(v[..., 1], REF['y'], MY); o[..., 0] = LR(v[..., 0], REF['x'], MX); o[..., 2] = v[..., 2]*KZ; return o
def prims(J): return {J['materials'][p['material']]['name']: p for m in J['meshes'] for p in m['primitives']}
def cari(D, n): return next(v for k, v in D.items() if n in k)
def jts(J, nama):
    bn = next(n for n in J['nodes'] if n.get('mesh') is not None and n.get('name') == nama); return bn['skin'], [J['nodes'][n]['name'] for n in J['skins'][bn['skin']]['joints']]
PS = prims(JS); bp = cari(PS, 'Body_00_SKIN'); BP = Dari(AS[bp['attributes']['POSITION']]); T_ = AS[bp['indices']].reshape(-1, 3).astype(int); BJ, BW = AS[bp['attributes']['JOINTS_0']], AS[bp['attributes']['WEIGHTS_0']]; gn, T_ = np.unique(T_, return_inverse=True); T_ = T_.reshape(-1, 3); BP, BJ, BW = BP[gn], BJ[gn], BW[gn]; NS = jts(JS, 'Body')[1]; SK, NJ = jts(J, 'Body'); jI = {n: k for k, n in enumerate(NJ)}
c = BP[T_].mean(1); tb0 = BVHTree.FromPolygons(BP.tolist(), T_.tolist())
# ---------------- 2. pembina
def baru(arr, ct, ty, mm=False):
    A.append(arr); a = {'componentType': ct, 'count': len(arr), 'type': ty}
    if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    J['accessors'].append(a); return len(A)-1
def berat4(D): b4 = sorted(((w, jI[k]) for k, w in D.items() if w > 1e-3), reverse=True)[:4]; s = sum(w for w, _ in b4); b4 += [(0, 0)]*(4-len(b4)); return [j for _, j in b4], [w/s for w, _ in b4]
def norm(v, f):
    _, k = np.unique(np.round(v*1e5).astype(int), axis=0, return_inverse=True); k = k.ravel(); fn = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]); n = np.zeros((k.max()+1, 3))
    for i in range(3): np.add.at(n, k[f[:, i]], fn)
    n = n[k]; return n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-9)
def kain(g, w, berat, balik=False):
    R, K = g.shape[:2]; v = g.reshape(-1, 3).astype('f8'); i, j = np.meshgrid(np.arange(R-1), np.arange(K-1), indexing='ij'); a = (i*K+j).ravel(); f = np.concatenate([np.stack([a, a+1, a+K+1], 1), np.stack([a, a+K+1, a+K], 1)]); f = f[:, ::-1] if balik else f
    q = [berat4(berat(p)) if callable(berat) else berat4(berat) for p in v]; return [v, None, np.tile([(w+.5)/8, .5], (len(v), 1)), np.array([x[0] for x in q], '<u2'), np.array([x[1] for x in q], 'f4'), f]
def primB(L_, mat):
    V, N, U, JJ, WW, FF, o = [], [], [], [], [], [], 0
    for v, n, u, j, w, f in L_: v = Ke(v); V.append(v); N.append(norm(v, f)); U.append(u); JJ.append(j); WW.append(w); FF.append(f+o); o += len(v)
    V, N, U, JJ, WW, FF = map(np.concatenate, (V, N, U, JJ, WW, FF))
    return {'mode': 4, 'material': mat, 'indices': baru(FF.astype('<u4').reshape(-1, 1), 5125, 'SCALAR'), 'attributes': {'POSITION': baru(V.astype('<f4'), 5126, 'VEC3', True), 'NORMAL': baru(N.astype('<f4'), 5126, 'VEC3'), 'TEXCOORD_0': baru(U.astype('<f4'), 5126, 'VEC2'), 'JOINTS_0': baru(JJ.astype('<u2'), 5123, 'VEC4'), 'WEIGHTS_0': baru(WW.astype('<f4'), 5126, 'VEC4')}}
def beratBadan(p, kaki=True):
    x, y, z = p; w = {}; cu, cl, hp = ss(1.24, 1.33, y), ss(1.10, 1.20, y), ss(1.0, 1.08, y); w['J_Bip_C_UpperChest'] = cu; w['J_Bip_C_Chest'] = (1-cu)*cl; w['J_Bip_C_Spine'] = (1-cl)*hp*(1-cu); r = 1-hp; k = ss(.98, .80, y); w['J_Bip_C_Hips'] = r*(1-k); r *= k; s = ss(-.07, .07, x); lo = ss(.60, .48, y)
    for d, q in (('L', 1-s), ('R', s)): w[f'J_Bip_{d}_UpperLeg'] = r*q*(1-lo); w[f'J_Bip_{d}_LowerLeg'] = r*q*lo
    return w
LEHER = lambda p: (lambda k: {'J_Bip_C_Neck': k, 'J_Bip_C_UpperChest': 1-k})(.55*float(ss(1.44, 1.50, p[1])))
def _hal(M, n):
    for _ in range(n): Q = np.pad(M, ((1, 1), (0, 0)), 'edge'); Q = np.concatenate([Q[:, -2:-1], Q, Q[:, 1:2]], 1); M = (Q[:-2, 1:-1]+Q[2:, 1:-1]+Q[1:-1, :-2]+Q[1:-1, 2:]+4*M)/8
    return M
# ---------------- 5. seluar slack
SLK = []
def tapak(y, s): # pusat dan jejari kaki sebenar pada tinggi y
    m = (abs(BP[:, 1]-y) < .03) & (BP[:, 0]*s > .004) & (BP[:, 0]*s < .24); p = BP[m]; return p if len(p) > 3 else None
for s in (-1, 1):
    S = 'L' if (s > 0) == (sd['leftUpperLeg'][0] > 0) else 'R'; yy = np.concatenate([np.linspace(1.00, .88, 7), np.linspace(.84, .05, 26), [.030]]); aa = np.linspace(0, 2*math.pi, 41); g = np.zeros((len(yy), 41, 3)); DT_ = []
    for y in yy: p = tapak(max(y, .16), s); DT_.append([abs(p[:, 0]).min(), abs(p[:, 0]).max(), p[:, 2].min(), p[:, 2].max()])
    DT_ = np.array(DT_); D2 = DT_.copy()
    for _ in range(3): D2[1:-1] = (D2[:-2]+2*D2[1:-1]+D2[2:])/4
    ez = .012 if not PR else .016; hm = (.066, .078) if not PR else (.082, .092)
    for i, y in enumerate(yy):
        xa, xb, za, zb = D2[i]; cx, cz = (xa+xb)/2, (za+zb)/2; k = float(ss(.95, .35, y)); ax_, az_ = max((xb-xa)/2+ez, hm[0]*k), max((zb-za)/2+ez, hm[1]*k); ax_ = max(ax_, (.088+.008*(PR > 0))*(1-k)+hm[0]*k*.98)
        tk = 1-.10*float(ss(.93, 1.0, y)); ax_ *= tk; az_ *= tk; ai = min(ax_, cx-.0025); lp = .0016*np.sin(aa*5+y*9)*ss(.9, .5, y)+.0022*np.sin(y*64+np.sin(aa)*2)*(np.exp(-((y-.53)/.06)**2)+np.exp(-((y-.10)/.05)**2)); cr = .0045*(np.exp(-((aa-math.pi*1.5)/.16)**2)+np.exp(-((aa-math.pi*.5)/.16)**2))*ss(.98, .85, y)  # lipatan seterika depan belakang
        co, si = np.cos(aa), np.sin(aa); g[i] = np.stack([s*(cx+np.where(co > 0, co*ax_, co*ai)), np.full(41, y), cz+si*(az_+lp+cr)], 1)
    g[-1, :, 0] = s*cx+(g[-1, :, 0]-s*cx)*.90; g[-1, :, 2] = cz+(g[-1, :, 2]-cz)*.90; g[-1, :, 1] = .062
    def bk(p, S=S): y = p[1]; h = float(ss(.93, 1.0, y)); lo = float(ss(.60, .48, y)); return {'J_Bip_C_Hips': h, f'J_Bip_{S}_UpperLeg': (1-h)*(1-lo), f'J_Bip_{S}_LowerLeg': (1-h)*lo}
    SLK.append(kain(g, 7, bk, s > 0))
# ---------------- 3. kot: kulit badan dikembangkan, bawah pinggang tiub
YP = 1.215; LGN = .600; KOT, WR = [], []
idx = T_[(abs(c[:, 0]) < LGN) & (c[:, 1] > YP-.03) & (c[:, 1] < 1.478) & ~((abs(c[:, 0]) < .066) & (c[:, 1] > 1.448))]; un, ki = np.unique(np.round(BP*1e5).astype(int), axis=0, return_inverse=True); ki = ki.ravel(); f1 = ki[idx]; pk, f2 = np.unique(f1, return_inverse=True); f2 = f2.reshape(-1, 3)
wk = np.full(len(un), -1); wk[ki[::-1]] = np.arange(len(BP))[::-1]; wk = wk[pk]; V = BP[wk].copy(); f2 = f2[(f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2])]
E3 = np.sort(np.concatenate([f2[:, [0, 1]], f2[:, [1, 2]], f2[:, [2, 0]]]), 1); E_, ct = np.unique(E3, axis=0, return_counts=True); tepi = np.zeros(len(V), bool); tepi[E_[ct == 1].ravel()] = True
def lapl(X, n, k=.5, kunci=None):
    dg = np.zeros(len(X)); np.add.at(dg, E_.ravel(), 1)
    for _ in range(n): S = np.zeros_like(X); np.add.at(S, E_[:, 0], X[E_[:, 1]]); np.add.at(S, E_[:, 1], X[E_[:, 0]]); X2 = X+k*(S/np.maximum(dg, 1)[:, None]-X); X = X2 if kunci is None else np.where(kunci[:, None], X, X2)
    return X
def berkulit(X, had):
    for i, p in enumerate(X):
        h = tb0.find_nearest(Vector(p)); q = np.array(p)-np.array(h[0]); s = float(np.dot(q, h[1]))
        if s < had[i]: X[i] = X[i]+np.array(h[1])*(had[i]-s)
    return X
def jejari(V, r_):  # kain kot jatuh lurus dari dada dan belikat, tidak mengikut bentuk badan
    m = (abs(V[:, 0]) < .150) & (V[:, 1] < 1.43); f = np.arctan2(V[:, 0], -V[:, 2]); r = np.hypot(V[:, 0], V[:, 2]); X = V.copy()
    for i in np.where(m)[0]:
        dy = V[:, 1]-V[i, 1]; q = m & (dy > -.03) & (dy < .20) & (abs((f-f[i]+math.pi) % (2*math.pi)-math.pi) < .62); w = np.cos(np.clip((f[q]-f[i]+math.pi) % (2*math.pi)-math.pi, -1, 1)*.9); X[i, [0, 2]] *= 1+(max(r[i], np.percentile(r[q]*w, 97))/r[i]-1)*r_*ss(.150, .125, abs(V[i, 0]))*ss(1.43, 1.38, V[i, 1])
    return X
V = lapl(V, 4, .5, tepi); n_ = norm(V, f2); ax = abs(V[:, 0]); V = V+n_*np.interp(ax, [.06, .14, .22, .35, .50, .60], [.019, .024, .021, .0195, .0190, .0185] if not PR else [.021, .025, .023, .023, .024, .024])[:, None]
if PR: V = jejari(V, .70); V = lapl(V, 14, .5, tepi)
V = lapl(V, 5, .5, tepi); had = np.where(tepi, .006, .010)
for _ in range(2): V = berkulit(V, had); V = lapl(V, 1, .3, tepi)
ax = abs(V[:, 0]); n_ = norm(V, f2); an = np.arctan2(V[:, 2]+.02, V[:, 1]-1.40); L1 = ss(.16, .22, ax); V = V+n_*((np.sin(ax*72+np.sin(an*2)*1.6)*.6+np.sin(ax*121+an*2+1)*.4)*L1*(.25+.75*np.exp(-((ax-.37)/.06)**2))*.0026)[:, None]
k_ = ss(YP+.018, YP-.02, V[:, 1])*(abs(V[:, 0]) < .30); V[:, [0, 2]] *= (1-.075*k_)[:, None] # hujung bawah diselit ke dalam tiub
VJ = np.zeros((len(V), 4), '<u2'); VW = np.zeros((len(V), 4), 'f4')
for i, k in enumerate(wk): a, b = berat4({NS[j]: w for j, w in zip(BJ[k], BW[k]) if w > 0 and NS[j] in jI} or {'J_Bip_C_Chest': 1}); VJ[i], VW[i] = a, b
# bahagian badan ikut pemberat badan umum supaya bersambung licin dengan tiub bawah
for i, p in enumerate(V):
    k = float(ss(1.30, 1.23, p[1])*ss(.16, .12, abs(p[0])))
    if k > 0:
        D = {NJ[j]: w*(1-k) for j, w in zip(VJ[i], VW[i])}
        for n, w in beratBadan(p).items(): D[n] = D.get(n, 0)+w*k
        VJ[i], VW[i] = berat4(D)
KOT.append([V, None, None, VJ, VW, f2]); bv = BVHTree.FromPolygons(V.tolist(), f2.tolist()); NK = 73; ph = np.linspace(-math.pi, math.pi, NK); ar = lambda f: np.array([math.sin(f), 0, -math.cos(f)])
def luar(t, f, y, R=.5): h = t.ray_cast(Vector(ar(f)*R+[0, y, 0]), Vector(-ar(f)), R); return R-h[3] if h[0] else 0
def dalam(f, y): h = bv.ray_cast(Vector(ar(f)*.01+[0, y, 0]), Vector(ar(f)), .3); return h[3]+.0112 if h[0] else .13
r0 = np.array([max([dalam(f, YP+.020)]+[luar(bv, f, y, .20)+.002 for y in (YP-.015, YP, YP+.010)]) for f in ph]); r0 = _hal(np.array([r0, r0, r0]), 3)[1]; R = 30; ys = np.linspace(YP+.020, HB, R); RB = np.array([[max(luar(tb0, f, y), .02) for f in ph] for y in ys]); tS = BVHTree.FromPolygons(np.concatenate([x[0] for x in SLK]).tolist(), np.concatenate([x[5]+k*len(SLK[0][0]) for k, x in enumerate(SLK)]).tolist()); RB = np.maximum(RB, [[luar(tS, f, y)-.010*(y > .90) for f in ph] for y in ys]); RB = np.maximum(RB, _hal(RB, 10)); mk = np.maximum.accumulate(RB, 0); RB = np.maximum(RB, mk*(.985 if PR else .97)); RB = _hal(RB, 6)
g = np.zeros((R, NK, 3)); TB = []
for i, y in enumerate(ys):
    u = (ys[0]-y)/(ys[0]-HB); k = float(ss(0, .30, u)); r = r0*(1-k)+(RB[i]+(.019 if not PR else .020)+(.010 if not PR else .012)*u)*k; r = np.maximum(r, np.maximum(RB[i]+.012, r0*.985 if PR else 0)); r = r*(1+ss(.35, 1, u)*(.018+.016*(PR > 0))*(np.sin(ph*7+.5)*.55+np.sin(ph*12+1.9)*.3)*(1-.85*np.exp(-(ph/.5)**2)))
    hy = y+ss(.55, 1, u)*(.030 if not PR else .022)*np.exp(-(ph/.20)**2); g[i] = np.stack([np.sin(ph)*r, hy, -np.cos(ph)*r], 1)
g[:, -1] = g[:, 0]; KOT.append(kain(g, 0, beratBadan)); hb = np.stack([g[-1], g[-1]*[.92, 1, .92]+[0, .010, 0], g[-1]*[.90, 1, .90]+[0, .060, 0]]); KOT.append(kain(hb, 0, beratBadan))
def semua(L): o = np.cumsum([0]+[len(x[0]) for x in L[:-1]]); return BVHTree.FromPolygons(np.concatenate([x[0] for x in L]).tolist(), np.concatenate([x[5]+k for x, k in zip(L, o)]).tolist())
bT = semua(KOT)
def depan(x, y, off=.003, z=-1):
    h = bT.ray_cast(Vector((x, y, .5*z)), Vector((0, 0, -z)), .6); return np.array(h[0])+[0, 0, z*off] if h[0] else np.array([x, y, z*.10])
# ---------------- 4. kolar, lapel, poket, butang, hujung lengan (warna rata daripada palet)
PUT, KT2, TLI, BTN, GLP = 1, 0, 2, 3, 4
muda = lambda c, k: tuple(int(min(255, v+(255-v)*k)) for v in c); WN = [muda(WK, .07), (250, 250, 253), TL or (250, 250, 253), (30, 28, 36) if sum(WK) > 150 else (70, 70, 82), tuple(int(v*.55) for v in WK), (214, 180, 96), WK, (255, 255, 255)]
fL = np.linspace(-math.pi, math.pi, 49); LR_ = _hal(np.array([[(lambda h: .2-h[3] if h[0] else .055)(tb0.ray_cast(Vector(ar(f)*.2+[0, y, -.005]), Vector(-ar(f)), .2)) for f in fL] for y in np.linspace(1.452, 1.492, 5)]), 6).mean(0)
rl = lambda f: np.interp((f+math.pi) % (2*math.pi)-math.pi, fL, LR_)
def cincin(pf, buka, n=61): # pf(f) -> [(jejari tambah, y)...]
    fs = np.linspace(buka, 2*math.pi-buka, n); M = [pf(min(f, 2*math.pi-f)) for f in fs]; return np.array([[[math.sin(f)*(rl(f)+M[j][i][0]), M[j][i][1], -.005-math.cos(f)*(rl(f)+M[j][i][0])] for j, f in enumerate(fs)] for i in range(len(M[0]))])
def kolKemeja(f): d = float(ss(.75, .12, f)); b = float(ss(.6, 2.4, f)); yt = 1.492-.016*(1-b)*(1-.25*b)-.004*d; return [(.004, 1.446-.010*d), (.0055, yt-.004), (.008, yt), (.0115, yt-.003), (.015+.004*d, yt-.016-.006*d), (.018+.007*d, yt-.030-.012*d), (.0155+.006*d, yt-.031-.012*d)]
WR.append(kain(cincin(kolKemeja, .07), PUT, LEHER, True))
if not TL: # kemeja wanita: butang atas sahaja
    pass
def kolKot(f): b = float(ss(.9, 2.5, f)); yt = 1.470+.008*b; w = 1-.55*math.exp(-((f-1.45)/.45)**2); return [(.014, yt-.012), (.0165, yt-.001), (.020, yt), (.020+.007*w, yt-.006*w), (.020+(.016+.004*b)*w, yt-.022*w), (.020+(.020+.005*b)*w, yt-.036*w), (.018+.016*w, yt-.038*w)]
def ikutKot(L, had=.004): # kolar dan lapel tidak tenggelam dalam kain kot, tepinya licin
    for it in range(4):
        for p in L.reshape(-1, 3):
            h = bT.find_nearest(Vector(p)); s = float(np.dot(p-np.array(h[0]), h[1]))
            if s < had: p += np.array(h[1])*(had-s)
        if it < 3: L[:, 1:-1] = (L[:, :-2]+2*L[:, 1:-1]+L[:, 2:])/4 if L.shape[1] > 12 else L[:, 1:-1]
    return L
q = cincin(kolKot, .78)
for j in range(q.shape[1]): # lidah kolar direbahkan di atas bahu
    for i, e in ((4, .0052), (5, .0056), (6, .0010)): h = bT.ray_cast(Vector((q[i, j, 0], 1.60, q[i, j, 2])), Vector((0, -1, 0)), .4); y = h[0][1]+e if h[0] else q[i, j, 1]; q[i, j, 1] = min(max(y, q[i, j, 1]), q[2, j, 1]+.001) if y < q[2, j, 1]+.02 else q[i, j, 1]
for _ in range(4): q[3:, 1:-1] = (q[3:, :-2]+2*q[3:, 1:-1]+q[3:, 2:])/4
WR.append(kain(q, KT2, LEHER, True))
YB = 1.168 if not PR else 1.190; YG = 1.452
xd = lambda s: .050*(1-s)**1.05+.001  # tepi dalam V
def lebar(s): return np.interp(s, [0, .088, .092, .13, .40, .75, 1], [.020, .026, .049, .050, .043, .027, .006])
for sg in (1, -1):
    S_ = np.concatenate([[0, .045, .088, .092, .13], np.linspace(.17, 1, 24)]); U_ = np.array([0, .04, .30, .62, .95, 1]); g = np.zeros((len(S_), 6, 3))
    for i, s in enumerate(S_):
        for j, u in enumerate(U_): x = xd(s)+lebar(s)*u; y = YG+(YB-YG)*s+.010*u*(1-s); g[i, j] = depan(sg*x-(.004 if sg < 0 else 0)*s, y, [.0008, .0055, .0068, .0062, .0052, .0008][j]+(.0014 if sg > 0 else 0))
    for _ in range(3): g[5:-1] = (g[4:-2]+2*g[5:-1]+g[6:])/4
    WR.append(kain(ikutKot(g, .0016 if sg < 0 else .003), KT2, beratBadan, sg > 0))
bola = lambda p, r, w, n=10: WR.append(kain((lambda a, e: np.stack([p[0]+np.sin(e)*np.cos(a)*r, p[1]+np.cos(e)*r, p[2]+np.sin(e)*np.sin(a)*r*.5], -1))(*np.meshgrid(np.linspace(0, 2*math.pi, n+1), np.linspace(0, math.pi, n//2+1))), w, beratBadan))
for y in ((YB-.012, YB-.105) if not PR else (YB-.012,)): bola(depan(.003, y, .0035), .0088, BTN)
def petak(xa, xb, ya, yb, w, off, cond=0, z=-1): g = np.array([[depan(x, y+cond*(x-xa)/(xb-xa), off if 0 < i < 8 and 0 < j < 5 else .0005, z) for i, x in enumerate(np.linspace(xa, xb, 9))] for j, y in enumerate(np.linspace(ya, yb, 6))]); WR.append(kain(g, w, beratBadan, xb > xa))
for sg in (1, -1): petak(sg*.066, sg*.132, 1.042, 1.014, KT2, .0042, -.006)  # penutup poket
sx = 1 if sd['leftUpperArm'][0] < 0 else -1 # poket dada di kiri pemakai
petak(-sx*.070, -sx*.112, 1.302, 1.290, GLP, .0032, .004)
g = np.array([[depan(-sx*(.074+.032*i/6), y+(.011*abs(math.sin(i/6*math.pi*1.5))+.004 if j == 0 else 0), .0038) for i in range(7)] for j, y in enumerate((1.302, 1.297))]); WR.append(kain(g, TLI if TL else PUT, beratBadan, sx < 0))
if TL: # tali leher: simpulan dan bilah berisi
    yt = np.concatenate([[1.463, 1.453, 1.440, 1.433], np.linspace(1.428, YB+.003, 26)]); wt = np.interp(yt, [1.165, 1.24, 1.31, 1.38, 1.432, 1.440, 1.453, 1.463], [.022, .0215, .0178, .0128, .0078, .0085, .0125, .0100]); sv = (YG-yt)/(YG-YB); wt = np.minimum(wt, .050*np.clip(1-sv, 0, 1)+.0055); ot = np.interp(yt, [1.433, 1.440, 1.453, 1.463], [.0038, .0075, .0095, .0075])
    g = np.array([[depan(x*w, y, o_*(1-.55*abs(x)**2.2)) for x in np.linspace(-1, 1, 9)] for y, w, o_ in zip(yt, wt, ot)]); g[0:3, :, 2] = np.minimum(g[0:3, :, 2], -.005-rl(0)-.006+.004*abs(np.linspace(-1, 1, 9))**2-np.array([.000, .004, .003])[:, None]); WR.append(kain(g, TLI, lambda p: LEHER(p) if p[1] > 1.43 else beratBadan(p), False))
CF = []
for s in (-1, 1): # hujung lengan kot dan manset kemeja
    S = 'L' if (s > 0) == (sd['leftUpperArm'][0] > 0) else 'R'; m = tepi & (V[:, 0]*s > .40); q = V[m]; ce = q.mean(0); a = np.arctan2(q[:, 2]-ce[2], q[:, 1]-ce[1]); o = np.argsort(a); q = q[o]; aa = np.linspace(-math.pi, math.pi, 33); rr = np.interp(aa, np.concatenate([a[o]-2*math.pi, a[o], a[o]+2*math.pi]), np.tile(np.hypot(q[:, 1]-ce[1], q[:, 2]-ce[2]), 3)); rr = (rr+rr.mean())/2; X0 = np.median(abs(q[:, 0])); bt = {f'J_Bip_{S}_LowerArm': .85, f'J_Bip_{S}_Hand': .15}
    for xs, oo, w in (([X0-.050, X0-.030, X0-.004, X0+.001, X0-.002, X0-.030], [-.002, .0015, .0015, -.0004, -.0025, -.004], 6), ([X0-.030, X0+.010, X0+.0125, X0+.010, X0-.020], [-.0045, -.0045, -.0060, -.0075, -.0085], PUT)): g = np.stack([np.stack([np.full(33, s*x), ce[1]+np.cos(aa)*(rr+e), ce[2]+np.sin(aa)*(rr+e)], 1) for x, e in zip(xs, oo)]); WR.append(kain(g, w, bt, s < 0))
    for k in range(3): x = X0-.014-.013*k; t = -2.35; p = np.array([s*x, ce[1]+math.cos(t)*(np.interp(t, aa, rr)+.003), ce[2]+math.sin(t)*(np.interp(t, aa, rr)+.003)]); e = len(WR); bola(p, .0040, BTN, 8); WR[e][3][:], WR[e][4][:] = berat4(bt)
# ---------------- 6. tekstur kot: kemeja pada bukaan V, lipatan, jahitan
def uvB(L_):
    o = []
    for v, _, _, j, w, f in L_:
        cz = norm(v, f)[f].mean(1)[:, 2]
        for bl in (0, 1):
            t = f[(cz < 0) if bl == 0 else (cz >= 0)]
            if len(t): k, t2 = np.unique(t, return_inverse=True); p = v[k]; o.append([p, None, np.stack([p[:, 0]/1.28+.5, (1.52-p[:, 1])/.88*.5+bl*.5], 1), j[k], w[k], t2.reshape(-1, 3)])
    return o
W = 1024; gy, gx = np.mgrid[0:W, 0:W].astype('f4'); X = ((gx+.5)/W-.5)*1.28; vv = (gy+.5)/W; dp = vv < .5; Y = 1.52-(vv-np.where(dp, 0, .5))*2*.88; XA = abs(X); D = np.zeros((W, W, 3), 'f4')+WK; gelap = np.array(WK)*(.72, .72, .80); ri = lambda a, b, w=.0016: np.exp(-((a-b)/w)**2); ln = ss(.15, .20, XA)*(Y > 1.2); bdn = 1-ln
fl = np.sin(X*58+np.sin(Y*9)*1.5)*ss(1.02, .80, Y)*.6+np.sin(X*40-Y*34+np.sin(Y*15))*.5*ss(1.02, 1.2, Y)*bdn*.5; D = cat(D, gelap, .5*ss(.3, 1, fl)*bdn); D = cat(D, gelap, .5*ss(.35, 1, np.sin(XA*78+np.sin(Y*55)*1.5+Y*30))*ln*(.2+.8*np.exp(-((XA-.37)/.07)**2)))
garis = np.array(WK)*.5; s_ = (YG-Y)/(YG-YB); vd = dp*(Y < 1.50)*(s_ < 1); V_ = ss(.0, .0025, .004+.050*np.clip(1-s_, 0, 2)**1.05+.006-XA)*vd; D = cat(D, (250, 250, 253), V_)
D = cat(D, (196, 200, 216), .8*V_*ri(XA, .006, .0012)*(0 if TL else 1)+.35*V_*ss(.6, 1, np.sin(Y*70+XA*60))); D = cat(D, garis, .85*ri(X, .012, .0015)*dp*(Y < YB-.004)); D = cat(D, garis, .55*ri(Y, HB+.022, .0015)*bdn); D = cat(D, garis, .7*ri(X, 0, .0014)*(~dp)*(Y < 1.44)); D = cat(D, garis, .55*ri(XA, .157, .0016)*(Y > 1.33)*(PR == 0)) # bukaan, kelim, jahitan belakang, bahu
D = cat(D, garis, .5*ri(XA, .085+.01*np.sin((Y-1.1)*6), .0014)*(Y < 1.29)*(Y > 1.045)*dp)
tp = cari(prims(J), 'Tops_01'); tm = tp['material']; MP = J['extensions']['VRM']['materialProperties']; asal = json.dumps(J['materials'][tm]), json.dumps(MP[tm]); tt = J['materials'][tm]['pbrMetallicRoughness']['baseColorTexture']['index']
def bahan(nama, D, bayang, garis=.5):
    o = io.BytesIO(); Image.fromarray(D.clip(0, 255).astype('u1')).save(o, 'WEBP', quality=90, method=6); IMG.append(o.getvalue()); J['images'].append({'name': nama, 'mimeType': 'image/webp'}); J['textures'].append({**{k: v for k, v in J['textures'][tt].items() if k == 'sampler'}, 'source': len(IMG)-1}); x = len(J['textures'])-1; m, q = json.loads(asal[0]), json.loads(asal[1]); m['name'] = q['name'] = nama; m['pbrMetallicRoughness'] = {'baseColorTexture': {'index': x}, 'metallicFactor': 0, 'roughnessFactor': .9}; m['alphaMode'] = 'OPAQUE'; m['doubleSided'] = True; m.pop('alphaCutoff', None); m.pop('normalTexture', None); m.pop('emissiveTexture', None); m.pop('emissiveFactor', None)
    if q.get('shader') != 'VRM/MToon': raise SystemExit('bahan asal bukan MToon')
    q['textureProperties'] = {'_MainTex': x, '_ShadeTexture': x}; q['floatProperties'].update(_OutlineWidth=.075*garis, _OutlineColorMode=0, _BlendMode=0, _CullMode=0, _BumpScale=0, _SrcBlend=1, _DstBlend=0, _ZWrite=1); q['keywordMap'] = {k: v for k, v in q.get('keywordMap', {}).items() if 'ALPHA' not in k and 'NORMAL' not in k}; q['tagMap'] = {'RenderType': 'Opaque'}; q['renderQueue'] = 2000
    q['vectorProperties'] = {k: v for k, v in q['vectorProperties'].items() if k not in ('_MainTex', '_ShadeTexture', '_BumpMap')}; q['vectorProperties'].update(_Color=[1, 1, 1, 1], _ShadeColor=bayang, _OutlineColor=[.10, .09, .14, 1], _EmissionColor=[0, 0, 0, 1]); J['materials'].append(m); MP.append(q); return len(J['materials'])-1
mK = bahan('Kot_Kain', D, [.66, .66, .80, 1]); WN[7] = tuple(int(v*(.92 if sum(WK) < 260 else .55)) for v in WK); mW = bahan('Kot_Warna', np.repeat(np.repeat(np.array(WN, 'f4')[None], 16, 0), 16, 1), [.72, .70, .84, 1], .45)
# ---------------- 7. pasang: kulit dan baju lama dipisahkan, baju kerja ditambah
skn = next(i for i, n in enumerate(J['nodes']) if n.get('name') == 'Body'); nb = J['nodes'][skn]; pr = J['meshes'][nb['mesh']]['primitives']; akar = J['scenes'][0]['nodes']; induk = next((n for n in J['nodes'] if skn in n.get('children', [])), None)
def nod(nama, P, baju): J['meshes'].append({'name': nama, 'primitives': P}); J['nodes'].append({'name': nama, 'mesh': len(J['meshes'])-1, 'skin': SK, 'extras': {'baju': baju}}); (induk['children'] if induk else akar).append(len(J['nodes'])-1)
def pecah(p, simpan): # satu primitif kepada dua ikut segi tiga
    t = A[p['indices']].reshape(-1, 3).astype(int); m = simpan(Dari(A[p['attributes']['POSITION']])[t].mean(1)); o = []
    for q in (m, ~m):
        if not q.any(): o.append(None); continue
        k, t2 = np.unique(t[q], return_inverse=True); a = {}
        for n, i in p['attributes'].items(): x = A[i][k]; ac = J['accessors'][i]; a[n] = baru(x.astype('<f4') if ac.get('normalized') else x, 5126 if ac.get('normalized') else ac['componentType'], ac['type'], n == 'POSITION')
        o.append({**{x: y for x, y in p.items() if x not in ('attributes', 'indices', 'targets')}, 'attributes': a, 'indices': baru(t2.astype('<u4').reshape(-1, 1), 5125, 'SCALAR')})
    return o
tetap, rehat = [], []
for p in pr:
    n = J['materials'][p['material']]['name']
    if 'Body_00_SKIN' in n: a, b = pecah(p, lambda c: (abs(c[:, 0]) > LGN-.035) | ((c[:, 1] > 1.43) & (abs(c[:, 0]) < .14)) | (c[:, 1] < .15))
    elif 'HairBack' in n or 'Shoes' in n: a, b = p, None
    elif 'Muslimin' in n: a, b = pecah(p, lambda c: c[:, 1] > 1.53) # penutup mata dan seumpamanya kekal
    else: a, b = None, p
    if a: tetap.append(a)
    if b: rehat.append(b)
J['meshes'][nb['mesh']]['primitives'] = tetap
if rehat: nod('BajuRehat', rehat, 'rehat')
nod('BajuKerja', [primB(uvB(KOT), mK), primB(WR+SLK, mW)], 'kerja')
def pinjam(fail, nod_, bahan_, warna, nama, mb): # mesh tudung daripada watak muslimah lain (rangka sama), diwarnakan semula
    Jx, Bx, Ax = buka(fail); n = next(n for n in Jx['nodes'] if n.get('name') == nod_); nj = [Jx['nodes'][k]['name'] for k in Jx['skins'][n['skin']]['joints']]; p = next(p for p in Jx['meshes'][n['mesh']]['primitives'] if bahan_ in Jx['materials'][p['material']]['name']); mx = Jx['materials'][p['material']]
    q = Jx['bufferViews'][Jx['images'][Jx['textures'][mx['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; e = np.asarray(Image.open(io.BytesIO(Bx[q.get('byteOffset', 0):][:q['byteLength']])).convert('RGB').resize((768, 768), Image.LANCZOS), 'f4'); l = e.mean(-1, keepdims=True); C = np.array(warna, 'f4')*np.clip(l/np.percentile(l, 80), .55, 1.25) if mb is None else None
    m = bahan(nama, C, [.70, .70, .84, 1]) if mb is None else mb; a = {k: Ax[i].copy() for k, i in p['attributes'].items()}; a['JOINTS_0'] = np.array([[jI.get(nj[j], 0) for j in r] for r in a['JOINTS_0']], '<u2')
    if mb is not None: a['TEXCOORD_0'] = np.tile([(WN.index(warna)+.5)/len(WN), .5], (len(a['POSITION']), 1)).astype('f4')
    return {'mode': 4, 'material': m, 'indices': baru(Ax[p['indices']].astype('<u4'), 5125, 'SCALAR'), 'attributes': {k: baru(v.astype('<u2' if k == 'JOINTS_0' else '<f4'), 5123 if k == 'JOINTS_0' else 5126, {'POSITION': 'VEC3', 'NORMAL': 'VEC3', 'TEXCOORD_0': 'VEC2'}.get(k, 'VEC4'), k == 'POSITION') for k, v in a.items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}}
TK = {'muslimah-salwani': (38, 54, 112), 'muslimah-biru': (176, 204, 232), 'muslimah-puteri': (250, 200, 208)}.get(GAYA); DIR = SRC.rsplit('/', 1)[0]
if TK: # tudung kemas untuk kerja (tanpa mahkota dan kain labuh belakang); yang berniqab kekal berniqab
    nod('TudungKerja', [pinjam(DIR+'/muslimah-sakura.vrm', 'Tudung', 'Tudung', TK, 'Muslimah_Tops_TudungKerja', None)], 'kerja')
    if GAYA == 'muslimah-biru': nod('Pelitup', [pinjam(DIR+'/muslimah-salwani.vrm', 'Pelitup', 'Aksesori', (150, 184, 222), 'Muslimah_Aksesori_Kerja', None)], 'kerja')
if TK: # niqab sentiasa di hadapan tudung
    f_ = lambda nm: next((J['meshes'][n['mesh']]['primitives'][0] for n in J['nodes'] if n.get('name') == nm), None); q = f_('Pelitup')
    if q:
        t = f_('TudungKerja'); bt = BVHTree.FromPolygons(A[t['attributes']['POSITION']].tolist(), A[t['indices']].reshape(-1, 3).tolist()); k = q['attributes']['POSITION']; v = A[k].astype('f8').copy(); a = v[:, 1] < y_('head')-.02
        for i in np.where(a)[0]:
            z = [h[0][2] for dx in (-.014, 0, .014) for dy in (-.014, 0, .014) for h in [bt.ray_cast(Vector((v[i, 0]+dx, v[i, 1]+dy, -.6)), Vector((0, 0, 1)), .8)] if h[0]]
            if z and v[i, 2] < .0: v[i, 2] = min(v[i, 2], min(z)-.007+.0*v[i, 2])
        A[k] = v.astype('<f4')
for n in J['nodes']:
    if n.get('name') == 'Abaya' or (TK and n.get('name') == 'Tudung'): n['extras'] = {'baju': 'rehat'}
# ---------------- tulis semula, buang data tak terpakai
mp, na, nbf, nv, pos = {}, [], [], [], 0
def put(d):
    global pos
    while pos % 4: nbf.append(b'\0'); pos += 1
    nv.append({'buffer': 0, 'byteOffset': pos, 'byteLength': len(d)}); nbf.append(d); pos += len(d); return len(nv)-1
def ac(i):
    if i not in mp:
        q = J['accessors'][i]; a = {k: v for k, v in q.items() if k not in ('bufferView', 'byteOffset', 'normalized')}; x = A[i]
        if q.get('normalized'): a['componentType'] = 5126; x = x.astype('<f4')
        a['count'] = len(x)
        if 'min' in a: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        a['bufferView'] = put(x.tobytes()); na.append(a); mp[i] = len(na)-1
    return mp[i]
for m in J['meshes']:
    for p in m['primitives']:
        p['indices'] = ac(p['indices']); p['attributes'] = {k: ac(v) for k, v in p['attributes'].items()}
        if p.get('targets'): p['targets'] = [{k: ac(v) for k, v in t.items()} for t in p['targets']]
for s in J['skins']: s['inverseBindMatrices'] = ac(s['inverseBindMatrices'])
for im, I in zip(J['images'], IMG): im['bufferView'] = put(I)
J['accessors'], J['bufferViews'] = na, nv; Db = b''.join(nbf); Db += b'\0'*(-len(Db) % 4); J['buffers'] = [{'byteLength': len(Db)}]
for k in ('extensionsUsed', 'extensionsRequired'): J[k] = [x for x in J.get(k, []) if x not in ('EXT_meshopt_compression', 'KHR_mesh_quantization')]
js = json.dumps({k: v for k, v in J.items() if v != []}, separators=(',', ':'), ensure_ascii=False).encode(); js += b' '*(-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(js)+len(Db))+struct.pack('<I4s', len(js), b'JSON')+js+struct.pack('<I4s', len(Db), b'BIN\0')+Db); print('siap', OUT, (28+len(js)+len(Db))//1024, 'KB')
