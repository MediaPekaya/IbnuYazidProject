"""badan + kepala terperinci → satu permukaan (campur medan jarak), kemudian dikurangkan. python3 cantum.py nama"""
import sys,json,numpy as np,trimesh,fast_simplification
from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree as KD; from skimage import measure
k=sys.argv[1]; H=float(sys.argv[2]) if len(sys.argv)>2 else .0026
HL={'w4':1.5,'l4':1.9,'w1':1.5,'w2':1.5,'w3':1.6}.get(k,1.2) # kelicinan kulit muka
def vol(n):
    d=np.load(n+'.vol.npz'); F=d['F'].astype(np.float32); h=float(d['h']); F=nd.median_filter(F,5) if n[0]=='h' else F; G=nd.gaussian_filter(np.clip(F,-12,12) if n[0]=='h' else np.clip(F,-5,5),HL if n[0]=='h' else 1.); g=np.sqrt(sum(x*x for x in np.gradient(G,h))); return np.clip(G/np.maximum(g,np.percentile(g[np.abs(F)<3],10)),-.05,.05),d['o'],h
def bb(f):
    a=np.array(Image.open(f).getchannel('A'))>127; y,x=np.where(a); return x.min(),y.min(),x.max()+1,y.max()+1
b=trimesh.load(f'b_{k}.ply',process=False); c=trimesh.load(f'hb_{k}.ply',process=False); q=json.load(open(f'h_{k}.json')); import os; cb=np.array(json.load(open(f'hb_{k}.had.json'))) if os.path.exists(f'hb_{k}.had.json') else c.bounds; J=np.array(json.load(open(f'g_{k}_j.json')))
B=bb(f'g_{k}_a.png'); s=(b.bounds[1,1]-b.bounds[0,1])/(B[3]-B[1]); kx=lambda p:(p-(B[0]+B[2])/2)*s+(b.bounds[0,0]+b.bounds[1,0])/2; ky=lambda p:b.bounds[1,1]-(p-B[1])*s
C=bb(f'hb_{k}_a.png'); f=(q[2]-q[0])/1024; sh=(cb[1,1]-cb[0,1])/((C[3]-C[1])*f)  # unit kepala setiap piksel gambar
sc=s/sh; t=np.array([kx(q[0]+(C[0]+C[2])/2*f)-sc*(cb[0,0]+cb[1,0])/2,ky(q[1]+C[1]*f)-sc*cb[1,1],0]); R=np.eye(3)
ysh=ky(J[[11,12],1].mean()); ymu=ky(J[[9,10],1].mean()); vb,nb=b.vertices,b.vertex_normals; i=vb[:,1]>ysh+.3*(ymu-ysh); tb=KD(vb[i]); vb_,nb_=vb[i],nb[i]
vc=c.vertices[::7]; nc=c.vertex_normals[::7]
t[2]=np.median(vb_[:,2])-sc*np.median(vc[(sc*vc[:,1]+t[1])>ysh+.3*(ymu-ysh),2])
for it in range(60):
    p=sc*vc@R.T+t; m=p[:,1]>ysh+.35*(ymu-ysh); d,j=tb.query(p[m]); ok=((nc[m]@R.T*nb_[j]).sum(1)>.6)&(d<.05); ok&=d<=np.percentile(d[ok],80); X=vc[m][ok]; Y=vb_[j[ok]]; n=nb_[j[ok]]
    # titik-ke-satah: skala, pusing paksi x, anjak
    x=p[m][ok]; cx=x.mean(0); u=x-cx; A=np.column_stack([(u*n).sum(1),u[:,1]*n[:,2]-u[:,2]*n[:,1],n]); r=((Y-x)*n).sum(1); w=np.linalg.lstsq(np.vstack([A,np.diag([.5,.5,0,0,0])*np.sqrt(len(r))*.05]),np.r_[r,np.zeros(5)],rcond=None)[0]; a=w[1]; dR=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); g=1+w[0]; t=g*dR@(t-cx)+cx+w[2:]; R=dR@R; sc*=g
