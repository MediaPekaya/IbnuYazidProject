"""rangka 20 tulang + pemberat + gerakan → keluar/<k>.glb dan keluar/<k>.raw. python3 rangka.py nama tinggi_meter"""
import sys,os,json,struct,io,numpy as np,trimesh,time
from PIL import Image; from scipy.spatial import cKDTree as KD; import scipy.sparse as sp
k=sys.argv[1]; TG=float(sys.argv[2]); T0=time.time(); log=lambda *a:print(f'{time.time()-T0:.0f}s',*a,flush=True)
src=open(os.path.join(os.environ['REPO'],'drone-helang/alat/bandar/orang.py')).read().split('# ---- pakaian ----')[0]; av=sys.argv; sys.argv=['x','keluar']; g={'__name__':'q','__file__':os.path.join(os.environ['REPO'],'drone-helang/alat/bandar/orang.py')}; exec(src,g); sys.argv=av
P0,W0,T20,IB,KLIP,sendi=[g[n] for n in ('P0','W0','T20','IB','KLIP','sendi')]; ix=T20.index
d=np.load(f'm_{k}.npz'); P,N,F,UV=d['P'].astype(float),d['N'].astype(float),d['F'],d['UV']; I=json.load(open(f'c_{k}.json')); J=np.array(json.load(open(f'g_{k}_j.json'))); m=trimesh.Trimesh(P,F,process=False)
wx=lambda p:(p-I['cx'])*I['s']+I['ox']; wy=lambda p:I['oy']-(p-I['y0'])*I['s']
def tengah(x,y):
    h=m.ray.intersects_location([[x,y,3.]],[[0,0,-1.]])[0]
    if len(h)==0: j=KD(P[:,:2]).query([x,y])[1]; x,y=P[j,:2]; h=P[np.linalg.norm(P[:,:2]-[x,y],axis=1)<.02]
    return np.array([x,y,(h[:,2].min()+h[:,2].max())/2])
L={i:tengah(wx(J[i][0]),wy(J[i][1])) for i in (11,12,13,14,15,16,23,24,25,26,27,28)}
# templat MakeHuman: badan dan sendinya pada skala yang sama
B=g['BM']; hb=sendi(P0); tb=P0; H=np.zeros((20,3))
for s,a in (('left',0),('right',1)):
    H[ix(s+'UpperArm')],H[ix(s+'LowerArm')],H[ix(s+'Hand')]=L[11+a],L[13+a],L[15+a]; H[ix(s+'UpperLeg')],H[ix(s+'LowerLeg')],H[ix(s+'Foot')]=L[23+a],L[25+a],L[27+a]
