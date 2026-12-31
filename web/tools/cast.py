from chars import *
import colorsys,sys
def arr(im):return np.asarray(im.convert('RGB')).astype(np.float32)/255
def toim(a):return Image.fromarray((a.clip(0,1)*255).astype(np.uint8))
rng=np.random.default_rng(3)
def noise(h,w,s,o=4):
    r=np.zeros((h,w));amp=1
    for i in range(o):
        n=max(2,int(s*2**i));g=Image.fromarray(rng.random((n,n)).astype(np.float32)).resize((w,h),Image.BICUBIC);r+=np.asarray(g)*amp;amp*=.5
    r-=r.min();return r/r.max()
def dye(rules,dust=(.62,.47,.32),dustamt=.35,contrast=1.1):
    """rules: (maske_fn, renk) - lumayi koruyup boya, toz ekle"""
    def f(im):
        a=arr(im);h,w,_=a.shape;l=a@[.3,.59,.11];mx=a.max(2);mn=a.min(2);sat=(mx-mn)/(mx+1e-5);out=a.copy()
        for m,c in rules:
            k=m(a,l,sat)[...,None];ll=l/np.maximum((l*k[...,0]).sum()/max(k.sum(),1),.05);out=out*(1-k)+(np.array(c)*(1+(ll[...,None]-1)*contrast))*k
        n=noise(h,w,6,5);d=(np.clip((n-.45)*2.4,0,1)*dustamt)[...,None];weave=1+.05*(rng.random((h,w,1))-.5)
        return toim((out*(1-d)+np.array(dust)*d)*weave)
    return f
cloth_white=lambda a,l,s:np.clip((.22-s)*12,0,1)*(l>.02)
cloth_blue=lambda a,l,s:1-np.clip((.22-s)*12,0,1)
def skinf(gain=1.0,warm=(1.04,1.0,.96)):
    def f(im):
        a=arr(im);return toim(a**(1/1.12)*gain*np.array(warm))
    return f
face_child={'eyes/l-eye-scale-incr':.35,'eyes/r-eye-scale-incr':.35,'head/head-age-decr':.7,'cheek/l-cheek-volume-incr':.35,'cheek/r-cheek-volume-incr':.35,'mouth/mouth-scale-horiz-decr':.15}
face_child={k:v for k,v in face_child.items() if k in TM['targets']}
child={'macrodetails/african-male-child':1,'macrodetails/universal-male-child-averagemuscle-averageweight':1,'macrodetails/height/male-child-averagemuscle-averageweight-minheight':.12,**face_child}
fam=lambda s:{f'macrodetails/african-{s}-young':1,f'macrodetails/universal-{s}-young-averagemuscle-averageweight':1,f'macrodetails/proportions/{s}-young-averagemuscle-averageweight-idealproportions':.7}
FACE=[('eyes','x'),('eyebrows','eyebrow001'),('eyelashes','eyelashes01'),('teeth','teeth_base')]
loop=lambda src,p,a=1,b=None,**k:dict(src=src,a=a,b=b,loop=True,inplace=True,period=p,**k)
dark=lambda im:Image.merge('RGBA',[c.point(lambda v:int(v*.42)) for c in im.convert('RGBA').split()[:3]]+[im.convert('RGBA').split()[3]])
P10=('22_10','23_10')
pr=lambda s,a,b,p:dict(src=s,a=a,b=b,face=False,pair=p)
BOY=dict(
 idle=loop('91_18',(.9,1.8),500,3300,vmax=.02),idle2=loop('111_28',(4,8),60,1850),walk=loop('07_01',(.8,1.4)),run=loop('09_01',(.5,.8),curl=.9),
 scaredw=loop('91_32',(.8,1.9),300,3650,vmin=.3),sneak=loop('139_31',(1.0,2.2),200,1900,vmin=.3),sad=loop('91_13',(1.0,1.9),300,2900,vmin=.3),
 look=dict(src='77_01',a=20,b=1080),getup=dict(src='139_18',a=2,b=850,lift='frame'),pickup=dict(src='111_17',a=10,b=560),wave=dict(src='111_37',a=10,b=320),fear=loop('79_73',(2,5),100,880),
 knock=dict(src='82_16',a=118,b=440,pin=0,curl=1.25),bang=dict(src='82_16',a=1000,b=1300,pin=0,curl=1.2),kick=dict(src='42_01',a=815,b=1090,pin=0),shelter=pr('23_10',60,510,P10),
 throw=dict(src='124_01',a=330,b=560,pin=0),yawn=dict(src='111_32',a=10,b=660,pin=0),happy=dict(src='79_69',a=95,b=720,pin=0),cry=dict(src='79_72',a=40,b=900,pin=0),walkc=loop('142_01',(.8,1.7),1700,5100,vmin=.35),skip=loop('104_11',(1.0,1.9)))
