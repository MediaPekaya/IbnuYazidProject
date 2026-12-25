import os,sys; from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); D=H+'/../../public/aset/reka/'; n=0
for x in 'gunung lumba pelan bola angkasa geo korporat rasmi minit laporan pejabat'.split():
    for o in 'lp':
        f=next(p for p in (f'{H}/{d}/{x}-{o}.png' for d in ('tajam','akhir','uji')) if os.path.exists(p))
        im=Image.open(f).convert('RGB'); im.save(f'{D}{x}-{o}.webp',quality=88,method=6); n+=os.path.getsize(f'{D}{x}-{o}.webp')
print(n//1024,'KB'); print({x:os.path.getsize(D+x)//1024 for x in sorted(os.listdir(D))})
