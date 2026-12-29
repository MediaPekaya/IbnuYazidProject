"""tinjau jejaring dengan sinar (embree): python3 lihat.py a.ply out.jpg [sudut…] ; WARNA jika ada"""
import sys,numpy as np,trimesh
from PIL import Image
m=trimesh.load(sys.argv[1],process=False); A=[float(x) for x in sys.argv[3].split(',')]; kotak=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [-.5,.5,-1,1]; H=int(sys.argv[5]) if len(sys.argv)>5 else 1000
x0,x1,y0,y1=kotak; W=int(H*(x1-x0)/(y1-y0)); N=m.face_normals; vn=m.vertex_normals; O=[]
for a in A:
    a=np.radians(a); R=np.array([np.cos(a),0,-np.sin(a)]); F=np.array([np.sin(a),0,np.cos(a)]); X,Y=np.meshgrid(np.linspace(x0,x1,W),np.linspace(y1,y0,H)); o=X[...,None]*R+Y[...,None]*[0,1,0]+F*3; o=o.reshape(-1,3); d=np.broadcast_to(-F,o.shape)
    loc,ir,it=m.ray.intersects_location(o,d,multiple_hits=False); f=m.faces[it]; b=trimesh.triangles.points_to_barycentric(m.triangles[it],loc); n=(vn[f]*b[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)
    L=F*.7+R*.5+np.array([0,.6,0]); L/=np.linalg.norm(L); s=.25+.75*np.clip(n@L,0,1); im=np.full((H*W,3),60.); im[ir]=s[:,None]*[215,205,195]; O.append(im.reshape(H,W,3))
Image.fromarray(np.concatenate(O,1).astype(np.uint8)).save(sys.argv[2],quality=90)
