"""licinkan lekuk pipi dan dagu pada c_k.ply (hidung, mata dan bibir kekal). python3 halusmuka.py k [ulang]"""
import sys,os,shutil,json,numpy as np,trimesh,scipy.sparse as sp
k=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 25
if not os.path.exists(f'lama/c1_{k}.ply'): shutil.copy(f'c_{k}.ply',f'lama/c1_{k}.ply')
m=trimesh.load(f'lama/c1_{k}.ply',process=False); I=json.load(open(f'c_{k}.json')); J=np.array(json.load(open(f'g_{k}_j.json'))); wx=lambda q:(q-I['cx'])*I['s']+I['ox']; wy=lambda q:I['oy']-(q-I['y0'])*I['s']; V=m.vertices.copy(); E=m.edges_unique; N=len(V); A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(N,N)).tocsr(); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))
l=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); cx=(wx(J[2][0])+wx(J[5][0]))/2; ye=wy(J[2][1]); ym=(wy(J[9][1])+wy(J[10][1]))/2; zf=np.percentile(V[(V[:,1]>ym)&(V[:,1]<ye),2],98)
X=np.abs(V[:,0]-cx); mulut=np.exp(-((V[:,1]-ym)/.013)**4)*(1-l((X-.024)/.010)); hid=l((ye-.0-V[:,1])/.01)*l((V[:,1]-ym-.008)/.006)*(1-l((X-.018)/.008)); w=l((ye-.012-V[:,1])/.008)*l((V[:,1]-(ym-.055))/.012)*l((V[:,2]-(zf-.10))/.02)*(1-mulut)*(1-hid); w=w[:,None]; V0=V.copy()
for i in range(n): d=D@(A@V)-V; V+=.6*w*d
trimesh.Trimesh(V,m.faces,process=False).export(f'c_{k}.ply'); print(k,'pipi licin',np.abs(V-V0).max().round(4),(w>.5).mean().round(4))