ls=(L[11]+L[12])/2; lh=(L[23]+L[24])/2; hs=(hb[ix('leftUpperArm')]+hb[ix('rightUpperArm')])/2; hh=(hb[ix('leftUpperLeg')]+hb[ix('rightUpperLeg')])/2; sk=(ls[1]-lh[1])/(hs[1]-hh[1]); mx=float((ls[0]+lh[0])/2)
for b in ('hips','spine','chest','upperChest'): y=lh[1]+(hb[ix(b),1]-hh[1])*sk; H[ix(b)]=[mx,y,0]; z=P[(np.abs(P[:,1]-y)<.02)&(np.abs(P[:,0]-mx)<.06),2]; H[ix(b),2]=z.min()+.42*(z.max()-z.min())
top=P[:,1].max(); ytop0=P0[:,1].max() if False else hb[5,1]+ (hb[5,1]-hb[4,1])*2.2
dagu=wy((J[9][1]+J[10][1])/2)-(wy((J[7][1]+J[8][1])/2)-wy((J[9][1]+J[10][1])/2))*.9
H[4]=[mx,ls[1]+.38*(dagu-ls[1]),0]; H[5]=[mx,dagu+.02,0]
for b in (4,5): z=P[(np.abs(P[:,1]-H[b,1])<.015)&(np.abs(P[:,0]-mx)<.05),2]; H[b,2]=z.min()+.42*(z.max()-z.min())
for s in ('left','right'): u=H[ix(s+'UpperArm')]; H[ix(s+'Shoulder')]=[mx+(u[0]-mx)*.18,u[1]+.02,u[2]+.02]
log('sendi',{T20[i]:H[i].round(2).tolist() for i in (0,3,4,5,7,8,9,14,15,16)})
# lenturkan templat ke pose imbasan: setiap tulang → arah & panjang tulang imbasan
def arc(a,b): a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
AN={i:i+1 for i in (7,8,11,12,14,15,17,18)}; C=[np.eye(3)]*20; sb=np.full(20,sk)
for i,j in AN.items(): C[i]=arc(hb[j]-hb[i],H[j]-H[i]); sb[i]=np.linalg.norm(H[j]-H[i])/np.linalg.norm(hb[j]-hb[i])
for i in (9,13): C[i]=C[i-1]
bd=np.unique(g['BA'].get('faces',np.arange(len(P0))).ravel()) if False else np.arange(13380); Tq=np.zeros((len(bd),3))
for b in range(20): sc=np.array([sk]*3); Tq+=W0[bd,b:b+1]*(((tb[bd]-hb[b])*(sk if b not in AN else (sk*.5+sb[b]*.5)))@C[b].T+H[b])
Wb=W0[bd]; ok=(Wb.sum(1)>.5); Tq,Wb=Tq[ok],Wb[ok]
# normal templat anggaran: arah dari paksi tulang
bi=Wb.argmax(1); a=H[bi]; e_=np.array([H[AN[i]]-H[i] if i in AN else (C[i]@[0,-1,0] if i in (9,13) else [0,1.,0]) for i in range(20)]); e_/=np.linalg.norm(e_,axis=1,keepdims=True); r=Tq-a; r-=(r*e_[bi]).sum(1,keepdims=True)*e_[bi]; Nb=r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-6)
q=.05; di,j=KD(np.column_stack([Tq,Nb*q])).query(np.column_stack([P,N*q]),k=12); w=1/(di+.004)**2; w/=w.sum(1,keepdims=True); W=(Wb[j]*w[...,None]).sum(1)
# tangan: apa-apa di bawah pergelangan dan di luar badan → tulang tangan
key=np.round(P,5); _,rep,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); nv=len(rep); E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=inv[E]; A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(nv,nv)).tocsr(); A.data[:]=1; deg=np.asarray(A.sum(1)).ravel(); Dg=sp.diags(1/np.maximum(deg,1)); Wu=np.zeros((nv,20)); np.add.at(Wu,inv,W); Wu/=np.maximum(Wu.sum(1,keepdims=True),1e-9)
Pu=P[rep]
for s,a in (('left',1),('right',-1)):
    h=ix(s+'Hand'); el=ix(s+'LowerArm'); dr=H[h]-H[el]; dr/=np.linalg.norm(dr); t=(Pu-H[h])@dr; rr=np.linalg.norm(np.cross(Pu-H[h],dr),axis=1); f=Wu[:,h]+Wu[:,el]; dekat=(np.linalg.norm(Pu-H[h],axis=1)<.24)&(t>.02)&((Pu[:,0]-mx)*a>abs(H[ix(s+'UpperLeg'),0]-mx)); 
    # sambungan sebenar: komponen jejaring yang bersambung dengan tangan tanpa melalui badan
    sel=np.where(dekat)[0]; n_,lb=sp.csgraph.connected_components(A[sel][:,sel]); 
    if len(sel): z=lb[np.argmin(np.linalg.norm(Pu[sel]-(H[h]+dr*.07),axis=1))]; t_=sel[lb==z]; Wu[t_]=0; Wu[t_,h]=1; print(s,'tangan',len(t_))
