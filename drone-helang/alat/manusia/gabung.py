"""lapan orang + empat krew → satu atlas + raw + orang.json untuk padat.mjs. python3 gabung.py folder_krew folder_keluar"""
import sys,json,struct,os,shutil,numpy as np; from PIL import Image
Kr,Ke=sys.argv[1:3]; os.makedirs(Ke,exist_ok=True); W,H,Z=4096,3840,1024; U=['l1','l2','l4','w3','w1','w2','w4','l3']; NM=dict(l1='mlelaki',l2='mremaja',l3='mpengawal',l4='mpakcik',w1='mwanita',w2='mgadis',w3='mhijab',w4='mmakcik'); at=np.zeros((H,W,4),np.uint8); at[...,:3]=128; JK=json.load(open(Kr+'/orang.json')); hasil={}
def baca(f):
    b=open(f,'rb').read(); nV,nT,nF=struct.unpack('<III',b[:12]); return b,nV,nT,nF,np.frombuffer(b,'<f4',nV*2,12+nV*24).reshape(-1,2).copy()
def tulis(f,b,nV,uv): open(f,'wb').write(b[:12+nV*24]+uv.astype('<f4').tobytes()+b[12+nV*32:])
for i,k in enumerate(U):
    nm=NM[k]; k0=k
    if not os.path.exists(f'keluar/{k}.raw'): print('tiada',k); k='l1' if os.environ.get('UJI') else exit('belum lengkap')
    x,y=i%4*Z,i//4*Z; T=np.asarray(Image.open(f'm_{k}.png').convert('RGB')).astype(np.float32); L=np.asarray(Image.open(f'm_{k}_l.png')); lum=T@np.array([.3,.55,.15],np.float32)
    for v in (128,255):
        m=L==v
        if m.sum()>100: T[m]=(lum[m]/np.median(lum[m])*145).clip(0,250)[:,None]
    c=np.asarray(Image.fromarray(T.clip(0,255).astype(np.uint8)).resize((Z,Z),Image.LANCZOS)); at[y:y+Z,x:x+Z,:3]=c; at[y:y+Z,x:x+Z,3]=np.asarray(Image.fromarray(L).resize((Z,Z),Image.NEAREST))
    b,nV,nT,nF,uv=baca(f'keluar/{k}.raw'); tulis(f'{Ke}/{nm}.raw',b,nV,(uv*Z+[x,y])/[W,H]); j=json.load(open(f'keluar/{k}.json')); hasil[k0]=dict(nama=nm,tinggi=j['tinggi'],klip=j['klip']); print(k,json.load(open(f'm_{k}_w.json')))
a=np.asarray(Image.open(Kr+'/orang.png').convert('RGBA'))[:H-2*Z]; at[2*Z:,:a.shape[1]]=a; kr=[]
for q in JK['jenis']: b,nV,nT,nF,uv=baca(f'{Kr}/{q["nama"]}.raw'); tulis(f'{Ke}/{q["nama"]}.raw',b,nV,(uv*4096+[0,2*Z])/[W,H]); kr.append(q)
o=[hasil[k] for k in U if k in hasil]; KR=('pekerja','polis','bomba','medik'); J=o[:6]+[q for n in KR for q in kr if q['nama']==n]+o[6:]+[q for q in kr if q['nama'] not in KR]; json.dump(dict(jenis=J,laju=JK['laju']),open(Ke+'/orang.json','w')); print([q['nama'] for q in J]); im=Image.fromarray(at,'RGBA'); im.save(Ke+'/orang.webp',quality=90,exact=True); Image.merge('RGBA',[c.resize((W//2,H//2),Image.NEAREST if i==3 else Image.LANCZOS) for i,c in enumerate(im.split())]).save(Ke+'/orang-ringan.webp',quality=86,exact=True); print([os.path.getsize(Ke+'/'+f)//1024 for f in ('orang.webp','orang-ringan.webp')])