print(k,'skala kepala %.4f'%sc,'pitch %.2f'%np.degrees(np.arctan2(R[2,1],R[1,1])),'ralat',np.abs(r).mean().round(5),t.round(4))
Fb,ob,hb=vol(f'b_{k}'); Fc,oc,hc=vol(f'hb_{k}'); lo=b.bounds[0]-.02; hi=b.bounds[1]+np.array([.03,.10,.03]); ax=[np.arange(lo[i],hi[i],H) for i in range(3)]; G=np.meshgrid(*ax,indexing='ij'); sp=lambda F,P,o,h:nd.map_coordinates(F,[(P[i]-o[i])/h for i in range(3)],order=1,mode='nearest')
D=sp(Fb,G,ob,hb).astype(np.float32); iy=np.searchsorted(ax[1],ysh); P=np.stack([g[:,iy:] for g in G],-1); Q=((P-t)@R)/sc; E=sp(Fc,np.moveaxis(Q,-1,0),oc,hc)*sc
y=P[...,1]; w=np.clip((y-(ysh+.62*(ymu-ysh)))/(.18*(ymu-ysh)),0,1); w=w*w*(3-2*w); D0=D[:,iy:].copy(); D[:,iy:]=D[:,iy:]*(1-w)+E*w
if k=='w2': # rambut panjang: rambut badan (labuh) dicantum dengan rambut kepala, muka kekal daripada kepala terperinci
    zf=np.median(P[...,2][(D0<0)&(y>ymu)]); g_=np.clip((zf+.012-P[...,2])/.02,0,1); wb=np.clip((y-(ymu-.005))/.075,0,1); wb=wb*wb*(3-2*wb); U=D0*(1-wb)+np.minimum(E,D0+.02)*wb; D[:,iy:]=D[:,iy:]*(1-g_)+U*g_
# kain nipis (kelim, kaki seluar) dijadikan pejal: setiap hirisan mendatar ditutup dan diisi. pejal.json: {nama:[baris kelim, baris atas]} = baju labuh yang mesti padat keliling
import os; from scipy.spatial import ConvexHull,Delaunay
PJ=json.load(open('pejal.json')).get(k) if os.path.exists('pejal.json') else None; r_=lambda n:(np.hypot(*np.mgrid[-n:n+1,-n:n+1])<=n+.3)
from skimage.draw import polygon
S0=nd.map_coordinates((np.load(f'b_{k}.vol.npz')['F']<0).astype(np.float32),[(G[i]-ob[i])/hb for i in range(3)],order=1)>.35; S0[:,iy:]&=(P[...,1]<ysh+.62*(ymu-ysh)); S0|=D<0; S1=S0.copy()
yh_=ky(J[[23,24],1].mean()); AL=np.array(Image.open(f'g_{k}_a.png').getchannel('A'))>127; tg=int((B[0]+B[2])/2); ya_=ky(J[[27,28],1].min())
def lebar(y): # tepi kiri kanan kain badan pada baris itu dalam gambar (tangan tidak termasuk)
    r=AL[int(np.clip((b.bounds[1,1]-y)/s+B[1],0,AL.shape[0]-1))]; i=tg
    if not r[i]: return None
    a=i-np.argmax(~r[:i][::-1]); c=i+np.argmax(~r[i:]); return kx(a),kx(c)
# tapak kasut yang terpisah disambung menegak
z_=ax[1]<ya_; q=np.pad(S0[:,z_],((0,0),(12,12),(0,0))); q=nd.binary_closing(q,np.ones((1,19,1)))[:,12:-12]; q=nd.binary_closing(np.pad(q,6),nd.iterate_structure(nd.generate_binary_structure(3,1),4))[6:-6,6:-6,6:-6]; S0[:,z_]|=q; S1=S0.copy(); ld=[lebar(y) for y in ax[1]]
for j in range(S0.shape[1]):
    yj=ax[1][j]; m2=S0[:,j]
    if not m2.any(): continue
    if yj<yh_ or PJ: q=np.pad(m2,8); q=nd.binary_closing(q,r_(5))[8:-8,8:-8]; m2=nd.binary_fill_holes(q)
    if PJ and ky(PJ[0])<yj<ky(PJ[1]):
        m3=m2.copy(); w2=ld[j]
        if w2: m3[:np.searchsorted(ax[0],w2[0]+.004)]=False; m3[np.searchsorted(ax[0],w2[1]-.004):]=False
        l_,n_=nd.label(m3); xs=np.arange(m2.shape[0]); mid=np.searchsorted(ax[0],kx((B[0]+B[2])/2)); hw=.16/H; ok=[i for i in range(1,n_+1) if abs((l_==i).nonzero()[0].mean()-mid)<hw]; pt=np.argwhere(np.isin(l_,ok)); h_=pt[ConvexHull(pt).vertices] if len(pt)>8 else pt; rr,cc=polygon(h_[:,0],h_[:,1],m2.shape) if len(pt)>8 else ([],[]); m2=m2.copy(); m2[rr,cc]=True
    if PJ and ysh-.06<yj<ysh+.9*(ymu-ysh): q=np.pad(m2,14); m2=nd.binary_fill_holes(nd.binary_closing(q,r_(11))[14:-14,14:-14])
    S1[:,j]=m2
