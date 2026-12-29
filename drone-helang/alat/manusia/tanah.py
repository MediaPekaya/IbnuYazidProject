"""render liat berwarna (warna kasar daripada gambar depan) pandangan kiri/belakang/kanan, ortografik, bersejajar dengan jejaring.
python3 tanah.py nama → t_nama_{b,l,r,f}.png (liat kelabu, untuk topeng) + t_nama.png (helaian berwarna untuk dilukis)"""
import sys,json,numpy as np,trimesh,fast_simplification; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree as KD; import scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra,connected_components
k=sys.argv[1]; import os; m=trimesh.load(f'c_{k}.ply',process=False); vn=m.vertex_normals; W,H=448,1024; S=1.97/H; I=json.load(open(f'c_{k}.json'))
v,f=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=60000); v=v.astype(float); q=trimesh.Trimesh(v,f,process=False); n=q.vertex_normals; v=np.asarray(q.vertices)
A=np.asarray(Image.open(f'g_{k}.png').convert('RGB')).astype(np.float32); al=nd.minimum_filter(np.asarray(Image.open(f'g_{k}_a.png').getchannel('A')),9)>240; A=np.stack([nd.median_filter(A[...,c],9) for c in range(3)],-1)
px=(v[:,0]-I['ox'])/I['s']+I['cx']; py=(I['oy']-v[:,1])/I['s']+I['y0']; ix=np.clip(py,0,A.shape[0]-1).astype(int),np.clip(px,0,A.shape[1]-1).astype(int)
nampak=(n[:,2]>.25)&al[ix]; i=np.where(nampak)[0]; nampak[i]=~q.ray.intersects_any(v[i]+n[i]*.004,np.broadcast_to([0,0,1.],(len(i),3))); # warna disatukan mengikut bahan; bayang gelap dan tepi condong tidak dijadikan punca
from skimage.color import rgb2lab,lab2rgb; from scipy.cluster.vq import kmeans2
Lc=rgb2lab(A[ix][None]/255)[0]; terang=nampak&(n[:,2]>.42)&((Lc[:,0]>14)|(v[:,1]>I['ymu'])); X=np.column_stack([Lc*[.35,1,1],v[:,1]*22]); cen,_=kmeans2(X[terang],10,seed=2,minit='++'); lb=((X[:,None]-cen[None])**2).sum(2).argmin(1)
for c in range(10):
    t=terang&(lb==c)
    if t.sum()<25: terang&=~t; continue
    z=np.array([np.percentile(Lc[t,0],62),*np.median(Lc[t,1:],0)]); Lc[t]=z+(Lc[t]-z)*[.25,.3,.3]
