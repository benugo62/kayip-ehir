import warnings;warnings.filterwarnings('ignore')
import numpy as np,json,io,os,sys
from getpack import pack,A
from glb import G
from PIL import Image
import anim
BM,B=pack('base.pack');TM,TA=pack('targets.pack');CAT=json.load(open(A+'catalog.json'))
BASE=B['positions'].reshape(-1,3).astype(np.float64)
def target(k):
    s,n,sc=TM['targets'][k];sl=slice(s,s+n)
    f=lambda c:(TA[c+'lo'][sl].astype(np.int32)|(TA[c+'hi'][sl].astype(np.int32)<<8))
    def dec(c):
        v=f(c).astype(np.uint16).astype(np.int16).astype(np.int64);return (np.cumsum(v)&0xffff).astype(np.uint16).astype(np.int16).astype(float)*sc
    D=np.zeros_like(BASE);D[np.cumsum(TA['idx'][sl].astype(np.int64))]=np.stack([dec('x'),dec('y'),dec('z')],1);return D
KEEP=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head']
for s in 'LR':
    KEEP+=[x+'.'+s for x in('eye','clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','pelvis','upperleg01','upperleg02','lowerleg01','lowerleg02','foot')]
    KEEP+=[f'finger{i}-{k}.{s}' for i in range(1,6) for k in(1,2,3)]
KS=set(KEEP);BN=[b['name'] for b in BM['bones']];PAR={b['name']:b['parent'] for b in BM['bones']}
def up(b):
    while b not in KS:b=PAR[b]
    return b
ORDER=[]
def add(b):
    if b in ORDER:return
    p=PAR[b]and up(PAR[b])
    if p:add(p)
    ORDER.append(b)
