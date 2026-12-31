import sys
from syn import *
# NINNI: annenin ezgisi (Re minor)
LUL=[('A4',1.5),('D5',.5),('C5',1),('Bb4',.5),('A4',.5),('G4',1),('A4',2),(None,1),('F4',1.5),('A4',.5),('G4',1),('F4',.5),('E4',.5),('D4',3),(None,1)]
LUL2=[('D5',1.5),('F5',.5),('E5',1),('D5',1),('C5',1),('A4',2),(None,1),('Bb4',1),('A4',.5),('G4',.5),('F4',1),('E4',1),('D4',3),(None,1)]
tr=lambda L,k:[(None if a is None else nt(a)+k,b) for a,b in L]
def arp(m,t0,chords,bpm,inst,g,pat=(0,2,4,1,3,2,4,3),div=2,rev=.35,hum=.012,skip=0.,oct=0):
    b=60/bpm;t=t0
    for ch,beats in chords:
        c=[nt(x)+oct for x in ch];s=sorted(c+[x+12 for x in c])
        for i in range(int(beats*div)):
            if R.random()<skip and i%div:continue
            v=(1 if i%(div*2)==0 else .72)*R.uniform(.8,1.05);k=s[pat[i%len(pat)]%len(s)];m.add(inst(k,2.6,i),t+i*b/div+R.normal()*hum,g*v,.3+.4*((k*7)%10)/10,rev)
        m.add(inst(c[0]-12,3.4,1),t+R.normal()*hum,g*1.05,.45,rev);t+=beats*b
    return t
Dm=('D3','F3','A3');Gm=('G3','Bb3','D4');A7=('A3','C3','E4');Bb=('Bb3','D3','F4');F=('F3','A3','C4');C=('C3','E3','G3');Eb=('Eb3','G3','Bb3');D=('D3','F#3','A3');A_=('A3','C#4'if 0 else'E4','A3')
def theme():
    """acilis: 84 sn"""
    bpm=66;b=60/bpm;m=Mix(86);R0=0
    m.add(strings([38,45],30,5,6,700),0,.55,rev=.5);m.add(boom(.5),.5,.8,rev=.6)
    m.add(ney([('D5',2),('Eb5',.5),('D5',.5),('C5',1),('D5',3),(None,1),('F#5',1),('G5',.5),('F#5',.5),('Eb5',1),('D5',3),(None,1)],54),2,.34,.62,.75)
    t=arp(m,16*b,[(Dm,4),(Bb,4),(Gm,4),(Dm,4)]*2,bpm,kora,.36)
    m.add(voice(LUL,bpm,'mm',seed=4),16*b,.42,.45,.6);m.add(voice(LUL2,bpm,'uu',seed=5),32*b-0*b,.40,.45,.6)
    m.add(choir([50,57,62],16*b,'uu'),31*b,.5,rev=.7)
    t=arp(m,48*b,[(Dm,4),(Bb,4),(F,4),(C,4),(Gm,4),(Bb,4),(Dm,8)],bpm,kora,.34,div=2)
    for i in range(48,76,2):m.add(dum(.8),i*b,.42,.5,.35);m.add(tek(.6),(i+1)*b,.2,.6,.4);m.add(tek(.4),(i+1.5)*b,.16,.4,.4)
    m.add(ney(LUL,bpm,seed=9),48*b,.36,.6,.65);m.add(strings([50,57,62,65],15*b,2.5,3,1500),48*b,.55,rev=.5);m.add(strings([46,58,62,65],8*b,2,3,1700),64*b,.5,rev=.5);m.add(choir([62,65,69],24*b,'aa',4),52*b,.42,rev=.8)
    m.add(voice(tr(LUL2,0),bpm,'aa',seed=8),64*b,.3,.4,.8)
    save('theme',m.out(3.4,peak=.9,fade=(.3,6)),128)