# tompok kecil pada badan (lencana, celah kulit yang tersasar) tidak dijadikan punca; hanya bahan yang benar-benar luas
J=json.load(open(f'g_{k}_j.json')); wx=lambda p:(p-I['cx'])*I['s']+I['ox']; wy=lambda p:I['oy']-(p-I['y0'])*I['s']; e0=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); dkt=np.linalg.norm(Lc[e0[:,0]]*[.35,1,1]-Lc[e0[:,1]]*[.35,1,1],axis=1)<7; e1=e0[terang[e0].all(1)&dkt]; _,kp=connected_components(sp.coo_matrix((np.ones(len(e1)),(e1[:,0],e1[:,1])),(len(v),)*2),False); nk=np.bincount(kp[terang],minlength=kp.max()+1)[kp]
badan=(v[:,1]<I['ysh']-.02)&(v[:,1]>wy(max(J[27][1],J[28][1]))+.03)&np.all([np.hypot(v[:,0]-wx(J[a][0]),v[:,1]-wy(J[a][1]))>.11 for a in (15,16)],0); terang&=~(badan&(nk<terang.sum()*.02)); print('punca dibuang',int((badan&(nk<terang.sum()*.02)&nampak).sum()),int(terang.sum()))
W0=np.clip(lab2rgb(Lc[None])[0],0,1)*255; s=np.where(terang)[0]
e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); d=(v[e[:,0]]-v[e[:,1]])*[1,3,1]; g=sp.coo_matrix((np.linalg.norm(d,axis=1)+1e-6,(e[:,0],e[:,1])),(len(v),)*2).tocsr(); _,_,src=dijkstra(g,directed=False,indices=s,min_only=True,return_predecessors=True); src=np.where(src<0,s[KD(v[s]).query(v)[1]],src); C=W0[src]; rb=terang&(v[:,1]>v[:,1].max()-.07); bl=(n[:,2]<.1)&(v[:,1]>I['ymu']+.01)&~nampak&(v[:,2]<np.median(v[v[:,1]>I['ymu'],2])-.01); C[bl]=np.median(W0[rb],0) if rb.sum()>5 else C[bl]
for _ in range(3): # lembutkan sempadan sedikit
    c=np.zeros_like(C); w=np.zeros(len(v)); np.add.at(c,e[:,0],C[e[:,1]]); np.add.at(c,e[:,1],C[e[:,0]]); np.add.at(w,e[:,0],1); np.add.at(w,e[:,1],1); C=np.where(terang[:,None],C,.4*C+.6*c/np.maximum(w,1)[:,None])
if os.path.exists('pejal.json') and k in json.load(open('pejal.json')): # baju labuh: jalur bahan ikut ketinggian di tempat yang tidak nampak dari depan
    PJ=json.load(open('pejal.json'))[k]; y_=v[:,1]; yk=wy(PJ[0]); nm_=~terang; xw=np.array([wx(J[a][0]) for a in (15,16)]); tn_=np.min([np.hypot(v[:,0]-wx(J[a][0]),(v[:,1]-wy(J[a][1])+.05)*.7) for a in (15,16)],0)<.075; md=(wx(J[23][0])+wx(J[24][0]))/2
    pg=np.abs(v[:,0]-md)<.155; a_=lambda q:np.median(W0[terang&q],0); baju=a_((y_>yk+.05)&(y_<I['ysh']-.08)&pg); seluar=a_((y_<yk-.06)&(y_>wy(max(J[27][1],J[28][1]))+.08)); C[nm_&(y_>yk)&(y_<I['ysh']-.06)&(pg|~tn_)]=baju; C[nm_&(y_<yk-.004)&(y_>wy(max(J[27][1],J[28][1]))+.015)&pg]=seluar
    if len(PJ)>2: tdg=a_((y_>I['ysh']+.02)&(y_<I['ysh']+.09)&(np.abs(v[:,0]-md)<.05)); C[nm_&(y_>I['ysh']+.02)&(v[:,2]<np.median(v[y_>I['ymu'],2])+.03)]=tdg; C[nm_&(y_>I['ysh']-PJ[2])&(n[:,2]<.2)&(np.abs(v[:,0]-md)<.112)]=tdg
PG=json.load(open('pinggang.json')).get(k) if os.path.exists('pinggang.json') else None
PG,xm_=(PG if isinstance(PG,list) else [PG,0])
if PG: # baju dan seluar yang tidak nampak dari depan: satu warna rata, dipisah di pinggang (elak bayang gelap merebak ke belakang)
    y_=v[:,1]; yk=wy(PG); nm_=(~terang)&(n[:,2]<.45); md=(wx(J[23][0])+wx(J[24][0]))/2; a_=lambda q:np.median(W0[terang&q],0); lb_=np.abs(v[:,0]-md)<np.where(y_>I['ysh']-.3,.26,.17); jl=np.min([np.linalg.norm(np.stack([v[:,0]-wx(J[a][0]),v[:,1]-wy(J[a][1])],1),axis=1) for a in (13,14,15,16)],0); kulit_=(C[:,0]-C[:,2]>38)
    baju=a_((y_>yk+.05)&(y_<I['ysh']-.08)&(np.abs(v[:,0]-md)<.14)&(np.abs(v[:,0]-md)>xm_)); seluar=a_((y_<yk-.1)&(y_>yk-.5)&(np.abs(v[:,0]-md)<.17)); C[nm_&(y_>yk)&(y_<I['ysh']+.0)&lb_&(~kulit_|(np.abs(v[:,0]-md)<.145))]=baju; C[nm_&(y_<=yk)&(y_>wy(max(J[27][1],J[28][1]))+.03)&(np.abs(v[:,0]-md)<.2)&(~kulit_|(np.abs(v[:,0]-md)<.155))]=seluar
