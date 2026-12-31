from syn import *
def nz(d,fn,s=0):n=int(d*SR);return fftfilt(np.random.default_rng(s).normal(size=n+2000),fn)[1000:1000+n]
def nm(y,p=.8):return y*p/np.abs(y).max()
def seq(items,d):
    o=np.zeros(int(d*SR))
    for t,y,g in items:
        i=int(t*SR);L=min(len(y),len(o)-i)
        if L>0:o[i:i+L]+=y[:L]*g
    return o
def grain(d,n,fn,seed,sharp=3):
    r=np.random.default_rng(seed);return seq([(d*r.beta(1.6,sharp),nz(r.uniform(.004,.02),fn,int(r.integers(1e6)))*np.exp(-np.linspace(0,5,1))*1,r.uniform(.2,1)) for _ in range(n)],d+.05)
# kum adimlari (4) ve tas adimlari (4) tek dosyada: 0.4 sn arayla
o=[]
for i in range(4):
    n=int(.4*SR);t=np.arange(n)/SR;y=nz(.4,lambda q:bp(900+i*120,.6)(q)*lpf(3800)(q),i)*np.exp(-((t-.05)/.045)**2)+.55*nz(.4,lambda q:bp(1500,.6)(q),i+9)*np.exp(-((t-.15)/.05)**2)+.5*nz(.4,lpf(170),i+20)*np.exp(-t*38);o.append(nm(y,.7))
for i in range(4):
    n=int(.4*SR);t=np.arange(n)/SR;y=.9*nz(.4,lambda q:bp(420+40*i,1.5)(q),i+30)*np.exp(-t*55)+.4*nz(.4,lambda q:bp(2300,1)(q),i+40)*np.exp(-t*90)+.22*nz(.4,lambda q:bp(3000,.7)(q),i+50)*np.exp(-((t-.09)/.03)**2)+.5*np.sin(2*np.pi*95*t)*np.exp(-t*45);o.append(nm(y,.7))
save('steps',np.concatenate(o),96)
# ruzgar 16 sn dongu
def wind(d,seed):
    n=int(d*SR);t=np.arange(n)/SR;a=nz(d,lambda q:bp(260,.7)(q),seed);b=nz(d,lambda q:bp(620,3)(q),seed+1);c=nz(d,lambda q:bp(1150,7)(q),seed+2);g=lambda k,s:.5+.5*np.sin(2*np.pi*t*k/d+s)
    y=a*(.5+.5*g(2,seed))+.8*b*g(3,seed+1)**2+.5*c*g(5,seed+2)**3;return y
w=np.stack([wind(18,1),wind(18,5)]);f=2*SR;w[:,:f]=w[:,:f]*np.sqrt(np.linspace(0,1,f))+w[:,-f:]*np.sqrt(np.linspace(1,0,f));save('wind',nm(w[:,:-f],.6),80)
# kum firtinasi 14 sn
n=14*SR;t=np.arange(n)/SR;y=np.stack([nz(14,lambda q:bp(420,.4)(q)+.3*bp(2800,.6)(q),s)*(.75+.25*np.sin(2*np.pi*t*.37+s))+.7*nz(14,lambda q:bp(700,5)(q),s+3)*(.5+.5*np.sin(2*np.pi*t*.23+s))**2 for s in(1,2)]);save('storm',nm(y*env(n,.6,2),.85),96)
# deprem 7 sn
n=7*SR;t=np.arange(n)/SR;e=np.clip(t/.8,0,1)*np.exp(-np.maximum(t-3.2,0)*.9)
y=nz(7,lpf(85),3)*3+1.2*nz(7,lambda q:bp(140,1)(q),4)*(.5+.5*np.sign(np.sin(2*np.pi*11*t+3*np.sin(t*7))))
r=np.random.default_rng(5);y=y/np.abs(y).max()+seq([(r.uniform(.3,5.2),nz(.25,lambda q:bp(r.uniform(300,1500),1.3)(q),k)*np.exp(-np.linspace(0,9,int(.25*SR))),r.uniform(.3,1.6)) for k in range(90)],7);save('quake',nm(y*e,.95),96)
# kemik takirtilari
def bone(f,s):
    n=int(.12*SR);t=np.arange(n)/SR;r=np.random.default_rng(s);return sum(np.sin(2*np.pi*f*k*t+r.random()*6)*np.exp(-t*(60+25*k))*a for k,a in((1,1),(2.31,.6),(3.87,.4),(5.4,.2)))+.5*nz(.12,lambda q:bp(2600,1)(q),s)*np.exp(-t*160)
