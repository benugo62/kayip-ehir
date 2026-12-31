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
br=[(k,(np.abs(np.fft.rfft(c.mean(0)[:16384]))**2)) for k,c in enumerate(C)];cen=sorted(range(18),key=lambda k:(br[k][1]*np.arange(len(br[k][1]))).sum()/br[k][1].sum());print('cajon',cen)
deep=cen[:6];mid=cen[6:12]
wood=lambda s,f=210:(lambda t:sum(a*np.sin(2*np.pi*f*q*t+s)*np.exp(-t*(16+9*q)) for q,a in((1,1),(1.58,.7),(2.31,.5),(3.4,.3),(4.9,.18))))(np.arange(int(.5*SR))/SR)
# tiklatma: 6 vurus, .5 sn arayla
o=[];
for i in range(6):o.append((i*.5,caj(mid[i%6],1,.78+.05*(i%3)),.8));o.append((i*.5,wood(i,240+14*i),.28));o.append((i*.5+.004,nz(.05,bp(1800,1.),i)*np.exp(-np.linspace(0,9,int(.05*SR))),.12))
fin('knock',room(place(3.0,o),.5),.8,96)
# omuz / yumruk: 4 darbe, .8 sn arayla
o=[]
for i in range(4):
    o+= [(i*.8,caj(deep[i%6],1,.55+.04*i),1.),(i*.8,low(bdr(i,1,1.25),260)[:,:int(.7*SR)],.55),(i*.8,wood(i+7,120+9*i),.45),(i*.8+.03,hit(I+'Ratchet/*.wav',i,1,1.5)[:,:int(.10*SR)],.10)]
    o+=[(i*.8+.05+R.random()*.16,wood(i*5+j,500+R.random()*700)[:int(.09*SR)],.10) for j in range(5)]
fin('thud',room(place(3.2,o),.5),.92,112)
# mandal takirtisi 1.1 sn
o=[(t+R.normal()*.008,wood(j,760+R.random()*500)[:int(.12*SR)]*np.exp(-np.linspace(0,5,int(.12*SR))),R.uniform(.4,1)) for j,t in enumerate((.02,.09,.15,.27,.33,.46,.52,.60,.71))]+[(t,hit(I+'Anvil/*.wav',j,1,1.9)[:,:int(.16*SR)]*np.exp(-np.linspace(0,7,int(.16*SR))),.10) for j,t in enumerate((.03,.28,.47,.72))]
fin('latch',room(place(1.1,o),.3),.7,80)
# eski kapi: 3.4 sn gicirti + surtunme + dayanma
d=3.4;n=int(d*SR);t=np.arange(n)/SR
def groan(seed,f0,f1):
    r=np.random.default_rng(seed);u=t/d;f=f0+(f1-f0)*u+18*np.sin(u*9+seed)+9*np.sin(u*31)+r.normal(size=1)*4;j=np.interp(t,np.arange(0,d+.05,.05),r.normal(size=len(np.arange(0,d+.05,.05))))*5;p=np.cumsum(np.maximum(f+j,8))/SR;q=np.where(np.diff(np.floor(p))>0)[0];y=np.zeros(n);y[q]=r.uniform(.5,1,len(q));e=np.interp(u,[0,.04,.2,.35,.5,.62,.8,.95,1],[0,.9,.7,.35,.8,.45,.7,.3,0])
    return fftfilt(y,lambda z:bp(410,6)(z)+.9*bp(770,9)(z)+.6*bp(1240,10)(z)+.35*bp(2150,9)(z)+.2*bp(3300,8)(z))*e
