"""python ph_al.py tex|model|hdri coz ad...  -> v4/dl/<ad>/"""
import sys,json,os,urllib.request,concurrent.futures as cf
H={'User-Agent':'Mozilla/5.0 (asset-fetch)'};O='/tmp/claude-0/s/255383401355/scratchpad/v4/dl/'
def al(u,f):
    if os.path.exists(f) and os.path.getsize(f)>0:return
    os.makedirs(os.path.dirname(f),exist_ok=True)
    for k in range(4):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120).read();open(f,'wb').write(d);return
        except Exception as e:err=e
    print('HATA',u,err)
def bir(t,c,ad):
    J=json.loads(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+ad,headers=H),timeout=60).read());is_=[]
    if t=='tex':
        for k,n in(('Diffuse','c'),('nor_gl','n'),('Rough','r'),('Displacement','h'),('AO','a')):
            q=J.get(k) or J.get({'Diffuse':'diff','Rough':'rough','Displacement':'disp'}.get(k,k))
            if not q:print(ad,'yok',k,list(J)[:12]);continue
            r=q.get(c) or q[sorted(q)[0]];x=r.get('jpg') or r.get('png');is_.append((x['url'],O+ad+'/'+n+'.'+x['url'].split('.')[-1]))
    if t=='model':
        q=J['gltf'];r=(q.get(c) or q[sorted(q)[0]])['gltf'];is_.append((r['url'],O+ad+'/m.gltf'));is_+=[(v['url'],O+ad+'/'+k) for k,v in r['include'].items()]
    if t=='hdri':
        q=J['hdri'];r=(q.get(c) or q[sorted(q)[0]])['hdr'];is_.append((r['url'],O+ad+'/s.hdr'))
    for u,f in is_:al(u,f)
    return ad,sum(os.path.getsize(f) for _,f in is_ if os.path.exists(f))//1000
if __name__=='__main__':
    with cf.ThreadPoolExecutor(8) as E:
        for f in [E.submit(bir,sys.argv[1],sys.argv[2],a) for a in sys.argv[3:]]:
            try:print(*f.result(),'KB',flush=True)
            except Exception as e:print('HATA',e)