if PJ and len(PJ)>2: # tudung labuh menutup tengkuk: badan cembung antara belakang kepala dan belakang bahu
    xm=kx((B[0]+B[2])/2); I_=np.argwhere(S1); Pt=I_*H+lo; hd=Pt[Pt[:,1]>ymu]; zm=np.median(hd[:,2]); lb_=.115
    a_=Pt[(Pt[:,1]>ymu+.0)&(Pt[:,1]<ymu+.075)&(Pt[:,2]<zm+.01)]; b_=Pt[(Pt[:,1]>ysh-PJ[2])&(Pt[:,1]<ysh-PJ[2]+.01)&(np.abs(Pt[:,0]-xm)<lb_)&(Pt[:,2]<np.median(Pt[(np.abs(Pt[:,1]-ysh+.05)<.01),2]))]; b_=b_-[0,0,.004]; bh=Pt[(np.abs(Pt[:,1]-ysh-.015)<.006)&(np.abs(Pt[:,0]-xm)<lb_+.02)&(Pt[:,2]<zm+.01)]
    dl=Delaunay(np.concatenate([a_[::9],b_[::3],bh[::5]])); q=np.concatenate([a_,b_]); i0=((q.min(0)-lo)/H).astype(int); i1=((q.max(0)-lo)/H).astype(int)+2; g_=np.stack(np.meshgrid(*[np.arange(i0[i],i1[i]) for i in range(3)],indexing='ij'),-1); dlm=dl.find_simplex(g_.reshape(-1,3)*H+lo).reshape(g_.shape[:3])>=0; S1[i0[0]:i1[0],i0[1]:i1[1],i0[2]:i1[2]]|=dlm; print('tudung',int(dlm.sum()))
if (S1&(D>0)).any():
    s_=nd.gaussian_filter(S1.astype(np.float32),2.6); sd=(nd.distance_transform_edt(s_<.5)-nd.distance_transform_edt(s_>=.5))*H; sd=nd.gaussian_filter(sd.astype(np.float32),.8); baru=nd.gaussian_filter(nd.binary_dilation(S1&~nd.binary_dilation(D<0,iterations=1),iterations=9).astype(np.float32),4); D=np.where(baru>.02,D*(1-baru)+sd*baru,D); BR=baru; print('dipejalkan',int((S1&~S0).sum()))
# tangan mesti terpisah daripada baju: celah yang nampak dalam gambar depan diukir menembusi seluruh kedalaman
bj=0; CL=[]
for j in range(D.shape[1]):
    yj=ax[1][j]
    if not (yh_-.32<yj<ysh-.12): continue
    r=AL[int(np.clip((b.bounds[1,1]-yj)/s+B[1],0,AL.shape[0]-1))]; e=[]
    if r[tg]:
        a=tg-np.argmax(~r[:tg][::-1]); c=tg+np.argmax(~r[tg:]); q=r[max(a-70,0):a][::-1]; e+=[(a-np.argmax(q),a)] if q.any() else []; q=r[c:c+70]; e+=[(c,c+np.argmax(q))] if q.any() else []
    else: # paha terpisah: celah antara paha dan tangan
        for tanda,q0 in ((-1,r[:tg][::-1]),(1,r[tg:])):
            if not q0.any(): continue
            i0_=np.argmax(q0); i1_=i0_+np.argmax(~q0[i0_:]); q=q0[i1_:i1_+70]
            if q.any(): g1=i1_+np.argmax(q); e.append((tg-g1,tg-i1_) if tanda<0 else (tg+i1_,tg+g1))
    for a,c in e:
        if c-a<2 or c-a>70: continue
        x0,x1=kx(a),kx(c); ii=(ax[0]>x0-.012)&(ax[0]<x1+.012); CL.append((j,x0,x1,bool((D[ii,j].min(1)>0).any())))
