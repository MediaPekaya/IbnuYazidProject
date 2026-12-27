"""Pokok sebenar (Poly Haven, CC0) -> atlas 8x8 pandangan hemisfera: warna+alfa dan normal. python3 impostor.py pokok.gltf nama folder_keluar [saiz petak]"""
import bpy, sys, numpy as np, json, os
from mathutils import Vector, Matrix
from PIL import Image
sumber, nama, kel = sys.argv[1:4]; T = int(sys.argv[4]) if len(sys.argv) > 4 else 384; G = 8
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=sumber)
O = [o for o in S.objects if o.type == 'MESH']; dg = bpy.context.evaluated_depsgraph_get(); 
def bucu(o): a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)[::7]
P = np.concatenate([(bucu(o) @ np.array(o.matrix_world.to_3x3()).T) + np.array(o.matrix_world.translation) for o in O])
lo, hi = P.min(0), P.max(0); C = (lo + hi) / 2; R = np.linalg.norm(P - C, axis=1).max() * 1.02; print('saiz', hi - lo, 'R', R)
kol = bpy.data.collections.new('Pokok')
for o in O:
    for c in list(o.users_collection): c.objects.unlink(o)
    kol.objects.link(o)
def arah(i, j):  # hemi-oktahedral (z atas)
    x, y = i / (G - 1) * 2 - 1, j / (G - 1) * 2 - 1; a, b = (x + y) / 2, (x - y) / 2; d = np.array([a, b, 1 - abs(a) - abs(b)]); return d / np.linalg.norm(d)
M = []
for j in range(G):
    for i in range(G):
        d = arah(i, j); r = np.cross([0, 0, 1], d); r /= np.linalg.norm(r); u = np.cross(d, r); Q = np.stack([r, u, d]); M.append(Q)  # dunia -> petak
        e = bpy.data.objects.new(f'P{i}{j}', None); e.instance_type = 'COLLECTION'; e.instance_collection = kol; S.collection.objects.link(e)
        pos = np.array([(i + .5) * 2 * R, (j + .5) * 2 * R, 0]); m = Matrix(Q.tolist()).to_4x4(); m.translation = Vector((pos - Q @ C).tolist()); e.matrix_world = m
c = bpy.data.cameras.new('K'); c.type = 'ORTHO'; c.ortho_scale = 2 * R * G; c.clip_end = 1e4; k = bpy.data.objects.new('K', c); k.location = (R * G, R * G, 4 * R); S.collection.objects.link(k); S.camera = k
w = bpy.data.worlds.new('W'); S.world = w; w.light_settings.distance = R * .35
S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = False; S.cycles.transparent_max_bounces = 24; S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = T * G
S.cycles.max_bounces = 1; im = S.render.image_settings
if hasattr(im, 'media_type'): im.media_type = 'IMAGE'
im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA'; im.color_depth = '16'
import OpenEXR
def lapis(jenis, smp):  # tukar semua bahan kepada pancaran: warna, normal atau AO
    S.cycles.samples = smp
    for m in {q for o in O for q in o.data.materials if q}:
        t = m.node_tree; p = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None); out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
        if not p: continue
        e = t.nodes.new('ShaderNodeEmission'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); mx = t.nodes.new('ShaderNodeMixShader'); L = t.links.new
        if jenis == 'w':
            q = p.inputs['Base Color']
            if q.is_linked: L(q.links[0].from_socket, e.inputs[0])
            else: e.inputs[0].default_value = q.default_value
        elif jenis == 'n':
            g = t.nodes.new('ShaderNodeNewGeometry'); k1 = t.nodes.new('ShaderNodeVectorMath'); k1.operation = 'MULTIPLY_ADD'; k1.inputs[1].default_value = (.5,) * 3; k1.inputs[2].default_value = (.5,) * 3; L(g.outputs['Normal'], k1.inputs[0]); L(k1.outputs[0], e.inputs[0])
        else: a = t.nodes.new('ShaderNodeAmbientOcclusion'); a.samples = 6; a.inputs['Distance'].default_value = R * .4; L(a.outputs['AO'], e.inputs[0])
        q = p.inputs['Alpha']
        if q.is_linked: L(q.links[0].from_socket, mx.inputs[0])
        else: mx.inputs[0].default_value = q.default_value
        L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs['Surface'])
    f = f'{kel}/{nama}_{jenis}.exr'; S.render.filepath = f; bpy.ops.render.render(write_still=True); X = OpenEXR.File(f, separate_channels=True).channels(); d = np.stack([next(X[q].pixels for q in X if q.split('.')[-1] == k) for k in 'RGBA'], -1).astype(np.float32); os.remove(f); return d
a = lapis('w', 16); warna, al = a[..., :3], a[..., 3]; n = lapis('n', 6)[..., :3] / np.maximum(al, 1e-3)[..., None] * 2 - 1; AO = lapis('a', 5)[..., :1]
# warna dibahagi alfa, kemudian kembangkan ke luar daun supaya tiada pinggir gelap
A = np.maximum(al, 1e-3)[..., None]; wr = np.clip(warna / A, 0, 1); ao = np.clip(AO / A, 0, 1); nr = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-4)
from scipy.ndimage import distance_transform_edt
ix = distance_transform_edt(al < .35, return_distances=False, return_indices=True); wr = wr[ix[0], ix[1]]; nr = nr[ix[0], ix[1]]; ao = ao[ix[0], ix[1]]
Z = np.empty_like(nr)
for j in range(G):
    for i in range(G):
        y0 = (G - 1 - j) * T; s = (slice(y0, y0 + T), slice(i * T, (i + 1) * T)); q = nr[s] @ M[j * G + i]; Z[s] = q  # normal petak -> objek pokok
s = lambda q: np.where(q <= .0031308, q * 12.92, 1.055 * np.maximum(q, 1e-6) ** (1 / 2.4) - .055)
Image.fromarray((np.concatenate([s(wr), al[..., None]], -1).clip(0, 1) * 255 + .5).astype(np.uint8)).save(f'{kel}/{nama}_w.webp', quality=84, alpha_quality=90, method=6, exact=True)
Image.fromarray((np.concatenate([Z * .5 + .5, ao], -1).clip(0, 1) * 255 + .5).astype(np.uint8)).resize((T * G * 2 // 3,) * 2, Image.BILINEAR).save(f'{kel}/{nama}_n.webp', quality=80, alpha_quality=80, method=6, exact=True)
json.dump({'R': float(R), 'C': [float(q) for q in C], 'bawah': float(lo[2])}, open(f'{kel}/{nama}.json', 'w'))
