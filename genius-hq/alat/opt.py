import struct,json,io,sys,copy
from PIL import Image
def run(n,out):
    b=open(f'm/{n}.vrm','rb').read();L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);B=b[28+L:]
    bv=j['bufferViews'];ac=j['accessors'];V=j['extensions']['VRM'];CS={5121:1,5123:2,5125:4,5126:4};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def raw(a):
        a=ac[a];q=bv[a['bufferView']];o=q.get('byteOffset',0)+a.get('byteOffset',0);e=CS[a['componentType']]*NC[a['type']];s=q.get('byteStride',e)
        return B[o:o+e*a['count']] if s==e else b''.join(B[o+i*s:o+i*s+e] for i in range(a['count']))
    nb=[];nbv=[];nac=[];mp={};pos=0
    def put(d):
        nonlocal pos
        while pos%4: nb.append(b'\0');pos+=1
        nbv.append({'buffer':0,'byteOffset':pos,'byteLength':len(d)});nb.append(d);pos+=len(d);return len(nbv)-1
    def acc(i):
        if i not in mp:
            a={k:v for k,v in ac[i].items() if k not in('bufferView','byteOffset')};a['bufferView']=put(raw(i));nac.append(a);mp[i]=len(nac)-1
        return mp[i]
    # morphs in use, per mesh
    used={}
    for g in V['blendShapeMaster']['blendShapeGroups']:
        for x in g['binds']: used.setdefault(x['mesh'],set()).add(x['index'])
    for mi,M in enumerate(j['meshes']):
        u=sorted(used.get(mi,[]));re={o:k for k,o in enumerate(u)};gr={}
        for p in M['primitives']:
            key=(p['material'],json.dumps(p['attributes'],sort_keys=True))
            gr.setdefault(key,[]).append(p)
        np=[]
        for ps in gr.values():
            p=ps[0];idx=[]
            for x in ps:
                a=ac[x['indices']];idx+=struct.unpack('<%d%s'%(a['count'],{5121:'B',5123:'H',5125:'I'}[a['componentType']]),raw(x['indices']))
            nac.append({'bufferView':put(struct.pack('<%dI'%len(idx),*idx)),'componentType':5125,'count':len(idx),'type':'SCALAR'});ii=len(nac)-1
            q={'mode':4,'material':p['material'],'indices':ii,'attributes':{k:acc(v) for k,v in p['attributes'].items() if k!='TANGENT'}}
            if u and p.get('targets'): q['targets']=[{'POSITION':acc(p['targets'][t]['POSITION'])} for t in u]
            np.append(q)
        M['primitives']=np;M.pop('weights',None)
        if 'extras' in M: M['extras']={'targetNames':[str(t) for t in u]}
        for g in V['blendShapeMaster']['blendShapeGroups']:
            for x in g['binds']:
                if x['mesh']==mi: x['index']=re[x['index']]
    for nd in j['nodes']: nd.pop('weights',None)
    for s in j.get('skins',[]):
        if 'inverseBindMatrices' in s: s['inverseBindMatrices']=acc(s['inverseBindMatrices'])
    for m in V['materialProperties']:
        for k in('_BumpMap','_OutlineWidthTexture','_ReceiveShadowTexture','_ShadingGradeTexture'): m['textureProperties'].pop(k,None)
    for m in j['materials']: m.pop('normalTexture',None);m.pop('emissiveTexture',None)
    use=set()
    for m in V['materialProperties']: use|=set(m['textureProperties'].values())
    for m in j['materials']:
        t=m.get('pbrMetallicRoughness',{}).get('baseColorTexture');
        if t: use.add(t['index'])
    ui={j['textures'][t]['source'] for t in use};V['meta'].pop('texture',None)
    for i,im in enumerate(j['images']):
        q=bv[im['bufferView']];d=B[q['byteOffset']:q['byteOffset']+q['byteLength']];o=io.BytesIO()
        if i in ui:
            I=Image.open(io.BytesIO(d)).convert('RGBA');nm=im.get('name','')
            cap=1024 if any(k in nm for k in('Body','Tops','Onepiece','Face_00','Bottoms')) else 512
            s=min(1,cap/max(I.size));I=I.resize((max(1,round(I.width*s)),max(1,round(I.height*s))),Image.LANCZOS)
            I.save(o,'WEBP',quality=88,alpha_quality=90,method=6,exact=True)
        else: Image.new('RGBA',(1,1),(0,0,0,255)).save(o,'WEBP',lossless=True)
        im['bufferView']=put(o.getvalue());im['mimeType']='image/webp'
    j['accessors']=nac;j['bufferViews']=nbv;D=b''.join(nb);D+=b'\0'*(-len(D)%4);j['buffers']=[{'byteLength':len(D)}]
    J=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();J+=b' '*(-len(J)%4)
    o=struct.pack('<4sII',b'glTF',2,28+len(J)+len(D))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(D),b'BIN\0')+D
    open(f'opt/{out}.vrm','wb').write(o);print(n,len(b)//1024,'->',len(o)//1024,'KB prims',sum(len(M['primitives']) for M in j['meshes']))
for a,c in [('HairSample_Male','hud'),('Sakurada_Fumiriya','rompi'),('Darkness_Shibu','malam'),('HairSample_Female','putih'),('Victoria_Rubin','manis'),('Vivi','hijau')]: run(a,c)