buka=np.mean([c[3] for c in CL]) if CL else 1
if buka<(1. if k in ('w2','w4') else .85): # hanya jika bentuk asal melekatkan tangan pada badan
    ZJ={}
    for j,x0,x1,o_ in CL: # baris yang melekat dipotong nipis di tempat paling nipis supaya pinggul kekal bulat; hujung potongan disambung ke celah yang sudah terbuka
        i_=np.where((ax[0]>x0-.012)&(ax[0]<x1+.012))[0]; tb=(D[i_,j]<0).sum(1).astype(float); bb=np.where(tb<1)[0]
        if o_ and len(bb): r_g=np.split(bb,np.where(np.diff(bb)>1)[0]+1); x_=ax[0][i_[int(np.median(max(r_g,key=len)))]]
        else: x_=ax[0][i_[(tb+1.5*np.abs(ax[0][i_]-(x0+x1)/2)/H).argmin()]]
        ZJ.setdefault(x0>kx(tg),{})[j]=(x_,not o_)
    for q_ in ZJ.values():
        js=np.array(sorted(q_)); xs_=nd.gaussian_filter1d(nd.median_filter(np.array([q_[z][0] for z in js]),7,mode='nearest'),3,mode='nearest'); md_=nd.binary_dilation(np.array([q_[z][1] for z in js]),iterations=14); ga=np.abs(np.gradient(xs_))
        for j,x_,t_,g_ in zip(js,xs_,md_,ga):
            if t_: D[:,j]=np.maximum(D[:,j],np.minimum((.0055+g_*.8-np.abs(ax[0]-x_))[:,None],.012)); bj+=1
print('sudah terbuka %.2f'%buka,end=' ')
print('celah tangan',bj)
D[D>.049]=.05; V,T,_,_=measure.marching_cubes(D,0,spacing=(H,)*3); V=V+lo; m=trimesh.Trimesh(V,T,process=False); m.invert() if m.volume<0 else 0
cc=sorted(m.split(only_watertight=False),key=lambda z:-len(z.faces)); print('bahagian',[len(z.faces) for z in cc[:6]]); m=trimesh.util.concatenate([z for z in cc if len(z.faces)>.015*len(cc[0].faces)]); trimesh.smoothing.filter_taubin(m,lamb=.5,nu=.52,iterations=12)
if 'BR' in globals(): # kesan tangga pada bahagian yang dipejalkan dilicinkan lebih
    w_=nd.map_coordinates(nd.gaussian_filter(BR,3),((m.vertices-lo)/H).T,order=1,mode='nearest'); w_=np.clip(w_*3,0,1)[:,None]; m2_=m.copy(); trimesh.smoothing.filter_taubin(m2_,lamb=.6,nu=.61,iterations=90)
    if 1: # tangan dan celahnya tidak dilicinkan berlebihan
        tn_=np.min([np.hypot(m.vertices[:,0]-kx(J[a][0]),(m.vertices[:,1]-ky(J[a][1])+.05)*.6) for a in (15,16)],0); w_=w_*np.clip((tn_-.05)/.03,0,1)[:,None]
    m.vertices=m.vertices*(1-w_)+m2_.vertices*w_
    if PJ: # kain labuh: riak daripada hirisan dihapuskan
        v0=m.vertices.copy(); n0=m.vertex_normals.copy(); sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1); wb=np.clip(w_[:,0]*1.5,0,1)*sm(v0[:,1],ky(PJ[0])+.012,ky(PJ[0])+.04)*sm(-v0[:,1],-(ysh-.02),-(ysh-.06))*sm(-np.abs(v0[:,0]-kx((B[0]+B[2])/2)),-.17,-.14)
        if len(PJ)>2: wb=np.maximum(wb,sm(v0[:,1],ysh-PJ[2]+.004,ysh-PJ[2]+.02)*sm(-v0[:,1],-(ymu+.09),-(ymu+.03))*sm(-n0[:,2],-.35,.15)*sm(-v0[:,2],-(np.median(v0[v0[:,1]>ymu,2])+.02),-(np.median(v0[v0[:,1]>ymu,2])-.01)))
        m3=m.copy(); trimesh.smoothing.filter_laplacian(m3,lamb=.5,iterations=70,volume_constraint=False); m.vertices=v0*(1-wb[:,None])+m3.vertices*wb[:,None]
m.export(f'c_{k}.ply'); m.export(f'c0_{k}.ply'); json.dump(dict(s=s,cx=float((B[0]+B[2])/2),ox=float((b.bounds[0,0]+b.bounds[1,0])/2),y0=int(B[1]),oy=float(b.bounds[1,1]),ysh=float(ysh),ymu=float(ymu)),open(f'c_{k}.json','w')); print(len(m.faces),m.bounds.round(3).tolist())
