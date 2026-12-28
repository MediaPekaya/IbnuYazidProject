# Watak lelaki asli untuk Genius HQ, dibina dengan Blender (mathutils) atas model asas CC0 VRoid.
# Guna: python3 muslimin.py aset/hud.vrm aset/lelaki-serban.vrm serban     (serban | kafiyeh | jubah | ridak | langit | polis | polis2 | teknisyen | teknisyen2)
import bpy, json, struct, io, sys, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageFilter, ImageDraw
SRC, OUT, GAYA = sys.argv[-3:]
b = open(SRC, 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+L]); B = b[28+L:]
NC = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}; DT = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}; A = []
for a in J['accessors']: q = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; A.append(np.frombuffer(B, DT[a['componentType']], a['count']*n, q.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1, n).copy())
IMG = []
for im in J['images']: q = J['bufferViews'][im['bufferView']]; IMG.append(Image.open(io.BytesIO(B[q.get('byteOffset',0):][:q['byteLength']])).convert('RGBA'))
prim = {J['materials'][p['material']]['name']: p for m in J['meshes'] for p in m['primitives']}; MP = J['extensions']['VRM']['materialProperties']; matP = {m['name']: m for m in MP}
def P(n): return next(v for k, v in prim.items() if n in k)
def imgOf(n): return J['textures'][J['materials'][P(n)['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def cat(C, col, a): return C+(np.array(col, 'f4')-C)*np.clip(a, 0, 1)[...,None]
G = {
 'serban': dict(kulit=(.965, .860, .765), iris=(92, 54, 30), iris2=(214, 150, 84), kening=(26, 20, 22), tebal=38, mata=1.12, senyum=.5, bibir=(196, 112, 96), baju='jubah', warna=(240, 241, 249), bayang=[.80, .82, .90, 1], kasut=(150, 104, 66), rambut=(38, 30, 34)),
 'kafiyeh': dict(kulit=(1., .955, .915), iris=(70, 60, 120), iris2=(170, 160, 236), kening=(30, 26, 40), tebal=26, mata=1.12, senyum=.9, bibir=(214, 132, 124), baju='jaket', warna=(44, 40, 62), bayang=[.62, .60, .82, 1], kasut=(44, 40, 52), rambut=(34, 30, 42)),
 'jubah': dict(kulit=(.990, .905, .835), iris=(46, 48, 60), iris2=(134, 150, 176), kening=(28, 24, 28), tebal=33, mata=1.12, senyum=.3, bibir=(206, 124, 112), baju='jubah', warna=(236, 238, 246), bayang=[.80, .81, .88, 1], kasut=(92, 62, 44), rambut=(34, 28, 32)),
 'ridak': dict(kulit=(1., .935, .870), iris=(62, 48, 42), iris2=(170, 138, 110), kening=(48, 34, 30), tebal=21, mata=1.20, senyum=1.6, bibir=(220, 126, 116), baju='kemeja', warna=(240, 244, 252), bayang=[.76, .84, .94, 1], kasut=(84, 60, 48), rambut=(58, 44, 42)),
 'langit': dict(kulit=(1., .965, .940), iris=(40, 110, 210), iris2=(150, 226, 255), kening=(214, 218, 232), tebal=26, mata=1.16, senyum=.9, bibir=(224, 140, 134), baju='jaket', warna=(36, 42, 74), bayang=[.62, .64, .86, 1], kasut=(30, 30, 38), rambut=(236, 240, 250)),
 'polis': dict(kulit=(.965, .850, .750), iris=(62, 44, 34), iris2=(168, 124, 88), kening=(24, 20, 22), tebal=36, mata=1.10, senyum=.35, bibir=(192, 112, 98), baju='kemeja', warna=(38, 52, 96), bayang=[.62, .64, .80, 1], kasut=(26, 26, 32), rambut=(30, 26, 30)),
 'polis2': dict(kulit=(1., .925, .860), iris=(48, 44, 52), iris2=(134, 128, 150), kening=(30, 26, 30), tebal=27, mata=1.15, senyum=.7, bibir=(208, 126, 114), baju='kemeja', warna=(38, 52, 96), bayang=[.62, .64, .80, 1], kasut=(26, 26, 32), rambut=(34, 28, 32)),
 'teknisyen': dict(kulit=(.945, .815, .700), iris=(58, 40, 32), iris2=(160, 114, 78), kening=(24, 20, 22), tebal=34, mata=1.10, senyum=.6, bibir=(186, 108, 94), baju='kemeja', warna=(236, 112, 34), bayang=[.86, .66, .62, 1], kasut=(96, 66, 42), rambut=(28, 24, 28)),
 'teknisyen2': dict(kulit=(.990, .895, .815), iris=(52, 46, 50), iris2=(140, 124, 116), kening=(32, 26, 28), tebal=28, mata=1.13, senyum=.9, bibir=(204, 122, 110), baju='kemeja', warna=(236, 112, 34), bayang=[.86, .66, .62, 1], kasut=(96, 66, 42), rambut=(36, 28, 30)),
}[GAYA]; TEK = GAYA.startswith('teknisyen'); POL = TEK or GAYA.startswith('polis') # teknisyen: potongan baju kerja polis, warna dan topi keledar sendiri
# ---------------- 1. muka
KIRA = []; fp = P('Face_00_SKIN')
def ubah(v):
    v = v.copy(); x, y = v[:,0], v[:,1]; a = abs(x); m = np.exp(-(((a-.044)/.040)**2+((y-1.602)/.022)**2)**2); v[:,1] += (y-1.602)*(G['mata']-1)*m; v[:,0] += np.sign(x)*(a-.044)*.05*m
    v[:,1] += .0036*G['senyum']*ss(.006, .026, a)*np.exp(-((y-1.541)/.010)**2)*np.exp(-((a-.024)/.014)**2)*(v[:,2] < -.03); return v
sl = {}
for p in J['meshes'][0]['primitives']:
    i = p['attributes']['POSITION']
    if i not in sl: sl[i] = A[i].copy(); A[i] = ubah(A[i]).astype('f4')
    for t in p.get('targets') or []:
        k = t['POSITION']
        if ('t', k) not in sl: sl['t', k] = 1; A[k] = (ubah(sl[i]+A[k])-A[i]).astype('f4')
F = A[fp['attributes']['POSITION']]; TR = A[fp['indices']].reshape(-1, 3).astype(int); kulit = np.array(G['kulit'])
fi = imgOf('Face_00_SKIN'); W = IMG[fi].size[0]; C = np.asarray(IMG[fi].convert('RGB'), 'f4')*kulit; gy, gx = np.mgrid[0:W, 0:W].astype('f4'); gx, gy = gx*1024/W, gy*1024/W; mx = 250+525/2
bb = np.exp(-((gx-mx)/9)**2-((gy-792.5)/4.2)**2); C = cat(C, C[int(745*W/1024), int(mx*W/1024)], bb*1.3) # titik putih bibir dibuang
C = cat(C, G['bibir'], .42*np.exp(-(((gx-mx)/44)**2+((gy-(781+6))/9)**2)**2)); C = cat(C, (120, 58, 50), .55*np.exp(-((gy-776+1.6*G['senyum']*((gx-mx)/70)**2)/1.6)**2)*(abs(gx-mx) < 76)); C = cat(C, (255, 170, 150), .10*np.exp(-(((abs(gx-mx)-150)/46)**2+((gy-700)/34)**2)))
IMG[fi] = Image.fromarray(C.clip(0, 255).astype('u1')).convert('RGBA'); bi = imgOf('Body_00_SKIN'); c = np.asarray(IMG[bi], 'f4').copy(); c[...,:3] *= kulit; IMG[bi] = Image.fromarray(c.clip(0, 255).astype('u1'))
I0 = IMG[imgOf('EyeIris')]; al = np.asarray(I0.getchannel('A'), 'f4')/255; h, w = al.shape; I = np.zeros((h, w, 4), 'f4'); yy, xx = np.mgrid[0:h, 0:w].astype('f4'); G1, G2 = np.array(G['iris'], 'f4'), np.array(G['iris2'], 'f4')
for s in (0, 1):
    m = (al > .4) & ((xx < w/2) if s == 0 else (xx >= w/2)); cy, cx = yy[m].mean(), xx[m].mean(); ry, rx = (yy[m].max()-yy[m].min())/2, (xx[m].max()-xx[m].min())/2; u, v = (xx-cx)/rx, (yy-cy)/ry; r = np.hypot(u, v); q = np.zeros((h, w, 3), 'f4')+G1; q = cat(q, G2, ss(-.25, .85, v)); q = cat(q, np.minimum(G2*1.1+30, 255), .8*np.exp(-((u/.55)**2+((v-.62)/.28)**2))); q = cat(q, G1*.35, .85*ss(.05, -.8, v)); q = cat(q, G1*.22, .95*ss(.42, .30, r)); q = cat(q, G1*.45, .85*ss(.78, .97, r)); q = cat(q, (255, 255, 255), .95*np.exp(-(((u+.32)/.20)**2+((v+.38)/.20)**2)**2)); q = cat(q, (255, 255, 255), .7*np.exp(-(((u-.36)/.10)**2+((v-.42)/.11)**2)**2)); k = (xx < w/2) if s == 0 else (xx >= w/2); I[...,:3] += q*k[...,None]
I[...,3] = al*255; IMG[imgOf('EyeIris')] = Image.fromarray(I.clip(0, 255).astype('u1'))
kb = Image.new('L', (2048, 512)); dr = ImageDraw.Draw(kb); TK_ = G['tebal']; up = 6 if G['senyum'] < 1 else 0 # kening tebal menirus ke hujung
for s in (0, 1):
    a_, b_ = [], []
    for q in np.linspace(0, 1, 40): x = 232-196*q; y = 88-15*math.sin(min(1, q*1.25)*math.pi*.62)+11*q**2.2+up*(1-q)**2; h_ = TK_*(.80+.35*math.sin(q*math.pi*.8))*(1-q**2.6)*.5*min(1, .55+q*6); x = x if s == 0 else 512-x; a_.append((x*4, (y-h_)*4)); b_.append((x*4, (y+h_*.8)*4))
    dr.polygon(a_+b_[::-1], fill=255)
e = IMG[imgOf('FaceBrow')]; o_ = np.zeros((e.size[1], e.size[0], 4), 'f4'); o_[...,:3] = G['kening']; o_[...,3] = np.asarray(kb.filter(ImageFilter.GaussianBlur(3)).resize(e.size, Image.LANCZOS), 'f4')*.96; IMG[imgOf('FaceBrow')] = Image.fromarray(o_.clip(0, 255).astype('u1'))
e = IMG[imgOf('FaceEyeline')]; o_ = np.asarray(e, 'f4').copy(); o_[...,:3] = (34, 24, 30); IMG[imgOf('FaceEyeline')] = Image.fromarray(o_.astype('u1'))
for n in ('FaceBrow', 'FaceEyeline', 'EyeIris'):
    q = next(v for k, v in matP.items() if n in k); q['vectorProperties']['_Color'] = [1, 1, 1, 1]; q['vectorProperties']['_ShadeColor'] = [.9, .85, .9, 1] if n != 'EyeIris' else [1, 1, 1, 1]
# ---------------- 2. alat pembina
bp = P('Body_00_SKIN'); BP = A[bp['attributes']['POSITION']]; T_ = A[bp['indices']].reshape(-1, 3).astype(int); c = BP[T_].mean(1); BJ, BW = A[bp['attributes']['JOINTS_0']], A[bp['attributes']['WEIGHTS_0']]
bn = next(n for n in J['nodes'] if n.get('mesh') == 1); jt = J['skins'][bn['skin']]['joints']; jI = {J['nodes'][n]['name']: k for k, n in enumerate(jt)}
kp = BVHTree.FromPolygons(np.concatenate([F, BP]).tolist(), np.concatenate([TR, T_[c[:,1] > 1.40]+len(F)]).tolist()); mukaT = BVHTree.FromPolygons(F.tolist(), TR.tolist()); tb0 = BVHTree.FromPolygons(BP.tolist(), T_.tolist())
def baru(arr, ct, ty, mm=False):
    A.append(arr); a = {'componentType': ct, 'count': len(arr), 'type': ty}
    if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    J['accessors'].append(a); return len(A)-1
def berat4(D):
    b4 = sorted(((w, jI[k]) for k, w in D.items() if w > 1e-3), reverse=True)[:4]; s = sum(w for w, _ in b4); b4 += [(0, 0)]*(4-len(b4)); return [j for _, j in b4], [w/s for w, _ in b4]
def norm(v, f):
    _, k = np.unique(np.round(v*1e5).astype(int), axis=0, return_inverse=True); k = k.ravel(); fn = np.cross(v[f[:,1]]-v[f[:,0]], v[f[:,2]]-v[f[:,0]]); n = np.zeros((k.max()+1, 3))
    for i in range(3): np.add.at(n, k[f[:,i]], fn)
    n = n[k]; return n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-9)
def kain(g, uv, berat, balik=False):
    R, K = g.shape[:2]; v = g.reshape(-1, 3).astype('f8'); i, j = np.meshgrid(np.arange(R-1), np.arange(K-1), indexing='ij'); a = (i*K+j).ravel(); f = np.concatenate([np.stack([a, a+1, a+K+1], 1), np.stack([a, a+K+1, a+K], 1)]); f = f[:, ::-1] if balik else f; f = f[np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]], v[f[:,2]]-v[f[:,0]]), axis=1) > 1e-12]
    q = [berat4(berat(p, k//K, k % K) if callable(berat) else berat) for k, p in enumerate(v)]; return v, norm(v, f), uv.reshape(-1, 2), np.array([x[0] for x in q], '<u2'), np.array([x[1] for x in q], 'f4'), f
def primB(L_, mat):
    V, N, U, JJ, WW, FF, o = [], [], [], [], [], [], 0
    for v, n, u, j, w, f in L_: V.append(v); N.append(n); U.append(u); JJ.append(j); WW.append(w); FF.append(f+o); o += len(v)
    V, N, U, JJ, WW, FF = map(np.concatenate, (V, N, U, JJ, WW, FF)); KIRA.append(FF)
    return {'mode': 4, 'material': mat, 'indices': baru(FF.astype('<u4').reshape(-1, 1), 5125, 'SCALAR'), 'attributes': {'POSITION': baru(V.astype('<f4'), 5126, 'VEC3', True), 'NORMAL': baru(N.astype('<f4'), 5126, 'VEC3'), 'TEXCOORD_0': baru(U.astype('<f4'), 5126, 'VEC2'), 'JOINTS_0': baru(JJ.astype('<u2'), 5123, 'VEC4'), 'WEIGHTS_0': baru(WW.astype('<f4'), 5126, 'VEC4')}}
def beratBadan(p, *_):
    x, y, z = p; w = {}; cu, cl, hp = ss(1.24, 1.33, y), ss(1.10, 1.20, y), ss(1.0, 1.08, y); w['J_Bip_C_UpperChest'] = cu; w['J_Bip_C_Chest'] = (1-cu)*cl; w['J_Bip_C_Spine'] = (1-cl)*hp*(1-cu); r = 1-hp; k = ss(.98, .80, y); w['J_Bip_C_Hips'] = r*(1-k); r *= k; s = ss(-.10, .10, x); lo = ss(.66, .50, y)
    for sd, q in (('L', 1-s), ('R', s)): w[f'J_Bip_{sd}_UpperLeg'] = r*q*(1-lo); w[f'J_Bip_{sd}_LowerLeg'] = r*q*lo
    return w
KEPALA = {'J_Bip_C_Head': 1}
# warna rata: petak palet
WN = [(24, 22, 30), (250, 250, 253), (120, 38, 52), (168, 172, 186), (120, 72, 44), (74, 44, 34), (206, 210, 220), (122, 70, 190), (214, 180, 96), (20, 132, 130), tuple(G['rambut']), (150, 104, 60), tuple(int(q*.78) for q in G['rambut']), (232, 232, 240), (60, 54, 84), (196, 154, 84)]
if TEK: WN[9] = (252, 196, 44)
uw = lambda g, w: np.full(g.shape[:2]+(2,), .5)*[(w+.5)/8, 1]; AK, KEP, PLT = [], [], []
def bola(L_, c, r, w, bt, n=8, s=(1, 1, 1)): a, e = np.meshgrid(np.linspace(0, 2*math.pi, n+1), np.linspace(0, math.pi, n//2+1)); g = np.stack([c[0]+np.sin(e)*np.cos(a)*r*s[0], c[1]+np.cos(e)*r*s[1], c[2]+np.sin(e)*np.sin(a)*r*s[2]], -1); L_.append(kain(g, uw(g, w), bt, True))
def tiub(L_, pt, r, w, bt, K=8):
    pt = np.array(pt, 'f8'); r = np.broadcast_to(r, len(pt)); t = np.gradient(pt, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)+1e-9; n = np.cross(t, [.02, 1, .013]); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9; b = np.cross(t, n); a = np.linspace(0, 2*math.pi, K+1); g = pt[:,None]+(n[:,None]*np.cos(a)[None,:,None]+b[:,None]*np.sin(a)[None,:,None])*r[:,None,None]; L_.append(kain(g, uw(g, w), bt))
ZC = -.018 # pusat kepala
def kepalaR(f, y): # jejari kepala dari pusat pada arah f (0 = depan)
    d = np.array([math.sin(f), 0, -math.cos(f)]); h = kp.ray_cast(Vector(np.array([0, y, ZC])+d*.4), Vector(-d), .4); return np.linalg.norm(np.array(h[0])-[0, y, ZC]) if h[0] else 0
FV = np.linspace(-math.pi, math.pi, 73); YV = np.linspace(1.44, 1.752, 40); TB = np.array([[kepalaR(f, y) for f in FV] for y in YV]); TB[YV > 1.60] = np.maximum(TB[YV > 1.60], .012)
def _hal(M, n):
    for _ in range(n): Q = np.pad(M, ((1, 1), (0, 0)), 'edge'); Q = np.concatenate([Q[:, -2:-1], Q, Q[:, 1:2]], 1); M = (Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:]+4*M)/8
    return M
# telinga dibuang dari ukuran tengkorak supaya kain licin
TK = TB.copy()
for i, y in enumerate(YV):
    m = (abs(abs(FV)-1.55) < .42) & (1.535 < y < 1.655); TK[i, m] = np.interp(FV[m], FV[~m], TB[i, ~m])
TK = _hal(TK, 5)
def kR(f, y, M=None): M = TK if M is None else M; f = (f+math.pi) % (2*math.pi)-math.pi; i = np.clip((y-YV[0])/(YV[1]-YV[0]), 0, len(YV)-1.001); j = np.clip((f-FV[0])/(FV[1]-FV[0]), 0, len(FV)-1.001); a, b_ = int(i), int(j); u, v = i-a, j-b_; return (M[a,b_]*(1-u)+M[a+1,b_]*u)*(1-v)+(M[a,b_+1]*(1-u)+M[a+1,b_+1]*u)*v
def pK(f, y, off=0, M=None): r = kR(f, y, M)+off; return np.array([math.sin(f)*r, y, ZC-math.cos(f)*r])
def pcA(x, X, Y): return np.interp(x, X, Y)
# ---------------- 3. baju: kulit badan dikembangkan (bahu dan lengan kemas), badan bawah tiub
JB = G['baju']; robe = JB == 'jubah'; HB = {'jubah': .075, 'jaket': .905, 'kemeja': .930 if POL else .895}[JB]; YP = 1.215
LGN = .455 if GAYA == 'ridak' else .60
idx = T_[(abs(c[:,0]) < LGN) & (c[:,1] > YP-.03) & (c[:,1] < 1.475) & ~((abs(c[:,0]) < .070) & (c[:,1] > 1.445))]; un, ki = np.unique(np.round(BP*1e5).astype(int), axis=0, return_inverse=True); ki = ki.ravel(); f1 = ki[idx]; pakai, f2 = np.unique(f1, return_inverse=True); f2 = f2.reshape(-1, 3); asal = np.array([np.argmax(ki == k) for k in pakai]); V = BP[asal].astype('f8'); VJ, VW = BJ[asal], BW[asal]
f2 = f2[(f2[:,0] != f2[:,1]) & (f2[:,1] != f2[:,2]) & (f2[:,0] != f2[:,2])]; E_ = np.unique(np.sort(np.concatenate([f2[:,[0,1]], f2[:,[1,2]], f2[:,[2,0]]]), 1), axis=0); ed, ct = np.unique(np.sort(np.concatenate([f2[:,[0,1]], f2[:,[1,2]], f2[:,[2,0]]]), 1), axis=0, return_counts=True); tepi = np.zeros(len(V), bool); tepi[ed[ct == 1].ravel()] = True
def lapl(X, n, k=.5, kunci=None):
    dg = np.zeros(len(X)); np.add.at(dg, E_.ravel(), 1)
    for _ in range(n): S = np.zeros_like(X); np.add.at(S, E_[:,0], X[E_[:,1]]); np.add.at(S, E_[:,1], X[E_[:,0]]); X2 = X+k*(S/np.maximum(dg, 1)[:,None]-X); X = np.where((kunci if kunci is not None else np.zeros(len(X), bool))[:,None], X, X2)
    return X
V0 = V.copy(); V = lapl(V, 4, .5, tepi); n_ = norm(V, f2); ax = abs(V[:,0]); lz = {'jubah': [.017, .016, .018, .021, .027, .036], 'jaket': [.021, .024, .024, .022, .022, .021], 'kemeja': [.017, .018, .021, .024, .026, .022]}[JB]; d = np.interp(ax, [.06, .14, .24, .33, .46, .585], lz)
V = V+n_*d[:,None]; V = lapl(V, 5, .5, tepi)
for _ in range(2): # jangan tembus kulit
    for i, p in enumerate(V):
        h = tb0.find_nearest(Vector(p))
        if h[0]: q = np.array(p)-np.array(h[0]); s = float(np.dot(q, h[1])); m = .010 if not tepi[i] else .006
        if h[0] and s < m: V[i] += np.array(h[1])*(m-s)
    V = lapl(V, 1, .3, tepi)
r_ = np.random.default_rng(5); ax = abs(V[:,0]); n_ = norm(V, f2); an = np.arctan2(V[:,2]+.02, V[:,1]-1.40); L1 = ss(.16, .22, ax); lp = (np.sin(ax*88+np.sin(an*2)*1.8)*.6+np.sin(ax*143+an*2+1)*.4)*L1*(.35+.65*np.exp(-((ax-.35)/.07)**2)+.5*ss(.44, .56, ax)); V += n_*(lp*.0052)[:,None]
kulitB = (V, norm(V, f2), None, VJ, VW, f2); bv = BVHTree.FromPolygons(V.tolist(), f2.tolist())
BJU = [kulitB]; NK = 73; ph = np.linspace(-math.pi, math.pi, NK)
def rBaju(f, y, t=bv, z0=.0): d = np.array([math.sin(f), 0, -math.cos(f)]); h = t.ray_cast(Vector(np.array([0, y, z0])+d*.01), Vector(d), .3); return h[3] if h[0] else None
def elip(f, a, dp, bl): f = np.asarray(f); return 1/np.sqrt((np.sin(f)/a)**2+(np.cos(f)/np.where(np.cos(f) > 0, dp, bl))**2)
TBL = {'jubah': [(1.215, .150, .126, .108), (1.10, .152, .128, .116), (1.00, .166, .136, .134), (.85, .182, .144, .150), (.55, .206, .164, .170), (.075, .238, .196, .204)], 'jaket': [(1.215, .156, .132, .114), (1.10, .156, .132, .118), (1.00, .170, .140, .138), (.905, .180, .146, .150)], 'kemeja': [(1.215, .152, .128, .110), (1.10, .152, .126, .114), (1.00, .156, .128, .124), (.92, .160, .130, .132)] if POL else [(1.215, .152, .128, .110), (1.10, .156, .130, .118), (1.00, .170, .138, .138), (.80, .190, .150, .158)]}[JB][::-1]
R = 64 if robe else 26; ys = np.linspace(YP, HB, R); g = np.zeros((R, NK, 3)); r0 = np.array([np.linalg.norm((np.array(rBaju(f, YP) or .12))) for f in ph])
bd = P('Bottoms'); bdT = BVHTree.FromPolygons(A[bd['attributes']['POSITION']].tolist(), A[bd['indices']].reshape(-1, 3).tolist())
for i, y in enumerate(ys):
    q = [np.interp(y, [t[0] for t in TBL], [t[k] for t in TBL]) for k in (1, 2, 3)]; r = elip(ph, *q); k = ss(YP, YP-.11, y); r = r0*(1-k)+r*k; lb = ss(1.0, .45, y) if robe else ss(1.05, HB, y)*.35; r = r*(1+lb*.060*(np.sin(ph*7+.5)*.55+np.sin(ph*12+1.9)*.3+np.sin(ph*19)*.15))
    for j, f in enumerate(ph):
        for t in (tb0, bdT):
            if y < .96 and t is bdT and robe: continue
            h = t.ray_cast(Vector((math.sin(f)*.4, y, -math.cos(f)*.4)), Vector((-math.sin(f), 0, math.cos(f))), .4)
            if h[0]: r[j] = max(r[j], .4-h[3]+.010)
    g[i] = np.stack([np.sin(ph)*r, np.full(NK, y), -np.cos(ph)*r], 1)
g[:,-1] = g[:,0]; BJU.append(kain(g, np.zeros((R, NK, 2)), beratBadan)); hb = np.stack([g[-1], g[-1]*[.93, 1, .93]+[0, .006, 0]]); BJU.append(kain(hb, np.zeros((2, NK, 2)), beratBadan))
allB = lambda: (lambda o: BVHTree.FromPolygons(np.concatenate([x[0] for x in BJU]).tolist(), np.concatenate([x[5]+k for x, k in zip(BJU, o)]).tolist()))(np.cumsum([0]+[len(x[0]) for x in BJU[:-1]])); bT = allB()
def depanB(x, y, off=.003): h = bT.ray_cast(Vector((x, y, -.5)), Vector((0, 0, 1)), .6); return np.array(h[0])+[0, 0, -off] if h[0] else np.array([x, y, -.12])
dada = lambda p, *_: beratBadan(p)
# kolar
def leherR(f, y): d = np.array([math.sin(f), 0, -math.cos(f)]); h = tb0.ray_cast(Vector(np.array([0, y, -.005])+d*.2), Vector(-d), .2); return .2-h[3] if h[0] else .055
def kolar(y0, y1, o0, o1, buka, lebih=0, n=61, M=9):
    fs = np.linspace(buka, 2*math.pi-buka, n); lr = _hal(np.array([[leherR(f, y) for f in np.linspace(-math.pi, math.pi, 49)] for y in np.linspace(1.44, 1.48, 5)]), 6).mean(0); g = np.zeros((M, n, 3))
    for i in range(M):
        t = i/(M-1)
        for j, f in enumerate(fs):
            a = y0(f)+(y1(f)-y0(f))*t; fm = (f+math.pi) % (2*math.pi)-math.pi; r = np.interp(fm, np.linspace(-math.pi, math.pi, 49), lr)+o0+(o1-o0)*t+.028*(1-t)**3; g[i,j] = [math.sin(f)*r, a, -.005-math.cos(f)*r]
    return g
LEHER = lambda p, *_: (lambda k: {'J_Bip_C_Neck': k, 'J_Bip_C_UpperChest': 1-k})(.75*ss(1.44, 1.49, p[1]))
def tebal(g, d): # dua muka supaya bahagian dalam kolar nampak
    n = kain(g, np.zeros(g.shape[:2]+(2,)), KEPALA)[1].reshape(g.shape); return np.concatenate([g, (g-n*d)[::-1]])
if JB == 'jaket': g = kolar(lambda f: 1.430+.020*math.cos(f+math.pi), lambda f: 1.507-.018*math.cos(f), .010, .024, .035); BJU.append(kain(tebal(g, .006), np.zeros((18, 61, 2)), LEHER))
else:
    g = kolar(lambda f: 1.440+.014*math.cos(f+math.pi), lambda f: 1.489-.012*math.cos(f), .005, .0085, .10 if robe else .20); BJU.append(kain(tebal(g, .004), np.zeros((18, 61, 2)), LEHER))
    for k in (2, 8): q = g[k].copy(); q[:,[0,2]] *= 1.012; tiub(AK, q, .0011, 6, LEHER, 5)
# bukaan depan (plaket), butang, zip
yb = {'jubah': 1.02, 'jaket': HB+.004, 'kemeja': .955 if POL else 1.12}[JB]; Y_ = np.linspace(1.445, yb, 46); lw = .017 if JB != 'jaket' else .013
g = np.array([[depanB(x+(.004 if JB == 'jaket' else 0), y, .0042 if abs(x) < lw*.9 else .0005) for x in np.linspace(-lw, lw, 7)] for y in Y_])
for _ in range(3): g[1:-1] = (g[:-2]+2*g[1:-1]+g[2:])/4
BJU.append(kain(g, np.zeros((46, 7, 2)), dada))
if JB != 'jaket':
    for y in np.linspace(1.415, yb+.03, 5 if robe else 4): bola(AK, depanB(0, y, .0062), .0062, 3, dada, 10, (1, 1, .55))
if GAYA == 'jubah': g = np.array([[depanB(x, y, .0035 if 0 < i < 8 and 0 < j < 8 else .0006) for j, x in enumerate(np.linspace(-.105, -.045, 9))] for i, y in enumerate(np.linspace(1.325, 1.245, 9))]); BJU.append(kain(g, np.zeros((9, 9, 2)), dada))
# hujung lengan
for s in (-1, 1):
    S = 'L' if s < 0 else 'R'; m = tepi & (V[:,0]*s > .36); q = V[m]; ce = q.mean(0); a = np.arctan2(q[:,2]-ce[2], q[:,1]-ce[1]); o = np.argsort(a); q = q[o]; aa = np.linspace(-math.pi, math.pi, 33); rr = np.interp(aa, np.concatenate([a[o]-2*math.pi, a[o], a[o]+2*math.pi]), np.tile(np.hypot(q[:,1]-ce[1], q[:,2]-ce[2]), 3)); X0 = np.median(abs(q[:,0])); xs, oo = ([X0-.050, X0-.046, X0-.026, X0-.024, X0-.004, X0+.002, X0-.002, X0-.020], [.003, .010, .011, .007, .013, .009, .002, -.004]) if GAYA == 'ridak' else ([X0-.022, X0-.010, X0+.004, X0+.006, X0-.012], [.004, .0055, .0055, .001, -.004])
    g = np.stack([np.stack([np.full(33, s*x), ce[1]+np.cos(aa)*(rr+o_), ce[2]+np.sin(aa)*(rr+o_)], 1) for x, o_ in zip(xs, oo)]); BJU.append(kain(g, np.zeros((len(xs), 33, 2)), {f'J_Bip_{S}_LowerArm': 1} if GAYA == 'ridak' else {f'J_Bip_{S}_LowerArm': .8, f'J_Bip_{S}_Hand': .2}, s < 0)); globals()['CUF'+S] = (ce, rr.mean(), X0)
KT = BVHTree.FromPolygons(V.tolist(), f2.tolist()); BSM = [None]*len(jt)
for k, i in jI.items(): BSM[i] = k
def ikutBaju(p, asas): # campur berat dengan titik baju paling dekat supaya bahu tidak menembusi kain
    q, n, k, d = KT.find_nearest(Vector(p)); a = ss(.075, .12, abs(p[0]))*ss(.09, .035, d)*ss(1.24, 1.32, p[1]); w = {k_: v*(1-a) for k_, v in asas.items()}
    if a > 0:
        i = f2[k]; dd = 1/(np.linalg.norm(V[i]-np.array(q), axis=1)+1e-4); dd /= dd.sum()
        for u, m in zip(i, dd):
            for j, z in zip(VJ[u], VW[u]):
                if z > 0: w[BSM[j]] = w.get(BSM[j], 0)+a*m*z
    return w
# ---------------- 4. aksesori badan
if GAYA != 'langit' and not POL: # tasbih di pergelangan kanan
    ce, rr, X0 = CUFR; X0 = .592; w = {'kafiyeh': 11, 'jubah': 5, 'ridak': 6, 'serban': 4}[GAYA]; wb = {'J_Bip_R_Hand': .75, 'J_Bip_R_LowerArm': .25}
    for x, r, f0 in ((X0+.016, .036, 0), (X0+.029, .034, .2)):
        n = 22
        for k in range(n): a = k/n*2*math.pi+f0; h = tb0.ray_cast(Vector((x, 1.394+math.cos(a)*.2, -.016+math.sin(a)*.2)), Vector((0, -math.cos(a), -math.sin(a))), .2); q = .2-h[3] if h[0] else .03; bola(AK, (x+.004*math.sin(a*2), 1.394+math.cos(a)*(q+.0052), -.016+math.sin(a)*(q+.0052)), .0052, w, wb, 6)
    for k in range(6): bola(AK, (X0+.036+k*.0098, 1.394-.030-.004*math.sin(k), -.022), .0050 if k < 5 else .0075, w, wb, 6)
    tiub(AK, [(X0+.094+t*.034, 1.362, -.022) for t in np.linspace(0, 1, 5)], [.003, .006, .007, .008, .001], {'ridak': 8, 'jubah': 5}.get(GAYA, 8), wb, 6)
if GAYA == 'kafiyeh': # cincin ungu di jari telunjuk
    q = tb0.ray_cast(Vector((.705, 1.6, -.045)), Vector((0, -1, 0)), .4)
    if q[0]: bola(AK, np.array(q[0])+[0, .002, 0], .0062, 7, {'J_Bip_R_Index1': 1}, 8, (1, .8, 1))
if GAYA == 'ridak': # selendang hijau kebiruan
    fs = np.linspace(-math.pi, math.pi, 57); cs = np.linspace(0, 2*math.pi, 25); g = np.zeros((57, 25, 3)); bT = allB()
    for i, f in enumerate(fs):
        k = .5+.5*math.cos(f); pc = np.array([math.sin(f)*(.098+.010*k), 1.452-.098*k**1.5, -.004-math.cos(f)*(.076+.050*k)]); o = np.array([math.sin(f), .25+.4*k, -math.cos(f)]); o /= np.linalg.norm(o); up = np.array([0, 1, 0])-o*o[1]; up /= np.linalg.norm(up); a_, b_ = .038+.010*k, .046+.030*k
        for j, a in enumerate(cs): r = 1+.13*math.sin(a*5+f*1.7+math.sin(f*2)*1.3)+.06*math.sin(a*9-f*2.6); g[i,j] = pc+o*math.cos(a)*a_*r+up*math.sin(a)*b_*r
    g[-1] = g[0]
    for it in range(2):
        for p in g.reshape(-1, 3):
            h = bT.find_nearest(Vector(p)); s = float(np.dot(p-np.array(h[0]), h[1]))
            m = .004+.012*ss(.07, .12, abs(p[0]))
            if s < m: p += np.array(h[1])*(m-s)
    SL = [kain(g, np.stack(np.meshgrid(np.linspace(0, .999, 25)*.5, np.linspace(0, 1, 57)), -1), lambda p, *_: ikutBaju(p, LEHER(p)))]
    Y_ = np.linspace(1.345, .960, 40); X_ = np.linspace(-1, 1, 15); g = np.zeros((40, 15, 3))
    for i, y in enumerate(Y_):
        t = i/39
        for j, x in enumerate(X_): xx = -.052+x*(.050+.020*t)+.006*math.sin(t*7); q = depanB(xx, y, .010+.008*(.5+.5*math.sin(x*7+t*3))); q[2] -= .004+.03*ss(.18, 0, t); g[i,j] = q
    for _ in range(4): g[1:-1,1:-1] = (g[:-2,1:-1]+g[2:,1:-1]+g[1:-1,:-2]+g[1:-1,2:])/4
    SL.append(kain(g, np.stack([np.broadcast_to(.55+.4*(X_*.5+.5), (40, 15)), np.broadcast_to(np.linspace(0, 1, 40)[:,None], (40, 15))], -1), dada))
    for j in range(15): q = g[-1,j]; tiub(AK, [q+[0, -t, -.002] for t in np.linspace(0, .040, 4)], [.0030, .0036, .0034, .0008], 9, dada, 5)
if POL: # tali pinggang tugas, sarung, walkie-talkie, lencana, tanda pangkat, tali wisel
    def lilit(L_, y0, y1, o, w, f0=-math.pi, f1=math.pi, n=73, tb=.006):
        fs = np.linspace(f0, f1, n); rb = np.array([max(rG(f, y) for y in np.linspace(y0, y1, 4)) for f in fs]); g = np.zeros((6, n, 3))
        for i, (y, e) in enumerate(((y0, -.004), (y0, tb), (y0+(y1-y0)*.08, tb+.002), (y1-(y1-y0)*.08, tb+.002), (y1, tb), (y1, -.004))): g[i] = np.stack([np.sin(fs)*(rb+o+e), np.full(n, y), -np.cos(fs)*(rb+o+e)], 1)
        L_.append(kain(g, uw(g, w), dada, True))
    def rG(f, y): h = bT.ray_cast(Vector((math.sin(f)*.5, y, -math.cos(f)*.5)), Vector((-math.sin(f), 0, math.cos(f))), .5); r1 = .5-h[3] if h[0] else .13; h = bdT.ray_cast(Vector((math.sin(f)*.5, y, -math.cos(f)*.5)), Vector((-math.sin(f), 0, math.cos(f))), .5); return max(r1, .5-h[3] if h[0] else 0)
    def kotakP(L_, f, y, w, h, d, c, o=.0, bt=dada): # kotak bucu lembut menempel pada badan di arah f
        r0 = max(rG(f+e, y+q) for e in (-.12, 0, .12) for q in (-h/2, 0, h/2))+o; t = np.array([math.cos(f), 0, math.sin(f)]); n = np.array([math.sin(f), 0, -math.cos(f)]); a = np.linspace(0, 2*math.pi, 29); sq = lambda v: np.sign(v)*abs(v)**.32; pr = [(0, 0.), (0, 1), (d*.82, 1), (d, .86), (d, 0.)]; g = np.array([[n*(r0+e-.004)+t*(sq(math.cos(q))*w/2*k)+np.array([0, y+sq(math.sin(q))*h/2*k, 0]) for q in a] for e, k in pr]); L_.append(kain(g, uw(g, c), bt, True))
    lilit(AK, .928, .972, .002, 0); kotakP(AK, 0, .950, .050, .040, .010, 8, .008); kotakP(AK, 0, .950, .032, .024, .012, 3, .008)
    kotakP(AK, 1.62, .900, .058, .135, .034, 0, .006); kotakP(AK, 1.62, .975, .040, .040, .030, 14, .010) # sarung di pinggang kanan
    kotakP(AK, -1.50, .925, .052, .095, .028, 0, .008); tiub(AK, [np.array([-math.sin(1.50)*.185, 1.0+t*.075, -math.cos(1.50)*.185-.004]) for t in np.linspace(0, 1, 6)], [.0055, .0055, .005, .0045, .004, .002], 0, dada, 7) # radio
    kotakP(AK, -.85, .950, .060, .046, .020, 0, .008); kotakP(AK, .85, .950, .055, .050, .018, 0, .008)
    def perisai(c, sk, w, bt=dada): # lencana perisai emas
        P0 = depanB(c[0], c[1], .003); a = np.linspace(0, 2*math.pi, 25); rr = lambda q: .5*(1+.16*abs(math.cos(q*2.5))); g = np.array([[P0+np.array([math.cos(q)*rr(q)*sk*k, math.sin(q)*rr(q)*sk*1.18*k, -z]) for q in a] for k, z in ((1, -.002), (1, .003), (.80, .0055), (.72, .0035), (0, .0075))]); AK.append(kain(g, uw(g, w), bt, True))
    if not TEK: perisai((-.066, 1.335), .050, 8); bola(AK, depanB(-.066, 1.335, .009), .0095, 9, dada, 10, (1, 1, .5))
    for x0, w0, w, y0 in ((.062, .058, 3, 1.322), (-.066, .044, 0, 1.292)): g = np.array([[depanB(x0+x*w0/2, y0+y*.0075, .0045 if abs(x) < .97 and abs(y) < .97 else .001) for x in np.linspace(-1, 1, 9)] for y in np.linspace(1, -1, 5)]); AK.append(kain(g, uw(g, w), dada)) # tanda nama
    for s in (-1, 1): # poket dada berpenutup
        for y1, y2, o, z in ((1.300, 1.212, .0022, 0), (1.306, 1.276, .0042, 1)): g = np.array([[depanB(s*.064+x, y-(.010*(1-abs(x)/.034) if z and j == 7 else 0), o if 0 < i < 8 and 0 < j < 7 else .0004) for i, x in enumerate(np.linspace(-.034, .034, 9))] for j, y in enumerate(np.linspace(y1, y2, 8))]); BJU.append(kain(g, np.zeros((8, 9, 2)), dada))
        bola(AK, depanB(s*.064, 1.274, .006), .0048, 3, dada, 8, (1, 1, .5))
        g = np.zeros((7, 13, 3)) # tanda pangkat di bahu
        for i, t in enumerate(np.linspace(-1, 1, 7)):
            for j, u in enumerate(np.linspace(0, 1, 13)): x = s*(.062+u*.082); z = -.006+t*.022*(1 if u < .85 else 1-(u-.85)*2.4); h = bT.ray_cast(Vector((x, 1.62, z)), Vector((0, -1, 0)), .4); g[i, j] = [x, (h[0][1] if h[0] else 1.44)+(.0065 if 0 < i < 6 and 0 < j < 12 else .001), z]
        bahu = lambda p, *_, s=s: ikutBaju(p, beratBadan(p))
        if TEK: continue
        AK.append(kain(g, uw(g, 0), bahu, s > 0))
        for u in (.30, .50, .70): i_ = int(round(u*12)); tiub(AK, [g[k, i_]+[0, .0022, 0] for k in range(1, 6)], .0028, 8, bahu, 6)
    if not TEK: tiub(AK, [depanB(x, y, .006) for x, y in ((.060, 1.430), (.052, 1.405), (.040, 1.372), (.034, 1.340), (.040, 1.312), (.056, 1.298))], .0034, 8, dada, 7)
# ---------------- 5. rambut bawah penutup kepala: kulit rambut nipis di sisi dan belakang
def rambutBawah(y0, y1, f0=1.12, off=.006, w=10):
    fs = np.linspace(f0, 2*math.pi-f0, 65); g = np.zeros((9, 65, 3))
    for j, f in enumerate(fs):
        fm = min(f, 2*math.pi-f); b0 = y0+(.055 if fm < 1.95 else 0)*ss(2.05, 1.75, fm)+.010*math.sin(f*23)*ss(1.9, 2.3, fm)+(-.045 if fm < 1.28 else 0)*ss(1.32, 1.2, fm)
        for i, t in enumerate(np.linspace(0, 1, 9)): g[i,j] = pK(f, y1+(b0-y1)*t, off*(1-.7*t**4))
    KEP.append(kain(g, uw(g, w), KEPALA, True))
def helai(L_, pt, lb, w, bt=KEPALA, off=0, tb=.35, K=7): # helai rambut melengkung meruncing
    pt = np.array(pt, 'f8'); n = 18; t0 = np.linspace(0, 1, len(pt)); t = np.linspace(0, 1, n)
    c = np.stack([np.interp(t, t0, pt[:,k]) for k in range(3)], 1)
    for _ in range(4): c[1:-1] = (c[:-2]+2*c[1:-1]+c[2:])/4
    tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); o = c-[0, 1.60, ZC]; o[:,1] *= .3; o /= np.linalg.norm(o, axis=1, keepdims=True); s = np.cross(tg, o); s /= np.linalg.norm(s, axis=1, keepdims=True); o = np.cross(s, tg); r = lb*np.interp(t, [0, .25, .6, .85, 1], [.75, 1, .85, .45, .02]); a = np.linspace(0, 2*math.pi, K+1); g = c[:,None]+s[:,None]*np.cos(a)[None,:,None]*r[:,None,None]+o[:,None]*(np.sin(a)*tb)[None,:,None]*r[:,None,None]; g += o[:,None]*off; U = uw(g, w); L_.append(kain(g, U, bt))
# ---------------- 6. penutup kepala
SBT = None
def kubah(prof, rim, K=73, lip=None): # prof: (t, tambah jejari, tinggi 0..1) dari bibir ke puncak
    g = np.zeros((len(prof), K, 3)); fs = np.linspace(-math.pi, math.pi, K)
    for j, f in enumerate(fs):
        yr, rb = rim(f), kR(f, rim(f))
        for i, (t, dr, hh) in enumerate(prof):
            y = yr+(YT-yr)*hh; rs = max(kR(f, min(y, 1.735)), rb*.985)*(1-ss(.62, 1.0, hh)*0); r = (rs+dr) if t < .6 else None
            g[i,j] = [math.sin(f)*(r or 0), y, ZC-math.cos(f)*(r or 0)]
        k = [i for i, p in enumerate(prof) if p[0] < .6][-1]; pk = g[k,j]; r1 = math.hypot(pk[0], pk[2]-ZC); y1 = pk[1]
        for i in range(k+1, len(prof)): a = (prof[i][0]-prof[k][0])/(1-prof[k][0])*math.pi/2; r = (r1+prof[i][1])*math.cos(a)**.72 if a < math.pi/2-1e-6 else 0; y = y1+(YT-y1)*math.sin(a); g[i,j] = [math.sin(f)*r, y, ZC-math.cos(f)*r]
    g[:,-1] = g[:,0]; return g
if GAYA == 'serban':
    YT = 1.782; rim = lambda f: 1.6560-.040*(.5-.5*math.cos(f))**1.1-.004*math.cos(2*f)+.006*math.sin(f)
    T1 = np.concatenate([[0, .012, .03], np.linspace(.06, .59, 20), np.linspace(.62, 1, 16)]); pr = [(t, (np.interp(t, [0, .012, .03, .10, .24, .40, .55, .59], [-.001, .012, .020, .029, .033, .029, .017, .012]) if t < .6 else 0), np.interp(t, [0, .59], [-.02, .60])) for t in T1]; g = kubah(pr, rim); fs = np.linspace(-math.pi, math.pi, 73)
    n = kain(g, np.zeros(g.shape[:2]+(2,)), KEPALA)[1].reshape(g.shape); L_ = np.zeros(g.shape[:2])
    for i, t in enumerate(T1): L_[i] = (np.sin(t*30+abs(fs+.25)*2.2+np.sin(fs*2)*.5)*.62+np.sin(t*50-abs(fs+.25)*1.4+1)*.38)*.0062*ss(.02, .08, t)*(1-.45*ss(.55, .75, t))*ss(1, .9, t)
    g = g+n*L_[...,None]; g[:,-1] = g[:,0]; SBT = [kain(g, np.stack(np.meshgrid(np.linspace(0, 1, 73), T1*.8), -1), KEPALA)]
    # ekor serban di sisi kiri belakang
    Y_ = np.linspace(0, 1, 26); X_ = np.linspace(-1, 1, 11); q = np.zeros((26, 11, 3))
    for i, t in enumerate(Y_):
        for j, x in enumerate(X_):
            f = -2.05+x*(.30+.16*t)+.10*math.sin(t*3); y = 1.668-.300*t+.018*x*t; r = np.interp(t, [0, .10, .35, .6, 1], [.030, .040, .050, .078, .108])+.007*math.sin(x*6+t*4); r += kR(f, max(y, 1.49)) if y > 1.49 else max(kR(f, 1.49), .062); q[i,j] = [math.sin(f)*r, y, ZC-math.cos(f)*r]
    SBT.append(kain(q, np.stack([np.broadcast_to(X_*.5+.5, (26, 11)), np.broadcast_to(.82+.17*Y_[:,None], (26, 11))], -1), lambda p, *_: (lambda k: {'J_Bip_C_Head': k, 'J_Bip_C_Neck': 1-k})(ss(1.42, 1.56, p[1])))); rambutBawah(1.505, 1.66)
elif TEK: # topi keledar keselamatan: tempurung licin, rabung tengah, bibir keliling dan muncung pendek
    YT = 1.806; WT = 1 if GAYA == 'teknisyen' else 9; rim = lambda f: 1.6700-.020*(.5-.5*math.cos(f)); T1 = np.concatenate([[0, .02], np.linspace(.05, .59, 14), np.linspace(.62, 1, 18)]); pr = [(t, np.interp(t, [0, .02, .06, .3, .59], [.016, .024, .026, .027, .022]) if t < .6 else 0, np.interp(t, [0, .59], [0, .62])) for t in T1]; g = kubah(pr, rim); fs = np.linspace(-math.pi, math.pi, 73)
    for i in range(len(T1)): # rabung di tengah
        q = g[i]-[0, 1.60, ZC]; l = np.linalg.norm(q, axis=1, keepdims=True); g[i] += q/l*(.0055*np.exp(-(q[:,:1]/.012)**2)+.003*np.exp(-((abs(q[:,:1])-.040)/.007)**2))*ss(.10, .30, T1[i])
    g[:,-1] = g[:,0]; SBT = [kain(g, np.stack(np.meshgrid(np.linspace(0, 1, 73), T1), -1), KEPALA)]; rambutBawah(1.500, 1.672)
    v = np.zeros((7, 73, 3)) # bibir keliling, lebih panjang di hadapan
    for j, f in enumerate(fs):
        y0 = rim(f); rb = max(kR(f, y0), kR(f, y0+.02))+.018; pj = .012+.040*max(0, math.cos(f))**2.2
        for i, u in enumerate(np.linspace(0, 1, 7)): v[i, j] = [math.sin(f)*(rb+pj*u), y0+.004-.012*u*u*(.4+.6*max(0, math.cos(f))), ZC-math.cos(f)*(rb+pj*u)]
    v[:,-1] = v[:,0]; KEP.append(kain(v, uw(v, WT), KEPALA)); v2 = v-[0, .0035, 0]; KEP.append(kain(v2, uw(v2, WT), KEPALA, True)); tiub(KEP, v[-1]-[0, .0017, 0], .0026, WT, KEPALA, 6)
    for s in (-1, 1): # tali dagu
        tiub(KEP, [pK(s*f, y, o) for f, y, o in ((1.42, 1.660, .012), (1.40, 1.620, .007), (1.30, 1.575, .006), (1.05, 1.530, .006), (.70, 1.497, .006), (.30, 1.482, .005), (0, 1.479, .005))], .0032, 0, KEPALA, 6)
elif POL: # topi polis: jalur, tempurung mengembang lebih tinggi di depan, muncung hitam, lencana
    YB, FS = 1.664, np.linspace(-math.pi, math.pi, 73); K0 = [(0, .000, 0, 0.), (.02, .010, .001, 0), (.06, .0125, .004, 0), (.30, .0135, .034, 0), (.34, .0165, .036, 0), (.38, .0185, .040, .1), (.46, .030, .052, .45), (.54, .046, .069, .9), (.58, .0505, .078, 1), (.62, .0480, .087, 1), (.68, .036, .0945, 1)]; g = np.zeros((len(K0)+7, 73, 3)); tt = []
    for j, f in enumerate(FS):
        yb0 = YB-.006*(.5-.5*math.cos(f)); rb = max(kR(f, y) for y in (yb0, yb0+.02, yb0+.035)); el = .020*math.cos(f)+.002
        for i, (t, o, h, a) in enumerate(K0): r_f = rb+o; g[i, j] = [math.sin(f)*r_f, yb0+h+a*el, ZC-math.cos(f)*r_f]
        r1 = rb+.036; y1 = yb0+.0945+el
        for k in range(7): u = (k+1)/7; g[len(K0)+k, j] = [math.sin(f)*r1*(1-u), y1+(YB+.0945+.012-y1)*u*u*(3-2*u)+.010*math.sin(u*math.pi)*.6, ZC-math.cos(f)*r1*(1-u)]
    tt = [q[0] for q in K0]+[.68+.32*(k+1)/7 for k in range(7)]; g[:,-1] = g[:,0]; SBT = [kain(g, np.stack(np.meshgrid(np.linspace(0, 1, 73), tt), -1), KEPALA)]; rambutBawah(1.500, 1.668)
    fv = np.linspace(-1.12, 1.12, 41); v = np.zeros((9, 41, 3)) # muncung
    for j, f in enumerate(fv):
        rb = max(kR(f, YB), kR(f, YB+.02))+.0125; pj = .062*max(0, math.cos(f*1.402))**.62
        for i, u in enumerate(np.linspace(0, 1, 9)): v[i, j] = [math.sin(f)*(rb+pj*u*(1-.10*abs(f))), YB+.004-.030*u**1.25*(.35+.65*max(0, math.cos(f*1.402)))-.003*abs(f), ZC-math.cos(f)*(rb+pj*u)]
    KEP.append(kain(v, uw(v, 0), KEPALA)); v2 = v-[0, .0035, 0]; KEP.append(kain(v2, uw(v2, 0), KEPALA, True)); tiub(KEP, v[-1]-[0, .0017, 0], .0024, 0, KEPALA, 6)
    sR = lambda f, h, o: (lambda rb: [math.sin(f)*(rb+o), YB-.006*(.5-.5*math.cos(f))+h, ZC-math.cos(f)*(rb+o)])(max(kR(f, YB), kR(f, YB+.02), kR(f, YB+.035)))
    tiub(KEP, [sR(f, .009, .0165) for f in np.linspace(-1.12, 1.12, 41)], .0034, 8, KEPALA, 6)
    for s in (-1, 1): bola(KEP, sR(s*1.14, .010, .016), .0062, 8, KEPALA, 8)
    P0 = np.array(sR(0, .058, .040)); a = np.linspace(0, 2*math.pi, 33); g = np.array([[P0+np.array([math.cos(q)*.021*(1+.10*math.cos(q*8))*k, math.sin(q)*.024*(1+.10*math.cos(q*8))*k+z*.35, -z]) for q in a] for k, z in ((1, -.006), (1, .003), (.72, .006), (.60, .004), (0, .008))]); KEP.append(kain(g, uw(g, 8), KEPALA, True)); bola(KEP, P0+[0, .002, -.007], .0085, 9, KEPALA, 10, (1, 1.1, .5))
elif GAYA == 'ridak':
    YT = 1.790; rim = lambda f: 1.6680-.018*(.5-.5*math.cos(f)); T1 = np.concatenate([[0, .02], np.linspace(.05, .59, 12), np.linspace(.63, 1, 14)]); pr = [(t, np.interp(t, [0, .02, .05, .3, .57, .59], [.004, .016, .019, .021, .020, .015]) if t < .6 else 0, np.interp(t, [0, .59], [0, .70])) for t in T1]; g = kubah(pr, rim); SBT = [kain(g, np.stack(np.meshgrid(np.linspace(0, 1, 73), T1), -1), KEPALA)]; rambutBawah(1.478, 1.69, 1.35, .011)
    H = lambda f, y, o: pK(f, y, o, TB)
    for f0, f1, y1, lb in ((.28, -.42, 1.628, .021), (.20, -.72, 1.606, .022), (.05, -.98, 1.590, .021), (-.18, -1.16, 1.572, .019), (.30, .02, 1.640, .015), (.34, .62, 1.632, .018), (.46, .92, 1.612, .020), (.66, 1.12, 1.592, .019)): # jambul menyenget ke sisi
        ys_ = np.linspace(1.690, y1, 6); helai(KEP, [H(f0+(f1-f0)*t**.9, y, .001+.020*math.sin(min(1, t*1.1)*math.pi*.9)*ss(1.672, 1.650, y)) for t, y in zip(np.linspace(0, 1, 6), ys_)], lb, 10 if lb > .0195 else 12)
    for s in (-1, 1):
        for f0, y1, o, lb in ((1.04, 1.585, .010, .019), (1.18, 1.548, .010, .017), (1.34, 1.562, .016, .017), (1.55, 1.576, .024, .018), (1.86, 1.540, .020, .020), (2.15, 1.500, .018, .022), (2.45, 1.480, .018, .023), (2.78, 1.468, .017, .024)): helai(KEP, [H(s*(f0+.10*t), 1.685+(y1-1.685)*t, (o+.004)*math.sin(min(1, .06+t*.9)*math.pi*.8)*ss(1.668, 1.640, 1.685+(y1-1.685)*t)) for t in np.linspace(0, 1, 6)], lb, 10)
elif GAYA in ('kafiyeh', 'jubah'):
    bT = allB(); DP = 44; HU = 20; KU = 45; uu = np.linspace(0, 1, KU)**1.15; HP = np.linspace(0, 1, HU); YA, YF = 1.782, 1.6620
    hem = lambda f: float(np.interp(abs(f), [0, .35, .75, 1.15, 1.45, 1.75, 2.1, 2.6, math.pi], [1.09, 1.10, 1.20, 1.37, 1.425, 1.40, 1.27, 1.17, 1.13])) if GAYA == 'jubah' else float(np.interp(abs(f), [0, .35, .75, 1.15, 1.45, 1.75, 2.1, 2.6, math.pi], [1.20, 1.21, 1.28, 1.39, 1.428, 1.40, 1.25, 1.12, 1.05])); SBT = []
    def bukaan(y): return float(np.interp(y, [1.09, 1.30, 1.40, 1.46, 1.50, 1.54, 1.58, 1.62, 1.645, 1.657, YF], [.42, .46, .62, .92, 1.06, 1.12, 1.12, 1.02, .76, .42, .0]))
    for sd in (1, -1):
        g = np.zeros((HU+DP, KU, 3))
        for i in range(HU): # puncak ke dahi
            a = HP[i]*math.pi/2
            for j, u in enumerate(uu): f = u*math.pi; y1 = YF-.012*u; r1 = kR(f, y1)+.013; r = r1*math.sin(a)**.80; y = y1+(YA-y1)*math.cos(a)**1.05; r = max(r, kR(f, min(y, 1.735))*(1 if y < 1.735 else 0)*0+0); g[i,j] = [math.sin(f)*r, y, ZC-math.cos(f)*r]
        for k in range(DP):
            t = (k+1)/DP
            for j, u in enumerate(uu):
                f = u*math.pi; h0 = hem(max(f, .42)); y = YF-.012*u+(h0-(YF-.012*u))*t; pe = bukaan(y); f = pe+(math.pi-pe)*u; ry = max(y, 1.47); rh = max(kR(f, ry), kR(f, ry, TB)-.002)+np.interp(y, [1.10, 1.30, 1.40, 1.47, 1.55, 1.62, YF], [.075, .080, .078, .052, .032, .019, .013])+.010*np.sin(f*6+y*20)*ss(1.60, 1.48, y)*(.5+.5*ss(1.5, 1.38, y))
                if y < 1.47: rh = max(rh, np.interp(y, [1.10, 1.30, 1.40, 1.47], [.150, .150, .140, .110])*(1+.12*abs(math.sin(f))))
                g[HU+k,j] = [math.sin(f)*rh, y, ZC-math.cos(f)*rh]
        for it in range(3):
            for p in g[HU+16:].reshape(-1, 3):
                h = bT.find_nearest(Vector(p)); s = float(np.dot(p-np.array(h[0]), h[1])); m = .012+.010*ss(.07, .12, abs(p[0]))*ss(1.30, 1.38, p[1])
                if s < m: p += np.array(h[1])*(m-s)
            Q = g[HU:]; Q[1:-1,1:-1] += .5*((Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:])/4-Q[1:-1,1:-1]); Q[1:-1,0] = (Q[:-2,0]+2*Q[1:-1,0]+Q[2:,0])/4
            Q = g[HU-3:HU+4]; Q[1:-1,1:-1] += .5*((Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:])/4-Q[1:-1,1:-1]); g[:,-1,0] = 0; g[:HU,0,0] = 0
        g[...,0] *= sd; vv = np.concatenate([HP*.26, .27+.72*(np.arange(DP)+1)/DP]); U = np.zeros((HU+DP, KU, 2)); U[...,1] = vv[:,None]; U[...,0] = .5+sd*.5*uu
        SBT.append(kain(g, U, lambda p, *_: ikutBaju(p, (lambda h, n, a: {'J_Bip_C_Head': h, 'J_Bip_C_Neck': (1-h)*n, 'J_Bip_C_UpperChest': (1-h)*(1-n)*(1-a), f"J_Bip_{'L' if p[0] < 0 else 'R'}_Shoulder": (1-h)*(1-n)*a})(ss(1.45, 1.53, p[1]), ss(1.36, 1.46, p[1]), .7*ss(.10, .17, abs(p[0])))), sd > 0))
    a, b_ = SBT; a1, b1 = a[1].reshape(HU+DP, KU, 3), b_[1].reshape(HU+DP, KU, 3)
    for k in (0, KU-1): r = np.arange(HU+DP) < HU if k == 0 else np.ones(HU+DP, bool); m = a1[r,k]+b1[r,k]; m /= np.linalg.norm(m, axis=1, keepdims=True)+1e-9; a1[r,k] = m; b1[r,k] = m
    kn = BVHTree.FromPolygons(np.concatenate([SBT[0][0], SBT[1][0]]).tolist(), np.concatenate([SBT[0][5], SBT[1][5]+len(SBT[0][0])]).tolist())
    for y0, ri_ in ((1.7010, .0122), (1.7205, .0112)): # igal tebal dua lapis, di luar kain
        L_ = []
        for f in np.linspace(-math.pi, math.pi, 73): yy = y0+.012*math.cos(f); h = kn.ray_cast(Vector((math.sin(f)*.3, yy, ZC-math.cos(f)*.3)), Vector((-math.sin(f), 0, math.cos(f))), .3); r = (.3-h[3] if h[0] else .1)+ri_*.62; L_.append((math.sin(f)*r, yy, ZC-math.cos(f)*r))
        L_[-1] = L_[0]; tiub(KEP, L_, ri_, 0, KEPALA, 10)
if GAYA == 'jubah': # pelitup muka
    g = np.zeros((15, 41, 3)); fs = np.linspace(-1.28, 1.28, 41); cn = np.array([0, 0, 0])
    for j, f in enumerate(fs):
        for i, t in enumerate(np.linspace(0, 1, 15)):
            u = abs(f)/1.28; y0 = 1.5845-.012*u**2+.004*math.exp(-(f/.25)**2); y1 = 1.487+.034*u**1.6; y = y0+(y1-y0)*t; d = Vector((math.sin(f), 0, -math.cos(f))); h = [mukaT.ray_cast(Vector((0, max(y, 1.499)+dy, ZC))+d*.3, -d, .3) for dy in (0, .004, -.004)]; r = max([.3-q[3] for q in h if q[0]] or [.08]); g[i,j] = [math.sin(f)*r, y, ZC-math.cos(f)*r]
    r = np.hypot(g[...,0], g[...,2]-ZC); r0 = r.copy()
    for _ in range(14): Q = np.pad(r, 1, 'edge'); r = np.maximum((Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:])/4, r0)
    r += .0055; q = np.stack([np.sin(fs)[None]*r, g[...,1], ZC-np.cos(fs)[None]*r], -1); PLT.append(kain(q, uw(q, 0), KEPALA, True)); q2 = q.copy(); q2[7:9,:,:] += (q[7:9]-[0, 1.54, ZC])*0; PLT.append(kain(q-[0, 0, -.003], uw(q, 0), KEPALA, False))