if k=='w4': # tengkuk: warna kulit rata
    t_=(v[:,1]>I['ysh']+.045)&(v[:,1]<I['ymu']-.005)&(np.abs(v[:,0]-I['ox'])<.075)&~terang; C[t_]=np.median(W0[terang&(np.abs(v[:,0]-I['ox'])<.05)&(np.abs(v[:,1]-I['ymu'])<.05)],0)*.92
if k=='w4': C[(v[:,1]>I['ymu']+.0)&(C[:,2]>C[:,0]-6)&(C.sum(1)<260)]=[27,25,26] # rambut
if k=='w2': # rambut panjang di belakang
    xw=v[:,0]-I['ox']; hs=v[:,1]>I['ysh']-.03; bw=np.where(v[:,1]>I['ysh']+.045,.2,.132+.006*np.sin(v[:,1]*31)); zk=np.median(v[v[:,1]>I['ymu']+.03,2]); zb=np.median(v[(np.abs(v[:,1]-I['ysh']+.12)<.05)&(np.abs(xw)<.1),2])-.03; t_=(n[:,2]<.15)&(np.abs(xw)<bw)&(v[:,1]>wy(PG))&(v[:,1]<I['ymu']+.03)&(v[:,2]<np.where(v[:,1]>I['ysh']+.035,zk-.012,np.where(hs,zk-.045,zb))); C[t_]=[30,27,28]
VC=C[KD(v).query(m.vertices)[1]]; w_={}
if os.path.exists(f't_{k}.asal'): m=trimesh.Trimesh(np.load(f'c_{k}.asal.npy'),m.faces,process=False)
for nm,a in (('b',180),('l',90),('r',-90),('f',0)):
    a=np.radians(a); R=np.array([np.cos(a),0,-np.sin(a)]); F=np.array([np.sin(a),0,np.cos(a)]); X,Y=np.meshgrid((np.arange(W)+.5-W/2)*S,(H/2-np.arange(H)-.5)*S); o=(X[...,None]*R+Y[...,None]*[0,1,0]+F*3).reshape(-1,3)
    loc,ir,it=m.ray.intersects_location(o,np.broadcast_to(-F,o.shape),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(m.triangles[it],loc); z=(vn[m.faces[it]]*b[...,None]).sum(1); z/=np.linalg.norm(z,axis=1,keepdims=True); sh=(.35+.65*np.clip(z@(F*.8+np.array([0,.6,0])),0,1))[:,None]
    im=np.full((H*W,3),140.); im[ir]=sh*[205,203,200]; Image.fromarray(im.reshape(H,W,3).astype(np.uint8)).save(f't_{k}_{nm}.png'); wr=im.copy(); wr[ir]=np.clip((VC[m.faces[it]]*b[...,None]).sum(1)*(.45+.75*sh),0,255); w_[nm]=Image.fromarray(wr.reshape(H,W,3).astype(np.uint8))
c=Image.new('RGB',(W*2,H)); [c.paste(w_[nm],(i*W,0)) for i,nm in enumerate('lb')]; c.save(f't_{k}.png'); w_['r'].save(f't_{k}_wr.png'); w_['l'].save(f't_{k}_wl.png'); w_['b'].save(f't_{k}_wb.png')
