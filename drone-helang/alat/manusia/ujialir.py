import sys,numpy as np,json,scipy.ndimage as nd; from PIL import Image; from alir import alir
o=[]
for k in sys.argv[2:]:
    I=json.load(open(f'c_{k}.json')); J=json.load(open(f'g_{k}_j.json')); wy=lambda p:I['oy']-(p-I['y0'])*I['s']; b=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
    V=Image.open(f'v_{k}.png').convert('RGB'); n=round(V.width/V.height*1024/448); w_=V.width//n; [V.crop((i*w_,0,(i+1)*w_,V.height)).save(f'v_{k}_{q}.png') for i,q in enumerate('lbr'[:n])]
    for v in 'lb':
        A=b(f'v_{k}_{v}.png'); h,wd=A.shape[:2]; Sx=1.97/h; tw=np.asarray(Image.open(f't_{k}_w{v}.png').convert('RGB').resize((wd,h),Image.LANCZOS)).astype(np.float32)/255; ak=(h/2-wy(max(J[27][1],J[28][1]))/Sx)/h
        Y,X=np.mgrid[0:h,0:wd]
        for KL in map(int,sys.argv[1]):
            px,py=alir(A,tw,6 if KL else 3,(2,2.1) if v=='b' and not KL else (-.1 if KL else (h/2-I['ysh']/Sx)/h+.02,ak-.04),ak+.005,bool(KL))[1](X.ravel()+.5,Y.ravel()+.5); w=np.stack([nd.map_coordinates(A[...,c],[py-.5,px-.5],order=1,mode='nearest') for c in range(3)],1).reshape(h,wd,3); o+=[w,(w+tw)/2]
Image.fromarray((np.concatenate(o,1)*255).clip(0,255).astype('uint8')).save('g1.png')
