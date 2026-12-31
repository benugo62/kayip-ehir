"""CMU BVH -> MakeHuman iskeletine aktarma"""
import numpy as np, glob, re
def qmul(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qinv(q): return q*np.array([-1,-1,-1,1.])
def qrot(q,v):
    v=np.asarray(v,float);u,v=np.broadcast_arrays(q[...,:3],v);w=q[...,3:];t=2*np.cross(u,v);return v+w*t+np.cross(u,t)
def qax(ax,ang):
    ax=np.array(ax,float);ang=np.asarray(ang,float);s=np.sin(ang/2)[...,None];return np.concatenate([ax*s,np.cos(ang/2)[...,None]],-1)
def qfrom(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);q=np.append(np.cross(a,b),1+a@b);return q/np.linalg.norm(q)
def qnorm(q): return q/np.linalg.norm(q,axis=-1,keepdims=True)
def slerp(a,b,t):
    d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);return qnorm(a*(1-t)+b*t)
_cache={}
def bvh(name):
    if name in _cache:return _cache[name]
    f=glob.glob(f'r/cmu/data/*/{name}.bvh')[0];T=open(f,errors='ignore').read().split('MOTION')
    names=[];par=[];off=[];ch=[];st=[];cur=-1;end=False;tail={}
    for l in T[0].splitlines():
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):names.append(w[1]);par.append(cur);cur=len(names)-1;off.append(None);ch.append(None)
        elif w[0]=='End':end=True
        elif w[0]=='OFFSET':
            o=np.array(w[1:4],float)
            if end:tail[cur]=o
            else:off[cur]=o
        elif w[0]=='CHANNELS':ch[cur]=w[2:]
        elif w[0]=='}':
            if end:end=False
            else:cur=par[cur]
    D=np.array([l.split() for l in T[1].strip().splitlines()[2:]],float)
    W={};k=0;ax={'X':[1,0,0],'Y':[0,1,0],'Z':[0,0,1]};rp=None;P={}
    for i,n in enumerate(names):
        q=np.tile([0,0,0,1.],(len(D),1))
        if i==0:rp=np.zeros((len(D),3))
        for c in ch[i]:
            if c[1:]=='position':rp[:,'XYZ'.index(c[0])]=D[:,k]
            else:q=qmul(q,qax(ax[c[0]],np.radians(D[:,k])))
            k+=1
        W[n]=q if par[i]<0 else qmul(W[names[par[i]]],q)
        P[n]=rp if par[i]<0 else P[names[par[i]]]+qrot(W[names[par[i]]],off[i])
    O={n:off[i] for i,n in enumerate(names)}
    leg=np.linalg.norm(O['LeftLeg'])+np.linalg.norm(O['LeftFoot'])
    _cache[name]=(W,P,O,leg);return _cache[name]
