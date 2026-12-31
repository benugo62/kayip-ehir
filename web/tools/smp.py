"""Gercek enstruman kayitlarindan (VSCO 2 CE + VCSL, CC0) calan ornekleyici"""
import numpy as np,subprocess,glob,re,os,pickle
from syn import SR,hz,nt,fftfilt,bp,lpf,hpf,voice,choir,N
B='smp/';RG=np.random.default_rng(11)
def rd(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).T.astype(np.float32).copy()
def f0(x,guess):
    m=x.mean(0);n=len(m);a=int(min(.5*SR,n*.25));s=m[a:a+16384].astype(float)
    if len(s)<4096:s=m[:16384].astype(float)
    s=s-s.mean();L=len(s);F=np.fft.rfft(s,2*L);ac=np.fft.irfft(F*np.conj(F))[:L];ac/=(np.arange(L,0,-1)/L);best=None
    for k in(-12,0,12):
        P=SR/hz(guess+k);lo,hi=int(P*.93),int(P*1.075)+2
        if hi>=L or lo<8:continue
        i=lo+int(np.argmax(ac[lo:hi]));v=ac[i]/ac[0]
        y0,y1,y2=ac[i-1],ac[i],ac[i+1];d=.5*(y0-y2)/(y0-2*y1+y2+1e-12);p=i+np.clip(d,-1,1)
        sc=v+(.06 if k==0 else 0)-(.10 if k==-12 else 0)
        if best is None or sc>best[0]:best=(sc,69+12*np.log2(SR/p/440))
    return best[1] if best else guess
FL={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nm(s):
    m=re.search(r'(?:^|_)([A-Ga-g])(#|b)?(\d)(?:_|\.)',s);return FL[m[1].upper()]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0)+12*(int(m[3])+1)
class Inst:
    def __init__(s,name,pat,trim=-38,shift=None,sus=False,ex=None):
        c=f'smp/{name}.pkl'
        if os.path.exists(c):s.Z=pickle.load(open(c,'rb'));return
        s.Z=[]
        for f in sorted(glob.glob(B+pat)):
            if ex and re.search(ex,f):continue
            x=rd(f);e=np.abs(x).max(0);pk=e.max();i=int(np.argmax(e>pk*10**(trim/20)));x=x[:,max(0,i-60):];g=nm(os.path.basename(f));p=f0(x,g) if shift is None else g+shift
            r=np.sqrt((x[:,int(.05*SR):int(.8*SR)]**2).mean());x=x*(.12/max(r,1e-5) if sus else .7/pk);s.Z.append((p,x,len(s.Z)))
            print(name,os.path.basename(f),g,'%.2f'%p)
        pickle.dump(s.Z,open(c,'wb'))
    def pick(s,m,k=0):
        d=sorted(s.Z,key=lambda z:abs(z[0]-m)+(.0 if z[0]>=m-3 else 1));near=[z for z in d if abs(z[0]-d[0][0])<.6];return near[k%len(near)]
    def note(s,m,dur,v=1,rel=.35,k=0,off=0,att=.004,bend=None):
        """tek nota; bend: zaman->yarim ton egrisi"""
        p,x,_=s.pick(m,k);n=int((dur+rel)*SR);t=np.arange(n)/SR;c=np.full(n,m-p)
        if bend is not None:c=c+bend(t)
        pos=off*SR+np.concatenate([[0],np.cumsum(2**(c/12))[:-1]]);L=x.shape[1]
        if pos[-1]>L-4: # kaydi uzat: ortasini ileri-geri dondur
            a,b=int(L*.35),int(L*.75);w=pos>b;q=(pos-b)%(2*(b-a));pos=np.where(w,b-np.where(q<b-a,q,2*(b-a)-q),pos)
        i=pos.astype(int);f=(pos-i).astype(np.float32);i=np.clip(i,1,L-3);y=[]
        for h in x:
            y0,y1,y2,y3=h[i-1],h[i],h[i+1],h[i+2];c1=.5*(y2-y0);c2=y0-2.5*y1+2*y2-.5*y3;c3=.5*(y3-y0)+1.5*(y1-y2);y.append(((c3*f+c2)*f+c1)*f+y1)
        e=np.minimum(1,t/max(att,1e-3))*np.where(t>dur,np.cos(np.clip((t-dur)/rel,0,1)*np.pi/2)**1.6,1);return np.stack(y)*e*v
