"""daftar lukisan kepada liat berwarna dengan aliran optik; pulangkan fungsi (x,y piksel liat) → (x,y piksel lukisan)"""
import cv2,numpy as np; from scipy import ndimage as nd
def alir(A,T,halus=2.5,warna=(0,1),kaki=2,kulit=False): # warna: julat ketinggian (pecahan) yang warna liatnya boleh dipercayai; di luar itu hanya bentuk luar digunakan
    """A lukisan, T liat berwarna; kedua-duanya float 0..1, saiz sama"""
    def sedia(Q,h):
        if kulit: # baju kelabu di atas latar kelabu: ambang rendah + tepi, semua bahagian besar dikekalkan
            r_=np.concatenate([Q[:,:6],Q[:,-6:]],1); bg_=np.median(r_,1); bg_=nd.gaussian_filter1d(bg_,20,axis=0,mode='nearest')[:,None]; d_=np.abs(nd.gaussian_filter(Q,(.8,.8,0))-bg_).max(2); m=nd.binary_closing(d_>.028,iterations=3); m=nd.binary_opening(nd.binary_fill_holes(m),iterations=2); l,n=nd.label(m); c_=np.bincount(l.ravel()); c_[0]=0; m=np.isin(l,np.where(c_>c_.max()*.02)[0]); L=cv2.cvtColor(np.where(m[...,None],Q,1.).astype(np.float32),cv2.COLOR_RGB2LAB); return m,L
        b=np.median(Q[:40].reshape(-1,3),0); m=nd.binary_opening(np.abs(Q-b).max(2)>h,iterations=1); l,n=nd.label(m); m=l==(np.bincount(l.ravel())[1:].argmax()+1) if n else m; m=nd.binary_fill_holes(m) & (np.abs(Q-b).max(2)>h*.5); L=cv2.cvtColor(np.where(m[...,None],Q,1.).astype(np.float32),cv2.COLOR_RGB2LAB); return m,L
    ma,La=sedia(A,.07); mt,Lt=sedia(T,.03); H,W=mt.shape; alir.topeng=ma
    # saluran: topeng, kecerahan, kehangatan (kulit lawan kain): dijumlah dalam satu gambar kelabu tiga kali
    ch=lambda m,L:[np.where(m,60,255),np.where(m,np.clip(L[...,0]*2,0,200),255),np.where(m,np.clip(40+(L[...,1]+L[...,2])*3,0,220),255)]
    y=np.arange(H)/H; u_=(np.clip((y-warna[0])/.02,0,1)*np.clip((warna[1]-y)/.02,0,1))[:,None]
    if kulit: # hanya bentuk luar dan sempadan kulit (rambut atau baju kelabu mudah terkeliru dengan latar)
        ch=lambda m,L:[np.where(m,60,255),np.where(m,60,255),np.where(m,np.clip(20+np.maximum(0,L[...,1]+L[...,2]-9)*6,0,150),255)]
    ch0=ch; ch=lambda m,L:[(q*u_+(1-u_)*np.where(m,60,255)) for q in ch0(m,L)]
    F=np.zeros((H,W,2),np.float32)
    for sg in (6,3,1.5):
        d=np.zeros_like(F); 
        for a,t in zip(ch(ma,La),ch(mt,Lt)):
            a=nd.gaussian_filter(a.astype(np.float32),sg); t=nd.gaussian_filter(t.astype(np.float32),sg); yy,xx=np.mgrid[:H,:W].astype(np.float32); aw=cv2.remap(a,xx+F[...,0],yy+F[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(1); D.setVariationalRefinementAlpha(40.); f=D.calc(t.astype(np.uint8),aw.astype(np.uint8),None); d+=f/3
        F+=d; F=np.stack([nd.gaussian_filter(nd.median_filter(F[...,i],9),halus) for i in (0,1)],-1)
    z=mt&((np.arange(H)/H>kaki)[:,None]) # kasut dianjak sebagai satu benda, tidak diregangkan
    if z.sum()>60:
        yz=np.where(z.any(1))[0]; ya=np.where(ma.any(1))[0]; s=np.clip((np.arange(H)/H-kaki+.012)/.02,0,1)[:,None]; l=W//2; tf=np.array([np.median(F[...,0][z]),0.]) ; tf[1]=ya[-1]-yz[-1]; F=F*(1-s[...,None])+tf*s[...,None]
    F=np.clip(F,-34,34).astype(np.float32); print('alir purata %.1f px'%np.abs(F[mt]).mean())
    return F,lambda x,y:(x+nd.map_coordinates(F[...,0],[y-.5,x-.5],order=1,mode='nearest'),y+nd.map_coordinates(F[...,1],[y-.5,x-.5],order=1,mode='nearest'))
if __name__=='__main__':
    import sys; from PIL import Image; o=[]
    for k in sys.argv[1:]:
        for v in 'lrb':
            try: A=Image.open(f'v_{k}_{v}.png').convert('RGB')
            except Exception: continue
            T=Image.open(f't_{k}_w{v}.png').convert('RGB').resize(A.size); a,t=[np.asarray(q).astype(np.float32)/255 for q in(A,T)]; F,_=alir(a,t); yy,xx=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32); w=cv2.remap(a,xx+F[...,0],yy+F[...,1],cv2.INTER_LINEAR); o+=[np.hstack([w,(a+t)/2,(w+t)/2])]
    h=max(x.shape[0] for x in o); o=np.hstack([x[:h] for x in o]); Image.fromarray((o*255).astype(np.uint8)).save('g1.jpg',quality=88)
