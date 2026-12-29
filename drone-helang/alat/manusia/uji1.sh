k=$1; cd "${KERJA:?folder kerja}"; (timeout 90 python3 bakar.py $k 2>&1 | grep -v "Warn\|laras" | tail -6) ; timeout 30 python3 rangka.py $k $2 | tail -1; timeout 60 node foto.cjs $k 'badan,muka'; python3 -c "
from PIL import Image
a=Image.open('f_${k}_badan.png').convert('RGB'); b=Image.open('f_${k}_muka.png').convert('RGB'); c=Image.new('RGB',(1600,1800)); c.paste(a); c.paste(b,(0,900)); c.save('g_$k.jpg',quality=92)"