# lengan dan badan yang memang terpisah: baju tidak ikut tangan, lengan tidak ikut kaki
LG_={s:[ix(s+q) for q in ('UpperArm','LowerArm','Hand')] for s in ('left','right')}; pj_=json.load(open('pejal.json')).get(k) if os.path.exists('pejal.json') else None; HRD=np.zeros(nv,int)
for s,a in (('left',1),('right',-1)):
    h=H[ix(s+'Hand')]; e=H[ix(s+'LowerArm')]; sh_=H[ix(s+'UpperArm')]
    for yg in np.linspace(sh_[1]-.10,h[1]+.01,28):
        sel=np.where((Pu[:,1]<yg)&((Pu[:,0]-mx)*a>0))[0]; _,lb=sp.csgraph.connected_components(A[sel][:,sel]); q=Pu[sel]; z=lb[np.argmin(np.linalg.norm(q-(h+(h-e)*.1),axis=1))]; t_=lb==z; hp=lb[np.argmin(np.linalg.norm(q-[mx+abs(H[ix(s+'UpperLeg'),0]-mx)*a,H[0,1]-.02,H[0,2]+.06],axis=1))]
        if z!=hp and t_.sum()>150: HRD[sel[t_]]=a; HRD[sel[~t_]]=9*a; print(s,'terpisah pada',round(float(yg),3),int(t_.sum())); break
lg=[i for v in LG_.values() for i in v]; bk=[i for i in range(20) if i not in lg]
def kemas():
    b=np.abs(HRD)==9; Wu[np.ix_(b,lg)]=0; l=np.abs(HRD)==1; Wu[np.ix_(l,bk)]=0; z=Wu.sum(1); m0=z<1e-4; Wu[m0&b,0]=1
    for s,a in (('left',1),('right',-1)): Wu[m0&(HRD==a),ix(s+'LowerArm')]=1
    Wu[:]=Wu/np.maximum(Wu.sum(1,keepdims=True),1e-6)
kemas()
if pj_: # baju labuh: berat kaki dikongsi licin kiri ke kanan supaya kain tidak koyak
    yk_=wy(pj_[0]); ho=H[ix('leftUpperLeg'),1]; b=(np.abs(HRD)!=1)&(Pu[:,1]>yk_-.004)&(Pu[:,1]<ho+.05); t=np.clip((Pu[:,0]-mx)/.09*.5+.5,0,1); t=t*t*(3-2*t); f=np.clip((ho+.05-Pu[:,1])/(ho+.05-yk_),0,1)*.62; Wu[b]=0; Wu[b,0]=1-f[b]; Wu[b,ix('leftUpperLeg')]=(f*t)[b]; Wu[b,ix('rightUpperLeg')]=(f*(1-t))[b]
for i_ in range(14):
    Wu=.5*Wu+.5*(Dg@(A@Wu)); kemas()
# di atas garis pisah, berat lengan ditentukan oleh jarak sepanjang permukaan ke lengan berbanding ke badan (ketiak tidak bercebis)
co=A.tocoo(); GG=sp.coo_matrix((np.linalg.norm(Pu[co.row]-Pu[co.col],axis=1)+1e-6,(co.row,co.col)),(nv,nv)).tocsr()
def lembut():
    for s_,a in (('left',1),('right',-1)):
        ha=np.where(HRD==a)[0]; hb=np.where((HRD==9*a)&(np.abs(Pu[:,0]-mx)>.03))[0]
        if len(ha)<50 or len(hb)<50: continue
        ya=Pu[ha,1].max(); dA_,dT_=[sp.csgraph.dijkstra(GG,indices=q[Pu[q,1]>ya-.03],min_only=True,limit=.6) for q in (ha,hb)]; b=(HRD==0)&((Pu[:,0]-mx)*a>0)&(Pu[:,1]<ya+.13)&np.isfinite(dA_)&np.isfinite(dT_)
        f=dT_[b]/(dA_[b]+dT_[b]+1e-6); f=np.clip((f-.25)/.5,0,1); f=f*f*(3-2*f); t=np.clip(1-(Pu[b,1]-ya)/.13,0,1); fa=Wu[np.ix_(b,lg)].sum(1); fn=fa*(1-t)+f*t; i=np.where(b)[0]
        m0=fa<1e-3; Wu[i[m0],ix(s_+'UpperArm')]+=1e-3; fa=Wu[np.ix_(b,lg)].sum(1); fb=Wu[np.ix_(b,bk)].sum(1); m0=fb<1e-3; Wu[i[m0],ix('chest')]+=1e-3; fb=Wu[np.ix_(b,bk)].sum(1)
        Wu[np.ix_(b,lg)]*=(fn/fa)[:,None]; Wu[np.ix_(b,bk)]*=((1-fn)/fb)[:,None]