harp=lambda:Inst('harp','VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal*.wav')
kal=lambda:Inst('kal','VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav')
dan=lambda:Inst('dan','VCSL/Chordophones/Zithers/Dan Tranh/Normal/*.wav')
flu=lambda:Inst('flu','VSCO-2-CE/Woodwinds/Flute/susNV/*v1_1.wav',sus=True)
fluv=lambda:Inst('fluv','VSCO-2-CE/Woodwinds/Flute/susvib/*.wav',sus=True)
rec=lambda:Inst('rec','VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sus*/*.wav',sus=True)
vln=lambda:Inst('vln','VSCO-2-CE/Strings/Solo Violin/Arco Vib/*_p.wav',sus=True)
vlnf=lambda:Inst('vlnf','VSCO-2-CE/Strings/Solo Violin/Arco Vib/*_f.wav',sus=True)
vns=lambda:Inst('vns','VSCO-2-CE/Strings/Violin Section/susVib/*.wav',sus=True)
vas=lambda:Inst('vas','VSCO-2-CE/Strings/Viola Section/susvib/*.wav',sus=True)
vcs=lambda:Inst('vcs','VSCO-2-CE/Strings/Cello Section/susvib/*.wav',sus=True)
cbs=lambda:Inst('cbs','VSCO-2-CE/Strings/Solo Contrabass/SusVib/*.wav',sus=True)
vct=lambda:Inst('vct','VSCO-2-CE/Strings/Cello Section/trem/*.wav',sus=True)
vnt=lambda:Inst('vnt','VSCO-2-CE/Strings/Violin Section/Trem/*.wav',sus=True)
vcp=lambda:Inst('vcp','VSCO-2-CE/Strings/Cello Section/pizzT/*v2*.wav')
vsp=lambda:Inst('vsp','VSCO-2-CE/Strings/Viola Section/spic/*v2*.wav')
csp=lambda:Inst('csp','VSCO-2-CE/Strings/Cello Section/spic/*v2*.wav')
hrn=lambda:Inst('hrn','VSCO-2-CE/Brass/F Horn/sus/*.wav',sus=True)
_d={}
def hit(pat,k=0,v=1,rate=1.,hp=None):
    L=_d.get(pat)
    if L is None:
        L=[]
        for f in sorted(glob.glob(B+pat)):
            x=rd(f);e=np.abs(x).max(0);i=int(np.argmax(e>e.max()*.02));L.append(x[:,max(0,i-40):]/e.max())
        assert L,pat
        _d[pat]=L
    x=L[k%len(L)]
    if rate!=1:
        n=int(x.shape[1]/rate);p=np.arange(n)*rate;x=np.stack([np.interp(p,np.arange(x.shape[1]),h) for h in x])
    return x*v
D='VCSL/Membranophones/Struck Membranophones/'
dumk=lambda k=0,v=1:hit(D+'Darbuka/Darbuka_1_hit_vl2*',k,v)
dumq=lambda k=0,v=1:hit(D+'Darbuka/Darbuka_1_hit_vl1*',k,v)
teks=lambda k=0,v=1:hit(D+'Darbuka/Darbuka_[34]_hit_vl2*',k,v)
tekq=lambda k=0,v=1:hit(D+'Darbuka/Darbuka_[45]_hit_vl1*',k,v)
frm=lambda k=0,v=1:hit(D+'Frame Drum/HDrumL_Hit_v3*',k,v)
frq=lambda k=0,v=1:hit(D+'Frame Drum/HDrumL_Hit_v2*',k,v)
frs=lambda k=0,v=1:hit(D+'Frame Drum/HDrumS_Hit*_v2*',k,v)
shk=lambda k=0,v=1:hit('VCSL/Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerLowFaster*',k,v)
bdr=lambda k=0,v=1,r=1.:hit('VSCO-2-CE/Percussion/BDrumNewhit_v[567]*',k,v,r)
gong=lambda n='mf',v=1,r=1.:hit(f'VSCO-2-CE/Percussion/gongHit_{n}.wav',0,v,r)
cym=lambda n='Long',v=1:hit(f'VSCO-2-CE/Percussion/susCymb1-cresc-{n}_v1.wav',0,v)
def eq(x,fn):return np.stack([fftfilt(h,fn) for h in x])
def env3(t,d,a,r,sw=0):
    e=np.minimum(1,t/a);e=np.where(t>d-r,e*np.cos(np.clip((t-d+r)/r,0,1)*np.pi/2)**1.4,e);return e*(1-sw+sw*np.sin(np.pi*np.clip(t/d,0,1)))
