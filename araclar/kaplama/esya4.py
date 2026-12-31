"""Poly Haven modelleri -> sadelestir, tek resim atlasina yerlestir, assets/esya/esya.json + c/n/r.webp"""
import bpy,sys,os,json,base64,numpy as np
from mathutils import Vector
from PIL import Image as I
I.MAX_IMAGE_PIXELS=None
S='/tmp/claude-0/s/255383401355/scratchpad/v4/dl/';D='/tmp/claude-0/s/255383401355/scratchpad/v4/esya/';os.makedirs(D,exist_ok=True)
# ad: (model, nesne filtresi, hedef ucgen, karo px, {tint, boy})
L=[('kaya1','namaqualand_boulder_03',None,1500,1024,(1.12,1.0,.80)),('kaya2','namaqualand_boulder_04',None,1500,1024,(1.12,1.0,.80)),('kaya3','namaqualand_boulder_05',None,560,512,(1,.93,.80)),('kaya4','namaqualand_boulder_06',None,560,512,(1.05,.94,.78)),('moloz','sand_rocks_small_01',None,2400,1024,(1.05,.94,.78)),
('tas1','namaqualand_rocks_01','_a',150,512,(.92,.92,.80)),('tas2','namaqualand_rocks_01','_b',150,512,(1,.95,.82)),('tas3','namaqualand_rocks_01','_c',150,512,(1.25,1.12,.90)),('tas4','namaqualand_rocks_01','_d',170,512,(1,.95,.82)),('cakil1','namaqualand_stones_01','_b',80,256,(1.05,.95,.8)),('cakil2','namaqualand_stones_01','_e',80,256,(1.02,.95,.8)),
('saksi','planter_pot_clay',None,900,512,(1,1,1)),('guvec','ceramic_pot',None,1500,512,(.92,.80,.66)),('ibrik','brass_vase_02',None,2600,256,(1,.92,.8)),('kazan','brass_pot_01',None,1400,256,(1,.92,.8)),('kase','wooden_bowl_01',None,900,256,(1,1,1)),('tabak','carved_wooden_plate',None,700,256,(1,1,1)),
('testi1','ceramic_vase_04',None,900,0,None),('testi2','ceramic_vase_02',None,700,0,None),('testi3','ceramic_vase_01',None,760,0,None),
('sepet1','wicker_basket_01',None,3000,512,(1,.95,.85)),('sepet2','wicker_basket_02',None,3600,512,(1,.97,.9)),('sandik1','wooden_crate_01',None,1900,512,(1,.97,.9)),('sandik2','wooden_crate_02',None,1900,512,(1,.97,.9)),('kova','wooden_bucket_01',None,1900,512,(1,1,1)),('hazine','treasure_chest',None,7000,1024,(1,1,1)),('fener','Lantern_01',None,7000,1024,(1,1,1)),('cikrik','spinning_wheel_01',None,6500,512,(1,1,1)),('merdiven','wooden_ladder',None,2200,256,(1,1,1)),('ocak','stone_fire_pit',None,2600,512,(1.1,1.02,.9)),
('cali1','shrub_02','_a',3800,1024,(1.05,.98,.80)),('cali2','shrub_02','_c',3800,1024,(1.05,.98,.80)),('yesil1','shrub_04',None,8000,512,(1,1,.9)),('dal1','dry_branches_medium_01','_a',900,512,(1.1,1,.85)),('dal2','dry_branches_medium_01','_b',900,512,(1.1,1,.85)),('kutuk','dead_quiver_trunk',None,2600,512,(1,1,1))]
HD={'kaya1': 9000, 'kaya2': 9000, 'kaya3': 5000, 'kaya4': 5000, 'moloz': 9000, 'tas1': 700, 'tas2': 700, 'tas3': 700, 'tas4': 800, 'cakil1': 260, 'cakil2': 260, 'saksi': 4000, 'guvec': 6000, 'ibrik': 7000, 'kazan': 5000, 'kase': 3600, 'tabak': 2600, 'testi1': 5000, 'testi2': 5000, 'testi3': 5000, 'sepet1': 9000, 'sepet2': 10000, 'sandik1': 5000, 'sandik2': 5000, 'kova': 6000, 'hazine': 16000, 'fener': 14000, 'cikrik': 14000, 'merdiven': 5000, 'ocak': 9000, 'cali1': 9000, 'cali2': 9000, 'yesil1': 12000, 'dal1': 3000, 'dal2': 3000, 'kutuk': 9000}
L=[(a,b,c,HD[a],px*2,t) for a,b,c,_,px,t in L]
KARO={};SIRA=[]
for ad,m,f,t,px,tn in L:
    if px and m not in KARO:KARO[m]=[px,None,tn];SIRA.append(m)
# raf yerlesimi (4096)
SIRA.sort(key=lambda m:-KARO[m][0]);A=8192;occ=np.zeros((16,16),bool)
for m in SIRA:
    k=KARO[m][0]//512;ok=False
    for y in range(0,17-k):
        for x in range(0,17-k):
            if x%k==0 and y%k==0 and not occ[y:y+k,x:x+k].any():occ[y:y+k,x:x+k]=1;KARO[m][1]=(x*512,y*512);ok=True;break
        if ok:break
    assert ok,m
