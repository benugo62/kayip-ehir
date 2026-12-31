import pickle,glob,numpy as np
from syn import SR,hz
for f in sorted(glob.glob('smp/*.pkl')):
    Z=pickle.load(open(f,'rb'));n=f[4:-4];V=[];o=[]
    for p,x,k in Z:
        s=x.mean(0)[int(.08*SR):int(.08*SR)+65536].astype(float);s=np.pad(s*np.hanning(len(s)),(0,max(0,65536-len(s))));F=np.abs(np.fft.rfft(s))**2;df=SR/65536
        def E(fr):i=int(fr/df);w=max(2,int(fr*.012/df));return F[max(0,i-w):i+w+1].max() if i<len(F)-w else 0
        c=[]
        for q in(p-12,p,p+12):
            h=hz(q);c.append((sum(E(h*j) for j in(1,3,5,7)),sum(E(h*j) for j in(2,4,6,8))))
        r=p
        if c[1][0]<c[1][1]*.02:r=p+12   # tek harmonikler yok: gercek bir oktav yukarida
        elif c[0][0]>c[0][1]*.05:r=p-12
        V.append(r-p);o.append((r,x,k))
    print(n,len(V),'oktav',{v:V.count(v) for v in set(V)},'aralik',round(min(z[0] for z in o)),round(max(z[0] for z in o)),[ (round(z[0],1),int(v)) for z,v in zip(Z,V)] if n in("kal","vln","vns","vnt","vlnf") else "");pickle.dump(V,open(f'smp/{n}.oct','wb'))
