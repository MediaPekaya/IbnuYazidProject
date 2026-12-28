"""Tulisan dan grafik kecil di badan drone, dilekapkan pada permukaan sebenar."""
import bpy, numpy as np, os
import bentuk as b
from mathutils import Vector
from sdf import Rangka
FON = os.environ.get('FON', '')
def penulis(S, N, BH, jejaring, OB):
    if not FON: return None
    fon = bpy.data.fonts.load(FON)
    def teks(nama, isi, saiz, pos, ux, uy, bahan='Tulisan', jarak=1.25, medan=None, nod='Badan', angkat=.06):
        c = bpy.data.curves.new(nama, 'FONT'); c.body = isi; c.font = fon; c.size = saiz * 1.0; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_character = jarak; c.resolution_u = 4; o = bpy.data.objects.new(nama, c); S.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        v = np.array([q.co[:] for q in me.vertices]); me.calc_loop_triangles(); t = np.array([q.vertices[:] for q in me.loop_triangles]); ux, uy = np.array(ux, float), np.array(uy, float); ux /= np.linalg.norm(ux); uy /= np.linalg.norm(uy); n = np.cross(ux, uy); P = np.array(pos, float) + v[:, :1] * ux + v[:, 1:2] * uy
        if medan:  # tembak ke permukaan
            f = lambda q: medan(*[q[:, i].astype(np.float32) for i in range(3)]); s = np.full(len(P), 25.)
            for _ in range(60): s -= np.clip(f(P + n * s[:, None]), -3, 3) * .8
            P = P + n * (s[:, None] + angkat)
        if np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]).sum(0) @ n < 0: t = t[:, ::-1]
        me2 = jejaring(nama, P, t, np.tile(n, (len(P), 1))); me2.materials.append(BH[bahan]); q = bpy.data.objects.new(nama, me2); S.collection.objects.link(q); q.parent = N[nod]; OB.append(q)
    return teks
def model(M, S, N, BH, jejaring, OB):
    teks = penulis(S, N, BH, jejaring, OB)
    for q in M.teks if teks else []: teks(**q)
def tambah(S, N, BH, jejaring, OB):
    teks = penulis(S, N, BH, jejaring, OB)
    if not teks: return
    for sx, R, nm in ((1, b.AH, 'h'), (-1, b.AH, 'h')):
        p = R.titik(R.L * .53, 0, 0) * [sx, 1, 1]; u = R.u * [sx, 1, 1] * sx; w = np.cross([0, 0, 1], u); teks(f'txt_lengan_{sx}', 'HELANG X', 11, p, u, np.cross(np.cross(u, w), u) * 1.0, medan=lambda x, y, z: b.lengan(b.AH, x, y, z, 1), jarak=1.45)
    for sx in (1, -1):
        p = b.AB_.titik(b.AB_.L * .55) * [sx, 1, 1]; u = b.AB_.u * [sx, 1, 1] * sx; w = np.cross([0, 0, 1], u); teks(f'txt_lb_{sx}', 'GENIUS DIGITAL', 6.4, p, u, w, 'TulisanPutih', medan=lambda x, y, z: b.lengan(b.AB_, x, y, z, 0), jarak=1.4)
    teks('txt_kanopi', 'HELANG', 9.5, (0, -40, 45), (-1, 0, 0), (0, -1, 0), medan=b.kanopi, jarak=1.7); teks('txt_kanopi2', 'X', 5, (0, -52, 45), (-1, 0, 0), (0, -1, 0), 'TulisanPutih', medan=b.kanopi)
    for sx in (1, -1): teks(f'txt_sisi_{sx}', '4K 60  |  1080p 120', 3.4, (sx * 40, 84, 6), (0, sx, 0), (0, 0, 1), 'TulisanPutih', medan=b.cangkerang) if False else None
    teks('txt_kam', 'HELANG OPTIK', 2.5, (0, 24, -30.6 + 0), (1, 0, 0), (0, 0, 1), 'TulisanPutih', nod='Kamera', angkat=.1) if False else None
