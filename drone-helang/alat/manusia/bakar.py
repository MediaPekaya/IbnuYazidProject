"""kurangkan jejaring, buka UV, bakar warna daripada 4 pandangan. python3 bakar.py nama [tris] [tex] → m_nama.npz + m_nama.png"""
import os,sys,json,time,numpy as np,trimesh,fast_simplification,xatlas
from PIL import Image,ImageFilter; from scipy import ndimage as nd; from scipy.spatial import cKDTree as KD
k=sys.argv[1]; NT=int(sys.argv[2]) if len(sys.argv)>2 else 50000; TX=int(sys.argv[3]) if len(sys.argv)>3 else 2048; T0=time.time(); log=lambda *a:print(f'{time.time()-T0:.0f}s',*a,flush=True)
hi=trimesh.load(f'c_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); J=np.array(json.load(open(f'g_{k}_j.json'))); V=hi.vertices.copy()
PJ=json.load(open('pejal.json')).get(k,[]) if os.path.exists('pejal.json') else []; PG=json.load(open('pinggang.json')).get(k) if os.path.exists('pinggang.json') else None; PG=PG[0] if isinstance(PG,list) else PG; UB=k in ('l4',) # UB: rambut beruban
HJ=len(PJ)>2 # HJ: bertudung, tiada rambut atau telinga
wx=lambda p:(p-I['cx'])*I['s']+I['ox']; wy=lambda p:I['oy']-(p-I['y0'])*I['s']; lm=lambda t:t*t*(3-2*t)
# kepala dan tangan dibesarkan sementara supaya dapat lebih banyak segi tiga
S=V.copy(); yk=I['ysh']+.35*(I['ymu']-I['ysh']); u=np.clip((V[:,1]-yk)/.04,0,1); kc=np.array([0,yk,np.median(V[V[:,1]>yk,2])]); S=np.where(u[:,None]>0,kc+(V-kc)*(1+1.5*lm(u))[:,None],S)
import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
def tangan(q,c,d): # hanya tangan yang bersambung dengan pergelangan, bukan poket atau peha di belakangnya
    m=(np.linalg.norm(V[:,:2]-c,axis=1)<.17)&(np.abs((V[:,:2]-c)@[d[1],-d[0]])<.09)&(q>0); f_=hi.faces[m[hi.faces].all(1)]; g_=sp.coo_matrix((np.ones(len(f_)*2),(np.r_[f_[:,0],f_[:,1]],np.r_[f_[:,1],f_[:,2]])),(len(V),)*2); _,l_=connected_components(g_,False); w_=m&(q<.02)&(np.linalg.norm(V[:,:2]-c,axis=1)<.035); z=np.bincount(l_[w_]).argmax() if w_.any() else -1; r=m&(l_==z); print('tangan',int(r.sum()),int(m.sum())); return r|((np.linalg.norm(V[:,:2]-c,axis=1)<.17)&(q<=0))
TGN=np.zeros(len(V),bool)
for a in (15,16):
    c=np.array([wx(J[a][0]),wy(J[a][1])]); d=c-np.array([wx(J[a-2][0]),wy(J[a-2][1])]); d/=np.linalg.norm(d); q=(V[:,:2]-c)@d; m=tangan(q,c,d); TGN|=m&(q>0); u=lm(np.clip(q/.03,0,1))*m; z=np.median(V[m&(q>0),2]); c3=np.r_[c,z]; S=np.where(u[:,None]>0,c3+(V-c3)*(1+2.2*u)[:,None]+np.array([np.sign(c[0]-I['ox'])*.35,0,0])*u[:,None],S)
# koyakan antara titik berskala dielak kerana kedudukan akhir dibaca semula daripada permukaan asal
Sv,Ff=fast_simplification.simplify(S.astype(np.float32),hi.faces.astype(np.int32),target_count=NT); d,j=KD(S).query(Sv,k=4); w=1/(d+1e-6); w/=w.sum(1,keepdims=True); P=(V[j]*w[...,None]).sum(1); AS=np.load(f'c_{k}.asal.npy').astype(float) if os.path.exists(f't_{k}.asal') else V; PO=(AS[j]*w[...,None]).sum(1); N=(hi.vertex_normals[j]*w[...,None]).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True); log('segi tiga',len(Ff))
at=xatlas.Atlas(); at.add_mesh(P.astype(np.float32),Ff.astype(np.uint32),N.astype(np.float32)); co=xatlas.ChartOptions(); co.max_iterations=2; co.normal_deviation_weight=1.2; co.max_cost=4.; po=xatlas.PackOptions(); po.resolution=TX; po.padding=4; po.bilinear=True; at.generate(co,po); vm,F,UV=at[0]; P,N,PO=P[vm],N[vm],PO[vm]; log('uv',len(vm),'carta',at.chart_count,'guna %.2f'%at.utilization)
# setiap teksel → kedudukan & normal
fl=trimesh.Trimesh(np.column_stack([UV,np.zeros(len(UV))]),F,process=False); X,Y=np.meshgrid((np.arange(TX)+.5)/TX,(np.arange(TX)+.5)/TX); o=np.column_stack([X.ravel(),Y.ravel(),np.ones(TX*TX)]); it=fl.ray.intersects_first(o,np.broadcast_to([0,0,-1.],o.shape)); g=np.where(it>=0)[0]; it=it[g]; ba=trimesh.triangles.points_to_barycentric(fl.triangles[it],np.column_stack([o[g,:2],np.zeros(len(g))])); p=(P[F[it]]*ba[...,None]).sum(1); po=(PO[F[it]]*ba[...,None]).sum(1); n=(N[F[it]]*ba[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); log('teksel',len(g))
def baca(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
def kulitkan(A,r): # warna lembut daripada gambar asal, butiran halus daripada lukisan dekat; bintik pada kulit rata dibuang
    r=np.asarray(r.convert('RGB').resize((A.shape[1],A.shape[0]),Image.LANCZOS)).astype(np.float32)/255; h=A.shape[0]; w=A.shape[1]; u=(slice(int(h*.22),int(h*.62)),slice(int(w*.36),int(w*.64))); m0,s0=r[u].mean((0,1)),r[u].std((0,1)); m1,s1=A[u].mean((0,1)),A[u].std((0,1)); return np.clip((A-m1)*np.clip(s0/s1,.7,1.1)+m0,0,1)
def sampel(A,x,y): return np.stack([nd.map_coordinates(A[...,c],[y-.5,x-.5],order=1,mode='nearest') for c in range(A.shape[2])],1)
fr=np.asarray(Image.open(f'g_{k}.png').convert('RGB')).astype(np.float32)/255; af=np.asarray(Image.open(f'g_{k}_a.png').getchannel('A')).astype(np.float32)/255
import os
if os.path.exists(f'v_{k}.png'):
    A=Image.open(f'v_{k}.png'); np_=round(A.width/A.height*1024/448); w_=A.width//np_; [A.crop((i*w_,0,(i+1)*w_,A.height)).save(f'v_{k}_{v}.png') for i,v in enumerate('lbr'[:np_])]
q=json.load(open(f'h_{k}.json'))
pandang=[('f',0)]+[(v,a) for v,a in(('b',180),('l',90),('r',-90)) if os.path.exists(f'v_{k}_{v}.png') or (v=='r' and os.path.exists(f'v_{k}_l.png'))]; C,W,NF,RAW=[],[],[],[]
def dalam(R,D,S,V_): # peta jarak pada grid 1/420 unit; pulangkan 1 di tempat yang selamat
    h_=1/420; gx=np.arange(-1.05,1.05,h_); gy=np.arange(-1.02,1.02,h_); X,Y=np.meshgrid(gx,gy); o=X[...,None]*R+Y[...,None]*np.array([0,1.,0])+D*3; m_=trimesh.Trimesh(V_,hi.faces,process=False); loc,ir,_=m_.ray.intersects_location(o.reshape(-1,3),np.broadcast_to(-D,(X.size,3)),multiple_hits=False); Z=np.full(X.size,-9.); Z[ir]=loc@D; Z=Z.reshape(X.shape); near=nd.maximum_filter(Z,2*S+1); ada=nd.minimum_filter((Z>-8).astype(np.float32),7); ok_=((near-Z)<.035)*ada; ok_=nd.gaussian_filter(ok_.astype(np.float32),1.2); return lambda x,y:np.clip(nd.map_coordinates(ok_,[(y+1.02)/h_,(x+1.05)/h_],order=1)*1.6-.6,0,1)
from alir import alir; KLT=('l4','w1','w2','w4') # orang yang dijajarkan dengan bentuk luar dan kulit sahaja
for v,a in pandang:
    a=np.radians(a); R=np.array([np.cos(a),0,-np.sin(a)]); D=np.array([np.sin(a),0,np.cos(a)]); x=p@R; y=p[:,1]
    if v=='f':
        px=(x-I['ox'])/I['s']+I['cx']; py=(I['oy']-y)/I['s']+I['y0']; c=sampel(fr,px,py); er=nd.minimum_filter(af,5)[...,None]; al=sampel(er,px,py)[:,0]; sel=dalam(R,D,3,V)(x,y)
        if os.path.exists(f'h_{k}.png'):
            A=kulitkan(baca(f'h_{k}.png'),Image.open(f'h_{k}_r.png')); s=A.shape[0]/(q[2]-q[0]); hx,hy=(px-q[0])*s,(py-q[1])*s; m=lm(np.clip(np.minimum.reduce([hx,A.shape[1]-hx,hy,(A.shape[0]*.80-hy)])/40,0,1))[:,None]; c=c*(1-m)+sampel(A,hx,hy)*m
        kuasa=3
    else:
        cm=v=='r' and not os.path.exists(f'v_{k}_r.png'); fv='l' if cm else v; A=baca(f'v_{k}_{fv}.png'); h,wd=A.shape[:2]; Sx=1.97/h; px=(po@R)*(-1 if cm else 1)/Sx+wd/2; py=h/2-po[:,1]/Sx; t_=np.asarray(Image.open(f't_{k}_{fv}.png').convert('RGB').resize((wd,h),Image.LANCZOS)).astype(np.float32)/255; mk=(np.abs(t_-140/255).max(2)>.02).astype(np.float32); al=sampel(nd.binary_erosion(mk>0,iterations=2).astype(np.float32)[...,None],px,py)[:,0]; tw=np.asarray(Image.open(f't_{k}_w{fv}.png').convert('RGB').resize((wd,h),Image.LANCZOS)).astype(np.float32)/255; ak_=(h/2-wy(max(J[27][1],J[28][1]))/Sx)/h; KL=k in KLT; px,py=alir(A,tw,6 if KL else 3,(2,2.1) if v=='b' and not KL else (-.1 if HJ or KL else (h/2-I['ysh']/Sx)/h+.02,ak_-.04),ak_+.005,KL)[1](px,py); c=sampel(A,px,py); bg=np.median(A[:40].reshape(-1,3),0); mk=nd.minimum_filter((alir.topeng if KL else np.abs(A-bg).max(2)>.03).astype(np.float32),3); al=np.minimum(al,sampel(mk[...,None],px,py)[:,0]); kuasa=3; sel=dalam(R,D,12 if v!='b' else 7,AS)(po@R,po[:,1])
        if v!='b' and os.path.exists(f'hs_{k}.png'): # kepala: lukisan sisi dekat (768²), dijajarkan dengan liat pihak ini
            Hs=baca(f'hs_{k}.png'); Ts=np.asarray(Image.open(f't{"s" if v=="l" else "r"}_{k}.png').convert('RGB')).astype(np.float32)/255; ti=json.load(open(f'ts_{k}.json')); N_=Ts.shape[0]; hx=((ti['zc']-p[:,2])/ti['s']+.5)*N_; hy=(ti['y1']-y)/ti['s']*N_; mt_=np.abs(Ts-140/255).max(2)>.02; gk=lm(np.clip((y-(I['ysh']+.26*(I['ymu']-I['ysh'])))/(.14*(I['ymu']-I['ysh'])),0,1)); hx,hy=alir(Hs,Ts,7,(2,2.1),2,False)[1](hx,hy); ma_=nd.binary_erosion(alir.topeng,iterations=2).astype(np.float32)[...,None]; ch_=sampel(Hs,hx,hy); ah_=sampel(ma_,hx,hy)[:,0]*((hx>3)&(hx<N_-3)&(hy>3)&(hy<N_-3)); c=c*(1-gk[:,None])+ch_*gk[:,None]; al=al*(1-gk)+ah_*gk
    nf=n@D; vis=np.zeros(len(p),bool); i=nf>.08; vis[i]=~hi.ray.intersects_any(p[i]+n[i]*.003+D*.004,np.broadcast_to(D,(i.sum(),3))); NF.append(nf); RAW.append((vis*np.clip((al-.6)/.35,0,1)*sel).astype(np.float32)); W.append(np.clip(nf,0,1)**kuasa*vis*(al>.9)*sel*(1.4*lm(np.clip((nf-np.where(p[:,1]>I['ysh']+.6*(I['ymu']-I['ysh']),np.where(np.abs(p[:,0]-(wx(J[7][0])+wx(J[8][0]))/2)<.86*abs(wx(J[7][0])-wx(J[8][0]))/2,.22,.5),.38))/np.where(p[:,1]>I['ysh']+.6*(I['ymu']-I['ysh']),.32,.45),0,1)) if v=='f' else 1)); C.append(c); log(v,'nampak %.2f'%(W[-1]>0).mean())
HS=os.path.exists(f'hs_{k}.png'); W_a=RAW; te_=abs(wx(J[7][0])-wx(J[8][0]))/2; cx_=(wx(J[7][0])+wx(J[8][0]))/2; atas_=p[:,1]>I['ysh']+.6*(I['ymu']-I['ysh']); W[0]=W[0]*np.where(atas_&(p[:,1]<I['ymu']+.13),1-lm(np.clip((np.abs(p[:,0]-cx_)/te_-np.where((k in KLT and k!='l4')&(np.abs(p[:,1]-wy((J[2][1]+J[5][1])/2)-.018)<.026),.90,.80))/.10,0,1)),1) if any(v in 'lr' for v,_ in pandang) and not HJ else W[0]
# muka (kening, mata, mulut) hanya daripada gambar depan
for i_ in range(1,len(W)): W[i_]=W[i_]*(1-lm(np.clip(((.95 if HJ else .74)-np.abs(p[:,0]-cx_)/te_)/.13,0,1))*(atas_&(n[:,2]>.12)&(p[:,1]<I['ymu']+.10)))
# kening kedua daripada pandangan sisi dibuang di pelipis
hd_=V[V[:,1]>I['ymu']-.03,2]; zd_=np.percentile(hd_,1)+.70*(np.percentile(hd_,99)-np.percentile(hd_,1)); ye_=wy((J[2][1]+J[5][1])/2)
kn_=(p[:,2]>zd_)&(p[:,1]>ye_-.012)&(p[:,1]<ye_+.05)&(np.abs(p[:,0]-cx_)>.55*te_)
for i_ in range(1,len(W)): W[i_]=W[i_]*~(kn_&(k!='l1')&(not HJ))
from skimage.color import rgb2lab,lab2rgb
import scipy.sparse as sp,scipy.sparse.linalg as sl
_,rep,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); nv=len(rep); E_=inv[np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]])]; AA=sp.coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(nv,nv)).tocsr(); AA.data[:]=1; bv=ba.argmax(1); vt=inv[F[it,bv]]; Dn=sp.diags(1/np.maximum(np.asarray(AA.sum(1)).ravel(),1)); kv_=np.maximum(np.bincount(vt,minlength=nv),1); h_e=np.median(np.linalg.norm(P[rep][E_[:,0]]-P[rep][E_[:,1]],axis=1)); nh_=int(np.clip((.022/h_e)**2,4,40))
RD=('w2','l1','l2','l3','l4') # rambut dalam gambar depan menutup pelipis atau dahi
if HS: # kepala: depan diutamakan, sisi mengambil alih bila permukaan membelok; kening dan mata sentiasa daripada depan
    ka_=lm(np.clip((p[:,1]-(I['ysh']+.35*(I['ymu']-I['ysh'])))/(.25*(I['ymu']-I['ysh'])),0,1)); nf=NF[0]; mt2=np.exp(-((p[:,1]-(ye_+.012))/.026)**4)*lm(np.clip((p[:,2]-zd_+.055)/.02,0,1)); a0=.34-.24*mt2; a1=.62-.34*mt2; wf=lm(np.clip((nf-a0)/(a1-a0),0,1))*W_a[0]; hs_=np.maximum.reduce([W_a[i]*lm(np.clip((NF[i]-.08)/.2,0,1)) for i in range(1,len(W)) if pandang[i][0] in 'lr']); wf=np.maximum(wf,(1-hs_)*W_a[0]*lm(np.clip((nf-.08)/.2,0,1)))
    if not HJ: # pelipis: bila satu gambar nampak rambut dan satu lagi nampak kulit, kulit diutamakan (tiada kening atau jambang berganda)
        def kl_(c,w):
            L_=rgb2lab(c[None])[0]; q=lm(np.clip((np.hypot(L_[:,1],L_[:,2])-12)/6,0,1))*lm(np.clip((L_[:,0]-30)/10,0,1)); g=w>.02; n_=np.bincount(vt,g,minlength=nv)*1.; z=np.bincount(vt,q*g,minlength=nv)
            for _ in range(3): z=.5*z+.5*(Dn@(AA@z)); n_=.5*n_+.5*(Dn@(AA@n_))
            return ((z/np.maximum(n_,1e-3))[inv][F[it]]*ba).sum(1)
        sd=[i for i in range(1,len(W)) if pandang[i][0] in 'lr']; ws_=[W_a[i]*np.clip(NF[i],0,1) for i in sd]; k1=sum(kl_(C[i],W_a[i])*w for i,w in zip(sd,ws_))/np.maximum(sum(ws_),1e-4); k0=kl_(C[0],W_a[0]); kn_=mt2*(1-lm(np.clip((np.abs(p[:,0]-cx_)/te_-.80)/.08,0,1)))
        ra_=lm(np.clip((p[:,1]-(ye_+{'w2':.004,'l2':.066,'l3':.068,'l4':.010}.get(k,.045)))/.012,0,1))*(1-kn_) if k in RD else 0*nf # rambut panjang menutup pelipis: di atas mata, rambut dalam gambar depan dikekalkan
        if k=='l4': ra_=ra_*np.maximum(lm(np.clip((np.abs(p[:,0]-cx_)/te_-.80)/.07,0,1)),lm(np.clip((p[:,1]-ye_-.066)/.014,0,1)))
        wf=np.maximum(wf,ra_*(1-k0)*W_a[0]*lm(np.clip((nf-.08)/.15,0,1)))
        wf=wf*(1-(1-k0)*k1*hs_*(1-kn_)*(1-ra_)); wf=np.maximum(wf,k0*(1-k1)*W_a[0]*lm(np.clip((nf-.10)/.15,0,1)))
    if k in ('w2','l4'): wf=np.maximum(wf,lm(np.clip((nf-.10)/.12,0,1))*W_a[0]*k0*(p[:,1]<ye_)*lm(np.clip(((1.14 if k=='w2' else .94)-np.abs(p[:,0]-cx_)/te_)/.06,0,1))*lm(np.clip((p[:,2]-np.percentile(hd_,99)+.064)/.012,0,1)))
    if not HJ: bt_=ra_*(1-k0); L0_=rgb2lab(C[0][None])[0]; bt_=bt_*(1 if k=='w2' else 1-lm(np.clip((np.hypot(L0_[:,1],L0_[:,2])-11)/6,0,1))*lm(np.clip((L0_[:,0]-14)/8,0,1))) # tempat yang mesti berambut (kulit dalam bayang pada gambar depan tidak dikira)
    if HJ: wf=np.maximum(wf,lm(np.clip((nf-.08)/.12,0,1))*W_a[0]) # muka bertudung: gambar depan sahaja
    W[0]=W[0]*(1-ka_)+wf*ka_
    for i in range(1,len(W)): v_=pandang[i][0]; q_=lm(np.clip((NF[i]-.08)/.3,0,1))*W_a[i] if v_ in 'lr' else lm(np.clip((NF[i]-.45)/.35,0,1))*W_a[i]; W[i]=W[i]*(1-ka_)+(1-wf)*q_*ka_
