"""Set 3D banner Selamat Tahun Baru: empat kalendar meja yang membentuk 2027, belon, bunga dan jambang emas, dalam tiga tema.
Guna: python set3d.py <tema: zamrud|langit|mawar> <lebar px> <keluar.png> <folder fon dari fon.py> [sampel]   (perlu bpy; bingkai 16 × 9 unit)"""
import os, sys, time
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(SINI, '../../alat/render3d'))
import bpy
from asas3d import *
TEMA, PX, KELUAR, FON = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]), sys.argv[4]; SAMPEL = int(sys.argv[5]) if len(sys.argv) > 5 else 48
TAHUN = '2027'
# g: gelap ke terang bagi kalendar dan tajuk · p: muka pentas (bawah ke atas) · a: atas pentas · b: belon · k: konfeti · f: bunga (dalam, luar)
TM = {
 'zamrud': dict(g=('#005a40', '#00936a', '#16c994'), tj=('#004a35', '#008560'), lb='#03382b', p=('#005a40', '#008a62', '#00a878', '#1fc795'), a='#fffaf0', b=('#0fae84', '#ffc02e', '#fffaf0', '#8fe3c6', '#f7dfa8', '#ff9d7a'), k=('#0fae84', '#ffb81f', '#ff8a66', '#8fe3c6', '#ffffff', '#f2c94c'), f=(('#ff9a76', '#ffe3d3'), ('#f3dfc0', '#ffffff'), ('#f2ae1c', '#fff0bd'), ('#ff7f6b', '#ffd2c4'), ('#cfeee0', '#ffffff')), kb='#c98d1a', w='#fff6e4', l=('#fff1d8', '#e6fff4', '#ffdf9a')),
 'langit': dict(g=('#0b3fb4', '#1c74f0', '#59b0ff'), tj=('#0a349c', '#1565e0'), lb='#082a78', p=('#0b57cf', '#1c7cf0', '#3a9bff', '#6cbcff'), a='#f7fcff', b=('#1f7cf5', '#ffc02e', '#ffffff', '#ff7a6b', '#7fd0ff', '#ffe07a'), k=('#1f7cf5', '#ffb81f', '#ff6f61', '#22c3c9', '#ffffff', '#ff9fc0'), f=(('#ffb400', '#fff0a8'), ('#dcefff', '#ffffff'), ('#ff7a6b', '#ffd6cd'), ('#3f8ff7', '#cfe6ff'), ('#ffe9a8', '#ffffff')), kb='#3a7fd8', w='#eaf6ff', l=('#fff6e2', '#dcefff', '#ffe9b0')),
 'mawar': dict(g=('#a3104f', '#e2296f', '#ff6d9d'), tj=('#970d48', '#d61f66'), lb='#6d0834', p=('#b8165a', '#dd2a70', '#f34a88', '#ff7aa8'), a='#fff7f5', b=('#f0407f', '#ffc02e', '#fff5f2', '#ffb39a', '#ff9dc0', '#ff7a5c'), k=('#f0407f', '#ffb81f', '#ff7a5c', '#ffb3cd', '#ffffff', '#ff9a4d'), f=(('#ffb08c', '#fff0e4'), ('#ffd7e4', '#ffffff'), ('#ff7a5c', '#ffd8c8'), ('#f5b942', '#fff1c4'), ('#ff6fa0', '#ffd9e6')), kb='#c98d1a', w='#fff0ea', l=('#fff0dc', '#ffe0ea', '#ffd9a0')),
}[TEMA]; G = TM['g']; s = mula(); s.view_settings.view_transform = 'Standard'; random.seed(11)
T3 = lambda x, y, z=0: Matrix.Translation((x, y, z)); R = lambda d, p: Matrix.Rotation(math.radians(d), 4, p)
def julat(nama, H, paksi, a0, a1, kasar=.5, logam=0, salut=0, pancar=0, jejari=None):
    """bahan bergradien ikut kedudukan (atau jarak dari pusat jejari=(x,z))"""
    m = mat(nama, H[0][1], kasar, logam, salut); N, L, b = nod(m); g = N.new('ShaderNodeNewGeometry')
    if jejari:
        a = N.new('ShaderNodeVectorMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = (jejari[0], 0, jejari[1]); k = N.new('ShaderNodeVectorMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = (1, 0, 1); v = N.new('ShaderNodeVectorMath'); v.operation = 'LENGTH'
        L.new(g.outputs['Position'], a.inputs[0]); L.new(a.outputs[0], k.inputs[0]); L.new(k.outputs[0], v.inputs[0]); src = v.outputs['Value']
    else: x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], x.inputs[0]); src = x.outputs[paksi]
    q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = a0; q.inputs[2].default_value = a1; L.new(src, q.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = H[0][0]; e[0].color = lin(H[0][1]); e[1].position = H[-1][0]; e[1].color = lin(H[-1][1])
    for t, c in H[1:-1]: k = e.new(t); k.color = lin(c)
    L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    if pancar: L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = pancar
    return m
EMAS = [(0, '#b9720d'), (.3, '#f2ae1c'), (.55, '#ffeaa0'), (.78, '#ffc638'), (1, '#c9820f')]
emas = lambda n, a0, a1, logam=.5, kasar=.2: julat(n, EMAS, 'Z', a0, a1, kasar, logam, .7)
def tulis(t, fon, saiz, m, tebal, bev, offset=0):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = fon; c.size = saiz; c.align_x = 'CENTER'; c.resolution_u = 16; c.extrude = tebal; c.bevel_depth = bev; c.bevel_resolution = 5; c.offset = offset
    o = D.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); bpy.context.view_layer.update(); return o
