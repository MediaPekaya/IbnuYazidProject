"""render liat hadapan dalam bingkai gambar asal: badan penuh dan kepala dekat → cf_k.png, ch_k.png"""
import sys,json,numpy as np,trimesh; from PIL import Image
k=sys.argv[1]; m=trimesh.load(f'c_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); vn=m.vertex_normals; q=json.load(open(f'h_{k}.json')); W,H=Image.open(f'g_{k}.png').size
def r(x0,y0,x1,y1,w,h,f):
    X,Y=np.meshgrid(x0+(np.arange(w)+.5)/w*(x1-x0),y0+(np.arange(h)+.5)/h*(y1-y0)); o=np.column_stack([((X-I['cx'])*I['s']+I['ox']).ravel(),(I['oy']-(Y-I['y0'])*I['s']).ravel(),np.full(w*h,3.)]); loc,ir,it=m.ray.intersects_location(o,np.broadcast_to([0,0,-1.],o.shape),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(m.triangles[it],loc); n=(vn[m.faces[it]]*b[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); im=np.full((w*h,3),140.); im[ir]=(.25+.75*np.clip(n@np.array([.35,.45,.82]),0,1))[:,None]*[225,190,165]; Image.fromarray(im.reshape(h,w,3).clip(0,255).astype(np.uint8)).save(f)
r(0,0,W,H,W//2,H//2,f'cf_{k}.png'); r(*q,768,768,f'ch_{k}.png')
