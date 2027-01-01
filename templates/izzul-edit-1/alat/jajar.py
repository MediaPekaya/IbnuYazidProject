#!/usr/bin/env python3
"""Jajarkan rakaman dengan teks ayat yang sudah diketahui: masa setiap perkataan. Sesuai untuk rakaman bergema.
  pip install torch transformers numpy
  python3 alat/jajar.py rakaman.m4a 33:63-69 [--dari 0 --hingga 60] [--ulang "33:67"] [--keluar masa.json]
--ulang: ayat yang dibaca dua kali. "33:66@5" = lima perkataan pertama diulang. Skor lebih tinggi = jajaran lebih tepat;
cuba dengan dan tanpa --ulang pada bahagian yang diragui, pilih skor tertinggi, kemudian semak dengan spektrogram."""
import argparse,json,re,subprocess,unicodedata,numpy as np,torch
from transformers import Wav2Vec2ForCTC
from huggingface_hub import hf_hub_download
p=argparse.ArgumentParser();p.add_argument('audio');p.add_argument('julat',nargs='+');p.add_argument('--dari',type=float,default=0);p.add_argument('--hingga',type=float);p.add_argument('--ulang',nargs='*',default=[]);p.add_argument('--keluar');p.add_argument('--model',default='jonatasgrosman/wav2vec2-large-xlsr-53-arabic')
o=p.parse_args();import os
V=json.load(open(os.path.join(o.model,'vocab.json') if os.path.isdir(o.model) else hf_hub_download(o.model,'vocab.json'),encoding='utf8'));bl=V.get('<pad>',V.get('[PAD]',0))
m=Wav2Vec2ForCTC.from_pretrained(o.model).eval()
def norm(w):
    w=w.replace('\u0670','ا').replace('ٱ','ا');return ''.join(c for c in unicodedata.normalize('NFC',w) if not('\u064b'<=c<='\u065f' or '\u06d6'<=c<='\u06ed') and c in V)
def ayat(k):
    r=subprocess.run(['curl','-sSf','--retry','3',f'https://api.alquran.cloud/v1/ayah/{k}/quran-uthmani'],capture_output=True,text=True,check=True).stdout
    w=[x for x in json.loads(r)['data']['text'].replace('\ufeff','').split() if norm(x)];s,a=k.split(':');return w[4:] if a=='1' and s not in('1','9') else w
W=[]
for j in o.julat:
    q=re.fullmatch(r'(\d+):(\d+)(?:-(\d+))?',j);assert q,'julat: 33:63-69'
    for a in range(int(q[2]),int(q[3] or q[2])+1):
        k=f'{q[1]}:{a}';w=ayat(k);u=[x for x in o.ulang if x.split('@')[0]==k]
        if u:W+=[(k,x) for x in (w[:int(u[0].split('@')[1])] if '@' in u[0] else w)]
        W+=[(k,x) for x in w]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o.audio,'-ss',str(o.dari)]+(['-to',str(o.hingga)] if o.hingga else [])+['-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy();x=(x-x.mean())/x.std()
S16,E=16000,[]
for a in range(0,len(x),10*S16): # tetingkap 14 saat, bertindih 2 saat di kiri dan kanan
    b=max(0,a-2*S16)
    with torch.no_grad():e=torch.log_softmax(m(torch.tensor(x[b:a+12*S16])[None]).logits[0],-1)
    i=(a-b)//320;E.append(e[i:i+500])
E=torch.cat(E).numpy();tk=[(V[c],i) for i,(_,w) in enumerate(W) for c in norm(w)];S=[bl]
for t,_ in tk:S+=[t,bl]
S=np.array(S);T,N=len(E),len(S);D=np.full(N,-1e9);D[0]=E[0,bl];D[1]=E[0,S[1]];B=np.zeros((T,N),np.int8)
for t in range(1,T):
    c=np.r_[-1e9,-1e9,D[:-2]];c[0::2]=-1e9;c[3::2][S[3::2]==S[1:-2:2]]=-1e9
    q=np.stack([D,np.r_[-1e9,D[:-1]],c]);k=q.argmax(0);B[t]=k;D=q[k,np.arange(N)]+E[t,S]
i=N-1 if D[-1]>D[-2] else N-2;print('skor',round(float(D[i])/T,3));mula={}
for t in range(T-1,-1,-1):
    if i%2:mula[tk[i//2][1]]=t
    i-=int(B[t,i])
R=[{'ayat':W[k][0],'kata':W[k][1],'mula':round(mula[k]*.02+o.dari,2)} for k in sorted(mula)]
if o.keluar:json.dump(R,open(o.keluar,'w',encoding='utf8'),ensure_ascii=False,indent=0)
l=None
for r in R:
    if r['ayat']!=l:l=r['ayat'];print(f'\n{l}',end=' ')
    print(f"{r['kata']}@{r['mula']}",end=' ')
print()
