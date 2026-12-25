import bpy, bmesh, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler
D=bpy.data; C=bpy.context
def lin(h,a=1.0):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
def mula():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable('cycles',default_set=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=0
    s.cycles.use_denoising=True; s.cycles.max_bounces=8; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    return s
def mat(nama,w,kasar=.45,logam=0,salut=0,emisi=None,ek=1,lut=0,sss=0,ior=1.45,kilau=None):
    m=D.materials.new(nama); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=lin(w); I['Roughness'].default_value=kasar; I['Metallic'].default_value=logam; I['Coat Weight'].default_value=salut; I['Coat Roughness'].default_value=.06; I['IOR'].default_value=ior
    if lut: I['Transmission Weight'].default_value=lut
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.2,.12,.08); I['Subsurface Scale'].default_value=.1
    if emisi: I['Emission Color'].default_value=lin(emisi); I['Emission Strength'].default_value=ek
    m.diffuse_color=lin(w); return m
def nod(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def bising(m,skala=8,kuat=.15,jenis='bump',detail=6):
    N,L,b=nod(m); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=skala; t.inputs['Detail'].default_value=detail; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],t.inputs['Vector'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=kuat; bp.inputs['Distance'].default_value=.05; L.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],bp.inputs['Height']); L.new(bp.outputs['Normal'],b.inputs['Normal']); return t
def imej(m,laluan,**k):
    N,L,b=nod(m); t=N.new('ShaderNodeTexImage'); t.image=D.images.load(laluan); L.new(t.outputs['Color'],b.inputs['Base Color']); return t
def atribut(m,nama='Warna'):
    N,L,b=nod(m); a=N.new('ShaderNodeVertexColor'); a.layer_name=nama; L.new(a.outputs['Color'],b.inputs['Base Color']); return a
def obj(nama,me,m=None,lok=(0,0,0),rot=(0,0,0),sk=(1,1,1)):
    o=D.objects.new(nama,me); bpy.context.scene.collection.objects.link(o); o.location=lok; o.rotation_euler=rot; o.scale=sk if hasattr(sk,'__len__') else (sk,)*3
    if m: o.data.materials.clear(); [o.data.materials.append(x) for x in (m if isinstance(m,(list,tuple)) else [m])]
    return o
def licin(o,sudut=35):
    for p in o.data.polygons: p.use_smooth=True
    if sudut:
        md=o.modifiers.new('es','EDGE_SPLIT'); md.split_angle=math.radians(sudut)
    return o
def serong(o,w=.03,seg=4):
    md=o.modifiers.new('b','BEVEL'); md.width=w; md.segments=seg; md.limit_method='ANGLE'; md.angle_limit=math.radians(40); md.harden_normals=False
    for p in o.data.polygons: p.use_smooth=True
    n=o.modifiers.new('wn','WEIGHTED_NORMAL'); n.keep_sharp=False; return o
def halus(o,l=2):
    md=o.modifiers.new('s','SUBSURF'); md.levels=l; md.render_levels=l
    for p in o.data.polygons: p.use_smooth=True
    return o
def dari(nama,v,f):
    me=D.meshes.new(nama); me.from_pydata([tuple(x) for x in v],[],f); me.update(); return me
def kotak(nama,s,m,lok=(0,0,0),rot=(0,0,0),b=.03,seg=4):
    x,y,z=[i/2 for i in s]; v=[(a*x,c*y,d*z) for a in(-1,1) for c in(-1,1) for d in(-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj(nama,dari(nama,v,f),m,lok,rot); 
    if b: serong(o,b,seg)
    return o
def bmo(nama,f,m,lok=(0,0,0),rot=(0,0,0),sk=1):
    bm=bmesh.new(); f(bm); me=D.meshes.new(nama); bm.to_mesh(me); bm.free(); return obj(nama,me,m,lok,rot,sk)
def silinder(nama,r,h,m,lok=(0,0,0),rot=(0,0,0),n=64,b=.02,r2=None):
    o=bmo(nama,lambda bm:bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h),m,lok,rot)
    return serong(o,b) if b else licin(o)
def sfera(nama,r,m,lok=(0,0,0),sk=1,n=48,rot=(0,0,0)):
    return licin(bmo(nama,lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=n*2,v_segments=n,radius=r),m,lok,rot,sk),0)
def torus(nama,R,r,m,lok=(0,0,0),rot=(0,0,0),n=96,k=24,sk=1,a0=0,a1=2*math.pi):
    pn=abs(a1-a0-2*math.pi)<1e-6; N=n if pn else n+1; v=[];f=[]
    for i in range(N):
        a=a0+(a1-a0)*i/n
        for j in range(k):
            b=2*math.pi*j/k; v.append(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)))
    for i in range(n):
        for j in range(k): f.append((i*k+j,((i+1)%N)*k+j,((i+1)%N)*k+(j+1)%k,i*k+(j+1)%k))
    if not pn: f.append(tuple(range(k-1,-1,-1))); f.append(tuple((N-1)*k+j for j in range(k)))
    return licin(obj(nama,dari(nama,v,f),m,lok,rot,sk),0 if pn else 50)
