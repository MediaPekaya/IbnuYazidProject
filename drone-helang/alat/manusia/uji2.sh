cd "${KERJA:?folder kerja}"; k=$1; timeout 200 python3 bakar.py $k > jk_$k.log 2>&1; grep "Error\|padan" jk_$k.log; timeout 60 python3 rangka.py $k $2 | tail -1; timeout 60 node foto.cjs $k 'badan,muka'; python3 -c "
from PIL import Image
a=Image.open('f_${k}_badan.png').convert('RGB'); b=Image.open('f_${k}_muka.png').convert('RGB'); c=Image.new('RGB',(1600,1560)); c.paste(b.crop((0,240,1600,900)),(0,0)); c.paste(a,(0,660)); c.save('gu_$k.jpg',quality=92)"