# tepi setiap pandangan dilembutkan di sepanjang permukaan supaya sambungan tidak nampak
for i in range(len(W)):
    z=np.bincount(vt,W[i]>.004,minlength=nv)/kv_; z0=z.copy()
    for _ in range(nh_): z=.5*z+.5*(Dn@(AA@z))
    z=np.clip((z-.5)*2.2,0,1); z=(z[inv][F[it]]*ba).sum(1); W[i]=W[i]*(np.maximum(z,.2*ka_) if HS else z)
# kepala: warna sisi ditarik licin kepada warna depan (beza di kawasan bertindih diresapkan di sepanjang permukaan), jadi tiada garis sambungan
from skimage.color import rgb2lab,lab2rgb
# kasut: pandangan yang warnanya lari ditarik ke warna kasut dalam gambar depan
from skimage.color import rgb2lab,lab2rgb
ks_=p[:,1]<wy(max(J[27][1],J[28][1]))-.01; m0=ks_&(W[0]>.05)
if m0.sum()>200:
    a0=np.median(rgb2lab(C[0][m0][None])[0],0)
    for i in range(1,len(C)):
        m1=ks_&(W[i]>.05)
        if m1.sum()<200: continue
        L1=rgb2lab(C[i][m1][None])[0]; a1=np.median(L1,0); print('kasut',pandang[i][0],a0.round(),a1.round())
        if np.linalg.norm(a1-a0)>13: C[i][ks_]=np.clip(lab2rgb((rgb2lab(C[i][ks_][None])[0]+(a0-a1)*np.array([.9,1,1]))[None])[0],0,1)
