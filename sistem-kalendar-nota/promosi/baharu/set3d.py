"""Set 3D carousel versi baharu: satu adegan setiap slaid, disambung oleh satu garisan dakwat.
Guna: python set3d.py <slaid 1..11> <px> <keluar.png> <folder gambar skrin> [sampel]
Koordinat: slaid = 10 × 10 unit, x kanan, y atas, z ke arah kamera. Perlu bpy; fon: jalankan fon.py dahulu."""
import os, sys, time
SINI = os.path.dirname(os.path.abspath(__file__)); R3 = os.path.join(SINI, '../../alat/render3d'); sys.path.insert(0, R3)
import bpy
from asas3d import *
NO, PX, KELUAR, SS = int(sys.argv[1]), int(sys.argv[2]), os.path.abspath(sys.argv[3]), os.path.abspath(sys.argv[4])
SAMPEL = int(sys.argv[5]) if len(sys.argv) > 5 else 40
s = mula(); s.view_settings.view_transform = 'Standard'
I = Matrix.Identity(4); T3 = lambda x, y, z=0: Matrix.Translation((x, y, z))
def P3(x, y, z=0, roll=0, yaw=0, pitch=0, k=1):
    """letak: roll = pusing atas meja, yaw/pitch = condong ke kiri-kanan / atas-bawah"""
    return T3(x, y, z) @ Matrix.Rotation(math.radians(roll), 4, 'Z') @ Matrix.Rotation(math.radians(yaw), 4, 'Y') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Scale(k, 4)

# ---------- peranti dan logo daripada skrip sedia ada ----------
src = open(os.path.join(R3, 'peranti.py')).read(); exec(src[src.index('perak = mat('):src.index('def tegak(')])
LOGO = open(os.path.join(R3, 'logo.py')).read(); LOGO = LOGO[LOGO.index('def P('):LOGO.index("cahaya('AREA'")].replace('SINI', 'R3')
def logo3d(M): exec(LOGO, {**globals(), 'M': M})
def pasangsemua(L, M):
    for o in L: o.matrix_world = M @ o.matrix_basis

# ---------- warna ----------
LATAR = {1: '#ffc61a', 2: '#ff6a52', 3: '#17c08c', 4: '#38a4ff', 5: '#ff9a35', 6: '#ff78ac', 7: '#a5dc37', 8: '#fff1d6', 9: '#22c7cf', 10: '#ab93ff', 11: '#ffc61a'}
dakwat = mat('dakwat', '#1029b0', .14, salut=1); tinta = mat('tinta', '#07187c', .9); tinta.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0; putih = mat('putih', '#ffffff', .3, salut=.6); merah = mat('merah', '#f0202e', .2, salut=1); emas = mat('emas', '#ffb400', .2, .35, salut=1); besi = mat('besi', '#e9edf4', .16, .8, salut=.6)

# ---------- garisan dakwat dari slaid 1 hingga 11 (x global = (slaid−1)·10 + x) ----------
G = {1: [(-3.2, -2.25, .5), (-3.85, -1.3, .16), (-3.5, .2, .16), (-1.9, 1.45, .16), (.7, 1.75, .16), (2.9, .9, .16), (3.35, -1.0, .16), (3.1, -2.6, .16)], 2: [(-5, -3.1), (-2.6, -2.2), (-.4, -3.0), (2.4, -3.75)], 3: [(-5, -2.5), (-3.2, -1.1), (-1.4, -1.5), (1, -3.1)], 4: [(-5, -2.4), (-3.4, -3.0), (-1.2, -1.8), (.2, .3), (2.4, 1.5)],
     5: [(-5, .8), (-3.9, -.5), (-3.3, -2.1), (-1.2, -3.1), (2.4, -2.6)], 6: [(-5, -1.6), (-3.2, -.2), (0, .3), (3.1, .2)], 7: [(-5, -1.3), (-3.6, -2.9), (-.9, -3.5), (2.2, -3.6)], 8: [(-5, -2.7), (-2.6, -3.2), (0, -2.6), (2.6, -3.2)], 9: [(-5, -2.7), (-3.5, -1.6), (-1.2, -1.9), (1.4, -3.3)],
     10: [(-5, -2.9), (-3.2, -3.5), (0, -3.2), (3, -3.6)], 11: [(-5, -2.7), (-4.0, -2.0), (-3.5, -.2), (-2.6, 1.55), (.2, 1.95), (2.9, 1.6), (4.0, .0), (3.85, -1.8), (3.05, -3.0, .5)]}