print('dolu',occ.mean())
C=I.new('RGBA',(A,A),(90,80,65,255));NR=I.new('RGB',(A,A),(128,128,255));R=I.new('RGB',(A//2,A//2),(255,200,0))
def nrm(f):
    q=I.open(f);return I.fromarray((np.asarray(q)>>8).astype(np.uint8)) if q.mode.startswith('I') else q.convert('RGB')
def bul(m,ek):
    F=[os.path.join(r,x) for r,_,fs in os.walk(S+m) for x in fs if x.lower().endswith(('.jpg','.png'))];q=[x for x in F if any(e in os.path.basename(x).lower() for e in ek)];return sorted(q,key=len)[0] if q else None
for m in SIRA:
    px,(x,y),tn=KARO[m];df=bul(m,['_diff','_col','_albedo']);al=bul(m,['_alpha','_mask']);nm=bul(m,['_nor']);ar=bul(m,['_arm']);rg=bul(m,['_rough']);c=I.open(df)
    a=c.getchannel('A') if c.mode=='RGBA' else (I.open(al).convert('L') if al else None);v=np.asarray(c.convert('RGB').resize((px,px),I.LANCZOS)).astype(float)/255;v=v**2.2;gl=(v@np.array([.2126,.7152,.0722]))[...,None];sq=.42 if 'boulder' in m else .7 if 'rocks_01' in m or 'stones' in m else 1;v=(gl+(v-gl)*sq)*(1.7 if 'boulder' in m else 1.25 if 'rocks_01' in m else 1);v=np.clip(v*np.array(tn),0,1)**(1/2.2);im=I.fromarray((v*255+.5).astype(np.uint8)).convert('RGBA')
    if a is not None:im.putalpha(a.resize((px,px),I.LANCZOS))
    C.paste(im,(x,y));NR.paste(nrm(nm).resize((px,px),I.LANCZOS),(x,y)) if nm else None
    if ar:q=I.open(ar).convert('RGB')
    elif rg:r=I.open(rg).convert('L');q=I.merge('RGB',(I.new('L',r.size,255),r,I.new('L',r.size,0)))
    else:q=None
    if q:R.paste(q.resize((px//2,px//2),I.LANCZOS),(x//2,y//2))
    print(m,px,'alfa' if a is not None else '','n' if nm else 'NORMAL YOK','arm' if ar else 'rough' if rg else 'PURUZ YOK',flush=True)
C.save(D+'c.png',compress_level=1);NR.save(D+'n.png',compress_level=1);R.save(D+'r.png',compress_level=1)
J={}
for ad,m,f,t,px,tn in L:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=S+m+'/m.gltf');s=bpy.context.scene;M=[o for o in s.objects if o.type=='MESH']
    if f:
        q=[o for o in M if o.name.replace('_LOD0','').endswith(f)];assert q,(ad,[o.name for o in M]);[bpy.data.objects.remove(o) for o in M if o not in q];M=q
    if ad=='fener':M=[o for o in M if 'glass' not in o.name]
    for o in s.objects:o.select_set(False)
    for o in M:o.select_set(True)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.parent=None;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.data.calc_loop_triangles();n=len(o.data.loop_triangles)
    if n>t:
        d=o.modifiers.new('d','DECIMATE');d.ratio=t/n;bpy.ops.object.modifier_apply(modifier='d')
    me=o.data;me.calc_loop_triangles();T=me.loop_triangles;k=len(T);vi=np.empty(k*3,np.int32);li=np.empty(k*3,np.int32);T.foreach_get('vertices',vi);T.foreach_get('loops',li);P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);N=np.empty(len(me.corner_normals)*3,np.float32);me.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3);U=np.empty(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)
    p=P[vi][:,[0,2,1]]*[1,1,-1];nn=N[li][:,[0,2,1]]*[1,1,-1];uv=U[li].copy();mn,mx=p.min(0),p.max(0);p=p-[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2]
    tas=((uv<-.01)|(uv>1.01)).mean()
    if px:
        x,y=KARO[m][1];uv=np.stack([(x+.5+np.clip(uv[:,0]%1.0000001,0,1)*(px-1))/A,1-(y+.5+np.clip(1-uv[:,1]%1.0000001,0,1)*(px-1))/A],1)
    key=np.concatenate([np.round(p*20000),np.round(nn*100),np.round(uv*16000)],1).astype(np.int32);_,i0,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);p,nn,uv=p[i0],nn[i0],uv[i0];b=np.abs(p).max();q=np.round(p/b*32767).astype(np.int16);nq=np.round(nn*127).astype(np.int8);uq=np.round(np.clip(uv,0,1)*65535).astype(np.uint16);e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();J[ad]=dict(o=float(b),n=len(p),p=e(q),d=e(nq),u=e(uq),i=e(inv.ravel().astype(np.uint16 if len(p)<65536 else np.uint32)),k=int(k))
    print(ad,n,'->',k,'kose',len(p),'boy',(mx-mn).round(2).tolist(),'tasan uv %.3f'%tas,flush=True)
json.dump(J,open(D+'esya.json','w'),separators=(',',':'));print({f:os.path.getsize(D+f)//1000 for f in os.listdir(D)})
