"""Pasang bahagian dalam Blender: bahan, AO, tulisan, render Cycles dan eksport GLB.
Guna: python3 blender.py render keluar.png [pandangan] [lebar] [sampel] | python3 blender.py glb keluar.glb | python3 blender.py blend keluar.blend"""
import bpy, sys, os, glob, math, numpy as np
from mathutils import Vector, Matrix
A = os.path.dirname(os.path.abspath(__file__)); K = A + '/_binaan'; sys.path.insert(0, A)
HDR = os.environ.get('HDR', '')
MM = .001; SKALA = 1.  # SKALA: ukiran armada boleh dibuat pada skala lain (medan `skala`)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def nod(m, t, **k): n = m.node_tree.nodes.new(t); [setattr(n, a, b) for a, b in k.items()]; return n
def imej(m, f, warna): n = nod(m, 'ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{K}/{f}.png', check_existing=True); n.image.colorspace_settings.name = 'sRGB' if warna else 'Non-Color'; return n
def bahan(nama, warna, logam=0, kasar=.5, lapis=0, lapis_k=.03, n=None, nk=.5, skala=1, w=None, r=None, pancar=None, kuat=0, ior=1.5, **lain):
    m = bpy.data.materials.new(nama); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; L = m.node_tree.links.new; s = lambda k, v: p.inputs[k].__setattr__('default_value', v)
    s('Base Color', (*warna, 1)); s('Metallic', logam); s('Roughness', kasar); s('Coat Weight', lapis); s('Coat Roughness', lapis_k); s('IOR', ior)
    for k, v in lain.items(): s(k, v)
    uv = None
    if n or w or r: uv = nod(m, 'ShaderNodeMapping'); uv.inputs['Scale'].default_value = (skala,) * 3; L(nod(m, 'ShaderNodeUVMap', uv_map='UVMap').outputs[0], uv.inputs[0])
    if n: i = imej(m, n, 0); L(uv.outputs[0], i.inputs[0]); q = nod(m, 'ShaderNodeNormalMap'); q.inputs['Strength'].default_value = nk; L(i.outputs[0], q.inputs['Color']); L(q.outputs[0], p.inputs['Normal'])
    if w: i = imej(m, w, 1); L(uv.outputs[0], i.inputs[0]); L(i.outputs[0], p.inputs['Base Color'])
    if r: i = imej(m, r, 0); L(uv.outputs[0], i.inputs[0]); q = nod(m, 'ShaderNodeSeparateColor'); L(i.outputs[0], q.inputs[0]); L(q.outputs[1], p.inputs['Roughness'])
    if pancar: s('Emission Color', (*pancar, 1)); s('Emission Strength', kuat)
    return m
