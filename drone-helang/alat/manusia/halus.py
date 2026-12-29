"""licinkan kain tudung atau rambut (belakang muka) pada c_k.ply: jalur mendatar hilang, muka kekal. python3 halus.py k [ulang]"""
import sys,os,shutil,json,numpy as np,trimesh,scipy.sparse as sp
k=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 60
if not os.path.exists(f'lama/c1_{k}.ply'): shutil.copy(f'c_{k}.ply',f'lama/c1_{k}.ply')
m=trimesh.load(f'lama/c1_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); V=m.vertices.copy(); E=m.edges_unique; N=len(V); A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(N,N)).tocsr(); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))
l=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); H=I['ymu']-I['ysh']; hd=V[:,1]>I['ymu']-.03; zf=np.percentile(V[hd,2],99); w=l((V[:,1]-(I['ysh']+.02*H))/(.15*H))*l((zf-.075-V[:,2])/.03); w=w[:,None]
for i in range(n): d=D@(A@V)-V; V+=.6*w*d; d=D@(A@V)-V; V-=.55*w*d if i%2 else 0
trimesh.Trimesh(V,m.faces,process=False).export(f'c_{k}.ply'); print(k,'licin',w.mean().round(3),np.abs(V-m.vertices).max().round(4))
