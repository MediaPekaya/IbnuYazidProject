"""tanam muka baharu hm_k.png ke dalam gambar badan (lama/g_k.png) dan samakan warna kulit badan. → g_k.png, h_k.png, h_k_r.png"""
import sys,json,numpy as np; from PIL import Image; from scipy import ndimage as nd; from skimage.color import rgb2lab,lab2rgb
def kulit(L,g=0): # keahlian warna kulit
    C=np.hypot(L[...,1],L[...,2]); H=np.degrees(np.arctan2(L[...,2],L[...,1])); s=lambda x,a,b:np.clip((x-a)/(b-a),0,1); return s(L[...,0],22,34)*s(C,13,19)*s(H,12,24)*s(-H,-84,-74)
if __name__=='__main__':
  for k in sys.argv[1:]:
    q=json.load(open(f'lama/h_{k}.json')); json.dump(q,open(f'h_{k}.json','w')); G=np.asarray(Image.open(f'lama/g_{k}.png').convert('RGB')).astype(np.float32)/255; hm=Image.open(f'hm_{k}.png').convert('RGB'); w,h=q[2]-q[0],q[3]-q[1]; P=np.asarray(hm.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    y=(np.arange(h)[:,None]+.5)/h; x=(np.arange(w)[None]+.5)/w; J=np.array(json.load(open(f'g_{k}_j.json'))); ysh=J[[11,12],1].mean(); ym=J[[9,10],1].mean(); a0=(ym+.62*(ysh-ym)-q[1])/h; m=np.clip((a0+.10-y)/.10,0,1)*np.clip(np.minimum(x,1-x)/.03,0,1)*np.ones((h,w)); mx=(J[7,0]+J[8,0])/2-q[0]; lw=abs(J[7,0]-J[8,0])
    # leher sahaja di bawah dagu; bahu dan baju kekal daripada gambar badan
    LP=rgb2lab(P); LG=rgb2lab(G); t=G.copy(); c=t[q[1]:q[3],q[0]:q[2]]; sk=kulit(LP); 
    mu=(slice(int(h*.36),int(h*.56)),slice(int(w*.38),int(w*.62))); baru=np.median(LP[mu][sk[mu]>.7],0); cr=LG[q[1]:q[3],q[0]:q[2]]; sg=kulit(cr); lama=np.median(cr[mu][sg[mu]>.7],0); d=baru-lama; print(k,'kulit lama',lama.round(),'baru',baru.round(),'jalur',round(a0,3))
    M=kulit(LG); M=nd.gaussian_filter(nd.grey_closing(M,3),.8); L=LG+d*M[...,None]*np.array([1,1,1]); t=lab2rgb(L).astype(np.float32); c=t[q[1]:q[3],q[0]:q[2]]; c[:]=c*(1-m[...,None])+P*m[...,None]
    Image.fromarray((t*255).clip(0,255).astype(np.uint8)).save(f'g_{k}.png'); hm.save(f'h_{k}.png'); Image.fromarray((t[q[1]:q[3],q[0]:q[2]]*255).clip(0,255).astype(np.uint8)).resize((768,768),Image.LANCZOS).save(f'h_{k}_r.png'); json.dump([lama.tolist(),baru.tolist()],open(f'kulit_{k}.json','w'))