def bandMata(L_, w): # penutup mata kain, di hadapan kelopak dan bulu mata
    vv_, ff_, o_ = [F], [TR], len(F)
    for k in ('EyeWhite', 'FaceEyelash', 'FaceEyeline', 'EyeIris'): q = P(k); v = A[q['attributes']['POSITION']]; vv_.append(v); ff_.append(A[q['indices']].reshape(-1, 3).astype(int)+o_); o_ += len(v)
    mt = BVHTree.FromPolygons(np.concatenate(vv_).tolist(), np.concatenate(ff_).tolist())
    fs = np.linspace(-1.75, 1.75, 57) if GAYA == 'kafiyeh' else np.linspace(-math.pi, math.pi, 73); g = np.zeros((11, len(fs), 3))
    for j, f in enumerate(fs):
        for i, t in enumerate(np.linspace(0, 1, 11)): y = (1.6405-.012*(abs(f)/1.7)**2) if GAYA == 'kafiyeh' else 1.648-.004*abs(f); y -= t*(.060 if GAYA == 'kafiyeh' else .064)*(1-.10*min(1, abs(f)/1.5)); h = mt.ray_cast(Vector((math.sin(f)*.3, y, ZC-math.cos(f)*.3)), Vector((-math.sin(f), 0, math.cos(f))), .3); rr = max(.3-h[3] if h[0] and abs(f) < 1.25 else 0, kR(f, y))+.005; g[i,j] = [math.sin(f)*rr, y, ZC-math.cos(f)*rr]
    r = np.hypot(g[...,0], g[...,2]-ZC); r0 = r.copy()
    for _ in range(12): Q = np.pad(r, 1, 'edge'); r = np.maximum((Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:])/4, r0)
    for _ in range(8): Q = np.pad(r, 1, 'edge'); r = (Q[:-2,1:-1]+Q[2:,1:-1]+3*Q[1:-1,:-2]+3*Q[1:-1,2:])/8
    r += .0010; r += .0011*np.sin(np.linspace(0, 1, 11)*15+np.sin(fs[:,None]*2.3)*1.2).T; r[0] -= .004; r[-1] -= .005; q = np.stack([np.sin(fs)[None]*r, g[...,1], ZC-np.cos(fs)[None]*r], -1); L_.append(kain(q, uw(q, w), KEPALA, True))
