"""Latar 3D poster "AKAN DATANG" versi Pro: halaman nota sebenar (halaman.mjs) sebagai kipas pad 3D, medallion logo dan tajuk emas.
Guna: python set3d.py <px> <keluar.png> [sampel]   (perlu bpy; medan 10 × 10 unit, kamera dari atas)"""
import os, sys, time
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(SINI, '../../alat/render3d'))
import bpy
from asas3d import *
PX, KELUAR = int(sys.argv[1]), os.path.abspath(sys.argv[2]); SAMPEL = int(sys.argv[3]) if len(sys.argv) > 3 else 40
s = mula(); s.view_settings.view_transform = 'Standard'; random.seed(4)
T3 = lambda x, y, z=0: Matrix.Translation((x, y, z)); R = lambda d, p: Matrix.Rotation(math.radians(d), 4, p)
def P3(x, y, z=0, roll=0, yaw=0, pitch=0, k=1): return T3(x, y, z) @ R(roll, 'Z') @ R(yaw, 'Y') @ R(pitch, 'X') @ Matrix.Scale(k, 4)
def gambar(f, kasar=.55, gama=1, pancar=0, alfa=False):
    m = mat('g', '#ffffff', kasar); N, L, b = nod(m); t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f); t.interpolation = 'Cubic'; c = t.outputs['Color']
    if gama != 1: q = N.new('ShaderNodeGamma'); q.inputs['Gamma'].default_value = gama; L.new(c, q.inputs['Color']); c = q.outputs['Color']
    L.new(c, b.inputs['Base Color'])
    if pancar: L.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = pancar
    if alfa: L.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return m
def emasan(nama, y0, y1, H=('#a8640a', '#f3b21f', '#fff0b0', '#ffc93c', '#c47d0c'), paksi='Y', logam=.45, kasar=.2):
    """emas bergradien: permukaan rata tetap berkilau seperti logam"""
    m = mat(nama, H[1], kasar, logam, salut=.7); N, L, b = nod(m); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], x.inputs[0]); q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = y0; q.inputs[2].default_value = y1; L.new(x.outputs[paksi], q.inputs[0])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = lin(H[0]); e[1].color = lin(H[-1])
    for i, c in enumerate(H[1:-1], 1): k = e.new(i / (len(H) - 1)); k.color = lin(c)
    L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); return m
FD = D.fonts.load(os.path.join(SINI, '../baharu/dela.ttf'))
def tulis(t, x, y, z, saiz, m, m2, lebar=None, tebal=.16):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = FD; c.size = saiz; c.align_x = 'CENTER'; c.resolution_u = 14; c.extrude = tebal; c.bevel_depth = .022; c.bevel_resolution = 4
    o = D.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); bpy.context.view_layer.update()
    if lebar: c.size = saiz * lebar / o.dimensions.x; bpy.context.view_layer.update()
    o.location = (x, y, z + tebal); print('TAJUK', o.dimensions.x, o.dimensions.y); return o

# ---------- latar ungu terang dengan gelang cahaya ----------
lt = mat('latar', '#7a2cf0', .62); N, L, b = nod(lt); g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorMath'); v.operation = 'LENGTH'; a = N.new('ShaderNodeVectorMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = (0, -.6, 0); L.new(g.outputs['Position'], a.inputs[0]); L.new(a.outputs[0], v.inputs[0])
q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .6; q.inputs[2].default_value = 7.6; L.new(v.outputs['Value'], q.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = lin('#ff8fd8'); e[1].color = lin('#4a12b8')
for t, c in ((.3, '#c45cff'), (.62, '#7d2bf2')): k = e.new(t); k.color = lin(c)
L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
grid('latar', np.array([[-30, 30]] * 2), np.array([[-30] * 2, [30] * 2]), np.zeros((2, 2)), lt)
gelang = emasan('gelang', -6, 5); PV = Vector((0, -3.3, 0))
for rr, t in ((5.6, .033), (5.8, .015)): torus('g', rr, t, gelang, (PV.x, PV.y, .05), n=220, k=14)

# ---------- kipas halaman: pad nota tebal, muka sedikit melengkung ----------
W, H = 3.02, 3.02 * 905 / 640; sisi = mat('sisi', '#fffaf2', .7); belakang = emasan('belakang', -4, 4)
def halaman(f, sudut, jejari, z, k=1, condong=0):
    M = T3(*PV) @ R(-sudut, 'Z') @ T3(0, jejari, z) @ R(condong, 'Y') @ Matrix.Scale(k, 4)
    p = ekstrud('pad', bulatsudut(W, H, .13, 14), .13, sisi, b=.02, seg=3); p.matrix_world = M @ T3(0, 0, -.065)
    p = ekstrud('kulit', bulatsudut(W + .07, H + .07, .16, 14), .045, belakang, b=.018, seg=3); p.matrix_world = M @ T3(0, 0, -.16)
    n = 30; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); X = u * W / 2; Y = v * H / 2; Z = .012 + .34 * np.clip((u + 1) / 2 * .55 + (-v + 1) / 2 * .55 - .62, 0, 1) ** 1.8
    o = grid('muka', X, Y, Z, gambar(os.path.join(SINI, 'halaman', f + '.png'), .5, gama=1.62)); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .012; md.offset = -1; o.matrix_world = M