FD, FP = (D.fonts.load(os.path.join(FON, f + '.ttf')) for f in ('PlayfairDisplay-700', 'angka'))

# ---------- latar ikut tema (y = 5: objek kelihatan 0.89 kali lebih kecil) ----------
PY = 5.2
def dinding(m): return grid('dinding', np.array([[-40, 40]] * 2), np.full((2, 2), PY + .6), np.array([[-30] * 2, [30] * 2]), m)
def bentuk(P, h, m, y): o = ekstrud('bentuk', P, h, m, b=.05, seg=4); o.matrix_world = T3(0, y, 0) @ R(90, 'X'); return o
if TEMA == 'zamrud':
    dinding(mat('d', '#0a8f6c', .5)); rs = julat('rusuk', [(0, '#007a58'), (.6, '#00a679'), (1, '#2ed3a2')], 'Z', -2, 5.5, .35, salut=.4)
    for i in range(-24, 25): silinder('rusuk', .2, 14, rs, (i * .4, PY + .45, 0), n=28, b=0)
    def lengkung(a, naik, z0, n=90): return [(a * math.cos(q), z0 + naik * math.sin(q)) for q in np.linspace(0, math.pi, n)]
    def gerbang(a, naik, z0): return [(a, -6)] + lengkung(a, naik, z0) + [(-a, -6)]
    ed = emas('gerbang', -2, 5.4); bentuk(gerbang(6.55, 3.42, 1.72), .34, ed, PY - .1); bentuk(gerbang(6.36, 3.24, 1.72), .4, mat('gd', '#fff6e2', .5, salut=.3), PY - .12); bentuk(gerbang(6.2, 3.08, 1.72), .46, ed, PY - .14)
    bentuk(gerbang(6.1, 2.99, 1.72), .5, julat('dalam', [(0, '#ffffff'), (.35, '#fff6dd'), (.75, '#ffe6b0'), (1, '#f7cf86')], 'Z', 0, 6.4, .6, pancar=.25, jejari=(0, 1.2)), PY - .16)
