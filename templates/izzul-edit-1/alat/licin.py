#!/usr/bin/env python3
"""Bina rakaman latar 120fps (atau 60) yang benar-benar licin daripada rakaman 24 hingga 50fps, dengan aliran optik.
  pip install opencv-python-headless numpy
  python3 alat/licin.py masuk.mp4 keluar.mp4 [--fps 120] [--kadar 25] [--saat 20] [--vf "scale=...,crop=..."]
--kadar: bilangan bingkai asal yang dimainkan sesaat (lebih rendah = gerakan lebih perlahan). Lalai: kadar asal."""
import argparse,subprocess,sys,numpy as np,cv2
p=argparse.ArgumentParser();p.add_argument('masuk');p.add_argument('keluar');p.add_argument('--fps',type=int,default=120);p.add_argument('--kadar',type=float);p.add_argument('--saat',type=float);p.add_argument('--vf',default='null');o=p.parse_args();cv2.setNumThreads(1)
q=lambda e:subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream='+e,'-of','csv=p=0',o.masuk],capture_output=True,text=True).stdout.strip().strip(',')
a,b=q('r_frame_rate').split('/');kadar=o.kadar or float(a)/float(b)
png=subprocess.run(['ffmpeg','-v','error','-i',o.masuk,'-vf',o.vf,'-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout
H,W=cv2.imdecode(np.frombuffer(png,np.uint8),1).shape[:2]
I=subprocess.Popen(['ffmpeg','-v','error','-i',o.masuk,'-vf',o.vf,'-fps_mode','passthrough','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=subprocess.PIPE)
O=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(o.fps),'-i','-','-c:v','libx264','-crf','14','-preset','ultrafast','-pix_fmt','yuv420p',o.keluar],stdin=subprocess.PIPE)
def baca():
    d=I.stdout.read(W*H*3);return np.frombuffer(d,np.uint8).reshape(H,W,3) if len(d)==W*H*3 else None
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST);w,h=W//2,H//2;X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
kecil=lambda x:cv2.resize(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY),(w,h),interpolation=cv2.INTER_AREA)
def besar(f):return cv2.resize(f,(W,H))*np.float32([W/w,H/h])
def warp(x,f,k):return cv2.remap(x,X-f[...,0]*k,Y-f[...,1]*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
A=baca();ga=kecil(A);B=baca();i=n=0;had=o.saat*o.fps if o.saat else 1e9
while B is not None and n<had:
    f=None
    while n/o.fps*kadar<i+1-1e-6 and n<had:
        t=n/o.fps*kadar-i
        if t<.02:R=A
        else:
            if f is None:gb=kecil(B);f=besar(D.calc(ga,gb,None));g=besar(D.calc(gb,ga,None))
            R=cv2.addWeighted(warp(A,f,t),1-t,warp(B,g,1-t),t,0)
        O.stdin.write(R.tobytes());n+=1
    A=B;ga=kecil(A);B=baca();i+=1
I.kill();O.stdin.close();sys.exit(O.wait() or print('siap',o.keluar,n,'bingkai',round(n/o.fps,2),'s'))
