# sahte Godot: beyni baslat, kareleri say
import socket,subprocess,struct,json,sys,time,os
s=socket.socket();s.bind(('127.0.0.1',0));s.listen(1);env=dict(os.environ,KS_PORT=str(s.getsockname()[1]),KS_X='/tmp/claude-0/s/255383401355/scratchpad/kayit_sina',KS_KAYIT='/tmp/claude-0/s/255383401355/scratchpad/kayit_oyna'+str(os.getpid()));p=subprocess.Popen(['node','basla.mjs'],env=env,cwd=os.environ.get('BEYIN') or os.path.dirname(os.path.abspath(__file__)));c,_=s.accept();c.settimeout(60);f=c.makefile('rb');say={};top={}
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


JS=open('/home/user/kayip-ehir/araclar/goruntu/oyna.js').read();c.settimeout(700);kare([['js',JS]])
while True:
    L=kare([['js','__sonuc']]);r=[d for t,d in L if t==41][0].decode()
    if r!='null':print(json.loads(r));break
    time.sleep(.5)
p.kill()