def legato(ins,notes,bpm,v=1,glide=.07,vib=0,orn=0,seed=1,scoop=.0,legoff=.16,breath=0,hum=.012,tr=0,sw=.35):
    """bagli ezgi: [(nota,vurus)]; onceki notadan kayarak gecer, uzun notada gecikmeli vibrato, carpma susleri"""
    r=np.random.default_rng(seed);b=60/bpm;T=sum(q for _,q in notes)*b+1.5;out=np.zeros((2,int(T*SR)));t0=0;pv=None
    for j,(m,q) in enumerate(notes):
        d=q*b
        if m is None:pv=None;t0+=d;continue
        m=(nt(m) if isinstance(m,str) else m)+tr;leg=pv is not None;last=j+1>=len(notes) or notes[j+1][0] is None;ph=r.random()*6;vr=4.7+r.random()*.5;fr=pv
        gr=orn and leg and q>=1 and r.random()<orn
        def bend(t,m=m,fr=fr,leg=leg,ph=ph,vr=vr,gr=gr):
            c=np.zeros_like(t)
            if leg:c+=(np.clip(fr-m,-5,5))*np.exp(-t/(glide*.45))*(t<glide*4)
            elif scoop:c-=scoop*np.exp(-t/.07)
            if gr:c+=1.8*np.exp(-((t-.13)/.035)**2)
            if vib:c+=vib*np.sin(2*np.pi*vr*t+ph)*np.clip((t-.35)/.7,0,1)
            return c+.03*np.sin(2*np.pi*.7*t+ph)
        rel=.55 if last else .09;y=ins.note(m,d+(.0 if last else .03),v*r.uniform(.92,1.05),rel,k=j,off=legoff if leg else 0,att=.05 if leg else .02,bend=bend);t=np.arange(y.shape[1])/SR;y=y*(1-sw*.5+sw*.5*np.sin(np.pi*np.clip(t/max(d,.01),0,1))+(0 if q<2 else .10*np.sin(np.pi*np.clip(t/d,0,1))))
        i=int((t0+(0 if leg else r.normal()*hum))*SR);i=max(i,0);L=min(y.shape[1],out.shape[1]-i);out[:,i:i+L]+=y[:,:L];pv=m;t0+=d
    if breath:
        e=np.abs(out).max(0);k=int(.02*SR);e=np.convolve(e[::k],np.ones(3)/3,'same');e=np.interp(np.arange(out.shape[1]),np.arange(len(e))*k,e);nz=fftfilt(r.normal(size=out.shape[1]),lambda f:bp(2600,.7)(f)*hpf(900)(f));out+=nz*e*breath
    return out
def pad(ins,ms,d,a=1.6,r=2.2,v=1,sw=.5,k=0):
    o=0
    for i,m in enumerate(ms):
        m=nt(m) if isinstance(m,str) else m;y=ins.note(m,d,1,r,k=k+i,att=.25,off=.05*i);t=np.arange(y.shape[1])/SR;y=y*env3(t,d+r,a,r,sw);p=(i+.5)/len(ms)*.7+.15;y=np.stack([y[0]*np.cos(p*np.pi/2)*1.3,y[1]*np.sin(p*np.pi/2)*1.3]);o=o+y
    return o*v/len(ms)**.5