elif TEMA == 'langit':
    dinding(julat('langit', [(0, '#fff1c4'), (.2, '#d6efff'), (.48, '#86caff'), (1, '#2f8ff0')], 'Z', .8, 10, .8, pancar=.3, jejari=(0, .2)))
    bg = julat('bandar', [(0, '#cfe8ff'), (.35, '#7fbcf7'), (1, '#2f7fe0')], 'Z', -.8, 2.6, .45, salut=.2, pancar=.05); bg2 = julat('bandar2', [(0, '#e6f4ff'), (.5, '#b4dafc'), (1, '#7dbdf6')], 'Z', -.8, 2.8, .5, pancar=.1); tk = mat('tingkap', '#ffffff', .3, emisi='#fff3c9', ek=.55)
    def blok(x, l, h, y, m, tg=True):
        kotak('blok', (l, .5, h), m, (x, y, ZB + h / 2), b=.03)
        if tg:
            nx, nz = max(2, int(l / .17)), int(h / .24)
            for a in range(nx):
                for c in range(1, nz):
                    if random.random() < .62: kotak('tg', (l / nx * .5, .02, .1), tk, (x - l / 2 + l * (a + .5) / nx, y - .26, ZB + c * h / nz), b=0)
    ZB = -.9; random.seed(5)
    for x in np.arange(-10.5, 10.6, .78): blok(x + random.uniform(-.1, .1), random.uniform(.6, .85), random.uniform(1.3, 2.75), 5.1, bg2, False)
    for x in np.arange(-9.9, 10, 1.0):
        if abs(x) > 1.2: blok(x + random.uniform(-.12, .12), random.uniform(.55, .82), random.uniform(1.0, 2.55), 4.4, bg)
    # menara berkembar dan menara tinjau (bentuk umum)
    for x in (-.34, .34):
        z = ZB
        for rr, h in ((.27, 1.9), (.235, .45), (.19, .3), (.13, .2)): silinder('menara', rr, h, bg, (x, 4.2, z + h / 2), n=16, b=.015); torus('gm', rr + .01, .02, tk, (x, 4.2, z + h), n=40, k=8); z += h
        silinder('puncak', .035, .3, bg, (x, 4.2, z + .14), n=12, b=0, r2=.004)
    kotak('jambatan', (.5, .14, .08), bg, (0, 4.2, ZB + 1.35), b=.01)
elif TEMA == 'mawar':
    dinding(julat('dm', [(0, '#fff4e6'), (.35, '#ffe0d2'), (.7, '#ffc0bd'), (1, '#ff9db3')], 'Z', 1, 10, .8, pancar=.36, jejari=(0, 1.6)))
    def kipas(x, z, r, w1, w2, y, n=26, tengah=True):
        """roset kertas berlipat: jejari berselang-seli tinggi rendah"""
        N_ = n * 2; V_ = []; F_ = []; q = [2 * math.pi * i / N_ for i in range(N_)]; am = .075 * r
        for k, u in enumerate((.1, .55, 1)):
            for i, a in enumerate(q): V_.append((x + r * u * math.cos(a), y - (.1 * r if u < .2 else .04 * r) - (am * u if i % 2 else 0), z + r * u * math.sin(a)))
        for k in range(2):
            for i in range(N_): F_.append((k * N_ + i, k * N_ + (i + 1) % N_, (k + 1) * N_ + (i + 1) % N_, (k + 1) * N_ + i))
        me = dari('kipas', V_, F_); o = obj('kipas', me, julat('kp', [(0, w1), (1, w2)], 'Z', 0, r, .6, jejari=(x, z))); d = o.modifiers.new('t', 'SOLIDIFY'); d.thickness = .015
        torus('tepi', r * .995, .018, ek_, (x, y - am * .6, z), (math.radians(90), 0, 0), n=140, k=8)
        if tengah: silinder('pusat', r * .16, .07, ek_, (x, y - .16 * r - .02, z), (math.radians(90), 0, 0), n=60, b=.015)
    ek_ = emas('ek', -2, 5.5)
    for x, z, r_, a, b_, y in ((-6.9, 3.6, 2.25, '#ff5f93', '#ff9dbd', 5), (6.9, 3.7, 2.3, '#ff7a5c', '#ffb79c', 5), (-8.7, 1.4, 1.75, '#ffd3a8', '#fff0dc', 4.8), (8.7, 1.3, 1.8, '#ff6d9d', '#ffc4d8', 4.8), (-6.2, 1.05, 1.15, '#fff1e4', '#ffd9cf', 4.4), (6.25, 1.15, 1.2, '#fff6ee', '#ffd9e4', 4.4), (-4.75, 4.75, 1.0, '#ffc046', '#ffe6a8', 4.7), (4.8, 4.8, 1.05, '#ffd9e4', '#ffffff', 4.7), (-2.75, 5.35, 1.0, '#ff8fb5', '#ffd3e2', 5), (2.8, 5.35, 1.0, '#ff9a7c', '#ffd8c8', 5)): kipas(x, z, r_, a, b_, y)
    for x, z, r_, a, b_ in ((-6.9, 3.6, 1.2, '#fff1e4', '#ffd3df'), (6.9, 3.7, 1.25, '#fff1e4', '#ffe0c8')): kipas(x, z, r_, a, b_, 4.6, 20)

