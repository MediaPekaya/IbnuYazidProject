"""lenturkan jejaring (arah x,y) supaya siluet dan mukanya tepat dengan gambar asal. python3 lentur.py nama : c0_k.ply → c_k.ply"""
import sys,json,numpy as np,trimesh,scipy.sparse as sp,scipy.sparse.linalg as sl,mediapipe as mp; from PIL import Image,ImageDraw; from scipy import ndimage as nd; from scipy.spatial import cKDTree as KD
from skimage import measure; from mediapipe.tasks import python as mpt; from mediapipe.tasks.python import vision as v
k=sys.argv[1]; m=trimesh.load(f'c0_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); im=Image.open(f'g_{k}_a.png'); W,H=im.size; f=864/H; A=np.asarray(im.getchannel('A').resize((round(W*f),864),Image.LANCZOS))>127; h,w=A.shape; q=json.load(open(f'h_{k}.json'))
toP=lambda V:np.column_stack([((V[:,0]-I['ox'])/I['s']+I['cx'])*f,((I['oy']-V[:,1])/I['s']+I['y0'])*f]); toV=lambda p:np.column_stack([(p[:,0]/f-I['cx'])*I['s']+I['ox'],I['oy']-(p[:,1]/f-I['y0'])*I['s']])
def sil(P): d=Image.new('L',(w,h)); D=ImageDraw.Draw(d); [D.polygon([tuple(x) for x in t],fill=255) for t in P[Ff]]; return np.asarray(d)>127
import fast_simplification; Vs,Ff=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=20000); Ps=toP(Vs); P0=toP(m.vertices)
def kontur(B):
    B=nd.binary_fill_holes(B)&B; o=[]; s=nd.gaussian_filter(B.astype(float),1.5); g=np.stack([nd.sobel(s,1),nd.sobel(s,0)],-1)
    for c in measure.find_contours(s,.5):
        if len(c)<60: continue
        c=c[::2]; n=np.stack([nd.map_coordinates(g[...,i],c.T,order=1) for i in (0,1)],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; o.append(np.column_stack([c[:,::-1],n]))
    return np.concatenate(o)
# titik muka: gambar lawan liat
L=v.FaceLandmarker.create_from_options(v.FaceLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path='wt/mp/face.task'),min_face_detection_confidence=.15,min_face_presence_confidence=.15))
def muka(fn):
    a=np.array(Image.open(fn).convert('RGB').resize((768,768))); r=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=a)).face_landmarks; return None if not r else np.array([[(q[0]+p.x*(q[2]-q[0]))*f,(q[1]+p.y*(q[3]-q[1]))*f] for p in r[0]])
fa,fb=muka(f'ch_{k}.png'),muka(f'h_{k}_r.png'); print('muka liat',fa is not None,'gambar',fb is not None, 'beza px %.1f'%np.linalg.norm(fa-fb,axis=1).mean() if fa is not None and fb is not None else '')
if fa is not None and fb is not None and np.linalg.norm(fa-fb,axis=1).mean()<14:
    hal=np.r_[33,133,159,145,362,263,386,374,1,2,4,5,6,195,98,327,61,291,0,17,13,14,152,199,70,105,107,300,334,336,10,168,234,454,172,397]; X0,Y0=fa[hal],fb[hal]
else: X0=Y0=np.zeros((0,2))
C=16; gw,gh=w//C+2,h//C+2; N=gw*gh; ids=lambda x,y:y*gw+x
def basis(P):
    x=np.clip(P[:,0]/C,0,gw-1.001); y=np.clip(P[:,1]/C,0,gh-1.001); i,j=x.astype(int),y.astype(int); a,b=x-i,y-j; n=len(P); r=np.repeat(np.arange(n),4); return sp.csr_matrix((np.column_stack([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b]).ravel(),(r,np.column_stack([ids(i,j),ids(i+1,j),ids(i,j+1),ids(i+1,j+1)]).ravel())),(n,N))
R=[];Cn=[];Vl=[];n=0
for y in range(gh):
    for x in range(gw):
        for dx,dy in((1,0),(0,1)):
            if 0<x*dx+y*dy and x+dx<gw and y+dy<gh:
                R+=[n]*3; Cn+=[ids(x-dx,y-dy),ids(x,y),ids(x+dx,y+dy)]; Vl+=[1,-2,1]; n+=1