SIDE=[('L','Left'),('R','Right')]
def retarget(name,a,b,J,tails,order,parent,fps=30,loop=False,inplace=False,face=True,curl=.35,xfade=10,period=None,lift=0,smooth=0,vmin=0,vmax=9,pin=1,pair=None):
    """J: hedef kemik baslari (m); cikti: {bone:quat(T,4)}, root pos(T,3), sure"""
    W,P,O,leg=bvh(name);n=len(P['Hips']);b=min(b or n,n)
    idx=np.arange(a,b,120/fps).astype(int)
    if loop:
        # en iyi dongu: poz farki en kucuk (a..b icinde)
        F=np.concatenate([W[k][idx] for k in('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','Spine1')],-1)
        # yaw'dan bagimsizlastir
        h=qrot(W['Hips'][idx],np.array([0,0,1.]));yaw=np.arctan2(h[:,0],h[:,2]);iy=qax([0,1,0],-yaw)
        F=np.concatenate([qmul(iy,F[:,i*4:i*4+4])*np.sign(qmul(iy,F[:,i*4:i*4+4])[:,3:]+1e-9) for i in range(9)],-1)
        lo,hi=(int(x*fps) for x in period);best=None
        for i in range(2,len(idx)-lo-xfade-1):
            for L in range(lo,hi):
                if i+L+xfade>=len(idx):break
                dd=P['Hips'][idx[i+L]]-P['Hips'][idx[i]];vv=np.hypot(dd[0],dd[2])/leg*.8/(L/fps)
                if not vmin<=vv<=vmax:continue
                d=np.abs(F[i:i+3]-F[i+L:i+L+3]).sum()+ .4*abs(np.angle(np.exp(1j*(yaw[i]-yaw[i+L]))))*9
                if best is None or d<best[0]:best=(d,i,L)
        d,i,L=best;print('   dongu',name,'basla',i,'uzunluk',L,'fark %.2f'%d)
        idx=idx[i:i+L+1+xfade]
    g=lambda k:W[k][idx]
    pos=P['Hips'][idx].copy()
    h=qrot(g('Hips'),np.array([0,0,1.]));yaw=np.unwrap(np.arctan2(h[:,0],h[:,2]))
    y0=yaw[:max(1,min(len(yaw),8))].mean() if not inplace else yaw.mean()
    R=qax([0,1,0],-y0) if face else np.array([0,0,0,1.])
    G=lambda k:qmul(R,g(k))
    pos=qrot(R,pos)
    if pair:
        A_=bvh(pair[0]);B_=bvh(pair[1]);o=(A_[1]['Hips'][a]+B_[1]['Hips'][a])/2;pos[:,[0,2]]-=o[[0,2]];hs=.80/A_[3]
    else:pos[:,[0,2]]-=pos[0,[0,2]]
    wq={}
    wq['root']=G('Hips');wq['spine05']=slerp(G('Hips'),G('LowerBack'),.5);wq['spine04']=G('LowerBack');wq['spine03']=slerp(G('LowerBack'),G('Spine'),.6);wq['spine02']=G('Spine');wq['spine01']=G('Spine1')
    wq['neck01']=slerp(G('Spine1'),G('Neck1'),.4);wq['neck02']=G('Neck1');wq['neck03']=slerp(G('Neck1'),G('Head'),.6);wq['head']=G('Head')
    d=lambda x:tails[x]-J[x]
    for s,S in SIDE:
        def al(src,srcdir,tdir):return qmul(G(src),qfrom(tdir,srcdir))
        wq['clavicle.'+s]=wq['shoulder01.'+s]=slerp(G('Spine1'),G(S+'Shoulder'),.8)
        up=J['lowerarm01.'+s]-J['upperarm01.'+s];lo=J['wrist.'+s]-J['lowerarm01.'+s]
        q=al(S+'Arm',O[S+'ForeArm'],up);wq['upperarm01.'+s]=wq['upperarm02.'+s]=q
        q=al(S+'ForeArm',O[S+'Hand'],lo);wq['lowerarm01.'+s]=q
        qh=al(S+'Hand',O[S+'Hand'],lo);wq['lowerarm02.'+s]=slerp(q,qh,.5);wq['wrist.'+s]=qh
        up=J['lowerleg01.'+s]-J['upperleg01.'+s];lo=J['foot.'+s]-J['lowerleg01.'+s]
        q=al(S+'UpLeg',O[S+'Leg'],up);wq['pelvis.'+s]=wq['root'];wq['upperleg01.'+s]=wq['upperleg02.'+s]=q
        q=al(S+'Leg',O[S+'Foot'],lo);wq['lowerleg01.'+s]=wq['lowerleg02.'+s]=q
        ft=tails['foot.'+s]-J['foot.'+s];so=O[S+'ToeBase']
        wq['foot.'+s]=al(S+'Foot',np.array([so[0],so[1],so[2]]),np.array([ft[0],ft[1],ft[2]]))
    loc={};T=len(idx)
    for bn in order:
        p=parent[bn]
        if bn not in wq:
            if bn.startswith('finger'):
                i,k=bn[6],bn[8];s=bn[-1];dr=d(bn);dr=dr/np.linalg.norm(dr);z=np.array([0,0,1.])
                hd=J['wrist.'+s]-J['lowerarm01.'+s];pl=np.cross(J['finger2-1.'+s]-J['finger5-1.'+s],hd);pl=pl/np.linalg.norm(pl)
                ax=np.cross(dr,pl*(1 if s=='L' else -1));ax=ax/np.linalg.norm(ax)
                c=curl*(.35 if i=='1' else 1+.12*(int(i)-2))
                q=np.tile(qax(ax,np.array(c)),(T,1))
            else:q=np.tile([0,0,0,1.],(T,1))
            loc[bn]=q;wq[bn]=q if p is None else qmul(wq[p],q)
        else:loc[bn]=wq[bn] if p is None else qmul(qinv(wq[p]),wq[bn])
    tl=np.linalg.norm(J['lowerleg01.L']-J['upperleg01.L'])+np.linalg.norm(J['foot.L']-J['lowerleg01.L'])
    if pair:pos=np.stack([pos[:,0]*hs,pos[:,1]*(tl/leg),pos[:,2]*hs],-1)
    else:pos=pos*(tl/leg)
    if pin<1:pos[:,[0,2]]=(pos[:,[0,2]]-pos[0,[0,2]])*pin
    # ayak yuksekligi duzeltmesi
    def fk(bones):
        out=[]
        for b0 in bones:
            ch=[];x=b0
            while x:ch.append(x);x=parent[x]
            ch=ch[::-1];pw=pos.copy()
            for u,v in zip(ch,ch[1:]):pw=pw+qrot(wq[u],J[v]-J[u])
            out.append(pw);out.append(pw+qrot(wq[b0],tails[b0]-J[b0]))
        return out
    f=fk(['foot.L','foot.R']);hy=np.minimum(np.minimum(f[0][:,1],f[2][:,1])-J['foot.L'][1],np.minimum(f[1][:,1],f[3][:,1])-tails['foot.L'][1])
    if lift=='frame':pos[:,1]-=hy
    else:pos[:,1]-=np.percentile(hy,12 if loop or not face or pair else 50)-lift
    speed=0
    if loop:
        L=T-1-xfade
        drift=(pos[L]-pos[0]);speed=np.hypot(drift[0],drift[2])/(L/fps)
        if inplace:
            t=np.arange(T)[:,None]/L;pos[:,[0,2]]-=(drift[[0,2]])*t;yw=yaw[L]-yaw[0]
        w=np.clip((np.arange(xfade)+1)/xfade,0,1);w=w*w*(3-2*w)
        def bl(x,q):
            y=x[:L+1].copy()
            for k in range(xfade):
                i=L-xfade+1+k;src=x[i-L] if i-L>=0 else None
            # sonu basla harmanla: son xfade karede, baslangic oncesine benzeyen L+... kareleri kullan
            for k in range(xfade):
                w0=1-w[k];y[k]=slerp(x[k],x[L+k],np.array([w0])) if q else x[k]*(1-w0)+x[L+k]*w0
            y[L]=y[0];return y
        loc={k:bl(v,1) for k,v in loc.items()};pos=bl(pos,0);pos[:,[0,2]]-=pos[:,[0,2]].mean(0);T=L+1
    for k,v in loc.items():
        for i in range(1,len(v)):
            if v[i]@v[i-1]<0:v[i]*=-1
    return dict(rot=loc,pos=pos.astype(np.float32),fps=fps,T=T,speed=float(speed))
