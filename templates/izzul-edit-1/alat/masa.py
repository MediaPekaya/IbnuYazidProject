#!/usr/bin/env python3
"""Cari masa setiap ayat dalam rakaman, termasuk ayat yang diulang, dan isi medan "bacaan".
  python3 alat/masa.py projek.json [--model small|medium] [--folder-model DIR]
Perlu: pip install faster-whisper scipy. Keputusan ialah draf: dengar semula setiap permulaan sebelum jana."""
import argparse,json,os,re,subprocess,tempfile,unicodedata,difflib
import numpy as np
p=argparse.ArgumentParser();p.add_argument('projek');p.add_argument('--model',default='small');p.add_argument('--folder-model');o=p.parse_args()
P=json.load(open(o.projek,encoding='utf8'));src=os.path.join(os.path.dirname(os.path.abspath(o.projek)),P['audio'])
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout;x=np.frombuffer(raw,np.float32).copy();LAMA=len(x)/16000
def bersih(s):
    s=re.sub('[\u0670]','ا',s);s=''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c) and not('\u06d6'<=c<='\u06ed'))
    for a,b in(('[إأآٱء]','ا'),('ى','ي'),('ة','ه'),('ؤ','و'),('ئ','ي'),('ـ','')):s=re.sub(a,b,s)
    return re.sub('ا+','ا',re.sub('[^\u0621-\u064a]','',s))
def ambil_model(n):
    d=os.path.join(tempfile.gettempdir(),'whisper-'+n);os.makedirs(d,exist_ok=True)
    for f in('config.json','tokenizer.json','vocabulary.txt','model.bin'):
        q=os.path.join(d,f)
        if not os.path.exists(q):subprocess.run(['curl','-sSfL','--retry','4','-o',q+'.sedang',f'https://huggingface.co/Systran/faster-whisper-{n}/resolve/main/{f}'],check=True);os.rename(q+'.sedang',q)
    return d
from faster_whisper import WhisperModel
m=WhisperModel(o.folder_model or ambil_model(o.model),compute_type='int8')
# Whisper suka membuang ayat yang diulang. Jadi rakaman didengar beberapa cara, dan cara yang paling banyak perkataan sepadan dipilih.
K_=[bersih(w) for k in P['blok'] for w in k['arab'].split()]
def dengar(**k):
    s,_=m.transcribe(x,language='ar',word_timestamps=True,**k);w=[(bersih(w.word),float(w.start),float(w.end)) for g in s for w in g.words]
    return [q for q in w if q[0]]
def ikut_rehat(): # potong pada titik paling senyap setiap 4 hingga 11 saat, dengar setiap potongan berasingan
    h=160;e=np.sqrt(np.convolve(x**2,np.ones(4000)/4000,'same')[::h]+1e-12);c=0;o=[]
    while c<len(x):
        z=len(x) if len(x)-c<11*16000 else (c//h+400+int(e[c//h+400:c//h+1100].argmin()))*h
        s,_=m.transcribe(x[c:z],language='ar',word_timestamps=True,condition_on_previous_text=False)
        o+=[(bersih(w.word),float(w.start)+c/16000,float(w.end)+c/16000) for g in s for w in g.words];c=z
    return [q for q in o if q[0]]
nilai=lambda w:sum(max(0,max(difflib.SequenceMatcher(None,q[0],c).ratio() for c in K_)-.45) for q in w)
W=max((ikut_rehat(),dengar(),dengar(beam_size=5,condition_on_previous_text=False)),key=nilai)
print('dengar:',' '.join(w[0] for w in W))
# Penjajaran dinamik: keadaan = perkataan ke-j bagi blok ke-b. Lompat ke awal mana-mana blok dibenarkan (ulangan/patah balik) dengan kos kecil.
T=[(b,j,bersih(w)) for b,k in enumerate(P['blok']) for j,w in enumerate(k['arab'].split()) if bersih(w)];n=len(T);N=len(W)
sim=np.array([[difflib.SequenceMatcher(None,w[0],t[2]).ratio() for t in T] for w in W]) if N else np.zeros((0,n))
awal=[i for i,t in enumerate(T) if i==0 or T[i-1][0]!=t[0]];akhir=[i for i in range(n) if i==n-1 or T[i+1][0]!=T[i][0]]
S=np.full((N,n),-1e9);R=np.zeros((N,n),int)
for a in range(N):
    for i in range(n):
        g=2*sim[a,i]-.9
        if a==0:S[a,i]=g-.15*i;R[a,i]=-1;continue
        c=[(S[a-1,i]-.25,i)]+[(S[a-1,i-k]-(.0,.3,.6,.9)[k-1],i-k) for k in(1,2,3,4) if i-k>=0]
        b0=max(q for q in awal if q<=i)
        if i-b0<=2:
            c+=[(S[a-1,e]-.55-.35*(i-b0)-(0 if T[e][0]>=T[i][0] else .4),e) for e in akhir]
            c+=[(S[a-1,e-1]-.95-.35*(i-b0),e-1) for e in akhir if e>0]
        v,f=max(c);S[a,i]=v+g;R[a,i]=f
L=[];i=int(S[-1].argmax()) if N else 0
for a in range(N-1,-1,-1):L.append((a,i));i=R[a,i]
L=L[::-1];seg=[]
for q,(a,i) in enumerate(L):
    baru=q==0 or T[i][0]!=T[L[q-1][1]][0] or i<L[q-1][1]-1
    if baru:seg.append([T[i][0],W[a][1],W[a][2],[]])
    seg[-1][2]=max(seg[-1][2],W[a][2]);seg[-1][3].append(sim[a,i])
# Kemaskan permulaan: cari titik paling senyap berhampiran anggaran whisper
h=160;e=np.sqrt(np.convolve(x**2,np.ones(800)/800,'same')[::h]+1e-12);d=20*np.log10(e)
for s_ in seg:
    c=int(s_[1]*100);a,b=max(0,c-45),min(len(d),c+20)
    if b>a:k=a+int(d[a:b].argmin());s_[1]=k/100 if d[k]<np.median(d)-6 else s_[1]
for q in range(len(seg)-1):seg[q][2]=min(seg[q][2],seg[q+1][1])
P['bacaan']=[{'blok':b,'mula':round(a,2),'tamat':round(z,2)} for b,a,z,_ in seg]
json.dump(P,open(o.projek,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print(f'panjang rakaman {LAMA:.2f}s')
for b,a,z,c in seg:print(f'{P["blok"][b]["ayat"]:>8} {a:7.2f} hingga {z:7.2f}  padan {np.mean(c)*100:3.0f}%'+('  <- SEMAK' if np.mean(c)<.6 or z-a<1 else ''))
tiada=set(range(len(P['blok'])))-{s_[0] for s_ in seg}
if tiada:print('AMARAN, ayat tidak dijumpai dalam rakaman:',[P['blok'][b]['ayat'] for b in sorted(tiada)])
