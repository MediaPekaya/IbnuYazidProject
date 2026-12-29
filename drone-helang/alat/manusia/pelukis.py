"""pelukis berterusan: baca giliran/*.json ikut nama, lukis, pindah ke siap. Semua teks dikodkan dahulu."""
import json,os,time,gc,torch,glob,hashlib; from PIL import Image; from diffusers import Flux2KleinPipeline
from susun import P,D; from susun2 import lembar,kepala
torch.set_num_threads(4); M='wt/klein'; T=time.time(); log=lambda *a:print(f'{time.time()-T:.0f}s',*a,flush=True); h=lambda p:'teks/'+hashlib.md5(p.encode()).hexdigest()+'.pt'
S={x['p'] for x in D}|{lembar(k)['p'] for k in P}|{kepala(k)['p'] for k in P}; S=[p for p in S if not os.path.exists(h(p))]
if S:
    Q=Flux2KleinPipeline.from_pretrained(M,transformer=None,vae=None,torch_dtype=torch.bfloat16); log('teks')
    with torch.inference_mode(): [torch.save(Q.encode_prompt(p,device='cpu')[0].clone(),h(p)) for p in S]
    del Q; gc.collect(); log('teks siap')
Q=Flux2KleinPipeline.from_pretrained(M,text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16); Q.set_progress_bar_config(disable=True); log('model')
def kecil(r,k):
    i=Image.open(r).convert('RGB'); return i.resize((k['w'],k['h']),Image.LANCZOS) if r[0] in 'th' else i.resize((576,768),Image.LANCZOS)
while True:
    L=sorted(glob.glob('giliran/*.json'))
    if not L: time.sleep(2); continue
    k=json.load(open(L[0])); os.remove(L[0]); t=time.time()
    try:
        with torch.inference_mode(): im=Q(image=[kecil(r,k) for r in k['r']] if k.get('r') else None,prompt_embeds=torch.load(h(k['p'])),width=k['w'],height=k['h'],num_inference_steps=4,guidance_scale=1.,generator=torch.Generator().manual_seed(k.get('s',1))).images[0]
        im.save(k['o']); log(k['o'],'%.0fs'%(time.time()-t))
    except Exception as e: log('RALAT',k['o'],repr(e)[:300])
