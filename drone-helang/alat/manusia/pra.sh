# gambar depan → matte, sendi, potongan kepala
cd "${KERJA:?folder kerja}"; for k in "$@"; do cp d_$k.png g_$k.png; done
python3 latar.py isnet-general-use $(for k in "$@"; do echo g_$k.png; done) 2>&1 | grep -v onnx; python3 sendi2d.py $(for k in "$@"; do echo g_$k.png; done) 2>/dev/null; python3 kepala.py "$@"
python3 - "$@" <<'P'
import sys; from PIL import Image
for k in sys.argv[1:]: im=Image.open(f'g_{k}.png').convert('RGB'); b=Image.open(f'g_{k}_a.png').getchannel('A').getbbox(); h=b[3]-b[1]; cx=(b[0]+b[2])/2; w=h*1.06*.75; im.crop((int(cx-w/2),int(b[1]-h*.03),int(cx+w/2),int(b[3]+h*.03))).resize((768,1024),Image.LANCZOS).save(f'r_{k}.png')
P
