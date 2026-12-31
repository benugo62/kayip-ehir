# Telefon sürümü: düz script + gömülü veri. Kullanım: python3 telefon.py <proje> <çalışma> <çıktı>
import sys,os,re,json,struct,base64,subprocess,shutil,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
P,T,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True); D={}
def glb(n):
    b=open(f'{P}/assets/{n}.glb','rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l]); bn=b[28+l:]; im={i['bufferView']:i for i in j.get('images',[])}; out=b''
    for k,v in enumerate(j['bufferViews']):
        d=bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        if k in im:
            q=Image.open(io.BytesIO(d))
            if max(q.size)>512:
                q.thumbnail((512,512),Image.LANCZOS); o=io.BytesIO(); f={'image/jpeg':'JPEG','image/webp':'WEBP','image/png':'PNG'}[im[k]['mimeType']]; q.save(o,f,**({} if f=='PNG' else {'quality':85})); d=o.getvalue()
        out+=b'\0'*(-len(out)%4); v['byteOffset']=len(out); v['byteLength']=len(d); out+=d
    out+=b'\0'*(-len(out)%4); j['buffers'][0]['byteLength']=len(out); h=json.dumps(j,separators=(',',':')).encode(); h+=b' '*(-len(h)%4)
    return struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(out),len(h),0x4E4F534A)+h+struct.pack('<II',len(out),0x004E4942)+out
MUS='theme explore dark chase finale ani gece dev'.split()
def snd(f):
    n=f[:-4]; p=f'{P}/assets/snd/{f}'; b=open(p,'rb').read()
    if n in MUS: b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','32000','-ac','2','-b:a','56k','-f','mp3','-'],capture_output=True,check=True).stdout
    return 'snd/'+f,b
def tex(f):
    q=Image.open(f'{P}/assets/tex/{f}'); q=q.resize((512,512),Image.LANCZOS) if max(q.size)>512 else q; o=io.BytesIO(); q.save(o,'WEBP',quality=84); return 'tex/'+f,o.getvalue()
with ThreadPoolExecutor(4) as X:
    D.update(X.map(snd,sorted(os.listdir(P+'/assets/snd')))); D.update(X.map(tex,sorted(os.listdir(P+'/assets/tex'))))
for n in ['boy','father','mother','skeleton','fox']: D[n+'.glb']=glb(n)
# veri dosyaları
parts=[[]]; sz=0
for k,b in D.items():
    if sz>4.2e6: parts.append([]); sz=0
    parts[-1].append(k); sz+=len(b)
for i,p in enumerate(parts): open(f'{O}/veri{i+1}.js','w').write('(function(d){'+''.join(f'd[{json.dumps(k)}]="{base64.b64encode(D[k]).decode()}";\n' for k in p)+'})(window.__V=window.__V||{});')
# kod
S=T+'/src'; shutil.copytree(P+'/js',S,dirs_exist_ok=True)
def R(f,a,b):
    s=open(f'{S}/{f}').read(); assert s.count(a)==1,(f,a); open(f'{S}/{f}','w').write(s.replace(a,b))
R('actors.js','await L.loadAsync(`assets/${n}.glb`)','await L.parseAsync(window.__bin(n + ".glb"), "")')
R('audio.js','await (await fetch(`assets/snd/${n}.mp3`)).arrayBuffer()','window.__bin(`snd/${n}.mp3`)')
R('geo.js','await L.loadAsync(`assets/tex/${n}.webp`)','await L.loadAsync(URL.createObjectURL(new Blob([window.__bin(`tex/${n}.webp`)], { type: "image/webp" })))')
R('core.js','max: Math.min(d, .85)','max: Math.min(d, 1.4)')
open(T+'/tsconfig.json','w').write(json.dumps({'compilerOptions':{'baseUrl':P,'paths':{'three':['vendor/three.module.js'],'three/addons/*':['vendor/addons/*']}}}))
subprocess.run([T+'/node_modules/.bin/esbuild',S+'/main.js','--bundle','--format=iife','--target=safari15,ios15','--charset=utf8','--minify-whitespace','--legal-comments=inline','--tsconfig='+T+'/tsconfig.json','--outfile='+O+'/oyun.js'],check=True)
h=open(P+'/index.html').read()
h=re.sub(r'<script type="importmap">.*?</script>\n?','',h); h=re.sub(r'(<link[^>]*modulepreload[^>]*>\n?)','',h)
boot='''<script>
(function () {
  var t = document.getElementById('ldt'), p = document.getElementById('pct'), ok = 0, L = %s, bad = function (m) { if (!window.done) { t.textContent = m; p.textContent = ''; document.getElementById('load').classList.add('err'); } };
  window.addEventListener('error', function (e) { if (e.message) bad('Hata: ' + e.message + ' (' + (e.lineno || '?') + ')'); });
  if (!Array.prototype.at) Array.prototype.at = function (i) { return this[i < 0 ? this.length + i : i]; };
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  window.__bin = function (k) { var s = atob(window.__V[k]), n = s.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = s.charCodeAt(i); delete window.__V[k]; return u.buffer; };
  (function next(i, again) { if (i === L.length) return; t.textContent = 'İndiriliyor'; p.textContent = Math.round(i / L.length * 100) + '%%'; var s = document.createElement('script'); s.src = L[i] + (again ? '?' + again : ''); s.onload = function () { next(i + 1, 0); }; s.onerror = function () { if (again < 2) setTimeout(function () { next(i, again + 1); }, 1200); else bad('İndirme yarıda kaldı. Bağlantını kontrol edip sayfayı yenile.'); }; document.body.appendChild(s); })(0, 0);
})();
</script>'''%json.dumps([f'veri{i+1}.js' for i in range(len(parts))]+['oyun.js'])
a='<script type="module" src="js/main.js"></script>'; assert h.count(a)==1; h=h.replace(a,boot)
h=h.replace('<title>Kayıp Şehir</title>','<title>Kayıp Şehir Telefon</title>',1).replace('Kayıp Şehir (Lost City) is a third-person','Kayıp Şehir (Lost City), light phone edition: a third-person',1)
open(O+'/index.html','w').write(h); print({f:os.path.getsize(f'{O}/{f}') for f in sorted(os.listdir(O))})