if GAYA == 'kafiyeh': bandMata(KEP, 0)
if GAYA == 'langit': bandMata(AK, 0)
# ---------------- 7. tekstur
def uvB(L_): # unjuran depan / belakang
    o = []
    for v, n, _, j, w, f in L_:
        c = n[f].mean(1)[:,2]; 
        for bl in (0, 1):
            t = f[(c < 0) if bl == 0 else (c >= 0)]
            if len(t): k, t2 = np.unique(t, return_inverse=True); p = v[k]; o.append((p, n[k], np.stack([p[:,0]/1.40+.5, (1.56-p[:,1])/1.56*.5+bl*.5], 1), j[k], w[k], t2.reshape(-1, 3)))
    return o
W = 2048; gy, gx = np.mgrid[0:W, 0:W].astype('f4'); X = ((gx+.5)/W-.5)*1.40; vv = (gy+.5)/W; dp = vv < .5; Y = 1.56-(vv-np.where(dp, 0, .5))*2*1.56; XA = abs(X); D = np.zeros((W, W, 3), 'f4')+G['warna']; ln = ss(.15, .20, XA)*(Y > 1.2); bdn = 1-ln
gelap = np.array(G['warna'])*{'jubah': (.80, .82, .90), 'kemeja': (.78, .85, .94), 'jaket': (.45, .42, .55)}[JB]; ri = lambda a, b, w=.0010: np.exp(-((a-b)/w)**2)
fl = np.sin(X*70+np.sin(Y*9)*1.6+np.sin(Y*23+X*8)*.6)*ss(1.05, .4 if robe else .85, Y)*.5+np.sin(X*46-Y*30+np.sin(Y*17)*1.1)*.5*ss(1.02, 1.2, Y)*bdn*.6; D = cat(D, gelap, .62*ss(.25, 1.0, fl)*bdn); fl2 = np.sin(XA*92+np.sin(Y*60)*1.6+Y*30); D = cat(D, gelap, .62*ss(.2, 1., fl2)*ln*(.35+.65*np.exp(-((XA-.35)/.08)**2)+.4*ss(.46, .57, XA)))
if JB == 'jaket':
    if GAYA == 'langit': D = np.zeros_like(D)+G['warna']; D = cat(cat(D, (22, 25, 48), .6*ss(.25, 1.0, fl)*bdn), (22, 25, 48), .5*ss(.3, 1., fl2)*ln)
    kg = 0 if GAYA == 'langit' else 1; D = cat(D, (112, 92, 190), kg*.42*ss(.55, .95, np.sin(X*46-Y*30+np.sin(Y*17)*1.1+2.2))*bdn*ss(.95, 1.25, Y)*dp); D = cat(D, (112, 92, 190), kg*.22*ss(.62, .98, np.sin(XA*92+np.sin(Y*60)*1.6+Y*30+2.4))*ln); D = cat(D, (12, 10, 20), .9*ri(X, .004+.013, .0014)*dp*(Y < 1.44)); D = cat(D, (150, 154, 176), .8*ri(X, .004, .0013)*dp*(Y < 1.44)); D = cat(D, (12, 10, 20), .7*ri(Y, HB+.035, .0014)*bdn)
