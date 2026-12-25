"""Jilid dawai kalendar dinding (jalur lutsinar, boleh disambung hujung ke hujung). Guna: python jilid.py <lebar px> <keluar.png>   24 pasang dawai, nisbah 1080:110"""
import os, sys
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, SINI)
import bpy
from asas3d import *
lw, keluar = int(sys.argv[1]), os.path.abspath(sys.argv[2]); s = mula(); s.view_settings.view_transform = 'Standard'; dunia('#ffffff', '#8fa3c4', .9, '#dfe8f5')
d = mat('dawai', '#eef2f8', .14, .75, salut=1); g = mat('gelap', '#46536b', .8); n, L = 24, 10.8
for i in range(n):
    x0 = -L / 2 + L / n * (i + .5)
    for y in (-.36, .36): o = ekstrud('lb', bulatsudut(.2, .13, .04), .01, g, b=0); o.location = (x0, y, 0)
    for dx in (-.045, .045):
        P = [(0, .37 * math.cos(a), .02 + .3 * math.sin(a)) for a in np.linspace(0, math.pi, 25)]; o = tiub('dw', P, .031, d); o.location = (x0 + dx, 0, 0); o.rotation_euler = (0, 0, math.radians(2.5))
cahaya('AREA', (-3, 5, 7), (0, 0, 0), 520, 6, '#ffffff'); cahaya('AREA', (4, -4, 5), (0, 0, 0), 120, 5, '#dfeaff')
k = kamera((0, 0, 10), (0, 0, 0), 50); k.data.type = 'ORTHO'; k.data.ortho_scale = L; k.rotation_euler = (0, 0, 0); s.camera = k
s.render.film_transparent = True; s.render.resolution_x = lw; s.render.resolution_y = round(lw * 110 / 1080); s.cycles.samples = 64; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = keluar
bpy.ops.render.render(write_still=True); print('SIAP jilid')
