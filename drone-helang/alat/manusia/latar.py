import sys; from PIL import Image; from rembg import remove,new_session
s=new_session(sys.argv[1]); 
for f in sys.argv[2:]: remove(Image.open(f).convert('RGB'),session=s,post_process_mask=False).save(f.replace('.png','_a.png')); print(f)
