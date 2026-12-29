"""gambar kecil muka untuk senarai: python3 kecil.py folder k… (daripada f_k_dekat.png)"""
import sys,numpy as np; from PIL import Image
for k in sys.argv[2:]:
    im=Image.open(f'f_{k}_dekat.png').convert('RGB'); a=np.asarray(im).astype(int); d=np.abs(a-a[20,20]).sum(2)>60; m=d[:,560:1040]; y0=max(0,np.where(m.sum(1)>12)[0][0]); c=int(np.where(m[y0+150:y0+350].any(0))[0][[0,-1]].mean())+560; w=640; y=max(0,y0-40); im.crop((c-w//2,y,c+w//2,y+w)).resize((168,168),Image.LANCZOS).save(f'{sys.argv[1]}/{k}.webp',quality=86)