def garis(n):
    P = [((k - n) * 10 + p[0], p[1], p[2] if len(p) > 2 else .16) for k in range(max(1, n - 1), min(11, n + 1) + 1) for p in G[k]]
    o = []
    for i in range(len(P) - 1):           # Catmull-Rom (sentripetal ringkas)
        a, b, c, d = [Vector(P[max(0, min(len(P) - 1, i + j))]) for j in (-1, 0, 1, 2)]
        for t in np.linspace(0, 1, 40, endpoint=False): o.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    o.append(P[-1]); o = [p for p in o if -7 < p[0] < 7]
    # jika garisan melintas dirinya, bahagian kemudian dinaikkan
    for i in range(len(o)):
        for j in range(0, i - 30):
            if (o[i][0] - o[j][0]) ** 2 + (o[i][1] - o[j][1]) ** 2 < .5 ** 2: q = 1 - math.dist(o[i][:2], o[j][:2]) / .5; o[i] = (o[i][0], o[i][1], max(o[i][2], .16 + .3 * (3 * q * q - 2 * q ** 3)))
    # garisan dakwat: lebar berubah seperti sapuan berus, bahagian atas agak rata
    L = [0]
    for a, b in zip(o, o[1:]): L.append(L[-1] + math.dist(a, b))
    x0 = o[0][0] + n * 10; J = [.185 + .055 * math.sin((p[0] + n * 10) * .83 + p[1] * .6) + .03 * math.sin((p[0] + n * 10) * 1.9 - p[1]) for p in o]
    if n == 1: J = [j * min(1, .25 + (l - L[0]) / .9) for j, l in zip(J, L)]
    if n == 11: J = [j * min(1, .25 + (L[-1] - l) / .9) for j, l in zip(J, L)]
    return puffy([(p[0], p[1], p[2] - .03) for p in o], J, dakwat, pipih=.62)

# ---------- tulisan timbul ----------
FD = D.fonts.load(os.path.join(SINI, 'dela.ttf')); FP = D.fonts.load(os.path.join(SINI, 'poppins.ttf'))
def tulis(t, x, y, z=.0, saiz=1, m=None, M=I, rata='LEFT', fon=FD, tebal=.05, jarak=1, had=None):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = fon; c.size = saiz; c.align_x = rata; c.resolution_u = 12; c.space_character = jarak; c.extrude = tebal
    o = D.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m or tinta); bpy.context.view_layer.update()
    if had and o.dimensions.x > had: c.size = saiz * had / o.dimensions.x; bpy.context.view_layer.update()
    o['lebar'] = o.dimensions.x; o.matrix_world = M @ T3(x, y, z + tebal); return o
def tajuk(L, saiz=1.42, x=-4.42, y=3.28, jarak=.97, had=8.85):
    for i, t in enumerate(L): tulis(t, x, y - i * saiz * jarak, 0, saiz, had=had)
def tag(t, x, y, z=.25, roll=-5, k=1, m=None):
    """label merah timbul"""
    M = P3(x, y, z, roll, 0, 0, k); o = tulis(t, 0, -.17, .1, .5, putih, M, 'CENTER', tebal=.03); w = o['lebar'] + .62
    b = ekstrud('tag', bulatsudut(w, .86, .422, 18), .2, m or merah, b=.07, seg=6); b.matrix_world = M; return w * k

