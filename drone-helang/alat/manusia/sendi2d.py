import sys,json,mediapipe as mp
from PIL import Image
from mediapipe.tasks import python as mpt; from mediapipe.tasks.python import vision as v
L=v.PoseLandmarker.create_from_options(v.PoseLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path='wt/mp/pose.task')))
for f in sys.argv[1:]:
    w,h=Image.open(f).size; r=L.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=__import__('numpy').array(Image.open(f).convert('RGB')))); J=[[p.x*w,p.y*h,p.visibility] for p in r.pose_landmarks[0]]; json.dump(J,open(f.replace('.png','_j.json'),'w')); print(f,[tuple(round(x) for x in J[i][:2]) for i in (0,11,12,13,14,15,16,23,24,25,26,27,28)])
