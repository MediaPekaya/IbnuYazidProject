"""Peranti 3D dengan gambar skrin sebenar (latar lutsinar) untuk poster.
Guna: python peranti.py <susunan> <lebar> <tinggi> <keluar.png> <skrin1> [skrin2 …]   (susunan: lihat SUSUN di bawah)"""
import os, sys, time
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, SINI)
import bpy
from asas3d import *

susunan, lw, lh, keluar, SK = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), os.path.abspath(sys.argv[4]), [os.path.abspath(x) for x in sys.argv[5:]]
s = mula(); s.view_settings.view_transform = 'Standard'; dunia('#ffffff', '#c9d6ea', .8, '#eef3fb')
perak = mat('perak', '#dfe4ec', .24, .85); hitam = mat('hitam', '#10131c', .18, salut=.6); kunci = mat('kunci', '#2c3342', .5)


def skrin(f):
    m = D.materials.new('skrin'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    t = N.new('ShaderNodeTexImage'); t.image = D.images.load(f); t.interpolation = 'Cubic'
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = .5; b.inputs['Specular IOR Level'].default_value = 0
    L.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1; return m


def muka(f, w, h, r):
    """petak skrin bersudut bulat dengan peta gambar penuh"""
    T = bulatsudut(w, h, r, 14); me = dari('sk', [(x, y, 0) for x, y in T], [tuple(range(len(T)))]); u = me.uv_layers.new(name='UV')
    for l in me.loops: x, y = T[l.vertex_index]; u.data[l.index].uv = (x / w + .5, y / h + .5)
    return obj('sk', me, skrin(f))


def pasang(L, M):
    for o, X in L: o.matrix_world = M @ X @ o.matrix_basis


I = Matrix.Identity(4); T3 = lambda x, y, z: Matrix.Translation((x, y, z))


def telefon(f, M):
    w, h = 1.0, 844 / 390
    pasang([(ekstrud('b', bulatsudut(w + .1, h + .1, .19, 16), .11, perak, b=.035, seg=6), T3(0, 0, -.055)), (ekstrud('h', bulatsudut(w + .06, h + .06, .17, 16), .02, hitam, b=.006), T3(0, 0, .001)), (muka(f, w, h, .14), T3(0, 0, .0135)),
            (kotak('btn', (.02, .22, .05), perak, b=.008), T3(w / 2 + .055, .42, -.055))], M)


def tablet(f, M):
    w, h = 2.56, 1.6
    pasang([(ekstrud('b', bulatsudut(w + .17, h + .17, .15, 16), .09, perak, b=.03, seg=6), T3(0, 0, -.045)), (ekstrud('h', bulatsudut(w + .13, h + .13, .13, 16), .02, hitam, b=.006), T3(0, 0, .001)), (muka(f, w, h, .055), T3(0, 0, .0135))], M)


def laptop(f, M, buka=101):
    w, h = 3.2, 2.0
    A = [(ekstrud('t', bulatsudut(w + .18, 2.24, .13, 14), .1, perak, b=.03, seg=5), T3(0, -1.12, 0)), (ekstrud('p', bulatsudut(1.1, .62, .05), .008, mat('pad', '#c9d0da', .3, .7), b=.002), T3(0, -1.76, .052))]
    for j in range(5):
        for i in range(14): A.append((kotak('k', (.185, .16, .02), kunci, b=.012), T3(-1.365 + i * .21, -.36 - j * .195, .056)))
    pasang(A, M)
    X = T3(0, .02, .05) @ Matrix.Rotation(math.radians(buka), 4, 'X') @ T3(0, h / 2 + .1, 0)
    pasang([(ekstrud('tp', bulatsudut(w + .18, h + .2, .13, 14), .055, perak, b=.02, seg=5), T3(0, 0, -.03)), (ekstrud('h', bulatsudut(w + .13, h + .14, .1, 14), .01, hitam, b=.003), T3(0, 0, .001)), (muka(f, w, h, .04), T3(0, .015, .0085))], M @ X)


def tegak(x, y, z, yaw=0, pitch=0, roll=0, k=1):
    """peranti menghadap kamera (−Y)"""
    return T3(x, y, z) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(k, 4)


if susunan == 'dua':          # tablet + telefon (muka depan)
    tablet(SK[0], tegak(-.12, 0, 0, -14, -4, 0)); telefon(SK[1], tegak(1.42, -.75, -.2, -14, -4, 0, .74)); KAM = dict(lok=(.22, -13, .05), ke=(.22, 0, -.02), lensa=112)
elif susunan == 'tablet':
    tablet(SK[0], tegak(0, 0, 0, 9, -5, 0)); KAM = dict(lok=(0, -13, .1), ke=(0, 0, 0), lensa=152)
elif susunan == 'telefon':
    telefon(SK[0], tegak(0, 0, 0, -16, -4, 4)); KAM = dict(lok=(0, -13, .1), ke=(0, 0, 0), lensa=184)
elif susunan == 'telefon2':
    telefon(SK[0], tegak(-.66, 0, .05, 16, -4, -4)); telefon(SK[1], tegak(.62, -.3, -.05, -14, -4, 4)); KAM = dict(lok=(0, -13, .1), ke=(0, 0, 0), lensa=164)
elif susunan == 'laptop':
    laptop(SK[0], Matrix.Rotation(math.radians(-13), 4, 'Z')); KAM = dict(lok=(-.05, -12, 3.1), ke=(-.05, -.35, .74), lensa=88)
elif susunan == 'tiga':       # laptop + tablet + telefon
    laptop(SK[0], T3(.15, 1.1, 0)); tablet(SK[1], tegak(-1.95, -.35, .62, 17, -9, 0, .74)); telefon(SK[2], tegak(2.05, -.55, .62, -17, -8, 0, .62)); KAM = dict(lok=(-.2, -13, 2.7), ke=(-.2, 0, .93), lensa=74)

cahaya('AREA', (-5, -7, 7), (0, 0, .5), 420, 4, '#fffaf2'); cahaya('AREA', (6, -4, 3), (0, 0, .5), 160, 5, '#e2ecff')
s.camera = kamera(**KAM); s.render.film_transparent = True
s.render.threads_mode = 'FIXED'; s.render.threads = 4; s.render.resolution_x = lw; s.render.resolution_y = lh; s.cycles.samples = int(os.environ.get('SAMPEL', 40)); s.cycles.adaptive_threshold = .03
s.cycles.use_denoising = os.environ.get('HALUS', '1') == '1'
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = keluar
t0 = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', susunan, round(time.time() - t0), 's')