# ---------- bahan bertekstur ----------
def gambar(f, kasar=.55, alfa=False, pancar=0, salut=0, gama=1, tepu=1):
    m = mat('g', '#ffffff', kasar, salut=salut); N, L, b = nod(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f); t.interpolation = 'Cubic'; c = t.outputs['Color']
    if gama != 1: q = N.new('ShaderNodeGamma'); q.inputs['Gamma'].default_value = gama; L.new(c, q.inputs['Color']); c = q.outputs['Color']   # imbangi cahaya set supaya warna kertas sama dengan skrin
    if tepu != 1: q = N.new('ShaderNodeHueSaturation'); q.inputs['Saturation'].default_value = tepu; L.new(c, q.inputs['Color']); c = q.outputs['Color']
    L.new(c, b.inputs['Base Color'])
    if alfa: L.new(t.outputs['Alpha'], b.inputs['Alpha'])
    if pancar: L.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = pancar
    return m
def papan(f, w, h, r, M, tebal=.12, tepi=None, inset=0, pancar=.12):
    """papan putih timbul dengan gambar di mukanya"""
    b = ekstrud('pp', bulatsudut(w, h, r, 18), tebal, tepi or putih, b=min(.05, tebal * .4), seg=5); b.matrix_world = M @ T3(0, 0, -tebal / 2)
    T = bulatsudut(w - .02, h - .02, r, 18); me = dari('mk', [(x, y, 0) for x, y in T], [tuple(range(len(T)))]); u = me.uv_layers.new(name='UV')
    for l in me.loops: x, y = T[l.vertex_index]; u.data[l.index].uv = ((x / w) * (1 - 2 * inset) + .5, (y / h) * (1 - 2 * inset) + .5)
    o = obj('mk', me, gambar(f, .5, pancar=pancar)); o.matrix_world = M @ T3(0, 0, .004)
def helai(f, w, h, M, lengkung=.18, puntir=0):
    """helaian kertas melengkung"""
    n = 40; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); X = u * w / 2; Y = v * h / 2; Z = lengkung * (np.abs((v + 1) / 2) ** 2.2) + lengkung * .5 * ((1 - v) / 2) ** 3 + puntir * u * v
    o = grid('hl', X, Y, Z, gambar(f, .6, pancar=0, gama=1.55, tepu=1.12)); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .018; md.offset = -1; o.matrix_world = M; return o
def puffy(P, J, m, M=I, k=40, pipih=1):
    """tiub dengan jejari berubah (bulan sabit, sinar)"""
    P = [Vector(p) for p in P]; n = len(P); v = []; f = []; up = Vector((0, 0, 1))
    for i, p in enumerate(P):
        t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); a = t.cross(up).normalized(); b = up
        for j in range(k): q = 2 * math.pi * j / k; v.append(p + a * math.cos(q) * J[i] + b * math.sin(q) * J[i] * pipih)
    for i in range(n - 1):
        for j in range(k): f.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j))
    f.append(tuple(range(k))); f.append(tuple((n - 1) * k + j for j in range(k)))
    me = dari('pf', v, f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = licin(obj('pf', me, m), 0); o.matrix_world = M; return o
def sabit(M, R=2, m=None):
    A = np.radians(np.linspace(38, 322, 160)); J = [R * .36 * max(.012, math.sin(math.pi * i / 159)) ** .72 for i in range(160)]; return puffy([(R * math.cos(a), R * math.sin(a), 0) for a in A], J, m or emas, M)
def bintang(M, r=.5, m=None, n=5, dalam=.5):
    T = [((r if i % 2 == 0 else r * dalam) * math.cos(math.pi / 2 + i * math.pi / n), (r if i % 2 == 0 else r * dalam) * math.sin(math.pi / 2 + i * math.pi / n)) for i in range(2 * n)]
    o = ekstrud('bt', T, r * .42, m or emas, b=r * .16, seg=7); o.matrix_world = M; return o
def lentur(P, k=10):                       # profil licin (Catmull-Rom)
    o = []; V = [Vector((*p, 0)) for p in P]
    for i in range(len(V) - 1):
        a, b, c, d = V[max(0, i - 1)], V[i], V[i + 1], V[min(len(V) - 1, i + 2)]
        for t in np.linspace(0, 1, k, endpoint=False): q = .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); o.append((max(0, q[0]), q[1]))
    return o + [tuple(P[-1])]
