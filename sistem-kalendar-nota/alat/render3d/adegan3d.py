import tempfile,os
from asas3d import *
from noise3d import ridged,fbm
R=random.Random
import os
SINI=os.path.dirname(os.path.abspath(__file__))

def gear(nama,r,n,t,m,lok,rot,lubang=.28,jejari=5,b=.03):
    T=[]
    for i in range(n):
        a=2*math.pi*i/n; s=2*math.pi/n
        for d,k in ((0,.86),(.16,.87),(.27,1),(.52,1),(.63,.87)): T.append((r*k*math.cos(a+d*s),r*k*math.sin(a+d*s)))
    bm=bmesh.new(); vs=[bm.verts.new((x,y,0)) for x,y in T]; E=[bm.edges.new((vs[i],vs[(i+1)%len(vs)])) for i in range(len(vs))]
    def lub(cx,cy,q,nn=40):
        w=[bm.verts.new((cx+q*math.cos(2*math.pi*i/nn),cy+q*math.sin(2*math.pi*i/nn),0)) for i in range(nn)]; return [bm.edges.new((w[i],w[(i+1)%nn])) for i in range(nn)]
    E+=lub(0,0,r*lubang*.62)
    for i in range(jejari): a=2*math.pi*(i+.5)/jejari; E+=lub(r*.56*math.cos(a),r*.56*math.sin(a),r*.15)
    bmesh.ops.triangle_fill(bm,edges=E,use_beauty=True,use_dissolve=False); g=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]); bmesh.ops.translate(bm,verts=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)],vec=(0,0,t)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.dissolve_limit(bm,angle_limit=.01,verts=bm.verts,edges=bm.edges); me=D.meshes.new(nama); bm.to_mesh(me); bm.free()
    o=serong(obj(nama,me,m,lok,rot),b,3); h=larik(nama+'h',[(r*lubang*.6,-t*.0),(r*lubang*.6,t*1.35),(r*lubang*.66,t*1.42),(r*lubang*1.1,t*1.42),(r*lubang*1.18,t*1.32),(r*lubang*1.2,t*.9)],m,lok,rot); g2=torus(nama+'t',r*.8,r*.018,m,lok,rot); 
    g2.matrix_world=Matrix.Translation(lok)@Euler(rot).to_matrix().to_4x4()@Matrix.Translation((0,0,t)); return o

# ---------------- LELAKI ----------------
def gunung(s):
    n=760; x=np.linspace(-46,46,n); y=np.linspace(-8,84,n); X,Y=np.meshgrid(x,y); jr=np.clip((Y-16)/38,0,1); jr=jr*jr*(3-2*jr); tepi=np.clip((np.abs(X)-7)/22,0,1)**1.3
    h=ridged(X*.042+3.1,Y*.042+1.7,7)*25*(jr*(.55+.5*tepi)+.16*tepi*np.clip((Y-2)/14,0,1)); h+=26*jr*np.exp(-((X-7)/11)**2-((Y-58)/13)**2)*(.6+.5*ridged(X*.09+8,Y*.09,6)); h+=fbm(X*.25,Y*.25,5)*.55+.1; bek=np.clip(1-np.hypot(X/15,(Y-14)/8.5),0,1); h-=bek**.7*2.1; h+=.45*np.clip((3-Y)/6,0,1)
    gy,gx=np.gradient(h,y,x); cer=1/np.sqrt(1+gx**2+gy**2); b2=fbm(X*.8+5,Y*.8,4)
    rumput=np.array(lin('#6fae3d')[:3]); rumput2=np.array(lin('#a3cc55')[:3]); batu=np.array(lin('#7d8494')[:3]); batu2=np.array(lin('#a59f9c')[:3]); salji=np.array(lin('#ffffff')[:3]); pasir=np.array(lin('#d8c79a')[:3])
    mx=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]; k=np.clip(b2*.9+.5,0,1); W=mx(np.broadcast_to(rumput,X.shape+(3,)),rumput2,k); t=np.clip((.86-cer)*7+np.clip((h-7)/5,0,1),0,1); W=mx(W,mx(np.broadcast_to(batu,X.shape+(3,)),batu2,k),t); ts=np.clip((h-11.5+b2*4)/2.5,0,1)*np.clip((cer-.44)*6,0,1); W=mx(W,salji,ts); W=mx(W,pasir,np.clip(1-np.abs(h-.02)/.13,0,1)*np.clip((20-Y)/6,0,1)*(np.hypot(X/15,(Y-14)/8.5)<1.4))
    m=mat('tanah','#ffffff',.9); atribut(m); bising(m,3,.35); kabus(m,'#cfe6fb',30,150,.62); grid('tanah',X,Y,h,m,W)
    air=mat('air','#7fc4de',.04,ior=1.33); I=nod(air)[2].inputs; I['Specular IOR Level'].default_value=.9; bising(air,5,.05); lantai(air,200,-.1)
    dn=[mat('cemara%d'%i,w,.75) for i,w in enumerate(('#2f7a4d','#3f8f57','#276b47'))]; btg=mat('batang','#7a5638',.9)
    def cemara(i):
        r=R(i); v=[];f=[];mi=[]; L=11
        for l in range(L):
            z=.16+l*.078; q=.265*(1-l/L)**.85+.018; k=22; a0=r.random()*6; b=len(v); v.append((0,0,z+.15))
            for j in range(k): a=a0+2*math.pi*j/k; u=q*(1 if j%2 else .62)*(.86+.28*r.random()); v.append((u*math.cos(a),u*math.sin(a),z-(.035 if j%2 else 0)-.02*r.random()))
            for j in range(k): f.append((b,b+1+j,b+1+(j+1)%k)); mi.append(0)
        me=dari('cemara',v,f); return me
    M=[cemara(i) for i in range(6)]; r=R(4); from bisect import bisect
    def tinggi(px,py): return h[min(n-1,max(0,int((py+8)/92*(n-1)))),min(n-1,max(0,int((px+46)/92*(n-1))))]
    def cer_(px,py): return cer[min(n-1,max(0,int((py+8)/92*(n-1)))),min(n-1,max(0,int((px+46)/92*(n-1))))]
    c=0
    for _ in range(16000):
        px=r.uniform(-34,34); py=r.uniform(4,52); z=tinggi(px,py)
        if z<.12 or z>9.5+r.random()*2 or cer_(px,py)<.72 or c>3600: continue
        if py<17 and abs(px)<9.5+r.random()*3: continue
        if fbm(np.array([px*.12+9]),np.array([py*.12]),3)[0]<-.12+r.random()*.12: continue
        o=obj('p',M[c%6],None,(px,py,z-.05),(0,0,r.random()*6),(1.5+r.random()*1.4)*(1 if py>12 else 1.15))
        o.data.materials.clear() if False else None; c+=1
    for i,q in enumerate(M): q.materials.append(dn[i%3])
    if not os.environ.get('LUAR'): khemah(( -3.3,2.6,tinggi(-3.3,2.6)),.35); apiunggun((-.6,1.7,tinggi(-.6,1.7))) # LUAR=1: pemandangan tingkap pejabat (luar.png), tanpa khemah
    for i in range(26):
        px=r.uniform(-9,9); py=r.uniform(.5,7); z=tinggi(px,py)
        if abs(px+3.3)<2.6 and py<5 or abs(px+.6)<.9 and py<2.6: continue
        q=.08+r.random()**3*.45; bt=bmo('batu',lambda bm:bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1),mat('b','#9ba0a8',.85),(px,py,z),(r.random()*3,r.random()*3,r.random()*3),(q,q*.8,q*.6)); d=bt.modifiers.new('d','DISPLACE'); tx=D.textures.new('t','CLOUDS'); tx.noise_scale=.7; d.texture=tx; d.strength=.5; licin(bt,0)
    langit('#3f93e0','#d6ecfb',1.0); cahaya('SUN',(-30,-22,30),(0,20,0),4.6,.012,'#fff0d6')
    return dict(l=dict(lok=(-.6,-7.2,2.0),ke=(.9,20,4.3),lensa=30),p=dict(lok=(-2.0,-8.6,2.3),ke=(-1.3,20,6.0),lensa=33))

def kabus(m,w,dekat,jauh,mak):
    N,L,b=nod(m); o=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]; e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=lin(w); e.inputs[1].default_value=.95; mix=N.new('ShaderNodeMixShader'); c=N.new('ShaderNodeCameraData'); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=dekat; r.inputs[2].default_value=jauh; r.inputs[4].default_value=mak; L.new(c.outputs['View Distance'],r.inputs[0]); L.new(r.outputs[0],mix.inputs[0]); L.new(b.outputs[0],mix.inputs[1]); L.new(e.outputs[0],mix.inputs[2]); L.new(mix.outputs[0],o.inputs[0])
def langit(atas,ufuk,kuat):
    w=dunia(atas,ufuk,kuat,ufuk); N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; ramp=[n for n in N if n.type=='VALTORGB'][0]; tc=[n for n in N if n.type=='TEX_COORD'][0]; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,5.2); mp.inputs['Location'].default_value=(.4,.2,.3); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.9; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.56; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.52; r.color_ramp.elements[1].position=.7; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector']); L.new(t.outputs[0],r.inputs[0]); L.new(r.outputs[0],mx.inputs[0]); L.new(ramp.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1.25,1.25,1.28,1); L.new(mx.outputs[2],bg.inputs[0])
