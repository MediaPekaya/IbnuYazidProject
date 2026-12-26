# Lima watak muslimah asli untuk Genius HQ, dibina dengan Blender (bpy/mathutils) atas model asas CC0 VRoid.
# Guna: python3 muslimah.py aset/putih.vrm aset/muslimah-sakura.vrm sakura
import bpy, json, struct, io, sys, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageFilter, ImageDraw
SRC, OUT, GAYA = sys.argv[-3:]
b = open(SRC, 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20+L]); B = b[28+L:]
NC = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}; DT = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
A = []
for a in J['accessors']:
    q = J['bufferViews'][a['bufferView']]; n = NC[a['type']]
    A.append(np.frombuffer(B, DT[a['componentType']], a['count']*n, q.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1, n).copy())
IMG = []
for im in J['images']:
    q = J['bufferViews'][im['bufferView']]; IMG.append(Image.open(io.BytesIO(B[q['byteOffset']:q['byteOffset']+q['byteLength']])).convert('RGBA'))
prim = {J['materials'][p['material']]['name']: p for m in J['meshes'] for p in m['primitives']}
matP = {m['name']: m for m in J['extensions']['VRM']['materialProperties']}
def P(n): return next(v for k, v in prim.items() if n in k)
def imgOf(n): return J['textures'][J['materials'][P(n)['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def lerp(a, b, t): return a+(b-a)*t
def peta(pr, W, H, pos, nor=None):
    uv = A[pr['attributes']['TEXCOORD_0']]; id = A[pr['indices']].reshape(-1, 3); M = np.full((H, W, 3), np.nan, 'f4')
    for t in id:
        u = uv[t]*[W, H]-.5; lo = np.maximum(np.floor(u.min(0)-1.5), 0).astype(int); hi = np.minimum(np.ceil(u.max(0)+1.5), [W-1, H-1]).astype(int)
        if (hi < lo).any(): continue
        gx, gy = np.meshgrid(np.arange(lo[0], hi[0]+1), np.arange(lo[1], hi[1]+1)); d = (u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(d) < 1e-9: continue
        a = ((u[1,1]-u[2,1])*(gx-u[2,0])+(u[2,0]-u[1,0])*(gy-u[2,1]))/d; c = ((u[2,1]-u[0,1])*(gx-u[2,0])+(u[0,0]-u[2,0])*(gy-u[2,1]))/d; e = 1-a-c
        tol = -1.6/max(1, math.sqrt(abs(d))); m = (a >= tol) & (c >= tol) & (e >= tol); s = M[lo[1]:hi[1]+1, lo[0]:hi[0]+1]; v = a[...,None]*pos[t[0]]+c[...,None]*pos[t[1]]+e[...,None]*pos[t[2]]
        inn = (a >= 0) & (c >= 0) & (e >= 0); m &= inn | np.isnan(s[...,0]); s[m] = v[m]
    return M


GY = {
 'sakura': dict(iris=(96, 46, 36), iris2=(232, 150, 96), senyum=1.1, mata=1.24, pipi=0.62, bibir=(238, 128, 142), kulit=(1., .985, .972), tudung=(240, 158, 188), gelap=(214, 116, 154), serkup=(255, 250, 252), lb=(1.075, 1.290, 1.120), stokin='#ffffff', kasut=(240, 170, 190)),
 'salju': dict(iris=(104, 52, 30), iris2=(244, 170, 90), senyum=1.0, mata=1.21, pipi=0.58, bibir=(234, 130, 136), kulit=(1., .982, .965), tudung=(240, 242, 248), gelap=(196, 202, 218), serkup=(74, 70, 92), lb=(1.045, 1.300, 1.160), stokin='#3a3842', kasut=(70, 62, 70)),
 'puteri': dict(iris=(84, 40, 52), iris2=(226, 138, 140), senyum=0.9, mata=1.18, pipi=0.46, bibir=(224, 104, 122), kulit=(1., .972, .950), tudung=(244, 200, 206), gelap=(222, 160, 172), serkup=(250, 226, 226), lb=(1.235, 1.338, 1.250), stokin='#ffffff', kasut=(240, 206, 208)),
 'biru': dict(iris=(38, 60, 112), iris2=(124, 182, 236), senyum=0, mata=1.2, pipi=0.4, bibir=(224, 112, 124), kulit=(1., .975, .955), tudung=(158, 192, 224), gelap=(112, 152, 196), serkup=(214, 230, 244), lb=(1.215, 1.336, 1.235), stokin='#e8eef8', kasut=(200, 214, 234)),
 'salwani': dict(iris=(34, 58, 118), iris2=(120, 180, 240), senyum=.8, mata=1.16, pipi=.42, bibir=(214, 96, 110), kulit=(1., .970, .945), tudung=(38, 52, 106), gelap=(20, 28, 66), serkup=(30, 34, 66), lb=(.650, 1.045, .620), stokin='#20264a', kasut=(120, 136, 190)),
 'raya': dict(iris=(82, 42, 28), iris2=(222, 144, 82), senyum=1.2, mata=1.23, pipi=0.6, bibir=(236, 116, 122), kulit=(1., .980, .962), tudung=(250, 202, 210), gelap=(232, 164, 178), serkup=(238, 172, 186), lb=(1.050, 1.200, 1.090), stokin='#ffffff', kasut=(250, 248, 250)),
}[GAYA]
# ---------------- 1. muka anime
KIRA = []; fp = P('Face_00_SKIN')
def ubah(v):
    v = v.copy(); x, y = v[:,0], v[:,1]; a = abs(x); m = np.exp(-(((a-.046)/.050)**2+((y-1.481)/.030)**2)**2)
    dy = (y-1.481)*(GY['mata']*1.07-1)-.0040*ss(.050, .090, a)+.0012*ss(.045, .020, a); v[:,1] += dy*m; v[:,0] += np.sign(x)*(a-.046)*.11*m
    v[:,1] += .0042*GY['senyum']*ss(.006, .024, a)*np.exp(-((y-1.421)/.012)**2)*np.exp(-((a-.020)/.014)**2)*(v[:,2] < -.03)
    d = ss(1.440, 1.392, y)*(v[:,2] < -.01); v[:,1] += .0065*d; v[:,0] *= 1+(.040*np.exp(-((y-1.432)/.020)**2)+.20*np.exp(-((y-1.401)/.013)**2))*(v[:,2] < 0)
    return v
F0 = A[fp['attributes']['POSITION']].copy(); selesai = {}
for p in J['meshes'][0]['primitives']:
    i = p['attributes']['POSITION']
    if i not in selesai: selesai[i] = A[i].copy(); A[i] = ubah(A[i]).astype('f4')
    for t in p.get('targets') or []:
        k = t['POSITION']
        if ('t', k) not in selesai: selesai['t', k] = 1; A[k] = (ubah(selesai[i]+A[k])-A[i]).astype('f4')
F = A[fp['attributes']['POSITION']]; TR = A[fp['indices']].reshape(-1, 3).astype(int)
kena = F[TR][...,2].min(1) < .004; TK = TR[kena]; TB = TR[~kena]; A[fp['indices']] = TK.reshape(-1, 1).astype(A[fp['indices']].dtype)  # bahagian belakang di bawah tudung dibuang
def cat(C, col, a): return C+(np.array(col, 'f4')-C)*np.clip(a, 0, 1)[...,None]
W = 1536; M = peta(fp, W, W, F0); fi = imgOf('Face_00_SKIN'); C = np.asarray(IMG[fi].convert('RGB').resize((W, W), Image.LANCZOS), 'f4'); X, Y, Z = [np.nan_to_num(M[...,i], nan=9) for i in range(3)]; XA = abs(X)
kulit = np.array(GY['kulit']); C = C*kulit
C = cat(C, (255, 150, 158), GY['pipi']*.82*np.exp(-(((XA-.056)/.0140)**2+((Y-1.4440)/.0100)**2)))
C = cat(C, (226, 150, 150), .10*np.exp(-(((XA-.050)/.032)**2+((Y-1.5000)/.007)**2)**2))
ks = C[(abs(XA-.016) < .004)*(abs(Y-1.4445) < .004)*(Z < -.05)].mean(0); C = cat(C, ks, .96*np.exp(-((XA/.0075)**2+((Y-1.4470)/.0150)**2)**2)*(Z < -.05)); C = cat(C, (232, 150, 142), .55*np.exp(-(((XA)/.0040)**2+((Y-1.4392)/.0013)**2))*(Z < -.05)); C = cat(C, (255, 246, 240), .75*np.exp(-((XA/.0020)**2+((Y-1.4465)/.0024)**2))*(Z < -.05))
MY = 1.4212; bw = .0128; t = np.clip(XA/bw, 0, 1); atas = MY+.0034*np.power(1-t**1.7, .9)*(1-.22*np.exp(-(XA/.0028)**2)); bawah = MY-.0050*np.power(1-t**2, .9); dlm = (XA < bw)*(Z < -.06)
q = (abs(XA-.012) < .003)*(abs(Y-1.4125) < .003)*(Z < -.05); C = cat(C, C[q].mean(0), .95*np.exp(-((XA/.0060)**2+((Y-1.4135)/.0045)**2)**2)*(Z < -.05))
tp = lambda j: ss(-.0004, .0006, j)
C = cat(C, np.array(GY['bibir'])*.94, .86*dlm*tp(atas-Y)*(Y >= MY)); C = cat(C, np.minimum(np.array(GY['bibir'])*1.08, 255), .84*dlm*tp(Y-bawah)*(Y < MY)); C = cat(C, (255, 214, 210), .55*dlm*np.exp(-((XA/.0052)**2+((Y-MY+.0026)/.0009)**2)))
C = cat(C, (172, 66, 80), .75*(XA < bw*1.02)*(Z < -.06)*np.exp(-((Y-MY-.0006*t**2)/.00045)**2))
IMG[fi] = Image.fromarray(C.clip(0, 255).astype('u1')).convert('RGBA')
bi = imgOf('Body_00_SKIN'); c = np.asarray(IMG[bi], 'f4').copy(); c[...,:3] *= kulit; IMG[bi] = Image.fromarray(c.clip(0, 255).astype('u1'))

gy, gx = np.mgrid[0:512, 0:1024].astype('f4'); I = np.zeros((512, 1024, 4), 'f4'); G1, G2 = np.array(GY['iris'], 'f4'), np.array(GY['iris2'], 'f4')
for cx in (256, 770):
    u, v = (gx-cx)/117, (gy-256)/131; r = np.hypot(u, v); th = np.arctan2(v, u); q = np.zeros((512, 1024, 3), 'f4')+G1; q = cat(q, G2, ss(-.35, .80, v)); q = cat(q, np.minimum(G2*1.10+34, 255), .85*np.exp(-((u/.58)**2+((v-.60)/.30)**2)))
    q = q*(1+.035*np.sin(th*26)*ss(.45, .8, r))[...,None]; q = cat(q, G1*.42, .80*ss(.10, -.75, v)); q = cat(q, G1*.28, .92*ss(.47, .36, np.hypot(u, v*.92+.02))); q = cat(q, G1*.55, .85*ss(.80, .97, r)); q = cat(q, (255, 255, 255), .30*ss(.62, .74, r)*ss(.88, .78, r)*ss(.35, .75, v)); al = ss(1.02, .97, r); I[...,:3] += q*(r < 1.1)[...,None]; I[...,3] += al*255
IMG[imgOf('EyeIris')] = Image.fromarray(I.clip(0, 255).astype('u1')).resize((512, 256), Image.LANCZOS)
H = Image.new('RGBA', (1024, 512), (255, 255, 255, 0)); dr = ImageDraw.Draw(H)
for cx in (256, 770): dr.ellipse([cx-66, 146, cx+6, 230], fill=(255, 255, 255, 255)); dr.ellipse([cx+24, 292, cx+62, 334], fill=(255, 255, 255, 235)); dr.ellipse([cx+34, 180, cx+52, 200], fill=(255, 255, 255, 200))
IMG[imgOf('EyeHighlight')] = H.filter(ImageFilter.GaussianBlur(2)).resize((512, 256), Image.LANCZOS)
for k, w, mf, bl_ in (('FaceBrow', (118, 72, 58), 7, 1.8), ('FaceEyeline', (74, 42, 42), 1, .4), ('FaceEyelash', (66, 36, 38), 1, .5)): e = IMG[imgOf(k)]; a_ = np.asarray((e.getchannel('A').filter(ImageFilter.MaxFilter(mf)) if mf > 1 else e.getchannel('A')).filter(ImageFilter.GaussianBlur(bl_)), 'f4'); o_ = np.zeros(a_.shape+(4,), 'f4'); o_[...,:3] = w; o_[...,3] = a_*(.86 if k == 'FaceBrow' else 1); IMG[imgOf(k)] = Image.fromarray(o_.clip(0, 255).astype('u1'))
e = np.asarray(IMG[imgOf('EyeWhite')], 'f4').copy(); e[...,:3] = 255-(255-e[...,:3])*.35; IMG[imgOf('EyeWhite')] = Image.fromarray(e.clip(0, 255).astype('u1'))
e = np.asarray(IMG[imgOf('FaceMouth')], 'f4').copy(); gl = np.clip(1-e[...,:3].mean(-1)/110, 0, 1); e[...,:3] = cat(e[...,:3], (150, 58, 72), gl); IMG[imgOf('FaceMouth')] = Image.fromarray(e.clip(0, 255).astype('u1'))
# rapatkan bibir supaya tiada garis putih
from collections import Counter
uq = {}; sama = np.array([uq.setdefault(tuple(p), len(uq)) for p in np.round(F0*1e5).astype(int).tolist()]); ct = Counter(); arah = {}
for t3 in TR.tolist():
    for a, b_ in ((0, 1), (1, 2), (2, 0)): k = tuple(sorted((sama[t3[a]], sama[t3[b_]]))); ct[k] += 1; arah[k] = F0[t3][:,1].mean()
tepi = {}
for k, n in ct.items():
    if n == 1:
        for v_ in k: tepi.setdefault(v_, []).append(arah[k])
for i in np.unique(TR):
    if sama[i] in tepi and abs(F0[i,0]) < .024 and abs(F0[i,1]-1.4212) < .006 and F0[i,2] < -.06:
        up = np.mean(tepi[sama[i]]) > F0[i,1]; h_ = 1-(abs(F0[i,0])/.024)**4; F[i,1] += (-.0010 if up else .0009)*h_; F[i,2] += (-.0004 if up else .0002)*h_

# ---------------- 2. badan: hanya tangan dan kaki (berstokin) yang tinggal di bawah baju
bp = P('Body_00_SKIN'); BP = A[bp['attributes']['POSITION']]; T_ = A[bp['indices']].reshape(-1, 3).astype(int); c = BP[T_].mean(1)
LH = T_[(abs(c[:,0]) < .085) & (c[:,1] > 1.28)]; A[bp['indices']] = T_[(abs(c[:,0]) > .505) | (c[:,1] < .50)].reshape(-1, 1).astype('<u4'); J['accessors'][bp['indices']]['componentType'] = 5125
tp_ = P('Tops_01'); fb = BVHTree.FromPolygons(F.tolist(), TK.tolist())
# ---------------- 3. pembina kain: grid -> titik, normal, uv, pemberat tulang
nodeI = {n['name']: i for i, n in enumerate(J['nodes'])}; bn = next(n for n in J['nodes'] if n.get('mesh') == 1); SK = J['skins'][bn['skin']]; jt = SK['joints']; jI = {J['nodes'][n]['name']: k for k, n in enumerate(jt)}
def kain(grid, uv, berat, tutup=False, balik=False):
    R, K = grid.shape[:2]; v = grid.reshape(-1, 3); f = []
    for i in range(R-1):
        for j in range(K-1): a, b_, c_, d = i*K+j, i*K+j+1, (i+1)*K+j+1, (i+1)*K+j; f += [[a, b_, c_], [a, c_, d]]
    f = np.array(f); f = f[:, ::-1] if balik else f
    n = np.zeros_like(v); fn = np.cross(v[f[:,1]]-v[f[:,0]], v[f[:,2]]-v[f[:,0]])
    for k in range(3): np.add.at(n, f[:,k], fn)
    g = n.reshape(R, K, 3)
    if tutup: s_ = g[:,0]+g[:,-1]; g[:,0] = s_; g[:,-1] = s_
    n = g.reshape(-1, 3); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9
    ok = np.linalg.norm(fn, axis=1) > 1e-12; f = f[ok]; J4 = np.zeros((len(v), 4), '<u2'); W4 = np.zeros((len(v), 4), 'f4')
    for i, p in enumerate(v):
        b4 = sorted(((w, jI[k]) for k, w in berat(p, i//K, i % K).items() if w > 1e-3), reverse=True)[:4]; s_ = sum(w for w, _ in b4)
        for k, (w, j) in enumerate(b4): J4[i,k] = j; W4[i,k] = w/s_
    return v, n, uv.reshape(-1, 2), J4, W4, f
def baru(arr, ct, ty, mm=False):
    A.append(arr); a = {'componentType': ct, 'count': len(arr), 'type': ty}
    if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    J['accessors'].append(a); return len(A)-1
def primB(L_, mat):
    V, N, U, JJ, WW, FF, o = [], [], [], [], [], [], 0
    for v, n, u, j, w, f in L_: V.append(v); N.append(n); U.append(u); JJ.append(j); WW.append(w); FF.append(f+o); o += len(v)
    V, N, U, JJ, WW, FF = map(np.concatenate, (V, N, U, JJ, WW, FF)); KIRA.append(FF)
    return {'mode': 4, 'material': mat, 'indices': baru(FF.astype('<u4').reshape(-1, 1), 5125, 'SCALAR'), 'attributes': {'POSITION': baru(V.astype('<f4'), 5126, 'VEC3', True), 'NORMAL': baru(N.astype('<f4'), 5126, 'VEC3'), 'TEXCOORD_0': baru(U.astype('<f4'), 5126, 'VEC2'), 'JOINTS_0': baru(JJ, 5123, 'VEC4'), 'WEIGHTS_0': baru(WW.astype('<f4'), 5126, 'VEC4')}}
def licin(x, X, Y):  # interpolasi kubik monoton (PCHIP)
    X, Y = np.asarray(X, 'f8'), np.asarray(Y, 'f8'); h = np.diff(X); d = np.diff(Y)/h; m = np.zeros(len(X)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(X)-1): m[i] = 0 if d[i-1]*d[i] <= 0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
    k = np.clip(np.searchsorted(X, x)-1, 0, len(X)-2); t = np.clip((x-X[k])/h[k], 0, 1); return (2*t**3-3*t**2+1)*Y[k]+(t**3-2*t**2+t)*h[k]*m[k]+(-2*t**3+3*t**2)*Y[k+1]+(t**3-t**2)*h[k]*m[k+1]
def jejari(tb, y, phi):  # keratan rentas: sisi, depan, belakang
    y_ = np.array([r[0] for r in tb])[::-1]; q = [licin(y, y_, np.array([r[k] for r in tb])[::-1]) for k in (1, 2, 3)]; c, s = np.cos(phi), np.sin(phi); fz = np.where(c > 0, q[1], q[2]); return s*q[0], -c*fz
def beratBadan(p, ayun=0):
    x, y, z = p; w = {}; cu, cl = ss(1.13, 1.22, y), ss(1.00, 1.09, y); hp = ss(.93, 1.0, y)
    w['J_Bip_C_UpperChest'] = cu; w['J_Bip_C_Chest'] = (1-cu)*cl; w['J_Bip_C_Spine'] = (1-cl)*hp*(1-cu); r = (1-hp); k = ss(.93, .76, y); w['J_Bip_C_Hips'] = r*(1-k); r *= k
    s_ = ss(-.11, .11, x); lo = ss(.62, .47, y)
    for sd, q in (('L', 1-s_), ('R', s_)): w[f'J_Bip_{sd}_UpperLeg'] = r*q*(1-lo); w[f'J_Bip_{sd}_LowerLeg'] = r*q*lo
    return w


R4 = lambda p, i, j: {'J_Bip_C_Head': 1}
# ---------------- 4. baju: tiub kain, corak dilukis dalam ukuran meter
DUA = GAYA in ('sakura', 'salju'); LEBAR = GAYA in ('puteri', 'biru', 'raya'); SAL = GAYA == 'salwani'
AT = [(1.392, .050, .046, .056), (1.386, .060, .053, .062), (1.372, .080, .066, .074), (1.340, .118, .086, .090), (1.300, .146, .112, .106), (1.210, .152, .150, .112), (1.120, .150, .146, .112), (1.020, .150, .138, .118)]
if DUA: BH = [dict(tb=AT+[(.930, .172, .150, .142), (.800, .196, .172, .168)], y=(1.392, .800), R=34, v=(.002, .398), k=lambda y: .012+.030*ss(1.0, .85, y)), dict(tb=[(1.020, .140, .126, .108), (.920, .164, .140, .134), (.780, .192, .162, .164), (.500, .222, .188, .194), (.075, .256, .222, .226)], y=(1.000, .075), R=44, v=(.402, .798), k=lambda y: .058*ss(1.0, .5, y))]
else: BH = [dict(tb=AT+[(.930, .172, .148, .140), (.780, .200, .170, .172), (.500, .236, .200, .206), (.075, .286, .250, .262)], y=(1.392, .075), R=76, v=(.002, .798), k=lambda y: .008+.062*ss(.98, .45, y))]
N_ = 81; ph = np.linspace(-math.pi, math.pi, N_); LP = (lambda p: np.sin(p*22)*.62+np.sin(p*11+.6)*.38) if DUA else (lambda p: np.sin(p*8+.6)*.5+np.sin(p*13+2.1)*.32+np.sin(p*21+.3)*.18)
bb = BVHTree.FromPolygons(BP.tolist(), T_.tolist()); B_ = []
for h_ in BH:
    ys_ = np.linspace(*h_['y'], h_['R']); g = np.zeros((h_['R'], N_, 3)); U = np.zeros((h_['R'], N_, 2)); ke = LP if h_ is BH[-1] else (lambda p: np.sin(p*7+.4)*.6+np.sin(p*12+1)*.4)
    for i, y in enumerate(ys_):
        t_ = i/(h_['R']-1); x, z = jejari(h_['tb'], np.full(N_, y), ph); k = 1+ke(ph)*h_['k'](y); g[i] = np.stack([x*k, np.full(N_, y), z*k+.004], 1); U[i] = np.stack([ph/(2*math.pi)+.5, np.full(N_, h_['v'][0]+(h_['v'][1]-h_['v'][0])*t_)], 1)
        for j in range(N_):
            p = g[i,j]
            if y < .97 or abs(p[0]) > .125: continue
            h = bb.ray_cast(Vector((0, y, 0)), Vector((p[0], 0, p[2])).normalized(), .4)
            if h[0]: q = max(1, (math.hypot(h[0][0], h[0][2])+.012)/math.hypot(p[0], p[2])); g[i,j] *= [q, 1, q]
    g[:,-1] = g[:,0]; B_.append(kain(g, U, lambda p, i, j: beratBadan(p), True))
def bl(p, i=0, j=0):
    S = 'L' if p[0] < 0 else 'R'; x = abs(p[0]); u = ss(.085, .150, x); l_ = ss(.285, .370, x); return {f'J_Bip_{S}_Shoulder': 1-u, f'J_Bip_{S}_UpperArm': u*(1-l_), f'J_Bip_{S}_LowerArm': u*l_}
def lengan(B_, LEBAR, lebih=0, hj_=.540):
  for sd in (-1, 1):
    R, K = 42, 27; xs = np.linspace(.085, hj_, R); g = np.zeros((R, K, 3)); U = np.zeros((R, K, 2)); a = np.linspace(0, 2*math.pi, K)
    for i, x in enumerate(xs):
        cy = np.interp(x, [.085, .12, .327, .542], [1.300, 1.306, 1.297, 1.297]); cz = np.interp(x, [.1, .327, .542], [.006, .004, -.014]); r = np.interp(x, [.085, .13, .22, .327, .44, .49, .540], [.060, .062, .060, .056, .054, .056, .043])
        if LEBAR: r = np.interp(x, [.085, .13, .22, .327, .44, .54], [.060, .062, .060, .058, .062, .068])+lebih
        kd = 1+.045*np.sin(x*95+np.sin(a*2)*1.6)*ss(.12, .2, x)*ss(.54, .47, x)*(.6+.4*np.cos(a-1)); bk = (.115*ss(.27, .54, x)**1.3 if LEBAR else 0)*ss(-.2, 1, np.sin(a)); g[i] = np.stack([np.full(K, x*sd), cy+np.cos(a)*r*kd*(1-.25*bk/.115 if LEBAR else 1), cz+np.sin(a)*r*kd+bk], 1); U[i] = np.stack([a/(2*math.pi), np.full(K, .802+.196*i/(R-1))], 1)
    B_.append(kain(g, U, bl, True, balik=sd > 0))
lengan(B_, LEBAR)
AB_ = []; gA = lambda y: float(np.interp(y, [.08, .55, 1.0, 1.22, 1.38], [.50, .40, .30, .30, .46]))  # abaya terbuka di tengah: separuh bukaan (rad)
if SAL:
    bv0 = BVHTree.FromPolygons(B_[0][0].tolist(), B_[0][5].tolist()); R, K = 78, 79; g = np.zeros((R, K, 3)); U = np.zeros((R, K, 2)); tt = np.concatenate([[0], np.linspace(0, 1, K-2), [1]]); YA = np.linspace(1.388, .088, R)
    for i, y in enumerate(YA):
        f0 = gA(y); fs = f0+(2*math.pi-2*f0)*tt
        for j, f in enumerate(fs):
            d = np.array([math.sin(f), 0, -math.cos(f)]); h = bv0.ray_cast(Vector(np.array([0, max(y, .09), .004])+d*.6), Vector(-d), .6); r = .6-h[3] if h[0] else .1; o = .013+.016*ss(1.0, .3, y); o *= 0 if j in (0, K-1) else 1; r += o+(.001 if j in (0, K-1) else 0)
            g[i,j] = [d[0]*r, y, .004+d[2]*r]; fm = f if f <= math.pi else f-2*math.pi; U[i,j] = [f/(2*math.pi) if f <= math.pi else f/(2*math.pi), .002+.796*(i/(R-1))]
    AB_.append(kain(g, U, lambda p, i, j: beratBadan(p), False, balik=False)); lengan(AB_, True, .011, .512)

# ---------------- 5. tudung
KP = [(1.6740, .002, .002, .002), (1.6700, .036, .034, .040), (1.6550, .068, .062, .076), (1.6300, .094, .086, .102), (1.6000, .110, .101, .116), (1.5650, .1195, .1090, .1220), (1.5200, .1230, .1130, .1200), (1.4750, .1185, .1130, .1120), (1.4350, .1135, .1110, .1050), (1.4000, .1130, .1110, .1000), (1.3720, .1230, .1130, .1010)]
YT, YB, YC = 1.5580, 1.3985, 1.4850
def tepiMuka(y):
    u = (y-YC)/((YT-YC) if y > YC else (YC-YB)); x = .0845*max(0, 1-abs(u)**2.1)**.5 if y > YC else .0845*max(0, 1-abs(u)**2.15)**.52
    for _ in range(60):
        h = fb.ray_cast(Vector((x, y, -.4)), Vector((0, 0, 1)), .39)
        if h[0]: return x, h[0][2]
        x *= .985
    return 0, -.088
ys = np.concatenate([np.linspace(1.6740, YT+.0006, 18), YC+(YT-YC)*np.cos(np.linspace(.045, math.pi/2, 17)), YC-(YC-YB)*np.sin(np.linspace(.08, math.pi/2-.045, 17)), np.linspace(YB-.0006, 1.3720, 5)])
_y = np.linspace(YB, YT, 121); _e = np.array([tepiMuka(y) for y in _y]); _e[0], _e[-1] = (0, _e[1,1]), (0, _e[-2,1])
def lembut(q, n, tetap):
    for _ in range(n):
        r = np.pad(q, 1, 'edge'); q2 = (r[:-2]+2*r[1:-1]+r[2:])/4
        if tetap: q2[0], q2[-1] = q[0], q[-1]
        q = q2
    return q
_x, _z = lembut(_e[:,0], 26, True), lembut(_e[:,1], 90, False)
_x, _z = lembut(_e[:,0], 5, True), lembut(_e[:,1], 90, False)
tepiMuka = lambda y: (float(np.interp(y, _y, _x)), float(np.interp(y, _y, _z)))
HK = 36; uu = np.linspace(0, 1, HK)**1.3; zc = .006; DR = 46 if SAL else 30; sisi = []
SU = np.radians(70)
def matL(S):
    sg = -1 if S == 'L' else 1; a = -sg*SU; c_, s_ = math.cos(a), math.sin(a); o = np.array([sg*.108, 1.307, .006]); R_ = np.array([[c_, -s_, 0], [s_, c_, 0], [0, 0, 1]]); M4 = np.eye(4); M4[:3,:3] = R_; M4[:3,3] = o-R_@o; return M4
nm_ = {k: n for n, k in jI.items()}; MJ = np.stack([matL('L' if '_L_' in nm_[k] else 'R') if any(t in nm_[k] for t in ('UpperArm', 'LowerArm')) else np.eye(4) for k in range(len(jt))])
def gaul(v, jj, w): M4 = np.einsum('ij,ijkl->ikl', w, MJ[jj]); return M4
_v, _f, _o = [], [], 0; TG = []
if SAL:  # isi padu tangan: tudung labuh terletak di atas tangan, tidak ditembusi
    for sd in (-1, 1): xh = np.linspace(.500, .720, 12); ah = np.linspace(0, 2*math.pi, 17); rh = np.interp(xh, [.500, .56, .66, .705], [.050, .056, .048, .012]); gh = np.stack([np.repeat((xh*sd)[:,None], 17, 1), 1.292+np.cos(ah)[None]*rh[:,None], -.060+np.sin(ah)[None]*rh[:,None]*2.1], -1); TG.append(kain(gh, np.zeros((12, 17, 2)), bl, True, balik=sd > 0))
for b in B_+AB_+TG: M4 = gaul(b[0], b[3], b[4]); _v.append(np.einsum('ikl,il->ik', M4[:,:3,:3], b[0])+M4[:,:3,3]); _f.append(b[5]+_o); _o += len(b[0])
_v = np.concatenate(_v); _f = np.concatenate(_f); bjn = np.cross(_v[_f[:,1]]-_v[_f[:,0]], _v[_f[:,2]]-_v[_f[:,0]]); bjn /= np.linalg.norm(bjn, axis=1, keepdims=True)+1e-9; bj = BVHTree.FromPolygons(_v.tolist(), _f.tolist())
# anjakan tepi muka: ikut jarak ke garis bukaan supaya licin
yy_ = np.linspace(YB, YT, 160); et = np.array([(x, y, z) for y in yy_ for x, z in [tepiMuka(y)]]); pe_ = np.arctan2(et[:,0], -(et[:,2]-zc)); ex_, ez_ = jejari(KP, yy_, pe_); en = np.stack([ex_, yy_, ez_+zc], 1); dl = et-en-np.stack([-.0035*np.sin(pe_), 0*pe_, .0045*np.cos(pe_)], 1)*[1, 0, 1]
en = np.concatenate([en, en*[-1, 1, 1]]); dl = np.concatenate([dl, dl*[-1, 1, 1]])
def anjak(P_):
    d2_ = ((P_[:,None]-en[None])**2).sum(-1); w = np.exp(-(d2_-d2_.min(1, keepdims=True))/(2*.010**2)); return (w[...,None]*dl[None]).sum(1)/w.sum(1)[:,None]*np.exp(-(np.sqrt(d2_.min(1))/.042)**1.4)[:,None]
CP = [(1.3720, .1240, .1130, .1020), (1.3640, .1400, .1190, .1070), (1.3440, .1760, .1340, .1160), (1.3000, .2160, .1530, .1290), (1.2300, .2440, .1760, .1440), (1.1300, .2700, .1840, .1540), (1.0000, .2860, .1900, .1640)]
def bt(p, i, j):
    x, y, z = p; a = abs(x); S = 'L' if x < 0 else 'R'
    if i < len(ys): h = ss(1.385, 1.415, y); return {'J_Bip_C_Head': h, 'J_Bip_C_Neck': 1-h}
    t = (i-len(ys)+1)/DR; n = ss(.22, .01, t); u = .70*ss(.125, .215, a); r = 1-n; lw = ss(1.12, .98, y); u *= 1-.5*lw; return {'J_Bip_C_Neck': n, 'J_Bip_C_UpperChest': r*(1-u)*(1-lw), 'J_Bip_C_Hips': r*(1-u)*lw, f'J_Bip_{S}_UpperArm': r*u}
CPL = CP+[(.8200, .3000, .2100, .1860), (.6000, .3060, .2260, .2060)]
def btL(p, i, j):  # khimar labuh: atas ikut bahu, bawah ikut kain baju supaya terletak di riba bila duduk
    x, y, z = p; a = abs(x); S = 'L' if x < 0 else 'R'
    if i < len(ys): h = ss(1.385, 1.415, y); return {'J_Bip_C_Head': h, 'J_Bip_C_Neck': 1-h}
    n = ss(1.300, 1.368, y); lw = ss(1.12, .97, y); u = .70*ss(.125, .215, a)*(1-.5*lw)*ss(.80, .95, y); r = 1-n; w = {'J_Bip_C_Neck': n, 'J_Bip_C_UpperChest': r*(1-u)*(1-lw), f'J_Bip_{S}_UpperArm': r*u}
    for k, q in beratBadan(p).items(): w[k] = w.get(k, 0)+r*(1-u)*lw*q
    return w
b0 = int(np.argmax(ys <= YB)); n0 = len(ys)
sisi0 = []
def binaTudung(lb, jl=.013, bs=1.0, labuh=False):
    sisi = []; CP_ = CPL if labuh else CP
    for sd in (1, -1):
        G = np.zeros((n0+DR, HK+1, 3))
        for i, y in enumerate(ys):
            dl_ = YB < y < YT; xe, ze = tepiMuka(y) if dl_ else (0, 0); pe = math.atan2(xe, -(ze-zc)) if dl_ else 0
            phi = pe+(math.pi-pe)*uu; x, z = jejari(KP, np.full(HK, y), phi); x, z = x*bs, z*bs; P_ = np.stack([x, np.full(HK, y), z+zc], 1); P_ = P_+anjak(P_); lp = 1+.012*np.sin(phi*5+y*70)*ss(.4, 1.2, phi-pe)*ss(1.66, 1.6, y); P_[:,0] *= lp; P_[:,2] = (P_[:,2]-zc)*lp+zc
            for k in range(1 if dl_ else 0, HK):
                if P_[k,2] < .0 and 1.388 < y < 1.61:
                    h = fb.ray_cast(Vector((P_[k,0], y, -.4)), Vector((0, 0, 1)), .39)
                    if h[0] and P_[k,2] > h[0][2]-.0045: P_[k,2] = h[0][2]-.0045
            G[i,1:] = P_; G[i,0] = [xe*.955, y+.0035*(YC-y)/.09, ze+.0015] if dl_ else P_[0]
        phi = math.pi*uu; fs = phi*sd; c, s_ = np.cos(phi), np.sin(phi); d2 = np.stack([s_, 0*s_, -c], 1); w_ = abs(c)**.8; hj = np.where(c > 0, lb[1]+(lb[0]-lb[1])*w_, lb[1]+(lb[2]-lb[1])*w_)+.030*np.sin(fs)*ss(0, .6, c)
        if labuh: tp = np.where(c > 0, (1-np.minimum(phi, math.pi/2)/(math.pi/2))**2.5, abs(c)**1.5); hj = lb[1]+np.where(c > 0, lb[0]-lb[1], lb[2]-lb[1])*tp+.012*np.sin(fs)*ss(0, .5, c); hj[1:-1] = (hj[:-2]+2*hj[1:-1]+hj[2:])/4
        for k in range(DR):
            t = (k+1)/DR; y = 1.372+(hj-1.372)*(t**1.1); x, z = jejari(CP_, y, phi); x = x*np.maximum(s_, 1e-6)**(-.38*ss(.02, .25, t)); ck = np.sign(c)*abs(c)**.72; z = np.where(c > 0, z*ck/np.where(abs(c) > 1e-6, c, 1), z)
            lp = (np.sin(fs*8+.5+t*1.4)*.55+np.sin(fs*13+1.7)*.45)*.0085*ss(.3, .95, t)+(np.sin(t*21+c*1.6+np.sin(fs)*3.4)*.0078+np.sin(t*34+1+np.sin(fs)*2.4)*.0030)*ss(.0, .08, t)*ss(.95, .45, t)*ss(-.1, .5, c)
            if labuh: lp = (np.sin(fs*7+.6+t*.7)*.5+np.sin(fs*12+1.9-t)*.35+np.sin(fs*19+.4)*.15)*(.005*ss(.12, .4, t)+.017*ss(.35, 1, t))+(np.sin(t*30+abs(phi)*3.2+np.sin(fs)*1.2)*.0034)*ss(.02, .10, t)*ss(.42, .22, t)*ss(-.1, .4, c)
            G[n0+k,1:] = np.stack([x, y, z+zc], 1)+d2*lp[:,None]
        for _ in range(10): Q = G[b0+1:n0+3,2:-1]; Q += .5*((G[b0:n0+2,2:-1]+G[b0+2:n0+4,2:-1]+G[b0+1:n0+3,1:-2]+G[b0+1:n0+3,3:])/4-Q); G[b0+1:n0+3,1] = G[b0+1:n0+3,2]*[0, 1, 1]
        G[b0:n0,0] = G[b0:n0,1]
        t0 = int(np.argmax(ys < YT))
        for _ in range(8): Q = G[t0-6:t0+1,2:-1]; Q += .5*((G[t0-7:t0,2:-1]+G[t0-5:t0+2,2:-1]+G[t0-6:t0+1,1:-2]+G[t0-6:t0+1,3:])/4-Q); G[t0-6:t0,1] = G[t0-6:t0,2]*[0, 1, 1]
        G[t0-6:t0,0] = G[t0-6:t0,1]
        for ul in range(3):
            for i in range(n0+1, len(G)):
                for k in range(1, HK+1):
                    p = G[i,k]; k_ = 1.6*ss(1.255, 1.345, p[1]); n_ = np.array([s_[k-1], k_, -c[k-1]]); n_ /= np.linalg.norm(n_); h = bj.ray_cast(Vector(p+n_*.30), Vector(-n_), .3+jl)
                    if h[0]: G[i,k] = np.array(h[0])+n_*jl
            for _ in range(3 if ul == 0 else 1): Q = G[n0+1:-1,2:-1]; Q += .35*((G[n0:-2,2:-1]+G[n0+2:,2:-1]+G[n0+1:-1,1:-2]+G[n0+1:-1,3:])/4-Q)
            G[n0:,HK,0] = 0; G[n0:,1,0] = 0
        G[...,0] *= sd; sisi.append(G)
    a, b_ = sisi
    for k in (1, HK): r = np.arange(len(a)) >= b0-0 if k == 1 else np.ones(len(a), bool); m = (a[r,k]+b_[r,k])/2; m[:,0] = 0; a[r,k] = m; b_[r,k] = m
    for q in sisi: q[b0:,0] = q[b0:,1]
    L_ = []
    for G, sd in zip(sisi, (1, -1)):
        R, K = G.shape[:2]; U = np.zeros((R, K, 2)); U[...,1] = np.concatenate([np.linspace(.01, .50, n0), np.linspace(.51, .985, DR)])[:,None]; U[...,0] = .5+sd*np.concatenate([[.004], .02+.47*uu]); L_.append(kain(G, U, btL if labuh else bt, False, balik=sd < 0))
    a, b_ = [l[1].reshape(n0+DR, HK+1, 3) for l in L_]
    for k in (1, HK):
        r = np.ones(len(a), bool)
        if k == 1: r[:n0] = (ys >= YT) | (ys <= YB)
        m = a[r,k]+b_[r,k]; m /= np.linalg.norm(m, axis=1, keepdims=True)+1e-9; a[r,k] = m; b_[r,k] = m
    return L_
L_ = binaTudung(GY['lb'], .019 if SAL else .013, labuh=SAL)
TS = [l[0].copy() for l in L_]; hs = BVHTree.FromPolygons(np.concatenate(TS).tolist(), np.concatenate([L_[0][5], L_[1][5]+len(TS[0])]).tolist())  # keadaan santai
def pulang(q): M4 = np.linalg.inv(gaul(q[0], q[3], q[4])); q[1][:] = np.einsum('ikl,il->ik', M4[:,:3,:3], q[1]); q[1][:] /= np.linalg.norm(q[1], axis=1, keepdims=True)+1e-9; q[0][:] = np.einsum('ikl,il->ik', M4[:,:3,:3], q[0])+M4[:,:3,3]; return q
for q in L_: pulang(q)
TL = [pulang(q) for q in binaTudung((.840, .960, .860), .026, 1.02)]  # telekung labuh: bahagian atas
_n, _k = 34, 61; _g = np.zeros((_n, _k, 3)); _U = np.zeros((_n, _k, 2)); _p = np.linspace(-math.pi, math.pi, _k)
for _i, _y in enumerate(np.linspace(1.03, .045, _n)): _x2, _z2 = jejari(BH[-1]['tb'], np.full(_k, max(_y, .0751)), _p); _f = 1.115+.040*ss(1.0, .4, _y)*(np.sin(_p*9+.4)*.6+np.sin(_p*14+1)*.4); _g[_i] = np.stack([_x2*_f, np.full(_k, _y), _z2*_f+.004], 1); _U[_i] = np.stack([_p/(2*math.pi)+.5, np.full(_k, .52+.46*_i/(_n-1))], 1)
_g[:,-1] = _g[:,0]; TL.append(kain(_g, _U, lambda p, i, j: beratBadan(p), True))

# ---------------- 6. aksesori
WN = [(232, 188, 104), (255, 226, 150), (206, 214, 228), (255, 255, 255), (244, 120, 160), (96, 160, 226), (178, 52, 66), (166, 92, 52), (104, 56, 36), (34, 46, 96), (248, 196, 206), (150, 190, 226), (250, 240, 232), (128, 34, 48), (222, 236, 250), (252, 224, 228)]
AK = []; AKT = []; KR = lambda p, i, j: {'J_Bip_C_Neck': .3, 'J_Bip_C_UpperChest': .7}; kt = lambda b: AKT if DUA or b is R4 or b is KR else AK; uw = lambda g, w: np.full(g.shape[:2]+(2,), .5)*[(w+.5)/8, 1]
def bola(c, r, w, bt_=R4, n=8, s=(1, 1, 1)): a, e = np.meshgrid(np.linspace(0, 2*math.pi, n+1), np.linspace(0, math.pi, n//2+1)); g = np.stack([c[0]+np.sin(e)*np.cos(a)*r*s[0], c[1]+np.cos(e)*r*s[1], c[2]+np.sin(e)*np.sin(a)*r*s[2]], -1); kt(bt_).append(kain(g, uw(g, w), bt_, True, balik=True))
def tiub(pt, r, w, bt_=R4, K=6):
    pt = np.array(pt, 'f8'); t = np.gradient(pt, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)+1e-9; n = np.cross(t, [0, 1, .013]); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9; b = np.cross(t, n); a = np.linspace(0, 2*math.pi, K+1); g = pt[:,None]+(n[:,None]*np.cos(a)[None,:,None]+b[:,None]*np.sin(a)[None,:,None])*r; kt(bt_).append(kain(g, uw(g, w), bt_, True))
def kotak(c, h, w, bt_, e=.35, yaw=0, n=16):
    a, q = np.meshgrid(np.linspace(-math.pi, math.pi, n+1), np.linspace(-math.pi/2, math.pi/2, n//2+1)); f = lambda x, p: np.sign(x)*abs(x)**p; x = f(np.cos(q), e)*f(np.cos(a), e)*h[0]; y = f(np.sin(q), e)*h[1]; z = f(np.cos(q), e)*f(np.sin(a), e)*h[2]; g = np.stack([c[0]+x*math.cos(yaw)+z*math.sin(yaw), c[1]+y, c[2]-x*math.sin(yaw)+z*math.cos(yaw)], -1); kt(bt_).append(kain(g, uw(g, w), bt_, True, balik=False))
def diTudung(f, y, off=.004): d = np.array([math.sin(f), 0, -math.cos(f)]); h = hs.ray_cast(Vector(np.array([0, y, zc])+d*.45), Vector(-d), .45); return np.array(h[0])+d*off if h[0] else np.array([0, y, zc])+d*.12
bdv = BVHTree.FromPolygons(np.concatenate([b[0] for b in B_[:len(BH)]]).tolist(), np.concatenate([B_[i][5]+(len(B_[0][0]) if i else 0) for i in range(len(BH))]).tolist())
def diBaju(f, y, off=.006): d = np.array([math.sin(f), 0, -math.cos(f)]); h = bdv.ray_cast(Vector(np.array([0, y, 0])+d*.6), Vector(-d), .6); return np.array(h[0])+d*off
bB = lambda p, i=0, j=0: beratBadan(p)
if DUA:  # beg galas silang
    w, wg = (6, 13) if GAYA == 'sakura' else (7, 8); hu = [-.55, 1.0] ; M = 40; sg = 1
    for lap in (0, 1):  # depan dan belakang
        pt, sr = [], []
        for t in np.linspace(0, 1, M):
            f = (-.62+2.15*t) if lap == 0 else (-.62-(2*math.pi-2.15)*t); y = 1.345-(1.345-.945)*(t**.85 if lap == 0 else t**.9); d = np.array([math.sin(f), 0, -math.cos(f)]); q = diBaju(f, max(y, .8), .010); h = hs.ray_cast(Vector(q+d*.3), Vector(-d), .32) if y > 1.0 else (None,); pt.append(q)
        pt = np.array(pt); 
        for _ in range(3): pt[1:-1] = (pt[:-2]+2*pt[1:-1]+pt[2:])/4
        tg = np.gradient(pt, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); o_ = pt*[1, 0, 1]; o_ /= np.linalg.norm(o_, axis=1, keepdims=True); sp = np.cross(tg, o_); g = np.stack([pt-sp*.011, pt-sp*.010+o_*.003, pt+sp*.010+o_*.003, pt+sp*.011], 1); AKT.append(kain(g, uw(g, w), bB, False))
    f = 1.53; c = diBaju(f, .86, .034); hp = lambda p, i=0, j=0: {'J_Bip_C_Hips': 1}; kotak(c, (.082, .062, .030), w, hp, .30, -f); kotak(c+np.array([math.sin(f), 0, -math.cos(f)])*.010+[0, .020, 0], (.084, .044, .026), wg if GAYA == 'salju' else w, hp, .30, -f)
    bola(c+np.array([math.sin(f), 0, -math.cos(f)])*.038+[0, -.012, 0], .010, 0 if GAYA == 'salju' else 2, hp); 
    for q in (-.078, .078): bola(c+np.array([math.cos(f), 0, math.sin(f)])*q+[0, .062, 0], .009, 0 if GAYA == 'salju' else 2, hp)
if GAYA in ('puteri', 'biru'):
    m1_, m2_, pm = (0, 1, 4) if GAYA == 'puteri' else (2, 3, 5)
    lg = lambda f: 1.603+.010*math.cos(f); fs = np.linspace(-math.pi, math.pi, 61); tiub([diTudung(f, lg(f)) for f in fs], .0026, m1_); tiub([diTudung(f, lg(f)+.012, .006) for f in fs], .0016, m2_)
    n = 13
    for k in range(n):  # puncak mahkota
        f = (k-(n-1)/2)/((n-1)/2)*1.75; hh = (.030+.038*math.exp(-(f/.75)**2))*(1 if k % 2 == 0 else .68); w_ = .125; A0, A1, tp3 = diTudung(f-w_, lg(f)+.010, .006), diTudung(f+w_, lg(f)+.010, .006), diTudung(f, lg(f)+.012, .008); pk = tp3+[0, hh, 0]
        for q in (A0, A1): tiub([q*(1-t)+pk*t+(tp3-(A0+A1)/2)*math.sin(t*math.pi)*1.0+(q-tp3)*[1, 0, 1]*math.sin(t*math.pi)*.45 for t in np.linspace(0, 1, 9)], .0015, m1_, K=5)
        bola(pk, .0048 if k % 2 == 0 else .0036, pm if k % 2 == 0 else 3); bola(tp3+[0, hh*.42, 0], .0052, 3 if k % 2 == 0 else pm, s=(.8, 1.3, .6)); bola(diTudung(f, lg(f)+.004, .007), .0038, 12)
    # rantai dahi dan permata
    for sg in (-1, 1): 
        for dp in (.020, .033): tiub([diTudung(sg*(1.15*t+.02), 1.596-dp*math.sin((1-t)*math.pi/2)**.8-.010*math.sin(t*math.pi), .0045) for t in np.linspace(0, 1, 16)], .0011, m1_, K=5)
        for t in (.25, .5, .75): bola(diTudung(sg*1.15*t, 1.596-.020*math.sin((1-t)*math.pi/2)**.8-.010*math.sin(t*math.pi), .006), .0030, 12)
        for t in np.linspace(0, 1, 7): bola(diTudung(sg*1.32, 1.585-.115*t, .006), .0026 if t < 1 else .0052, 12 if t < 1 else pm)
    bola(diTudung(0, 1.572, .007), .0062, pm, s=(.8, 1.35, .5)); bola(diTudung(0, 1.586, .007), .0036, 12)
if GAYA in ('puteri', 'biru'):
    # bulu lembut di bahu
    rg = np.random.default_rng(3); wb = (10, 15) if GAYA == 'puteri' else (11, 14)
    for sg in (-1, 1):
        for k in range(110):
            a_ = rg.uniform(-1.9, 1.9); x = rg.uniform(.120, .188); r = .068; b = np.array([sg*x, 1.304+math.cos(a_)*r, .006+math.sin(a_)*r]); ar = np.array([sg*rg.uniform(.35, 1.1), math.cos(a_)*rg.uniform(.35, .9), math.sin(a_)*.8+rg.uniform(-.3, .3)]); ar /= np.linalg.norm(ar); pj = rg.uniform(.040, .068); sp = np.cross(ar, [0, math.cos(a_), math.sin(a_)]); sp /= np.linalg.norm(sp)+1e-6
            lk = np.array([sg*.35, -.9, 0]); g = np.array([[b+ar*pj*t+lk*pj*.45*t*t+sp*q*.0085*math.sin(min(1, t*1.05+.12)*math.pi)**.7 for q in (-1, 0, 1)] for t in np.linspace(0, 1, 5)]); AK.append(kain(g, uw(g, wb[k % 2]), lambda p, i, j, b=b: bl(b), False))
    # tali pinggang berpermata
    for y_, r_, w_ in ((1.030, .0030, m1_), (.972, .0030, m1_)): tiub([diBaju(f, y_, .008) for f in fs], r_, w_, bB)
    g = np.array([[diBaju(f, y_, .007) for f in fs] for y_ in np.linspace(1.030, .972, 5)]); AK.append(kain(g, uw(g, 10 if GAYA == 'puteri' else 9), bB, True))
    for k in range(-5, 6): bola(diBaju(k*.17, 1.001, .010), .0085 if k % 2 == 0 else .0052, pm if k % 2 == 0 else 3, bB, s=(1, 1.15, .6))
    bola(diBaju(0, 1.001, .011), .0165, m1_, bB, 12, (1.25, 1, .45)); bola(diBaju(0, 1.001, .017), .0100, pm, bB, 10, (1.2, 1, .5))
    # selendang nipis di belakang kepala
    R, K = 34, 29; g = np.zeros((R, K, 3)); fv = np.linspace(math.pi-1.35, math.pi+1.35, K)
    for i in range(R):
        t = i/(R-1); y = 1.640-(1.640-.760)*t
        for j, f in enumerate(fv):
            if y > 1.40: q = diTudung(f, y, .009)
            else: d = np.array([math.sin(f), 0, -math.cos(f)]); r0 = np.linalg.norm((diTudung(f, 1.40, .009)-[0, 1.40, zc])); r1 = np.interp(y, [.76, .95, 1.10, 1.25, 1.33, 1.40], [.262, .232, .205, .182, .150, r0]); q = np.array([0, y, zc])+d*[1.12, 1, 1]*(r1+.010*math.sin(f*11)*ss(1.35, 1.0, y))
            g[i,j] = q
    def bv(p, i, j): h = ss(1.385, 1.43, p[1]); c_ = ss(1.05, 1.18, p[1]); return {'J_Bip_C_Head': h, 'J_Bip_C_UpperChest': (1-h)*c_, 'J_Bip_C_Spine': (1-h)*(1-c_)}
    AKT.append(kain(g, uw(g, 15 if GAYA == 'puteri' else 14), bv, False))
PLT = []
if SAL:  # purdah labuh dua lapis, dari hidung sampai bawah dada, terletak atas tudung
    WN[8], WN[6], WN[7] = (30, 28, 36), (66, 62, 78), (22, 20, 28)
    for yb, lw_, of, wr in ((1.075, 1.06, .0040, 7), (1.170, 1.0, .0095, 8)):
        R, K = 76, 37; yv = np.linspace(1.4625, yb, R); qv = np.linspace(-1, 1, K); tq = np.linspace(0, 1, R); cq = np.cos(qv*math.pi*.5); yy = yv[:,None]+(.0060*cq-.003)[None]*(1-tq)[:,None]-(.040*cq)[None]*tq[:,None]**2; xx = np.zeros((R, K)); sf = np.zeros((R, K))
        for i in range(R):
            xo = np.interp(yv[i], [1.07, 1.17, 1.27, 1.33, 1.36, 1.40, 1.44, 1.4625], [.128, .116, .096, .078, .076, .080, .084, .086])*(1+(lw_-1)*ss(1.36, 1.25, yv[i]))
            for j, q in enumerate(qv): xx[i,j] = q*xo; k = [r_.ray_cast(Vector((q*xo, yy[i,j], -.6)), Vector((0, 0, 1)), .8) for r_ in (fb, hs)]; sf[i,j] = min([h[0][2] for h in k if h[0]] or [-.09])-of*(.55+.45*min(1, tq[i]*5))
        zz = sf.copy()
        for i in range(1, R): zz[i] = np.minimum(sf[i], zz[i-1]+.0010+.0060*qv**2*(yv[i] > 1.33))
        for _ in range(90): r_ = np.pad(zz, 1, 'edge'); zz = np.minimum((r_[:-2,1:-1]+r_[2:,1:-1]+r_[1:-1,:-2]+r_[1:-1,2:])/4, sf+.0005)
        zz -= (.5+.5*np.sin(qv*8.5+.7))[None]*(.0065*ss(.35, 1, tq))[:,None]*(1-qv**6)[None]
        U = np.zeros((R, K, 2)); U[...] = [(wr+.5)/8*.5, .5]; AKP = kain(np.stack([xx, yy, zz], -1), U, lambda p, i, j: (lambda h, n: {'J_Bip_C_Head': h, 'J_Bip_C_Neck': (1-h)*n, 'J_Bip_C_UpperChest': (1-h)*(1-n)})(ss(1.335, 1.405, p[1]), .6*ss(1.285, 1.350, p[1])), False); AKP[2][:] = [(wr+.5)/8*.5, .5]; AKP[2].reshape(R, K, 2)[-2:] = [(6+.5)/8*.5, .5]; PLT.append(AKP)
if GAYA == 'biru':  # purdah
    R, K = 34, 33; yv = np.linspace(1.4625, 1.3300, R); qv = np.linspace(-1, 1, K); tq = np.linspace(0, 1, R); xx = np.zeros((R, K)); sf = np.zeros((R, K)); yy = yv[:,None]+(.0060*np.cos(qv*math.pi*.5)-.003)[None]*(1-tq)[:,None]-(.034*np.cos(qv*math.pi*.5))[None]*tq[:,None]**1.5
    for i in range(R):
        xo = np.interp(yv[i], [1.33, 1.36, 1.40, 1.44, 1.4625], [.064, .074, .080, .084, .086])
        for j, q in enumerate(qv): xx[i,j] = q*xo; k = [r_.ray_cast(Vector((q*xo, yy[i,j], -.5)), Vector((0, 0, 1)), .6) for r_ in (fb, hs)]; sf[i,j] = min([h[0][2] for h in k if h[0]] or [-.09])-.0050-.0040*tq[i]
    zz = sf.copy()
    for i in range(1, R): zz[i] = np.minimum(sf[i], zz[i-1]+.0010+.0060*qv**2)
    for _ in range(60): r_ = np.pad(zz, 1, 'edge'); zz = np.minimum((r_[:-2,1:-1]+r_[2:,1:-1]+r_[1:-1,:-2]+r_[1:-1,2:])/4, sf+.0005)
    g = np.stack([xx, yy, zz], -1); U = np.zeros((R, K, 2)); U[...,0] = .74; U[...,1] = np.concatenate([np.full(R-2, .20), [.969, .969]])[:,None]
    AKP = kain(g, U, lambda p, i, j: (lambda h: {'J_Bip_C_Head': h, 'J_Bip_C_Neck': (1-h)*.5, 'J_Bip_C_UpperChest': (1-h)*.5})(ss(1.335, 1.405, p[1])), False); L_.append(AKP)
if GAYA == 'raya':
    for sg in (-1, 1): tiub([diTudung(sg*(1.75*t+.01), 1.573+.052*t**1.4, .0035) for t in np.linspace(0, 1, 22)], .0012, 0, K=5)
    bola(diTudung(0, 1.562, .006), .0062, 0, s=(1, 1.2, .5)); bola(diTudung(0, 1.562, .009), .0036, 3)
# kerongsang kecil di dagu
if GAYA in ('sakura', 'salju', 'raya'):
    p = diTudung(.42, 1.318, .003)
    for k in range(5): bola(p+[math.cos(k*1.2566)*.0062, math.sin(k*1.2566)*.0062, -.001], .0043, {'sakura': 3, 'salju': 2, 'raya': 0}[GAYA], KR, s=(1, 1, .6))
    bola(p+[0, 0, -.003], .0044, {'sakura': 4, 'salju': 12, 'raya': 4}[GAYA], KR, s=(1, 1, .7))

# ---------------- 7. lukis kain
W = 2048; gy, gx = np.mgrid[0:W, 0:W].astype('f4'); u, v = (gx+.5)/W, (gy+.5)/W; phi = (u-.5)*2*math.pi; rg = np.random.default_rng(7); D_ = np.zeros((W, W, 3), 'f4'); LN = v >= .8; tl = ss(.802, .998, v)*0+(v-.802)/.196
class Bhg:
    def __init__(s, h): s.y0, s.y1 = h['y']; s.v0, s.v1 = h['v']; s.m = (v >= s.v0-.002) & (v < s.v1+.002); s.tb = h['tb']; s.Y = s.y0+(v-s.v0)/(s.v1-s.v0)*(s.y1-s.y0); t = np.array(s.tb)[::-1]; s.R = lambda y: np.interp(y, t[:,0], t[:,1:].mean(1)); s.D = phi*s.R(s.Y)
    def px(s, d, y): return ((d/(2*math.pi*s.R(y))+.5)*W, (s.v0+(y-s.y0)/(s.y1-s.y0)*(s.v1-s.v0))*W)
    def sk(s, y): return W/(2*math.pi*s.R(y)), W*(s.v1-s.v0)/(s.y0-s.y1)
BG = [Bhg(h) for h in BH]; pt_ = lambda x, a, b, f=.002: ss(a-f, a+f, x)*ss(b+f, b-f, x)
def isi(m, w, a=1):
    global D_
    D_ = cat(D_, w, (np.asarray(m, 'f4')*a))
def poli(dr, b, L, w): dr.polygon([b.px(*p) for p in L], fill=w)
def bulat(dr, b, d, y, r, w): x, yy = b.px(d, y); a, c = b.sk(y); dr.ellipse([x-r*a, yy-r*c, x+r*a, yy+r*c], fill=w)
def bungaK(dr, b, d, y, r, w, w2, a0=0, n=5):
    for k in range(n): t = a0+k*2*math.pi/n; bulat(dr, b, d+math.cos(t)*r*.62, y+math.sin(t)*r*.62, r*.44, w)
    bulat(dr, b, d, y, r*.30, w2)
def daunK(dr, b, d, y, r, t, w): poli(dr, b, [(d+math.cos(t)*r*p-math.sin(t)*r*q, y+math.sin(t)*r*p+math.cos(t)*r*q) for p, q in ((0, 0), (.3, .2), (.6, .22), (1.1, 0), (.6, -.22), (.3, -.2))], w)
def sulur(dr, b, d0, y0, y1, amp, w, gem, lr=.0016, jr=.055, cd=0):  # sulaman: batang berombak, daun dan permata
    Y_ = np.linspace(y0, y1, 160); X_ = d0+cd*(y0-Y_)+np.sin((y0-Y_)/jr*math.pi)*amp
    for x, y in zip(X_, Y_): bulat(dr, b, x, y, lr, w)
    k = 0; y = y0-jr*.5
    while y > y1: 
        sg = 1 if k % 2 == 0 else -1; x = d0+cd*(y0-y)+sg*amp
        for q in (.5, -.5, 2.6, 3.7): daunK(dr, b, x, y, .013, q, w)
        bulat(dr, b, x-sg*amp*.9, y, .0052, w); bulat(dr, b, x-sg*amp*.9, y, .0036, gem[k % len(gem)]); y -= jr; k += 1
def renda(dr, b, y, h, w, gem, n):  # renda pada kaki kain
    r = 2*math.pi*b.R(y)/n
    for k in range(n):
        d = -math.pi*b.R(y)+(k+.5)*r
        for t in np.linspace(0, math.pi, 22): bulat(dr, b, d+math.cos(t)*r*.46, y+math.sin(t)*h*.8, .0017, w)
        bungaK(dr, b, d, y+h*.36, min(r*.26, h*.34), w, gem, .3); daunK(dr, b, d, y+h*.80, h*.32, math.pi/2, w); 
        for q in (-.35, .35): daunK(dr, b, d+q*r, y+h*.05, h*.36, math.pi/2-q, w)
b1 = BG[-1]; EMAS, PERAK = (226, 182, 98, 255), (214, 222, 236, 255); lipK = LP(phi)
if GAYA == 'sakura':
    a = BG[0]; isi(a.m, (250, 248, 252)); isi(a.m*pt_(abs(a.D), .0, .0022, .0008), (206, 200, 216)); isi(a.m*pt_(abs(a.D), .010, .0115, .0008), (228, 222, 236)); isi(a.m*pt_(a.Y, .800, .822, .001), (236, 230, 242)); isi(LN, (250, 248, 252)); isi(LN*pt_(tl, .90, 1.1, .004), (238, 232, 244)); isi(LN*pt_(tl, .890, .900, .002), (206, 200, 216)); isi(b1.m, (242, 172, 196)); isi(b1.m*ss(.55, .08, b1.Y), (228, 142, 174))
elif GAYA == 'salju':
    a = BG[0]; isi(a.m, (66, 62, 74)); isi(LN, (66, 62, 74)); isi(a.m*pt_(abs(a.D), 0, .0016, .0008), (40, 36, 46)); isi(a.m*pt_(a.Y, .985, 1.012, .001), (48, 44, 54)); isi(a.m*pt_(a.Y, .800, .812, .001), (92, 88, 102)); isi(LN*pt_(tl, .965, 1.1, .003), (92, 88, 102)); isi(b1.m, (184, 190, 206)); isi(b1.m*ss(.6, .08, b1.Y), (150, 158, 180))
elif GAYA == 'puteri':
    Y, Dx = b1.Y, abs(b1.D); isi(b1.m, (252, 244, 243)); isi(b1.m*ss(.55, .1, Y), (246, 214, 218), .8); isi(b1.m*pt_(Dx, 0, .062)*(Y < 1.0), (238, 184, 192)); isi(b1.m*pt_(Dx, .030, .034, .001)*(Y < 1.0), (250, 226, 226)); isi(b1.m*pt_(Dx, .115+(1-Y)*.03, .165+(1-Y)*.05)*(Y < .98), (240, 192, 198))
    kl = .020+(1.345-Y)*.30; isi(b1.m*(Y > 1.0)*pt_(Dx, kl, kl+.034), (240, 190, 198)); isi(b1.m*(Y > 1.0)*(Dx < kl), (255, 250, 249)); isi(b1.m*pt_(Y, .075, .100, .001), (236, 176, 186)); isi(LN, (252, 244, 243)); isi(LN*ss(.45, 1.0, tl), (242, 190, 198)); isi(LN*pt_(tl, .955, .975, .002), PERAK[:3])
elif SAL:
    Y, Dx = b1.Y, abs(b1.D); isi(b1.m, (40, 54, 110)); isi(b1.m*ss(.6, .05, Y), (26, 36, 82), .8); isi(LN, (40, 54, 110)); isi(LN*pt_(tl, .955, .985, .002), PERAK[:3])
elif GAYA == 'biru':
    Y, Dx = b1.Y, abs(b1.D); isi(b1.m, (244, 247, 252)); w1 = np.sin(phi*7)*.012
    for y_, w_ in ((.74, (206, 222, 242)), (.52, (160, 192, 228)), (.30, (112, 154, 206))): isi(b1.m*ss(y_+.17, y_-.05, Y+w1), w_, .95); isi(b1.m*pt_(Y+w1, y_-.003, y_+.003, .0015)*(Dx > .055), (250, 252, 255)); isi(b1.m*pt_(Y+w1, y_-.030, y_-.006, .008)*(Dx > .055), (110, 146, 196), .30)
    isi(b1.m*(Dx < .058+(1-Y)*.03)*(Y < 1.0), (36, 50, 104)); isi(b1.m*pt_(Dx, .058+(1-Y)*.03, .063+(1-Y)*.03, .001)*(Y < 1.0), PERAK[:3]); kl = .016+(1.345-Y)*.30; isi(b1.m*(Y > 1.0)*pt_(Dx, kl, kl+.026), (150, 186, 224)); isi(b1.m*(Y > 1.0)*pt_(Dx, kl+.026, kl+.029, .001), PERAK[:3]); isi(b1.m*(Y > 1.0)*(Dx < kl), (228, 238, 250)); isi(LN, (246, 249, 253)); isi(LN*ss(.35, 1.0, tl), (128, 170, 216)); isi(LN*pt_(tl, .955, .975, .002), PERAK[:3])
else:
    Y, Dx = b1.Y, abs(b1.D); isi(b1.m, (92, 148, 186)); isi(b1.m*ss(.6, .1, Y), (72, 126, 170), .8); bk = .030+.115*ss(1.25, .10, Y); isi(b1.m*(Dx < bk), (248, 196, 206)); isi(b1.m*pt_(Dx, bk, bk+.030), (106, 162, 196)); 
    for q in (0, .027): isi(b1.m*pt_(Dx, bk+q, bk+q+.0045, .001), EMAS[:3])
    isi(b1.m*(Dx > bk+.03)*pt_(Y, .078, .088, .001), EMAS[:3]); isi(b1.m*(Dx > bk+.03)*pt_(Y, .232, .238, .001), EMAS[:3]); isi(LN, (92, 148, 186)); isi(LN*pt_(tl, .80, 1.1, .002), (74, 128, 172)); 
    for q in (.80, .972): isi(LN*pt_(tl, q, q+.014, .002), EMAS[:3])
im = Image.fromarray(D_.clip(0, 255).astype('u1')).convert('RGBA'); dr = ImageDraw.Draw(im, 'RGBA'); PM = [(244, 120, 160, 255), (255, 255, 255, 255), (250, 176, 196, 255)]
def renda2(y, n, w, gem, h=26, sx=5.2):  # corak hujung lengan
    for k in range(n):
        x = (k+.5)/n*W; yy = (.802+.196*y)*W
        for q in range(5): t = q*2*math.pi/5; dr.ellipse([x+(math.cos(t)*.62-.42)*h*.5*sx, yy+(math.sin(t)*.62-.42)*h*.5, x+(math.cos(t)*.62+.42)*h*.5*sx, yy+(math.sin(t)*.62+.42)*h*.5], fill=w)
        dr.ellipse([x-h*.14*sx, yy-h*.14, x+h*.14*sx, yy+h*.14], fill=gem); xx = k/n*W; dr.polygon([(xx-h*.3*sx, yy), (xx, yy-h*.4), (xx+h*.3*sx, yy), (xx, yy+h*.4)], fill=w)
if GAYA == 'puteri':
    sulur(dr, b1, 0, .955, .11, .020, (252, 236, 226, 255), PM); [sulur(dr, b1, s_*.142, .94, .11, .012, PERAK, PM, cd=s_*.040) for s_ in (-1, 1)]; [sulur(dr, b1, s_*.040, 1.325, 1.045, .009, PERAK, PM, .0012, .036, cd=s_*.30) for s_ in (-1, 1)]
    for y_, r_ in ((1.225, .020), (1.165, .026), (1.105, .018), (1.062, .012)): bungaK(dr, b1, 0, y_, r_, PERAK, PM[0], .3, 8); [daunK(dr, b1, s_*r_*.9, y_, .024, 0 if s_ > 0 else math.pi, PERAK) for s_ in (-1, 1)]
    renda2(.90, 6, PERAK, PM[0])
elif GAYA == 'biru':
    PB = [(150, 196, 240, 255), (255, 255, 255, 255)]; sulur(dr, b1, 0, .955, .10, .026, PERAK, PB, .0020, .075); [sulur(dr, b1, s_*.031, 1.325, 1.045, .007, PERAK, PB, .0012, .036, cd=s_*.30) for s_ in (-1, 1)]; renda2(.90, 6, PERAK, PB[0]); renda(dr, b1, .080, .055, (232, 240, 250, 255), PB[0], 26)
elif SAL: PB = [(150, 196, 240, 255), (255, 255, 255, 255)]; renda(dr, b1, .080, .036, PERAK, PB[0], 30)
elif GAYA == 'raya':
    renda(dr, b1, .100, .115, EMAS, (255, 240, 206, 255), 18); renda2(.886, 6, EMAS, (255, 240, 206, 255), 34)
    for s_ in (-1, 1):
        for y_ in np.arange(1.24, .26, -.040): bungaK(dr, b1, s_*(.047+.115*float(ss(1.25, .10, y_))), y_, .0085, EMAS, (255, 240, 206, 255), y_*9)
    yy_, xx_ = np.mgrid[0:0, 0:0]; bw_ = np.asarray(im, 'f4').copy(); m = (b1.m & (abs(b1.D) < .030+.115*ss(1.25, .10, b1.Y)-.002)); bw_[m] = [248, 196, 206, 255]; im = Image.fromarray(bw_.astype('u1')); dr = ImageDraw.Draw(im, 'RGBA'); renda(dr, b1, 9, .01, EMAS, EMAS, 0)
elif GAYA == 'sakura':
    for y_ in np.arange(.20, .09, -.045):
        for k in range(22): bungaK(dr, b1, (-math.pi+(k+(y_ > .15)*.5)*2*math.pi/22)*b1.R(y_), y_, .0125, (255, 226, 236, 255), (250, 210, 130, 255), k*1.3)
D_ = np.asarray(im.convert('RGB'), 'f4'); sh = 1+np.where(b1.m, (.15 if DUA else .11)*ss(1.0, .55, b1.Y), 0)*lipK
if DUA: sh *= 1+np.where(BG[0].m, .05*(np.sin(phi*7+.4)*.6+np.sin(phi*12+1)*.4), 0)
sh = sh*np.where(LN, 1+.05*np.sin((.085+tl*.455)*95+np.sin(u*4*math.pi)*1.6), 1); D_ = D_*sh[...,None]; ti = imgOf('Tops_01'); IMG[ti] = Image.fromarray(D_.clip(0, 255).astype('u1')).resize((1536, 1536), Image.LANCZOS).convert('RGBA')
# abaya luar biru, tepi bukaan biru gelap bersulam perak
if SAL:
    D_ = np.zeros((W, W, 3), 'f4'); bA = Bhg(dict(tb=BH[-1]['tb'], y=(1.388, .088), v=(.002, .798))); u2 = u; fA = np.minimum(u, 1-u)*2*math.pi; GA = np.interp(bA.Y, [.08, .55, 1.0, 1.22, 1.38], [.50, .40, .30, .30, .46]); rA = bA.R(bA.Y); jt_ = (fA-GA)*rA; Y = bA.Y; w1 = np.sin(fA*7)*.012
    isi(bA.m, (198, 216, 242)); isi(bA.m*ss(1.05, .10, Y), (122, 158, 212)); isi(bA.m*(.5+.5*np.sin(fA*84)), (92, 126, 184), .17); isi(bA.m*ss(.2, 1, np.sin(fA*11+.6)), (92, 126, 184), .14)  # lisu menegak halus
    isi(bA.m*(jt_ < .040), (36, 50, 104)); isi(bA.m*pt_(jt_, .040, .044, .001), PERAK[:3]); isi(bA.m*pt_(Y, .088, .118, .001), (36, 50, 104)); isi(bA.m*pt_(Y, .118, .122, .001), PERAK[:3])
    isi(LN, (214, 228, 246)); isi(LN*ss(.30, .95, tl), (112, 156, 210)); isi(LN*ss(.66, .54, tl), (38, 52, 106)); isi(bA.m*ss(.98, 1.04, Y), (38, 52, 106)); isi(LN*pt_(tl, .880, 1.1, .002), (36, 50, 104)); isi(LN*pt_(tl, .868, .880, .002), PERAK[:3])
    im = Image.fromarray(D_.clip(0, 255).astype('u1')).convert('RGBA'); dr = ImageDraw.Draw(im, 'RGBA')
    class Sb:  # lukis ikut u penuh 0..1 dari bukaan kiri ke kanan
        px = lambda s, d, y: ((d/(2*math.pi*bA.R(y))+(d < 0))*W, bA.px(0, y)[1]); sk = lambda s, y: bA.sk(y); R = bA.R
    Sb = Sb(); k = 0
    renda2(.93, 8, PERAK, (150, 196, 240, 255), 20); DA = np.asarray(im.convert('RGB'), 'f4'); DA = DA*(1+np.where(bA.m, .10*ss(1.0, .5, Y), 0)*LP(np.where(u < .5, u, u-1)*2*math.pi)*(jt_ > .044))[...,None]; GAB = Image.fromarray(DA.clip(0, 255).astype('u1')).resize((1536, 1536), Image.LANCZOS)
# tudung
C = np.zeros((W, W, 3), 'f4')+GY['tudung']; p2 = np.sign(u-.5)*np.maximum(abs(u-.5)-.02, 0)/.47*math.pi; t = np.clip((v-.51)/.475, 0, 1); dpn = ss(-.1, .5, np.cos(p2)); lj = np.sin(t*21+np.cos(p2)*1.6+np.sin(p2)*3.4)*ss(0, .08, t)*ss(.95, .45, t)*dpn; C = cat(C, GY['gelap'], ss(.2, -1, lj)*.30*(t > 0)); C = cat(C, GY['gelap'], .16*ss(.0, -1., np.sin(p2*8+.5+t*1.4))*ss(.45, .95, t)); C = cat(C, GY['gelap'], .06*ss(.2, -1., np.sin(abs(p2)*5+v*52))*(v < .5)*ss(.6, 1.4, abs(p2)))
if SAL: C = np.zeros((W, W, 3), 'f4')+GY['tudung']; q2 = np.sin(p2*7+.6+t*.7)*.5+np.sin(p2*12+1.9-t)*.35+np.sin(p2*19+.4)*.15; C = cat(C, GY['gelap'], .85*ss(.05, -.62, q2)*ss(.06, .5, t)); C = cat(C, (74, 94, 160), .55*ss(.25, .8, q2)*ss(.10, .5, t)); C = cat(C, GY['gelap'], .30*ss(.2, -1, np.sin(t*30+abs(p2)*3.2))*ss(.02, .1, t)*ss(.42, .22, t)); C = cat(C, GY['gelap'], .06*ss(.2, -1., np.sin(abs(p2)*5+v*52))*(v < .5)*ss(.6, 1.4, abs(p2)))
au = abs(u-.5); mk = ss(.47, .40, v)*ss(.05, .16, v)
for q, k_ in ((.075, .34), (.128, .26), (.190, .20)): qq = q+.012*np.sin(v*17+q*40); C = cat(C, GY['gelap'], k_*.45*mk*ss(qq-.034, qq, au)*ss(qq+.010, qq, au))
im = Image.fromarray(C.clip(0, 255).astype('u1')).convert('RGBA'); dr = ImageDraw.Draw(im, 'RGBA'); hg = {'puteri': PERAK, 'biru': PERAK, 'salwani': PERAK, 'raya': EMAS}.get(GAYA, tuple(int(q) for q in GY['gelap'])+(255,)); dr.rectangle([0, .966*W, W, .972*W], fill=hg)
if GAYA == 'raya':
    for k in range(40): x = (k+.5)/40*W; dr.ellipse([x-8, .930*W-22, x+8, .930*W+22], fill=EMAS); dr.polygon([(x-20, .957*W), (x, .950*W), (x+20, .957*W), (x, .964*W)], fill=EMAS)
C = np.asarray(im.convert('RGB'), 'f4'); a_ = np.linspace(.01, .50, n0); va, vb = np.interp(-YT, -ys, a_), np.interp(-YB, -ys, a_); yv_ = np.interp(v, a_, ys); lbx = .020+(.0095 if GAYA != 'sakura' else .013)*(1+(1.5 if GAYA in ('sakura', 'salju') else .5)*ss(1.500, 1.565, yv_)); C = cat(C, GY['serkup'], ss(lbx+.0005, lbx-.0005, abs(u-.5))*ss(va, va+.006, v)*ss(vb-.004, vb-.012, v)); C = cat(C, np.array(GY['gelap'])*.86, .7*ss(lbx-.0002, lbx+.0006, abs(u-.5))*ss(lbx+.0022, lbx+.0014, abs(u-.5))*ss(va, va+.006, v)*ss(vb-.004, vb-.012, v))
tm = tp_['material']; m1 = len(J['materials']); m2 = m1+1; J['materials'] += [None, None]; J['extensions']['VRM']['materialProperties'] += [None, None]; asal = json.dumps(J['materials'][tm]), json.dumps(J['extensions']['VRM']['materialProperties'][tm]); tt = J['materials'][tm]['pbrMetallicRoughness']['baseColorTexture']['index']
def bahan(i, nama, gb_):
    IMG.append(gb_.convert('RGBA')); J['images'].append({'name': nama}); J['textures'].append({**{k: v for k, v in J['textures'][tt].items() if k == 'sampler'}, 'source': len(IMG)-1}); x = len(J['textures'])-1
    m = json.loads(asal[0]); q = json.loads(asal[1]); m['name'] = q['name'] = nama; m['pbrMetallicRoughness']['baseColorTexture']['index'] = x; q['textureProperties'].update(_MainTex=x, _ShadeTexture=x); J['materials'][i] = m; J['extensions']['VRM']['materialProperties'][i] = q
bahan(m1, 'Muslimah_Tops_Tudung', Image.fromarray(C.clip(0, 255).astype('u1')).resize((1024, 1024), Image.LANCZOS)); pal = np.repeat(np.repeat(np.array(WN, 'u1')[None], 16, 0), 16, 1); bahan(m2, 'Muslimah_Aksesori', Image.fromarray(pal)); m3 = len(J['materials']); J['materials'].append(None); J['extensions']['VRM']['materialProperties'].append(None); TX = np.zeros((512, 512, 3), 'f4')+[252, 252, 254]; tv = (np.arange(512)+.5)/512; TX = cat(TX, (214, 200, 226), (.55*((tv > .945) & (tv < .953))+.55*((tv > .968) & (tv < .974)))[:,None]*np.ones((1, 512))); bahan(m3, 'Muslimah_Tops_Telekung', Image.fromarray(TX.clip(0, 255).astype('u1')))
if SAL: m4 = len(J['materials']); J['materials'].append(None); J['extensions']['VRM']['materialProperties'].append(None); bahan(m4, 'Muslimah_Abaya', GAB); J['extensions']['VRM']['materialProperties'][m4]['vectorProperties']['_ShadeColor'] = [.80, .82, .94, 1]
for i, w in ((tm, [.86, .80, .90, 1]), (m1, [.90, .82, .90, 1]), (m2, [.80, .70, .74, 1]), (m3, [.88, .86, .93, 1])): J['extensions']['VRM']['materialProperties'][i]['vectorProperties']['_ShadeColor'] = w
for n_, q_ in matP.items():
    if 'SKIN' in n_: q_['textureProperties'].pop('_SphereAdd', None)
si = imgOf('Shoes_01'); e = np.asarray(IMG[si], 'f4').copy(); e[...,:3] = e[...,:3].mean(-1, keepdims=True)/200*np.array(GY['kasut']); IMG[si] = Image.fromarray(e.clip(0, 255).astype('u1'))
pr = J['meshes'][1]['primitives']; pr[[i for i, p in enumerate(pr) if p is tp_][0]] = primB(B_, tm)
if AK: pr.append(primB(AK, m2))
# rambut kemas (tanpa ekor dan telinga kucing) + telinga dan leher: hanya nampak bila tudung dibuka
RB = []
for p in J['meshes'][2]['primitives']:
    V_, T2 = A[p['attributes']['POSITION']], A[p['indices']].reshape(-1, 3).astype(int); _, w = np.unique(V_.round(5), axis=0, return_inverse=True); w = w.ravel(); par = list(range(w.max()+1))
    def cari(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in w[T2]: a, b, c = map(cari, t); par[b] = a; par[cari(c)] = cari(a)
    r = np.array([cari(x) for x in w]); ok = np.zeros(len(V_), bool)
    for c in np.unique(r): q = V_[r == c]; ok[r == c] = abs(q[:,0]).max() < .1125 and q[:,1].max() < 1.656 and q[:,1].min() > 1.39
    T2 = T2[ok[T2[:,0]]]
    if len(T2): RB.append({**p, 'indices': baru(T2.astype('<u4').reshape(-1, 1), 5125, 'SCALAR')}); KIRA.append(T2)
for q, t in ((fp, TB), (bp, LH)): RB.append({'mode': 4, 'material': q['material'], 'indices': baru(t.astype('<u4').reshape(-1, 1), 5125, 'SCALAR'), 'attributes': dict(q['attributes'])})
nr = next(n for n in J['nodes'] if n.get('mesh') == 2); nr['name'] = 'Rambut'; J['meshes'][2] = {'name': 'Rambut', 'primitives': RB}; J['meshes'].append({'name': 'Tudung', 'primitives': [primB(L_, m1)]+([primB(AKT, m2)] if AKT else [])}); J['nodes'].append({'name': 'Tudung', 'mesh': 3, 'skin': bn['skin']}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1); J['meshes'].append({'name': 'Telekung', 'primitives': [primB(TL, m3)]}); J['nodes'].append({'name': 'Telekung', 'mesh': 4, 'skin': bn['skin']}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
for n_, q_, m_ in (('Abaya', AB_, 'm4'), ('Pelitup', PLT, 'm2')):
    if q_: J['meshes'].append({'name': n_, 'primitives': [primB(q_, globals()[m_])]}); J['nodes'].append({'name': n_, 'mesh': len(J['meshes'])-1, 'skin': bn['skin']}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1)
J['extensions']['VRM']['secondaryAnimation']['boneGroups'] = []; J['extensions']['VRM']['meta']['title'] = 'Muslimah '+GAYA
for n_, q_ in ((k['name'], k) for k in J['extensions']['VRM']['materialProperties']):
    f_, v_ = q_['floatProperties'], q_['vectorProperties']
    if 'SKIN' in n_ or 'Muslimah' in n_: f_['_OutlineWidth'] = 0 if 'Tudung' in n_ or 'Telekung' in n_ else f_.get('_OutlineWidth', .08)*.6; f_['_OutlineWidthMode'] = 0 if 'Tudung' in n_ or 'Telekung' in n_ else f_.get('_OutlineWidthMode', 1); f_['_OutlineColorMode'] = 1; f_['_OutlineLightingMix'] = 1; v_['_OutlineColor'] = [.62, .34, .34, 1] if 'SKIN' in n_ else [*(np.array(GY['gelap'])/255*.62), 1]
    if 'SKIN' in n_: print(n_, v_.get('_ShadeColor'), f_.get('_ShadeShift'), f_.get('_ShadeToony')); v_['_ShadeColor'] = [1, .84, .83, 1]
# ---------------- tulis semula, buang data tak terpakai
use, mp, na, nb, nv, pos = [], {}, [], [], [], 0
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
for im, I in zip(J['images'], IMG): o = io.BytesIO(); I.save(o, 'WEBP', quality=90, alpha_quality=92, method=6, exact=True); im['bufferView'] = put(o.getvalue()); im['mimeType'] = 'image/webp'
J['accessors'], J['bufferViews'] = na, nv; D = b''.join(nb); D += b'\0'*(-len(D) % 4); J['buffers'] = [{'byteLength': len(D)}]; js = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); js += b' '*(-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(js)+len(D))+struct.pack('<I4s', len(js), b'JSON')+js+struct.pack('<I4s', len(D), b'BIN\0')+D); print('siap', OUT, (28+len(js)+len(D))//1024, 'KB', 'segi tiga', sum(len(A2) for A2 in KIRA))