lembut()
for i_ in range(4): Wu=.5*Wu+.5*(Dg@(A@Wu)); kemas()
kp=Pu[:,1]>H[5,1]+.05; Wu[kp]=np.eye(20)[5]
W=Wu[inv]; W4=np.argsort(-W,1)[:,:4]; wv=np.take_along_axis(W,W4,1); wv/=wv.sum(1,keepdims=True)
lo=P[:,1].min(); SK=TG/(P[:,1].max()-lo); O=np.array([mx,lo,H[0,2]]); V=(P-O)*SK; Hm=(H-O)*SK
# gerakan
A_=[np.eye(3)]*20; AR=[c for c in C]
Ar=[np.eye(3)]*20
for i in range(20):
    if i in AN or i in (9,13):
        t=np.array([np.sign(hb[i,0]),0,0.]) if i in (7,8,9,11,12,13) else np.array([0,-1.,0]); j=AN.get(i,i); Ar[i]=arc(H[AN[i]]-H[i],t) if i in AN else Ar[i-1]
Fr=[]; info={}; GL=[]
for n,(Ls,ul) in KLIP.items():
    info[n]=[len(Fr),len(Ls),ul]
    for Pq,p in Ls:
        G=[None]*20; X=[None]*20; M=np.zeros((20,3,4)); ph=Hm[0,1]
        for b in range(20):
            G[b]=Pq[T20[b]] if IB[b]<0 else G[IB[b]]@Pq[T20[b]]; R=G[b]@Ar[b]; X[b]=np.array(p)*ph if IB[b]<0 else X[IB[b]]+(G[IB[b]]@Ar[IB[b]])@(Hm[b]-Hm[IB[b]]); M[b,:,:3]=R; M[b,:,3]=X[b]-R@Hm[b]
        Fr.append(M); GL.append((np.array([g_@a_ for g_,a_ in zip(G,Ar)]),X[0].copy()))
Fr=np.array(Fr,np.float32); sm=np.random.default_rng(1).choice(len(V),3000)
for f in range(len(Fr)):
    Mv=(Fr[f][W4[sm]]*wv[sm][...,None,None]).sum(1); y=(Mv[:,1,:3]*V[sm]).sum(1)+Mv[:,1,3]; ym=np.partition(y,12)[12]; nm=[a for a,i in info.items() if i[0]<=f<i[0]+i[1]][0]; dy=0 if nm=='duduk' else min(ym,0) if nm in('lari','panik') else ym; Fr[f][:,1,3]-=dy; GL[f][1][1]-=dy
os.makedirs('keluar',exist_ok=True)
with open(f'keluar/{k}.raw','wb') as o: o.write(struct.pack('<III',len(V),len(F),len(Fr))); [o.write(x.tobytes()) for x in (V.astype('<f4'),N.astype('<f4'),UV.astype('<f4'),W4.astype('u1'),(wv*255).round().astype('u1'),F.astype('<u4'),Fr.astype('<f4'))]
json.dump({'nama':k,'tinggi':TG,'klip':info},open(f'keluar/{k}.json','w'))
# GLB
def qt(R):
    from scipy.spatial.transform import Rotation as Ro; q=Ro.from_matrix(R).as_quat().astype('<f4'); 
    for i in range(1,len(q)):
        if (q[i]*q[i-1]).sum()<0: q[i]*=-1
    return q
B=bytearray(); bv=[]; ac=[]
def buf(b,t=None):
    while len(B)%4: B.append(0)
    bv.append({'buffer':0,'byteOffset':len(B),'byteLength':len(b),**({'target':t} if t else {})}); B.extend(b); return len(bv)-1