def loceng(M, m=None):
    m = m or mat('loceng', '#ffae00', .34, 0, .22); L = [larik('lc', lentur([(0, 1.28), (.2, 1.27), (.42, 1.2), (.6, 1.05), (.71, .82), (.76, .5), (.8, .1), (.88, -.25), (1.04, -.52), (1.18, -.66), (1.22, -.76), (1.18, -.85), (1.08, -.88)]) + [(.9, -.86), (0, -.8)], m, n=192, sudut=0), torus('cc', .2, .075, m, (0, 0, 1.42), (math.pi / 2, 0, 0)), sfera('dl', .3, merah, (0, 0, -1.0)), torus('jl', .81, .035, putih, (0, 0, .1), n=128)]
    pasangsemua(L, M @ Matrix.Rotation(-math.pi / 2, 4, 'X'))
def awan(M, m=None):
    bm = bmesh.new()
    for x, y, r in ((-1.15, -.1, .62), (-.45, .38, .82), (.45, .22, .74), (1.15, -.12, .6), (0, -.22, .62), (.62, -.28, .52), (-.62, -.28, .52)):
        q = bmesh.new(); bmesh.ops.create_uvsphere(q, u_segments=48, v_segments=24, radius=r); bmesh.ops.translate(q, verts=q.verts, vec=(x, y, 0)); me = D.meshes.new('q'); q.to_mesh(me); q.free(); bm.from_mesh(me)
    me = D.meshes.new('awan'); bm.to_mesh(me); bm.free(); o = obj('awan', me, m or mat('awan', '#ffffff', .55)); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .045; r.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .6; q.iterations = 14; o.matrix_world = M @ Matrix.Scale(.75, 4, (0, 0, 1)); return o
def matahari(M, r=1.2):
    m = mat('mth', '#ffd21f', .3, salut=.8); L = [sfera('mt', r, m, n=64, sk=(1, 1, .6))]
    for i in range(12): a = i * math.pi / 6; q = r * (1.62 if i % 2 else 1.72); L.append(tiub('sn', [(math.cos(a) * r * 1.28, math.sin(a) * r * 1.28, 0), (math.cos(a) * (r * 1.28 + q) / 2, math.sin(a) * (r * 1.28 + q) / 2, 0), (math.cos(a) * q, math.sin(a) * q, 0)], .13 * r, m))
    pasangsemua(L, M)
def titis(M, r=.22, m=None):
    o = larik('tt', [(0, 2.5 * r)] + [(r * math.sin(a) * (1 if a > 1.2 else .5 + .5 * a / 1.2), r * math.cos(a) * (1.0 if a > 1.2 else 1 + (1.2 - a) * 1.15)) for a in np.linspace(.12, math.pi, 28)], m or mat('air', '#2f8dff', .12, salut=1), sudut=0); o.matrix_world = M @ Matrix.Rotation(-math.pi / 2, 4, 'X'); return o
def pin(M):
    a0 = math.radians(-32); T = [(1.0 * math.cos(a), 1.0 * math.sin(a)) for a in np.linspace(a0, math.pi - a0, 60)] + [(0, -1.95)]
    b = ekstrud('pin', T, .55, merah, b=.2, seg=8); c = silinder('lb', .43, .6, putih, b=.06); pasangsemua([b, c], M)

# ---------- stilus dan sepuluh alat tulis: hujung di (0,0), badan ke arah −y ----------
Rx = Matrix.Rotation(-math.pi / 2, 4, 'X')
def putar(bah, M, n=72, sk=(1, 1, 1)):
    for m, P in bah: o = larik('al', P, m, n=n, sudut=28); o.matrix_world = M @ Rx @ Matrix.Diagonal((*sk, 1))