# samakan warna pandangan lain dengan gambar depan, bahan demi bahan (kulit, rambut, baju, seluar, kasut)
from scipy.cluster.vq import kmeans2; from skimage.color import rgb2lab,lab2rgb
ysh_=I['ysh']+.6*(I['ymu']-I['ysh']); rg=np.random.default_rng(1); at_=lambda q:(q[F[it]]*ba[...,None]).sum(1); LF=rgb2lab(C[0][None])[0]
wt=W[0].copy(); jad=C[0]*wt[:,None]
for i in range(1,len(C)):
    LC=rgb2lab(C[i][None])[0]; vi=np.where(W[i]>.02)[0]; X=np.column_stack([LC*[.5,1,1],p[:,1]*45]); sm=rg.choice(vi,min(len(vi),30000),False); cen,_=kmeans2(X[sm],9,seed=3,minit='++'); dd=((X[:,None]-cen[None])**2).sum(2); lb=dd.argmin(1)
    # rujukan: teksel depan yang jelas, bahan sama, ketinggian sama
    fr_=np.where(W[0]>.35)[0]; fr_=rg.choice(fr_,min(len(fr_),40000),False); ov=np.where((NF[0]>.4)&(W[0]>.03)&(W[i]>.03))[0]; of=np.zeros((9,3))
    for c in range(9):
        o_=ov[lb[ov]==c]; m0=np.median(LC[sm][lb[sm]==c],0) if (lb[sm]==c).any() else cen[c][:3]/[.5,1,1]
        gelap=not HJ and cen[c][3]/45>ysh_ and m0[0]<44 and np.hypot(m0[1],m0[2])<16
        uban=UB and cen[c][3]/45>ysh_ and np.hypot(m0[1],m0[2])<13
        if uban: q_=LF[fr_[(p[fr_,1]>I['ymu']+.03)&(np.hypot(LF[fr_,1],LF[fr_,2])<9)]]; d0=np.median(q_,0)-m0 if len(q_)>150 else np.zeros(3); d0[0]=np.clip(d0[0],-6,4)
        elif gelap:
            q_=LF[fr_[(p[fr_,1]>I['ymu'])&(LF[fr_,0]<36)]]; d0=np.median(q_,0)-m0 if len(q_)>200 else np.zeros(3); d0[0]=min(d0[0],3)
        elif len(o_)>150: d0=np.median(LF[o_]-LC[o_],0)
        else:
            cand=fr_[np.abs(p[fr_,1]-cen[c][3]/45)<.12]; q_=LF[cand]; j=np.argsort((((q_-m0)*[.35,1,1])**2).sum(1))[:max(50,len(cand)//12)]; d0=np.median(q_[j],0)-m0 if len(cand)>300 else np.zeros(3)
        lb_=2.2 if len(o_)>600 and not gelap and cen[c][3]/45<ysh_-.12 else 1; of[c]=np.clip(d0,np.array([-9,-7,-8])*lb_,np.array([9,7,8])*lb_)
    w=np.exp(-(dd-dd.min(1,keepdims=True))/60); w/=w.sum(1,keepdims=True); C2=np.clip(lab2rgb((LC+w@of)[None])[0],0,1).astype(np.float32); print(pandang[i][0],'laras',of.round(0).tolist()); jad+=C2*W[i][:,None]; wt+=W[i]; C[i]=C2
if HS:
    dA_=np.asarray(AA.sum(1)).ravel(); LR=rgb2lab(C[0][None])[0]*W[0][:,None]; wr=W[0].copy()
    for i in sorted(range(1,len(C)),key=lambda i:pandang[i][0]=='b'):
        LC=rgb2lab(C[i][None])[0]; Rf=LR/np.maximum(wr,1e-6)[:,None]; ov=(wr>.03)&(W[i]>.03)&(np.abs(Rf[:,0]-LC[:,0])<30)&(np.hypot(Rf[:,1]-LC[:,1],Rf[:,2]-LC[:,2])<np.where(ka_>.3,12,30)); dv=np.stack([np.bincount(vt,ov*(Rf[:,j]-LC[:,j]),minlength=nv) for j in range(3)],1); kv=np.bincount(vt,ov,minlength=nv); w_=np.minimum(kv,20)/20.
        if (kv>0).sum()<50: continue
        lu_=sl.splu((sp.diags(dA_*1.003+w_*3)-AA).tocsc()); q=np.stack([lu_.solve(w_*3*dv[:,j]/np.maximum(kv,1)) for j in range(3)],1); d_=np.clip((q[inv][F[it]]*ba[...,None]).sum(1),-24,24); rb_=(ka_>.3)*(1-lm(np.clip((np.hypot(LC[:,1],LC[:,2])-7)/7,0,1))); d_[:,1:]*=(1-.85*rb_)[:,None]; L2=LC+d_; L2[:,1:]*=(1-.55*rb_*(not HJ))[:,None]; C[i]=np.clip(lab2rgb(L2[None])[0],0,1).astype(np.float32); LR+=L2*W[i][:,None]; wr+=W[i]; print('padan warna',pandang[i][0],'beza',np.abs(d_[ov]).mean(0).round(1))
    jad=sum(C[i]*W[i][:,None] for i in range(len(C))); wt=sum(W)
ok=wt>.006; jad[ok]/=wt[ok][:,None]
yh=wy(PJ[0]) if PJ else wy(PG) if PG else wy((J[23][1]+J[24][1])/2); ya=wy(max(J[27][1],J[28][1]))+.05; ysh=I['ysh']; ssx=lambda x,a,b:lm(np.clip((x-a)/(b-a),0,1)); kep=ssx(p[:,1],ysh+.45*(I['ymu']-ysh),ysh+.75*(I['ymu']-ysh))*(0. if HJ else 1.)
def kulit(c): # keahlian lembut kulit dalam Lab
    L=rgb2lab(c[None])[0]; C_=np.hypot(L[:,1],L[:,2]); H=np.degrees(np.arctan2(L[:,2],L[:,1])); hu=ssx(H,-8,18)*ssx(-H,-84,-70); hk=ssx(H,-60,0)*ssx(-H,-95,-80); hu=np.where(kep>.5,np.where(C_<5,1,hk),hu); 
    q=np.bincount(vt,L[:,0],minlength=nv)/kv_; w_=(np.bincount(vt,minlength=nv)>0)*1.; q=q*w_
    for _ in range(nh_): q=.4*q+.6*(Dn@(AA@q)); w_=.4*w_+.6*(Dn@(AA@w_))
    lt=((q/np.maximum(w_,1e-3))[inv][F[it]]*ba).sum(1); rambut=kep*(1-ssx(lt,34,48)) # kilauan rambut bukan kulit
    if UB: # rambut kelabu dikenal melalui warna yang hambar, bukan gelapnya
        q=np.bincount(vt,C_,minlength=nv)/kv_; w_=(np.bincount(vt,minlength=nv)>0)*1.; q=q*w_
        for _ in range(max(3,nh_//4)): q=.4*q+.6*(Dn@(AA@q)); w_=.4*w_+.6*(Dn@(AA@w_))
        lc=((q/np.maximum(w_,1e-3))[inv][F[it]]*ba).sum(1); return ssx(L[:,0],22,36)*ssx(np.where(kep>.5,lc,C_),9,14)*np.where(kep>.5,1,ssx(H,-8,18)*ssx(-H,-84,-70)),L
    return ssx(L[:,0],27,42)*ssx(C_,12-11*kep,18-15*kep)*hu*(1-rambut),L
# kulit lengan yang tersalah lekat pada sisi badan
lj=np.full(len(p),9.); ljt=lj.copy()
for S_ in ((11,13,15),(12,14,16)):
    q3=[]
    for t in S_:
        c=np.array([wx(J[t][0]),wy(J[t][1])]); nb_=np.linalg.norm(V[:,:2]-c,axis=1)<.025; q3.append(np.r_[c,np.median(V[nb_,2]) if nb_.any() else 0])
    q3.append(q3[2]+(q3[2]-q3[1])/np.linalg.norm(q3[2]-q3[1])*.16)
    for a_,b_ in zip(q3,q3[1:]): e=b_-a_; t=np.clip(((p-a_)@e)/(e@e),0,1); lj=np.minimum(lj,np.linalg.norm(p-(a_+t[:,None]*e),axis=1)); ljt=np.minimum(ljt,np.linalg.norm(p-(a_+t[:,None]*e),axis=1)) if b_ is q3[-1] else ljt
sal=(kulit(np.clip(jad,0,1))[0]>.3)&(p[:,1]<ysh-.12)&(p[:,1]>yh-.02)&(lj>.072); sal=sal|((kulit(np.clip(jad,0,1))[0]>.3)&(p[:,1]<=yh-.02)&(p[:,1]>ya)&(lj>.062)); sal=sal|((p[:,1]<ysh-.12)&(p[:,1]>ya)&(lj>.072)&(np.bincount(vt,sal,minlength=nv)/kv_)[vt].__gt__(.15)); tgp=TGN[KD(V).query(p,workers=2)[1]]
if PJ: sal=sal|((ljt<.12)&(p[:,1]<wy(max(J[15][1],J[16][1])))&~tgp&(kulit(np.clip(jad,0,1))[0]>.12)&(p[:,1]>ya))
if k in KLT: # lengan dan tangan: warna seluar yang tersalah lekat dibuang, bayang hitam dicerahkan
    LGN=TGN.copy(); mx_=(wx(J[23][0])+wx(J[24][0]))/2; hf=hi.faces; dp_=0
    for a in (15,16):
        c=np.array([wx(J[a][0]),wy(J[a][1])]); sg=np.sign(c[0]-mx_); u_=c-np.array([wx(J[a-2][0]),wy(J[a-2][1])]); u_/=np.linalg.norm(u_); c2=c+u_*.03; hp_=np.array([mx_+sg*.07,wy((J[23][1]+J[24][1])/2)-.04])
        for yg in np.linspace(wy(J[a-4][1])-.10,c[1]+.02,14):
            m=(V[:,1]<yg)&((V[:,0]-mx_)*sg>0); f_=hf[m[hf].all(1)]; g_=sp.coo_matrix((np.ones(len(f_)*2),(np.r_[f_[:,0],f_[:,1]],np.r_[f_[:,1],f_[:,2]])),(len(V),)*2); _,l_=connected_components(g_,False); i_=np.where(m)[0]; zt=l_[i_[np.argmin(np.linalg.norm(V[i_,:2]-c2,axis=1))]]; zh=l_[i_[np.argmin(np.linalg.norm(V[i_,:2]-hp_,axis=1))]]
            if zt!=zh: LGN|=m&(l_==zt); print('lengan',a,round(float(yg),3)); break
    lgp=LGN[KD(V).query(p,workers=2)[1]]; L0=rgb2lab(np.clip(jad,0,1)[None])[0]; q_=ok&~lgp; cA0=np.median(L0[q_&(p[:,1]>yh+.12)&(p[:,1]<ysh-.05)],0); cB0=np.median(L0[q_&(p[:,1]<yh-.08)&(p[:,1]>ya)],0); mu=(np.abs(p[:,0]-I['ox'])<.05)&(np.abs(p[:,1]-(I['ymu']+.02))<.05)&(n[:,2]>.6); cK0=np.median(L0[mu],0); jr=lambda c:np.sqrt((((L0-c)*[.35,1,1])**2).sum(1)); kk=jr(cK0); sl_=lgp&((jr(cB0)<np.minimum(kk,jr(cA0)))|(tgp&(np.hypot(L0[:,1],L0[:,2])<8))|(tgp&(L0[:,2]<2))|(L0[:,0]<16)); sl_=sl_|(lgp&((np.bincount(vt,sl_,minlength=nv)/kv_)[vt]>.03)); print('tangan salah',int(sl_.sum()),int(lgp.sum())); sal=sal|sl_
if HS: # seluar: bayang hitam (tangan, celah kaki) dibuang dan diisi daripada warna sekeliling
    Lq=rgb2lab(np.clip(jad,0,1)[None])[0]; kaki_=(p[:,1]<yh-.03)&(p[:,1]>ya)&~tgp&ok&~sal; c0=np.median(Lq[kaki_],0); s0=np.percentile(Lq[kaki_&(Lq[:,0]>c0[0]*.6),0],12); buang=kaki_&((Lq[:,0]<min(c0[0]*.62,s0*.8))|(np.linalg.norm((Lq-c0)*[.3,1,1],axis=1)>24)); zb=np.bincount(vt,buang,minlength=nv)/kv_
    for _ in range(5): zb=np.maximum(zb,.93*(Dn@(AA@zb)))
    buang=kaki_&((zb[inv][F[it]]*ba).sum(1)>.22); print('bayang seluar',buang.sum()/max(kaki_.sum(),1)); sal=sal|buang
ok&=~sal; wt[sal]=0; log('berwarna %.3f'%ok.mean(),'salah',sal.mean().round(4))
# kawasan tak nampak: resapkan warna di sepanjang permukaan (bukan merentas celah ketiak)
oi=np.where(ok&(ba.max(1)>.6))[0]; cs=np.zeros((nv,3)); cn=np.zeros(nv); np.add.at(cs,vt[oi],jad[oi]); np.add.at(cn,vt[oi],1); tn=cn>2; vc=np.zeros((nv,3)); vc[tn]=cs[tn]/cn[tn][:,None]; Lp=sp.diags(np.asarray(AA.sum(1)).ravel()+1e-6)-AA; un=np.where(~tn)[0]; kn=np.where(tn)[0]
if len(un): vc[un]=sl.spsolve(Lp[un][:,un].tocsc(),-(Lp[un][:,kn]@vc[kn]))
isi=at_(vc[inv]); a_=np.clip(wt/.03,0,1)[:,None]; a_=a_*(ok[:,None]); jad=np.where(ok[:,None],jad*a_+isi*(1-a_),isi).clip(0,1).astype(np.float32); log('isi')
# cahaya studio diratakan: setiap bahan (kulit, baju, seluar) ditarik ke warna sendiri pada skala besar, butiran halus kekal
mu=(np.abs(p[:,0]-I['ox'])<.05)&(np.abs(p[:,1]-(I['ymu']+.02))<.05)&(n[:,2]>.6); ch=lambda c:c/np.maximum(c.sum(-1,keepdims=True),.05); sk=np.median(jad[mu],0)
yh=wy(PJ[0]) if PJ else wy(PG) if PG else wy((J[23][1]+J[24][1])/2); ya=wy(max(J[27][1],J[28][1]))+.05; ysh=I['ysh']; Lb=rgb2lab(jad[None])[0]
def utama(m,Lb):
    q=Lb[m]; q=q[rg.choice(len(q),min(len(q),20000),False)]; b=np.round(q/[12,6,6]).astype(int); u,c=np.unique(b,axis=0,return_counts=True); z=u[c.argmax()]; return np.median(q[(np.abs(b-z)<=1).all(1)],0)
ks,_=kulit(jad); ku=ks>.4
cA=utama(~ku&(p[:,1]>yh+.12)&(p[:,1]<ysh),Lb); cB=utama(~ku&(p[:,1]<yh-.08)&(p[:,1]>ya),Lb); cK=np.median(Lb[mu],0)
ym_=wy((J[9][1]+J[10][1])/2); zc_=np.median(V[V[:,1]>I['ymu']-.03,2]); muka_=(p[:,1]>ym_-.045)&(p[:,2]>zc_-.01)
if k in KLT: # bayang gelap pada kulit lengan
    t_=lgp&ku; w_=np.bincount(vt,t_,minlength=nv)/kv_; q=np.stack([np.bincount(vt,t_*Lb[:,i],minlength=nv)/kv_ for i in range(3)],1)
    for _ in range(max(4,nh_//3)): q=.4*q+.6*(Dn@(AA@q)); w_=.4*w_+.6*(Dn@(AA@w_))
    hl=((q/np.maximum(w_,1e-3)[:,None])[inv][F[it]]*ba[...,None]).sum(1); be=t_[:,None]*ssx(np.linalg.norm((Lb-hl)*[.6,1,1],axis=1),4,8)[:,None]; Lb+=(hl-Lb)*be # bintik
    Lb[t_,0]=np.maximum(Lb[t_,0],cK[0]*(.78 if HS else .60)+.35*0); jad=np.clip(lab2rgb(Lb[None])[0],0,1).astype(np.float32)
# pipi: bayang kelabu atau kebiruan ditukar kepada warna kulit, terang gelapnya kekal
pi_=0*p[:,0] if HS else ssx(np.abs(p[:,0]-cx_)/te_,.40,.52)*muka_*(not HJ)*ssx(-p[:,1],-(wy(J[2][1])-.004),-(wy(J[2][1])-.02))*ssx(Lb[:,0],34,46)*(ks if UB else 1); Lb[:,1:]+=(np.maximum(Lb[:,1:],cK[1:]*.88)-Lb[:,1:])*pi_[:,None]; jad=np.clip(lab2rgb(Lb[None])[0],0,1).astype(np.float32); ks,_=kulit(jad); ku=ks>.4
# celah kulit di tengah rambut diisi dengan warna rambut sekeliling
if HS and not HJ and k in RD: # kulit yang tertinggal di celah rambut
    rm_=bt_*lm(np.clip((np.hypot(Lb[:,1],Lb[:,2])-7)/6,0,1)); Lb=Lb*(1-rm_[:,None])+rm_[:,None]*np.column_stack([7+Lb[:,0]*(.13 if k!='l4' else .13+.55*lm(np.clip((ye_+.062-p[:,1])/.02,0,1))),0*rm_,0*rm_]); ks=ks*(1-rm_); ku=ku&(rm_<.4)
if k=='w2': # rambut panjang di belakang telinga: kulit yang tersasar ditukar kepada warna rambut
    yt_=(wy(J[0][1])+wy(J[9][1]))/2; rm_=lm(np.clip((np.abs(p[:,0]-cx_)/te_-1.11)/.06,0,1))*lm(np.clip((yt_-.013-p[:,1])/.006,0,1))*(p[:,1]>ysh+.03); rm_=rm_*lm(np.clip((np.hypot(Lb[:,1],Lb[:,2])-5)/5,0,1))*(Lb[:,2]>0); Lb=Lb*(1-rm_[:,None])+rm_[:,None]*np.column_stack([8+Lb[:,0]*.14,0*rm_,0*rm_]); ks=ks*(1-rm_); ku=ku&(rm_<.4)
g_=(((np.hypot(Lb[:,1],Lb[:,2])<9) if UB else (Lb[:,0]<36))&(kep>.5)&(p[:,1]>I['ymu']+.035)).astype(float); q=np.column_stack([np.bincount(vt,g_,minlength=nv)/kv_]+[np.bincount(vt,g_*Lb[:,i],minlength=nv)/kv_ for i in range(3)]); w_=(np.bincount(vt,minlength=nv)>0)*1.
for _ in range(nh_): q=.4*q+.6*(Dn@(AA@q)); w_=.4*w_+.6*(Dn@(AA@w_))
q/=np.maximum(w_,1e-3)[:,None]; fg=(q[inv][F[it]]*ba[...,None]).sum(1); m_=(not HS)*ssx(fg[:,0],.50,.66)*(not HJ)*(p[:,1]>I['ymu']+.035)*(ssx(np.hypot(Lb[:,1],Lb[:,2]),8,12) if UB else ssx(Lb[:,0]+Lb[:,2]*1.2,33,43)); Lb+=(fg[:,1:]/np.maximum(fg[:,:1],.05)-Lb)*m_[:,None]; ku=ku&(m_<.3)
dz=lambda c:np.sqrt((((Lb-c)*[.35,1,1])**2).sum(1)); dA,dB=dz(cA),dz(cB); atas=p[:,1]>yh-(.004 if PJ else .008 if PG else .06)
MB=[(ks,cK,[.72,.85,.85]),(ssx(-dA,-13,-6)*(~ku&atas&(p[:,1]<I['ymu']-.05)&~muka_),cA,[.75,.9,.9]),(ssx(-dB,-15,-8)*(~ku&(p[:,1]<yh+(0 if PJ or PG else .05))&(p[:,1]>ya-.03)),cB,[.75,.9,.9])]
if HJ: cH=utama(~ku&(p[:,1]>I['ymu']),Lb); yT=wy(PJ[3]);  
if HJ: # muka dan tudung ditentukan oleh gambar depan sebenar, bukan tekaan warna
    LG=rgb2lab(fr); kr=slice(0,int((J[11][1]+J[12][1])/2)); z=np.zeros(af.shape,bool); CG=np.hypot(LG[...,1],LG[...,2]); z[kr]=(CG[kr]>11)&(LG[kr][...,1]>2)&(LG[kr][...,0]>20)&(af[kr]>.5); z=nd.binary_opening(z,iterations=2); l_,n_=nd.label(z); z=l_==np.bincount(l_[l_>0]).argmax(); z=nd.binary_fill_holes(nd.binary_closing(np.pad(z,20),iterations=18)[20:-20,20:-20]); ZM=nd.gaussian_filter(z.astype(np.float32),1.5); print('muka px',int(z.sum()))
    z2=np.zeros(af.shape,bool); z2[kr]=(LG[kr][...,0]>42)&(CG[kr]<9)&(af[kr]>.5); z2=nd.binary_closing(nd.binary_opening(z2,iterations=1),iterations=12)|z; rz=np.where(z.any(1))[0].max(); cz=np.where(z.any(0))[0]; bz=np.where(z2[:,cz.min():cz.max()].any(1))[0].max(); z2[rz-6:bz-14,cz.min()-12:cz.max()+12]=True; HM=nd.gaussian_filter(z2.astype(np.float32),1.2)
    gx_=(p[:,0]-I['ox'])/I['s']+I['cx']; gy_=(I['oy']-p[:,1])/I['s']+I['y0']; cari=lambda M_:nd.map_coordinates(M_,[gy_-.5,gx_-.5],order=1,mode='nearest'); dpn=lm(np.clip((p[:,2]-np.median(V[V[:,1]>I['ymu']-.03,2])+.065)/.02,0,1))*(n[:,2]>-.25); wj=cari(ZM)*dpn*(p[:,1]>ysh); at_t=((p[:,1]>yT)|((cari(HM)>.5)&((n[:,2]>-.1)|(p[:,2]>np.median(V[V[:,1]>I['ymu']-.03,2])-.03))&(p[:,1]>ysh)))&(wj<.5)
    kk_=at_t&(ku|(np.abs(Lb[:,1]-cH[1])>9)|(Lb[:,0]<30)); tk_=(at_t*np.maximum.reduce([ks*1.,np.clip((np.abs(Lb[:,1]-cH[1])-5)/6,0,1),np.clip((40-Lb[:,0])/14,0,1)]))[:,None]; Lb=cH*tk_+Lb*(1-tk_)+(Lb-cH)*tk_*[.12,.05,.05]; Lb[at_t]=Lb[at_t]*[.4,.2,.2]+cH*[.6,.8,.8]; ku=ku&~at_t; mk_=wj>=.5; dA=np.where(at_t|mk_,99,dA); dH=np.where(at_t,0,np.where(mk_,99,dz(cH))); MB[0]=(ks*~at_t,cK,MB[0][2])
    tp=tgp&(gy_>max(J[15][1],J[16][1])+8)&~ku; Lb[tp]=np.column_stack([np.maximum(Lb[tp,0],cK[0]*.72),np.full(tp.sum(),cK[1]),np.full(tp.sum(),cK[2])]); dA=np.where(tp,99,dA); dB=np.where(tp,99,dB); MB[2]=(MB[2][0]*~tp,cB,MB[2][2])
if HJ:  print('tudung',cH.round()); MB[1]=(MB[1][0]*(dA<dH)*~tp,cA,MB[1][2]); MB.append((ssx(-dH,-18,-9)*(~ku&(p[:,1]>ysh-.16)&(dH<dA)),cH,[.6,.9,.9]))
for m_,cc,kt in MB:
    wv=np.bincount(vt,m_,minlength=nv)/kv_; q=np.stack([np.bincount(vt,m_*Lb[:,i],minlength=nv)/kv_ for i in range(3)],1); w_=wv.copy()
    for _ in range(nh_*2): q=.4*q+.6*(Dn@(AA@q)); w_=.4*w_+.6*(Dn@(AA@w_))
    bl=np.where(w_[:,None]>.02,q/np.maximum(w_,.02)[:,None],cc); d_=(cc-bl)*kt; Lb+=(d_[inv][F[it]]*ba[...,None]).sum(1)*m_[:,None]
if HS and not HJ: # kulit leher yang tersasar ke atas kolar, hud atau bahu ditukar kepada warna baju
    bh_=lm(np.clip((np.abs(p[:,0]-cx_)-.080)/.008,0,1))*lm(np.clip((wy(J[9][1])-.045-p[:,1])/.01,0,1))*(p[:,1]>wy((J[11][1]+J[12][1])/2)-(.06 if k!='l3' else -.012))*lm(np.clip(np.maximum(np.hypot(Lb[:,1]-cA[1],Lb[:,2]-cA[2])-(9 if k!='l2' else 4),0)/(6 if k!='l2' else 4)+(k=='l2')*np.maximum(Lb[:,0]-cA[0]-16,0)/8,0,1)); print('kulit di bahu',(bh_>.5).sum())
    Lb=Lb*(1-bh_[:,None])+bh_[:,None]*np.column_stack([cA[0]+(Lb[:,0]-cA[0])*.25,cA[1]+0*bh_,cA[2]+0*bh_]); ks=ks*(1-bh_)
if k in ('l1','l4','w4') and HS: # hujung lengan baju pendek: satu garis kemas, ikut gambar depan
    Lf=rgb2lab(C[0][None])[0]; kf=lm(np.clip((np.hypot(Lf[:,1],Lf[:,2])-13)/6,0,1))*(Lf[:,1]>3)*(Lf[:,2]>6)*(Lf[:,0]>30)
    for a_,b_,c_ in ((11,13,15),(12,14,16)):
        Q=[np.array([wx(J[i][0]),wy(J[i][1])]) for i in (a_,b_,c_)]; de=np.full(len(p),9.); sg=np.sign(Q[0][0]-cx_)
        for u,v in ((Q[0],Q[1]),(Q[1],Q[2])): t=np.clip(((p[:,:2]-u)@(v-u))/((v-u)@(v-u)),0,1); d1=p[:,:2]-u-t[:,None]*(v-u); de=np.minimum(de,np.linalg.norm(d1,axis=1)*np.where(d1[:,0]*sg<0,1.45,1))
        lg=(de<.072)&(p[:,1]<Q[0][1]-.05); dp_=lg&(W_a[0]>.4)&(NF[0]>.55); Y=p[dp_,1]; e=np.arange(Q[2][1],Q[0][1]-.05,.004); h1=np.histogram(Y,e,weights=kf[dp_])[0]/np.maximum(np.histogram(Y,e)[0],1); bi=np.where((h1>.5)&(np.histogram(Y,e)[0]>20))[0]
        if len(bi)<5: print('lengan tak jumpa'); continue
        yc=e[bi.max()]+.004; bw=lm(np.clip((yc-p[:,1])/.004+.5,0,1)); dk=lm(np.clip((.09-np.abs(p[:,1]-yc))/.03,0,1))*lg; kn2=lm(np.clip((Lb[:,2]-6)/6,0,1))*(Lb[:,1]>2)*lm(np.clip((Lb[:,0]-cK[0]*.6)/8,0,1)); sk_=dk*bw*np.maximum(.88,1-kn2); kb_=dk*(1-bw)*lm(np.clip((dz(cA)-9)/8,0,1)); hj_=(k=='l4')*lg*(1-bw)*lm(np.clip((yc+.075-p[:,1])/.03,0,1)); Lb=Lb*(1-hj_[:,None])+hj_[:,None]*(cA+(Lb-cA)*[.35,.2,.2]); print('hujung lengan',yc.round(3),(sk_>.5).sum(),(kb_>.5).sum())
        nd_=p@np.array([0,0,1.]); Lb=Lb*(1-sk_[:,None])+cK*np.array([.93,1,1])*sk_[:,None]; Lb=Lb*(1-kb_[:,None])+cA*kb_[:,None]
if HS: # kulit sawo matang: diturunkan sedikit supaya sama dengan gambar di bawah cahaya siang
    # muka: kilat putih direndahkan, bayang bertompok di pipi dicerahkan (mata, kening, bibir, misai kekal)
    sc_=lm(np.clip((np.hypot(Lb[:,1],Lb[:,2])-10)/6,0,1))*(Lb[:,0]>25); z_=np.bincount(vt,sc_,minlength=nv)/kv_; w_=(np.bincount(vt,minlength=nv)>0)*1.
    for _ in range(14): z_=.35*z_+.65*(Dn@(AA@z_)); w_=.35*w_+.65*(Dn@(AA@w_))
    km_=((z_/np.maximum(w_,1e-3))[inv][F[it]]*ba).sum(1); ym_=wy(J[9][1]); dx_=np.abs(p[:,0]-cx_); hd_=lm(np.clip((p[:,1]-(ym_-.055))/.01,0,1))*(p[:,2]>zd_-.06)
    mt_=np.exp(-((p[:,1]-ye_)/.011)**4)*lm(np.clip((.052-dx_)/.006,0,1))*lm(np.clip((dx_-.010)/.004,0,1)); mu_=hd_*lm(np.clip((km_-.42)/.16,0,1))*(1-mt_)*((wj>.5) if HJ else 1); kl2=mu_*lm(np.clip((Lb[:,0]-cK[0]*1.0)/6,0,1)); print('kilat',(kl2>.5).sum(),cK.round())
    Lb[:,0]-=kl2*np.maximum(Lb[:,0]-cK[0]*1.04,0)*.72; Lb[:,1:]+=(np.maximum(Lb[:,1:],cK[1:]*.96)-Lb[:,1:])*kl2[:,None]; ks=np.maximum(ks,kl2)
    if k=='l3': # cuping telinga yang terkena warna rambut
        te2=lm(np.clip((dx_/te_-.99)/.05,0,1))*lm(np.clip((ye_+.016-p[:,1])/.006,0,1))*lm(np.clip((p[:,1]-(ye_-.062))/.006,0,1))*lm(np.clip((cK[0]*.62-Lb[:,0])/8,0,1)); vb_=(V[:,0]-cx_>1.03*te_)&(V[:,1]<ye_+.012)&(V[:,1]>ye_-.056); zt_=np.median(V[vb_,2]); te2=te2*(p[:,0]>cx_)*lm(np.clip((p[:,2]-zt_+.022)/.006,0,1)); print('telinga',(te2>.5).sum(),zt_); Lb+=te2[:,None]*(cK*np.array([.80,1.05,1.0])-Lb)*np.array([.9,1,1]); ks=np.maximum(ks,te2)
    pp_=mu_*lm(np.clip((dx_/te_-.58)/.1,0,1))*lm(np.clip((1.16-dx_/te_)/.05,0,1))*lm(np.clip((p[:,2]-np.percentile(hd_,99)+.064)/.012,0,1))*lm(np.clip((ye_-.012-p[:,1])/.008,0,1))*lm(np.clip((p[:,1]-(ym_-.022))/.012,0,1)); pp_*=lm(np.clip((cK[0]*.93-Lb[:,0])/6,0,1)); Lb[:,0]+=pp_*(cK[0]*.93-Lb[:,0])*.85; Lb[:,1:]+=pp_[:,None]*(cK[1:]-Lb[:,1:])*.6; ks=np.maximum(ks,pp_)
    q_=np.clip(ks,0,1)*lm(np.clip((np.hypot(Lb[:,1],Lb[:,2])-11)/6,0,1)); Lb=Lb*(1+q_[:,None]*(np.array([.90,1.10,1.12])-1))
jad=np.clip(lab2rgb(Lb[None])[0],0,1).astype(np.float32); log('rata')
im=np.zeros((TX*TX,3),np.float32); im[g]=jad; im=im.reshape(TX,TX,3); mk=np.zeros(TX*TX,bool); mk[g]=1; mk=mk.reshape(TX,TX); ix=nd.distance_transform_edt(~mk,return_indices=True)[1]; im=im[ix[0],ix[1]]
Image.fromarray((im*255).clip(0,255).astype(np.uint8)).save(f'm_{k}.png')
# peta normal (ruang tangen) daripada ukiran asal + tenunan halus daripada warna; kekasaran kulit lawan kain
d,j=KD(V).query(p,k=3,workers=-1); w=1/(d+1e-6); nh=(hi.vertex_normals[j]*w[...,None]).sum(1); nh/=np.linalg.norm(nh,axis=1,keepdims=True)
e1=P[F[:,1]]-P[F[:,0]]; e2=P[F[:,2]]-P[F[:,0]]; u1=UV[F[:,1]]-UV[F[:,0]]; u2=UV[F[:,2]]-UV[F[:,0]]; dt=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1]; dt=np.where(np.abs(dt)<1e-14,1e-14,dt)[:,None]; Tn=(e1*u2[:,1:]-e2*u1[:,1:])/dt; Tv=np.zeros_like(P); ar=np.linalg.norm(np.cross(e1,e2),axis=1,keepdims=True); [np.add.at(Tv,F[:,i],Tn/np.maximum(np.linalg.norm(Tn,axis=1,keepdims=True),1e-9)*ar) for i in range(3)]; Bt=(e2*u1[:,:1]-e1*u2[:,:1])/dt
tt=(Tv[F[it]]*ba[...,None]).sum(1); tt-=n*(tt*n).sum(1,keepdims=True); tt/=np.maximum(np.linalg.norm(tt,axis=1,keepdims=True),1e-9); bb=np.cross(n,tt); sg=np.sign((bb*Bt[it]).sum(1,keepdims=True)); bb*=np.where(sg==0,1,sg); nt=np.stack([(nh*tt).sum(1),(nh*bb).sum(1),np.maximum((nh*n).sum(1),.2)],1)
lum=im@np.array([.3,.59,.11],np.float32); hp=nd.gaussian_filter(lum,.7)-nd.gaussian_filter(lum,3); gx=nd.sobel(hp,1); gy=nd.sobel(hp,0); dtl=np.stack([gx,gy],-1).reshape(-1,2)[g]*-.9; nt[:,:2]+=np.clip(dtl,-.25,.25); nt/=np.linalg.norm(nt,axis=1,keepdims=True); nm=np.zeros((TX*TX,3),np.float32); nm[:,2]=1; nm[g]=nt; nm=nm.reshape(TX,TX,3)[ix[0],ix[1]]; nm[...,1]*=-1; Image.fromarray(((nm*.5+.5)*255).clip(0,255).astype(np.uint8)).save(f'm_{k}_n.png')
mu=(np.abs(p[:,0]-I['ox'])<.05)&(np.abs(p[:,1]-(I['ymu']+.02))<.05)&(n[:,2]>.6); sk=np.median(jad[mu],0); ch=lambda c:c/np.maximum(c.sum(-1,keepdims=True),.05); ks,_=kulit(jad); rf=np.full(TX*TX,.86,np.float32); rf[g]=.86-.32*ks; rf=nd.gaussian_filter(rf.reshape(TX,TX)[ix[0],ix[1]],1.5); Image.fromarray((np.stack([np.ones_like(rf),rf,np.zeros_like(rf)],-1)*255).astype(np.uint8)).save(f'm_{k}_r.png')
np.savez(f'm_{k}.npz',P=P,N=N,F=F,UV=UV); log('siap')

# label kain untuk bandar: 255 = baju (warna pertama), 128 = seluar (warna kedua), 0 = kekal
from skimage.color import rgb2lab
Lb=rgb2lab(jad[None])[0]; yh=wy(PJ[0]) if PJ else wy(PG) if PG else wy((J[23][1]+J[24][1])/2); ya=wy(max(J[27][1],J[28][1]))+.05; ysh=I['ysh']; ku=ks>.45
def utama(m):
    q=Lb[m]; q=q[rg.choice(len(q),min(len(q),20000),False)]; b=np.round(q/[12,6,6]).astype(int); u,c=np.unique(b,axis=0,return_counts=True); z=u[c.argmax()]; return np.median(q[(np.abs(b-z)<=1).all(1)],0)
cA=utama(~ku&(p[:,1]>yh+.12)&(p[:,1]<ysh)); cB=utama(~ku&(p[:,1]<yh-.08)&(p[:,1]>ya)); da=lambda c:np.sqrt((((Lb-c)*[.42,1,1])**2).sum(1))
A_=(da(cA)<15)&~ku&(p[:,1]>yh-(.005 if PJ or PG else .10))&(p[:,1]<I['ymu']-.05)&(((da(cA)<da(cH))&(p[:,1]<yT)) if HJ else True); B_=(da(cB)<15)&~ku&(p[:,1]<yh+(0 if PJ or PG else .06))&(p[:,1]>ya)&~(A_&(da(cA)<da(cB))); lb=np.zeros(TX*TX,np.uint8); lb[g[B_]]=128; lb[g[A_&~B_]]=255; lb=lb.reshape(TX,TX)
for v_ in (128,255): t_=nd.median_filter((lb==v_).astype(np.uint8),7); lb[(t_==1)&mk&(lb==0)]=v_
lb=lb[ix[0],ix[1]]; Image.fromarray(lb).save(f'm_{k}_l.png'); from skimage.color import lab2rgb; json.dump(dict(baju=(lab2rgb(cA[None,None])[0,0]*255).round().tolist(),seluar=(lab2rgb(cB[None,None])[0,0]*255).round().tolist()),open(f'm_{k}_w.json','w')); log('kain',(lb==255).mean().round(3),(lb==128).mean().round(3))