# UV dalam meter x 1000/8: satu petak = 8 mm
BH = {
 'Cat': bahan('Cat', (.030, .032, .036), .75, .34, 1, .06, n='halus_n', nk=.05, skala=.5),
 'CatGelap': bahan('CatGelap', (.012, .0125, .014), .3, .42, .35, .25, n='halus_n', nk=.25, skala=.6),
 'Karbon': bahan('Karbon', (.03, .03, .032), .1, .4, 1, .04, n='karbon_n', nk=.55, w='karbon_w', r='karbon_r'),
 'Emas': bahan('Emas', (.83, .56, .28), 1, .2, .3, .1),
 'Titan': bahan('Titan', (.42, .41, .40), 1, .3, n='berus_n', nk=.2, r='berus_r', skala=.8),
 'Kuprum': bahan('Kuprum', (.72, .26, .10), 1, .28, .6, .1),
 'Gelap': bahan('Gelap', (.012, .012, .013), 0, .55, n='halus_n', nk=.2, skala=.8),
 'Getah': bahan('Getah', (.013, .013, .014), 0, .8, n='halus_n', nk=.4, skala=.8),
 'KacaHitam': bahan('KacaHitam', (.004, .0045, .006), 0, .05, 1, .0, ior=1.55),
 'Bilah': bahan('Bilah', (.016, .0165, .018), .2, .38, .25, .3, n='halus_n', nk=.12, skala=.5),
 'LensaDalam': bahan('LensaDalam', (.012, .006, .03), .6, .03, 1, 0, ior=2.0),
 'Kaca': bahan('Kaca', (.9, .93, 1), 0, 0, 0, 0, ior=1.45, **{'Transmission Weight': 1.0, 'Alpha': .22}),
 'LED': bahan('LED', (.8, .9, 1), 0, .3, pancar=(1, .62, .24), kuat=9),
 'LEDMerah': bahan('LEDMerah', (1, .1, .05), 0, .3, pancar=(1, .03, .015), kuat=8),
 'LEDPusar': bahan('LEDPusar', (.8, .9, 1), 0, .3, pancar=(1, .62, .24), kuat=9), 'Bara': bahan('Bara', (1, .5, .2), 0, .3, pancar=(1, .32, .08), kuat=14),
 'Lampu': bahan('Lampu', (1, 1, 1), 0, .3, pancar=(1, .93, .82), kuat=6),
 'Mutiara': bahan('Mutiara', (.74, .735, .72), .0, .32, .8, .08, n='halus_n', nk=.05, skala=.1), 'Merah': bahan('Merah', (.62, .02, .015), 0, .3, .5, .1), 'Kuning': bahan('Kuning', (.85, .48, .02), 0, .4), 'Kulit': bahan('Kulit', (.018, .017, .017), 0, .55, n='halus_n', nk=.6, skala=.25),
 'Permata': bahan('Permata', (.006, .05, .55), .35, .02, 1, 0, ior=2.4, pancar=(.0, .06, .9), kuat=.12), 'Nila': bahan('Nila', (.004, .012, .060), .55, .22, 1, .03), 'Tingkap': bahan('Tingkap', (1, .8, .5), 0, .3, pancar=(1, .50, .16), kuat=1.25), 'Hijau': bahan('Hijau', (.035, .13, .025), 0, .8), 'Air': bahan('Air', (.01, .30, .36), .1, .04, 1, 0, pancar=(.01, .42, .50), kuat=.9),
 'Tulisan': bahan('Tulisan', (.83, .60, .33), 1, .25), 'TulisanPutih': bahan('TulisanPutih', (.62, .62, .62), 0, .5),
}
if os.environ.get('CAT'):  # warna badan untuk render: r,g,b,logam,kasar
    q = [float(w) for w in os.environ['CAT'].split(',')]; p = BH['Cat'].node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*q[:3], 1); p.inputs['Metallic'].default_value, p.inputs['Roughness'].default_value = q[3], q[4]
