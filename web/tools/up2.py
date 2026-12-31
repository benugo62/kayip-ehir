# 512 -> 1024: temiz büyütme + yerel dokuya uyan yeni ince ayrıntı
from PIL import Image;import numpy as np,json,sys
from numpy.fft import rfft2,irfft2,fftfreq,rfftfreq
A='/home/user/kayip-ehir/web/assets/tex/';M=json.load(open('tex/map.json'))
def G(x,s):
    h,w=x.shape;fy=fftfreq(h)[:,None];fx=rfftfreq(w)[None];return irfft2(rfft2(x)*np.exp(-2*(np.pi*s)**2*(fx**2+fy**2)),s=x.shape)
def up(x):  # dongusel (tile) 2x
    h,w=x.shape;F=np.fft.fftshift(np.fft.fft2(x));Z=np.zeros((2*h,2*w),complex);Z[h//2:h//2+h,w//2:w//2+w]=F;return np.fft.ifft2(np.fft.ifftshift(Z)).real*4
def nz(n,seed,lo,hi):
    r=np.random.default_rng(seed).normal(size=(n,n));y=G(r,lo)-G(r,hi);return y/y.std()
for i,n in enumerate(sys.argv[1:]):
    k=M.get(n)or'reed_roof_03';src=f'tex/orig/{n}.webp';a=np.asarray(Image.open(src).convert('RGB'),float);N=np.asarray(Image.open(f'tex/webp/{k}_normal.png' if n!='reed' else f'tex/orig/{n}_n.webp').convert('RGB'),float)/127.5-1
    l=a.mean(2);e=np.sqrt(np.maximum(G((l-G(l,1.2))**2,3),0));E=np.maximum(up(e),0);g=nz(1024,7+len(n),.6,2.6)*E*.75;o=np.stack([up(G(a[...,c],1.25)) for c in range(3)],-1);b=np.stack([G(o[...,c],1.3) for c in range(3)],-1);o=o+(o-b)*.55;o*=(1+g/np.maximum(up(l),20))[...,None]
    Image.fromarray(o.clip(0,255).astype(np.uint8)).save(A+n+'.webp',quality=84,method=6)
    x,y=[up(G(N[...,c],1.4)) for c in(0,1)];h=nz(1024,31+len(n),.7,2.2)*np.maximum(up(np.sqrt(np.maximum(G(N[...,0]**2+N[...,1]**2-G(N[...,0],1)**2-G(N[...,1],1)**2,3),0))),.02)*.9;x=x*1.06+(np.roll(h,1,1)-np.roll(h,-1,1))*.5;y=y*1.06+(np.roll(h,-1,0)-np.roll(h,1,0))*.5;z=np.sqrt(np.maximum(1-x*x-y*y,.05));q=np.stack([x,y,z],-1);q/=np.linalg.norm(q,axis=-1,keepdims=True)
    Image.fromarray(((q*.5+.5)*255).clip(0,255).astype(np.uint8)).save(A+n+'_n.webp',quality=88,method=6)
