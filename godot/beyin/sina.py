# sahte Godot: beyni baslat, kareleri say
import socket,subprocess,struct,json,sys,time,os
s=socket.socket();s.bind(('127.0.0.1',0));s.listen(1);env=dict(os.environ,KS_PORT=str(s.getsockname()[1]),KS_KAYIT='/tmp/claude-0/s/255383401355/scratchpad/kayit_sina');p=subprocess.Popen(['node','basla.mjs'],env=env,cwd=os.path.dirname(os.path.abspath(__file__)));c,_=s.accept();c.settimeout(60);f=c.makefile('rb');say={};top={}
def al():
    n,t=struct.unpack('<II',f.read(8));d=f.read(n-4);say[t]=say.get(t,0)+1;top[t]=top.get(t,0)+n;return t,d
def yolla(m):
    b=json.dumps(m).encode();c.sendall(struct.pack('<I',len(b))+b)
t0=time.time()
while True:
    t,d=al()
    if t==2:break
print('hazir',round(time.time()-t0,1),{k:(say[k],top[k]//1000000) for k in say});tm=0;K=[]
def kare(e=[]):
    global tm;tm+=16.7;yolla(dict(t=tm,e=e,w=1600,h=900));L=[]
    while True:
        t,d=al();L.append((t,d))
        if t==31:return L
for i in range(240):
    L=kare([['tikid','start']] if i==60 else [])
    if i in(5,59,62,130,239):print(i,[(t,len(d)) for t,d in L][:12],[d.decode()[:600] for t,d in L if t in(20,21,31)])
p.kill()