else:
    for x in (-.0155, .0155): D = cat(D, (168, 172, 190), .85*ri(X, x, .0011)*dp*(Y < 1.445)*(Y > yb-.002))
    D = cat(D, (168, 172, 190), .85*ri(Y, yb+.002, .0014)*dp*(XA < .0165)); D = cat(D, (176, 180, 198), .7*ri(XA, .560, .0014)*ln); D = cat(D, (176, 180, 198), .6*ri(Y, HB+.030, .0016)*bdn)
    if POL: # jahitan gelap, tulisan POLIS di belakang, lencana lengan
        D = np.zeros((W, W, 3), 'f4')+G['warna']; D = cat(D, gelap, .55*ss(.25, 1.0, fl)*bdn); D = cat(D, gelap, .55*ss(.2, 1., fl2)*ln*(.35+.65*np.exp(-((XA-.35)/.08)**2)+.4*ss(.46, .57, XA))); jh = np.array(G['warna'])*.55
        for x in (-.0155, .0155): D = cat(D, jh, .8*ri(X, x, .0011)*dp*(Y < 1.445))
        D = cat(D, jh, .7*ri(XA, .560, .0014)*ln)
        from PIL import ImageFont
        def tulis(t, xc, yc, h, warna, bl):
            fo = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(h/(2*1.56)*W)); im = Image.new('L', (W, W)); dr = ImageDraw.Draw(im); cx = (xc/1.40+.5)*W; cy = ((1.56-yc)/1.56*.5+bl*.5)*W; bb = dr.textbbox((0, 0), t, font=fo); q = Image.new('L', (bb[2]-bb[0]+8, bb[3]-bb[1]+8)); ImageDraw.Draw(q).text((4-bb[0], 4-bb[1]), t, font=fo, fill=255); sx = (W/1.40)/(W/(2*1.56)); q = q.resize((int(q.width*sx*.86), q.height), Image.LANCZOS); q = q if bl else q.transpose(Image.FLIP_LEFT_RIGHT); im.paste(q, (int(cx-q.width/2), int(cy-q.height/2))); return np.asarray(im, 'f4')/255
        if TEK: # jalur pantul cahaya, tali abah keselamatan, tulisan di belakang
            def pita(m): return m
            def lap(D, d, b): return cat(cat(D, (206, 236, 52), ss(.021, .0195, d)*b), (232, 236, 242), ss(.0125, .0110, d)*b)
            for y in (1.150, 1.035): D = lap(D, abs(Y-y), bdn > .5)
            D = lap(D, abs(XA-.096), (bdn > .5)*(Y > 1.150)); D = lap(D, abs(XA-.300), ln > .5); D = lap(D, abs(XA-.480), ln > .5)
            for m_ in (dp, ~dp): D = cat(D, (30, 34, 52), ss(.0125, .0110, abs(XA-(.052+(1.45-Y)*.02)))*(bdn > .5)*(Y > .99)*m_); D = cat(D, (30, 34, 52), ss(.0125, .0110, abs(Y-1.245))*(bdn > .5)*(XA < .06)*m_)
            D = cat(D, (255, 255, 255), tulis('TEKNISYEN', 0, 1.335, .030, 0, 1))
        else: D = cat(D, (250, 250, 252), tulis('POLIS', 0, 1.318, .060, 0, 1)); D = cat(D, (232, 178, 62), np.maximum(ri(Y, 1.272, .0022), ri(Y, 1.364, .0022))*(XA < .088)*(1-dp))
        for bl in (0, 1) if not TEK else (): e_ = np.hypot((XA-.262)/.024, (Y-1.392)/.030); m_ = (dp if bl == 0 else ~dp); D = cat(D, (232, 178, 62), ss(1.06, .98, e_)*m_); D = cat(D, (20, 30, 74), ss(.84, .76, e_)*m_); D = cat(D, (232, 178, 62), ss(.36, .28, e_)*m_)
    if GAYA == 'jubah': D = cat(D, (168, 172, 190), .8*np.maximum(np.maximum(ri(X, -.106), ri(X, -.044))*(Y < 1.326)*(Y > 1.244), np.maximum(ri(Y, 1.326), np.maximum(ri(Y, 1.316), ri(Y, 1.244)))*(X < -.044)*(X > -.106))*dp)