def khemah(lok,rz):
    k1=mat('kain','#f08a2c',.7); k2=mat('kain2','#fff1da',.7); dlm=mat('dalam','#ffd08a',.8,emisi='#ffb45a',ek=1.6); tl=mat('tiang','#e9edf2',.3,1); n=40; P=Matrix.Translation(lok)@Matrix.Rotation(rz,4,'Z')
    w,l,t=1.05,1.45,1.28; sh=lambda u:(abs(u)**1.18)
    for sis in(-1,1):
        X=np.zeros((n,n));Y=X.copy();Z=X.copy()
        for i in range(n):
            for j in range(n):
                u=i/(n-1);v=j/(n-1)*2-1; z=t*(1-u)-.09*(1-v*v)*(1-u)-.05*math.sin(u*math.pi)*(1-abs(v)**3); X[i,j]=sis*w*(u**1.12)*(1+.06*abs(v)**4); Y[i,j]=v*l*(1+.03*u); Z[i,j]=z+.012*math.sin(v*22)*u
        o=grid('kh',X,Y,Z,k1); o.matrix_world=P; o.modifiers.new('s','SOLIDIFY').thickness=.015
    # pintu depan terbuka
    for sis in(-1,1):
        o=obj('pd',dari('pd',[(0,-l*.99,t-.09),(sis*w*.99,-l*1.02,0),(sis*w*.62,-l*1.0,0),(sis*w*.25,-l*.98,t*.42)],[(0,1,2,3)]),k2); o.matrix_world=P; o.modifiers.new('s','SOLIDIFY').thickness=.02
    o=obj('bl',dari('bl',[(0,l*.98,t-.05),(-w,l,0),(w,l,0)],[(0,1,2)]),k1); o.matrix_world=P; o=obj('lk',dari('lk',[(-w,-l*.95,.02),(w,-l*.95,.02),(w,l,.02),(-w,l,.02)],[(0,1,2,3)]),dlm); o.matrix_world=P
    for y in(-l,): o=silinder('t',.022,t+.12,tl,(0,0,0),n=16,b=0); o.matrix_world=P@Matrix.Translation((0,y,t/2))
    for sx in(-1,1):
        for sy in(-1,1): a=P@Vector((0,sy*l,t-.05)); b=P@Vector((sx*w*1.3,sy*(l+.75),0)); tiub('tali',[a,(a+b)/2-Vector((0,0,.03)),b],.006,k2)
    p=P@Vector((0,.1,.55)); L=D.lights.new('l','POINT'); L.energy=22; L.color=lin('#ffb562')[:3]; L.shadow_soft_size=.2; q=D.objects.new('l',L); bpy.context.scene.collection.objects.link(q); q.location=p
def apiunggun(lok):
    x,y,z=lok; ky=mat('kayu','#8a5a35',.85); api=mat('api','#ff8a2a',.5,emisi='#ff7a1e',ek=9); api2=mat('api2','#ffd45a',.5,emisi='#ffc23c',ek=14); bt=mat('bt','#8f949c',.9)
    for i in range(5): a=i*1.26; silinder('ky',.05,.62,ky,(x+.1*math.cos(a),y+.1*math.sin(a),z+.13),(math.radians(62),0,a+1.57),n=14,b=.01)
    for i in range(9): a=i*.7; o=bmo('bt',lambda bm:bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.095),bt,(x+.4*math.cos(a),y+.4*math.sin(a),z+.03),(a,a,0),(1,.8,.7)); licin(o,0)
    for i,(q,t,mm) in enumerate(((.13,.5,api),(.085,.62,api),(.075,.36,api2),(.05,.3,api2))): larik('ap',[(0,0),(q*.8,t*.1),(q,t*.27),(q*.72,t*.55),(q*.28,t*.82),(0,t)],mm,(x+.06*math.cos(i*2.1),y+.06*math.sin(i*2.1),z+.08),(.08*math.sin(i*3),.1*math.cos(i*2),0),n=24)
    L=D.lights.new('l','POINT'); L.energy=30; L.color=lin('#ff9a4a')[:3]; q=D.objects.new('l',L); bpy.context.scene.collection.objects.link(q); q.location=(x,y,z+.5)

def lumba(s):
    asf=mat('asf','#7d8796',.62); bising(asf,90,.5); lantai(asf)
    garis=mat('g','#ffffff',.5); mr=mat('mr','#e2392b',.35,salut=.5); pt=mat('pt','#ffffff',.35,salut=.5)
    for i in range(-22,23): o=kotak('curb',(1.18,1.0,.16),mr if i%2 else pt,(i*1.2,3.6,.05),(math.radians(-6),0,0),.04)
    lantai(mat('rmp','#7cc05a',.95),1).matrix_world=Matrix.Translation((0,24,.03))@Matrix.Diagonal((60,20,1,1))
    for i in range(16): obj('grid',dari('g',[(-.9,-.07,0),(.9,-.07,0),(.9,.07,0),(-.9,.07,0)],[(0,1,2,3)]),garis,(-15+i*2.6,-1.4,.006),(0,0,0))
    topi((.95,.15,0),-.62); r=R(2)
    for i,(x,y,z,w) in enumerate(((-1.75,.95,0,'#ffd23a'),(-1.72,.98,.66,'#ffffff'),(-1.78,.93,1.32,'#e2392b'),(-3.35,1.5,0,'#ffffff'),(-3.3,1.45,.66,'#ffd23a'),(3.6,1.75,0,'#e2392b'),(3.55,1.7,.66,'#ffd23a'))): tayar((x,y,z),w)
    # tayar bersandar
    # bendera
    n=130; u=np.linspace(0,1,n); U,V=np.meshgrid(u,np.linspace(0,1,90)); A=U**.8; X=U*3.5; Y=.42*A*np.sin(U*8.5+V*1.7)+.16*A*np.sin(U*15+V*3+1); Z=V*2.25-.42*U**2+.1*A*np.sin(U*7+1.2)+.06*np.sin(V*5+U*4)*A
    bm_=mat('bend','#ffffff',.55); N,L,b=nod(bm_); ck=N.new('ShaderNodeTexChecker'); ck.inputs['Color1'].default_value=lin('#ffffff'); ck.inputs['Color2'].default_value=lin('#1c2433'); ck.inputs['Scale'].default_value=1; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(9,6,1); uv=N.new('ShaderNodeUVMap'); L.new(uv.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],ck.inputs['Vector']); L.new(ck.outputs['Color'],b.inputs['Base Color']); b.inputs['Sheen Weight'].default_value=.3
    P=Matrix.Translation((1.9,2.35,1.6))@Matrix.Rotation(.12,4,'Y'); o=grid('bendera',X,Y,Z,bm_); o.matrix_world=P; o.modifiers.new('s','SOLIDIFY').thickness=.012; k=silinder('tiang',.04,4.6,mat('td','#d9dfe8',.22,1),b=.01,n=24); k.matrix_world=P@Matrix.Translation((-.03,0,.15)); 
    # latar kabur: bangku penonton & lampu
    r=R(3); C=[mat('o%d'%i,w,.6) for i,w in enumerate(('#e8473a','#2f7fd6','#ffc93c','#ffffff','#44b98a','#ff8a3c'))]; ov=D.meshes.new('ov'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=.2); bm.to_mesh(ov); bm.free(); ov.polygons.foreach_set('use_smooth',np.ones(len(ov.polygons),bool)); mv=[ov.copy() for _ in C]; [a.materials.append(c) for a,c in zip(mv,C)]
    kotak('dd',(80,.4,1.4),mat('dd','#2f7fd6',.4),(0,10,.7),b=.02)
    for row in range(9):
        kotak('ts',(80,1,.5),mat('ts','#dbe5f0',.7),(0,11+row,1.1+row*.55),b=0)
        for i in range(120): 
            if r.random()<.86: obj('pp',mv[r.randrange(6)],None,(-32+i*.54+r.random()*.15,11+row,1.62+row*.55))
    dunia('#5aa8ea','#eef7ff',1.0,'#e4f3ff'); cahaya('SUN',(-14,-12,16),(0,0,0),3.8,.03,'#fff3df'); cahaya('AREA',(5,-6,5),(0,0,1),260,4)
    return dict(l=dict(lok=(.1,-8.2,1.75),ke=(.15,0,1.75),lensa=47,fokus=(.8,-.7,1),f=2.6),p=dict(lok=(.1,-9.2,2.1),ke=(.1,0,2.35),lensa=52,fokus=(.8,-.7,1),f=2.6))

def tayar(lok,w,rot=(0,0,0)):
    g=mat('getah','#2b2e35',.62); r1,r0,t=.78,.47,.6; P=[(r0,.06),(r0+.03,.02),(r0+.12,.0),(r1-.12,.015),(r1-.045,.05),(r1-.012,.11)]
    k=7
    for i in range(k): z=.11+(t-.22)*i/k; dz=(t-.22)/k; P+=[(r1,z+.012),(r1,z+dz-.022),(r1-.022,z+dz-.016),(r1-.022,z+dz-.004)]
    P+=[(r1-.012,t-.11),(r1-.045,t-.05),(r1-.12,t-.015),(r0+.12,t),(r0+.03,t-.02),(r0,t-.06),(r0-.02,t*.5),(r0,.06)]
    a=larik('tyr',P,g,lok,rot,n=120,sudut=25); b=torus('tj',.625,.018,mat('tw',w,.5),(lok[0],lok[1],lok[2]+t-.004),rot,sk=(1,1,.35)); b2=torus('tj2',.5,.008,mat('tw',w,.5),(lok[0],lok[1],lok[2]+t-.006),rot,sk=(1,1,.4)); return a