# susunan seperti memegang kad: tajuk di sebelah kiri setiap halaman sentiasa kelihatan
K = [('p-batik', -33), ('p-matahari', -16.5), ('p-navy', 0), ('p-s-karbon', 16.5), ('p-pink', 33)]
for i, (f, a) in enumerate(K): halaman(f, a, 4.02, .35 + i * .3, k=.69)

# ---------- medallion logo ----------
ML = P3(0, -.6, 2.5, 0, 0, 0); RL = .98
c = silinder('syiling', RL, .22, emasan('tepi', -1.75, .3), n=160, b=.05); c.matrix_world = ML
t = torus('rim', RL - .02, .075, emasan('rim', -1.75, .3), n=200, k=24); t.matrix_world = ML @ T3(0, 0, .1)
n = 90; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); o = grid('logo', u * RL * .985, v * RL * .985, .125 + .05 * (1 - np.clip(np.hypot(u, v), 0, 1) ** 2), gambar(os.path.join(SINI, 'logo.png'), .28, gama=1.1, alfa=True)); o.matrix_world = ML

# ---------- tajuk emas ----------
o = tulis('AKAN  DATANG', 0, 3.3, .5, 1.3, emasan('tajuk', 3.2, 4.55, ('#c06f00', '#f7a300', '#ffd75e', '#fff0b4', '#f5a800'), logam=.2, kasar=.24), None, lebar=9.1); o.scale = (1, 1.42, 1)

# ---------- serpihan emas ----------
sr = emasan('serpih', -5, 5, logam=.7)
def kilau(x, y, z, r, rot=0):
    T = [];
    for i in range(48): q = 2 * math.pi * i / 48; d = r * (.2 + .8 * abs(math.cos(2 * q)) ** 3.4); T.append((d * math.cos(q), d * math.sin(q)))
    o = ekstrud('kl', T, r * .2, sr, b=r * .05, seg=3); o.matrix_world = P3(x, y, z, rot)
for x, y, z, r, a in ((-4.5, 2.1, .6, .28, 12), (4.55, 2.4, .6, .2, 30), (-2.2, 4.62, .3, .13, 0), (3.1, 4.66, .3, .16, 10)): kilau(x, y, z, r, a)
for i in range(40):
    q = random.uniform(0, 6.28); d = random.uniform(4.2, 6.4); x, y = d * math.cos(q), d * math.sin(q)
    if abs(x) < 4.9 and -.5 < y < 2.6: sfera('b', random.uniform(.03, .075), sr, (x, y, random.uniform(.15, 1.2)), n=20)

# ---------- cahaya, kamera ----------
w = D.worlds.new('w'); s.world = w; w.use_nodes = True; B = w.node_tree.nodes['Background']; B.inputs['Color'].default_value = lin('#efe2ff'); B.inputs['Strength'].default_value = .55
cahaya('AREA', (-8, 11, 19), (0, 0, 0), 3500, 5, '#fff3dc'); cahaya('AREA', (12, -4, 14), (0, 0, 0), 800, 8, '#ffd9f2')
s.camera = kamera((0, 0, 32), (0, 0, 0), 115.2); s.camera.rotation_euler = (0, 0, 0)
s.render.resolution_x = s.render.resolution_y = PX; s.cycles.samples = SAMPEL; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04 if SAMPEL > 20 else .1; s.cycles.max_bounces = 5
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = KELUAR
t0 = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', round(time.time() - t0), 's')
