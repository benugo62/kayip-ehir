from smp import *;from syn import save as sv
I='VCSL/Idiophones/Struck Idiophones/';R=np.random.default_rng(2)
nz=lambda d,fn,s=0:fftfilt(np.random.default_rng(s).normal(size=int(d*SR)+2000),fn)[1000:1000+int(d*SR)]
def place(d,items):
    o=np.zeros((2,int(d*SR)))
    for t,y,g in items:
        y=np.asarray(y);y=np.stack([y,y]) if y.ndim==1 else y;i=max(0,int(t*SR));L=min(y.shape[1],o.shape[1]-i)
        if i>=0 and L>0:o[:,i:i+L]+=y[:,:L]*g
    return o
def fin(n,y,p=.85,br=96,mono=False,f=.02):
    y=y*p/np.abs(y).max();k=int(f*SR);y[...,-k:]*=np.linspace(1,0,k);sv(n,y,br,mono)
room=lambda y,a=.35,rt=.5:y+a*np.stack([np.convolve(h,np.random.default_rng(i).normal(size=int(rt*SR))*np.exp(-np.arange(int(rt*SR))/SR*7/rt)*(np.arange(int(rt*SR))>500),'full')[:y.shape[1]]/60 for i,h in enumerate(y)])
caj=lambda k,v=1,r=1.:hit(I+'Cajon/*.wav',k,v,r)
low=lambda y,fc:eq(y,lpf(fc,2));hi=lambda y,fc:eq(y,hpf(fc,2))
C=[caj(k) for k in range(18)]
br=[(k,(np.abs(np.fft.rfft(c.mean(0)[:16384]))**2)) for k,c in enumerate(C)];cen=sorted(range(18),key=lambda k:(br[k][1]*np.arange(len(br[k][1]))).sum()/br[k][1].sum());
deep=cen[:6];mid=cen[6:12]
wood=lambda s,f=210:(lambda t:sum(a*np.sin(2*np.pi*f*q*t+s)*np.exp(-t*(16+9*q)) for q,a in((1,1),(1.58,.7),(2.31,.5),(3.4,.3),(4.9,.18))))(np.arange(int(.5*SR))/SR)


def whale(G,d,s,g=.25):
    n=int(d*SR);t=np.arange(n)/SR;f=np.exp(np.interp(t,[a for a,_ in G],np.log([b for _,b in G])))*(1+.012*np.sin(2*np.pi*4.3*t)*np.interp(t,[0,d*.4,d],[0,1,1]));p=2*np.pi*np.cumsum(f)/SR
    y=sum(np.sin(p*k+k*s)*w for k,w in((1,1),(2,.55),(3,.34),(4,.16),(5,.12),(7,.05)))+.10*nz(d,lambda q:bp(900,1)(q),s)[:n];return np.tanh(y*.9)*np.sin(np.pi*np.linspace(0,1,n)**.75)**.8
long=lambda y:room(room(y,.9,2.6),.5,1.4)
fin('balina',long(place(9,[(0,whale([(0,110),(.9,170),(2.2,240),(3.2,150),(4,92)],4,1),1),(3.4,whale([(0,190),(.8,330),(1.6,290),(2.8,420),(3.2,380)],3.2,2),.55)])),.9,96,f=1.2)
fin('inilti',long(place(6,[(0,whale([(0,58),(1.6,74),(3.2,50)],3.4,3),1)])),.85,80,f=1.)
# cocugun yankisi: 'ouu' + geri donen kopyalar
n=int(.62*SR);u=np.linspace(0,1,n);f=np.interp(u,[0,.25,1],[330,452,395]);p=2*np.pi*np.cumsum(f)/SR;v=sum(np.sin(p*k)/k**1.1 for k in range(1,14));v=fftfilt(v,lambda q:1.9*bp(430,2.2)(q)+.9*bp(860,3)(q)+.22*bp(2700,4)(q)+.03)+.02*nz(.62,lambda q:bp(2500,1)(q),4)[:n];v=v/np.abs(v).max()*np.minimum(1,u/.08)*np.minimum(1,(1-u)/.3)
fin('yanki',room(place(4.6,[(0,v,1),(.55,low(np.stack([v,v*.5]),2400),.42),(1.05,low(np.stack([v*.4,v]),1700),.26),(1.62,low(np.stack([v,v*.6]),1200),.16),(2.3,low(np.stack([v*.6,v]),900),.10)]),.7,2.2),.8,88,f=.8)
# cam basamak kirilmasi
r=np.random.default_rng(6);fin('cam',room(place(1.8,[(r.uniform(0,.5)**1.5,(lambda f0:np.sin(2*np.pi*f0*np.arange(int(.25*SR))/SR)*np.exp(-np.arange(int(.25*SR))/SR*r.uniform(14,40)))(r.uniform(1800,6500)),r.uniform(.1,.5)) for _ in range(46)]+[(0,caj(deep[2],1,1.3),.8)]),.35,1.),.6,72,f=.3)