def topi(lok,rz):
    n,k=150,220; pu=mat('cat','#ffffff',.18,salut=1); th=np.linspace(0,math.pi*.86,n); ph=np.linspace(-math.pi,math.pi,k); T,P=np.meshgrid(th,ph,indexing='ij'); X=np.sin(T)*np.cos(P); Y=np.sin(T)*np.sin(P); Z=np.cos(T)
    # depan = -Y
    dp=np.clip(-Y,0,1); bw=np.clip(-Z,0,1); sx=.84-.05*bw; sy=1.0+.06*dp; rx=X*sx; ry=Y*sy-.13*dp*bw*1.6-.02; rz_=Z*.93; rz_=np.where(Z<-.55,-.93*(.55+(-Z-.55)*.62),rz_)
    az=np.arctan2(X,-Y); el=np.arcsin(np.clip(Z,-1,1)); buk=(np.abs(az)<1.22)&(el>-.30)&(el<.36+.05*np.cos(az)); jarak=np.maximum.reduce([np.abs(az)-1.22,-.30-el,el-(.36+.05*np.cos(az))]); 
    f=1-.035*np.clip((-jarak)/.05,0,1); rx*=f;ry*=f;rz_*=f
    # corak dicat pada tekstur besar supaya tepi jalur licin; pemetaan UV sama dengan grid (u=ph, v=th)
    from PIL import Image
    tx,ty=4096,3072; Tt,Pt=np.meshgrid(np.linspace(math.pi*.86,0,ty),np.linspace(-math.pi,math.pi,tx),indexing='ij'); Xt=np.sin(Tt)*np.cos(Pt); Yt=np.sin(Tt)*np.sin(Pt); q=np.abs(Xt); azt=np.abs(np.arctan2(Xt,-Yt)); elt=np.arcsin(np.clip(np.cos(Tt),-1,1)); w8=lambda c:np.array([int(c[k:k+2],16) for k in (1,3,5)],'uint8')
    pth,mrh,bir,kng=map(w8,('#fbfcff','#e3301f','#1f5fc0','#ffc22e')); W=np.empty((ty,tx,3),'uint8'); W[:]=pth
    W[q<.2]=mrh; W[(q>.235)&(q<.275)]=kng; sw=elt+.42*azt-.52; W[(azt>1.25)&(sw>.25)&(sw<.62)&(q>.29)]=bir; W[(azt>1.25)&(sw>.68)&(sw<.76)&(q>.29)]=mrh; W[elt<-.62]=bir; W[(elt<-.56)&(elt>-.62)]=kng; W[(azt<1.22)&(elt>-.30)&(elt<.36+.05*np.cos(azt))]=w8('#20242e')
    lt=os.path.join(tempfile.gettempdir(),f'topi-{os.getpid()}.png'); Image.fromarray(W).save(lt); imej(pu,lt).interpolation='Cubic'
    M=Matrix.Translation((lok[0],lok[1],lok[2]+.70))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(-.05,4,'X')@Matrix.Scale(1.06,4); o=grid('topi',rx,ry,rz_,pu); o.matrix_world=M; o.modifiers.new('s','SOLIDIFY').thickness=.05
    vz=mat('visor','#17335f',.05,.75,1); N,L,b=nod(vz); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].color=lin('#2f6fd8'); e[1].color=lin('#ffb347'); e.new(.45).color=lin('#8a4fd0'); L.new(lw.outputs[1],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color'])
    A,E=np.meshgrid(np.linspace(-1.3,1.3,120),np.linspace(-.34,.42,40)); tb=1-np.clip((np.maximum(np.abs(A)/1.3,np.abs((E-.04)/.38))-.86)/.14,0,1)**2*.02; ce=np.cos(E); vx=np.sin(A)*ce*.865*tb; vy=-np.cos(A)*ce; vy=vy*(1.0+.06*np.clip(-vy,0,1))*1.03*tb-.02-.13*np.clip(-vy,0,1)*np.clip(-np.sin(E),0,1)*1.6; vz_=np.sin(E)*.955*tb; o=grid('vis',vx,vy,vz_,vz); o.matrix_world=M; o.modifiers.new('s','SOLIDIFY').thickness=.022
    hit=mat('hit','#20242e',.35,salut=.4)
    for sx_ in(-1,1): o=silinder('eng',.085,.05,mat('en','#e8ecf2',.2,1),b=.012); o.matrix_world=M@Matrix.Translation((sx_*.862,-.02,.03))@Matrix.Rotation(math.pi/2,4,'Y')
    for sx_ in(-1,1): o=ekstrud('ventA',[(-.07,-.17),(.07,-.13),(.05,.17),(-.05,.17)],.05,hit,b=.015); o.matrix_world=M@Matrix.Translation((sx_*.3,-.42,.80))@Matrix.Rotation(.52,4,'X')@Matrix.Rotation(sx_*.34,4,'Y')

def pelan(s):
    from PIL import Image,ImageDraw
    im=Image.new('RGB',(2400,1600),'#2f74bd'); d=ImageDraw.Draw(im); w='#e9f4ff'; t='#5c97d3'
    for i in range(0,2400,40): d.line((i,0,i,1600),fill=t if i%200 else '#7db0e2',width=1 if i%200 else 3)
    for i in range(0,1600,40): d.line((0,i,2400,i),fill=t if i%200 else '#7db0e2',width=1 if i%200 else 3)
    d.rectangle((60,60,2340,1540),outline=w,width=7); d.rectangle((80,80,2320,1520),outline=w,width=2)
    for x,y,q,z in((620,620,330,16),(1130,960,190,10)):
        for k in(1,.82,.3,.18): d.ellipse((x-q*k,y-q*k,x+q*k,y+q*k),outline=w,width=5 if k==1 else 3)
        for i in range(z): a=i/z*6.283; d.line((x+q*.82*math.cos(a),y+q*.82*math.sin(a),x+q*1.1*math.cos(a),y+q*1.1*math.sin(a)),fill=w,width=4)
        d.line((x-q*1.3,y,x+q*1.3,y),fill=w,width=2); d.line((x,y-q*1.3,x,y+q*1.3),fill=w,width=2)
    for i in range(7): d.rectangle((1500+i*105,260,1580+i*105,340),outline=w,width=4); d.rectangle((1500+i*105,400,1580+i*105,480),outline=w,width=4); d.rectangle((1500+i*105,540,1580+i*105,620),outline=w,width=4)
    d.rectangle((1460,210,2250,760),outline=w,width=6); d.line((1430,760,2290,760),fill=w,width=8); d.line((1460,820,2250,820),fill=w,width=3); d.rectangle((1700,1200,2320,1520),outline=w,width=5)
    for i in range(1,4): d.line((1700,1200+i*80,2320,1200+i*80),fill=w,width=3)
    f=SINI+'/pelan.png'; im.save(f)
    siklorama('#e8f1fb',.5,8); kr=mat('kertas','#ffffff',.75); imej(kr,f)
    n=80; U,V=np.meshgrid(np.linspace(0,1,n*2),np.linspace(0,1,n)); X=(U-.5)*7.6; Y=(V-.5)*4.6; g=np.clip((U-.9)/.1,0,1); Z=.02+.5*g**2+.04*np.sin(U*6)*np.sin(V*4)**2*.5; o=grid('kertas',X,Y,Z,kr); o.rotation_euler=(0,0,.1); o.location=(-.3,-.35,0)
    keluli=mat('keluli','#c9d2de',.26,1); em=mat('emas','#f0b64a',.25,1); jg=mat('jg','#f27a2a',.28,salut=1); bir=mat('bir','#2f7fd6',.25,salut=1)
    for m in(keluli,em): bising(m,60,.04)
    gear('g1',1.0,20,.26,keluli,(1.15,.35,1.0),(math.radians(90),0,.0)); gear('g2',.58,12,.26,jg,(-.36,.35,.62),(math.radians(90),.26,0)); gear('g3',.42,10,.2,em,(2.45,.25,.44),(math.radians(90),.1,0)); gear('g4',.55,12,.16,bir,(.2,-1.15,.04),(0,0,.2))
    # topi keselamatan
    kn=mat('kn','#ffc21f',.2,salut=1); M=Matrix.Translation((-2.25,.25,.05))@Matrix.Rotation(.55,4,'Z'); th=np.linspace(0,math.pi/2,60); T,P=np.meshgrid(th,np.linspace(-math.pi,math.pi,180),indexing='ij'); rb=1+0*T; rusuk=.035*np.exp(-(np.sin(T)*np.sin(P)/.10)**4)*(np.abs(np.sin(T)*np.sin(P))<.2)+.018*np.exp(-((np.abs(np.sin(T)*np.sin(P))-.34)/.05)**4); rb=rb+rusuk; X=np.sin(T)*np.cos(P)*.98*rb; Y=np.sin(T)*np.sin(P)*.78*rb; Z=np.cos(T)**.92*.74*rb+.16; o=grid('topi',X,Y,Z,kn); o.matrix_world=M; o.modifiers.new('s','SOLIDIFY').thickness=.04
    ph=np.linspace(-math.pi,math.pi,180); B=[]
    for q,z in((.97,.2),(1.04,.165),(1.1,.13),(1.13,.115),(1.12,.09),(1.05,.1),(.96,.14)): dep=1+.26*np.clip(np.cos(ph),0,1)**2.2*np.clip((q-.97)/.12,0,1); B.append(np.stack([np.cos(ph)*q*.98*dep,np.sin(ph)*q*.79,np.full_like(ph,z)-.05*(dep-1)],-1))
    B=np.array(B); o=grid('bibir',B[...,0],B[...,1],B[...,2],kn); o.matrix_world=M
    # gulungan pelan, pensel, pembaris
    pg=mat('pg','#ffffff',.7)
    for i,(x,y,rz,z) in enumerate(((3.3,1.2,.35,.17),(3.55,1.55,.28,.17),(3.45,1.36,.32,.45))): larik('gul',[(.09,-1.5),(.16,-1.5),(.17,-1.48),(.17,1.48),(.16,1.5),(.09,1.5)],pg if i%2 else bir,(x,y,z),(0,math.radians(90),rz),n=48)
    pensel((1.9,-1.45,.1),2.0,(.0,math.radians(90),.42),'#f27a2a'); pr=kotak('pembaris',(3.0,.36,.03),mat('pb','#cfe6ff',.08,lut=.55),(-1.7,-1.55,.09),(0,0,-.18),.01)
    for i in range(29): k=kotak('t',(.012,.16 if i%5==0 else .09,.004),mat('tk','#1d4d86',.6),b=0); k.matrix_world=Matrix.Translation((-1.7,-1.55,.108))@Matrix.Rotation(-.18,4,'Z')@Matrix.Translation((-1.4+i*.1,.1-(.02 if i%5==0 else -.015),0))
    dunia('#ffffff','#dfeaf7',.75); cahaya('AREA',(-5,-4,7),(0,0,.4),620,3.5,'#fff4e2'); cahaya('AREA',(6,-2,4),(0,0,.5),240,4,'#dcecff'); cahaya('AREA',(0,5,6),(0,0,.5),260,5)
    return dict(l=dict(lok=(.1,-8.6,4.4),ke=(.15,.25,1.35),lensa=48,fokus=(.4,-.2,.7),f=3.2),p=dict(lok=(.2,-10.5,5.4),ke=(.2,.3,1.95),lensa=52,fokus=(.4,-.2,.7),f=3.2))
def pensel(lok,p,rot,w,r=.055):
    M=Matrix.Translation(lok)@Euler(rot).to_matrix().to_4x4(); A=[(mat('pw',w,.3,salut=.8),r,p*.8,0,None,6),(mat('pl','#d8dee6',.25,1),r*1.04,p*.06,p*.43,None,32),(mat('pd','#f08c98',.6),r*.98,p*.05,p*.485,None,32),(mat('pk','#e8c69a',.7),r*.16,p*.12,-p*.46,r*.98,32),(mat('pa','#3a3f4a',.4),.0005,p*.02,-p*.53,r*.17,24)]
    for m,q,h,z,q2,n in A: o=silinder('ps',q,h,m,n=n,b=.004 if q2 is None else 0,r2=q2); o.matrix_world=M@Matrix.Translation((0,0,z))

def bola(s):
    # padang: helaian rumput sebenar
    rs=np.random.default_rng(5); 
    def rumput(nb,x0,x1,y0,y1,t,nama,lb):
        px=rs.uniform(x0,x1,nb); py=y0+(y1-y0)*rs.random(nb)**1.35; a=rs.uniform(0,6.283,nb); hh=t*rs.uniform(.6,1.15,nb); jl=(np.floor((px+40)/2.6)%2); cd=np.where(jl>0,.25,-.35)+rs.normal(0,.35,nb); dx=np.cos(a);dy=np.sin(a); lx,ly=rs.normal(0,.3,nb)*hh+0,cd*hh; b=lb*rs.uniform(.7,1.2,nb); V=np.zeros((nb,5,3)); V[:,0]=np.stack([px-dx*b,py-dy*b,0*px],-1);V[:,1]=np.stack([px+dx*b,py+dy*b,0*px],-1); V[:,2]=np.stack([px+dx*b*.75+lx*.4,py+dy*b*.75+ly*.4,hh*.55],-1);V[:,3]=np.stack([px-dx*b*.75+lx*.4,py-dy*b*.75+ly*.4,hh*.55],-1);V[:,4]=np.stack([px+lx,py+ly,hh*.95],-1)
        i=np.arange(nb)[:,None]*5; f=np.concatenate([i+np.array([[0,1,2]]),i+np.array([[0,2,3]]),i+np.array([[3,2,4]])]); g1=np.array(lin('#3f9a35')[:3]);g2=np.array(lin('#8fd04a')[:3]);g3=np.array(lin('#63b83c')[:3]); k=rs.random(nb)[:,None]; W=np.where(jl[:,None]>0,g3*(1-k)+g2*k,g1*(1-k)+g3*k); put=((np.abs(py-2.6)<.13)|((np.abs(px+1.9+(py-2.6)*.0)<.13)&(py>2.6)&(py<2.6))); W=np.where(put[:,None],np.array([[.95,.95,.95]]),W); WW=np.repeat(W[:,None],5,1); WW[:,:2]*=.45; me=jaring(nama,V.reshape(-1,3),f); warna(me,WW.reshape(-1,3)); m=mat(nama,'#ffffff',.55); atribut(m); nod(m)[2].inputs['Subsurface Weight'].default_value=0; obj(nama,me,m)
    rumput(420000,-5.5,5.5,-5.2,4.5,.17,'r1',.009); rumput(330000,-20,20,4.4,26,.2,'r2',.02)
    lantai(mat('tnh','#3c7a2c',.95),70,-.005)
    bolasepak((.55,-.35,.80),.80,(.45,.3,.4))
    # gol
    pt=mat('tg','#ffffff',.25,salut=.6); G=9.0; w,t,dl=3.9,2.5,1.5
    tiub('gol',[(-w,G,0),(-w,G,t-.12),(-w+.01,G,t-.06),(-w+.12,G,t),(0,G,t),(w-.12,G,t),(w-.01,G,t-.06),(w,G,t-.12),(w,G,0)],.075,pt)
    jr=mat('jr','#f4f8fc',.7)
    def net(a,b,c,d,nu,nv):
        a,b,c,d=map(Vector,(a,b,c,d)); q=lambda u,v:(a.lerp(b,u)).lerp(d.lerp(c,u),v)+Vector((0,.28*math.sin(math.pi*u)*math.sin(math.pi*v),-.1*math.sin(math.pi*v)*math.sin(math.pi*u)))
        for i in range(nu+1): tiub('n',[q(i/nu,j/12) for j in range(13)],.011,jr)
        for j in range(nv+1): tiub('n',[q(i/20,j/nv) for i in range(21)],.011,jr)
    net((-w,G+dl,0),(w,G+dl,0),(w,G+.5,t),(-w,G+.5,t),34,14); net((-w,G,t),(w,G,t),(w,G+.5,t),(-w,G+.5,t),34,3); net((-w,G,0),(-w,G+dl,0),(-w,G+.5,t),(-w,G,t),7,13); net((w,G,0),(w,G+dl,0),(w,G+.5,t),(w,G,t),7,13)
    # stadium
    r=R(8); C=[mat('o%d'%i,c,.6) for i,c in enumerate(('#e8473a','#2f7fd6','#ffc93c','#ffffff','#44b98a','#ff8a3c'))]; ov=D.meshes.new('ov'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.33); bm.to_mesh(ov); bm.free(); ov.polygons.foreach_set('use_smooth',[True]*len(ov.polygons)); mv=[ov.copy() for _ in C]; [a.materials.append(c) for a,c in zip(mv,C)]; ts=mat('ts','#dfe8f2',.7); ik=mat('ik','#2f7fd6',.4)
    kotak('ik',(110,.4,1.3),ik,(0,29,.65),b=.02)
    for row in range(14):
        y=30.5+row*1.15; z=1.5+row*.72; kotak('ts',(120,1.15,.7),ts,(0,y,z-.4),b=0)
        for i in range(130):
            if r.random()<.88: obj('pp',mv[r.randrange(6)],None,(-52+i*.8+r.random()*.2,y,z+.32))
    for x in(-21,21):
        silinder('tl',.28,17,mat('tl','#c3cfdd',.3,1),(x,28,8.5),n=24,b=0); kotak('lp',(5,.5,2.6),mat('lp','#aebccd',.4,.5),(x,27.8,17.6),(.25,0,0),.08)
        for i in range(5):
            for j in range(3): sfera('ll',.4,mat('ll','#ffffff',.3,emisi='#fff7dc',ek=6),(x-2+i,27.4,16.8+j*.8),(1,.3,.9),n=12)
    langit('#3b8fe0','#dff0fd',1.0); cahaya('SUN',(-14,-10,17),(0,0,0),4.4,.02,'#fff2da'); cahaya('AREA',(4,-5,4),(.5,-.3,.8),160,3)
    return dict(l=dict(lok=(-.1,-6.6,1.15),ke=(-.1,0,1.72),lensa=38,fokus=(.55,-.95,.8),f=2.6),p=dict(lok=(.35,-7.4,1.2),ke=(.35,0,2.35),lensa=40,fokus=(.55,-.95,.8),f=2.6))
def bolasepak(lok,r,rot):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); V=[v.co.copy() for v in bm.verts]; F=[[v.index for v in f.verts] for f in bm.faces]; E=[(e.verts[0].index,e.verts[1].index) for e in bm.edges]; bm.free(); M=Matrix.Translation(lok)@Euler(rot).to_matrix().to_4x4(); P=[]
    for i,v in enumerate(V):
        t=[(V[i]*2+V[b if a==i else a])/3 for a,b in E if i in(a,b)]; ax=v.normalized(); u=(t[0]-ax*t[0].dot(ax)).normalized(); w=ax.cross(u); t.sort(key=lambda p:math.atan2(p.dot(w),p.dot(u))); P.append((t,1))
    for a,b,c in F:
        t=[]
        for x,y in((a,b),(b,c),(c,a)): t+=[(V[x]*2+V[y])/3,(V[x]+V[y]*2)/3]
        P.append((t,0))
    pt=mat('kp','#fbfcff',.3,salut=.5); ht=mat('kh','#1f2a3d',.3,salut=.5); jg=mat('kj','#f27a2a',.3,salut=.5); bising(pt,140,.12); bising(ht,140,.12)
    for t,g in P:
        c=sum(t,Vector())/len(t); n=12; v=[c.normalized()]; f=[]; m=len(t)
        T=[c+(p-c)*.972 for p in t]; Rg=[]
        for k in range(1,n+1):
            a=[]
            for j in range(m):
                for q in range(n): e=T[j].lerp(T[(j+1)%m],q/n); p=c.lerp(e,k/n); tb=1-.035*max(0,(k/n-.8)/.2)**2.2; a.append(len(v)); v.append(p.normalized()*tb)
            Rg.append(a)
        L=m*n
        for j in range(L): f.append((0,Rg[0][j],Rg[0][(j+1)%L]))
        for k in range(n-1):
            for j in range(L): f.append((Rg[k][j],Rg[k+1][j],Rg[k+1][(j+1)%L],Rg[k][(j+1)%L]))
        o=licin(obj('panel',dari('panel',v,f),ht if g else pt),0); o.matrix_world=M@Matrix.Scale(r,4)
    o=sfera('teras',.955*r,mat('ts','#3a4252',.8)); o.matrix_world=M@o.matrix_world

