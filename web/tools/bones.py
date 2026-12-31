import numpy as np,os
from vtp import vtp
from glb import G
import anim
from chars import ORDER,PARENT,IDX,normals
M=np.array([[0,0,-1],[0,1,0],[1,0,0.]])
def weld(v,f,g):
    k=np.round(v/g).astype(np.int64);u,i,c=np.unique(k,axis=0,return_inverse=True,return_counts=True);i=i.ravel()
    n=np.zeros((len(u),3));np.add.at(n,i,v);n/=c[:,None];f=i[f];ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f=f[ok]
    s=np.sort(f,1);_,j=np.unique(s,axis=0,return_index=True);return n,f[np.sort(j)]
def smooth(v,f,it=1,l=.3):
    for _ in range(it):
        a=np.zeros_like(v);c=np.zeros(len(v))
        for x,y in((0,1),(1,2),(2,0)):
            np.add.at(a,f[:,x],v[f[:,y]]);np.add.at(c,f[:,x],1);np.add.at(a,f[:,y],v[f[:,x]]);np.add.at(c,f[:,y],1)
        v=v+l*(a/np.maximum(c,1)[:,None]-v)
    return v
hip=np.array([-.0707,-.0661,.0835]);knee=hip+[-.0045,-.3958,0];ank=knee+[0,-.43,0];cal=ank+[-.04877,-.04195,.00792];toe=cal+[.1788,-.002,.00108]
tor=np.array([-.1007,.0815,0]);sh=tor+[.003155,.3715,.17];el=sh+[.0061,-.2904,-.0123]
parts=[]  # name, bone, offset, grid, mirror
def P(n,b,o,g=.0045,side=True,sm=0):parts.append((n,b,np.array(o,float),g,side,sm))
P('r_pelvis','root',[0,0,0],.004);P('sacrum','root',[0,0,0],.003,False)
P('hat_ribs_scap','spine02',tor,.0042,False);P('hat_spine','SPINE',tor,.0048,False);P('hat_skull','head',tor,.0022,False);P('hat_jaw','head',tor,.003,False)
P('ground_r_clavicle','clavicle',tor+[-.012,.365,.0],.003)
P('arm_r_humerus','upperarm01',sh,.002);P('arm_r_ulna','lowerarm01',el,.002);P('arm_r_radius','lowerarm01',el,.002)
for f in '12345':
    if f=='1':
        P('arm_r_1mc','wrist',el,.0032);P('arm_r_thumbprox','wrist',el,.003);P('arm_r_thumbdist','wrist',el,.003)
    else:
        P(f'arm_r_{f}mc','wrist',el,.0036)
        for q in('proxph','midph','distph'):P(f'arm_r_{f}{q}','wrist',el,.003)
P('femur_r','upperleg01',hip,.002);P('tibia_r','lowerleg01',knee,.002);P('fibula_r','lowerleg01',knee,.002);P('talus','foot',ank,.002);P('foot','foot',cal,.0045);P('bofoot','foot',toe,.0045)
# iskelet eklemleri
J={};TL={}
mp=lambda p,s:(M@np.asarray(p,float))*np.array([1 if s=='R' else -1,1,1])
c=lambda p:M@np.asarray(p,float)
sp=[tor*0+[-.10,.03,0],tor+[0,.02,0],tor+[-.02,.10,0],tor+[-.045,.2,0],tor+[-.055,.3,0],tor+[-.04,.385,0]]
J['root']=c([-.07,.0,0]);
for i,b in enumerate(['spine05','spine04','spine03','spine02','spine01']):J[b]=c(sp[i])
J['neck01']=c(tor+[-.03,.41,0]);J['neck02']=c(tor+[-.02,.44,0]);J['neck03']=c(tor+[-.01,.47,0]);J['head']=c(tor+[0,.50,0])
for s in 'LR':
    e=lambda p:mp(p,s)
    J['eye.'+s]=e(tor+[.07,.56,.03]);J['clavicle.'+s]=e(tor+[-.0,.375,.03]);J['shoulder01.'+s]=e(sh+[-.02,.03,-.06]);J['upperarm01.'+s]=e(sh);J['upperarm02.'+s]=e((sh+el)/2)
    J['lowerarm01.'+s]=e(el);J['lowerarm02.'+s]=e(el+[.004,-.13,.03]);J['wrist.'+s]=e(el+[.008,-.255,.065]);J['pelvis.'+s]=e([-.07,-.02,.05]);J['upperleg01.'+s]=e(hip);J['upperleg02.'+s]=e((hip+knee)/2);J['lowerleg01.'+s]=e(knee);J['lowerleg02.'+s]=e((knee+ank)/2);J['foot.'+s]=e(ank);TL['foot.'+s]=e(toe)
    for i in range(1,6):
        for k in(1,2,3):J[f'finger{i}-{k}.{s}']=e(el+[.01,-.33-.03*k,.06+.01*i])
