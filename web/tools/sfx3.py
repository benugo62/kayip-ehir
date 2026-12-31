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

# dev kukremesi 5 sn
n=int(5*SR);t=np.arange(n)/SR;rub=hit('VSCO-2-CE/Percussion/bassdrum_rub3_v1.wav',0,1,.55);rub=rub[:,:n] if rub.shape[1]>=n else np.pad(rub,((0,0),(0,n-rub.shape[1])));f=np.interp(t,[0,.5,1.6,3.5,5],[46,88,74,52,34])*(1+.05*np.sin(t*37)+.03*np.sin(t*91));p=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(p*k+k)/k**.7*(1+.5*np.sin(p/2.01+k)) for k in range(1,16));y=np.tanh(y*1.3)+.8*nz(5,lambda q:bp(420,1)(q)+.6*bp(1300,1.4)(q),3)*(.6+.4*np.sin(p/3));y=fftfilt(y,lambda q:1+1.6*bp(300,2)(q)+1.2*bp(760,3)(q)+.6*bp(1900,3)(q))*np.interp(t,[0,.25,1.8,3.6,5],[0,1,.9,.5,0])
fin('roar',room(place(7,[(0,y/np.abs(y).max(),1),(0,rub*np.interp(t,[0,.3,3,5],[0,1,.7,0]),.7),(0,low(gong('fff',1,.45),900)[:,:int(7*SR)],.6)]),.8,1.6),.95,112,f=1.)
# su 8 sn dongu
n=int(9*SR);y=np.stack([nz(9,lambda q:bp(900,.5)(q)+.6*bp(2600,.6)(q)+.5*bp(320,.8)(q),k+5) for k in(0,1)])*.3;r=np.random.default_rng(3);o=[(r.uniform(0,8.8),(lambda L,f0:np.sin(2*np.pi*np.cumsum(np.linspace(f0,f0*r.uniform(1.2,1.9),L))/SR)*np.sin(np.pi*np.linspace(0,1,L))**2)(int(r.uniform(.03,.09)*SR),r.uniform(500,1800)),r.uniform(.05,.3)) for _ in range(240)];y=y/np.abs(y).max()*.5+place(9,o);k=SR;y[:,:k]=y[:,:k]*np.sqrt(np.linspace(0,1,k))+y[:,-k:]*np.sqrt(np.linspace(1,0,k));fin('water',y[:,:-k],.6,80,f=.001)
# tilki: kisa hav + inilti
def yip(f0,f1,d,s):
    L=int(d*SR);u=np.linspace(0,1,L);f=f0+(f1-f0)*u+120*np.sin(np.pi*u);p=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(p*k)/k*w for k,w in((1,1),(2,.8),(3,.5),(4,.3),(5,.15)))+.25*nz(d,lambda q:bp(2500,1)(q),s);return y*np.sin(np.pi*u**.6)**1.2
fin('yip',room(place(1.0,[(0,yip(720,980,.11,1),1),(.19,yip(800,620,.13,2),.8)]),.25),.6,64);fin('whine',room(place(1.4,[(0,yip(900,1250,.42,3),.5),(.5,yip(1150,820,.55,4),.6)]),.25),.4,64)
# canlar: kalimba+cin tini D5
m=place(3.2,[(0,kal().note(74,2.4,1,.8),.8),(0,hit(I+'Finger Cymbals/*.wav',0,1,.7)[:,:int(2.5*SR)] if glob.glob('smp/'+I+'Finger Cymbals/*.wav') else kal().note(86,1.5,.5,.8),.10)]);fin('chime',room(m,.4,1.4),.8,80,f=.5)
# yazi / tas donme / kumas
o=[(q*.05,nz(.05,lambda f:bp(3200,.8)(f),q)*np.hanning(int(.05*SR)),.4+.6*R.random()) for q in range(16)];fin('page',place(.9,o),.35,64)
n=int(1.3*SR);t=np.arange(n)/SR;fin('turn',room(place(1.5,[(0,nz(1.3,lambda q:bp(260,.8)(q)+.4*bp(900,1)(q),12)*np.interp(t,[0,.1,1.0,1.15,1.3],[0,1,.9,.3,0])*(1+.4*np.sign(np.sin(t*70))),1),(1.12,caj(deep[1],1,.7),.6)]),.3),.8,80)
fin('splash',room(place(1.6,[(0,nz(1.2,lambda q:bp(700,.5)(q)+.7*bp(2400,.6)(q),21)*np.exp(-np.arange(int(1.2*SR))/SR*4.5)*np.minimum(1,np.arange(int(1.2*SR))/SR/.03),1)]+o[:0]),.3),.7,80)
