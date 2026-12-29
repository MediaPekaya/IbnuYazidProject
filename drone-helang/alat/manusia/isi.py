"""kepala yang keluar sebagai cangkerang nipis (terbuka di leher) dipejalkan: python3 isi.py hb_nama [aras]"""
import sys,numpy as np,trimesh; from scipy import ndimage as nd; from skimage import measure; from scipy.spatial import ConvexHull; from skimage.draw import polygon
n=sys.argv[1]; c=float(sys.argv[2]) if len(sys.argv)>2 else 5.; d=np.load(n+'.vol.npz'); F=d['F'].astype(np.float32); h=float(d['h']); F=np.pad(F,8,constant_values=12.); o=d['o']-8*h; F=nd.gaussian_filter(F,.8)
l,m=nd.label(F<c); z=np.bincount(l.ravel()); z[0]=0; F[(l>0)&(l!=z.argmax())]=12; S=F<c
z0=np.where(S.any((0,1)))[0]; ys=np.where(S.any((0,2)))[0]
# baris paling bawah yang masih ada tengkuk (belakang) dan leher (depan)
zm=(z0[0]+z0[-1])//2; xm=S.shape[0]//2; bl=[j for j in ys if S[xm-20:xm+20,j,:zm].any() and S[xm-20:xm+20,j,zm:].any()]; y0=min(bl)+4; p=np.argwhere(S[:,y0-1:y0+2].any(1)); q=p[ConvexHull(p).vertices]; pl=np.zeros(S[:,0].shape,bool); pl[polygon(q[:,0],q[:,1],pl.shape)]=True; pl=nd.binary_dilation(pl,iterations=3)
print('aras',y0,ys[0],ys[-1],pl.sum()); I=S.copy(); disk=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r+.3
for j in range(y0,ys[-1]+1):
    m0=S[:,j]
    for r in (2,5,9,14):
        q=nd.binary_fill_holes(nd.binary_closing(np.pad(m0,16),disk(r)))[16:-16,16:-16]
        if q.sum()>2.2*m0.sum() or r==14: break
    I[:,j]=nd.binary_opening(q,disk(3))|m0
I[:,:y0]=False; I=nd.binary_closing(I,iterations=3); I=nd.binary_fill_holes(I); R_=np.stack(np.mgrid[-5:6,-5:6,-5:6]); R_=(R_**2).sum(0)<=26; O_=nd.binary_opening(I,R_); K=I&~O_; w_=np.zeros_like(I); w_[:,int(y0+.62*(ys[-1]-y0)):]=True; w_[:,:,int(zm+.25*(z0[-1]-zm)):]=False; I&=~(K&w_); S&=~(K&w_); F[K&w_]=c+2; print('benjol',int((K&w_).sum())); print('pejal',I.mean().round(3),'cangkerang',S.mean().round(3))
t=nd.distance_transform_edt(I).astype(np.float32); G=np.where(S&(t<4),F-c,np.where(I,-np.minimum(t,8),np.maximum(F-c,1))); G[:,:y0]=np.maximum(G[:,:y0],3); G=nd.gaussian_filter(G,1.)
if len(sys.argv)>3: # sanggul: y,z,jejari (unit jejaring) — bebola pipih berlilit, disambung licin
    yb,zb,rb=map(float,sys.argv[3].split(',')); pz=max(0,int((o[2]-(zb-rb*1.3))/h)+4); G=np.pad(G,((0,0),(0,0),(pz,0)),constant_values=12.); o=o-np.array([0,0,pz*h]); x,y,z=[o[i]+h*np.arange(G.shape[i]) for i in range(3)]; X,Y,Z=np.meshgrid(x-(np.median(x)),y-yb,z-zb,indexing='ij'); rr=np.sqrt(X**2+Y**2); th=np.arctan2(Y,X); q=np.sqrt((X/1.08)**2+Y**2+(Z/.80)**2)-rb-.010*np.cos(th+rr/rb*8.5)*np.clip(rr/rb*2,0,1); q=q/h*2.; kk=5.; a_=np.clip(.5+.5*(G-q)/kk,0,1); G=G*(1-a_)+q*a_-kk*a_*(1-a_)
import json; json.dump([w_.tolist() for w_ in np.array([[-.566,-.95,-.75],[.572,.955,.744]])],open(n+'.had.json','w'))
# bintik keluar masuk pada kulit dilicinkan sedikit
np.savez(n+'.vol.npz',F=np.clip(G,-60,60).astype(np.float16),o=o,h=h); V,T,_,_=measure.marching_cubes(G,0); w=trimesh.Trimesh(V*h+o,T[:,::-1],process=False); w.invert() if w.volume<0 else 0; w=max(w.split(only_watertight=False),key=lambda q:len(q.faces)); w.export(n+'.ply'); print(len(w.faces),w.bounds.round(3).tolist())