def api():  # semburan ekzos: teras biru putih di muncung, jingga lutsinar ke hujung (untuk gambar sahaja)
    m = bpy.data.materials.new('Api'); m.use_nodes = True; T = m.node_tree; L = T.links.new; T.nodes.remove(T.nodes['Principled BSDF']); g = nod(m, 'ShaderNodeTexCoord'); s = nod(m, 'ShaderNodeSeparateXYZ'); L(g.outputs['Generated'], s.inputs[0]); r = nod(m, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (1, .10, .01, 1); e[1].position = 1; e[1].color = (.30, .52, 1, 1)
    for p, c in ((.45, (1, .22, .03, 1)), (.75, (1, .48, .14, 1)), (.92, (1, .66, .36, 1))): e.new(p).color = c
    L(s.outputs[1], r.inputs[0]); em = nod(m, 'ShaderNodeEmission'); em.inputs[1].default_value = 3.2; L(r.outputs[0], em.inputs[0]); w = nod(m, 'ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; a = nod(m, 'ShaderNodeMath', operation='SUBTRACT'); a.inputs[0].default_value = 1; L(w.outputs[1], a.inputs[1]); b = nod(m, 'ShaderNodeMath', operation='MULTIPLY'); L(a.outputs[0], b.inputs[0]); q = nod(m, 'ShaderNodeMath', operation='POWER'); q.inputs[1].default_value = 1.5; L(s.outputs[1], q.inputs[0]); L(q.outputs[0], b.inputs[1]); t = nod(m, 'ShaderNodeBsdfTransparent'); x = nod(m, 'ShaderNodeMixShader'); L(b.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(em.outputs[0], x.inputs[2]); L(x.outputs[0], T.nodes['Material Output'].inputs[0]); return m
BH['Api'] = api()
def kosong(nama, induk=None, pos=(0, 0, 0)):
    o = bpy.data.objects.new(nama, None); o.empty_display_size = .02; S.collection.objects.link(o); o.parent = induk; o.location = Vector(pos) * MM; return o
GP = (0, 150, -52); MOT = {'HKa': (236, 214, 38), 'HKi': (-236, 214, 38), 'BKa': (236, -214, 38), 'BKi': (-236, -214, 38)}
akar = kosong('HELANG_X'); N = {'Badan': kosong('Badan', akar)}
N['GimbalTetap'] = kosong('GimbalTetap', akar, GP); N['GimbalYaw'] = kosong('GimbalYaw', N['GimbalTetap']); N['GimbalRoll'] = kosong('GimbalRoll', N['GimbalYaw']); N['Kamera'] = kosong('Kamera', N['GimbalRoll'])
def jejaring(nama, v, t, n, uv_sk=1 / 8.):
    me = bpy.data.meshes.new(nama); v = np.asarray(v, float); t = np.asarray(t); me.vertices.add(len(v)); me.vertices.foreach_set('co', (v * MM).ravel()); me.loops.add(t.size); me.loops.foreach_set('vertex_index', t.ravel().astype(np.int32)); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.arange(0, t.size, 3, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(t), 3, np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(t), bool))
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); d = np.abs(f).argmax(1); P = v[t]; uv = np.empty((len(t), 3, 2))
    for i, (a, b) in enumerate(((1, 2), (0, 2), (0, 1))): m = d == i; uv[m, :, 0] = P[m][:, :, a]; uv[m, :, 1] = P[m][:, :, b]
    l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', (uv * uv_sk).astype(np.float32).ravel()); me.update(); me.validate(clean_customdata=False); me.normals_split_custom_set_from_vertices(np.asarray(n, float)); return me
OB = []; MODEL = os.environ.get('MODEL', '')
def armada():  # drone lain dalam armada: senarai bahagian daripada armada/<model>.py
    import importlib; sys.path.insert(0, A + '/armada'); M = importlib.import_module(MODEL).M; global MM, SKALA; SKALA = getattr(M, 'skala', 1.); MM = .001 * SKALA; N['GimbalTetap'].location = Vector(M.gp) * MM; akar.name = MODEL.upper(); N['GimbalYaw'].name = 'GimbalYaw'; N['Kaki'] = kosong('Kaki', akar)
    def pasang(nama, D, nod_, di, bh):
        D = {k: D[k] for k in ('v', 't', 'n')}; J = {}
        for i, m in enumerate(di):
            c = np.linalg.det(m[:3, :3]) < 0
            if c not in J: z = [-1, 1, 1] if c else [1, 1, 1]; J[c] = jejaring(nama + ('_c' if c else ''), D['v'] * z, D['t'][:, ::-1] if c else D['t'], D['n'] * z); J[c].materials.append(BH[bh])
            q = m @ np.diag([-1, 1, 1, 1]) if c else m.copy(); q = Matrix(q.tolist()); q.translation *= MM; o = bpy.data.objects.new(nama if len(di) == 1 else f'{nama}_{i}', J[c]); S.collection.objects.link(o); o.parent = nod_; o.matrix_local = q; OB.append(o)
    for k, m in M.motor_.items():
        induk = akar
        if m['rx']: induk = kosong('Paksi_' + k, akar, m['pos']); induk.rotation_euler.x = math.radians(m['rx'])
        for q in ('Kipas_', 'Stator_'): N[q + k] = kosong(q + k, induk, (0, 0, 0) if m['rx'] else m['pos'])
        N['Kipas_' + k]['arah'] = m['arah']; N['Kipas_' + k]['jejari'] = m['R'] * MM; N['Kipas_' + k]['paras'] = m['z'] * MM
        for q in ['loceng', 'gelung', 'stator'] + (['hab', 'skru_hab'] if m['hab'] else []): D = np.load(f'{K}/{q}.npz'); u = np.diag([m['k']] * 3 + [1.]); pasang(f'{q}_{k}', D, N[('Kipas_' if q in ('loceng', 'hab', 'skru_hab') else 'Stator_') + k], [u], str(D['bahan']))
    L = [(os.path.basename(f)[:-4], np.load(f)) for f in sorted(glob.glob(f'{K}/{MODEL}/*.npz'))]; L = [(n, D) for n, D in L if not (str(D['bahan']) == 'Api' and sys.argv[1] == 'glb') and not (str(D['nod']) == 'Kaki' and os.environ.get('TERBANG'))];  # TERBANG: tayar masuk
    L = [(n, D, str(D['nod']), D['di'], str(D['bahan'])) for n, D in L]
    for fail, nama, nd, di, bh in M.K: D = np.load(f'{K}/{fail}.npz'); L.append((nama, D, nd, np.array(di), bh or str(D['bahan'])))
    for nama, D, nd, di, bh in L:
        if nd == 'Motor' or nd.startswith('Motor:'):
            for k, m in M.motor_.items():
                if nd == 'Motor' or k in nd[6:].split(','): pasang(f'{nama}_{k}', D, N['Kipas_' + k], [np.array([[1., 0, 0, 0], [0, m['arah'], 0, 0], [0, 0, -1 if m['rx'] else 1, 2 * m['z'] if m['rx'] else 0], [0, 0, 0, 1]])] if nama.startswith(('bilah', 'hujung')) else [np.eye(4)], bh)
        else: pasang(nama, D, N[nd], di, bh)
    return M