tp = P('Tops_01'); tm = tp['material']; IMG[imgOf('Tops_01')] = Image.fromarray(D.clip(0, 255).astype('u1')).resize((1536, 1536), Image.LANCZOS).convert('RGBA'); asal = json.dumps(J['materials'][tm]), json.dumps(MP[tm]); tt = J['materials'][tm]['pbrMetallicRoughness']['baseColorTexture']['index']; MP[tm]['vectorProperties']['_ShadeColor'] = G['bayang']
def bahan(nama, gb, bayang, garis=.6):
    IMG.append(gb.convert('RGBA')); J['images'].append({'name': nama}); J['textures'].append({**{k: v for k, v in J['textures'][tt].items() if k == 'sampler'}, 'source': len(IMG)-1}); x = len(J['textures'])-1; m, q = json.loads(asal[0]), json.loads(asal[1]); m['name'] = q['name'] = nama; m['pbrMetallicRoughness']['baseColorTexture']['index'] = x; q['textureProperties'].update(_MainTex=x, _ShadeTexture=x); q['vectorProperties']['_ShadeColor'] = bayang; q['floatProperties']['_OutlineWidth'] = .075*garis
    if not garis: q['floatProperties']['_OutlineWidthMode'] = 0
    J['materials'].append(m); MP.append(q); return len(J['materials'])-1
