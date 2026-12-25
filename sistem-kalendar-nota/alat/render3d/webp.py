import os,sys; from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); D=H+'/../../public/aset/reka/'; n=0
for x in 'gunung lumba pelan bola angkasa geo korporat rasmi minit laporan pejabat'.split():
    for o in 'lp':
        f=f'{H}/akhir/{x}-{o}.png'; u=f'{H}/uji/{x}-{o}.png'; f=f if os.path.exists(f) else u
        im=Image.open(f).convert('RGB'); im.save(f'{D}{x}-{o}.webp',quality=84,method=6); n+=os.path.getsize(f'{D}{x}-{o}.webp')
        if o=='l': im.resize((640,400),Image.LANCZOS).save(f'{D}{x}-k.webp',quality=80,method=6); n+=os.path.getsize(f'{D}{x}-k.webp')
print(n//1024,'KB'); print({x:os.path.getsize(D+x)//1024 for x in sorted(os.listdir(D))})