B2=sp.csr_matrix((Vl,(R,Cn)),(n,N)); E1=sp.eye(N)*.02
U=np.zeros((N,2)); T=kontur(A); tr=KD(T[:,:2]); S0=kontur(sil(Ps)); Bs=basis(S0[:,:2]); Bf=basis(X0) if len(X0) else None
for it,(lam,rad) in enumerate([(40,60),(20,45),(10,35),(6,28),(3,22),(2,18),(1.2,14),(1.,12)]):
    Pn=S0[:,:2]+Bs@U; d,j=tr.query(Pn,k=30,distance_upper_bound=rad); j2=np.minimum(j,len(T)-1); ct=(T[j2,2:]*S0[:,None,2:]).sum(2); co=np.where((d<rad)&(ct>.6),d+(1-ct)*15,1e9); b=co.argmin(1); ok=co[np.arange(len(co)),b]<1e8; tg=T[j2[np.arange(len(co)),b],:2]; n_=T[j2[np.arange(len(co)),b],2:]; Bk=Bs[ok]; res=[]
    # titik-ke-garis, x dan y berkait
    Nx,Ny=sp.diags(n_[ok,0]),sp.diags(n_[ok,1]); M1=sp.hstack([Nx@Bk,Ny@Bk]); r1=((tg-S0[:,:2])[ok]*n_[ok]).sum(1); M2=sp.block_diag([Bk,Bk])*.25; r2=(tg-S0[:,:2])[ok].T.ravel()*.25; M=[M1,M2,sp.block_diag([B2,B2])*lam,sp.block_diag([E1,E1])]; r=[r1,r2,np.zeros(2*B2.shape[0]),np.zeros(2*N)]
    if Bf is not None: M.append(sp.block_diag([Bf,Bf])*6); r.append((Y0-X0).T.ravel()*6)
    M=sp.vstack(M).tocsr(); U=sl.spsolve((M.T@M).tocsc(),M.T@np.concatenate(r)).reshape(2,N).T
    print(it,'padan %.2f'%ok.mean(),'jarak %.2f px'%np.abs(((S0[:,:2]+Bs@U-tg)*n_).sum(1)[ok]).mean())
iou=lambda a,b:(a&b).sum()/(a|b).sum(); Pn=Ps+basis(Ps)@U; print('IoU %.3f → %.3f'%(iou(sil(Ps),A),iou(sil(Pn),A)))
D=basis(P0)@U; nv=m.vertices.copy(); nv[:,:2]=toV(P0+D); 
# tebal ikut lebar supaya orang tidak jadi pipih/gemuk: skala z sederhana ikut skala x setempat badan
r=np.linspace(0,h,60); sx=[]
for a in r: s=np.abs(P0[:,1]-a)<8; sx.append(np.ptp((P0+D)[s,0])/max(np.ptp(P0[s,0]),1) if s.sum()>50 else 1)
sx=nd.gaussian_filter1d(np.clip(sx,.8,1.1),3); zc=np.median(nv[:,2]); nv[:,2]=zc+(nv[:,2]-zc)*(1-(1-np.interp(P0[:,1],r,sx))*.7); print('skala x',np.round([sx.min(),sx.max()],2))
if fb is not None and k!='l1_': # hidung Melayu: batang rendah dan hujung tidak terlalu ke depan
    hd=toV(fb[[4]])[0]; bt=toV(fb[[168]])[0]; dpn=nv[:,2]>np.percentile(nv[nv[:,1]>I['ymu']-.02,2],70); u=np.clip((nv[:,1]-hd[1])/(bt[1]-hd[1]),0,1); jr=np.hypot((nv[:,0]-hd[0]-(bt[0]-hd[0])*u)/.026,np.where(nv[:,1]<hd[1],(nv[:,1]-hd[1])/.02,np.where(nv[:,1]>bt[1],(nv[:,1]-bt[1])/.03,0))); nv[:,2]-=np.exp(-jr**2)*(.0125 if k[0]=='w' else .009)*(1-.45*u)*dpn; print('hidung',round(float(hd[1]),3))
np.save(f'c_{k}.asal.npy',m.vertices.astype(np.float32)); m2=trimesh.Trimesh(nv,m.faces,process=False); m2.export(f'c_{k}.ply')
