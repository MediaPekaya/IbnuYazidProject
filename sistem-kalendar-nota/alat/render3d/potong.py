"""Render sebahagian adegan 3D pada resolusi lebih tinggi (untuk poster, supaya tidak lembut bila dibesarkan).
Guna: python potong.py <nama> <lebar penuh> <x> <y> <w> <h> <keluar.png>   (piksel dari kiri atas; nisbah penuh 16:10)
Muka depan carousel: python potong.py angkasa 3716 202 636 2160 1400 roket.png"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from asas3d import *
import adegan3d as A
nama, W, x, y, w, h = sys.argv[1], *map(int, sys.argv[2:7]); keluar = os.path.abspath(sys.argv[7]); H = round(W / 1.6)
mula(); KAM = getattr(A, nama)(bpy.context.scene); s = bpy.context.scene; s.camera = kamera(**KAM['l']); r = s.render
r.resolution_x, r.resolution_y = W, H; r.use_border = r.use_crop_to_border = True
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x / W, (x + w) / W, 1 - (y + h) / H, 1 - y / H
r.threads_mode = 'FIXED'; r.threads = 4; s.cycles.samples = 28; s.cycles.adaptive_threshold = .06
r.image_settings.file_format = 'PNG'; r.filepath = keluar; t = time.time(); bpy.ops.render.render(write_still=True); print('SIAP', nama, round(time.time() - t), 's')