def angkasa(s):
    dunia('#6fa8f2','#ffe9dc',1.0,'#cfe0ff'); pt=mat('pt','#ffffff',.22,salut=1); mr=mat('mr','#f0502f',.22,salut=1); bir=mat('bir','#2f7fd6',.2,salut=1); kn=mat('kn','#ffb52e',.25,salut=.8); lg=mat('lg','#dfe5ee',.18,1); kc=mat('kc','#8fd8ff',.03,0,1)
    M=Matrix.Translation((.2,0,2.25))@Matrix.Rotation(.42,4,'Y')@Matrix.Rotation(-.12,4,'X')
    def P(o,x=None): o.matrix_world=M@(x or Matrix.Identity(4))@o.matrix_basis; return o
    P(larik('badan',[(.36,-1.0),(.46,-.82),(.56,-.45),(.6,0),(.57,.4),(.49,.74)],pt)); P(larik('muncung',[(.492,.74),(.41,1.0),(.29,1.25),(.14,1.45),(.05,1.52),(0,1.535)],mr)); P(torus('gel',.49,.03,lg,(0,0,.74))); P(larik('bk',[(.572,-.36),(.59,-.35),(.605,-.2),(.605,-.12),(.585,-.1)],bir)); P(larik('ekz',[(.2,-.98),(.3,-1.0),(.36,-1.22),(.33,-1.23),(.25,-1.05)],lg)); P(torus('tk',.23,.055,lg,(0,-.575,.26),(math.radians(90),0,0))); P(sfera('kc',.215,kc,(0,-.555,.26),(1,.35,1)))
    P(torus('tk2',.12,.03,lg,(0,-.60,-.24),(math.radians(86),0,0),k=16)); P(sfera('kc2',.11,kc,(0,-.59,-.24),(1,.35,1),n=24))
    for i in range(4):
        a=i*math.pi/2+.78; o=ekstrud('sirip',[(0,.22),(.1,.12),(.42,-.38),(.5,-.8),(.42,-.84),(.2,-.62),(0,-.5)],.09,mr,b=.035,seg=5); P(o,Matrix.Rotation(a,4,'Z')@Matrix.Translation((.5,0,-.42))@Matrix.Rotation(math.pi/2,4,'X'))
    for q,t,w,e in((.24,1.35,'#ff6a10',1.5),(.17,1.0,'#ffb01e',2.2),(.10,.65,'#fff0a8',3)): P(larik('api',[(0,-1.12-t),(q*.35,-1.12-t*.72),(q*.85,-1.12-t*.4),(q,-1.12-t*.16),(q*.8,-1.1)],mat('api',w,.5,emisi=w,ek=e)))
    # awan pelancaran
    aw=mat('aw','#ffffff',.85,sss=.25); r=R(6); me=D.meshes.new('gb'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1); bm.to_mesh(me); bm.free(); me.materials.append(aw); [setattr(p,'use_smooth',True) for p in me.polygons]
    def awan(x,y,z,k,n=26,lx=2.2):
        for i in range(n): u=r.gauss(0,.42); q=k*(.75-abs(u)*.45)*(.55+.6*r.random()); obj('a',me,None,(x+u*k*lx,y+r.uniform(-.5,.5)*k,z+abs(r.gauss(0,.22))*k*(1-abs(u))),(0,0,0),(max(.12*k,q),)*3)
    for x,y,z,k in((-1.1,.3,-.5,1.0),(-3.2,1,-.65,1.25),(1.3,1.2,-.75,1.15),(3.5,.7,-.7,1.3),(5.8,1.8,-.7,1.5),(-5.8,1.6,-.6,1.5),(0,-1.0,-1.05,1.1),(-2.6,-1.1,-1.15,1.0),(2.9,-1.0,-1.1,1.05)): awan(x,y,z,k,36)
    awan(-3.9,5,4.3,.62,18); awan(5.4,6,3.4,.7,18); awan(-7.4,7,2.7,.8,18)
    def planet(x,y,z,q,C,cincin=None,k=5):
        m=mat('pl',C[0],.38,salut=.6); N,L,b=nod(m); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(.3,.35,0); w=N.new('ShaderNodeTexWave'); w.bands_direction='Z'; w.inputs['Scale'].default_value=k/6; w.inputs['Distortion'].default_value=2.2; w.inputs['Detail'].default_value=3; rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].color=lin(C[0]); e[1].color=lin(C[2]); e.new(.5).color=lin(C[1]); L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],w.inputs['Vector']); L.new(w.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color']); sfera('pl',q,m,(x,y,z))
        if cincin: 
            for a,c in((1.45,cincin[0]),(1.65,cincin[1]),(1.86,cincin[0])): torus('cn',q*a,q*.085,mat('cn',c,.35,salut=.5),(x,y,z),(.42,.34,0),n=160,sk=(1,1,.22))
    planet(3.55,3,4.55,.92,('#ff9d5c','#ffc793','#ffe5c8'),('#8fb8f0','#d9e8ff')); planet(-3.7,3.4,3.35,.5,('#3bb8b0','#7fdcd2','#c8f4ec')); planet(-2.0,5,6.0,.3,('#a48cf0','#c9b8ff','#ebe3ff')); planet(1.55,5,6.3,.2,('#ff8fb0','#ffc0d2','#ffe3ec'))
    bt=mat('bt','#ffd65a',.25,salut=1,emisi='#ffcf4a',ek=.25)
    for i in range(16):
        q=.07+r.random()*.09; T=[((q if k%2==0 else q*.48)*math.cos(math.pi/2+k*math.pi/5),(q if k%2==0 else q*.48)*math.sin(math.pi/2+k*math.pi/5)) for k in range(10)]; ekstrud('bt',T,q*.5,bt,(r.uniform(-6,6),r.uniform(2,4),r.uniform(2.3,6.6)),(math.radians(90)+r.uniform(-.3,.3),r.uniform(-.5,.5),r.uniform(-.4,.4)),b=q*.12)
    cahaya('AREA',(-6,-6,8),(0,0,2),900,4,'#fff1dc'); cahaya('AREA',(6,-3,3),(0,0,2),320,5,'#cfe0ff'); cahaya('SUN',(-5,-6,9),(0,0,0),1.6,.1,'#fff4e4')
    return dict(l=dict(lok=(0,-10.5,2.3),ke=(0,0,2.55),lensa=46),p=dict(lok=(.1,-12.2,2.4),ke=(.1,0,2.7),lensa=50))

def geo(s):
    r=R(12); C=[(mat('p0','#fbfcfe',.42),60),(mat('p1','#e6edf6',.42),16),(mat('n1','#2a62ab',.3,salut=.6),7),(mat('j1','#f5803a',.3,salut=.6),5),(mat('t1','#2fb3a6',.3,salut=.6),4),(mat('l1','#d5dbe4',.22,1),4)]; rad=.62; T=[(rad*.975*math.cos(math.pi/3*i+math.pi/6),rad*.975*math.sin(math.pi/3*i+math.pi/6)) for i in range(6)]; M=[]
    for m,_ in C: o=ekstrud('hx',T,2,m,b=.045,seg=4); M.append(o)
    ber=[w for _,w in C]; dx=rad*math.sqrt(3); dy=rad*1.5
    for j in range(-9,10):
        for i in range(-13,14):
            x=(i+(j%2)*.5)*dx; y=j*dy; k=r.choices(range(6),ber)[0]; d=(x*.55-y*.9); 
            if abs(d)<2.4 and k>1 and r.random()<.75: k=0
            z=.10*r.random()+.35*max(0,(abs(d)-2.0)/4)*r.random()+.0*(k>1); o=D.objects.new('h',M[k].data); bpy.context.scene.collection.objects.link(o); o.location=(x,y,z-1); 
            for md in M[k].modifiers: q=o.modifiers.new(md.name,md.type); [setattr(q,a,getattr(md,a)) for a in(('width','segments','limit_method','angle_limit') if md.type=='BEVEL' else ('keep_sharp',))]
    for o in M: D.objects.remove(o)
    dunia('#ffffff','#e4ecf6',.62); cahaya('AREA',(-9,5,5.2),(0,0,0),1500,2.2,'#fff3e2'); cahaya('AREA',(8,-6,7),(0,0,0),330,6,'#dbe8ff')
    return dict(l=dict(lok=(0,-2.4,12.5),ke=(0,.1,0),lensa=40),p=dict(lok=(0,-2.4,13.6),ke=(0,.1,0),lensa=34))

# ---------------- KERJA ----------------
def korporat(s):
    m0=mat('b0','#ffffff',.5); lantai(m0,60,-2.2)
    C=[('#ffffff',.35),('#dcebfb',.3),('#8fc0f2',.28),('#3f86d8',.26),('#1f5fb4',.24),('#7db4ee',.28),('#eaf3fd',.3)]
    def helai(i,w,ks,y0,arah,z0):
        n=260; x=np.linspace(-11,11,n); v=np.linspace(0,1,70); X,V=np.meshgrid(x,v); tepi=y0+.75*np.sin(X*.42+i*.55)+.3*np.sin(X*.9+i*1.1+1); Y=tepi-arah*V*7.5; Z=z0+.16*np.sin(X*.42+i*.7+.6)*np.exp(-V*2)+.10*np.sin(X*.75+V*2.2+i)-V*.35; m=mat('h%d'%i,w,ks,salut=.5); b=nod(m)[2]; b.inputs['Sheen Weight'].default_value=.25; o=grid('h%d'%i,X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.035
    for i,(w,k) in enumerate(C[:5]): helai(i,w,k,-1.25-i*.66,1,-1.6+i*.72)
    for i,(w,k) in enumerate((C[1],C[2],C[3])): helai(i+7,w,k,4.0+i*.5,-1,-1.6+i*.72)
    dunia('#ffffff','#e9f1fb',.72); cahaya('AREA',(-7,4,8),(0,0,0),1050,3,'#fff8ee'); cahaya('AREA',(8,-5,6),(0,0,0),320,5,'#dbe9ff')
    return dict(l=dict(lok=(0,0,14),ke=(0,.001,0),lensa=47),p=dict(lok=(0,0,15.5),ke=(0,.001,0),lensa=49))
def marmar(w='#fbfaf7',urat='#c9b78f'):
    m=mat('marmar',w,.12,salut=.6); N,L,b=nod(m); tc=N.new('ShaderNodeTexCoord'); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=.5; n1.inputs['Detail'].default_value=9; mx=N.new('ShaderNodeVectorMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=(2.6,2.6,2.6); n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=.42; n2.inputs['Detail'].default_value=7; L.new(tc.outputs['Object'],n1.inputs['Vector']); L.new(n1.outputs['Color'],mx.inputs[0]); L.new(tc.outputs['Object'],mx.inputs[2]); L.new(mx.outputs[0],n2.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.40; e[0].color=lin(w); e[1].position=.60; e[1].color=lin(w); e.new(.485).color=lin('#efebe2'); e.new(.5).color=lin(urat); e.new(.515).color=lin('#f1ede5'); L.new(n2.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); return m
def penmewah(M,w='#1f3f73',buka=True):
    bd=mat('pn',w,.12,salut=1); em=mat('em','#e8b84c',.16,1); gl=mat('gl','#22304a',.2,salut=1); P=lambda o:setattr(o,'matrix_world',M@o.matrix_basis)
    P(larik('p1',[(0,2.0),(.075,2.0),(.10,1.94),(.125,1.7),(.142,1.1),(.148,.3),(.146,.0)],bd)); P(larik('p2',[(.146,.02),(.158,.01),(.158,-.05),(.146,-.06)],em)); P(larik('p3',[(.146,-.06),(.142,-.4),(.13,-.75)],bd)); P(larik('p4',[(.13,-.75),(.14,-.76),(.14,-.81),(.125,-.82)],em)); P(larik('p5',[(.122,-.82),(.108,-1.0),(.095,-1.25),(.1,-1.29),(.08,-1.31)],gl)); P(larik('p0',[(0,2.05),(.05,2.05),(.08,2.02),(.08,1.98)],em))
    v=[];f=[];n=14
    for i in range(n+1):
        t=i/n; w_=.098*(1-t)**.7*(1+.25*math.sin(math.pi*min(1,t*1.6))) if t<1 else .004
        for j in range(9): a=(j/8-.5)*2; v.append((a*w_,-.055*math.cos(a*1.25)-.02*(1-t),-1.28-t*.42))
    for i in range(n):
        for j in range(8): k=i*9+j; f.append((k,k+1,k+10,k+9))
    o=licin(obj('nib',dari('nib',v,f),em),0); P(o); o.modifiers.new('s','SOLIDIFY').thickness=.012; P(silinder('lb',.014,.02,gl,(0,-.077,-1.45),(math.pi/2,0,0),n=20,b=0))
def rasmi(s):
    lantai(marmar()); navy=mat('nv','#25497f',.55); bising(navy,120,.35); em=mat('em','#e8b84c',.16,1); hl=mat('hl','#fffdf6',.7)
    # buku nota kulit
    M=Matrix.Translation((2.75,-.25,.0))@Matrix.Rotation(-.22,4,'Z')
    def P(o): o.matrix_world=M@o.matrix_basis
    P(ekstrud('b1',bulatsudut(2.5,3.4,.14),.05,navy,(0,0,.03),b=.018)); P(kotak('hal',(2.36,3.26,.34),hl,(.02,0,.22),b=.015)); P(ekstrud('b2',bulatsudut(2.5,3.4,.14),.05,navy,(0,0,.42),b=.018)); P(tiub('em1',[(x*.86,y*.9,.448) for x,y in bulatsudut(2.5,3.4,.14)],.011,em,True)); P(kotak('pita',(.1,3.42,.012),em,(.82,0,.452),b=.003))
    L=[(.28*math.cos(a)*(1 if k%2==0 else .5),.28*math.sin(a)*(1 if k%2==0 else .5)) for k,a in enumerate(np.linspace(0,2*math.pi,17)[:-1])]; P(ekstrud('bt',L,.02,em,(-.15,.1,.455),b=.004))
    # pen atas kertas
    M2=Matrix.Translation((-.7,-.95,.15))@Matrix.Rotation(.62,4,'Z')@Matrix.Rotation(math.radians(90),4,'Y')@Matrix.Rotation(math.radians(-90),4,'Z'); penmewah(M2)
    kt=mat('kt','#fffefa',.7); bising(kt,220,.12); o=kotak('kertas',(3.6,2.6,.012),kt,(-1.7,-.5,.008),(0,0,.12),b=.004); o=tiub('bk',[(x,y,.0) for x,y in bulatsudut(3.25,2.25,.02,3)],.009,em,True); o.matrix_world=Matrix.Translation((-1.7,-.5,.016))@Matrix.Rotation(.12,4,'Z')
    # cap lilin & botol dakwat
    lil=mat('lil','#a8283a',.28,salut=.7); n=120; a=np.linspace(0,2*math.pi,n,endpoint=False); T=[((.34+.022*math.sin(5*t+1)+.014*math.sin(9*t))*math.cos(t),(.34+.022*math.sin(5*t+1)+.014*math.sin(9*t))*math.sin(t)) for t in a]; ekstrud('cl',T,.085,lil,(-2.85,-1.25,.06),b=.035,seg=5); torus('cl2',.235,.018,lil,(-2.85,-1.25,.10)); ekstrud('cl3',[(x*.62,y*.62) for x,y in L],.03,lil,(-2.85,-1.25,.105),b=.008)
    kc=mat('kaca','#dcecff',.02,lut=.92,ior=1.45); larik('btl',[(0,0),(.42,0),(.47,.05),(.47,.5),(.42,.6),(.22,.66),(.22,.76),(.17,.76),(.17,.64),(.38,.56),(.42,.48),(.42,.07),(0,.05)],kc,(.55,1.25,0)); larik('dkt',[(0,.055),(.41,.075),(.412,.36),(0,.36)],mat('dk','#1d3f80',.05,salut=1),(.55,1.25,0)); larik('ttp',[(0,.74),(.25,.74),(.26,.76),(.26,1.0),(.24,1.03),(0,1.03)],em,(.55,1.25,0))
    dunia('#ffffff','#f1ebe0',.7); cahaya('AREA',(-5,3.5,6),(0,0,0),620,2.6,'#fff2dc'); cahaya('AREA',(5,-4,5),(0,0,0),230,4,'#e4edff')
    return dict(l=dict(lok=(.1,-6.6,5.9),ke=(.1,.95,0),lensa=46,fokus=(0,-.6,.2),f=4),p=dict(lok=(-.1,-8.4,7.9),ke=(-.1,1.75,0),lensa=43,fokus=(0,-.6,.2),f=4))
def minit(s):
    siklorama('#e2f2ef',.5,7.5); ky=mat('ky','#e9b87c',.45,salut=.3); N,L,b=nod(ky); w=N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=1.1; w.inputs['Distortion'].default_value=9; w.inputs['Detail'].default_value=4; w.inputs['Detail Scale'].default_value=.7; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(4,.35,1); rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=lin('#dda566'); rp.color_ramp.elements[1].color=lin('#f1cb98'); L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],w.inputs['Vector']); L.new(w.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color'])
    kt=mat('kt','#ffffff',.7); hj=mat('hj','#1f9488',.28,salut=.7); lg=mat('lg','#dbe2ea',.18,1); kl=mat('kl','#c6dedb',.6); jg=mat('jg','#f59a3c',.3,salut=.6); gp=mat('gp','#34495a',.5)
    M=Matrix.Translation((-.55,.55,1.52))@Matrix.Rotation(.16,4,'Z')@Matrix.Rotation(math.radians(72),4,'X')
    def P(o): o.matrix_world=M@o.matrix_basis; return o
    P(ekstrud('pp',bulatsudut(2.3,3.1,.16),.07,ky,b=.025)); P(ekstrud('kr',bulatsudut(2.02,2.72,.03),.02,kt,(0,-.1,.05),b=.004)); P(ekstrud('kr2',bulatsudut(2.02,2.72,.03),.012,kt,(.03,-.12,.07),(0,0,-.012),b=.004)); P(ekstrud('kp',bulatsudut(.95,.3,.08),.12,lg,(0,1.4,.11),b=.03)); P(larik('kp2',[(.0,.0),(.17,.0),(.19,.03),(.17,.08),(.1,.1),(0,.1)],lg,(0,1.55,.1)));
    P(ekstrud('tj',bulatsudut(1.1,.15,.07),.02,hj,(-.32,.93,.085),b=.006))
    for i in range(5):
        y=.55-i*.4; P(ekstrud('kb',bulatsudut(.24,.24,.055),.03,hj if i<3 else kl,(-.76,y,.09),b=.008)); P(ekstrud('bg',bulatsudut((1.25,1.0,1.15,.85,1.05)[i],.085,.042),.018,kl,(-.5+(1.25,1.0,1.15,.85,1.05)[i]/2,y,.085),b=.005))
        if i<3: P(tiub('tk',[(-.82,y,.115),(-.775,y-.05,.12),(-.69,y+.055,.12)],.017,kt))
    # jam meja
    J=Matrix.Translation((1.75,.35,.92))@Matrix.Rotation(-.28,4,'Z')@Matrix.Rotation(math.radians(90),4,'X')
    def Q(o): o.matrix_world=J@o.matrix_basis; return o
    Q(larik('jb',[(0,-.28),(.7,-.28),(.8,-.2),(.84,0),(.84,.12),(.8,.18),(.74,.18),(.72,.1),(0,.1)],hj)); Q(larik('jm',[(0,.105),(.725,.105)],kt))
    for i in range(12): a=i*math.pi/6; o=kotak('jt',(.035 if i%3 else .05,.1 if i%3 else .15,.02),gp,b=.006); o.matrix_world=J@Matrix.Rotation(a,4,'Z')@Matrix.Translation((0,.6,.115))
    for a,p,t,c in((-math.pi/3*1.02,.36,.05,gp),(math.pi/3*.98,.52,.035,gp),(math.pi*.86,.55,.014,jg)): o=ekstrud('jr',bulatsudut(t,p,t*.45),.02,c,b=.005); o.matrix_world=J@Matrix.Rotation(a,4,'Z')@Matrix.Translation((0,p/2-.05,.14))
    Q(silinder('jp',.05,.08,jg,(0,0,.15),n=32,b=.01))
    for x in(-.42,.42): silinder('jk',.05,.3,lg,(1.75+x*.96,.35-x*.28*0,.11),(0,-x*.9,0),n=24,b=.01)
    for x in(-.38,.38): Q(sfera('lc',.23,hj,(x,.84,0),(1,.75,.85),rot=(0,0,-x)))
    Q(tiub('hd',[(-.2,1.0,0),(0,1.12,0),(.2,1.0,0)],.03,lg))
    # nota lekat, pen, cawan klip
    for i,(x,y,rz,c) in enumerate(((-2.75,-.35,.25,'#ffd66b'),(-2.6,-.22,-.05,'#8fdccf'),(3.1,-.45,-.2,'#ffd66b'))):
        n=24; U,V=np.meshgrid(np.linspace(-.5,.5,n),np.linspace(-.5,.5,n)); Z=.05+i*.025+.22*np.clip((V*-1+U-.35),0,1)**2; o=grid('nl',U*.95,V*.95,Z,mat('nl',c,.7)); o.location=(x,y,0); o.rotation_euler=(0,0,rz); o.modifiers.new('s','SOLIDIFY').thickness=.03
    pensel((.55,-.95,.07),2.3,(0,math.radians(90),.16),'#1f9488',.07); 
    dunia('#ffffff','#dcefeb',.72); cahaya('AREA',(-5,-5,7),(0,0,1),640,3.2,'#fff4e2'); cahaya('AREA',(6,-3,4),(0,0,1),230,4,'#dff3ff'); cahaya('AREA',(0,4,7),(0,0,1),220,5)
    return dict(l=dict(lok=(.15,-9.2,3.1),ke=(.15,.2,1.85),lensa=48,fokus=(-.3,0,1.2),f=3.2),p=dict(lok=(.25,-10.2,3.5),ke=(.25,.2,2.6),lensa=47,fokus=(-.3,0,1.2),f=3.2))
def laporan(s):
    siklorama('#eaf0fb',.42,8); C=['#3f7fe0','#36b7a8','#f6ae3e','#7d6be0','#3f7fe0','#36b7a8','#ff7f56']; H=[.75,1.15,.95,1.55,1.35,2.05,2.55]; pt=mat('pt','#ffffff',.35,salut=.4)
    ekstrud('tapak',bulatsudut(6.2,1.7,.3),.14,pt,(-.1,.4,.07),b=.05,seg=5)
    for i,(c,h) in enumerate(zip(C,H)):
        m=mat('bar%d'%i,c,.18,salut=1); x=-2.55+i*.82; ekstrud('bar',bulatsudut(.56,.56,.12),h,m,(x,.4,.14+h/2),b=.06,seg=6)
    T=[(-2.55+i*.82,.4,.14+H[i]+.42+(.0 if i<6 else .1)) for i in range(7)]; mg=mat('mg','#ff6a3c',.2,salut=1); tiub('garis',T,.05,mg)
    for p in T[:-1]: sfera('tt',.11,pt,p,n=24); torus('ttc',.1,.03,mg,p,(math.radians(90),0,0),n=48,k=12)
    a=Vector(T[-1])-Vector(T[-2]); th=math.atan2(a.z,a.x); o=ekstrud('anak',[(-.2,-.26),(.32,0),(-.2,.26),(-.1,0)],.16,mg,b=.04); o.matrix_world=Matrix.Translation(T[-1])@Matrix.Rotation(-th,4,'Y')@Matrix.Rotation(math.pi/2,4,'X')
    # donat
    def donat(cx,cy,cz,q,rot,B):
        a0=0
        for k,(v,c) in enumerate(B):
            n=max(8,int(v*90)); a1=a0+v*2*math.pi; g=.035; t=np.linspace(a0+g,a1-g,n); r1,r0=q,q*.55; P=[(r1*math.cos(x),r1*math.sin(x)) for x in t]+[(r0*math.cos(x),r0*math.sin(x)) for x in t[::-1]]; o=ekstrud('dn',P,.3,mat('dn%d'%k,c,.18,salut=1),b=.05,seg=5); o.matrix_world=Matrix.Translation((cx,cy,cz))@Euler(rot).to_matrix().to_4x4()@Matrix.Translation((0,0,.12 if k==0 else 0)); a0=a1
    donat(3.75,-.1,.17,.95,(0,0,.6),((.42,'#3f7fe0'),(.26,'#36b7a8'),(.19,'#f6ae3e'),(.13,'#7d6be0')))
    # duit syiling & kanta
    em=mat('em','#f3c04f',.18,1)
    for i in range(6): silinder('dt',.36,.085,em,(-3.75+.03*math.sin(i*3),-.15+.03*math.cos(i*2),.045+i*.09),n=64,b=.02); torus('dt2',.3,.014,em,(-3.75+.03*math.sin(i*3),-.15+.03*math.cos(i*2),.09+i*.09),n=64,k=10)
    for i in range(3): silinder('dt',.36,.085,em,(-4.45+.02*math.sin(i*3),.35,.045+i*.09),n=64,b=.02)
    dunia('#ffffff','#e2eaf8',.72); cahaya('AREA',(-5,-5,7),(0,0,1),640,3.2,'#fff5e6'); cahaya('AREA',(6,-3,4),(0,0,1),260,4,'#dfe9ff'); cahaya('AREA',(0,4,7),(0,0,1),240,5)
    return dict(l=dict(lok=(-.1,-9.6,3.5),ke=(-.1,.2,1.75),lensa=45,fokus=(0,0,1),f=4),p=dict(lok=(.1,-12.6,4.4),ke=(.1,.2,2.75),lensa=47,fokus=(0,0,1),f=4))
def pejabat(s):
    from PIL import Image,ImageDraw
    im=Image.new('RGB',(1600,1000),'#f4f8ff'); d=ImageDraw.Draw(im); d.rectangle((0,0,1600,84),fill='#2f6fd0'); d.rounded_rectangle((40,24,340,60),18,fill='#8fb8f2'); d.rectangle((0,84,250,1000),fill='#e4edfb')
    for i in range(6): d.rounded_rectangle((36,140+i*84,214,176+i*84),14,fill='#2f6fd0' if i==0 else '#c6d8f3')
    for i,c in enumerate(('#3f7fe0','#36b7a8','#f6ae3e')): d.rounded_rectangle((300+i*425,130,690+i*425,290),24,fill='#ffffff'); d.rounded_rectangle((330+i*425,160,480+i*425,186),12,fill='#d5e1f3'); d.rounded_rectangle((330+i*425,212,600+i*425,256),16,fill=c)
    d.rounded_rectangle((300,330,1115,940),24,fill='#ffffff'); hb=[180,260,220,340,300,420,480]
    for i,h in enumerate(hb): d.rounded_rectangle((350+i*106,900-h,420+i*106,900),14,fill=('#3f7fe0','#36b7a8')[i%2])
    d.rounded_rectangle((1150,330,1540,940),24,fill='#ffffff'); d.pieslice((1205,390,1485,670),-90,120,fill='#3f7fe0'); d.pieslice((1205,390,1485,670),120,200,fill='#f6ae3e'); d.pieslice((1205,390,1485,670),200,270,fill='#36b7a8'); d.ellipse((1275,460,1415,600),fill='#ffffff')
    for i in range(4): d.rounded_rectangle((1200,720+i*50,1490-i*40,742+i*50),10,fill='#d5e1f3')
    f=SINI+'/skrin.png'; im.save(f)
    ky=mat('meja','#e0b483',.4,salut=.25); N,L,b=nod(ky); w=N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=1.4; w.inputs['Detail'].default_value=9; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5,9,1); rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=lin('#cf9a62'); rp.color_ramp.elements[1].color=lin('#f0cda0'); rp.color_ramp.elements[0].position=.3; rp.color_ramp.elements[1].position=.72; L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],w.inputs['Vector']); L.new(w.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color'])
    kotak('meja',(26,6.4,.25),ky,(0,-.3,-.125),b=.03); 
    ddg=mat('ddg','#eef3f7',.85); obj('dd',dari('dd',[(-30,9,-6),(30,9,-6),(30,9,20),(-30,9,20)],[(0,1,2,3)]),ddg)
    # tingkap
    tk=mat('tk','#ffffff',.5,emisi='#dff1ff',ek=1.5); bg=mat('bg','#ffffff',.4)
    for x in(-3.6,3.6): kotak('tk',(5.4,.05,7.4),tk,(x,8.9,4.6),b=0); [kotak('bk',(.22,.25,7.8),bg,(x+q,8.8,4.6),b=0) for q in(-2.75,0,2.75)]; [kotak('bk',(5.7,.25,.22),bg,(x,8.79,4.6+q),b=0) for q in(-3.8,.6,3.8)]
    from PIL import Image
    gn=Image.open(next(p for p in (SINI+'/luar.png',SINI+'/luar.webp') if os.path.exists(p))).convert('RGB'); gw,gh=gn.size; lebar,tinggi_=12.6,7.5; pu=gw/lebar*.80; oy=gh*.02
    for x in(-3.6,3.6):
        a=gw*.12+(x-2.7+6.3)*pu; lt=os.path.join(tempfile.gettempdir(),f'luar-{os.getpid()}-{x}.png'); gn.crop((int(a),int(oy),int(a+5.4*pu),int(oy+tinggi_*pu))).save(lt)
        m=mat('tmn','#ffffff',1); t=imej(m,lt); N,L,b=nod(m); [L.remove(k) for k in list(b.inputs['Base Color'].links)]; b.inputs['Base Color'].default_value=(0,0,0,1); L.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.12
        grid('tmn',np.array([[-2.7,2.7]]*2)+x,np.full((2,2),8.86),np.array([[-3.75]*2,[3.75]*2])+4.6,m)
    # komputer riba
    al=mat('al','#d5dbe3',.3,.9); sk=mat('sk','#ffffff',.25); t=imej(sk,f); N,L,b=nod(sk); L.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.72; b.inputs['Base Color'].default_value=(0,0,0,1); hit=mat('hit','#2a3140',.3); kk=mat('kk','#39414f',.5)
    M=Matrix.Translation((-.25,.2,0))@Matrix.Rotation(.1,4,'Z')
    def P(o,x=None): o.matrix_world=M@(x or Matrix.Identity(4))@o.matrix_basis; return o
    P(ekstrud('lb',bulatsudut(3.3,2.2,.14),.09,al,(0,-.35,.06),b=.03)); P(ekstrud('tp',bulatsudut(1.05,.62,.06),.01,mat('tpd','#c3cad4',.25,.8),(0,-1.05,.107),b=.003))
    for j in range(5):
        for i in range(13): P(kotak('kk',(.2,.17,.03),kk,(-1.4+i*.2333,.38-j*.205,.112),b=.02))
    X=Matrix.Translation((0,.76,.1))@Matrix.Rotation(math.radians(72),4,'X'); P(ekstrud('sk0',bulatsudut(3.3,2.12,.14),.06,al,(0,1.08,-.03),b=.025),X); P(ekstrud('sk1',bulatsudut(3.2,2.02,.1),.012,hit,(0,1.08,.006),b=.003),X); n=2; U,V=np.meshgrid(np.linspace(-1.52,1.52,n),np.linspace(.15,2.02,n)); P(grid('skr',U,V,U*0+.0145,sk),X)
    # cawan kopi
    cw=mat('cw','#2f6fd0',.18,salut=1); q=(2.55,-.75,0); larik('cw',[(0,0),(.32,0),(.38,.03),(.42,.12),(.45,.6),(.455,.86),(.44,.88),(.42,.86),(.41,.6),(.37,.14),(0,.1)],cw,q); larik('kp',[(0,.74),(.415,.74)],mat('kp','#7a4a28',.12,salut=1),q); torus('hd',.23,.055,cw,(q[0]+.52,q[1],.47),(math.radians(90),0,0),sk=(.8,1.05,1)); larik('ls',[(0,.0),(.5,.0),(.7,.06),(.72,.075),(.7,.09),(.48,.035),(0,.03)],mat('ls','#ffffff',.2,salut=1),(q[0],q[1],-.0))
    # tumbuhan
    pot=mat('pot','#ffffff',.35,salut=.3); q=(3.95,.75,0); larik('pt',[(0,0),(.4,0),(.44,.04),(.56,.82),(.57,.86),(.53,.87),(.5,.8),(0,.78)],pot,q); r=R(9)
    for i in range(34):
        n,k=14,7; a=r.random()*6.283; p=r.uniform(1.0,1.75); t0=r.uniform(.25,1.05); lb=r.uniform(.13,.21); XX=np.zeros((n,k));YY=XX.copy();ZZ=XX.copy()
        for j in range(n):
            u=j/(n-1); lt=t0*u**1.3; rr=p*u*math.sin(t0*.55+lt*.55); zz=p*u*math.cos(t0*.45+lt*.75)
            for c in range(k): v=c/(k-1)*2-1; w_=lb*math.sin(math.pi*min(1,u*.92+.06))**.8; XX[j,c]=rr*math.cos(a)-v*w_*math.sin(a); YY[j,c]=rr*math.sin(a)+v*w_*math.cos(a); ZZ[j,c]=.78+zz+.25*abs(v)*w_
        o=grid('dn',XX,YY,ZZ,mat('dl',('#3f9b5c','#58b56a','#2f8450')[i%3],.35,salut=.35)); o.location=q
    # buku & bekas pensel
    z=0
    for i,(c,w_,h) in enumerate((('#2f6fd0',2.0,.26),('#f28a3c',1.85,.2),('#2fa394',1.7,.24))): 
        M3=Matrix.Translation((-3.75,.3,z))@Matrix.Rotation((.12,-.1,.2)[i],4,'Z'); cv=mat('cv',c,.4,salut=.4); A=[kotak('c1',(w_,1.4,.035),cv,(0,0,.018),b=.012),kotak('c2',(w_,1.4,.035),cv,(0,0,h-.018),b=.012),kotak('c3',(w_,.035,h),cv,(0,-.69,h/2),b=.012),kotak('hl',(w_-.08,1.33,h-.07),mat('hl','#fffaf0',.8),(0,.0,h/2),b=.005)]; 
        for o in A: o.matrix_world=M3@o.matrix_basis
        z+=h
    q=(-2.2,.95,0); larik('bp',[(0,0),(.3,0),(.33,.03),(.33,.8),(.3,.8),(.3,.06),(0,.06)],mat('bp','#ffffff',.3,salut=.4),q)
    for i,(c,a) in enumerate((('#f28a3c',.0),('#2f6fd0',2.0),('#2fa394',4.1))): pensel((q[0]+.1*math.cos(a),q[1]+.1*math.sin(a),.83),1.45,(math.pi+.12*math.sin(a),.12*math.cos(a),0),c,.045)
    silinder('kac',.0,.01,al,(0,0,-5),n=8,b=0)
    dunia('#ffffff','#e8eef5',.6); cahaya('AREA',(-4.5,6.5,7),(0,0,0),950,3.4,'#fff1d9',4.5); cahaya('AREA',(5,-6,6),(0,0,.5),330,5,'#e6f0ff'); cahaya('AREA',(-6,-4,4),(0,0,.5),170,4,'#fff4e6')
    return dict(l=dict(lok=(.15,-9.4,2.9),ke=(.15,.2,1.72),lensa=45,fokus=(-.2,-.2,.9),f=8),p=dict(lok=(.55,-11.4,3.5),ke=(.55,.2,2.85),lensa=44,fokus=(-.2,-.2,.9),f=8))
