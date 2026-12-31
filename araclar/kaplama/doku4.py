"""4K taramalardan Godot kaplamaları (Sinema kademesi): _c renk+pürüz, _y eğim+yükseklik+gölge"""
import sys,os,numpy as np
from PIL import Image as I
from concurrent.futures import ProcessPoolExecutor as PE
S='/tmp/claude-0/s/255383401355/scratchpad/v4/dl/';D='/home/user/kayip-ehir/godot/doku4/'
T=dict(plaster=('plaster_stone_wall_01',.36,.72),worn=('worn_plaster_wall',.40,.8),stone=('yellow_stone_wall',.36,.72),rubble=('coral_stone_wall',.32,.8),block=('sandstone_blocks_04',.40,.62),sand=('sandy_gravel_02',.30,.62),pave=('stone_pathway',.24,.65),wood=('medieval_wood',.20,.8),planks=('weathered_brown_planks',.16,.62),gate=('wooden_gate',.12,.55),rock=('rock_wall_10',.24,.42),floor=('monastery_stone_floor',.22,.6),palm=('palm_bark',.20,.8),sur=('sandstone_blocks_05',.38,.80))
K4={'plaster','worn','stone','rubble','sand','pave','sur','block'}
def yap(kv):
    k,(v,L,s)=kv;N=4096 if k in K4 else 2048;o=lambda q,m:I.open(S+v+'/'+q+'.jpg').convert(m)
    x=(np.asarray(o('c','RGB'))/np.float32(255))**np.float32(2.2);l=(x@np.array([.2126,.7152,.0722],np.float32))[...,None];x=l+(x-l)*s;x*=np.float32(L/l.mean());np.clip(x,0,None,x);m=x>.6;x[m]=.6+(1-np.exp(-(x[m]-.6)/.4))*.4;c=I.fromarray((x**np.float32(1/2.2)*255+.5).astype('uint8'));del x,l,m
    h=np.asarray(I.open(S+v+'/h.jpg')).astype(np.float32);h=h[...,0] if h.ndim==3 else h;lo,hi=np.percentile(h[::4,::4],[.4,99.6]);h=I.fromarray((np.clip((h-lo)/max(1,hi-lo),0,1)*255).astype('uint8'));a=o('a','L') if os.path.exists(S+v+'/a.jpg') else I.new('L',h.size,255);r=o('r','L');n=o('n','RGB').split();z=lambda i:i.resize((N,N),I.LANCZOS) if i.size!=(N,N) else i
    I.merge('RGBA',(*z(c).split(),z(r))).save(D+k+'_c.png',compress_level=1);I.merge('RGBA',(z(n[0]),z(n[1]),z(h),z(a))).save(D+k+'_y.png',compress_level=1);return k,N
if __name__=='__main__':
    with PE(3) as E:
        for r in E.map(yap,T.items()):print(*r,flush=True)
