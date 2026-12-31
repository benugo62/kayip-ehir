set -e
S=/tmp/claude-0/s/255383401355/scratchpad; G=/home/user/kayip-ehir/godot; P=$S/paket/KayipSehir; T=$S/paket/test/beyin
cd $G/beyin; python3 hazirla.py; $S/paket/npm/node_modules/.bin/esbuild basla.mjs --bundle --minify --format=esm --platform=node --external:@napi-rs/canvas --legal-comments=none --log-level=error --outfile=$S/paket/basla.mjs
grep -ci claude index.html $S/paket/basla.mjs || true
mkdir -p $P/beyin/node_modules/@napi-rs/canvas-win32-x64-msvc; cp $S/paket/basla.mjs index.html $P/beyin/; cp $S/paket/basla.mjs index.html $T/; cp -r veri $P/beyin/; cp -r veri $T/; echo '{"type":"module"}' > $P/beyin/package.json
cp -r node_modules/@napi-rs/canvas $P/beyin/node_modules/@napi-rs/; cp $S/paket/ac/c/package/{package.json,icudtl.dat,skia.win32-x64-msvc.node} $P/beyin/node_modules/@napi-rs/canvas-win32-x64-msvc/; cp $S/paket/ac/package/bin/node.exe $P/beyin/KayipSehirBeyin.exe
cd $G; for f in oyun arayuz sahne ses; do if timeout 30 $S/godot/gd --headless --path . --check-only -s res://kod/$f.gd 2>&1 | grep -A1 "Parse Error"; then exit 1; fi; done; timeout 170 $S/godot/gd --headless --path . --export-release Windows $P/KayipSehir.exe > $S/lg/exp.log 2>&1; grep -iE "error" $S/lg/exp.log || true
python3 - <<'Y'
import glob,os
S='/tmp/claude-0/s/255383401355/scratchpad/';P=S+'paket/KayipSehir/'
t=open(S+'godot/KayipSehir/LISANSLAR.txt',encoding='utf-8-sig').read();i=t.index('Bu oyun Godot Engine')
ek='Oyunun hesap bölümü: three.js (MIT, Copyright © 2010-2024 three.js authors), Node.js (MIT, https://github.com/nodejs/node/blob/main/LICENSE), linkedom (ISC), @napi-rs/canvas (MIT) ve Skia (BSD-3-Clause). Metinleri en alttadır.\n\n'
if 'Tilki' not in t: ek='Tilki: PixelMannen (CC0), iskelet ve hareket: tomkranis (CC BY 4.0), glTF: @AsoboStudio ve @scurest (CC BY 4.0)\nİskeletler: OpenSim modellerinin kemik geometrisi\n'+ek
t=t[:i]+ek+t[i:]
for f in sorted(glob.glob('/home/user/kayip-ehir/godot/beyin/node_modules/**/LICENSE*',recursive=True)):
    t+='\n\n======== '+os.path.relpath(os.path.dirname(f),'/home/user/kayip-ehir/godot/beyin/node_modules')+' ========\n'+open(f,errors='replace').read()
for f in glob.glob('/home/user/kayip-ehir/web/vendor/*LICENSE*')+['/tmp/claude-0/s/255383401355/scratchpad/paket/node-LICENSE']:t+='\n\n======== '+('three.js' if 'three' in f else 'Node.js')+' ========\n'+open(f,errors='replace').read()
open(P+'LISANSLAR.txt','w',encoding='utf-8-sig',newline='\r\n').write(t)
open(P+'OKU.txt','w',encoding='utf-8-sig',newline='\r\n').write('''KAYIP ŞEHİR
Yapımcı: Bengin Deniz Aydın

1. Zip dosyasını ayıkla: sağ tık, "Tümünü ayıkla". Zip'in içinden çalıştırma.
2. KayipSehir.exe dosyasına çift tıkla. Klasördeki dosyaları birbirinden ayırma.
3. Windows mavi bir uyarı gösterirse: "Ek bilgi", sonra "Yine de çalıştır".

W A S D yürü, Shift koş, fare bak, E etkileş, F ya da sol tık taş at
C sessiz yürü, M harita, N defter, H ipucu, Esc duraklat, F11 tam ekran
Boşluk ya da sağ tık yana kaç, 1 2 3 4 ya da fare tekerleği silah değiştir

YENİ
Kayıp Vaha: ana menüdeki yeni bölüm. Devede A D yön verir, Shift hızlandırır.
Fotoğraf modu: K tuşu. Fotoğraflar Resimler klasöründe "Kayıp Şehir" klasörüne kaydedilir.
Atkı: Meydandaki kırmızı atkıyı alınca Amari onu takar.
Sinema: Ayarlar, Görüntü kalitesi. 4K kaplamalar; çok güçlü ekran kartı ister.
Dolap: Esc ile duraklat, bulduğun kıyafetleri ve fenerleri oradan seç.
Tilki: yanında dur, E ile ona isim ver ve onu sev.

İlk açılışta oyun ekran kartını hazırlar, biraz uzun sürebilir. Sonraki açılışlar daha hızlıdır.
Görüntü kalitesi "Otomatik" kalırsa oyun akıcılığı kendisi korur.
Kare sayacı: Ayarlar, Görüntü, Kare sayacı.
''')
Y
du -sh $P