def explore():
    """kesif: ~93 sn, sakin; ud+ney"""
    bpm=72;b=60/bpm;m=Mix(98)
    m.add(strings([38,45],88,6,6,520),0,.34,rev=.5)
    O=[('D4',1.5),('Eb4',.5),('F#4',1),('G4',1),('F#4',.5),('Eb4',.5),('D4',2),(None,1),('A4',1),('Bb4',.5),('A4',.5),('G4',1),('F#4',1),('Eb4',1),('D4',2),(None,1)]
    O2=[('D4',.5),('F#4',.5),('G4',.5),('A4',1.5),('C5',.5),('Bb4',.5),('A4',1),('G4',.5),('F#4',.5),('G4',2),(None,1),('F#4',.5),('G4',.5),('F#4',.5),('Eb4',.5),('D4',.5),('C4',.5),('D4',3),(None,1)]
    def melo(L,t,g=.42,k=-12):
        for a,d in L:
            if a:
                x=nt(a)+k;m.add(oud(x,2.4,int(t)),t+R.normal()*.012,g*R.uniform(.85,1.05),.42,.4)
                if d>=1.5:
                    for q in range(int(d*4)-1):m.add(oud(x,.6,q),t+(q+1)*b/4+R.normal()*.008,g*.35*R.uniform(.7,1),.42,.4)
            t+=d*b
        return t
    t=melo(O,2*b);t=melo(O2,t);t2=melo(O,t+2*b,.36);t3=melo(O2,t2,.36)
    m.add(ney([(None,1),('A4',2),('Bb4',1),('A4',1),('F#4',2),('G4',1),('A4',3),(None,2),('D5',2),('C5',1),('Bb4',.5),('A4',.5),('G4',2),('F#4',1),('D4',3)],bpm,seed=13),30*b,.26,.66,.8)
    m.add(voice(LUL,58,'mm',seed=21),70*b,.20,.5,1.);m.add(ney(LUL2,64,seed=17),88*b,.24,.35,.85)
    for i in range(16,104,4):
        m.add(dum(.7),i*b,.34,.5,.4);m.add(dum(.45),(i+1.5)*b,.25,.5,.4);m.add(tek(.5),(i+2)*b,.17,.6,.45);m.add(tek(.3),(i+3)*b,.13,.4,.45);m.add(tek(.25),(i+3.5)*b,.12,.4,.45)
        for q in range(8):m.add(shk(.5 if q%2 else .8),(i+q/2)*b,.05,.7,.2)
    m.add(choir([50,57],10,'uu',4,3,4),44*b,.3,rev=.8);m.add(choir([51,58],10,'uu',4,3,4),56*b,.28,rev=.8)
    save('explore',m.out(3.0,3800,.8,fade=(2,4)),112)
def dark():
    """yeralti: ~50 sn"""
    m=Mix(54);n=54*SR;t=np.arange(n)/SR
    y=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*r*t))*(.5+.5*np.sin(2*np.pi*r*.7*t+i)) for i,(f,r) in enumerate(((36.7,.05),(55.2,.07),(58.3,.043),(73.6,.031))))
    m.add(y*.2,0,.9,rev=.3);m.add(strings([26,33],46,6,6,300),0,.7,rev=.5)
    for i,(k,a) in enumerate((([62,63],4),([69,70],14),([60,61,66],25),([62,68],37))):m.add(choir(k,8,'aa',4,3.5,4),a,.24,rev=1.)
    for a in(7,19.5,31,44):
        q=int(5*SR);s=np.arange(q)/SR;f=1400+500*np.sin(s*1.3)+R.normal()*200;z=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*s/5)**2*.5+np.sin(2*np.pi*np.cumsum(f*1.06)/SR)*np.sin(np.pi*s/5)**2*.5;m.add(z,a,.035,R.random(),1.2)
    for a in(2,12,23,35,47):m.add(boom(.7),a,.5,rev=.8)
    m.add(voice(LUL[:7],44,'uu',seed=31),27,.11,.75,1.6)
    for a in np.arange(3,50,3.1):
        q=int(.35*SR);s=np.arange(q)/SR;m.add(np.sin(2*np.pi*(1500*s+900*(1-np.exp(-s*30))/30))*np.exp(-s*22),a+R.random()*1.5,.06,R.random(),1.4)
    save('dark',m.out(4.6,2600,.85,fade=(2,3)),96)