mP = bahan('Muslimin_Warna', Image.fromarray(np.repeat(np.repeat(np.array(WN, 'u1')[None], 16, 0), 16, 1)), [.72, .68, .80, 1], .45)
if SBT:
    gy, gx = np.mgrid[0:W, 0:W].astype('f4'); u, v = (gx+.5)/W, (gy+.5)/W; C = np.zeros((W, W, 3), 'f4')+(251, 251, 254)
    if GAYA == 'serban':
        t = v/.8; fz = (u*2-1)*math.pi; rd = np.sin(t*30+abs(fz+.25)*2.2+np.sin(fz*2)*.5)*.62+np.sin(t*50-abs(fz+.25)*1.4+1)*.38; C = cat(C, (176, 180, 204), .55*ss(-.35, -.95, rd)*(t < 1)); C = cat(C, (150, 152, 178), .35*ri(rd, -.86, .05)*(t < .62)); w_ = .012*np.sin(fz+.6)
        for a, b_ in ((.375, .462), (.478, .565)): C = cat(C, (30, 28, 34), ss(a-.004, a+.004, t+w_)*ss(b_+.004, b_-.004, t+w_)*(v < .81))
        C = cat(C, (176, 180, 204), .5*ss(.4, 1, np.sin(u*24+v*20))*(v > .815)); C = cat(C, (120, 122, 148), .5*ss(.05, .0, np.minimum(u, 1-u))*(v > .815)*0)
    elif TEK: C = np.zeros((W, W, 3), 'f4')+((250, 250, 253) if GAYA == 'teknisyen' else (252, 196, 44)); C = cat(C, (30, 74, 190), .95*ss(.075, .070, abs(v-.30))*(ss(.40, .36, abs(u-.5)) < .5)); C = cat(C, (150, 154, 176), .35*ri(v, .035, .010))
    elif POL: C = np.zeros((W, W, 3), 'f4')+(34, 47, 88); C = cat(C, (18, 19, 26), ss(.335, .330, v)); pt = (np.floor(u*52)+np.floor((v-.09)/.105)).astype(int) % 2; C = cat(C, np.where(pt[..., None], np.array([246, 247, 252], 'f4'), np.array([28, 58, 150], 'f4')), (v > .09)*(v < .30)); C = cat(C, (22, 31, 62), .6*ri(v, .60, .008)); C = cat(C, (24, 34, 66), .35*ss(.70, .95, v)*ss(.3, 1, np.sin(u*2*math.pi*8)))
    elif GAYA == 'ridak': C = cat(C, (142, 44, 62), ss(.585, .592, v)); C = cat(C, (104, 28, 46), .5*ss(.35, 1, np.sin(u*2*math.pi*5+1))*(v > .60)); C = cat(C, (184, 206, 232), .55*ss(.5, .0, v)*ss(.62, .80, abs(u-.36)*2)+.35*ri(v, .575, .012)); C = cat(C, (150, 160, 190), .8*ri(v, .578, .004))
    else:
        N = 30; q = 8; cu, cv = u*N*q, v*N*q*.86; i, j = np.floor(cu).astype(int) % q, np.floor(cv).astype(int) % q; hd = np.where((i+j) % 4 < 2, i % 8 < 4, j % 8 < 4); red = np.array([196, 40, 52]); K_ = np.where(hd[...,None], red, [250, 246, 246]).astype('f4'); kk = np.asarray(Image.fromarray(K_.astype('u1')).filter(ImageFilter.GaussianBlur(1.1)), 'f4'); C = kk
        tb_ = v > .875; C = np.where(tb_[...,None], np.array([251, 249, 250], 'f4'), C)
        for a, b_ in ((.878, .886), (.892, .912), (.918, .926), (.985, 1.0)): C = cat(C, red, ss(a-.001, a+.001, v)*ss(b_+.001, b_-.001, v))
        zz = abs(((u*70) % 1)-.5)*2; C = cat(C, red, (abs((v-.936)/.040-zz*.45-.1) < .11)*(v > .93)*(v < .98)); C = cat(C, red, (abs((v-.944)/.040-zz*.45-.1) < .07)*(v > .93)*(v < .98))
        eb = np.exp(-((u-.5)/.010)**2)*(v > .28); C = cat(C, (251, 249, 250), eb*.0)
    kS = bahan('Muslimin_Serban', Image.fromarray(C.clip(0, 255).astype('u1')).resize((1536, 1536) if GAYA in ('kafiyeh', 'jubah') else (1024, 1024), Image.LANCZOS), [.80, .80, .90, 1] if GAYA in ('serban', 'ridak') or TEK else [.62, .64, .80, 1] if POL else [.86, .74, .80, 1], .5)
