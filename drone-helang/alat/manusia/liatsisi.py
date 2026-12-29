"""render liat kepala dari sisi kiri (muka menghadap kiri gambar), 768², skala sama dengan potongan muka depan → ts_k.png (dilukis), tw_k.png (liat berwarna untuk penjajaran), ts_k.json"""
import sys,json,numpy as np,trimesh; from PIL import Image
for k in sys.argv[1:]:
    m=trimesh.load(f'c_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); q=json.load(open(f'h_{k}.json')); vn=m.vertex_normals; V=m.vertices; wy=lambda p:I['oy']-(p-I['y0'])*I['s']
    y1,y0=wy(q[1]),wy(q[3]); s=(y1-y0); kp=V[:,1]>I['ymu']-.02; zc=(np.percentile(V[kp,2],.5)+np.percentile(V[kp,2],99.5))/2; N=768
    X,Y=np.meshgrid((np.arange(N)+.5)/N-.5,(np.arange(N)+.5)/N); 
    for sd,nm in ((1,'ts'),(-1,'tr')):
     o=np.column_stack([np.full(N*N,3.*sd),(y1-Y*s).ravel(),(zc-X*s).ravel()]); loc,ir,it=m.ray.intersects_location(o,np.broadcast_to([-1.*sd,0,0],o.shape),multiple_hits=False)
     b=trimesh.triangles.points_to_barycentric(m.triangles[it],loc); n=(vn[m.faces[it]]*b[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); im=np.full((N*N,3),140.); im[ir]=(.32+.68*np.clip(n@np.array([.8*sd,.55,.1]),0,1))[:,None]*[205,203,200]; Image.fromarray(im.reshape(N,N,3).astype(np.uint8)).save(f'{nm}_{k}.png'); json.dump(dict(y1=y1,s=s,zc=zc),open(f'ts_{k}.json','w')); print(k,round(s,3),len(ir)/N/N)
