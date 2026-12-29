"""python3 beri.py 10 v:l1 h:l1 d:l2 … (nombor = keutamaan)"""
import sys,json,os; from susun import D; from susun2 import lembar,kepala
os.makedirs('giliran',exist_ok=True)
for i,a in enumerate(sys.argv[2:]):
    t,k=a.split(':')[:2]; j={'v':lembar,'h':kepala}[t](k) if t!='d' else next(x for x in D if x['o']==f'd_{k}.png'); 
    if a.count(':')>1: j=dict(j,s=int(a.split(':')[2]))
    json.dump(j,open(f'giliran/{sys.argv[1]}_{i:02d}_{t}{k}.json','w'))
