import sys,time,os
sys.path.insert(0,os.path.dirname(__file__))
import bpy
from asas3d import *
import adegan3d as A
nama=sys.argv[1]; mod=sys.argv[2]; q=sys.argv[3] if len(sys.argv)>3 else 'uji'
s=mula(); KAM=getattr(A,nama)(s); s=bpy.context.scene
for v in (['l','p'] if mod=='lp' else [mod]):
    s.camera=kamera(**KAM[v]); w,h=((2560,1600) if v=='l' else (1350,2400)) if q=='tajam' else (1920,1200) if v=='l' else (900,1600); k={'uji':.34,'akhir':1,'tajam':1}[q]
    s.render.threads_mode="FIXED"; s.render.threads=2; s.render.resolution_x=int(w*k); s.render.resolution_y=int(h*k); s.cycles.samples={'uji':28,'akhir':18,'tajam':12}[q]; s.cycles.adaptive_threshold=.12 if q=='tajam' else .1; s.render.image_settings.file_format='PNG'; s.render.filepath=f'{os.path.dirname(os.path.abspath(__file__))}/{q}/{nama}-{v}.png'; t=time.time(); os.makedirs(os.path.dirname(s.render.filepath),exist_ok=True); bpy.ops.render.render(write_still=True); print('SIAP',nama,v,round(time.time()-t),'s',flush=True)