AD=dict(idle=loop('91_18',(.9,1.8),500,3300,vmax=.02),walk=loop('07_04',(.9,1.6),vmin=.3),look=dict(src='77_04',a=20,b=880),wave=dict(src='111_37',a=10,b=320),pickup=dict(src='111_17',a=10,b=560))
P8_=0
P8=('60_08','61_08');P9=('18_08','19_08');P10=('22_10','23_10')
pr=lambda s,a,b,p:dict(src=s,a=a,b=b,face=False,pair=p)
DAD={**AD,'dance':pr('60_08',330,2950,P8),'talk2':pr('19_08',190,1960,P9),'shelter':pr('22_10',60,510,P10),'talkw':dict(src='19_09',a=2,b=231),'happy':dict(src='80_43',a=20,b=500,pin=0),'yawn':dict(src='111_32',a=10,b=660,pin=0)}
MOM={**AD,'dance':pr('61_08',330,2950,P8),'talk2':pr('18_08',190,1960,P9),'solo':dict(src='05_02',a=60,b=1000),'talkw':dict(src='18_09',a=2,b=231),'comfort':dict(src='22_05',a=2,b=520,pin=0),'cry':dict(src='79_72',a=40,b=900,pin=0)}
def lp(x,m,r):
    from PIL import ImageFilter
    f=lambda y:np.asarray(Image.fromarray((y*255).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
    return f(x*m)/np.maximum(f(m),.02)
def fabric(h,w,col,seed=0):
    y,x=np.mgrid[0:h,0:w];wv=.93+.07*np.sin(x*1.9)*np.sin(y*1.9);n=noise(h,w,5,5);sl=noise(h,w,40,2)
    return np.array(col)*(wv*(.84+.22*n+.08*sl))[...,None]
def band(out,y0,y1,x0,x1,cols):
    """dokuma serit: geometrik Bati Afrika deseni"""
    h,w,_=out.shape;Y0,Y1,X0,X1=int(y0*h),int(y1*h),int(x0*w),int(x1*w);H=Y1-Y0;y,x=np.mgrid[0:H,0:X1-X0];v=y/H;p=H*.72;u=(x%p)/p
    a,b,c=map(np.array,cols);t=np.where((np.abs(u-.5)*1.7+np.abs(v-.5)*1.7<.62)[...,None],b,a);t=np.where((np.abs(u-.5)*1.7+np.abs(v-.5)*1.7<.30)[...,None],c,t)
    t=np.where(((v<.10)|(v>.90))[...,None],c,t);t=np.where((((v>.10)&(v<.16))|((v<.90)&(v>.84)))[...,None],b,t)
    z=(.86+.14*np.sin(x*1.9)*np.sin(y*1.9))[...,None];out[Y0:Y1,X0:X1]=t*z*(.8+.2*noise(H,X1-X0,6,3)[...,None])
def dusty(out,amt,dust=(.60,.45,.30)):
    h,w,_=out.shape;d=np.clip((noise(h,w,6,5)-.42)*2.2,0,1)[...,None]*amt;return out*(1-d)+np.array(dust)*d
def suit(shirt,pants,yb,xs,bands=(),dst=.35,jean=1.0):
    def f(im):
        a=arr(im);h,w,_=a.shape;l=a@[.3,.59,.11];y,x=np.mgrid[0:h,0:w];sh=((y/h<yb)|(x/w>xs));ln=l/l[~sh&(l<.8)].mean()
        p=np.array(pants)*(.45+.55*np.clip(ln,0,1.8)**jean)[...,None];out=np.where(sh[...,None],fabric(h,w,shirt),p)
        for b in bands:band(out,*b)
        return toim(dusty(out,dst))
    return f
def dress(im):
    a=arr(im);h,w,_=a.shape;l=a@[.3,.59,.11];k=np.clip((l-.22)/.25,0,1)[...,None];y,x=np.mgrid[0:h,0:w]
    alt=(np.sin(x/w*50)*np.sin(y/h*50)>.0)[...,None];hi=np.where(alt,np.array([.86,.52,.12]),np.array([.80,.30,.10]));out=np.array([.09,.07,.22])*(1-k)+hi*k;out[:,:w//4]=np.array([.55,.16,.08]);return toim(dusty(out*(.88+.12*noise(h,w,9,4))[...,None],.22))
def boots(c):
    def f(im):
        a=arr(im);l=a@[.3,.59,.11];mx=a.max(2);sock=(np.arange(a.shape[1])[None]/a.shape[1]>.83)&(np.arange(a.shape[0])[:,None]/a.shape[0]<.27);out=np.array(c)*(l/.28)[...,None];out[sock]=(np.array([.36,.27,.18])*(l[...,None]/.7))[sock];return toim(dusty(out,.5))
    return f
def felt(im):
    a=arr(im);l=lp(a@[.3,.59,.11],np.ones(a.shape[:2]),3);return toim(dusty(np.array([.30,.20,.12])*(.4+.6*l/l.mean())[...,None],.4))
K=((.10,.10,.24),(.85,.74,.52),(.60,.16,.09))
def boy(o='out/boy.glb',anims=BOY):
    return build(o,child,FACE+[('hair','short04'),('outfits','male_casualsuit06'),('shoes','shoes01')],'skin_young_african_male.jpg',anims,scale=.95,headscale=1.07,eye='darkbrown',skinfn=skinf(1.12),
      mats={'male_casualsuit06':dict(diffuse='outfit_male_casualsuit06.jpg',normal='outfit_male_casualsuit06_normal.jpg',fn=suit((.24,.52,.62),(.34,.28,.20),.425,.755,[(.335,.392,.0,.72,K)],.3)),'short04':dict(fn=dark),'shoes01':dict(fn=boots((.33,.20,.11)))})
def father(o='out/father.glb',anims=DAD):
    return build(o,fam('male'),FACE+[('hair','short04'),('outfits','male_casualsuit02'),('shoes','shoes01'),('hats','fedora01')],'skin_middleage_african_male.jpg',anims,scale=1.0,eye='brown',skinfn=skinf(1.08),morphnames=('blink','smile','worry','open'),
      mats={'short04':dict(fn=dark),'male_casualsuit02':dict(diffuse='outfit_male_casualsuit02.jpg',normal='outfit_male_casualsuit02_normal.jpg',fn=suit((.50,.43,.29),(.24,.20,.15),.41,.785,[],.35)),'shoes01':dict(fn=boots((.24,.14,.08))),'fedora01':dict(fn=felt)})
def mother(o='out/mother.glb',anims=MOM):
    h='elvs_reverse_french_braid_bun'
    return build(o,{**fam('female'),'macrodetails/height/female-young-averagemuscle-averageweight-maxheight':.05},FACE+[('hair',h),('outfits','aethelraed_flapper_dress'),('shoes','shoes01')],'skin_young_african_female.jpg',anims,scale=.98,eye='darkbrown',skinfn=skinf(1.08),morphnames=('blink','smile','worry','open'),
      mats={h:dict(fn=lambda im:Image.merge('RGBA',[c.point(lambda v:int(v*.5)) for c in im.convert('RGBA').split()[:1]]*3+[im.convert('RGBA').split()[3]])),'aethelraed_flapper_dress':dict(fn=dress),'shoes01':dict(fn=boots((.30,.17,.09)))})
if __name__=='__main__':
    {'boy':boy,'father':father,'mother':mother}[sys.argv[1]]()