g=groan(1,34,78);g2=groan(5,21,46);g/=np.abs(g).max();g2/=np.abs(g2).max();rub=hit('VSCO-2-CE/Percussion/bassdrum_rub2_v1.wav',0,1,1.3);rub=rub[:,:n] if rub.shape[1]>=n else np.pad(rub,((0,0),(0,n-rub.shape[1])))
y=place(4.0,[(0,g,.55),(.03,g2,.4),(0,hi(rub,120)*np.minimum(1,t/.1),.30),(.0,nz(d,lambda q:bp(1500,.5)(q),3)*np.interp(t,[0,.1,2.8,3.2,3.4],[0,.05,.04,.02,0]),1),(3.2,caj(deep[2],1,.6),.5),(3.2,wood(2,150),.25)])
fin('door',room(y,.55,.7),.82,96)
# kum adimi (4) + tas adimi (4) + ahsap yok; .4 sn arayla
sh=lambda k,r:hi(hit(I+'Shaker, Small/Mid_ShakerLow*',k,1,r),250);cb=lambda k,r:hit(I+'Cabasa/*.wav',k,1,r)
o=[]
for i in range(4):
    a=sh(i,.42+.05*(i%2))[:,:int(.30*SR)];a=a*np.minimum(1,np.arange(a.shape[1])/SR/.02)*np.exp(-np.arange(a.shape[1])/SR*7);b=sh(i+5,.60)[:,:int(.2*SR)];b=b*np.exp(-np.arange(b.shape[1])/SR*13)
    th=np.sin(2*np.pi*(58*np.arange(int(.16*SR))/SR+20*(1-np.exp(-np.arange(int(.16*SR))/SR*30))/30))*np.exp(-np.arange(int(.16*SR))/SR*30);o+=[(i*.4,th,.42),(i*.4,a/np.abs(a).max(),.55),(i*.4+.085,b/np.abs(b).max(),.36)]
for i in range(4):
    k=(i+4)*.4;c=hi(caj(cen[12+i%6],1,.9+.06*i),180)[:,:int(.25*SR)];c=c*np.exp(-np.arange(c.shape[1])/SR*26);s=sh(i+2,.9)[:,:int(.16*SR)];s=s*np.exp(-np.arange(s.shape[1])/SR*20);th=np.sin(2*np.pi*92*np.arange(int(.1*SR))/SR)*np.exp(-np.arange(int(.1*SR))/SR*42);o+=[(k,c/np.abs(c).max(),.6),(k,th,.4),(k+.012,s/np.abs(s).max(),.16),(k+.09,s/np.abs(s).max(),.12)]
y=place(3.2,o);
for i in range(8):
    a=int(i*.4*SR);b=int((i+1)*.4*SR);z=y[:,a:b];y[:,a:b]=z/np.sqrt((z**2).mean())*.1;k=int(.03*SR);y[:,b-k:b]*=np.linspace(1,0,k)
fin('steps',y,.85,112)
# kuslar (kirlangic) 9 sn
o=[]
for i in range(26):
    q=int(R.uniform(.05,.16)*SR);u=np.arange(q)/q;f=R.uniform(3300,5200)*(1+.25*np.sin(u*np.pi*R.uniform(1,3)+R.random()*6));o.append((R.uniform(0,8.4),np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u)**1.5,R.uniform(.1,.7)))
fin('birds',room(place(9,o),1.2,1.),.4,64,f=.4)
# kumas hisirtisi + nefes nefese
q=int(.5*SR);u=np.arange(q)/q;fin('cloth',place(.5,[(0,nz(.5,lambda f:bp(2600,.6)(f)*lpf(7000)(f),8)*(np.exp(-((u-.25)/.1)**2)+.7*np.exp(-((u-.6)/.13)**2)),1)]),.5,64)
o=[]
for i in range(5):
    for k,(a,w,fq,g) in enumerate(((0,.30,1900,.55),(.42,.42,1150,.9))):
        L=int(w*SR);v=np.arange(L)/L;o.append((i*.95+a+R.normal()*.02,nz(w,lambda f:bp(fq,1.1)(f)+.6*bp(fq*2.1,2)(f)+.25*bp(560,3)(f),i*2+k)*np.sin(np.pi*v**.8)**1.3,g*(1-.13*i)))
fin('pant',place(5,o),.5,72)