# ---------- pentas ----------
ZP = -.86; P = silinder('pentas', 1, 9, julat('pt', list(zip((0, .45, .85, 1), TM['p'])), 'Z', -4.6, ZP, .32, salut=.6), (0, 1.2, 0), n=300, b=0)
P.scale = (13, 4.4, 1); P.location.z = ZP - 4.62; P = silinder('atas', 1, .12, mat('mutiara', TM['a'], .22, salut=.7), (0, 1.2, ZP - .06), n=300, b=0); P.scale = (13, 4.41, 1)
def bibir(z, r):
    v = [(13.02 * math.cos(q), 1.2 + 4.42 * math.sin(q), z) for q in np.linspace(math.pi, 2 * math.pi, 160)]; tiub('bibir', v, r, emas('bb', z - r * 1.3, z + r * 1.3))
bibir(ZP - .03, .055)

# ---------- empat kalendar meja ----------
W, H, TB = 2.2, 2.62, .34
kertas = mat('kertas', '#fffdfa', .5); tepi = mat('tepi', '#efeae6', .65); ungu = julat('kulit', list(zip((0, .5, 1), G)), 'Z', ZP + H - .6, ZP + H + .1, .22, salut=.8); tpk = mat('tapak', G[0], .25, salut=.8); lubang = mat('lubang', TM['lb'], .5)
digit = julat('digit', list(zip((0, .55, 1), G)), 'Z', ZP + .3, ZP + 2.05, .16, salut=1); garis = emas('garis', ZP + .2, ZP + 1.95)
def tegak(o, M, z=0): o.matrix_world = M @ T3(0, -z, 0) @ R(90, 'X')
def kalendar(a, x, y, yaw):
    M = T3(x, y, ZP + .1) @ R(yaw, 'Z') @ R(-7, 'X')
    b = kotak('tapak', (W + .22, .95, .1), tpk, b=.045); b.matrix_world = T3(x, y + .16, ZP + .05) @ R(yaw, 'Z')
    p = ekstrud('belakang', bulatsudut(W + .1, H + .06, .17, 14), .09, tpk, b=.03, seg=4); tegak(p, M @ T3(0, 0, H / 2), -.2)
    for i in range(4): p = ekstrud('helai', bulatsudut(W - i * .012, H - .02 - i * .012, .13, 14), .05, tepi if i % 2 else kertas, b=.012, seg=3); tegak(p, M @ T3(0, 0, H / 2), -.13 + i * .052)
    # helaian hadapan dengan bucu terselak
    n = 60; u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); X = (u - .5) * (W - .05); Z = v * (H - .5) + .015; k = np.clip((u - v * 1.15) - .7, 0, 1); q = grid('muka', X - k * .25, -(.062 + 1.5 * k ** 1.45), Z + k * .42, kertas); q.matrix_world = M; d = q.modifiers.new('t', 'SOLIDIFY'); d.thickness = .014; d.offset = 1
    h = ekstrud('kepala', bulatsudut(W + .05, .56, .15, 14), .17, ungu, b=.045, seg=5); tegak(h, M @ T3(0, 0, H - .25), .03)
    for sx in (-.55, .55):
        l = silinder('lubang', .1, .03, lubang, n=40, b=0); tegak(l, M @ T3(sx, 0, H - .3), .125)
        g = torus('cincin', .235, .062, emas('cc', ZP + H - .2, ZP + H + .5, .6), n=80, k=20); g.matrix_world = M @ T3(sx, .02, H + .02) @ R(90, 'Y')
    for m, bv, z in ((garis, .058, .1), (digit, .012, .215)):
        t = tulis(a, FP, 2.72, m, .05, bv); lo = [min(c[i] for c in t.bound_box) for i in (0, 1)]; hi = [max(c[i] for c in t.bound_box) for i in (0, 1)]; t.matrix_world = M @ T3(0, -z, 1.07) @ R(90, 'X') @ T3(-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2)
