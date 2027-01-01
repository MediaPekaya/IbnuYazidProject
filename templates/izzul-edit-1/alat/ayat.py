#!/usr/bin/env python3
"""Ambil teks ayat sah dan bina projek.json.
  python3 alat/ayat.py 26:87-89 [93:1-11 ...] --maksud maksud.json --tema gradien --keluar projek/projek.json
  python3 alat/ayat.py --semak projek.json
Teks Arab TIDAK diambil daripada PDF (pengekstrakan PDF Arab kerap rosak). Sumber: Tanzil Uthmani melalui alquran.cloud.
maksud.json = {"26:87": "..."} disalin daripada PDF user. Tanpa fail itu, maksud Basmeih diguna sebagai draf dan ditanda."""
import argparse,json,os,re,subprocess,sys
A='٠١٢٣٤٥٦٧٨٩'
def get(u):
    r=subprocess.run(['curl','-sSf','-m','30','--retry','3','https://api.alquran.cloud/v1/'+u],capture_output=True,text=True)
    if r.returncode: sys.exit('Gagal ambil ayat: '+r.stderr.strip())
    return json.loads(r.stdout)['data']
def julat(s):
    m=re.fullmatch(r'(\d+):(\d+)(?:-(\d+))?',s)
    if not m: sys.exit('Format julat: 26:87-89')
    a,b,c=int(m[1]),int(m[2]),int(m[3] or m[2]); return [(a,i) for i in range(b,c+1)]
def ayat(s,a):
    d=get(f'ayah/{s}:{a}/editions/quran-uthmani,ms.basmeih'); t=d[0]['text'].replace('\ufeff','').strip()
    # API menyambung Basmalah pada ayat 1 (kecuali al-Fatihah dan at-Taubah)
    if a==1 and s not in(1,9):
        k=t.split(' '); t=' '.join(k[4:]) if len(k)>4 and k[0].startswith('بِ') else t
    return d[0],t,d[1]['text'].strip()
p=argparse.ArgumentParser();p.add_argument('julat',nargs='*');p.add_argument('--maksud');p.add_argument('--tema',default='gradien');p.add_argument('--audio');p.add_argument('--keluar');p.add_argument('--semak')
o=p.parse_args()
if o.semak:
    P=json.load(open(o.semak,encoding='utf8'));ok=True;kumpul={}
    for b in P['blok']: kumpul.setdefault(b['ayat'],[]).append(b['arab'])
    for k,v in kumpul.items():
        s,a=map(int,k.split(':'));_,t,_=ayat(s,a);sama=' '.join(' '.join(v).split())==' '.join(t.split());ok&=sama;print(k,'SAMA' if sama else f'BERBEZA\n  projek: {" ".join(v)}\n  sah   : {t}')
    P['disahkan']=ok;json.dump(P,open(o.semak,'w',encoding='utf8'),ensure_ascii=False,indent=1);sys.exit(0 if ok else 1)
M=json.load(open(o.maksud,encoding='utf8')) if o.maksud else {};B=[];nama=[];draf=[]
for j in o.julat:
    for s,a in julat(j):
        d,t,ms=ayat(s,a);k=f'{s}:{a}'
        if d['surah']['name'] not in nama:nama.append(d['surah']['name'])
        if k not in M:draf.append(k)
        B.append({'ayat':k,'arab':t,'tanda':'۝'+''.join(A[int(c)] for c in str(a)),'maksud':M.get(k,ms)})
P={'nama':'surah-'+re.sub(r'\W+','-',' '.join(o.julat)),'disahkan':True,'saiz':'1920x1080','fps':30,'tajuk':' '.join(nama),'latar':{'tema':o.tema},'audio':o.audio,'intro':1.6,'akhir':2,'blok':B,'bacaan':[]}
os.makedirs(os.path.dirname(os.path.abspath(o.keluar)),exist_ok=True);json.dump(P,open(o.keluar,'w',encoding='utf8'),ensure_ascii=False,indent=1);print('siap',o.keluar,len(B),'ayat')
if draf:print('MAKSUD DRAF (bukan daripada PDF user):',', '.join(draf))
