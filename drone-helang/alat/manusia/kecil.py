"""gambar kecil muka untuk senarai: python3 kecil.py k… (daripada g_k.jpg)"""
import sys,numpy as np; from PIL import Image
for k in sys.argv[2:]:
    im=Image.open(f'g_{k}.jpg').crop((0,900,800,1800)); a=np.asarray(im).astype(int); d=np.abs(a-a[20,700]).sum(2)>60; ys=np.where(d[:,60:540].sum(1)>12)[0]; y0=ys[0]; xs=np.where(d[y0:y0+260].any(0))[0]; cx=int((xs[0]+min(xs[-1],560))/2) ; w=380; im.crop((cx-w//2,y0-25,cx+w//2,y0-25+w)).resize((168,168),Image.LANCZOS).save(f'{sys.argv[1]}/{k}.webp',quality=84)
