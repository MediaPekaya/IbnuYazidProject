import sys; from PIL import Image
K=sys.argv[1:]; c=Image.new('RGB',(1600,660*len(K)))
for i,k in enumerate(K): c.paste(Image.open(f'f_{k}_dekat.png').convert('RGB').crop((400,100,1200,900)).resize((660,660)),(0,i*660)); c.paste(Image.open(f'f_{k}_muka.png').convert('RGB').crop((420,300,1160,820)).resize((939,660)),(661,i*660))
c.save('g1.jpg',quality=92)
