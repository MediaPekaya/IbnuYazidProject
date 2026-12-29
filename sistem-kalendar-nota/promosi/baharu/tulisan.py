"""Nota tulisan tangan contoh dan sapuan 10 berus -> cuti.json, berus.json, dilukis oleh enjin dakwat aplikasi (skrin.mjs pen).
Guna: python tulisan.py <folder svg_fonts daripada npm hersheytext> <folder kerja>   (fon satu garisan EMS, lesen OFL)"""
import re,xml.etree.ElementTree as ET,sys,json
D=sys.argv[1].rstrip('/')+'/'
def muat(n):
    r=ET.parse(D+n+'.svg').getroot();f=next(e for e in r.iter() if e.tag.endswith('font'));df=float(f.get('horiz-adv-x',500));G={}
    for g in f:
        if g.tag.endswith('glyph') and g.get('unicode'):
            L=[]
            for c,a in re.findall(r'([MLCQZz])([^MLCQZz]*)',g.get('d') or ''):
                v=[float(x) for x in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?',a)]
                if c=='M': L.append([(v[0],v[1])]); L[-1]+=[(v[i],v[i+1]) for i in range(2,len(v)-1,2)]
                elif c=='L': L[-1]+=[(v[i],v[i+1]) for i in range(0,len(v)-1,2)]
                elif c=='C':
                    for i in range(0,len(v)-5,6):
                        p0=L[-1][-1];p=[p0]+[(v[i+k],v[i+k+1]) for k in (0,2,4)]
                        for t in [j/8 for j in range(1,9)]: L[-1].append(tuple((1-t)**3*p[0][q]+3*(1-t)**2*t*p[1][q]+3*(1-t)*t*t*p[2][q]+t**3*p[3][q] for q in (0,1)))
            G[g.get('unicode')]=(L,float(g.get('horiz-adv-x',df)))
    return G
def tulis(G,t,x,y,k,jarak=0):
    o=[]
    for ch in t:
        L,a=G.get(ch,([],300));o+=[[(x+px*k,y-py*k) for px,py in s] for s in L if len(s)>1];x+=(a+jarak)*k
    return o,x
import json,math,random
random.seed(4)
A=muat('EMSAllure');T=muat('EMSTech');OUT=[]
def jarang(P,d=2.2):
    o=[P[0]];
    for a,b in zip(P,P[1:]):
        L=math.dist(a,b);n=max(1,int(L/d))
        for i in range(1,n+1):o.append((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
    return o
def halus(P,k=2):
    for _ in range(k):P=[P[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4) for a,b,c in zip(P,P[1:],P[2:])]+[P[-1]]
    return P
def jalur(P,b,w,s,a=1,tek=(.45,.85),jit=.35,mesra=True):
    P=jarang(P);
    if mesra:P=halus(P)
    f1,f2=random.uniform(.02,.05),random.uniform(0,6);n=len(P);p=[]
    for i,(x,y) in enumerate(P):
        u=i/max(1,n-1);t=tek[0]+(tek[1]-tek[0])*math.sin(math.pi*min(1,u*1.15))**.6
        dy=P[min(i+1,n-1)][1]-P[max(i-1,0)][1];t=min(1,max(.15,t+(.12 if dy>1 else -.1 if dy<-1 else 0)))
        p.append([round(x+math.sin(i*f1+f2)*jit,2),round(y+math.cos(i*f1*1.3+f2)*jit,2),round(t,3),.25])
    OUT.append(dict(b=b,w=w,s=s,a=a,p=p))
def teks(G,t,x,y,k,b,w,s,naik=0,**q):
    o,x2=tulis(G,t,x,y,k)
    for P in o:jalur([(a,c+(a-x)*naik) for a,c in P],b,w,s,**q)
    return x2
def busur(cx,cy,r,a0,a1,n=40,ry=None):return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+(ry or r)*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
NAVY='#1f2a55'
def lengkung(f,a,b,n=60):return [f(a+(b-a)*i/n) for i in range(n+1)]
def cuti():
    jalur(lengkung(lambda x:(x,100+3*math.sin(x/38)),70,392),'stabilo','#ffd400',30,.5,jit=1)
    teks(A,'Rancangan Cuti',66,110,.0545,'dakwat','#1743c4',4.2,-.012)
    jalur(lengkung(lambda x:(x,139+3.5*math.sin(x/45)-x*.012),66,400),'berus','#f0337a',7,tek=(.3,.8))
    y=200
    for i,(t,siap) in enumerate((('Tempah chalet',1),('Servis kereta',1),('Beli bekalan',0),('Kemas beg',0))):
        yy=y+i*49;jalur([(68,yy-21),(91,yy-22),(92,yy+1),(69,yy+2),(68,yy-22)],'bebola',NAVY,2.3,jit=.5)
        if siap:jalur([(72,yy-11),(79,yy-2),(100,yy-30)],'penanda','#16a765',5)
        teks(T,t,112,yy,.0435,'bebola',NAVY,2.7,-.008)
    for r in (7,17,27):jalur(busur(536,96,r,0,335),'catair','#ffb400',22,.55)
    for k in range(9):
        a=math.radians(k*40+8);jalur([(536+math.cos(a)*50,96+math.sin(a)*50),(536+math.cos(a)*66,96+math.sin(a)*66)],'krayon','#ff8a00',7)
    jalur(lengkung(lambda u:(498+82*math.cos(u),334-26*math.sin(u)),3.05,.1),'catair','#f5c469',30,.85);jalur(lengkung(lambda u:(498+58*math.cos(u),336-14*math.sin(u)),3.0,.15),'catair','#f0b552',26,.7)
    jalur(lengkung(lambda u:(490-14*math.sin(u*3.1)+u*10,312-u*92),0,1),'berus','#8a5a32',15,tek=(.7,.95))
    for a,l,g in ((-176,72,30),(-145,66,22),(-104,48,8),(-66,54,14),(-30,70,24),(4,68,34)):
        c=math.radians(a);jalur(lengkung(lambda u:(500+math.cos(c)*l*u,220+math.sin(c)*l*u-24*math.sin(u*math.pi)*.6+g*u*u),0,1),'berus','#1fa24a',17,tek=(.15,1))
    for q in range(3):jalur(lengkung(lambda x:(x,356+q*21+5*math.sin(x/17+q)),376,610),'catair',('#22b8d6','#1aa3cf','#1689c4')[q],31,.6)
    for x,yy in ((424,172),(448,158)):jalur(lengkung(lambda u:(x+u*13,yy-7*abs(math.sin(u*2.6))),-1,1,24),'pensel','#46507a',3)
    teks(A,'12 hingga 15 Mac',66,424,.034,'dakwat','#e02637',3.2,-.012)
def berus10():
    N=[('bebola','#1743c4',8),('dakwat','#1c49d8',18),('khat','#0b9488',30),('pensel','#3a3f4d',7),('berus','#ff3b86',36),('penanda','#f0202e',22),('stabilo','#ffd800',42),('krayon','#ff8a00',19),('catair','#1fa9e8',42),('semburan','#7b45e6',46)]
    for i,(b,w,s) in enumerate(N):
        x=(-4.18+i*.929+5)*64;y0=(5-(-1.35+.28*math.sin(i*1.1)))*64;y1=(5-(1.3+.26*math.sin(i*.9+1)))*64
        jalur([(x+math.sin(u/50*math.pi*2.4)*10*min(1,u/9),y0+(y1-y0)*u/50) for u in range(51)],b,w,s,1 if b in('semburan','stabilo') else .85 if b=='catair' else 1,tek=(1,1) if b in('pensel','krayon') else (.45,1),jit=0)
for f,n in ((cuti,'cuti'),(berus10,'berus')):
    OUT.clear();f();json.dump(OUT,open(sys.argv[2].rstrip('/')+'/'+n+'.json','w'));print(n,len(OUT),sum(len(o['p']) for o in OUT))
