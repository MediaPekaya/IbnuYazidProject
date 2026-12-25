import numpy as np
_P=np.random.default_rng(7).permutation(256); _P=np.concatenate([_P,_P,_P])
_G=np.stack([np.cos(np.arange(16)*np.pi/8),np.sin(np.arange(16)*np.pi/8)],-1)
def perlin(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);xf=x-xi;yf=y-yi;u=xf**3*(xf*(xf*6-15)+10);v=yf**3*(yf*(yf*6-15)+10);xi&=255;yi&=255
    g=lambda a,b,c,d:(lambda q:q[...,0]*c+q[...,1]*d)(_G[_P[_P[a]+b]%16])
    a=g(xi,yi,xf,yf);b=g(xi+1,yi,xf-1,yf);c=g(xi,yi+1,xf,yf-1);d=g(xi+1,yi+1,xf-1,yf-1);return ((a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v)*1.45
def fbm(x,y,o=5):
    s=0;a=.5
    for i in range(o): s=s+a*perlin(x,y);x=x*2.03+17.3;y=y*2.03+9.1;a*=.5
    return s
def ridged(x,y,o=6):
    s=0;a=.55;w=1
    for i in range(o): n=1-np.abs(perlin(x,y));n=n*n*w;s=s+a*n;w=np.clip(n*1.9,0,1);x=x*2.07+5.2;y=y*2.07+1.3;a*=.48
    return np.clip(s-.18,0,None)
