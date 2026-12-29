"""potong kepala dari gambar depan (ikut sendi) untuk dilukis semula lebih tajam: simpan kotak potongan"""
import sys,json; from PIL import Image
for k in sys.argv[1:]:
    f=f'g_{k}.png'; J=json.load(open(f'g_{k}_j.json')); im=Image.open(f).convert('RGB'); a=Image.open(f'g_{k}_a.png').getchannel('A'); y0=a.getbbox()[1]; bh=(J[11][1]+J[12][1])/2; s=(bh-y0)*1.32; cx=(J[7][0]+J[8][0])/2; q=[cx-s/2,y0-s*.09,cx+s/2,y0+s*.91]; q=[round(v) for v in q]; json.dump(q,open(f'h_{k}.json','w')); im.crop(q).resize((768,768),Image.LANCZOS).save(f'h_{k}_r.png'); print(k,q)
