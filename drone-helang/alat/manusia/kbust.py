import sys,json,numpy as np; from PIL import Image
for k in sys.argv[1:]:
    J=np.array(json.load(open(f'g_{k}_j.json'))); im=Image.open(f'g_{k}_a.png'); q=json.load(open(f'h_{k}.json')); a=np.array(im); ysh=J[[11,12],1].mean(); ym=J[[9,10],1].mean(); yc=ym+.6*(ysh-ym); Y=np.arange(a.shape[0])[:,None]; X=np.arange(a.shape[1])[None]; cx=J[[7,8],0].mean(); w=abs(J[7,0]-J[8,0])
    r=np.clip((yc+.10*(ysh-ym)-.45*(np.abs(X-cx)/w)**2*(ysh-ym)-Y)/3,0,1); a[...,3]=a[...,3]*r; h=Image.fromarray(a).crop(q)
    if __import__('os').path.exists(f'h_{k}.png'):
        A=h.resize((1024,1024),Image.LANCZOS); B=Image.open(f'h_{k}.png').convert('RGB').resize((1024,1024),Image.LANCZOS); B.putalpha(A.getchannel('A')); h=B
    h.resize((1024,1024),Image.LANCZOS).save(f'hb_{k}_a.png'); b=Image.new('RGBA',(1024,1024),(255,)*4); b.alpha_composite(Image.open(f'hb_{k}_a.png')); b.convert('RGB').save(f'hb_{k}_v.jpg')