def larik(nama,P,m,lok=(0,0,0),rot=(0,0,0),n=96,sudut=30,sk=1):
    """putar profil [(r,z)] keliling Z"""
    v=[];f=[];K=len(P)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in P: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(K-1): f.append((i*K+j,((i+1)%n)*K+j,((i+1)%n)*K+j+1,i*K+j+1))
    me=dari(nama,v,f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return licin(obj(nama,me,m,lok,rot,sk),sudut)
def tiub(nama,T,r,m,tertutup=False,lok=(0,0,0),rot=(0,0,0)):
    c=D.curves.new(nama,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=24; c.use_fill_caps=True; s=c.splines.new('BEZIER' if len(T)<9 else 'POLY')
    if s.type=='BEZIER':
        s.bezier_points.add(len(T)-1)
        for p,t in zip(s.bezier_points,T): p.co=t; p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s.points.add(len(T)-1)
        for p,t in zip(s.points,T): p.co=(*t,1)
    s.use_cyclic_u=tertutup; o=D.objects.new(nama,c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.location=lok; o.rotation_euler=rot; return o
def ekstrud(nama,T,h,m,lok=(0,0,0),rot=(0,0,0),b=.02,seg=3,sk=1):
    n=len(T); v=[(x,y,-h/2) for x,y in T]+[(x,y,h/2) for x,y in T]; f=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    o=obj(nama,dari(nama,v,f),m,lok,rot,sk); return serong(o,b,seg) if b else o
def bulatsudut(w,h,r,n=10):
    T=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); T.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return T
def grid(nama,X,Y,Z,m,W=None,uv=True):
    ny,nx=X.shape; v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(nx*ny).reshape(ny,nx); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=jaring(nama,v,f)
    if uv:
        u=np.stack(np.meshgrid(np.linspace(0,1,nx),np.linspace(0,1,ny)),-1).reshape(-1,2); l=me.uv_layers.new(name='UV'); l.data.foreach_set('uv',u[f.reshape(-1)].astype('f').reshape(-1))
    if W is not None: warna(me,W.reshape(-1,W.shape[-1]))
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); return obj(nama,me,m)
def jaring(nama,v,f):
    me=D.meshes.new(nama); k=f.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.astype('f').reshape(-1)); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.astype('i').reshape(-1)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype='i')); me.update(calc_edges=True); return me
def warna(me,W):
    a=me.color_attributes.new('Warna','FLOAT_COLOR','POINT'); w=np.ones((len(me.vertices),4),'f'); w[:,:3]=W[:,:3]; a.data.foreach_set('color',w.reshape(-1))
def cahaya(jenis,lok,ke,kuat,saiz=3,w='#ffffff',saiz2=None):
    l=D.lights.new('c',jenis); l.energy=kuat; l.color=lin(w)[:3]
    if jenis=='AREA':
        l.size=saiz
        if saiz2: l.shape='RECTANGLE'; l.size_y=saiz2
    elif jenis=='SUN': l.angle=saiz
    o=D.objects.new('c',l); bpy.context.scene.collection.objects.link(o); o.location=lok; o.rotation_euler=(Vector(ke)-Vector(lok)).to_track_quat('-Z','Y').to_euler(); return o
def dunia(atas,bawah,kuat=1,ufuk=None):
    s=bpy.context.scene; w=D.worlds.new('w'); s.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-.25; mr.inputs[2].default_value=.75; L.new(tc.outputs['Generated'],sx.inputs[0]); L.new(sx.outputs['Z'],mr.inputs[0]); L.new(mr.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].color=lin(bawah); e[1].color=lin(atas)
    if ufuk: q=e.new(.3); q.color=lin(ufuk)
    L.new(r.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=kuat; return w
def kamera(lok,ke,lensa=50,fokus=None,f=2.8):
    c=D.cameras.new('k'); c.lens=lensa; c.clip_end=2000; o=D.objects.new('k',c); bpy.context.scene.collection.objects.link(o); o.location=lok; o.rotation_euler=(Vector(ke)-Vector(lok)).to_track_quat('-Z','Y').to_euler()
    if fokus is not None: c.dof.use_dof=True; c.dof.focus_distance=(Vector(fokus)-Vector(lok)).length if hasattr(fokus,'__len__') else fokus; c.dof.aperture_fstop=f
    return o
def lantai(m,saiz=60,z=0): return obj('lantai',dari('lantai',[(-saiz,-saiz,z),(saiz,-saiz,z),(saiz,saiz,z),(-saiz,saiz,z)],[(0,1,2,3)]),m)
def siklorama(w,kasar=.55,jarak=9,lebar=80,jejari=5,z=0):
    n=24; P=[(-30,z)]+[(jarak-jejari+jejari*math.sin(a),z+jejari-jejari*math.cos(a)) for a in np.linspace(0,math.pi/2,n)]+[(jarak,z+60)]; v=[];f=[]
    for y,h in P: v+= [(-lebar,y,h),(lebar,y,h)]
    for i in range(len(P)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    return licin(obj('siklo',dari('siklo',v,f),w if not isinstance(w,str) else mat('siklo',w,kasar)),0)