MD = armada() if MODEL else None
for f in [] if MODEL else sorted(glob.glob(K + '/*.npz')):
    nama = os.path.basename(f)[:-4]; D = np.load(f)
    if nama.startswith(('dok_', 'kok_', '_')): continue
    b, nd = str(D['bahan']), str(D['nod']); me = jejaring(nama, D['v'], D['t'], D['n']); me.materials.append(BH[b])
    if nd in ('Motor', 'MotorTetap'):
        for k, p in MOT.items():
            q = ('Kipas_' if nd == 'Motor' else 'Stator_') + k
            if q not in N: N[q] = kosong(q, akar, p)
            m2 = me
            if nama in ('bilah', 'hujung') and k in ('HKi', 'BKa'):  # putaran songsang: cermin
                m2 = bpy.data.meshes.get(nama + '_cermin')
                if not m2: m2 = jejaring(nama + '_cermin', D['v'] * [1, -1, 1], D['t'][:, ::-1], D['n'] * [1, -1, 1]); m2.materials.append(BH[b])
            o = bpy.data.objects.new(f'{nama}_{k}', m2); S.collection.objects.link(o); o.parent = N[q]; OB.append(o)
    else: o = bpy.data.objects.new(nama, me); S.collection.objects.link(o); o.parent = N[nd]; OB.append(o)
