import numpy as np,subprocess,wave
SR=44100;R=np.random.default_rng(7)
def hz(n):return 440*2**((n-69)/12)
N={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def nt(s):return N[s[:-1]]+12*(int(s[-1])+1)
def fftfilt(x,fn):
    n=len(x);X=np.fft.rfft(x,n+SR//4);f=np.fft.rfftfreq(n+SR//4,1/SR);return np.fft.irfft(X*fn(f))[:n]
def bp(f0,q):return lambda f:1/np.sqrt(1+(q*(f/f0-f0/np.maximum(f,1)))**2)
def lpf(fc,o=2):return lambda f:1/np.sqrt(1+(f/fc)**(2*o))
def hpf(fc,o=2):return lambda f:1/np.sqrt(1+(fc/np.maximum(f,.1))**(2*o))
_pc={}
def pluck(m,d,br=.5,dec=.996,body=((110,6,.7),(230,5,.8),(420,6,.5)),pos=.13,seed=0):
    k=(round(m,3),round(d,2),br,dec,pos,seed%4)
    if k in _pc:return _pc[k]
    f=hz(m);n=int(d*SR);P=SR/f-.5;Pi=int(P);fr=P-Pi
    r=np.random.default_rng(seed%4+int(m*7));e=r.uniform(-1,1,Pi+2)
    for _ in range(int((1-br)*6)):e=.5*(e+np.roll(e,1))
    e-=e.mean();c=int(pos*Pi)+1;e=e-.8*np.roll(e,c)
    y=np.zeros(n+Pi+4);L=Pi+2;y[:L]=e;i=L
    while i<n:
        b=min(Pi-1,n-i);j=np.arange(i,i+b);a=y[j-Pi];a1=y[j-Pi-1];a2=y[np.maximum(j-Pi-2,0)]
        v0=(1-fr)*a+fr*a1;v1=(1-fr)*a1+fr*a2;s=.5+.5*br*.9;y[i:i+b]=dec*(s*v0+(1-s)*v1);i+=b
    y=y[:n];g=np.zeros(n)
    B=lambda f:.55+sum(w*1.6*bp(a,q)(f) for a,q,w in body);y=fftfilt(y,lambda f:B(f)*hpf(60)(f));y/=np.abs(y).max()+1e-9
    y*=np.minimum(1,np.arange(n)/60);t=int(min(.08,d*.3)*SR);y[-t:]*=np.linspace(1,0,t);_pc[k]=y;return y
oud=lambda m,d,s=0:pluck(m,d,.32,.9945,((105,5,1.),(210,5,.9),(390,5,.5)),.17,s)
kora=lambda m,d,s=0:pluck(m,d,.62,.9968,((180,5,.7),(330,4,.8),(700,5,.4)),.1,s)
def env(n,a,r,p=1.):
    e=np.ones(n);A=max(1,int(a*SR));Q=max(1,int(r*SR));A=min(A,n//2);Q=min(Q,n-A);e[:A]=np.linspace(0,1,A)**p;e[-Q:]*=np.cos(np.linspace(0,np.pi/2,Q))**1.5;return e
def line(notes,bpm,glide=.07):
    """[(nota|None,vurus)] -> f0, amp (tek ses cizgisi)"""
    T=sum(b for _,b in notes)*60/bpm;n=int((T+1.2)*SR);f=np.zeros(n);a=np.zeros(n);t=0;last=None
    for m,b in notes:
        i=int(t*SR);L=int(b*60/bpm*SR)
        if m is not None:
            f[i:i+L]=nt(m) if isinstance(m,str) else m;e=env(L,.09,min(.16,L/SR*.4));a[i:i+L]=e*(.85+.15*np.sin(np.linspace(0,np.pi,L)))
        t+=b*60/bpm
    nz=np.where(f>0)[0]
    if len(nz):
        idx=np.maximum.accumulate(np.where(f>0,np.arange(n),0));f=f[idx];f[f==0]=f[nz[0]]
    k=int(glide*SR);c=np.cumsum(np.concatenate([np.full(k,f[0]),f]));f=(c[k:]-c[:-k])/k
    k2=int(.035*SR);c=np.cumsum(np.concatenate([np.zeros(k2),a]));a=(c[k2:]-c[:-k2])/k2
    return f,a
def slown(n,rate,seed):
    r=np.random.default_rng(seed);k=int(n/SR*rate)+4;return np.interp(np.arange(n)/SR*rate,np.arange(k),r.normal(size=k))
def ney(notes,bpm,br=.16,seed=1):
    f,a=line(notes,bpm,.06);n=len(f);t=np.arange(n)/SR;vd=np.clip(np.convolve(a,np.ones(1)/1),0,1);vib=.16*np.sin(2*np.pi*(4.9*t+.25*np.cumsum(slown(n,2,seed))/SR))*vd
    ph=2*np.pi*np.cumsum(hz(f+vib+.06*slown(n,6,seed+1)))/SR;am=a*(1+.10*slown(n,7,seed+2))
    y=sum(w*np.sin(k*ph+.3*k)*(am**(1+.18*k)) for k,w in enumerate((1,.42,.30,.12,.09,.04),1))
    nz=R.normal(size=n);F0=hz(np.median(f));nz=fftfilt(nz,lambda q:bp(F0*2,1.2)(q)+.5*bp(3200,.8)(q))*a**.7
    return (y*.5+nz*br)
def voice(notes,bpm,vow='mm',det=0,seed=3,vib=.28,breath=.02):
    f,a=line(notes,bpm,.11);n=len(f);t=np.arange(n)/SR;v=vib*np.sin(2*np.pi*(5.3+.2*seed%1)*t+seed)*np.clip(a*1.2-.2,0,1)
    F=hz(f+v+det+.05*slown(n,5,seed));ph=2*np.pi*np.cumsum(F)/SR
    Fm={'mm':((260,80,1),(1100,200,.05),(2300,250,.02)),'uu':((330,80,1),(820,120,.22),(2500,250,.03)),'aa':((760,110,1),(1250,130,.55),(2850,220,.18),(3600,250,.08))}[vow]
    y=np.zeros(n);fm=np.median(F)
    for k in range(1,26):
        q=k*F
        if k*fm>6000:break
        g=sum(w/(1+((q-c)/b)**2) for c,b,w in Fm)+.004;y+=np.sin(k*ph)*g/k**.75
    y=y*a;nz=fftfilt(R.normal(size=n),lambda q:bp(1800,.7)(q))*a*breath;return y/ (np.abs(y).max()+1e-9)*.8+nz
def choir(ms,d,vow='uu',k=5,a=1.8,r=2.4):
    n=int((d+r)*SR);out=np.zeros((2,n))
    for m in ms:
        for i in range(k):
            y=voice([(m,d*1.0)],60,vow,det=R.normal()*.09,seed=int(R.integers(1e6)),vib=.14)[:n];y=np.pad(y,(0,n-len(y)));p=R.uniform(.15,.85);out[0]+=y*np.cos(p*np.pi/2);out[1]+=y*np.sin(p*np.pi/2)
    e=env(n,a,r);return out*e/(k*len(ms))**.6
def strings(ms,d,a=1.5,r=2,cut=1400):
    n=int((d+r)*SR);out=np.zeros((2,n));t=np.arange(n)/SR
    for m in ms:
        for i in range(6):
            f=hz(m+R.normal()*.07)*(1+.0016*np.sin(2*np.pi*(4.6+R.random())*t+R.random()*6));ph=np.cumsum(f)/SR+R.random();y=2*(ph%1)-1;p=(i+.5)/6;out[0]+=y*np.cos(p*np.pi/2);out[1]+=y*np.sin(p*np.pi/2)
    out=np.stack([fftfilt(o,lambda q:lpf(cut,1.3)(q)*hpf(70)(q)*(1+.7*bp(480,2)(q))) for o in out]);return out*env(n,a,r)/(6*len(ms))**.6*.6
def dum(v=1,f=62):
    n=int(.9*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*(f*t+f*.55*(1-np.exp(-t*28))/28*1.6))*np.exp(-t*5.2)+.45*np.sin(2*np.pi*f*1.59*t)*np.exp(-t*9)+.25*fftfilt(R.normal(size=n),lpf(900))*np.exp(-t*60);return y*v
def tek(v=1):
    n=int(.3*SR);t=np.arange(n)/SR;y=fftfilt(R.normal(size=n),lambda q:bp(1900,1.6)(q)+.6*bp(480,4)(q))*np.exp(-t*34)+.35*np.sin(2*np.pi*410*t)*np.exp(-t*30);return y*v*1.3
def shk(v=1):
    n=int(.12*SR);t=np.arange(n)/SR;return fftfilt(R.normal(size=n),lambda q:hpf(4500)(q)*lpf(11000)(q))*np.sin(np.pi*np.clip(t/.1,0,1))**2*v
def boom(v=1):
    n=int(3.2*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*(38*t+18*(1-np.exp(-t*9))/9*2))*np.exp(-t*1.7)+.5*fftfilt(R.normal(size=n),lpf(160))*np.exp(-t*2.6))*v
class Mix:
    def __init__(s,T):s.d=np.zeros((2,int(T*SR)));s.w=np.zeros((2,int(T*SR)))
    def add(s,y,t,g=1,pan=.5,rev=.3):
        y=np.asarray(y)
        if y.ndim==1:y=np.stack([y*np.cos(pan*np.pi/2),y*np.sin(pan*np.pi/2)])*1.2
        i=max(0,int(t*SR));
        if i>=s.d.shape[1]:return
        L=min(y.shape[1],s.d.shape[1]-i);s.d[:,i:i+L]+=y[:,:L]*g;s.w[:,i:i+L]+=y[:,:L]*g*rev
    def out(s,rt=2.8,dark=4200,peak=.86,wet=1.,fade=(0.02,.5)):
        n=int(rt*1.3*SR);t=np.arange(n)/SR;O=[]
        for c in(0,1):
            r=np.random.default_rng(50+c);ir=r.normal(size=n)*np.exp(-6.9*t/rt);ir=fftfilt(ir,lambda q:lpf(dark,1)(q)*hpf(180,1)(q))*np.minimum(1,t/.012)
            for k in range(7):ir[int(r.uniform(.008,.09)*SR)]+=r.choice([-1,1])*6*np.exp(-k*.2)
            ir/=np.sqrt((ir**2).sum());m=s.d.shape[1]+n;N2=2**int(np.ceil(np.log2(m)));O.append(np.fft.irfft(np.fft.rfft(s.w[c],N2)*np.fft.rfft(ir,N2))[:s.d.shape[1]])
        y=s.d+np.stack(O)*wet;y=np.tanh(y/np.percentile(np.abs(y),99.9)*.9);y*=peak/np.abs(y).max();a=int(fade[0]*SR);b=int(fade[1]*SR);y[:,:a]*=np.linspace(0,1,a);y[:,-b:]*=np.linspace(1,0,b)**1.5;return y
def save(name,y,br=112,mono=False):
    y=np.atleast_2d(y);y=y.mean(0,keepdims=True) if mono else y
    p=f'snd/{name}.wav';w=wave.open(p,'wb');w.setnchannels(len(y));w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.T.clip(-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-b:a',f'{br}k',f'snd/{name}.mp3'],check=True);print(name,round(y.shape[1]/SR,1),'s')