def stilus(M, m=None):
    b = m or putih; putar([(mat('mt2', '#c9ced8', .35), [(0, 0), (.022, -.015), (.05, -.12), (.115, -.42)]), (b, [(.115, -.42), (.15, -.56), (.17, -.75), (.17, -5.2), (.15, -5.36), (.1, -5.42), (0, -5.43)]), (merah, [(.172, -4.55), (.178, -4.57), (.178, -4.72), (.172, -4.74)])], M)
def kot(nama, x0, x1, y0, y1, z, m, M, b=.02): o = kotak(nama, (x1 - x0, y1 - y0, z), m, b=b); o.matrix_world = M @ T3((x0 + x1) / 2, (y0 + y1) / 2, 0)
def alat(id, M):
    A = lambda h, k=.3, l=0, sa=.7: mat('a' + h, h, k, l, sa)
    if id == 'bebola': putar([(besi, [(0, 0), (.03, -.02), (.05, -.12), (.13, -.45), (.2, -.62)]), (A('#26315f'), [(.2, -.62), (.26, -.7), (.27, -1.7), (.25, -1.75)]), (putih, [(.25, -1.75), (.27, -1.8), (.27, -6), (0, -6)])], M)
    if id == 'dakwat':
        T = [(0, 0), (.07, -.16), (.2, -.55), (.23, -.85), (.17, -1.2), (-.17, -1.2), (-.23, -.85), (-.2, -.55), (-.07, -.16)]; o = ekstrud('nb', T[::-1], .07, emas, b=.02); o.matrix_world = M @ T3(0, 0, .12); kot('ct', -.012, .012, -.78, -.12, .1, A('#6b4a00'), M @ T3(0, 0, .12), 0); q = silinder('lb', .05, .1, A('#6b4a00'), b=.005); q.matrix_world = M @ T3(0, -.82, .12)
        putar([(A('#16235c'), [(0, -.9), (.17, -1.0), (.24, -1.3), (.25, -1.75)]), (emas, [(.25, -1.75), (.29, -1.78), (.29, -1.9), (.27, -1.93)]), (A('#1c49d8'), [(.27, -1.93), (.3, -2.1), (.31, -6), (0, -6)])], M)
    if id == 'khat': o = ekstrud('kh', [(-.23, 0), (.23, -.42), (.23, -.62), (-.23, -.62)][::-1], .16, A('#123f3c'), b=.02); o.matrix_world = M; kot('kb', -.25, .25, -6, -.6, .3, A('#0b9488'), M, .05); kot('kc', -.255, .255, -1.5, -1.3, .31, emas, M, .02)
    if id == 'pensel': putar([(A('#3a3f4d'), [(0, 0), (.02, -.02), (.075, -.24)]), (A('#f3cf9a', .6, 0, 0), [(.075, -.24), (.27, -.86)])], M, 72); putar([(A('#ffb400'), [(.27, -.84), (.285, -.9), (.285, -6), (0, -6)])], M, 6)
    if id == 'berus': putar([(A('#ff3b86', .5, 0, .2), [(0, 0), (.05, -.12), (.17, -.45), (.27, -.85), (.27, -1.1), (.2, -1.35)]), (besi, [(.2, -1.33), (.225, -1.36), (.225, -1.5), (.24, -1.52), (.24, -1.58), (.225, -1.6), (.225, -2.1), (.2, -2.14)]), (A('#a4562a'), [(.2, -2.14), (.25, -2.6), (.24, -3.6), (.16, -6), (0, -6)])], M)
    if id == 'penanda': putar([(A('#c41525', .6), [(0, 0), (.09, -.02), (.12, -.1), (.12, -.4)]), (putih, [(.12, -.36), (.2, -.42), (.27, -.75), (.3, -.95)]), (A('#f0202e'), [(.3, -.95), (.33, -1), (.33, -6), (0, -6)])], M)
    if id == 'stabilo': o = ekstrud('st', [(-.14, 0), (.14, -.2), (.14, -.5), (-.14, -.5)][::-1], .16, A('#ffe600', .5), b=.02); o.matrix_world = M; kot('s1', -.24, .24, -.95, -.45, .32, A('#30343f'), M, .06); kot('s2', -.34, .34, -6, -.9, .42, A('#ffde0a'), M, .1)
    if id == 'krayon': putar([(A('#ff8a00', .55, 0, .2), [(0, 0), (.1, -.01), (.13, -.06), (.24, -.7), (.28, -.72), (.28, -1.2)]), (A('#ffb35c', .6, 0, 0), [(.285, -1.2), (.3, -1.22), (.3, -6), (0, -6)]), (A('#5a2f00', .6, 0, 0), [(.301, -1.4), (.306, -1.41), (.306, -1.5), (.301, -1.51)]), (A('#5a2f00', .6, 0, 0), [(.301, -1.62), (.306, -1.63), (.306, -1.72), (.301, -1.73)])], M)
    if id == 'catair': putar([(A('#1fa9e8', .35, 0, .5), [(0, 0), (.03, -.1), (.13, -.42), (.24, -.8), (.23, -1.05), (.16, -1.3)]), (emas, [(.16, -1.28), (.185, -1.3), (.2, -1.9), (.185, -1.95)]), (A('#12b7a6'), [(.185, -1.95), (.24, -2.4), (.23, -3.4), (.14, -6), (0, -6)])], M)
    if id == 'semburan': putar([(putih, [(0, 0), (.1, 0), (.12, -.03), (.12, -.26), (.15, -.3), (.15, -.34)]), (besi, [(.15, -.34), (.28, -.42), (.38, -.6), (.41, -.68), (.43, -.72)]), (A('#7b45e6'), [(.4, -.74), (.42, -.8), (.42, -6), (0, -6)])], M)

