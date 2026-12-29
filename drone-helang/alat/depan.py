"""Gambar berlapis halaman depan: python3 depan.py <folder tangkapan depan.cjs> → aset/depan/<k>.webp (latar), <k>-drone.webp (drone lutsinar) dan alat/depan.json"""
import sys,os,io,json,glob,base64,numpy as np; from PIL import Image
S=sys.argv[1]; D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../aset/depan'; os.makedirs(O,exist_ok=True)
def satu(f):
    k=os.path.basename(f)[:-6]; A,B,a=[np.asarray(Image.open(f'{S}/{k}_{n}.png').convert('RGB')).astype(np.float32)/255 for n in 'ABa']; H,W=a.shape[:2]; a=a[...,:1]; a=np.clip((a-.012)/.976,0,1)
    C=np.where(a>0,(A-(1-a)*B)/np.maximum(a,.03),0).clip(0,1); m=a[...,0]>.02; ys,xs=np.where(m); x0,x1,y0,y1=max(0,xs.min()-6),min(W,xs.max()+7),max(0,ys.min()-6),min(H,ys.max()+7)
    im=Image.fromarray((np.concatenate([C,a],2)[y0:y1,x0:x1]*255+.5).astype(np.uint8),'RGBA'); im.save(f'{O}/{k}-drone.webp',quality=88,alpha_quality=95,method=6); bg=Image.open(f'{S}/{k}_B.png').convert('RGB'); bg.save(f'{O}/{k}.webp',quality=74,method=6)
    b=io.BytesIO(); bg.resize((24,14),Image.LANCZOS).save(b,'WEBP',quality=40); J=dict(kotak=[round(float(v),4) for v in (x0/W,y0/H,(x1-x0)/W,(y1-y0)/H)],kecil='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()); print(k,J['kotak'],os.path.getsize(f'{O}/{k}.webp')//1024,os.path.getsize(f'{O}/{k}-drone.webp')//1024,'KB'); return k,J
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as p: J=dict(p.map(satu,sorted(glob.glob(S+'/*_a.png')),chunksize=1))
    json.dump(J,open(D+'/depan.json','w'),indent=0)
