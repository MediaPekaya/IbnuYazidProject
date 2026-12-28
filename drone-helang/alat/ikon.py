"""Ikon aplikasi daripada render lutsinar (blender.py render ikon.png ikon 1024 40). guna: python3 ikon.py ikon.png"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)) + '/../'; R = Image.open(sys.argv[1]).convert('RGBA'); N = 1024
y, x = np.mgrid[0:N, 0:N] / N; r = np.hypot(x - .42, y - .30); a, b, c = np.array([255, 232, 184.]), np.array([222, 171, 92.]), np.array([128, 82, 28.])
t = np.clip(r / .95, 0, 1)[..., None]; g = np.where(t < .45, a + (b - a) * (t / .45), b + (c - b) * ((t - .45) / .55))
def latar(): return Image.fromarray(g.astype(np.uint8)).convert('RGBA')
def pasang(sk):
    o = latar(); k = R.crop(R.getbbox()); w = int(N * sk); k = k.resize((w, int(k.height * w / k.width)), Image.LANCZOS)
    if k.height > w: k = k.resize((int(k.width * w / k.height), w), Image.LANCZOS)
    p = ((N - k.width) // 2, (N - k.height) // 2); s = Image.new('RGBA', (N, N)); s.paste((70, 40, 8, 255), (p[0] + 14, p[1] + 30), k.split()[3].point(lambda v: v * .55)); o.alpha_composite(s.filter(ImageFilter.GaussianBlur(20))); o.alpha_composite(k, p); return o.convert('RGB')
A, T = pasang(.9), pasang(.68)
for f, s, i in (('logo-192', 192, A), ('logo-180', 180, A), ('logo-512', 512, A), ('logo-topeng', 512, T)): i.resize((s, s), Image.LANCZOS).save(D + f + '.png', optimize=True)
if len(sys.argv) > 2: # ikon Android: depan (lutsinar) dan latar, 432 px
    q = sys.argv[2]; os.makedirs(q, exist_ok=True); latar().convert('RGB').resize((432, 432)).save(q + '/ikon_latar.png'); k = R.crop(R.getbbox()); w = 270; m = w / max(k.size); k = k.resize((int(k.width * m), int(k.height * m)), Image.LANCZOS); o = Image.new('RGBA', (432, 432)); o.paste(k, ((432 - k.width) // 2, (432 - k.height) // 2), k); o.save(q + '/ikon_depan.png')