def monitor(f, M):
    w, h = 3.2, 2.0
    pasang([(ekstrud('b', bulatsudut(w + .16, h + .36, .1, 14), .12, putih, b=.035, seg=5), T3(0, -.1, -.07)), (ekstrud('h', bulatsudut(w + .07, h + .07, .06, 14), .02, hitam, b=.005), T3(0, 0, .0)), (muka(f, w, h, .035), T3(0, 0, .0125)),
            (ekstrud('lh', [(-.3, 0), (.3, 0), (.38, -.62), (-.38, -.62)][::-1], .09, besi, b=.02), T3(0, -1.2, -.12)), (ekstrud('tp', bulatsudut(1.35, .16, .07), .5, besi, b=.03), T3(0, -1.82, .02))], M)
def pusingan(M, R, r, m):
    for q in (0, 180):
        o = torus('ps', R, r, m, a0=math.radians(18), a1=math.radians(150)); o.matrix_world = M @ Matrix.Rotation(math.radians(q), 4, 'Z')
        a = math.radians(18); c = silinder('kp', r * 2.7, r * 5.2, m, r2=.01, b=0, n=64); c.matrix_world = M @ Matrix.Rotation(math.radians(q), 4, 'Z') @ T3(R * math.cos(a) + math.sin(a) * r * 1.6, R * math.sin(a) - math.cos(a) * r * 1.6, 0) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
        q2 = sfera('hj', r, m); q2.matrix_world = M @ Matrix.Rotation(math.radians(q), 4, 'Z') @ T3(R * math.cos(math.radians(150)), R * math.sin(math.radians(150)), 0)
