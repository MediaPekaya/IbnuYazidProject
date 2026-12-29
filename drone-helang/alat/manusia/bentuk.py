"""gambar RGBA → bentuk 3D (TripoSG, MIT) atas CPU"""
import sys,time,json,numpy as np,torch
sys.path.insert(0,'kod/tsg')
from PIL import Image
from safetensors.torch import load_file
from transformers import AutoImageProcessor, Dinov2Model
from midi.models.transformers.triposg_transformer import TripoSGDiTModel
from midi.models.autoencoders.autoencoder_kl_triposg import TripoSGVAEModel
from midi.schedulers import RectifiedFlowScheduler
torch.set_num_threads(4); W='wt/tsg/'; T=time.time()
def log(*a): print(f'{time.time()-T:.0f}s',*a,flush=True)
im,out,steps,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); res=int(sys.argv[5]) if len(sys.argv)>5 else 384
im=Image.open(im).convert('RGBA'); a=np.array(im); ys,xs=np.where(a[...,3]>127); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); s=int(max(im.size)/.9); c=Image.new('RGBA',(s,s),(255,)*4); c.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); c=c.convert('RGB')
fe=AutoImageProcessor.from_pretrained(W+'feature_extractor_dinov2'); D=Dinov2Model.from_pretrained(W+'image_encoder_dinov2',torch_dtype=torch.float32).eval()
with torch.no_grad(): e=D(fe(c,return_tensors='pt').pixel_values).last_hidden_state
del D; log('imej',tuple(e.shape))
def muat(K,d):
    cfg={k:v for k,v in json.load(open(W+d+'/config.json')).items() if k[0]!='_'}
    if d=='transformer': cfg['cross_attention_2_dim']=None
    with torch.device('meta'): m=K(**cfg)
    sd={k:v.to(torch.bfloat16 if d=='transformer' else torch.float32) for k,v in load_file(W+d+'/diffusion_pytorch_model.safetensors').items()}
    r=m.load_state_dict(sd,strict=False,assign=True); log(d,'tiada',r.missing_keys[:5],'lebih',r.unexpected_keys[:5]); return m.eval(),cfg
if len(sys.argv)>6: pass
m,cfg=muat(TripoSGDiTModel,'transformer')
from diffusers.models.embeddings import Timesteps
if any(p.is_meta for p in m.buffers()): log('meta buffer!')
S=RectifiedFlowScheduler.from_pretrained(W+'scheduler'); g=torch.Generator().manual_seed(seed); x=torch.randn(1,2048,64,generator=g); S.set_timesteps(steps); G=7.
E2=torch.cat([torch.zeros_like(e),e]).to(torch.bfloat16)
with torch.no_grad():
    for i,t in enumerate(S.timesteps):
        n=m(torch.cat([x]*2).to(torch.bfloat16),t.expand(2),encoder_hidden_states=E2,return_dict=False)[0].float(); u,c_=n.chunk(2); x=S.step(u+G*(c_-u),t,x,return_dict=False)[0]
        if i in(0,1) or i%10==0: log('langkah',i)
np.save(out+'.lat.npy',x.numpy()); del m,E2; log('siap latent')