for b in KEEP:add(b)
PARENT={b:(up(PAR[b]) if PAR[b] else None) for b in ORDER}
IDX={b:i for i,b in enumerate(ORDER)}
WMAT=np.zeros((len(BASE),len(ORDER)))
mp=np.array([IDX[up(b)] for b in BN]);off=B['wOff']
rows=np.repeat(np.arange(len(BASE)),np.diff(off));np.add.at(WMAT,(rows,mp[B['wBone']]),B['wVal'])
TRI_EXPR={'blink':['eye-left-closure','eye-right-closure'],'worry':['eyebrows-left-inner-up','eyebrows-right-inner-up'],'frown':['eyebrows-left-down','eyebrows-right-down'],'wide':['eye-left-opened-up','eye-right-opened-up','eyebrows-left-up','eyebrows-right-up'],'open':['mouth-open'],'smile':['mouth-corner-puller'],'sad':['mouth-depression']}
def normals(P,F):
    n=np.zeros_like(P);a=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for i in range(3):np.add.at(n,F[:,i],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def tris(sz,fv,fu):
    sz=sz.astype(np.int64);o=np.concatenate([[0],np.cumsum(sz)]).astype(np.int64);V=[];U=[]
    for k in (3,4):
        i=np.where(sz==k)[0]
        for t in ([0,1,2],[0,2,3])[:k-2]:V.append(np.stack([fv[o[i]+x] for x in t],1));U.append(np.stack([fu[o[i]+x] for x in t],1))
    return np.concatenate(V),np.concatenate(U)
def find(kind,i):return next(x for x in CAT[kind] if x['id']==i)
def skinnormal(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255;l=a@[.3,.59,.11];from PIL import ImageFilter
    B=lambda x,r:np.asarray(Image.fromarray((x.clip(0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
    h=(l-B(l,5))*1.0+(B(l,1)-B(l,2))*.8+np.random.default_rng(1).normal(size=l.shape)*.006;h=B(h+.5,.7)-.5;gx=np.roll(h,-1,1)-np.roll(h,1,1);gy=np.roll(h,1,0)-np.roll(h,-1,0);k=6.;n=np.stack([-gx*k,-gy*k,np.ones_like(l)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return Image.fromarray(((n*.5+.5)*255).astype(np.uint8))
def img(name,size=1024,tint=None,q=88,fn=None,png=False):
    p=A+'textures/'+name
    if not os.path.exists(p):p=A+'web/textures/'+name
    im=Image.open(p)
    if max(im.size)>size:im=im.resize([size*x//max(im.size) for x in im.size],Image.LANCZOS)
    if fn:im=fn(im)
    o=io.BytesIO()
    if im.mode in('RGBA','LA','P') and png:im.convert('RGBA').save(o,'WEBP',quality=q)
    else:im.convert('RGB').save(o,'JPEG',quality=q)
    return o.getvalue()
def build(out,morphs,parts,skin,anims,scale=1.0,headscale=1.0,skinfn=None,eye='brown',mats={},morphnames=('blink','worry','frown','wide','open','smile','sad')):
    P=BASE.copy()
    for k,w in morphs.items():P+=w*target(k)
    if headscale!=1:
        c=P[BM['joints']['head____head']].mean(0);w=WMAT[:,IDX['head']]+WMAT[:,IDX['eye.L']]+WMAT[:,IDX['eye.R']];P+= (P-c)*(headscale-1)*w[:,None]
    P*=.1*scale
    jt=lambda n:P[BM['joints'][n]].mean(0)
    vis=B['regions']<255
    f0=P[:13380][:,1].min();P[:,1]-=f0
    J={b:jt(b+'____head') for b in ORDER};TL={b:jt(b+'____tail') for b in ORDER}
    EX={k:sum(target('expression/units/african/'+x) for x in v)*.1*scale*headscale for k,v in TRI_EXPR.items() if k in morphnames}
    g=G();j=g.j;nb=len(ORDER)
    for b in ORDER:
        p=PARENT[b];t=J[b]-(J[p] if p else 0);j['nodes'].append(dict(name=b.replace('.','_'),translation=[float(x) for x in t]))
    for b in ORDER:
        c=[IDX[x] for x in ORDER if PARENT[x]==b]
        if c:j['nodes'][IDX[b]]['children']=c
    ibm=np.tile(np.eye(4,dtype=np.float32),(nb,1,1));ibm[:,3,:3]=-np.array([J[b] for b in ORDER]);
    j['skins'].append(dict(joints=list(range(nb)),skeleton=0,inverseBindMatrices=g.acc(ibm.reshape(nb,16).astype(np.float32),'MAT4')))
    j['scenes'][0]['nodes'].append(0);hidden=np.zeros(len(BASE),bool);meshes=[]
    for kind,i in parts:
        c=find(kind,i) if kind!='eyes' else dict(file=CAT['eyeMesh'],material=find('eyes',eye)['material'],id='eyes')
        m,a=pack(c['file']);r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3).astype(float);o=a['offsets'].reshape(-1,3).astype(float)
        P0=P[r]; sc=np.array([abs(P[s[0]][k]-P[s[1]][k])/s[2] for k,s in enumerate(m['scale'])]) if m.get('scale') else np.full(3,.1*scale)
        V=(P0*w[...,None]).sum(1)+o*sc;WW=(WMAT[r]*w[...,None]).sum(1).clip(0)
        E={k:(e[r]*w[...,None]).sum(1) for k,e in EX.items()}
        if kind in('outfits','shoes') and len(a.get('deleteVerts',[])):hidden[a['deleteVerts']]=True
        meshes.append((kind,c,V,WW,E,*tris(a['faceSizes'],a['faceVerts'],a['faceUVs']),a['uvs'].reshape(-1,2)))
    fv=B['faceVerts'].reshape(-1,4);fu=B['faceUVs'].reshape(-1,4)
    ok=vis[fv].all(1)&~hidden[fv].all(1);sz=np.full(ok.sum(),4)
    meshes.insert(0,('skin',dict(id='skin'),P,WMAT,EX,*tris(sz,fv[ok].ravel(),fu[ok].ravel()),B['uvs'].reshape(-1,2)))
    for kind,c,V,WW,E,tv,tu,uv in meshes:
        n=normals(V,tv)
        key=tv.astype(np.int64)*100000+tu;uq,inv=np.unique(key.ravel(),return_inverse=True);vi=uq//100000;ui=uq%100000
        W=WW[vi];o=np.argsort(-W,1)[:,:4];ww=np.take_along_axis(W,o,1);ww/=np.maximum(ww.sum(1,keepdims=True),1e-9)
        w8=np.round(ww*255).astype(np.int32);w8[:,0]+=255-w8.sum(1)
        u=uv[ui].astype(np.float32).copy();u[:,1]=1-u[:,1]
        at=dict(POSITION=g.acc(V[vi].astype(np.float32),'VEC3',mm=True),NORMAL=g.acc(n[vi].astype(np.float32),'VEC3'),TEXCOORD_0=g.acc(u,'VEC2'),JOINTS_0=g.acc(o.astype(np.uint8),'VEC4'),WEIGHTS_0=g.acc(w8.astype(np.uint8),'VEC4',norm=True))
        ix=inv.reshape(-1,3).ravel();ix=ix.astype(np.uint16 if len(vi)<65535 else np.uint32)
        pr=dict(attributes=at,indices=g.acc(ix,'SCALAR'));me=dict(name=c['id'],primitives=[pr])
        if kind in('skin','eyelashes','eyebrows','teeth') and E:
            pr['targets']=[dict(POSITION=g.acc(E[k][vi].astype(np.float32),'VEC3',mm=True)) for k in E];me['extras']=dict(targetNames=list(E));me['weights']=[0]*len(E)
        M=dict(c.get('material',{}));M.update(mats.get(c['id'],{}));mat=dict(name=kind+'_'+c['id'],pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=M.get('roughness',.55)))
        if kind=='skin':mat['pbrMetallicRoughness']['baseColorTexture']=dict(index=g.tex(data=img(skin,2048,fn=skinfn,q=90)));mat['normalTexture']=dict(index=g.tex(data=img(skin,1024,fn=skinnormal,q=90)))
        else:
            al=M.get('alpha')=='mask';mat['pbrMetallicRoughness']['baseColorTexture']=dict(index=g.tex(data=img(M['diffuse'],M.get('size',1024 if kind=='outfits' else 512),fn=M.get('fn'),png=al)))
            if al:mat['alphaMode']='MASK';mat['alphaCutoff']=M.get('cut',.4)
            if M.get('doubleSided') or kind=='outfits':mat['doubleSided']=True
            if M.get('normal'):mat['normalTexture']=dict(index=g.tex(data=img(M['normal'],1024)))
        j['materials'].append(mat);pr['material']=len(j['materials'])-1
        j['meshes'].append(me);j['nodes'].append(dict(name=kind+'_'+c['id'],mesh=len(j['meshes'])-1,skin=0));j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    info={}
    for nm,kw in anims.items():
        kw=dict(kw);r=anim.retarget(kw.pop('src'),kw.pop('a'),kw.pop('b'),J,TL,ORDER,PARENT,**kw);ta=g.acc((np.arange(r['T'])/r['fps']).astype(np.float32),'SCALAR',mm=True);S=[];C=[]
        for b in ORDER:
            q=r['rot'][b]
            if np.abs(q-q[0]).max()<1e-4:
                if np.abs(q[0]-[0,0,0,1]).max()<1e-4:continue
                t1=g.acc(np.zeros(1,np.float32),'SCALAR',mm=True);q=q[:1]
            else:t1=ta
            S.append(dict(input=t1,output=g.acc(np.round(q*32767).astype(np.int16),'VEC4',norm=True)));C.append(dict(sampler=len(S)-1,target=dict(node=IDX[b],path='rotation')))
        S.append(dict(input=ta,output=g.acc(r['pos'],'VEC3')));C.append(dict(sampler=len(S)-1,target=dict(node=0,path='translation')))
        j['animations'].append(dict(name=nm,samplers=S,channels=C));info[nm]=dict(speed=round(r['speed'],3),dur=round((r['T']-1)/r['fps'],3))
    j['scenes'][0]['extras']=dict(anims=info,height=float(P[:13380][vis[:13380]][:,1].max()))
    g.save(out);print(out,os.path.getsize(out)//1024,'KB boy %.2f m'%j['scenes'][0]['extras']['height'],info);return P,J