# ---------- slaid ----------
def pembaris(M, cm=12):
    w = cm * .5; m = mat('plastik', '#ffffff', .05, lut=.0, salut=1); o = ekstrud('pb', bulatsudut(w + .3, .95, .08), .06, mat('pbr', '#ffffff', .15, salut=1), b=.015); o.matrix_world = M; t = mat('tk', '#1230b4', .5)
    for i in range(cm * 10 + 1): h = .3 if i % 10 == 0 else .22 if i % 5 == 0 else .13; q = kotak('g', (.012 if i % 10 else .02, h, .004), t, b=0); q.matrix_world = M @ T3(-w / 2 + i * .05, .455 - h / 2, .032)
    for i in range(cm + 1): tulis(str(i), -w / 2 + i * .5, -.02, .026, .19, t, M, 'CENTER', FP, .002)
def S(n): return os.path.join(SS, n)
if NO == 1:
    tajuk(['Calendar Note'], 1.6, y=3.22); logo3d(P3(-.05, -1.2, 1.15, -5, -15, 9, 1.58)); stilus(P3(-3.2, -2.25, .62, -42, 0, 18, 1.75)); tag('Versi baharu', 2.75, .95, 2.6, 7, 1.0)
    bintang(P3(3.85, -1.0, .7, 14, -20, 0), .5); bintang(P3(-4.1, 1.35, .5, -12, 20, 0), .36, putih)
elif NO == 2: tajuk(['Kalendar', 'ikut negeri']); tablet(S('tab-kosong.png'), P3(.25, -1.5, 1.7, 6, -10, -9, 2.72)); pin(P3(3.5, 1.6, 2.6, -10, -22, 8, .82))
elif NO == 3: tajuk(['Tarikh', 'Hijrah'], 1.5); sabit(P3(-.05, -1.8, 1.05, 24, -10, 0, 1.0), 2.12); telefon(S('tel-penting.png'), P3(2.15, -.75, 2.1, -7, -16, -4, 2.8)); bintang(P3(-.45, -1.5, .9, 12, 18, 0), .58); bintang(P3(-3.7, -3.1, .5, -10, -18, 0), .36, putih)
elif NO == 4:
    tajuk(['Peringatan', 'berbunyi']); loceng(P3(-1.6, -1.95, 1.4, 14, 0, -16, 1.4)); telefon(S('tel-dering.png'), P3(2.5, -1.3, 1.4, -6, -15, -4, 2.62))
    for i, r in enumerate((2.25, 2.72)): torus('bny', r, .085, putih, a0=math.radians(150), a1=math.radians(203)).matrix_world = P3(-1.6, -1.95, .5, 14)
elif NO == 5:
    tajuk(['Waktu solat', 'dan cuaca']); matahari(P3(3.55, 1.35, .9, 8, 0, 0), .95); awan(P3(2.65, .42, 2.4, 0, 0, 0, .98))
    papan(S('kad-kini.png'), 7.6, 7.6 * 534 / 1098, .55, P3(-.4, -1.98, 1.5, 4, 8, -8), .18, inset=.012)
    for x, y in ((1.95, -.52), (2.75, -.68), (3.55, -.48)): titis(P3(x, y - .12, 2.75, 0), .15)
elif NO == 6:
    tajuk(['29 reka', 'bentuk nota'])
    for n, x, y, z, r, w in (('geo', -2.45, -1.5, .3, 13, 2.85), ('angkasa', 2.75, -1.42, .35, -12, 2.85), ('belon', .3, -1.36, .7, 3, 2.85), ('taman', -2.95, -2.12, 1.15, 8, 2.95), ('laporan', 3.0, -2.04, 1.3, -8, 2.95), ('pantai', .05, -1.94, 1.9, -2, 3.0)): helai(S(f'h-{n}.png'), w, w * 1131 / 800, P3(x, y, z, r, 0, 0), .28, .05)