if GAYA == 'ridak':
    gy, gx = np.mgrid[0:1024, 0:1024].astype('f4')/1024; C = np.zeros((1024, 1024, 3), 'f4')+(24, 146, 142); a = np.sin(gx*2*2*math.pi*5+(gy*2-1)*math.pi*1.7+np.sin((gy*2-1)*math.pi*2)*1.3); C = np.where((gx < .52)[...,None], cat(cat(C, (10, 88, 98), .75*ss(-.1, -.9, a)), (74, 196, 182), .5*ss(.6, 1, a)), cat(cat(C, (10, 88, 98), .6*ss(-.2, -.9, np.sin(gx*60+gy*3))), (74, 196, 182), .4*ss(.7, 1, np.sin(gx*60+gy*3)))); kL = bahan('Muslimin_Selendang', Image.fromarray(C.clip(0, 255).astype('u1')), [.55, .68, .82, 1], .5)
# ---------------- 8. pasang
pr = J['meshes'][1]['primitives']; ip = [i for i, p in enumerate(pr) if p is tp][0]; pr[ip] = primB(uvB(BJU), tm); pr.append(primB(AK, mP))
if GAYA == 'ridak': pr.append(primB(SL, kL))
simpan = (abs(c[:,0]) > LGN-.035) | ((c[:,1] > 1.43) & (abs(c[:,0]) < .14)) | (c[:,1] < .16); A[bp['indices']] = T_[simpan].reshape(-1, 1).astype('<u4'); J['accessors'][bp['indices']]['componentType'] = 5125
if robe: v = A[bd['attributes']['POSITION']]; t = A[bd['indices']].reshape(-1, 3).astype(int); A[bd['indices']] = t[v[t].mean(1)[:,1] < .42].reshape(-1, 1).astype('<u4'); J['accessors'][bd['indices']]['componentType'] = 5125
e = np.asarray(IMG[imgOf('Bottoms_01')], 'f4').copy(); m = e[...,:3].mean(-1, keepdims=True)
if robe: e[...,:3] = np.array(G['warna'])*(.86+.14*np.clip(m/60, 0, 1))
elif GAYA == 'ridak': e[...,:3] = np.array([92, 100, 128])*(.72+.5*np.clip(m/60, 0, 1.4))
elif POL: e[...,:3] = np.array([42, 54, 104] if TEK else [34, 40, 62])*(.80+.35*np.clip(m/60, 0, 1.4))
IMG[imgOf('Bottoms_01')] = Image.fromarray(e.clip(0, 255).astype('u1'))
if robe or POL or GAYA == 'ridak': q = next(v for k, v in matP.items() if 'Bottoms' in k); q['vectorProperties']['_Color'] = [1, 1, 1, 1]; q['vectorProperties']['_ShadeColor'] = [.8, .82, .9, 1]; q['textureProperties'].pop('_SphereAdd', None)
e = np.asarray(IMG[imgOf('Shoes_01')], 'f4').copy(); e[...,:3] = np.array(G['kasut'])*(.55+.9*np.clip(e[...,:3].mean(-1, keepdims=True)/70, 0, 1.2)); IMG[imgOf('Shoes_01')] = Image.fromarray(e.clip(0, 255).astype('u1'))
hm = next(k for k in prim if 'Hair' in k); hp = prim[hm]; e = np.asarray(IMG[imgOf('Hair_00')], 'f4').copy(); m = e[...,:3].mean(-1, keepdims=True); m = m/max(m.max(), 1); e[...,:3] = np.array(G['rambut'])*(.80+.45*m); IMG[imgOf('Hair_00')] = Image.fromarray(e.clip(0, 255).astype('u1')); q = matP[hm]; q['vectorProperties']['_Color'] = [1, 1, 1, 1]; q['vectorProperties']['_ShadeColor'] = [.72, .76, .90, 1] if GAYA == 'langit' else [.70, .62, .72, 1]
nr = next(n for n in J['nodes'] if n.get('mesh') == 2)
if GAYA == 'langit': # rambut dicacakkan ke atas
    v = A[hp['attributes']['POSITION']]; f = np.arctan2(v[:,0], -(v[:,2]-ZC)); dp = np.array([kR(a, min(max(y, 1.45), 1.735)) for a, y in zip(f, v[:,1])]); r = np.hypot(v[:,0], v[:,2]-ZC); o = np.clip(r-dp, 0, .1)+np.clip(v[:,1]-1.752, 0, .1); at = ss(1.60, 1.72, v[:,1]); sp = .5+.5*np.sin(f*9+.6)*np.cos(f*4); v[:,1] += (o*1.5*(.6+sp)+.004)*at; k = 1+(o*2.2*(.4+sp))*ss(1.56, 1.66, v[:,1]); v[:,0] *= k; v[:,2] = (v[:,2]-ZC)*k+ZC; dhi = (abs(f) < 1.0) & (v[:,1] < 1.70); v[dhi,1] += (.045*ss(1.70, 1.60, v[dhi,1])); A[hp['attributes']['POSITION']] = v