for b in ORDER:TL.setdefault(b,J[b]+np.array([0,-.03,.01]))
def assemble(mul):
  V=[];F=[];W=[];solo={};o=0
  for n,b,off,g,side,sm in parts:
    v,f=vtp(n);v,f=weld(v,f,g*mul);
    if sm:v=smooth(v,f,sm)
    for s in(['R','L'] if side else ['C']):
        p=(v+off)@M.T;ff=f
        if s=='L':p=p*[-1,1,1];ff=f[:,::-1]
        w=np.zeros((len(p),len(ORDER)))
        if b=='SPINE':
            ys=np.array([J[x][1] for x in('root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head')]);nm=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head']
            for i,y in enumerate(p[:,1]):
                k=np.clip(np.searchsorted(ys,y)-1,0,8);t=np.clip((y-ys[k])/(ys[k+1]-ys[k]),0,1);w[i,IDX[nm[k]]]=1-t;w[i,IDX[nm[k+1]]]+=t
        else:w[:,IDX[b if b in IDX else b+'.'+s]]=1
        V.append(p);F.append(ff+o);W.append(w);o+=len(p)
    solo[n]=(v@M.T,f)
  return np.concatenate(V),np.concatenate(F),np.concatenate(W),solo
V,F,W,solo=assemble(1);VL,FL,WL,_=assemble(2.3);y0=V[:,1].min();V[:,1]-=y0;VL[:,1]-=y0
for d in(J,TL):
    for k in d:d[k]=d[k]-[0,y0,0]
def ao(v,n,cell=.011):
    k=np.floor(v/cell).astype(int);mn=k.min(0)-9;sz=k.max(0)-mn+10;g=np.zeros(sz,bool);g[tuple((k-mn).T)]=1
    r=np.random.default_rng(1);D=r.normal(size=(40,3));D/=np.linalg.norm(D,axis=1)[:,None];occ=np.zeros(len(v));tot=np.zeros(len(v))
    for d in D:
        c=n@d;m=c>.15;h=np.zeros(len(v),bool)
        for t in(.03,.045,.06,.08):
            q=np.floor((v+n*.012+d*t)/cell).astype(int)-mn;h|=g[tuple(np.clip(q,0,sz-1).T)]
        occ+=np.where(m,h*c,0);tot+=np.where(m,c,0)
    return 1-occ/np.maximum(tot,1e-6)
def col(v,n):
    a=ao(v,n);r=np.random.default_rng(2);ph=r.random((14,3))*40;fr=r.normal(size=(14,3))*28
    nz=sum(np.sin(v@fr[i]+ph[i,0])*np.sin(v@fr[(i+3)%14]*1.7+ph[i,1]) for i in range(14))/5
    base=np.array([.80,.70,.52]);dirt=np.array([.30,.19,.10]);k=np.clip(.95-a+nz*.22,0,1)[:,None]**1.3;c=base*(1-k)+dirt*k
    return (np.clip(c*(.35+.65*a[:,None]),0,1)**2.2*255).astype(np.uint8)
