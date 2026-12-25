"""Logo 3D "Calendar Note". Guna: python logo.py <penuh|objek> <px> <keluar.png> [sampel]
   penuh = dengan latar biru (ikon); objek = latar lutsinar (carousel, lapisan depan ikon Android).
   Fon: Fredoka 700 statik (fon.ttf dalam folder ini, dibuat daripada aset/fon oleh fon_logo.py)."""
import os, sys, time
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, SINI)
import bpy
from asas3d import *
from PIL import Image

mod, px, keluar = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3])
sampel = int(sys.argv[4]) if len(sys.argv) > 4 else 48
s = mula(); dunia('#ffffff', '#cfdfff', .62, '#eef4ff')
M = Matrix.Rotation(math.radians(-13), 4, 'Z') @ Matrix.Rotation(math.radians(-7), 4, 'X') @ Matrix.Rotation(math.pi / 2, 4, 'X')


def P(o, x=0, y=0, z=0, r=None):
    o.matrix_world = M @ Matrix.Translation((x, y, z)) @ (r or Matrix.Identity(4)) @ o.matrix_basis
    return o


putih = mat('putih', '#ffffff', .28, salut=.7)
merah = mat('merah', '#f2202c', .24, salut=.8)
helai = mat('helai', '#cfe0fb', .5)
biru = mat('biru', '#12329a', .22, salut=.8)
perak = mat('perak', '#f3f6fb', .16, .35, salut=1)
lubang = mat('lubang', '#b51d2b', .6)
kuning = mat('kuning', '#ffb71c', .24, salut=1)
kayu = mat('kayu', '#ffdcae', .6)
getah = mat('getah', '#ff7d8c', .5)
logam = mat('logam', '#dfe6f0', .2, .9)
karbon = mat('karbon', '#25345f', .35)

W, H, R_ = 3.1, 3.0, .5
# helaian di belakang (kelihatan di bawah dan kanan), badan, kepala merah
for i, (dy, z) in enumerate(((-.17, -.3), (-.09, -.17))):
    P(ekstrud('helai', bulatsudut(W - .1 + i * .04, H, R_), .12, helai if i == 0 else putih, b=.04, seg=5), 0, dy, z)
P(ekstrud('badan', bulatsudut(W, H, R_), .36, putih, b=.1, seg=8), 0, 0, .06)
hk = .86
T = [(x, y) for x, y in bulatsudut(W + .05, H + .05, R_ + .02, n=16) if y > H / 2 - R_ - .06]
T = T + [(-(W + .05) / 2, H / 2 - hk), ((W + .05) / 2, H / 2 - hk)]
P(ekstrud('kepala', T, .5, merah, b=.075, seg=8), 0, 0, .07)
# dua pengikat
for x in (-.78, .78):
    P(silinder('lb', .2, .03, lubang, b=.008), x, H / 2 - .36, .322)
    for y, q in ((H / 2 + .24, 0), (H / 2 - .36, 0)):
        P(sfera('pk', .135, perak, n=32), x, y, .34)
    P(silinder('pk', .135, .6, perak, rot=(math.pi / 2, 0, 0), b=0), x, H / 2 - .06, .34)

# tulisan timbul
f = D.fonts.load(os.path.join(SINI, 'fon.ttf'))


def tulis(t, lebar, x, y, z, m, jarak=1.0):
    c = D.curves.new('t', 'FONT'); c.body = t; c.font = f; c.size = 1; c.extrude = .07; c.bevel_depth = .028; c.bevel_resolution = 5; c.resolution_u = 24; c.space_character = jarak
    o = D.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); bpy.context.view_layer.update()
    k = lebar / o.dimensions.x; x0 = min(v[0] for v in o.bound_box) * k
    c.extrude = .075 / k; c.bevel_depth = .024 / k; c.offset = -.021 / k
    o.scale = (k, k, k); bpy.context.view_layer.update(); return P(o, x - x0, y, z)


tulis('Calendar', 2.74, -1.37, -.17, .3, biru, 1.035)
tulis('Note', 1.84, -1.37, -1.16, .3, merah, 1.03)

# pensel menulis di hujung "Note"
aw, pj, r = math.radians(41), 1.5, .165
Q = Matrix.Translation((.7, -1.16, .52)) @ Matrix.Rotation(aw, 4, 'Z') @ Matrix.Rotation(math.radians(-9), 4, 'Y')


def pen(o, x): o.matrix_world = M @ Q @ Matrix.Translation((x, 0, 0)) @ o.matrix_basis; return o


ry = (0, math.pi / 2, 0)
pen(silinder('hujung', .012, .13, karbon, rot=ry, n=48, b=0, r2=.06), .065)
pen(silinder('kayu', .06, .3, kayu, rot=ry, n=48, b=0, r2=r), .28)
pen(silinder('btg', r, pj - .43, kuning, rot=ry, n=6, b=.028), .43 + (pj - .43) / 2)
pen(silinder('lgm', r * 1.0, .17, logam, rot=ry, n=48, b=.02), pj + .07)
pen(silinder('gth', r * .97, .24, getah, rot=ry, n=48, b=.06), pj + .25)

cahaya('AREA', (-4.5, -7, 6.5), (0, 0, 0), 500, 4, '#fff6ea')
cahaya('AREA', (6, -5, 1.5), (0, 0, 0), 150, 5, '#d9e8ff')
cahaya('AREA', (0, -3, -5.5), (0, 0, 0), 60, 5, '#ffe3ec')

if mod == 'penuh':
    n = 512; yy, xx = np.mgrid[0:n, 0:n] / (n - 1)
    t = np.clip(xx * .45 + yy * .75, 0, 1)[..., None]
    a, b = np.array([104, 214, 255.]), np.array([38, 110, 246.]); g = a * (1 - t) + b * t
    h = np.exp(-(((xx - .3) ** 2 + (yy - .22) ** 2) / .07))[..., None]; g = g * (1 - .45 * h) + 255 * .45 * h
    lt = '/tmp/latar-logo.png'; Image.fromarray(g.clip(0, 255).astype('uint8')).save(lt)
    m = mat('dinding', '#ffffff', .5, salut=.25); imej(m, lt)
    q = 3.6; grid('dinding', np.array([[-q, q]] * 2), np.full((2, 2), .72), np.array([[-q] * 2, [q] * 2]), m)
else:
    s.render.film_transparent = True

s.camera = kamera((.17, -15.5, .1), (.21, 0, .01), 122 if mod == 'penuh' else 122)
s.render.threads_mode = 'FIXED'; s.render.threads = 4
s.render.resolution_x = s.render.resolution_y = px; s.cycles.samples = sampel; s.cycles.adaptive_threshold = .04
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if mod == 'objek' else 'RGB'; s.render.filepath = keluar
t0 = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', keluar, round(time.time() - t0), 's')
