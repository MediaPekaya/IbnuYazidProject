"""padam kening dan mata pada lukisan sisi hs_k.png (asal disimpan hs0_k.png) supaya hanya lukisan depan memberi kening dan mata. python3 padamsisi.py k x0 y0 x1 y1"""
import sys,os,shutil,numpy as np; from PIL import Image; from scipy import ndimage as nd; from skimage.color import rgb2lab,lab2rgb
k=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6])
if not os.path.exists(f'hs0_{k}.png'): shutil.copy(f'hs_{k}.png',f'hs0_{k}.png')
L=rgb2lab(np.asarray(Image.open(f'hs0_{k}.png').convert('RGB'))/255.); B=np.zeros(L.shape[:2],bool); B[y0:y1,x0:x1]=1; C=np.hypot(L[...,1],L[...,2]); kul=nd.binary_erosion((C>17)&(L[...,0]>42),iterations=2)
rm=np.median(L[y0:y1,x0:x1][kul[y0:y1,x0:x1]],0); bk=nd.binary_dilation(nd.binary_closing(C>12,iterations=8),iterations=2); M=B&~(kul&(np.linalg.norm((L-rm)*[1,1,1],axis=-1)<13)); M=nd.binary_dilation(M,iterations=5)&nd.binary_dilation(B,iterations=3)&nd.binary_fill_holes(bk); S=kul&~M; O=L.copy()
s=14.; w=nd.gaussian_filter(S.astype(float),s); f=np.stack([nd.gaussian_filter(L[...,i]*S,s)/np.maximum(w,1e-4) for i in range(3)],-1); a=nd.gaussian_filter(M.astype(float),4.)[...,None]; O=L*(1-a)+f*a
if len(sys.argv)>6: # bayang di tepi hidung dilicinkan juga
    u0,v0,u1,v1=map(int,sys.argv[6:10]); B2=np.zeros_like(B); B2[v0:v1,u0:u1]=1; B2&=nd.binary_erosion(bk,iterations=6); R=(C>14)&~nd.binary_dilation(B2,iterations=4)&~B; R[:,:u0]=0; s=22.; w=nd.gaussian_filter(R.astype(float),s); f=np.stack([nd.gaussian_filter(O[...,i]*R,s)/np.maximum(w,1e-5) for i in range(3)],-1); a=nd.gaussian_filter(B2.astype(float),5.)[...,None]*(w[...,None]>1e-4); O=O*(1-a)+f*a
Image.fromarray((lab2rgb(O).clip(0,1)*255).astype(np.uint8)).save(f'hs_{k}.png')