class Mix:
    def __init__(s,T):s.n=int(T*SR);s.d=np.zeros((2,s.n));s.w=np.zeros((2,s.n))
    def add(s,y,t,g=1,pan=.5,rev=.3):
        y=np.asarray(y)
        if y.ndim==1:y=np.stack([y,y])
        L0,R0=np.cos(pan*np.pi/2)*1.414,np.sin(pan*np.pi/2)*1.414;i=int(t*SR)
        if i<0:y=y[:,-i:];i=0
        if i>=s.n:return
        L=min(y.shape[1],s.n-i);z=np.stack([y[0,:L]*L0,y[1,:L]*R0])*g;s.d[:,i:i+L]+=z;s.w[:,i:i+L]+=z*rev
    def out(s,rt=3.,wet=.5,fade=(.01,2),lufs=-17,bright=1.):
        n=int(rt*1.35*SR);t=np.arange(n)/SR;O=[]
        for c in(0,1):
            r=np.random.default_rng(90+c);ir=np.zeros(n)
            for f1,f2,k in((120,500,1.),(500,2200,.9),(2200,9000,.42)):
                z=fftfilt(r.normal(size=n),lambda f:hpf(f1,2)(f)*lpf(f2,2)(f));ir+=z*np.exp(-6.9*t/(rt*k))*(1 if f1<2000 else .6)
            ir*=np.clip((t-.018)/.03,0,1);sc=np.sqrt((ir**2).sum());ir/=sc
            for k in range(9):ir[int(r.uniform(.009,.075)*SR)]+=r.choice([-1,1])*.10*np.exp(-k*.12)
            N2=2**int(np.ceil(np.log2(s.n+n)));O.append(np.fft.irfft(np.fft.rfft(s.w[c],N2)*np.fft.rfft(ir,N2))[:s.n])
        y=s.d+np.stack(O)*wet;y=eq(y,lambda f:hpf(28,1)(f)*(1-.22*bp(320,1.1)(f))*(1+.28*bright*(f/9000)**2/(1+(f/9000)**2))*(1+.10*bp(80,1)(f)))
        # yumusak kompresor
        k=int(.01*SR);p=np.sqrt((y**2).mean(0));m=len(p)//k;e=np.sqrt((p[:m*k].reshape(m,k)**2).mean(1));g=np.empty(m);st=e[0]
        for i in range(m):st+=(e[i]-st)*(.35 if e[i]>st else .045);g[i]=st
        ref=np.percentile(g,80)+1e-6;gn=np.minimum(1,(np.maximum(g,1e-6)/ref)**-.32)*np.clip((g/ref)**-.10,0,1.35);y=y*np.interp(np.arange(s.n),np.arange(m)*k,gn)
        # yaklasik ses yuksekligi (K agirlikli)
        z=eq(y,lambda f:hpf(45,1)(f)*(1+.58*(f/1700)**2/(1+(f/1700)**2)));bl=int(.4*SR);q=(z[:,:s.n//bl*bl]**2).sum(0).reshape(-1,bl).mean(1);q=q[q>q.mean()*.1];l=-.691+10*np.log10(q.mean());y*=10**((lufs-l)/20)
        # tepe sinirlayici
        a=np.abs(y).max(0);c=.93;w=int(.004*SR);k=w;pk=a[:len(a)//k*k].reshape(-1,k).max(1);pk=np.maximum(pk,np.maximum(np.roll(pk,-1),np.roll(pk,1)));gg=np.minimum(1,c/np.maximum(pk,1e-9));
        gs=gg.copy()
        for i in range(1,len(gs)):gs[i]=min(gg[i],gs[i-1]+(1-gs[i-1])*.03)
        y*=np.interp(np.arange(s.n),np.arange(len(gs))*k+k/2,np.convolve(np.pad(gs,1,'edge'),np.ones(3)/3,'valid'));y=np.clip(y,-.97,.97)
        a=int(fade[0]*SR);b=int(fade[1]*SR);y[:,:a]*=np.linspace(0,1,a);y[:,-b:]*=np.cos(np.linspace(0,np.pi/2,b))**1.3;print('ses %.1f LUFS->%.1f, sinirlayici min %.2f'%(l,lufs,gs.min()));return y