mod = sys.argv[1]; SET = os.environ.get('SET', 'drone')
import tulisan
F = np.float32
if MODEL: tulisan.model(MD, S, N, BH, jejaring, OB)
elif SET == 'drone': tulisan.tambah(S, N, BH, jejaring, OB)
else:  # dok atau kokpit menggantikan drone
    for o in list(OB): bpy.data.objects.remove(o)
    for e in list(N.values()) + [akar]: bpy.data.objects.remove(e)
    OB.clear(); N.clear(); BIL = 1 / 8. if SET == 'kokpit' else 1 / 80.; akar = kosong('KOKPIT' if SET == 'kokpit' else 'DOK'); buka = float(os.environ.get('BUKA', 0))
    RM = None; EX = np.array([497, 0, 404])
    if SET.startswith('dok_'): import rumah; RM = rumah.R[SET[4:]]; EX = np.array(RM.ex); SKALA = getattr(RM, 'skala', 1.); MM = .001 * SKALA  # rumah armada
    if SET != 'kokpit': N['PintuKa'] = kosong('PintuKa', akar, EX); N['PintuKi'] = kosong('PintuKi', akar, EX * [-1, 1, 1])
    for f in sorted(glob.glob(K + ('/kok_*.npz' if SET == 'kokpit' else f'/rumah_{SET[4:]}/*.npz' if RM else '/dok_*.npz'))):
        nama = os.path.basename(f)[:-4]; D = np.load(f); b, nd = str(D['bahan']), str(D['nod'])
        if nd == 'dok_pintu':
            for q, m in (('PintuKa', 1), ('PintuKi', -1)):
                me = jejaring(nama + q, (D['v'] - EX) * [m, 1, 1], D['t'][:, ::m], D['n'] * [m, 1, 1], BIL); me.materials.append(BH[b]); o = bpy.data.objects.new(nama + q, me); S.collection.objects.link(o); o.parent = N[q]; OB.append(o)
        else: me = jejaring(nama, D['v'], D['t'], D['n'], BIL); me.materials.append(BH[b]); o = bpy.data.objects.new(nama, me); S.collection.objects.link(o); o.parent = akar; OB.append(o)
    if RM:  # nama drone pada badan, pintu dan pelapik
        N['Badan'] = akar; tl = tulisan.penulis(S, N, BH, jejaring, OB)
        for i, q in enumerate(RM.teks if tl else []):
            nd, p = q[5] if len(q) > 5 else None, np.array(q[2], float); g = np.array(RM.ex) * [-1 if nd == 'PintuKi' else 1, 1, 1]
            if nd: tl(f'txt_{i}', q[0], q[1], p - g, q[3], q[4], jarak=1.35, nod=nd, medan=lambda x, y, z: RM.luar(x + F(g[0]), y, z + F(g[2])), angkat=.4)
            elif abs(q[4][2]) > .5: tl(f'txt_{i}', q[0], q[1], p, q[3], q[4], jarak=1.35, medan=RM.P['badan'][0] if 'KARGO' != q[0] else RM.P['peti'][0], angkat=.3)
            else: tl(f'txt_{i}', q[0], q[1], p + [0, 0, .4], q[3], q[4], jarak=1.35)
    if SET != 'kokpit':
        N['PintuKa'].rotation_euler.y = math.radians(buka); N['PintuKi'].rotation_euler.y = -math.radians(buka)
    else:
        import dok
        for i, (th, w) in enumerate(dok.SKR):  # permukaan skrin dengan UV penuh
            R = dok.rk(th); c = [R.titik(a, b_, 0) for a, b_ in ((-70, -w), (-70, w), (70, w), (70, -w))]; n = R.w; t = np.array([[0, 1, 2], [0, 2, 3]])
            if np.dot(np.cross(c[1] - c[0], c[2] - c[0]), n) < 0: t = t[:, ::-1]
            if np.dot(n, -R.A) < 0: n = -n; t = t[:, ::-1]
            me = jejaring(f'Skrin_{i}', np.array(c), t, np.tile(n, (4, 1))); U = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float)
            if np.dot(R.v, [np.cos(th), -np.sin(th), 0]) < 0: U[:, 0] = 1 - U[:, 0]
            me.uv_layers[0].data.foreach_set('uv', U[t].astype(np.float32).ravel()); m = bahan(f'Skrin_{i}', (.01, .012, .016), 0, .2, pancar=(.03, .05, .08), kuat=1); me.materials.append(m); o = bpy.data.objects.new(f'Skrin_{i}', me); S.collection.objects.link(o); o.parent = akar; OB.append(o)
