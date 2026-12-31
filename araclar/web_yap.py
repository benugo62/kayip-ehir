"""Tarayıcı sürümünü kurar: web/ + godot/beyin/ek -> yayin/ . Kullanım: python3 araclar/web_yap.py"""
import os,shutil,re,json,glob
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';W=K+'web/';E=K+'godot/beyin/';B=K+'yayin/'
shutil.rmtree(B,ignore_errors=True);shutil.copytree(W,B,ignore=shutil.ignore_patterns('tools','__pycache__'));shutil.copytree(E+'ek',B+'ek');os.makedirs(B+'assets/ek',exist_ok=True)
for f in glob.glob(E+'veri/assets/ek/*.json'):shutil.copy(f,B+'assets/ek/')
def yama(f,L):
    s=open(B+'js/'+f).read()
    for a,b in L:
        assert a in s,(f,a[:90]);s=s.replace(a,b)
    open(B+'js/'+f,'w').write(s)
h=open(E+'hazirla.py').read();o=h[h.index('# ---- hareket düzeltmeleri'):]
o=o.replace("""e.index('"Arkadaşa yaz":')""","""e.index('"Geçmek için Boşluk’a basılı tut":')""")
o='\n'.join(l for l in o.split('\n') if not l.startswith("yama('secenek.js'") and not l.startswith("yama('geo.js'"))
exec(o)
yama('audio.js',[("'koro', 'fragman'];\nimport","'koro', 'fragman'];\nimport"),("'ucus', 'fragman'], lazy","'ucus', 'fragman', 'yilan', 'asylum'], lazy"),
 ("if (!lazy || buf[k] || busy[k]","if (!(lazy || GECIK.includes(k)) || buf[k] || busy[k]"),("const need = (k)","export const onYukle = (n) => need(n); const GECIK = ['yilan', 'asylum']; const need = (k)")])
yama('main.js',[("ekKur(); yoldas.log","ekKur(); addEventListener('wheel', (e) => { if (G.mode === 'play' || G.mode === 'foto') dispatchEvent(new KeyboardEvent('keydown', { code: e.deltaY < 0 ? 'TekerY' : 'TekerA' })); }, { passive: true }); if (matchMedia('(pointer:coarse)').matches) { const mk = (id, ad, f) => { const b = document.createElement('button'); b.id = id; b.textContent = ad; b.addEventListener('click', f); $('tb').append(b); return b; }; mk('tkac', 'Kaç', () => Gm.H.kacin?.()); mk('tsil', 'Silah', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'TekerA' }))); } yoldas.log")])
# fotoğraf: kare ekranda gösterilir, sağ tıkla ya da basılı tutarak kaydedilir
f=B+'js/foto.js';s=open(f).read();a="{ FT.n++; A.sfx('latch', .8, { rate: 1.9 }); }";assert a in s
s=s.replace(a,"{ A.sfx('latch', .8, { rate: 1.9 }); cek(); }").replace("export function kur() {","""let kutu = null; function cek() { render(); let u; try { u = renderer.domElement.toDataURL('image/jpeg', .94); } catch (e) { return; } kutu?.remove(); kutu = document.createElement('div'); kutu.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(8,5,3,.86);display:grid;place-content:center;gap:12px;justify-items:center;color:#f0e2c0;font:16px Georgia,serif'; const i = new Image(); i.src = u; i.alt = ''; i.style.cssText = 'max-width:86vw;max-height:74vh;border:6px solid #f4ead4;box-shadow:0 12px 50px #000'; const p = document.createElement('p'); p.textContent = 'Kaydetmek için resme sağ tıkla ya da basılı tut'; p.style.margin = 0; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Kapat'; b.onclick = () => { kutu.remove(); kutu = null; }; kutu.append(i, p, b); document.body.append(kutu); document.exitPointerLock?.(); }
export function kur() {""").replace("import { camera, fx, updateCore }","import { camera, fx, updateCore, renderer, render }");open(f,'w').write(s)
e=open(B+'js/en.js').read();k='"Geçmek için Boşluk’a basılı tut":';i=e.index(k);e=e[:i]+'"Kaydetmek için resme sağ tıkla ya da basılı tut":"Right-click the picture or press and hold to save it",\n"Kaç":"Dodge",\n"Silah":"Weapon",\n'+('' if '"Kapat":' in e else '"Kapat":"Close",\n')+e[i:];open(B+'js/en.js','w').write(e)
import subprocess
for n in('yilan','asylum'):
    if os.path.exists(K+f'godot/ses/{n}.ogg'):subprocess.run(['ffmpeg','-v','error','-y','-i',K+f'godot/ses/{n}.ogg','-b:a','128k',B+f'assets/snd/{n}.mp3'],check=True)
shutil.rmtree(B+'ek')
print(sum(len(f) for _,_,f in os.walk(B)),'dosya')
h=open(B+'index.html').read();css='''#isim,#dolap{background:rgba(10,6,3,.86);display:grid;place-content:center;padding:24px;overflow:auto}#isim .in,#dolap .in{width:min(680px,90vw)}#isim h2{font-size:clamp(26px,3.4vw,40px);margin-bottom:10px}#dolap h3{margin:20px 0 10px;font-size:20px;color:var(--gold);font-weight:400}#dols{color:var(--dim)}#dolk,#dolf{display:flex;flex-wrap:wrap;gap:8px}#dolk button,#dolf button{min-height:44px;font-size:17px;padding:8px 14px;border:1px solid rgba(243,228,200,.28);border-radius:6px;color:var(--sand)}#dolk button::before,#dolf button::before{display:none}#dolk .on,#dolf .on,#dolk [aria-pressed=true],#dolf [aria-pressed=true]{border-color:var(--gold);color:var(--gold)}#dolk button:disabled,#dolf button:disabled{opacity:.42}#isimi{width:100%;font:inherit;font-size:20px;margin:16px 0;padding:12px 14px;background:rgba(243,228,200,.08);color:var(--sand);border:1px solid rgba(243,228,200,.35);border-radius:6px}@media (max-height:820px){#menu .lead{margin:10px 0 12px}#menu h1{font-size:clamp(40px,min(7vw,10.5vh),90px)}#menu .btns{gap:0}#menu .btn{min-height:38px;font-size:clamp(18px,1.6vw,22px)}#menu .alt .btn{font-size:16px}#menu .alt{margin-top:8px}#menu .keys{margin-top:8px}}@media (max-height:520px){#menu .btn{min-height:44px}}'''
i=h.index('</style>');h=h[:i]+css+h[i:]
m=re.search(r'<meta name="claude:search" content="([^"]*)">',h);y='Kayıp Şehir (Lost City) is a third-person 3D story game with Turkish and English text that runs in the browser. You play Amari, a child lost in the desert city of Zerzura, searching for their mother and father with a fox. There are puzzles, skeleton fights with several weapons, hidden treasures and outfits, a bonus desert chapter with a camel chase and a giant bone serpent, a photo mode and an online mode. Realistic golden desert light. Other names: adventure game, camel game, skeleton game.'
assert m and len(y)<600,len(y);h=h.replace(m.group(1),y);open(B+'index.html','w').write(h)