for a, x, y, yw in zip(TAHUN, (-4.02, -1.34, 1.34, 4.02), (-.28, .12, .12, -.28), (11, 4, -4, -11)): kalendar(a, x, y, yw)

# ---------- tajuk ----------
t = tulis('Selamat Tahun Baru', FD, 1.28, julat('tj', [(0, TM['tj'][0]), (1, TM['tj'][1])], 'Z', 2.7, 3.9, .2, salut=.9), .07, .02); t.matrix_world = T3(0, -.2, 2.98) @ R(90, 'X'); print('TAJUK', t.dimensions.x, t.dimensions.y)

# ---------- jambang emas dan mutiara pada muka pentas ----------
def muka(x, k=0): return 1.2 - (4.42 + k) * math.sqrt(max(0, 1 - (x / 13.02) ** 2))
jb, mt = emas('jambang', ZP - .75, ZP), mat('mt', '#fff8ee', .18, salut=1)
NS = 9; LS = 16.6 / NS
for i in range(NS):
    a = -8.3 + i * LS; T = []
    for k in range(41): u = k / 40; x = a + u * LS; T.append((x, muka(x, .05), ZP - .13 - .36 * (1 - (2 * u - 1) ** 2)))
    tiub('jb', T, .02, jb)
    for k in range(2, 40, 3): sfera('mt', .042 if k % 2 else .055, mt if k % 2 else jb, T[k], n=12)
    sfera('ikat', .105, jb, (a, muka(a, .07), ZP - .13), n=24); c = larik('loceng', [(0, .1), (.035, .08), (.05, 0), (.075, -.12), (.09, -.16), (0, -.16)], jb, (a, muka(a, .07), ZP - .32), n=24)

# ---------- lampu gantung ----------
ml = mat('mentol', '#fff1b8', .2, emisi='#ffd977', ek=2.2); kb = mat('kabel', TM['kb'], .4)
for i in range(6):
    a = -8.4 + i * 2.8; T = [(a + u * 2.8, -.9, 4.62 - .36 * (1 - (2 * u - 1) ** 2)) for u in np.linspace(0, 1, 36)]; tiub('kabel', T, .012, kb)
    for k in range(3, 36, 6): sfera('mentol', .075, ml, (T[k][0], -.9, T[k][2] - .1), (1, 1, 1.25), n=20); silinder('soket', .032, .06, jb, (T[k][0], -.9, T[k][2] - .01), n=16, b=0)