elif NO == 7: tajuk(['Tulis', 'dengan pen']); tablet(S('tab-pen.png'), P3(-.1, -1.74, 1.7, -5, 8, -8, 2.7)); stilus(P3(1.27, -1.19, 2.45, 47, 0, 24, 1.75)); pembaris(P3(4.15, 2.75, .4, -60, 0, 0, 1.0), 15); tag('Baharu', 1.0, 3.72, .5, 5, 1.05)
elif NO == 8:
    grid('strok', np.array([[-5, 5]] * 2), np.array([[-5, -5], [5, 5]]), np.full((2, 2), .012), gambar(S('strok10.png'), .6, True)); tajuk(['10 jenis berus'], 1.6, y=3.22)
    for i, n in enumerate(('bebola', 'dakwat', 'khat', 'pensel', 'berus', 'penanda', 'stabilo', 'krayon', 'catair', 'semburan')): alat(n, P3(-4.18 + i * .929, -1.35 + .28 * math.sin(i * 1.1), .55, 0, 0, 7, 1))
    tag('Baharu', 3.5, 2.42, .35, 5, .95)
elif NO == 9:
    tajuk(['Makluman', 'kemas kini']); pusingan(P3(.9, -1.75, .6, 30, 0, 0), 2.55, .17, putih); telefon(S('tel-mac2.png'), P3(.9, -1.85, 1.5, 5, 12, -5, 2.3)); papan(S('makluman.png'), 8.1, 8.1 * 330 / 1300, .5, P3(-.2, -1.25, 3.0, -3, 7, -5), .16, inset=0)
    tag('Baharu', 3.45, 3.72, .9, 6, 1.1)
elif NO == 10: tajuk(['Semua', 'peranti'], 1.5); monitor(S('lap-kal.png'), P3(.6, -1.42, 1.0, 2, -8, -6, 2.05)); tablet(S('tab-pen.png'), P3(-2.4, -2.35, 2.2, 6, 12, -6, 1.42)); telefon(S('tel-nota.png'), P3(3.45, -1.75, 2.6, -7, -14, -4, 1.6))
elif NO == 11:
    tajuk(['Imbas QR'], 1.6, y=3.22); M = P3(0, -1.25, .5, 0); b = ekstrud('kq', bulatsudut(4.7, 4.7, .5, 18), .3, putih, b=.09, seg=6); b.matrix_world = M
    o = grid('qr', np.array([[-1.97, 1.97]] * 2), np.array([[-1.97] * 2, [1.97] * 2]), np.zeros((2, 2)), gambar(S('qr.png'), .7, True)); o.matrix_world = M @ T3(0, 0, .156)
    stilus(P3(3.05, -3.0, .6, 44, 0, 18, 1.75)); bintang(P3(3.9, 2.2, .7, 14, -20, 0), .5); bintang(P3(-4.1, 1.55, .5, -12, 20, 0), .36, putih)
if NO != 11 or True: garis(NO)

# ---------- latar, cahaya, kamera ----------
w = mat('latar', LATAR[NO], .8); grid('latar', np.array([[-30, 30]] * 2), np.array([[-30] * 2, [30] * 2]), np.zeros((2, 2)), w)
W = D.worlds.new('w'); s.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1); W.node_tree.nodes['Background'].inputs['Strength'].default_value = .42
cahaya('AREA', (-8, 12, 20), (0, 0, 0), 3900, 5, '#fff8ee'); cahaya('AREA', (13, -3, 14), (0, 0, 0), 700, 8, '#eaf2ff')
s.camera = kamera((0, 0, 32), (0, 0, 0), 115.2); s.camera.rotation_euler = (0, 0, 0)
s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('BEBENANG', 4)); s.render.resolution_x = s.render.resolution_y = PX; s.cycles.samples = SAMPEL; s.cycles.adaptive_threshold = .04 if SAMPEL > 20 else .1; s.cycles.max_bounces = 5
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = KELUAR
if os.environ.get('PETAK'):             # render sebahagian sahaja: x0,y0,x1,y1 (0..1, dari bawah kiri); saiz gambar kekal
    r = s.render; r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = map(float, os.environ['PETAK'].split(',')); r.image_settings.color_mode = 'RGBA'
t0 = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', NO, round(time.time() - t0), 's')