if mod == 'render':
    kel, pand = sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'depan'); lebar = int(sys.argv[4]) if len(sys.argv) > 4 else 1280; smp = int(sys.argv[5]) if len(sys.argv) > 5 else 48
    if SET == 'drone':
     for i, (k, a) in enumerate(({k: 24 + 57 * j for j, k in enumerate(MD.motor_)} if MODEL else {'HKa': 24, 'HKi': 160, 'BKa': 75, 'BKi': 118}).items()): N['Kipas_' + k].rotation_euler.z = math.radians(a)
    V = {'depan': ((.62, 1.02, .42), (0, .02, -.02), 58), 'bawah': ((-.62, .95, -.36), (0, .03, -.02), 55), 'belakang': ((-.70, -.98, .5), (0, 0, -.02), 58), 'atas': ((.02, .30, 1.35), (0, 0, 0), 55), 'gimbal': ((.20, .52, -.02), (0, .13, -.03), 70), 'sisi': ((1.3, .06, .12), (0, 0, -.02), 60), 'motor': ((.44, .50, .20), (.225, .205, .03), 80), 'badan': ((.22, .40, .34), (.0, .05, .01), 60), 'dok': ((1.7, -2.3, 1.35), (0, 0, .33), 42), 'dokd': ((.9, -1.5, .75), (.2, -.4, .3), 42), 'kokpit': ((0, 0, 0), (0, 1, -.22), 17), 'ikon': ((0, -.42, 1.55), (0, .0, 0), 74), 'ekor': ((-.24, -.46, .22), (0, -.08, .01), 60)}[pand]
    if RM_ := os.environ.get('DOKSK'): q_, z_ = float(RM_), float(os.environ['DOKZ']); V = (tuple(q * q_ for q in V[0][:2]) + (V[0][2] * q_ * .75 + z_ * .6,), (0, 0, z_), V[2])
    if MODEL: SK = float(os.environ.get('SK', 1)); V = (tuple(q * SK for q in V[0]), tuple(q * SK for q in V[1]), V[2])
    if q_ := os.environ.get('KAM'): q_ = [float(w) * SK for w in q_.split(',')[:6]] + [float(os.environ['KAM'].split(',')[6])]; V = (q_[:3], q_[3:6], q_[6])
    c = bpy.data.cameras.new('K'); co = bpy.data.objects.new('K', c); S.collection.objects.link(co); co.location = V[0]; co.rotation_euler = (Vector(V[1]) - Vector(V[0])).to_track_quat('-Z', 'Y').to_euler(); c.lens = V[2]; c.clip_start = .002 * max(1, float(os.environ.get('SK', 1))); c.clip_end = 20000; S.camera = co; c.dof.use_dof = not os.environ.get('LANGIT'); c.dof.focus_distance = (Vector(V[1]) - Vector(V[0])).length * .93; c.dof.aperture_fstop = 11
    for q_ in filter(None, os.environ.get('TAMBAH', '').split(';')):  # drone lain dalam gambar: fail.blend:x,y,z,putar (meter, darjah)
        f_, p_ = q_.split(':'); x_, y_, z_, r_ = [float(w) for w in p_.split(',')]
        with bpy.data.libraries.load(f_) as (a_, b_): b_.objects = list(a_.objects)
        for o in b_.objects: S.collection.objects.link(o)
        for o in b_.objects:
            if o.parent is None: o.location = (x_, y_, z_); o.rotation_euler.z = math.radians(r_)
    if q_ := os.environ.get('MATARI'):  # matahari: arah x,y,z datangnya cahaya, kuasa
        q_ = [float(w) for w in q_.split(',')]; l = bpy.data.lights.new('M', 'SUN'); l.energy = q_[3]; l.angle = .02; l.color = (1, .87, .70); o = bpy.data.objects.new('M', l); S.collection.objects.link(o); o.rotation_euler = (-Vector(q_[:3])).to_track_quat('-Z', 'Y').to_euler()
    if q_ := os.environ.get('LAUT'):  # permukaan laut pada aras -q meter
        me = bpy.data.meshes.new('laut'); R_ = 15000.; me.from_pydata([(-R_, -R_, 0), (R_, -R_, 0), (R_, R_, 0), (-R_, R_, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('laut', me); o.location.z = -float(q_); S.collection.objects.link(o); m = bahan('LautM', (.004, .028, .042), 0, .09, ior=1.33); me.materials.append(m); L_ = m.node_tree.links.new; tc_ = nod(m, 'ShaderNodeTexCoord'); prev = None
        for sk_, ku_ in ((.018, 5.), (.11, .9), (.6, .16)): n_ = nod(m, 'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value = sk_; n_.inputs['Detail'].default_value = 6; n_.inputs['Distortion'].default_value = .6; L_(tc_.outputs['Object'], n_.inputs['Vector']); b_ = nod(m, 'ShaderNodeBump'); b_.inputs['Strength'].default_value = .55; b_.inputs['Distance'].default_value = ku_; L_(n_.outputs[0], b_.inputs['Height']); (L_(prev.outputs[0], b_.inputs['Normal']) if prev else None); prev = b_
        L_(prev.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Normal'])
    w = bpy.data.worlds.new('W'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(HDR); mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(os.environ.get('PUTAR', 60)))); nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = float(os.environ.get('TERANG', .9))
    lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader'); b2 = nt.nodes.new('ShaderNodeBackground'); g = [float(q) for q in os.environ.get('LATAR', '.05,.055,.065').split(',')]; b2.inputs[0].default_value = (*g, 1); nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new((bg if os.environ.get('LANGIT') else b2).outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['World Output'].inputs[0])
    def lampu(pos, kuasa, saiz, warna=(1, 1, 1)): l = bpy.data.lights.new('L', 'AREA'); l.energy = kuasa * float(os.environ.get('LAMPU', 1)); l.size = saiz; l.size_y = saiz * .25; l.shape = 'RECTANGLE'; l.color = warna; o = bpy.data.objects.new('L', l); S.collection.objects.link(o); o.location = pos; o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
    sk = float(os.environ.get('SK', 1)); lampu(tuple(q * sk for q in (-.9, .5, 1.1)), 26 * sk ** 2, 1.2 * sk); lampu(tuple(q * sk for q in (1.2, -.8, .5)), 22 * sk ** 2, 1.0 * sk, (1, .86, .7)); lampu(tuple(q * sk for q in (.3, 1.4, -.5)), 7 * sk ** 2, .8 * sk, (.75, .87, 1))
    S.render.engine = 'CYCLES'; cy = S.cycles; cy.samples = smp; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 7; cy.use_adaptive_sampling = True; S.render.resolution_x = lebar; S.render.resolution_y = lebar if pand == 'ikon' else int(lebar * 9 / 16); S.render.film_transparent = pand == 'ikon'; S.render.image_settings.color_mode = 'RGBA' if pand == 'ikon' else 'RGB'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; 
    if q_ := os.environ.get('ORTO'): c.type = 'ORTHO'; c.ortho_scale = float(q_); co.location = (0, 0, 3000); co.rotation_euler = (0, 0, 0); S.render.resolution_y = lebar; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; c.dof.use_dof = False  # pandangan atas ikut skala
    S.render.filepath = kel; bpy.ops.render.render(write_still=True)
elif mod == 'glb':
    S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('AO', 40)); w = bpy.data.worlds.new('W'); S.world = w; w.light_settings.distance = .06 * SKALA
    # AO dipanggang ke warna bucu; kipas disembunyikan supaya bayang tidak kekal di badan
    siap = set()
    for o in OB:
        if o.name.startswith(('bilah', 'hujung')): o.hide_render = True
    for o in OB:
        me = o.data
        if me.name in siap or o.hide_render or me.materials[0].name in ('LED', 'LEDPusar', 'Bara', 'LEDMerah', 'Lampu', 'Kaca', 'Tulisan', 'TulisanPutih'): continue
        siap.add(me.name); a = me.color_attributes.new('AO', 'BYTE_COLOR', 'POINT'); me.color_attributes.active_color = a
        for q in bpy.context.selected_objects: q.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    for o in OB: o.hide_render = False
    for me in bpy.data.meshes:  # bahan sebenar dibina dalam enjin; GLB hanya bawa bentuk, UV, AO dan nama bahan
        if not me.materials: continue
        n = me.materials[0].name; q = bpy.data.materials.get('_' + n) or bpy.data.materials.new('_' + n); me.materials[0] = q
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_apply=False, export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_animations=False, export_cameras=False, export_extras=True, export_lights=False)
elif mod == 'blend': bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[2]), compress=True)