# ---------- awan, bunga api, belon, bunga, konfeti ----------
aw = mat('awan', '#ffffff', .75, sss=.35, emisi='#fff0fb', ek=.1)
def awan(x, y, z, k, b):
    mb = D.metaballs.new('aw'); mb.resolution = mb.render_resolution = .07; mb.threshold = .35; ob = D.objects.new('aw%d' % len(D.objects), mb); bpy.context.scene.collection.objects.link(ob); mb.materials.append(aw)
    for dx, dz, r in b: e = mb.elements.new(); e.co = (dx, random.uniform(-.1, .1), dz); e.radius = r
    ob.location = (x, y, z); ob.scale = (k,) * 3
if TEMA == 'langit': awan(-6.2, 4.0, 2.3, .5, [(-1.1, 0, .7), (-.2, .35, 1), (.8, .1, .8)]); awan(5.6, 4.0, 2.0, .42, [(-1, 0, .75), (.1, .4, 1), (1, .05, .7)])
if TEMA == 'langit': awan(-6.6, 3.4, -.62, 1.15, [(-1.5, .1, .8), (-.6, .55, 1.15), (.5, .35, 1), (1.4, 0, .75), (0, 0, 1)]); awan(6.7, 3.4, -.62, 1.15, [(1.5, .1, .8), (.7, .5, 1.1), (-.4, .4, 1.05), (-1.35, 0, .72), (0, 0, 1)])
def bunga(x, y, z, r, H, n=22):
    for j, (rr, m, nn, tb) in enumerate(((r, H[0], n, .026), (r * .66, H[1], n - 6, .022), (r * .36, H[2], n - 12, .018))):
        for i in range(nn):
            q = 2 * math.pi * (i + .5 * j) / nn; a, b2 = rr * .34, rr; dx, dz = math.cos(q), math.sin(q); L_ = b2 - a
            c = silinder('sinar', tb * .35, L_, m, n=10, b=0, r2=tb); c.matrix_world = T3(x + dx * (a + b2) / 2, y - j * .08, z + dz * (a + b2) / 2) @ R(90 - math.degrees(q), 'Y'); sfera('hujung', tb * 2.1, m, (x + dx * b2, y - j * .08, z + dz * b2), n=10)
W6 = TM['k']; ks = [mat('k%d' % i, w, .3, salut=.6) for i, w in enumerate(W6)]; em = emas('serpih', -5, 5, .6)
if TEMA == 'langit': bunga(-6.05, 2.4, 3.0, 1.1, (em, ks[2], ks[0])); bunga(6.15, 2.4, 2.95, 1.15, (em, ks[0], ks[2])); bunga(-7.95, 2.6, 3.75, .6, (ks[0], ks[1], ks[2]), 16); bunga(8.0, 2.6, 3.7, .6, (ks[2], ks[1], ks[0]), 16)
if TEMA == 'zamrud': bunga(-6.75, 2.4, 3.35, .95, (em, ks[4], em)); bunga(6.75, 2.4, 3.35, .95, (em, ks[4], em))
# belon berkilat, setiap satu bertali ke pentas
BL = {n: mat('bl' + n, w, .1, l, salut=1, sss=.0) for n, w, l in zip('uemplb', TM['b'], (.1, .55, .05, .1, .1, .1))}; tl = mat('tali', '#ffffff', .5)
def belon(x, y, z, r, w):
    P = [(0, r * 1.12)] + [(r * math.sin(a) * (1 - .1 * max(0, -math.cos(a)) ** 0 * (1 if a > math.pi / 2 else 0) * (a / math.pi - .5) * 2), r * (1.12 if a < math.pi / 2 else 1.3) * math.cos(a)) for a in np.linspace(.06, math.pi - .1, 40)] + [(.035 * r, -r * 1.33), (.1 * r, -r * 1.42), (0, -r * 1.42)]
    o = larik('belon', P, BL[w], (x, y, z), n=64, sudut=0); o.rotation_euler = (0, random.uniform(-.12, .12), 0); k = random.uniform(-.12, .12); tiub('tali', [(x, y, z - r * 1.4), (x + k, y, z - r * 1.4 - .5), (x * .985 - k * .4, y, ZP + .02)], .009, tl)