def chase():
    bpm=138;b=60/bpm;m=Mix(16*4*b*1+4)
    for bar in range(16):
        t=bar*4*b
        for q,v in((0,1),(1.5,.7),(2,.5),(3,.85),(3.5,.6)):m.add(dum(v,56),t+q*b,.8,.5,.25)
        for q in np.arange(0,4,.5):m.add(tek(.8 if q%1 else .4),t+q*b,.24,.35+.3*(q%1),.3);m.add(shk(.9),t+q*b,.08,.7,.1);m.add(shk(.6),t+(q+.25)*b,.07,.3,.1)
        if bar%4==0:m.add(boom(1),t,.8,rev=.5)
        root=[38,38,39,36][bar//4%4]
        for q in np.arange(0,4,.5):m.add(oud(root+(0 if q%1==0 else 12)+(1 if q in(1.5,3.5) else 0),.5,int(q*2)),t+q*b,.42,.45,.2)
        if bar%2==0:m.add(strings([root+24,root+25,root+30],7.0*b,.3,.6,2300),t,.34,rev=.4)
        if bar%4==3:m.add(choir([root+36,root+37],2.4*b,'aa',4,.4,.6),t+b,.34,rev=.6)
    save('chase',m.out(1.8,5000,.92,fade=(.01,1.2)),112)
def finale():
    bpm=70;b=60/bpm;m=Mix(84)
    P=[(D,4),(('G3','B3','D4'),4),(D,4),(('A3','C#4' if 0 else 'E4','A3'),4)]
    lul=[(a if a is None else {'C5':'C#5'}.get(a,a),x) for a,x in LUL];N['C#']=1
    mj=lambda L:[(None if a is None else nt(a)+{5:1,10:1,0:1}.get(N[a[:-1]],0),d) for a,d in L]
    Dj=('D3','F#3','A3');Gj=('G3','B3','D4');Aj=('A3','C#3','E4');Bm=('B3','D3','F#4')
    t=arp(m,0,[(Dj,4),(Gj,4),(Bm,4),(Aj,4)]*2+[(Gj,4),(Dj,4),(Gj,4),(Aj,4)]+[(Dj,4),(Gj,4),(Dj,8)],bpm,kora,.38,div=2)
    t=arp(m,32*b,[(Dj,4),(Gj,4),(Bm,4),(Aj,4),(Dj,4),(Gj,4),(Dj,8)],bpm,kora,.2,pat=(4,3,5,2,4,1),div=3,oct=12)
    m.add(voice(mj(LUL),bpm,'mm',seed=4),0*b,.44,.45,.6);m.add(voice(mj(LUL2),bpm,'uu',seed=5),16*b,.44,.45,.6);m.add(voice(mj(LUL),bpm,'aa',seed=6),32*b,.42,.42,.7);m.add(ney(mj(LUL),bpm,seed=7),32*b,.22,.65,.7);m.add(ney(mj(LUL2),bpm,seed=8),48*b,.34,.6,.75)
    m.add(strings([50,57,62,66],16*b,3,3,1700),16*b,.5,rev=.5);m.add(strings([43,55,59,62,67],8*b,2,3,2000),32*b,.5,rev=.5);m.add(strings([45,57,61,64,69],8*b,2,3,2000),40*b,.5,rev=.5);m.add(strings([38,50,57,62,66,69],18*b,2,8,2000),48*b,.5,rev=.5)
    m.add(choir([62,66,69,74],30*b,'aa',4,3,6),32*b,.55,rev=.8)
    for i in range(16,64,4):
        m.add(dum(.8),i*b,.45,.5,.35);m.add(dum(.5),(i+2.5)*b,.3,.5,.35);[m.add(tek(.5),(i+q)*b,.18,.6,.4) for q in(1,2,3,3.5)];[m.add(shk(.8 if q%2==0 else .5),(i+q/2)*b,.07,.7,.2) for q in range(8)]
    save('finale',m.out(3.2,5000,.9,fade=(.2,7)),128)
def hum():
    m=Mix(24);m.add(voice(LUL,66,'mm',seed=4),.2,.7,.5,.5);m.add(voice(LUL,66,'uu',det=.03,seed=14),.2,.15,.5,.9);save('hum',m.out(2.6,3500,.85),80,True)
{f.__name__:f for f in(theme,explore,dark,chase,finale,hum)}[sys.argv[1]]()
