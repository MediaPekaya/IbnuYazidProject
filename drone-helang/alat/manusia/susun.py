import json
from prompt import P
W={'l1':'navy polo shirt, khaki chinos, grey sneakers with white soles, short neat black hair','l2':'zippered hoodie, cargo pants, athletic shoes, short black hair','l3':'dark blue security guard uniform, tactical belt, black boots, short black hair','l4':'short-sleeved collared shirt, dark trousers, leather shoes, short grey-streaked hair','w1':'casual blouse, straight-cut jeans, flat sneakers, black hair tied back','w2':'cropped jacket, cargo pants, sneakers, black hair','w3':'modern hijab covering all hair and neck, long-sleeved tunic, straight-cut trousers, casual shoes','w4':'cardigan, blouse, long trousers, flat shoes, grey-streaked hair in a neat bun'}
B="Rotate the character 180 degrees: full-body back view of the exact same person seen from directly behind, facing away from the camera, the face is not visible. Same neutral A-pose, same scale and framing, identical clothes: {}. Flat even studio lighting, plain grey background."
S="Rotate the character 90 degrees: full-body exact side profile view of the same person facing left, seen from their left side, arms hanging straight down at the side, same scale and framing, identical clothes: {}. Flat even studio lighting, plain grey background."
D=[dict(o=f'd_{k}.png',p=P[k],w=960,h=1280,s=42) for k in P if k!='l1']
V=[dict(o=f'v_{k}_{n}.png',p=t.format(W[k]),w=768,h=1024,s=1,r=[f'r_{k}.png']) for k in P for n,t in(('b',B),('s',S))]
json.dump(D,open('k_depan.json','w')); json.dump(V,open('k_pandang.json','w'))
