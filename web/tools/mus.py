import sys
from smp import *
R=np.random.default_rng(5)
# NINNI (Re minor) - annenin ezgisi
LUL=[('A4',1.5),('D5',.5),('C5',1),('Bb4',.5),('A4',.5),('G4',1),('A4',2),(None,1),('F4',1.5),('A4',.5),('G4',1),('F4',.5),('E4',.5),('D4',3),(None,1)]
LUL2=[('D5',1.5),('F5',.5),('E5',1),('D5',1),('C5',1),('A4',2),(None,1),('Bb4',1),('A4',.5),('G4',.5),('F4',1),('E4',1),('D4',3),(None,1)]
n_=lambda s:nt(s) if isinstance(s,str) else s
def arp(m,ins,t0,ch,bpm,g,pat,div=2,rev=.45,pan=.42,w=.22,oct=0,bass=True,sw=0,seed=0,dyn=None):
    """akor dizisini kirik calar; insan eli zamanlamasi ve siddeti"""
    r=np.random.default_rng(seed);b=60/bpm;t=t0
    for ci,(c,q) in enumerate(ch):
        s=[n_(x)+oct for x in c]
        for i in range(int(q*div)):
            k=pat[i%len(pat)]
            if k is None:continue
            o=s[k%len(s)]+12*(k//len(s));ac=1 if i%(div*2)==0 else .74 if i%div==0 else .6;v=ac*r.uniform(.86,1.1)*(dyn(t) if dyn else 1);d=(sw*b/div if i%2 else 0)
            m.add(ins.note(o,1.6 if div<3 else 1.1,v,1.4,k=i),t+i*b/div+d+r.normal()*.009,g,pan+w*(((o*7)%12)/12-.5)*2,rev)
        if bass:m.add(ins.note(s[0]-12 if s[0]>=48 else s[0],2.6,.95*(dyn(t) if dyn else 1),1.6),t+r.normal()*.008,g*.95,.46,rev)
        t+=q*b
    return t
def groove(m,t0,bars,bpm,pat,g=1,rev=.3,seed=3,beats=4):
    """pat: {(vurus): (calgi, siddet, pan)}"""
    r=np.random.default_rng(seed);b=60/bpm;j=0
    for bar in range(bars):
        for q,f,v,p in pat(bar):
            j+=1;m.add(f(j),t0+(bar*beats+q)*b+r.normal()*.006,g*v*r.uniform(.85,1.1),p,rev)
Dm9=['D3','A3','D4','E4','F4','A4'];Bbm7=['Bb2','F3','D4','F4','A4','C5'];Gm9=['G2','D3','Bb3','D4','F4','A4'];Am=['A2','E3','C4','E4','G4','A4'];Asus=['A2','E3','D4','E4','A4','D5'];A7=['A2','E3','C#4','E4','G4','A4'];Fj=['F2','C3','A3','C4','F4','A4'];Cj=['C3','G3','C4','E4','G4','C5'];Dhj=['D3','A3','D4','F#4','A4','D5'];Ebj=['Eb3','Bb3','Eb4','G4','Bb4','D5']
N['C#']=1;N['G#']=8
def theme():
    """acilis filmi - 92 sn, sahnelere birebir"""
    H,K,F,Rr,V,VF,Vn,Va,C,Cb,Vt,Ct,Ho=harp(),kal(),flu(),rec(),vln(),vlnf(),vns(),vas(),vcs(),cbs(),vnt(),vct(),hrn();m=Mix(102)
    # 0-10.5: col, uzak cagri
    m.add(pad(Cb,['D2'],9,2.5,3,.8),0,.5,.45,.5);m.add(pad(C,['D3','A3'],8.6,3.5,3,.7),.6,.42,.5,.6);m.add(frm(0,1),.35,.5,.5,.9);m.add(frm(1,1),5.1,.36,.5,.9)
    m.add(legato(F,[('A4',.9),('D5',2.2),('Eb5',.35),('D5',.35),('C5',.6),('D5',2.6)],62,1,.06,.22,.0,3,.9,.14,.10),1.5,.42,.6,1.1)
    for i,(k,t) in enumerate((('D4',3.0),('A4',3.9),('D5',4.8),('F5',6.4),('E5',7.3),('A4',8.3),('C5',9.2))):m.add(K.note(n_(k),2.5,.8,1.5),t,.30,.3+.05*i,.9)
    # 10.5-19.5 yuruyus (84 bpm)
    bp0=84;b=60/bp0;T=10.5
    arp(m,H,T,[(Dm9,4),(Bbm7,4),(Gm9,2),(Asus,2)],bp0,.46,(0,2,3,4,1,3,5,3),2,.4)
    groove(m,T,3,bp0,lambda B:[(0,frm,.42,.5),(1.5,frq,.2,.5),(2,tekq,.18,.62),(2.5,frq,.22,.5),(3,teks,.16,.4),(3.5,tekq,.12,.62)]+[(q/2,shk,.07 if q%2 else .11,.72) for q in range(8)],1,.35)
    m.add(pad(C,['D3','A3'],2.6,1,1.4,.7),T,.34,.4,.5);m.add(pad(C,['Bb2','F3'],2.6,.6,1.4,.7),T+4*b,.34,.4,.5);m.add(pad(C,['G2','D3'],1.6,.5,1.2,.7),T+8*b,.34,.4,.5)
    m.add(legato(Rr,[('D5',1.5),('F5',.5),('E5',1),('D5',1),('C5',.5),('D5',.5),('A4',2.5),(None,.5),('Bb4',1),('A4',1),('G4',.5),('A4',1.5)],bp0,1,.05,.16,.5,5,.5,.12,.05),T,.34,.62,.75)
    # 19.5-27.5 ninni
    bp1=70;b=60/bp1;T=19.4;arp(m,H,T,[(Dm9,3),(Gm9,2),(Am,3),(Bbm7,2)],bp1,.38,(0,2,4,3,5,4),2,.5,seed=2)
    m.add(voice(LUL,bp1,'mm',seed=4),T+.1,.27,.44,.9);m.add(legato(V,LUL,bp1,1,.07,.0,.3,4,.4,.14),T+.1,.22,.56,.8);m.add(pad(Va,['F4','A4'],3,1.4,2,.6),T,.22,.6,.6);m.add(pad(Va,['D4','G4'],3.2,1,2,.6),T+4*b,.22,.6,.6)
    # 27.5-36 kapi: genisler
    T=27.6
    for i,(lo,mid,hi,d) in enumerate(((['Bb2','F3'],['D4','F4','Bb4'],['F5'],2.1),(['F2','C3'],['C4','F4','A4'],['A5'],2.1),(['C3','G3'],['E4','G4','C5'],['G5'],2.1),(['D2','A2','D3'],['D4','F4','A4'],['A5','D5'],3.0))):
        t=T+i*2.05;g=.42+.10*i;m.add(pad(Cb,[lo[0]],d,.35,1.3,.9,.25),t,g*1.0,.45,.4);m.add(pad(C,lo,d,.35,1.3,1,.25),t,g*1.15,.38,.45);m.add(pad(Va,mid,d,.4,1.3,1,.25),t,g,.62,.45);m.add(pad(Vn,[x for x in mid]+hi,d,.45,1.4,1,.25),t,g*1.05,.32,.5);m.add(pad(Ho,mid[:2],d,.5,1.4,.9,.4),t,g*.55,.66,.6)
        m.add(bdr(i,1),t,.42+.08*i,.5,.5);m.add(frm(i,1),t+1.02,.3,.5,.4)
    arp(m,H,T,[(Bbm7,3),(Fj,3),(Cj,3),(Dm9,4)],60/2.05*3,.36,(0,2,4,5,3,4),3,.45,bass=False,seed=4)
    m.add(legato(VF,[('D5',2),('F5',1),('A5',2),('G5',1),('E5',1.5),('G5',1.5),('A5',4)],60/2.05*3,1,.08,.0,.3,9,.3,.12),T,.24,.42,.7);m.add(cym('Short'),T+4.2,.16,.6,.5)
    # 36-47 anne-cocuk: ince
    # 35.8-42 hayranlik
    T=35.9;arp(m,H,T,[(Bbm7,3),(Gm9,3),(Asus,2)],80,.34,(0,2,4,3,5,4),2,.55,seed=8);m.add(pad(Va,['D4','F4','A4'],4.4,.8,2,.8,.4),T,.24,.6,.6);m.add(pad(C,['Bb2','F3'],2.2,.4,1.6,.8,.3),T,.30,.4,.5);m.add(pad(C,['G2','D3'],3.2,.5,1.6,.8,.3),T+2.25,.28,.4,.5);m.add(legato(Rr,[('D5',1),('F5',1),('E5',.5),('D5',.5),('Bb4',1.5),('A4',.5),('A4',2)],80,1,.05,.16,.5,17,.5,.12,.05),T+.4,.30,.6,.8)
    bp2=60;b=1;T=42.4;arp(m,H,T,[(Dm9,3),(Bbm7,3),(Gm9,3),(Asus,2)],bp2,.33,(0,2,4,3,5,None),2,.6,seed=6)
    m.add(legato(V,[('A4',1.5),('D5',.5),('C5',1),('Bb4',.5),('A4',.5),('G4',1),('A4',2.2)],bp2,1,.09,.0,.3,12,.5,.14),T+.2,.23,.55,.9)
    for k,t in (('D5',7.4),('F5',7.9),('E5',8.4),('A5',8.9),('D5',9.9)):m.add(K.note(n_(k)-(12 if n_(k)>78 else 0),2,.8,1.2),T+t,.28,.36,.9)
    # 47-67.4 firtina
    T=52.8;m.add(pad(Ct,['D3','Eb3'],7,3.5,2,1,.1),T,.34,.4,.4);m.add(pad(Vt,['D4','Eb4','A4'],7,4.5,2,1,.1),T+.6,.28,.6,.4);m.add(pad(Cb,['D2'],7,2,2,1),T,.55,.5,.4);m.add(cym('Long'),T+1.4,.30,.55,.5);m.add(gong('p',1,.8),T+.2,.5,.5,.9)
    m.add(legato(F,[('D5',1),('Eb5',1),('F#5',1.5),('Eb5',.5),('D5',2)],80,1,.05,.25,.5,15,.8,.14,.12),T+2.4,.24,.7,1.)
    T=59.4;bp3=126;b=60/bp3
    groove(m,T,7,bp3,lambda B:[(0,frm,.72,.5),(1.5,dumk,.5,.46),(2,frm,.55,.5),(3,dumk,.55,.46),(3.5,dumk,.42,.46)]+[(q/2,teks if q%4==2 else tekq,(.30 if q%4==2 else .17),.66) for q in range(1,8)]+[(q/4,shk,.10,.75) for q in range(16)],1,.25,8)
    for i in range(7):
        r0=[38,38,39,39,41,41,42][i];t=T+i*4*b;m.add(bdr(i),t,.6,.5,.4)
        for q in range(8):m.add(csp().note(r0+(0 if q%3 else 12)*(q%2),.22,.9,.12,k=q),t+q*b/2,.40,.38,.3);m.add(vsp().note(r0+12+(q%3==0),.18,.8,.12,k=q+3),t+q*b/2,.30,.62,.3)
        m.add(pad(Vt,[r0+24,r0+25,r0+30],3.4*b,.3,.6,1,.1),t,.20+.035*i,.4,.4);m.add(pad(Ct,[r0+12,r0+19],3.4*b,.2,.6,1,.1),t,.28+.02*i,.6,.4)
    m.add(cym('Long'),66.2,.34,.5,.4);m.add(pad(Ho,['D3','Eb3','A3'],2.5,1.8,.2,1,0),70.6,.6,.6,.5);m.add(bdr(2),73.15,.9,.5,1.2);m.add(gong('f',1,.72),73.15,.55,.5,1.2)
    cut=int(73.55*SR);k=int(.35*SR);z=int(78*SR);w=np.ones(m.n);w[cut:cut+k]=np.linspace(1,.06,k);w[cut+k:z]=.06;w[z:]=1;S1=m
    # 70.7-83.4 uyanis: yalniz
    m2=Mix(102);T=77.0;m2.add(pad(C,['D3'],10,4,3,.8),T,.24,.45,.7);m2.add(pad(Vn,['A5','D5'],9.5,4.5,3,.5),T+.8,.09,.6,.9)
    for k,t in (('A4',1.6),('D5',3.1),('C5',4.0),('Bb4',4.8),('A4',5.3),('G4',6.2),('A4',7.6)):m2.add(K.note(n_(k),2.6,.75,1.6),T+t,.34,.42+.04*(t%2),1.)
    m2.add(legato(V,[('F4',1.5),('A4',.5),('G4',1),('F4',.5),('E4',.5),('D4',2.5)],56,1,.1,.0,0,21,.6,.14),T+7.4,.16,.58,1.)
    # 83.4 baslik
    T=90.2;m2.add(bdr(1),T,.62,.5,.8);m2.add(gong('mf',1,.8),T,.30,.5,.9);m2.add(cym('Short'),T-2.0,.2,.6,.5)
    m2.add(pad(Cb,['D2'],5.5,.3,4,1,.2),T,.6,.45,.5);m2.add(pad(C,['D3','A3'],5.5,.4,4,1,.2),T,.55,.4,.5);m2.add(pad(Va,['D4','F4','A4'],5.5,.5,4,1,.2),T,.42,.6,.5);m2.add(pad(Vn,['D5','A5','F5'],5.5,.6,4,1,.2),T,.36,.4,.6);m2.add(pad(Ho,['D4','A4'],5,.7,3.5,.9,.3),T,.26,.6,.6)
    for i,k in enumerate(['D3','A3','D4','F4','A4','D5','F5','A5','D6']):m2.add(H.note(n_(k),3,.9,2),T+.02+i*.075,.40,.3+.05*i,.6)
    m2.add(legato(F,[('A4',.5),('D5',1.5),('C5',.5),('A4',.5),('D5',3)],60,1,.06,.2,0,23,.7,.14,.09),T+1.6,.30,.62,.9)
    # iki bolumu birlestir (firtina kesilir)
    n=int(3.4*1.35*SR)
    o1=S1.out(3.2,.5,(.02,.01),-16.5,2.2)*w;o2=m2.out(3.6,.55,(.01,3.2),-19.0,2.2);S=o1.copy();S[:,z:]=0;S+=o2;save("theme",S,160)
def explore():
    """kesif: 'Zerzura' ~ 163 sn, 76 bpm"""
    H,K,F,Rr,V,VF,Vn,Va,C,Cb,Dn,Vp=harp(),kal(),flu(),rec(),vln(),vlnf(),vns(),vas(),vcs(),cbs(),dan(),vcp();bpm=76;b=60/bpm;m=Mix(52*4*b+6);at=lambda bar:bar*4*b
    P1=[(Dm9,4),(Bbm7,4),(Gm9,4),(Asus,2),(A7,2)];P2=[(Bbm7,4),(Fj,4),(Gm9,4),(Dm9,4)];P3=[(Dhj,4),(Ebj,4),(Dhj,4),(['C3','G3','C4','Eb4','G4','C5'],2),(Dhj,2)]
    kp=(0,None,3,4,None,2,3,None);kt=(0,3,2,4,3,5,2,4)
    # giris: kalimba motifi (cocuk) + arp
    def kali(t0,bars,g=.34):
        mot=[(0,'D4'),(.75,'A4'),(1.5,'F4'),(2,'E4'),(2.75,'A4'),(3.5,'C5'),(4,'D4'),(4.75,'Bb4'),(5.5,'F4'),(6,'A4'),(6.75,'F4'),(7.5,'D4')]
        r=np.random.default_rng(int(t0));
        for c in range(bars//2):
            for q,k in mot:m.add(K.note(n_(k)+(5 if 0 else 0),1.6,r.uniform(.65,1),1.3,k=int(q)),t0+(c*8+q)*b+r.normal()*.008,g,.34+.3*((q*3)%1),.6)
    perc0=lambda B:[(0,frm,.36,.5),(1.5,frq,.17,.5),(2.5,frq,.20,.5)]+([(3.5,frs,.16,.6)] if B%2 else [])
    sh=lambda B:[(q/2,shk,(.10 if q%2==0 else .055),.74) for q in range(8)]
    maq=lambda B:[(0,dumk,.44,.47),(.5,tekq,.10,.6),(1,teks,.17,.62),(1.5,dumq,.26,.47),(2,dumk,.34,.47),(2.5,tekq,.12,.6),(3,teks,.20,.62),(3.5,tekq,.13,.6)]+([(3.25,tekq,.10,.6),(3.75,tekq,.12,.6)] if B%4==3 else [])
    kali(at(0),4);arp(m,H,at(2),P1[2:],bpm,.30,kp,2,.5);m.add(pad(C,['D3','A3'],14*b,4,3,.6,.2),0,.20,.45,.6)
    # A: ney (alto) ana ezgi
    M1=[(None,1),('A4',1),('D5',1.5),('E5',.5),('F5',1),('E5',.5),('D5',.5),('C5',.5),('D5',1.5),(None,1),('Bb4',1),('D5',1),('C5',.5),('Bb4',.5),('A4',2.5),('G4',.25),('A4',.25),('E4',2),(None,1)]
    M2=[(None,1),('A4',1),('D5',1.5),('E5',.5),('F5',1),('G5',.5),('F5',.5),('E5',.5),('D5',1.5),(None,1),('D5',1),('C5',.75),('Bb4',.25),('A4',1),('G4',1),('F4',.5),('E4',.5),('D4',2.5),(None,.5)]
    kali(at(4),8,.22);arp(m,H,at(4),P1+P1,bpm,.34,kt,2,.45,seed=1);groove(m,at(4),8,bpm,lambda B:perc0(B)+sh(B),1,.3)
    m.add(legato(Rr,M1,bpm,1,.05,.18,.4,31,.6,.12,.06),at(4),.36,.6,.75);m.add(legato(Rr,M2,bpm,1,.05,.18,.4,32,.6,.12,.06),at(8),.36,.6,.75)
    for i,(lo,q) in enumerate([(['D3','A3'],4),(['Bb2','F3'],4),(['G2','D3'],4),(['A2','E3'],4)]*2):m.add(pad(C,lo,4*b,.7,1.6,.8,.3),at(4+i),.26,.42,.45)
    # B: yaylilar acilir, keman ninniye cagrisim
    arp(m,H,at(12),P2+P2,bpm,.36,(0,2,4,5,3,4,2,3),2,.45,seed=2);groove(m,at(12),8,bpm,lambda B:maq(B)+sh(B),1,.28,5)
    S1=[('D5',2),('F5',1),('E5',.5),('D5',.5),('C5',1.5),('A4',.5),('C5',2),('Bb4',1.5),('D5',.5),('C5',1),('Bb4',1),('A4',3),(None,1)]
    S2=[('F5',2),('A5',1),('G5',.5),('F5',.5),('E5',1.5),('C5',.5),('F5',2),('D5',1),('Bb4',1),('E5',1),('C#5',1),('D5',3),(None,1)]
    m.add(legato(V,S1,bpm,1,.08,.0,.35,41,.4,.14),at(12),.27,.44,.65);m.add(legato(V,S2,bpm,1,.08,.0,.35,42,.4,.14),at(16),.27,.44,.65);m.add(legato(Rr,S2,bpm,1,.05,.15,.2,43,.4,.12,.05),at(16),.15,.66,.7)
    for i,(lo,mid) in enumerate([(['Bb2','F3'],['D4','F4','A4']),(['F2','C3'],['C4','F4','A4']),(['G2','D3'],['D4','G4','Bb4']),(['D3','A3'],['D4','F4','A4'])]*2):
        t=at(12+i);g=.26+.012*i;m.add(pad(Cb,[n_(lo[0])-12 if n_(lo[0])-12>=28 else lo[0]],4*b,.4,1.3,.8,.2),t,g*.9,.46,.35);m.add(pad(C,lo,4*b,.5,1.5,1,.3),t,g,.38,.45);m.add(pad(Va,mid,4*b,.6,1.5,1,.3),t,g*.85,.62,.45);m.add(pad(Vn,[n_(x)+12 for x in mid[:2]],4*b,.8,1.6,.9,.3),t,g*(.45 if i<4 else .8),.34,.5)
    # C: Hicaz bolumu - ut yerine kanun (dan tranh) + darbuka
    Q1=[('D4',.5),('D4',.25),('Eb4',.25),('F#4',1),('G4',.5),('F#4',.5),('Eb4',.5),('D4',.5),('Eb4',.5),('F#4',.5),('G4',.5),('A4',1.5),(None,1),('A4',.5),('Bb4',.5),('A4',.5),('G4',.5),('F#4',.5),('G4',.5),('F#4',.5),('Eb4',.5),('D4',.75),('C4',.25),('D4',2),(None,1)]
    Q2=[('A4',1),('C5',.5),('Bb4',.5),('A4',1),('G4',.5),('A4',.5),('Bb4',.5),('A4',.5),('G4',.5),('F#4',.5),('G4',1),(None,1),('F#4',.5),('G4',.5),('A4',.5),('G4',.5),('F#4',.5),('Eb4',.5),('D4',.5),('Eb4',.5),('F#4',.5),('Eb4',.5),('D4',2.5),(None,.5)]
    def kanun(L,t,g=.42,tr=0):
        r=np.random.default_rng(int(t*3))
        for a,d in L:
            if a:
                x=n_(a)+tr;gr=r.random()<.35 and d>=1;bd=(lambda s:(1 if x%12 in(3,10) else 2)*np.exp(-((s-.16)/.03)**2)) if gr else None;m.add(Dn.note(x,d*b+.5,r.uniform(.75,1),1.0,bend=bd),t+r.normal()*.008,g,.40,.5);m.add(Dn.note(x-12,d*b+.5,r.uniform(.4,.6),1.0),t+r.normal()*.01,g*.6,.44,.5)
                if d>=1.5:
                    for q in range(3,int(d*4)):m.add(Dn.note(x,.3,r.uniform(.3,.5),.5),t+q*b/4+r.normal()*.006,g*.7,.40,.5)
            t+=d*b
    kanun(Q1,at(20));kanun(Q2,at(24));kanun(Q1,at(28),.34);m.add(legato(F,Q1,bpm,1,.04,.12,.5,51,.5,.12,.10),at(28),.26,.64,.7)
    arp(m,H,at(20),P3*3,bpm,.24,(0,None,2,None,3,2,None,4),2,.45,seed=3);groove(m,at(20),12,bpm,lambda B:maq(B)+sh(B)+perc0(B)[:1],1,.28,6)
    for i,lo in enumerate([['D3','A3'],['Eb3','Bb3'],['D3','A3'],['C3','G3']]*3):
        m.add(pad(C,lo,4*b,.6,1.4,.9,.3),at(20+i),.22,.42,.45)
        for q in (0,1.5,2.5):m.add(Vp.note(n_(lo[0]),.7,.8,.5,k=i),at(20+i)+q*b,.26,.52,.3)
    # D: sakin - ninni (anne) + kalimba
    arp(m,H,at(32),[(Dm9,4),(Gm9,4),(Bbm7,4),(Dm9,4),(Dm9,4),(Am,4),(Gm9,4),(Dm9,4)],bpm,.30,(0,None,2,4,3,None,5,4),2,.6,seed=4);m.add(voice(LUL,bpm,'mm',seed=21),at(32),.17,.45,1.1);m.add(legato(C,LUL,bpm,1,.1,.0,.2,61,.4,.14,tr=-12),at(32),.26,.52,.7);m.add(voice(LUL2,bpm,'uu',seed=22),at(36),.13,.5,1.2);m.add(legato(V,LUL2,bpm,1,.09,.0,.3,62,.4,.14),at(36),.22,.56,.8);kali(at(32),4,.18)
    for i,mid in enumerate([['F4','A4'],['D4','G4'],['F4','Bb4'],['F4','A4']]*2):m.add(pad(Va,mid,4*b,1,2,.8,.4),at(32+i),.17,.6,.6)
    groove(m,at(36),4,bpm,lambda B:perc0(B),.8,.4,9)
    # E: doruk ve kapanis
    arp(m,H,at(40),P2+P1,bpm,.38,(0,2,4,5,3,4,2,3),2,.45,seed=5);groove(m,at(40),8,bpm,lambda B:maq(B)+sh(B)+[(0,frm,.45,.5)],1.05,.28,7)
    m.add(legato(VF,S2,bpm,1,.08,.0,.35,44,.4,.14),at(40),.22,.42,.65);m.add(legato(Rr,S2,bpm,1,.05,.15,.3,45,.4,.12,.05),at(40),.24,.64,.7);m.add(legato(Rr,M2,bpm,1,.05,.18,.4,46,.6,.12,.06),at(44),.34,.6,.75)
    for i,(lo,mid) in enumerate([(['Bb2','F3'],['D4','F4','A4']),(['F2','C3'],['C4','F4','A4']),(['G2','D3'],['D4','G4','Bb4']),(['D3','A3'],['D4','F4','A4']),(['D3','A3'],['E4','F4','A4']),(['Bb2','F3'],['D4','F4','A4']),(['G2','D3'],['D4','F4','Bb4']),(['A2','E3'],['D4','E4','A4'])]):
        t=at(40+i);g=.34 if i<4 else .26-.02*(i-4);m.add(pad(C,lo,4*b,.4,1.5,1,.3),t,g,.38,.45);m.add(pad(Va,mid,4*b,.5,1.5,1,.3),t,g*.85,.62,.45);m.add(pad(Vn,[n_(x)+12 for x in mid[:2]],4*b,.6,1.6,.9,.3),t,g*.8,.34,.5)
    kali(at(48),4,.32);arp(m,H,at(48),[(Dm9,4),(Bbm7,4),(Dm9,8)],bpm,.28,kp,2,.5);m.add(pad(C,['D3','A3'],14*b,2,3,.6,.2),at(48),.22,.45,.6)
    save('explore',m.out(2.9,.5,(1.2,4),-19,2.4),144)
def dark():
    """yeralti: ~74 sn"""
    K,F,Vn,Va,C,Cb,Vt,Ct=kal(),flu(),vns(),vas(),vcs(),cbs(),vnt(),vct();m=Mix(78);r=np.random.default_rng(4);X='VSCO-2-CE/Percussion/'
    for t in(0,15,31,47,62):m.add(pad(Cb,['D2' if t%2 else 'C#2'],15,4,4,1,.4),t,.55,.5,.6);m.add(pad(C,['D3'],13,5,4,.8,.5),t+2,.20,.4,.7)
    for i,t in enumerate((3,17.5,29,42,56,69)):m.add(hit(X+f'bassdrum_rub{i%4+1}_v1.wav',0,1,.6),t,.55,.35+.3*(i%2),1.1)
    for i,t in enumerate((9,24,37,52,66)):m.add(hit(X+f'susCymb1-bow-{i%4+1}.wav',0,1,.5+.1*(i%3)),t,.20,.7-.4*(i%2),1.3)
    for i,t in enumerate((1,20,40,60)):m.add(gong('p',1,.6),t,.45,.5,1.2)
    m.add(hit(X+'gongscrape_pp.wav',0,1,.7),33,.3,.6,1.2);m.add(hit(X+'gongscrape_mf.wav',0,1,.6),58,.22,.4,1.2)
    for t,ch in((12,['D4','Eb4']),(27,['A4','Bb4','E5']),(44,['F4','F#4','C5']),(59,['D5','Eb5'])):m.add(pad(Vt,ch,5,3,3,1,.8),t,.16,.55,1.1)
    for t,s in((22,1),(50,2)):  # uzaktan, bozuk ninni
        for k,q in(('A4',0),('D5',1.7),('C5',2.6),('Bb4',3.7),('A4',4.2),('G4',5.3),('G#4',6.6)):m.add(K.note(n_(k)-.18*s,2.4,r.uniform(.5,.8),1.6),t+q*1.15+r.normal()*.04,.20,.3+.4*r.random(),1.5)
    m.add(legato(F,[('D4',2),('Eb4',2.5),('D4',1),('C#4',3)],50,1,.12,.1,0,71,.8,.14,.3),7,.16,.7,1.5)
    for t in np.arange(4,74,2.9):
        q=int(.4*SR);s=np.arange(q)/SR;f1=r.uniform(900,1700);m.add(np.sin(2*np.pi*(f1*s+f1*.6*(1-np.exp(-s*34))/34))*np.exp(-s*24),t+r.random()*1.8,.05,r.random(),1.8)
    for t in(6,14.5,35,54,71):m.add(frm(int(t),1),t,.34,.5,1.3);m.add(frq(int(t),1),t+.42,.20,.5,1.3)
    save('dark',m.out(5.2,.75,(2.5,4),-21,.6),112)
def chase():
    Vt,Ct,Ho,Cs,Vs,Cb=vnt(),vct(),hrn(),csp(),vsp(),cbs();bpm=144;b=60/bpm;m=Mix(24*4*b+5);r=np.random.default_rng(6)
    root=[38,38,38,39,38,38,41,42,38,38,39,39,43,43,42,41,38,38,38,39,38,41,42,45]
    os=(0,0,12,0,1,0,12,7)
    for bar in range(24):
        t=bar*4*b;k=root[bar];br=bar in(8,9)
        for q in range(8):
            if br and q%2:continue
            m.add(Cs.note(k+os[q],.16,r.uniform(.8,1.05)*(1.15 if q%4==0 else .9),.12,k=q+bar),t+q*b/2+r.normal()*.004,.55,.36,.25);m.add(Vs.note(k+12+os[(q+3)%8],.14,r.uniform(.7,1),.1,k=q+bar),t+q*b/2+r.normal()*.004,.40,.64,.25)
            if bar>=12:m.add(Vs.note(k+24+(1 if q%3==0 else 0),.12,r.uniform(.6,.9),.1,k=q),t+(q+.5)*b/2,.26,.56,.3)
        m.add(Cb.note(k,3.4*b,1,.3,att=.02),t,.5,.5,.2)
        for q,f,v in((0,frm,.7),(.75,dumk,.34),(1.5,dumk,.5),(2,frm,.5),(2.75,dumk,.36),(3,dumk,.52),(3.5,dumk,.4)):m.add(f(bar+int(q*4)),t+q*b+r.normal()*.004,v*(.5 if br else 1),.48,.25)
        for q in range(16):
            if q%4 or bar%2:m.add((teks if q%8==4 else tekq)(q+bar),t+q*b/4+r.normal()*.003,(.30 if q%8==4 else .12+.03*(q%2))*(.4 if br else 1),.66,.25)
        if bar%4==0:m.add(bdr(bar),t,.85,.5,.5)
        if bar%2==0:m.add(pad(Vt,[k+24,k+25,k+31],7.2*b,.25,.7,1,.2),t,.22+.006*bar,.42,.35)
        if bar%4==2:m.add(pad(Ho,[k+12,k+13,k+18],1.6*b,.05,.5,1,.1),t,.5,.58,.45);m.add(pad(Ho,[k+12,k+13,k+19],1.6*b,.05,.5,1,.1),t+2.5*b,.42,.58,.45)
        if bar in(7,15,22):m.add(cym('Short'),t+.2*b,.30,.6,.4)
    save('chase',m.out(1.9,.38,(.005,1.4),-15.5),144)
def finale():
    """kavusma: film ile birebir (55 sn) + jenerik"""
    H,K,F,Rr,V,VF,Vn,Va,C,Cb,Ho,Vt=harp(),kal(),flu(),rec(),vln(),vlnf(),vns(),vas(),vcs(),cbs(),hrn(),vnt();m=Mix(108)
    mj=lambda L:[(None if a is None else n_(a)+{5:1,10:1,0:1}.get(n_(a)%12,0),d) for a,d in L]
    G=['G2','D3','B3','D4','F#4','A4'];Dj=['D3','A3','D4','E4','F#4','A4'];Bm=['B2','F#3','B3','D4','F#4','A4'];Aj=['A2','E3','A3','C#4','E4','A4'];Em=['E3','B3','D4','E4','G4','B4']
    # 0-6.5 can sesi cole yayilir
    m.add(pad(C,['D3','A3'],7,2.4,2,.8),0,.34,.42,.6);m.add(pad(Vn,['A4','E5'],6.5,3,2,.7),.4,.20,.6,.7);arp(m,H,.4,[(Dj,4),(G,4)],78,.30,(0,2,4,3,5,4),2,.6,seed=11)
    # 6.5-12.5 yakaris
    m.add(legato(V,[('A4',1.5),('D5',.5),('C5',1),('Bb4',.5),('A4',.5),('G4',1),('A4',1.6)],62,1,.1,.0,.2,81,.6,.14),6.7,.25,.55,.9);m.add(pad(Va,['D4','F4'],5,1.4,1.6,.7),6.8,.18,.6,.7);m.add(pad(C,['D3'],5,1.4,1.4,.7),6.8,.2,.42,.6)
    # 12.5-18.5 ufukta iki kisi: isik buyur
    T=12.5;m.add(pad(Vt,['A4','D5'],5.8,4,.8,1,.1),T,.18,.45,.4);m.add(pad(C,['G2','D3'],2.9,.8,1.2,1,.2),T,.34,.4,.5);m.add(pad(Va,['B3','D4','F#4'],2.9,1,1.2,1,.2),T,.28,.6,.5);m.add(pad(C,['A2','E3'],3.1,.5,.8,1,.1),T+2.9,.40,.4,.5);m.add(pad(Va,['C#4','E4','A4'],3.1,.6,.8,1,.1),T+2.9,.34,.6,.5);m.add(cym('Median'),T+2.4,.30,.55,.5);arp(m,H,T,[(G,4),(Aj,4)],82,.34,(0,2,3,4,5,4,3,2),2,.5,bass=False,seed=12)
    # 18.5-25.4 kosu
    bpm=132;b=60/bpm;T=18.45
    groove(m,T,3,bpm,lambda B:[(0,frm,.6,.5),(1,dumk,.3,.47),(1.5,dumk,.36,.47),(2,frm,.4,.5),(3,dumk,.4,.47)]+[(q/2,tekq if q%4!=2 else teks,.15 if q%4!=2 else .24,.64) for q in range(8)]+[(q/2,shk,.12,.74) for q in range(8)],1,.28,12)
    for i,(lo,mid) in enumerate(((['G2','D3'],['B3','D4','G4']),(['B2','F#3'],['D4','F#4','B4']),(['A2','E3'],['C#4','E4','A4']))):
        t=T+i*4*b;m.add(pad(C,lo,4*b,.2,.9,1,.1),t,.42,.4,.4);m.add(pad(Va,mid,4*b,.2,.9,1,.1),t,.34,.62,.4);m.add(pad(Vn,[n_(x)+12 for x in mid],4*b,.25,.9,1,.1),t,.28+.05*i,.35,.45);m.add(bdr(i),t,.5,.5,.4)
        for q in range(8):m.add(csp().note(n_(lo[0]),.16,.9,.12,k=q),t+q*b/2,.34,.4,.25)
    m.add(legato(VF,[('D5',1),('G5',1),('F#5',1),('D5',1),('F#5',1),('B5',1),('A5',1),('F#5',1),('E5',1),('A5',3)],bpm,1,.05,.0,.2,83,.2,.12),T,.27,.45,.6);m.add(cym('Median'),T+2.2,.34,.55,.4)
    # 25.4: kucaklasma - tam tema, Re major
    bpm=72;b=60/bpm;T=25.45;CH=[(Dj,4),(G,4),(Bm,4),(Aj,4),(Dj,4),(Em,4),(G,2),(Aj,2),(Dj,4)]
    m.add(bdr(3),T,.6,.5,.6);m.add(gong('p',1,1),T,.3,.5,.8);t=T
    L1=mj([('A4',1.5),('D5',.5),('C5',1),('Bb4',.5),('A4',.5),('G4',1),('A4',2),(None,1),('F4',1.5),('A4',.5),('G4',1),('F4',.5),('E4',.5),('D4',3),(None,1)]);L2=mj(LUL2)
    arp(m,H,T,CH+CH,bpm,.40,(0,2,4,3,5,4,3,2),2,.45,seed=13)
    m.add(legato(V,L1,bpm,1,.09,.0,.3,84,.4,.14),T,.32,.46,.65);m.add(voice(L1,bpm,'mm',seed=4),T,.18,.5,.9);m.add(legato(Rr,L2,bpm,1,.05,.16,.3,85,.4,.12,.05),T+16*b,.30,.6,.7);m.add(legato(VF,L2,bpm,1,.09,.0,.3,86,.4,.14),T+16*b,.25,.44,.65);m.add(voice(L2,bpm,'uu',seed=5),T+16*b,.14,.5,1.)
    m.add(legato(VF,mj(LUL),bpm,1,.09,.0,.3,87,.4,.14,tr=0),T+36*b,.24,.46,.7);m.add(legato(Rr,mj(LUL),bpm,1,.05,.16,.3,88,.4,.12,.05),T+36*b,.26,.6,.7);m.add(legato(V,L2,bpm,1,.1,.0,.2,89,.4,.14),T+52*b,.22,.5,.8)
    q0=0
    for i,(c,q) in enumerate(CH+CH):
        t=T+q0*b;g=(.32 if i<4 else .40 if i<9 else .36 if i<13 else .28-.03*(i-13));q0+=q;lo=c[:2];mid=c[2:5];m.add(pad(C,lo,q*b,.5,1.5,1,.3),t,g,.4,.5);m.add(pad(Va,mid,q*b,.6,1.6,1,.3),t,g*.85,.62,.5)
        if i>=4:m.add(pad(Vn,[n_(x)+12 for x in mid[:2]],q*b,.7,1.6,1,.3),t,g*.75,.34,.55);m.add(pad(Cb,[n_(lo[0])-12 if n_(lo[0])>=40 else lo[0]],q*b,.4,1.4,1,.2),t,g*.8,.48,.4)
        if 4<=i<13:m.add(pad(Ho,mid[:2],q*b,.7,1.4,.8,.4),t,.15,.64,.6)
    groove(m,T+16*b,8,bpm,lambda B:[(0,frm,.42,.5),(1.5,frq,.22,.5),(2.5,frq,.24,.5),(1,tekq,.12,.62),(3,teks,.15,.62),(3.5,tekq,.10,.62)]+[(q/2,shk,.09 if q%2==0 else .05,.74) for q in range(8)],1,.35,13)
    for i,(k,q) in enumerate((('D4',0),('A4',1.5),('F#4',3),('E4',4),('D5',5.5),('A4',7),('F#4',8),('D4',10))):m.add(K.note(n_(k),2.5,.8,1.8),T+(64+q)*b*1.0,.32,.35+.04*i,.8)
    save('finale',m.out(3.3,.55,(.1,6),-17,2.2),160)
def hum():
    V=vln();m=Mix(24);a=voice(LUL,66,'mm',seed=4);m.add(a,.2,.6,.5,.7);m.add(voice(LUL,66,'uu',det=.03,seed=14),.2,.14,.5,1.1);H=harp()
    save('hum',m.out(3.2,.6,(.02,1),-19,.5),88,True)
def ani():
    """hatira: kum figurleri - 3/4 vals, 72 sn"""
    H,K,V,Vn,Va,C,Rr,Cb=harp(),kal(),vln(),vns(),vas(),vcs(),rec(),cbs();bpm=92;b=60/bpm;m=Mix(78);bar=3*b
    CH=[['D3','A3','F4'],['Bb2','F3','D4'],['F3','C4','A4'],['C3','G3','E4'],['D3','A3','F4'],['G2','D3','Bb3'],['A2','E3','C#4'],['A2','E3','C#4']]
    T0=1.2;m.add(pad(Vn,['A5','D5'],6,2.5,2,.5),0,.12,.6,1.);[m.add(K.note(n_(k),2.2,.8,1.8),t,.30,.3+.08*i,1.) for i,(k,t) in enumerate((('A4',.2),('D5',.7),('F5',1.2),('E5',1.9),('C5',2.6),('D5',3.2)))]
    for i in range(32):
        c=CH[i%8];t=T0+3+i*bar;d=1 if i<24 else 1-.09*(i-23);m.add(H.note(n_(c[0])-(12 if n_(c[0])>50 else 0),2,.9*d,1.4),t,.36,.45,.5)
        for q in(1,2):m.add(H.note(n_(c[1]),1,.6*d,1.),t+q*b,.24,.4,.5);m.add(H.note(n_(c[2]),1,.55*d,1.),t+q*b+.012,.24,.55,.5);m.add(H.note(n_(c[2])+(3 if q==2 else 0)*0+12,1,.35*d,1.),t+(q+.5)*b,.2,.6,.6)
        if i>=8:m.add(pad(Va,[c[1],c[2]],bar,.5,1.2,1,.3),t,.20 if i<16 else .28,.6,.6);m.add(pad(C,[c[0]],bar,.4,1.2,1,.3),t,.26,.4,.5)
        if i>=16 and i<30:m.add(pad(Vn,[n_(c[2])+12],bar,.5,1.2,1,.3),t,.24,.35,.6);m.add(frm(i,1),t,.18,.5,.7)
    L=[('D5',2),('E5',1),('F5',2),('D5',1),('C5',2),('A4',1),('G4',2),('C5',1),('A4',2),('D5',1),('Bb4',2),('G4',1),('A4',3),('E5',1.5),('C#5',1.5)]
    L2=[('F5',2),('G5',1),('A5',2),('F5',1),('E5',1.5),('F5',.5),('C5',1),('E5',2),('G5',1),('F5',2),('A5',1),('G5',2),('D5',1),('E5',3),('C#5',3)]
    m.add(legato(V,L,bpm,1,.09,.0,.35,91,.4,.14),T0+3+8*bar-8*bar+0,.24,.45,.8);m.add(legato(Rr,L,bpm,1,.05,.16,.4,92,.5,.12,.05),T0+3+8*bar,.28,.6,.8);m.add(legato(vlnf(),L2,bpm,1,.08,.0,.35,93,.4,.14),T0+3+16*bar,.26,.44,.75);m.add(voice(LUL,66,'mm',seed=4),T0+3+24*bar,.2,.5,1.1);m.add(legato(V,L[:7],bpm*.92,1,.1,.0,.2,94,.5,.14),T0+3+24*bar,.16,.5,.9)
    save('ani',m.out(3.4,.6,(.05,5),-18,2.2),144)
def gece():
    """gece sokaklari: gizlenme ~ 88 sn"""
    C,Cb,Vt,F,K,Vp,D=vcs(),cbs(),vnt(),flu(),kal(),vcp(),dan();bpm=66;b=60/bpm;m=Mix(24*4*b+5);r=np.random.default_rng(8)
    for i in range(24):
        t=i*4*b;k=[38,38,39,38,36,36,37,38][i//2%8];m.add(pad(Cb,[k],4*b,1,2,1,.3),t,.45,.5,.5)
        for q,v in((0,.7),(.75,.35),(2,.5),(2.75,.3),(3.5,.25)):m.add(Vp.note(k+(12 if q in(.75,2.75) else 0),.5,v*r.uniform(.8,1),.5,k=i),t+q*b+r.normal()*.008,.34,.42,.45)
        m.add(frm(i,1),t,.34,.5,.7);m.add(frq(i,1),t+1.5*b,.18,.5,.7);m.add(tekq(i,1),t+2.5*b,.08,.7,.8)
        for q in range(8):m.add(shk(i+q,1),t+q*b/2,.035*(1.4 if q%4==2 else 1),.75,.4)
        if i%4==2:m.add(pad(Vt,[62,63] if i%8==2 else [65,66,69],3.5*b,2,2,1,.7),t,.13,.6,.9)
        if i%4==1:
            for q,n in enumerate(['D4','Eb4','A4','Ab4'] if i%8==1 else ['F4','Eb4','D4','A3']):m.add(D.note(n_(n),1.6,r.uniform(.6,.9),1.4),t+q*b*.75,.24,.36,.8)
    m.add(legato(F,[('D4',2),('Eb4',1),('F#4',1),('Eb4',2),('D4',4)],bpm,1,.08,.2,.5,72,.8,.14,.14),8*4*b,.20,.62,1.1);m.add(legato(F,[('A4',2),('Bb4',1),('A4',1),('F#4',2),('G4',1),('Eb4',1),('D4',4)],bpm,1,.08,.2,.5,73,.8,.14,.14),16*4*b,.20,.62,1.1)
    for q,(k,o) in enumerate((('A4',0),('D5',1.5),('C5',2.3),('Bb4',3.2),('A4',3.7))):m.add(K.note(n_(k)-.12,2.2,.6,1.6),12*4*b+o,.18,.4,1.4)
    save('gece',m.out(3.6,.6,(.6,3),-20,1.2),112)
def dev():
    """bekci uyaniyor: ~64 sn"""
    C,Cb,Ho,Vn,Vt,Ct,Cs=vcs(),cbs(),hrn(),vns(),vnt(),vct(),csp();bpm=84;b=60/bpm;m=Mix(24*4*b*.92+6);r=np.random.default_rng(9)
    ro=[38,38,39,39,41,41,42,45]
    m.add(cym('Long'),0,.3,.5,.6);m.add(gong('f',1,.6),0,.5,.5,1.)
    for i in range(22):
        t=i*4*b*.92;k=ro[i//2%8];g=min(1,.55+i*.04)
        for q,v in((0,1),(1.5,.55),(2,.8),(3,.6),(3.5,.45)):m.add(bdr(i+int(q*2),1,.9),t+q*b*.92,.62*v*g,.5,.6);m.add(frm(i,1),t+q*b*.92,.4*v*g,.5,.5)
        m.add(pad(Cb,[k,k-12 if k-12>=30 else k],3.6*b,.1,.6,1,.1),t,.62*g,.5,.4);m.add(pad(C,[k,k+7],3.6*b,.1,.6,1,.1),t,.5*g,.4,.4)
        if i%2==0:m.add(pad(Ho,[k+12,k+19],3.2*b,.12,1,1,.2),t,.62*g,.62,.6);m.add(pad(Ho,[k+13,k+20],1.4*b,.06,.6,1,.1),t+4*b*.92+2*b*.92,.5*g,.6,.6)
        for q in range(16):m.add(Cs.note(k+[0,0,12,0,1,0,12,0][q%8],.13,r.uniform(.75,1),.1,k=q+i),t+q*b*.92/4,.32*g,.4,.3)
        if i>=6:m.add(pad(Vt,[k+24,k+25,k+31],3.6*b,.2,.6,1,.1),t,.24*g,.4,.4)
        if i>=12:m.add(choir([k+24,k+31],2.8*b,'aa',4,.3,.8),t,.4,rev=.9)
    save('dev',m.out(3.,.5,(.05,4),-15.5,1.2),144)
from syn import save as _s
def derin():
    """yeralti denizi: genis, soguk, buyulu ~ 96 sn"""
    H,K,F,Vn,Va,C,Cb,Vt=harp(),kal(),fluv(),vns(),vas(),vcs(),cbs(),vnt();bpm=60;b=60/bpm;m=Mix(100);r=np.random.default_rng(31)
    CH=[['D3','A3','E4','F4'],['Bb2','F3','D4','A4'],['G2','D3','A3','Bb3'],['C3','G3','D4','E4'],['D3','A3','F4','G4'],['Bb2','F3','C4','D4'],['A2','E3','G3','D4'],['A2','E3','A3','C#4']]
    for i in range(12):
        t=i*8*b;c=[n_(x) for x in CH[i%8]];m.add(pad(Cb,[c[0]-12 if c[0]>=42 else c[0]],8*b,3,3,1,.4),t,.26,.5,.6);m.add(pad(C,c[:2],8*b,2.8,3,1,.5),t,.24,.4,.8);m.add(pad(Va,c[2:],8*b,3,3,.9,.6),t,.17,.62,.9)
        if i%2:m.add(pad(Vn,[c[3]+12],7*b,3,3,.7,.7),t,.10,.34,1.2)
        for q in range(11):
            if r.random()<.62:m.add((K if r.random()<.6 else H).note(c[r.integers(1,4)]+12*int(r.integers(1,3)),2.6,r.uniform(.4,.85),2.2,k=q),t+q*.72*b+r.normal()*.05,r.uniform(.08,.2),r.uniform(.15,.85),1.5)
        if i%4==2:m.add(choir([c[1]+12,c[2]+12],6*b,'uu',4,2.2,3.),t,.16,rev=1.5)
    m.add(legato(F,[('A4',3),('D5',2),('C5',1),('A4',4)],bpm,1,.1,.2,.4,41,.8,.14,.16),16*b,.15,.6,1.5);m.add(voice(LUL,52,'uu',seed=9),40*b,.13,.5,1.7);m.add(legato(F,[('F4',2),('A4',2),('G4',2),('E4',1),('D4',5)],bpm,1,.1,.2,.4,42,.8,.14,.16),72*b,.15,.38,1.5)
    save('derin',m.out(4.8,.75,(.8,4),-20,1.4),112)
def ucus():
    """balina ucusu: ninni gokyuzune cikar ~ 84 sn"""
    H,V,VF,Vn,Va,C,Cb,Ho,Rr,Cs=harp(),vln(),vlnf(),vns(),vas(),vcs(),cbs(),hrn(),rec(),csp();bpm=112;b=60/bpm;bar=4*b;m=Mix(90)
    mj=lambda L,k=1:[(None if a is None else n_(a)+{5:1,10:1,0:1}.get(n_(a)%12,0),d*k) for a,d in L]
    CH=[['D3','A3','D4','F#4'],['G2','D3','B3','D4'],['B2','F#3','B3','D4'],['A2','E3','A3','C#4']]
    m.add(cym('Median'),0,.4,.5,.6);m.add(bdr(2),.05,.6,.5,.8)
    for i in range(38):
        t=i*bar;c=[n_(x) for x in CH[i%4]];g=(.55 if i<4 else .8 if i<12 else 1. if i<30 else max(.35,1-(i-30)*.08))
        m.add(pad(C,c[:2],bar,.12,.7,1,.15),t,.34*g,.4,.5);m.add(pad(Va,c[1:],bar,.15,.7,1,.15),t,.28*g,.62,.5);m.add(pad(Cb,[c[0]-12 if c[0]>=42 else c[0]],bar,.1,.6,1,.1),t,.34*g,.5,.4)
        for q in range(8):m.add(Cs.note(c[[0,1,2,1,3,1,2,1][q]]+(0 if q else 0),.16,.9 if q%2==0 else .7,.12,k=q+i),t+q*b/2,.26*g,.42,.35);m.add(H.note(c[[0,2,3,2,1,2,3,2][q]]+12,1.2,.8,1.1,k=q),t+q*b/2,.18*g,.6,.6)
        if i>=2 and i<34:
            for q,f,v in((0,frm,.5),(1.5,frm,.3),(2,dumk,.38),(3,frm,.36),(3.5,dumk,.26)):m.add(f(i+int(q*2)),t+q*b,v*g,.5,.45)
            for q in range(8):m.add(shk(i+q),t+q*b/2,.09*g*(1.3 if q%2 else .8),.74,.3);m.add((teks if q%4==2 else tekq)(i+q),t+q*b/2,(.2 if q%4==2 else .11)*g,.64,.3)
        if i>=8 and i<33:m.add(pad(Vn,[x+12 for x in c[2:]],bar,.2,.8,1,.2),t,.22*g,.34,.5)
        if i>=12 and i<32:m.add(pad(Ho,c[1:3],bar,.2,.8,1,.2),t,.28*g,.6,.6)
        if i in(3,11,19,27):m.add(cym('Median'),t+bar-2.2,.34,.5,.5)
    L1,L2=mj(LUL,2),mj(LUL2,2);u=2*bar*0
    m.add(legato(V,mj(LUL,2),bpm,1,.08,.0,.3,51,.4,.14),4*bar,.30,.46,.7);m.add(legato(VF,L2,bpm,1,.07,.0,.3,52,.4,.14),12*bar,.30,.46,.6);m.add(legato(Ho,[(n_(a)-12 if a else None,d) for a,d in L1],bpm,1,.08,0,0,53,.2,.1),20*bar,.44,.56,.7);m.add(legato(VF,[(a+12 if a else None,d) for a,d in L1],bpm,1,.07,.0,.3,54,.4,.14),20*bar,.22,.42,.7);m.add(voice(L1,bpm,'aa' ,seed=6) if False else voice(L1,bpm,'uu',seed=6),20*bar,.2,.5,1.);m.add(legato(Rr,L2,bpm,1,.05,.16,.3,55,.4,.12,.05),28*bar,.28,.6,.9)
    save('ucus',m.out(3.2,.55,(.04,5),-16.5,1.6),144)
def save(name,y,br=128,mono=False):
    global OUT;_s('m_'+name,y,br,mono)
{f.__name__:f for f in(theme,explore,dark,chase,finale,hum,ani,gece,dev,derin,ucus)}[sys.argv[1]]()
