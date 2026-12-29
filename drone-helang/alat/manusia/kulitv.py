"""samakan warna kulit helaian sisi/belakang lama dengan muka baharu: lama/v_k.png → v_k.png"""
import sys,json,numpy as np; from PIL import Image; from scipy import ndimage as nd; from skimage.color import rgb2lab,lab2rgb; from siapmuka import kulit
for k in sys.argv[1:]:
    L=rgb2lab(np.asarray(Image.open(f'lama/v_{k}.png').convert('RGB'))/255.); M=kulit(L); M=nd.gaussian_filter(nd.grey_closing(M,3),.8); b=np.array(json.load(open(f'kulit_{k}.json'))[1]); s=np.median(L[M>.7],0); d=np.clip(b-s,-14,14); Image.fromarray((lab2rgb(L+d*M[...,None]).clip(0,1)*255).astype(np.uint8)).save(f'v_{k}.png'); print(k,s.round(),b.round(),(M>.5).mean().round(3))
