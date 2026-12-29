python3 - $1 <<'P'
import sys; from PIL import Image
k=sys.argv[1]; g=Image.open(f'g_{k}.jpg'); r=Image.open(f'f_{k}_gerak.png').convert('RGB'); r=r.resize((1600,int(r.height*1600/r.width))); h=700; c=Image.new('RGB',(1600,900+h+r.height)); c.paste(g.crop((0,0,1600,900)),(0,0)); c.paste(g.crop((0,1000,1600,1700)),(0,900)); c.paste(r,(0,900+h)); c.save('g1.jpg',quality=90)
P