else:
    nr['name'] = 'Rambut'; J['meshes'].append({'name': 'Kopiah', 'primitives': [primB(SBT, kS)]+([primB(KEP, mP)] if KEP else [])}); J['nodes'].append({'name': 'Kopiah', 'mesh': len(J['meshes'])-1, 'skin': bn['skin']}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
if PLT: J['meshes'].append({'name': 'Pelitup', 'primitives': [primB(PLT, mP)]}); J['nodes'].append({'name': 'Pelitup', 'mesh': len(J['meshes'])-1, 'skin': bn['skin']}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
for k in MP:
    f_, v_ = k['floatProperties'], k['vectorProperties']
    if 'SKIN' in k['name']: v_['_ShadeColor'] = [.98, .80, .76, 1]; f_['_OutlineWidth'] = f_.get('_OutlineWidth', .08)*.7; v_['_OutlineColor'] = [.42, .22, .20, 1]; k['textureProperties'].pop('_SphereAdd', None)
    if 'Tops' in k['name'] or 'Muslimin' in k['name']: f_['_OutlineColorMode'] = 0; v_['_OutlineColor'] = [.34, .33, .42, 1] if JB != 'jaket' and not POL and 'Warna' not in k['name'] else [.08, .07, .13, 1]; k['textureProperties'].pop('_SphereAdd', None)
J['extensions']['VRM']['meta']['title'] = 'Lelaki '+GAYA
# ---------------- tulis semula, buang data tak terpakai
mp, na, nb, nv, pos = {}, [], [], [], 0
def put(d):
    global pos
    while pos % 4: nb.append(b'\0'); pos += 1
    nv.append({'buffer': 0, 'byteOffset': pos, 'byteLength': len(d)}); nb.append(d); pos += len(d); return len(nv)-1
def ac(i):
    if i not in mp:
        a = {k: v for k, v in J['accessors'][i].items() if k not in ('bufferView', 'byteOffset')}; a['count'] = len(A[i])
        if 'min' in a: a['min'] = A[i].min(0).tolist(); a['max'] = A[i].max(0).tolist()
        a['bufferView'] = put(A[i].tobytes()); na.append(a); mp[i] = len(na)-1
    return mp[i]
for m in J['meshes']:
    for p in m['primitives']:
        p['indices'] = ac(p['indices']); p['attributes'] = {k: ac(v) for k, v in p['attributes'].items()}
        if p.get('targets'): p['targets'] = [{'POSITION': ac(t['POSITION'])} for t in p['targets']]
for s in J['skins']: s['inverseBindMatrices'] = ac(s['inverseBindMatrices'])
for im, I in zip(J['images'], IMG): o = io.BytesIO(); I.save(o, 'WEBP', quality=88, alpha_quality=92, method=6, exact=True); im['bufferView'] = put(o.getvalue()); im['mimeType'] = 'image/webp'
J['accessors'], J['bufferViews'] = na, nv; Db = b''.join(nb); Db += b'\0'*(-len(Db) % 4); J['buffers'] = [{'byteLength': len(Db)}]; js = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); js += b' '*(-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(js)+len(Db))+struct.pack('<I4s', len(js), b'JSON')+js+struct.pack('<I4s', len(Db), b'BIN\0')+Db); print('siap', OUT, (28+len(js)+len(Db))//1024, 'KB', sum(len(k) for k in KIRA), 'segi tiga')
