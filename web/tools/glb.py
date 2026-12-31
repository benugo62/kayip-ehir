import json,struct,numpy as np
class G:
    def __init__(s):
        s.j=dict(asset=dict(version='2.0',generator='kayip-sehir'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)],accessors=[],bufferViews=[],skins=[],animations=[]);s.b=bytearray()
    def view(s,d,t=None):
        while len(s.b)%4:s.b.append(0)
        v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d))
        if t:v['target']=t
        s.b+=d;s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,a,ty,ct=None,norm=False,mm=False,t=None):
        a=np.ascontiguousarray(a);c={'float32':5126,'uint32':5125,'uint16':5123,'uint8':5121,'int16':5122,'int8':5120}[str(a.dtype)]
        d=dict(bufferView=s.view(a.tobytes(),t),componentType=c,count=len(a) if ty!='SCALAR' else a.size,type=ty)
        if norm:d['normalized']=True
        if mm:
            x=a.reshape(d['count'],-1);d['min']=x.min(0).tolist();d['max']=x.max(0).tolist()
        s.j['accessors'].append(d);return len(s.j['accessors'])-1
    def tex(s,path=None,data=None,mime=None):
        data=data or open(path,'rb').read();mime=mime or('image/png' if data[:4]==b'\x89PNG' else 'image/jpeg' if data[:2]==b'\xff\xd8' else 'image/webp')
        s.j['images'].append(dict(bufferView=s.view(data),mimeType=mime));s.j['textures'].append(dict(source=len(s.j['images'])-1,sampler=0));return len(s.j['textures'])-1
    def save(s,f):
        s.j['buffers']=[dict(byteLength=len(s.b))];J={k:v for k,v in s.j.items() if v!=[]}
        js=json.dumps(J,separators=(',',':')).encode();js+=b' '*(-len(js)%4);b=bytes(s.b)+b'\0'*(-len(s.b)%4)
        open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b)