r=np.random.default_rng(8);y=seq([(1.7*r.beta(1.3,2.2),bone(r.uniform(520,1500),k),r.uniform(.25,1)) for k in range(34)],2.0);save('rattle',nm(y,.8),80)
y=seq([(k*.085+r.uniform(0,.02),bone(r.uniform(900,1500),k+60),r.uniform(.5,1)) for k in range(11)],1.1);save('teeth',nm(y,.7),64)
# tas kapi 4 sn
n=4*SR;t=np.arange(n)/SR;y=nz(4,lambda q:bp(210,.7)(q)+.5*bp(1100,1)(q),9)*(.6+.4*nz(4,lpf(14),10)/nz(4,lpf(14),10).std()*.5)*np.clip(t/.3,0,1)*(t<3.3)*np.clip((3.4-t)/.2,0,1);y=nm(y,.6);y=y+seq([(3.25,boom(1),.9)],4);save('stone',nm(y,.9),80)
# ahsap kapi gicirtisi
n=int(2.2*SR);t=np.arange(n)/SR;f=55+40*np.sin(t*2.1)+18*np.sin(t*9);p=np.cumsum(f)/SR;y=np.zeros(n);q=np.where(np.diff(np.floor(p))>0)[0];y[q]=1;y=fftfilt(y,lambda z:bp(620,5)(z)+.8*bp(1350,7)(z)+.5*bp(2300,8)(z))*np.sin(np.pi*np.clip(t/2.2,0,1))**.6;save('creak',nm(y,.7),64)
# kalp
n=SR;t=np.arange(n)/SR;k=lambda s,a:np.where(t>s,np.sin(2*np.pi*(52*(t-s)))*np.exp(-np.maximum(t-s,0)*17)*a,0);save('heart',nm(k(0.02,1)+k(.3,.75),.9),64)
# buluntu: kora parlak akor
m=Mix(4.5);[m.add(kora(x,3.5,i),.02+i*.085,.6,.3+.08*i,.6) for i,x in enumerate((62,66,69,74,78,81))];m.add(choir([74,78],1.5,'uu',3,.6,1.5),.2,.18,rev=.9);save('find',m.out(2.4,6000,.8,fade=(.001,1)),96)
# gerilim vurusu (jump)
m=Mix(5);m.add(boom(1),0,1,rev=.5);m.add(strings([61,62,67,68,73],.5,.01,2.6,4200),0,1.2,rev=.6);m.add(choir([73,74,79],.4,'aa',5,.02,2.4),0,.8,rev=.8);save('sting',m.out(3,6000,.95,fade=(.001,1)),96)
# can
m=Mix(9);
for d in(0,3.2):
    n=int(6*SR);t=np.arange(n)/SR;m.add(sum(a*np.sin(2*np.pi*146.8*k*t+k)*np.exp(-t*c) for k,a,c in((.5,.7,.5),(1,1,.7),(1.19,.6,.9),(1.5,.5,1.2),(2,.8,1.4),(2.51,.35,2),(3.01,.3,2.6),(4.1,.25,4),(5.4,.15,6)))*np.minimum(1,t*900),d,.6,.5,.6)
save('bell',m.out(4,5000,.92,fade=(.001,1.5)),96)
# ates
r=np.random.default_rng(11);n=8*SR;y=nz(8,lambda q:bp(300,.6)(q),60)*.25;y=y/np.abs(y).max()*.3+seq([(r.uniform(0,7.8),nz(.03,lambda q:bp(r.uniform(1200,5000),1)(q),k)*np.exp(-np.linspace(0,8,int(.03*SR))),r.exponential(.4)) for k in range(170)],8);save('fire',nm(y,.6),64)
# fisilti
y=np.zeros(4*SR)
for k,(t0,f1,f2,d) in enumerate(((.2,600,1200,.35),(.6,350,2100,.3),(1.0,700,1100,.4),(1.7,300,2300,.35),(2.1,650,1300,.6))):
    g=nz(d,lambda q:bp(f1,3)(q)+bp(f2,5)(q)+.3*bp(4500,2)(q),k+70)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**.7;y=y+seq([(t0,g/np.abs(g).max(),1)],4)
m=Mix(5);m.add(y,0,.5,.3,1.4);save('whisper',m.out(3,6000,.6,fade=(.01,1)),64)
# su damlasi zaten muzikte; cocuk nefesi
n=int(1.6*SR);t=np.arange(n)/SR;y=nz(1.6,lambda q:bp(1500,.9)(q)+.6*bp(700,2)(q),80)*(np.exp(-((t-.35)/.16)**2)+.6*np.exp(-((t-1.05)/.22)**2));save('breath',nm(y,.45),64)