def acc(x,ct,ty,t=None,mm=False,nz=False):
    a={'bufferView':buf(x.tobytes(),t),'componentType':ct,'count':len(x),'type':ty}; 
    if mm: a['min']=x.reshape(len(x),-1).min(0).tolist(); a['max']=x.reshape(len(x),-1).max(0).tolist()
    if nz: a['normalized']=True
    ac.append(a); return len(ac)-1
def imej(f,q=93): b=io.BytesIO(); Image.open(f).convert('RGB').save(b,'JPEG',quality=q,subsampling=0); return {'bufferView':buf(b.getvalue()),'mimeType':'image/jpeg'}
w8=(wv*255).round().astype(int); w8[:,0]+=255-w8.sum(1)
at=dict(POSITION=acc(V.astype('<f4'),5126,'VEC3',34962,True),NORMAL=acc(N.astype('<f4'),5126,'VEC3',34962),TEXCOORD_0=acc(UV.astype('<f4'),5126,'VEC2',34962),JOINTS_0=acc(W4.astype('u1'),5121,'VEC4',34962),WEIGHTS_0=acc(w8.astype('u1'),5121,'VEC4',34962,nz=True)); idx=acc(F.astype('<u4').ravel(),5125,'SCALAR',34963)
ibm=np.tile(np.eye(4),(20,1,1)); ibm[:,:3,3]=-Hm; ib=acc(ibm.transpose(0,2,1).reshape(20,16).astype('<f4'),5126,'MAT4')
nodes=[{'name':T20[b],'translation':(Hm[b]-(Hm[IB[b]] if IB[b]>=0 else 0)).tolist(),**({'children':[c for c in range(20) if IB[c]==b]} if b in IB else {})} for b in range(20)]+[{'name':k,'mesh':0,'skin':0}]
NM={'diam':'Idle','jalan':'Walk','lari':'Run','cakap':'Talk','telefon':'Phone'}; anim=[]
for n,e in NM.items():
    a,c,_=info[n]; t=acc((np.arange(c+1)/15).astype('<f4'),5126,'SCALAR',mm=True); ch,sa=[],[]
    ii=[a+i%c for i in range(c+1)]
    for b in range(20):
        R=np.array([GL[f][0][b] if IB[b]<0 else GL[f][0][IB[b]].T@GL[f][0][b] for f in ii]); sa.append({'input':t,'output':acc(qt(R),5126,'VEC4'),'interpolation':'LINEAR'}); ch.append({'sampler':len(sa)-1,'target':{'node':b,'path':'rotation'}})
    sa.append({'input':t,'output':acc(np.array([GL[f][1] for f in ii]).astype('<f4'),5126,'VEC3'),'interpolation':'LINEAR'}); ch.append({'sampler':len(sa)-1,'target':{'node':0,'path':'translation'}}); anim.append({'name':e,'channels':ch,'samplers':sa})
im=[imej(f'm_{k}.png')]; mt={'name':'badan','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8}}
if os.path.exists(f'm_{k}_n.png'): im.append(imej(f'm_{k}_n.png')); mt['normalTexture']={'index':1}
if os.path.exists(f'm_{k}_r.png'): im.append(imej(f'm_{k}_r.png',88)); mt['pbrMetallicRoughness'].update(metallicRoughnessTexture={'index':2},roughnessFactor=1)
j=dict(asset={'version':'2.0','generator':'Genius Digital'},scene=0,scenes=[{'nodes':[0,20]}],nodes=nodes,meshes=[{'name':k,'primitives':[{'attributes':at,'indices':idx,'material':0}]}],skins=[{'joints':list(range(20)),'inverseBindMatrices':ib,'skeleton':0}],materials=[mt],textures=[{'source':i,'sampler':0} for i in range(len(im))],samplers=[{'magFilter':9729,'minFilter':9987}],images=im,animations=anim,accessors=ac,bufferViews=bv,buffers=[{'byteLength':len(B)}])
while len(B)%4: B.append(0)
j['buffers'][0]['byteLength']=len(B); js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); open(f'keluar/{k}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B)); log('glb',os.path.getsize(f'keluar/{k}.glb')//1024,'KB')