for sg, S6 in ((-1, 'upemlbu'), (1, 'eubmpue')):
    for (dx, dy, z, r), w in zip(((7.25, .9, 1.75, .62), (6.25, 1.2, 1.35, .52), (8.05, 1.0, .95, .56), (7.05, .5, .55, .55), (6.0, .9, .22, .4), (7.85, .3, -.05, .42), (6.75, 1.7, 2.35, .4)), S6): belon(sg * dx, dy, z, r, w)
# bunga berlapis dan daun
def kelopak(n, m):
    u, v = np.meshgrid(np.linspace(-1, 1, 9), np.linspace(0, 1, 12)); return u, v
def bungaraya(nama, lapis):
    V_, F_, W_ = [], [], []; u, v = kelopak(9, 12); ny, nx = u.shape; i = np.arange(nx * ny).reshape(ny, nx); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    for l, (n, p, lb, na, z0) in enumerate(lapis):
        for k in range(n):
            q = 2 * math.pi * (k + .5 * (l % 2)) / n + random.uniform(-.06, .06); w = lb * np.sin(np.pi * np.clip(v * .86 + .1, 0, 1)) ** .75; X = u * w; Rr = p * v; naik = na * v ** 1.5 + .16 * lb * (u ** 2) + .02 * np.sin(u * 5 + k) * v; Y = Rr * (1 - .28 * na * v); Zz = z0 + naik * p - .12 * p * (v ** 4)
            x = X * math.cos(q) - Y * math.sin(q); y = X * math.sin(q) + Y * math.cos(q); b0 = len(V_) * nx * ny; V_.append(np.stack([x, y, Zz], -1).reshape(-1, 3)); F_.append(f + b0); W_.append(np.clip(v * .9 + .1 - l * .04, 0, 1).reshape(-1))
    me = jaring(nama, np.concatenate(V_), np.concatenate(F_)); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return me, np.concatenate(W_)
def campur(a, b, w): A, B_ = np.array(lin(a)[:3]), np.array(lin(b)[:3]); return A + (B_ - A) * w[:, None]
mb_ = mat('kelopak', '#ffffff', .5, sss=.12); atribut(mb_); BG = []
for d, h in TM['f']:
    me, w = bungaraya('bg', ((8, 1, .42, .25, 0), (7, .82, .38, .55, .04), (6, .6, .32, .95, .07), (5, .38, .24, 1.5, .1))); warna(me, campur(d, h, w)); BG.append(me)
dn = [mat('daun', '#2fae74', .4, salut=.4), mat('daun2', '#7ed3a0', .45, salut=.3), em]
def daun(x, y, z, p, arah, condong, m):
    u, v = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 16)); w = .24 * np.sin(np.pi * v ** .8) ** .9; o = grid('daun', u * w, v, .1 * np.abs(u) + .22 * np.sin(v * 2.4) - .1, m); o.matrix_world = T3(x, y, z) @ R(90, 'X') @ R(arah, 'Z') @ R(condong, 'X') @ Matrix.Scale(p, 4)
def kuntum(x, y, z, r, k):
    o = obj('bunga', BG[k], mb_); o.matrix_world = T3(x, y, z) @ R(random.uniform(-14, 14), 'Z') @ R(76 + random.uniform(-12, 12), 'X') @ R(random.uniform(0, 72), 'Z') @ Matrix.Scale(r, 4)
    for i in range(9): q = i * 2.4; d = r * .05 * math.sqrt(i); c = o.matrix_world @ Vector((d / r * math.cos(q), d / r * math.sin(q), .2)); sfera('sari', r * .042, em, c, n=8)
def gugus(L, D_):
    for x, z, r, k in L: y = muka(x, .16) - r * .2; kuntum(x, y, z, r, k)
    for x, z, p, a, c, m in D_: daun(x, muka(x, .06) + .04, z, p, a, c, dn[m])
