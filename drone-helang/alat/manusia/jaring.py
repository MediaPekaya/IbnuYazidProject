"""latent → jejaring; medan dihurai kasar dahulu, kemudian halus hanya dekat permukaan"""
import sys,time,json,numpy as np,torch,trimesh
sys.path.insert(0,'kod/tsg')
from safetensors.torch import load_file
from scipy import ndimage as nd
from skimage import measure
from midi.models.autoencoders.autoencoder_kl_triposg import TripoSGVAEModel
torch.set_num_threads(4); W='wt/tsg/vae/'; T=time.time()
def log(*a): print(f'{time.time()-T:.0f}s',*a,flush=True)
nama=sys.argv[1]; N=int(sys.argv[2])
cfg={k:v for k,v in json.load(open(W+'config.json')).items() if k[0]!='_'}
with torch.device('meta'): v=TripoSGVAEModel(**cfg)
r=v.load_state_dict({k:t.float() for k,t in load_file(W+'diffusion_pytorch_model.safetensors').items()},strict=False,assign=True); print(r.missing_keys[:5],r.unexpected_keys[:5])
from midi.models.embeddings import FrequencyPositionalEmbedding
v.embedder=FrequencyPositionalEmbedding(num_freqs=cfg.get('embed_frequency',8),logspace=True,input_dim=3,include_pi=cfg.get('embed_include_pi',False)); v.eval()
z=torch.from_numpy(np.load(nama+'.lat.npy')).float(); kv=None; z=v.post_quant(z) if True else z
B=1.005
def f(P):
    global kv; o=[]
    with torch.inference_mode():
        if kv is None: kv=v.decoder(z,v.embedder(torch.zeros(1,4,3)),None)[1]; v.decoder.proj_query.forward=(lambda x,w=v.decoder.proj_query.weight,b=v.decoder.proj_query.bias:x@w.T.float()+b) if 0 else v.decoder.proj_query.forward
        for i in range(0,len(P),40000):
            q=v.decoder.proj_query(v.embedder(torch.from_numpy(P[None,i:i+40000]).float()))
            with torch.autocast('cpu',torch.bfloat16): h=v.decoder.blocks[-1](q,encoder_hidden_states=kv)
            o.append(-v.decoder.proj_out(v.decoder.norm_out(h.float()))[0,:,0].numpy())
    return np.concatenate(o)
n=64; ax=np.linspace(-B,B,n+1); G=np.stack(np.meshgrid(ax,ax,ax,indexing='ij'),-1).reshape(-1,3).astype(np.float32); F=f(G).reshape((n+1,)*3); log('kasar',F.min(),F.max(),(F>0).mean())
while n<N:
    n*=2; F2=nd.zoom(F,(2*F.shape[0]-1)/F.shape[0],order=1,grid_mode=False,mode='nearest'); F=F2
    s=F<0; lb,nl=nd.label(s,np.ones((3,3,3))); sz=np.bincount(lb.ravel()); sz[0]=0; s=(sz>.04*sz.max())[lb];  log('komponen',nl,s.sum()); k=2; b=nd.binary_dilation(s,iterations=k+(n==128))&~nd.binary_erosion(s,iterations=k)
    gr=np.sqrt(sum(x*x for x in np.gradient(F))); gm=np.median(gr[b]); b|=(np.abs(F)<gm*1.8)&(np.abs(F)>=0); log('jalur',b.sum(),'g',gm)
    F[~nd.binary_dilation(s,iterations=5)]=np.abs(F[~nd.binary_dilation(s,iterations=5)])
    I=np.argwhere(b); F[tuple(I.T)]=f((I*(2*B/n)-B).astype(np.float32)); log(n,len(I))
I=np.argwhere(F<0); lo=np.maximum(I.min(0)-6,0); hi=np.minimum(I.max(0)+7,F.shape); np.savez(nama+'.vol.npz',F=np.clip(F[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]],-60,60).astype(np.float16),o=lo*(2*B/n)-B,h=2*B/n)
sg=1 if (F>0).mean()<.5 else -1
V,T3,_,_=measure.marching_cubes(F*sg,0); m=trimesh.Trimesh(V*(2*B/n)-B,T3[:,::-1],process=False)
if m.volume<0: m.invert()
c=m.split(only_watertight=False); c=sorted(c,key=lambda q:-len(q.faces)); print([len(q.faces) for q in c[:8]]); m=trimesh.util.concatenate([q for q in c if len(q.faces)>.02*len(c[0].faces)])
m.export(nama+'.ply'); log(len(m.vertices),m.bounds.round(3).tolist())