def rgba(c):return np.concatenate([c,np.full((len(c),1),255,np.uint8)],1)
if __name__=='__main__':
    print('ucgen',len(F),'nokta',len(V))
    g=G();j=g.j
    for b in ORDER:
        p=PARENT[b];j['nodes'].append(dict(name=b.replace('.','_'),translation=[float(x) for x in J[b]-(J[p] if p else 0)]))
    for b in ORDER:
        c=[IDX[x] for x in ORDER if PARENT[x]==b]
        if c:j['nodes'][IDX[b]]['children']=c
    ib=np.tile(np.eye(4,dtype=np.float32),(len(ORDER),1,1));ib[:,3,:3]=-np.array([J[b] for b in ORDER]);j['skins'].append(dict(joints=list(range(len(ORDER))),skeleton=0,inverseBindMatrices=g.acc(ib.reshape(-1,16),'MAT4')))
    j['materials'].append(dict(name='bone',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.75)));j['scenes'][0]['nodes']=[0]
    for nm,V_,F_,W_ in(('skeleton',V,F,W),('skeleton_lo',VL,FL,WL)):
        N=normals(V_,F_);C=rgba(col(V_,N));print(nm,len(F_));o=np.argsort(-W_,1)[:,:4];w=np.take_along_axis(W_,o,1);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
        j['meshes'].append(dict(name=nm,primitives=[dict(attributes=dict(POSITION=g.acc(V_.astype(np.float32),'VEC3',mm=True),NORMAL=g.acc(N.astype(np.float32),'VEC3'),COLOR_0=g.acc(C,'VEC4',norm=True),JOINTS_0=g.acc(o.astype(np.uint8),'VEC4'),WEIGHTS_0=g.acc(w8.astype(np.uint8),'VEC4',norm=True)),indices=g.acc(F_.ravel().astype(np.uint16),'SCALAR'),material=0)]))
        j['nodes'].append(dict(name=nm,mesh=len(j['meshes'])-1,skin=0));j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    for nm,ps in dict(skull=['hat_skull','hat_jaw'],skull_lo=['hat_skull','hat_jaw'],femur=['femur_r'],humerus=['arm_r_humerus'],pelvisb=['r_pelvis','sacrum'],ribs=['hat_ribs_scap']).items():
        vs=[];fs=[];o0=0
        for p in ps:
            v,f=solo[p]
            if nm=='skull':v,f=weld(v,f,.0045 if p=='hat_skull' else .006)
            if nm=='skull_lo':v,f=weld(v,f,.0125)
            vs.append(v);fs.append(f+o0);o0+=len(v)
        v=np.concatenate(vs);f=np.concatenate(fs);v=v-(v.min(0)+v.max(0))/2;n=normals(v,f);print(nm,len(f))
        j['meshes'].append(dict(name=nm,primitives=[dict(attributes=dict(POSITION=g.acc(v.astype(np.float32),'VEC3',mm=True),NORMAL=g.acc(n.astype(np.float32),'VEC3'),COLOR_0=g.acc(rgba(col(v,n)),'VEC4',norm=True)),indices=g.acc(f.ravel().astype(np.uint16),'SCALAR'),material=0)]));j['nodes'].append(dict(name=nm,mesh=len(j['meshes'])-1));j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    info={}
    for nm,kw in dict(walk=dict(src='91_05',a=200,b=2500,loop=True,inplace=True,period=(1.,1.9)),limp=dict(src='91_25',a=200,b=2900,loop=True,inplace=True,period=(1.,2.2)),rise=dict(src='140_08',a=2,b=890,lift='frame'),idle=dict(src='113_21',a=60,b=1360,loop=True,inplace=True,period=(3,6))).items():
        r=anim.retarget(kw.pop('src'),kw.pop('a'),kw.pop('b'),J,TL,ORDER,PARENT,**kw);ta=g.acc((np.arange(r['T'])/r['fps']).astype(np.float32),'SCALAR',mm=True);S=[];Ch=[]
        for b in ORDER:
            q=r['rot'][b]
            if np.abs(q-[0,0,0,1]).max()<1e-4 or b.startswith('finger'):continue
            S.append(dict(input=ta,output=g.acc(np.round(q*32767).astype(np.int16),'VEC4',norm=True)));Ch.append(dict(sampler=len(S)-1,target=dict(node=IDX[b],path='rotation')))
        S.append(dict(input=ta,output=g.acc(r['pos'],'VEC3')));Ch.append(dict(sampler=len(S)-1,target=dict(node=0,path='translation')));j['animations'].append(dict(name=nm,samplers=S,channels=Ch));info[nm]=dict(speed=round(r['speed'],3),dur=round((r['T']-1)/r['fps'],3))
    j['scenes'][0]['extras']=dict(anims=info);g.save('out/skeleton.glb');print(info,os.path.getsize('out/skeleton.glb')//1024,'KB')