for sg in (-1, 1):
    q = lambda k: k if sg < 0 else (k + 2) % 5
    gugus([(sg * 7.5, ZP - .1, .56, q(0)), (sg * 6.72, ZP - .16, .4, q(4)), (sg * 6.98, ZP + .3, .36, q(2)), (sg * 7.72, ZP + .55, .4, q(3)), (sg * 6.18, ZP - .04, .27, q(1)), (sg * 7.75, ZP - .84, .38, q(1))],
          [(sg * 6.2, ZP - .02, .75, sg * 78, 14, 0), (sg * 6.5, ZP + .1, .72, sg * 48, 14, 1), (sg * 6.7, ZP - .32, .7, sg * 122, 14, 0), (sg * 6.9, ZP + .45, .66, sg * 25, 10, 2), (sg * 7.1, ZP - .5, .8, sg * 150, 14, 1), (sg * 7.4, ZP + .7, .72, sg * 10, 10, 0), (sg * 5.95, ZP - .05, .5, sg * 96, 14, 2)])
    gugus([(sg * 7.35, -4.02, .52, q(1)), (sg * 6.72, -4.22, .34, q(2)), (sg * 7.6, -3.3, .36, q(0)), (sg * 7.0, -3.62, .25, q(3))],
          [(sg * 6.6, -4.0, .75, sg * 72, 14, 0), (sg * 6.9, -3.7, .7, sg * 42, 14, 1), (sg * 7.3, -3.2, .7, sg * 14, 12, 0), (sg * 6.75, -3.95, .6, sg * 56, 14, 2)])
def bebas(x, z): return not (abs(x) < 5.4 and -1.3 < z < 4.0) and not z < -1.05
i = 0
while i < 60:
    x, z = random.uniform(-8.1, 8.1), random.uniform(-1.0, 4.4)
    if not bebas(x, z): continue
    i += 1; a, b2 = random.uniform(.06, .1), random.uniform(.14, .24); u, v = np.meshgrid(np.linspace(-1, 1, 10), np.linspace(-1, 1, 14)); q = grid('kf', u * a / 2, v * b2 / 2, .05 * np.sin(v * 2.6), random.choice(ks + [em, em])); d = q.modifiers.new('t', 'SOLIDIFY'); d.thickness = .012; q.location = (x, random.uniform(-1.6, .2), z); q.rotation_euler = [random.uniform(0, 6.28) for _ in range(3)]
def kilau(x, y, z, r, a=8):
    T = [];
    for j in range(64): q = 2 * math.pi * j / 64; d = r * (.16 + .84 * abs(math.cos(2 * q)) ** 5); T.append((d * math.cos(q), d * math.sin(q)))
    o = ekstrud('kl', T, r * .22, em, b=r * .05, seg=3); o.matrix_world = T3(x, y, z) @ R(90, 'X') @ R(a, 'Z')
for x, z, r in ((-4.95, 3.75, .2), (4.95, 3.72, .2), (-5.05, 2.35, .14), (5.05, 2.4, .14)): kilau(x, -.6, z, r)

# ---------- cahaya, kamera ----------
w = D.worlds.new('w'); s.world = w; w.use_nodes = True; B = w.node_tree.nodes['Background']; B.inputs['Color'].default_value = lin(TM['w']); B.inputs['Strength'].default_value = .62
cahaya('AREA', (-9, -15, 15), (0, 0, .5), 2300, 6, TM['l'][0]); cahaya('AREA', (13, -10, 7), (0, 0, .5), 620, 8, TM['l'][1]); cahaya('AREA', (0, 3.6, 6.5), (0, 0, 0), 260, 5, TM['l'][2])
s.camera = kamera((0, -40, 5), (0, 0, 0), 90.7); s.render.resolution_x = PX; s.render.resolution_y = round(PX * 9 / 16); s.cycles.samples = SAMPEL; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04 if SAMPEL > 20 else .1; s.cycles.max_bounces = 5
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = KELUAR
t0 = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', round(time.time() - t0), 's')
