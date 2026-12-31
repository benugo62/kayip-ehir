"""Web kaynağından Godot beynini üretir: ekran kartı ve ses parçaları çıkarılır, geri kalan oyun aynen kalır"""
import os,shutil,re
B=os.path.dirname(os.path.abspath(__file__))+'/';W=os.path.abspath(B+'../../web')+'/'
shutil.rmtree(B+'js',ignore_errors=True);shutil.copytree(W+'js',B+'js');shutil.rmtree(B+'vendor',ignore_errors=True);shutil.copytree(W+'vendor',B+'vendor');shutil.copy(W+'index.html',B)
for d,fs in(('hrk',None),('model',None),('esya',['esya.json']),('ses',[]),('isik',['hacim.json'])):
    os.makedirs(B+'veri/assets/'+d,exist_ok=True)
    for f in(fs if fs is not None else os.listdir(W+'assets/'+d)):
        if f.endswith('.json'):shutil.copy(W+f'assets/{d}/{f}',B+f'veri/assets/{d}/{f}')
if os.path.exists(B+'ek_veri/esya.json'):shutil.copy(B+'ek_veri/esya.json',B+'veri/assets/esya/esya.json')
def yama(f,L):
    s=open(B+'js/'+f).read()
    for a,b in L:
        assert a in s,(f,a[:90]);s=s.replace(a,b)
    open(B+'js/'+f,'w').write(s)
c=open(B+'js/core.js').read()
i=c.index("  // ekran kartı ilk istekte vermeyebilir");j=c.index("  scene = new THREE.Scene(); scene.fog");c=c[:i]+"  renderer = { domElement: canvas, shadowMap: { enabled: true }, info: { render: {}, memory: {}, reset() { } }, capabilities: { maxTextureSize: 8192, getMaxAnisotropy: () => 8 }, setPixelRatio() { }, setSize() { }, setRenderTarget() { }, getRenderTarget: () => null, render() { }, clear() { }, compile() { }, compileAsync: async () => { }, initTexture() { }, getContext: () => null, setClearColor() { }, dispose() { } };\n"+c[j:]
c=c.replace("pmrem = new THREE.PMREMGenerator(renderer); initPost(); applyTOD(0); refreshEnv();","applyTOD(0);").replace("export function refreshEnv() { if (!envDirty) return;","export function refreshEnv() { envDirty = false; return;")
i=c.index("export function resize() {");j=c.index("export const sahneRT");c=c[:i]+"export function resize() { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); }\n"+c[j:]
i=c.index("export function render() {");j=c.index("/* ---------- akıcılık yöneticisi");c=c[:i]+"export function render() { mirrorF && 0; globalThis.__ciz?.(); }\n"+c[j:]
i=c.index("export function adapt(dt) {");j=c.index("export function applyShadows");c=c[:i]+"export function adapt(dt) { ft += (dt * 1000 - ft) * .06; }\n"+c[j:]
c=re.sub(r"export function applyShadows\(\) \{.*\n","export function applyShadows() { farDirty(); }\n",c);c=re.sub(r"export function gpuName\(\) \{.*\n","export function gpuName() { return globalThis.__kart || ''; }\n",c)
c+="\nexport const gokHal = () => ({ a: simdi.gk, b: to ? to.gk : null, e: to ? tt * tt * (3 - 2 * tt) : 0, f: to ? from.gokT.gk : simdi.gk });\n"
open(B+'js/core.js','w').write(c)
g=open(B+'js/geo.js').read();i=g.index("export function loadTextures(onStep) {");j=g.index("export function canvasTex(");g=g[:i]+"""export async function loadTextures(onStep) { const mk = (n) => { const t = new THREE.Texture({ width: 1024, height: 1024, src: 'tex:' + n }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.name = n; T[n] = t; }; for (const n of ['plaster', 'worn', 'stone', 'rubble', 'block', 'sand', 'pave', 'wood', 'planks', 'gate', 'rock', 'floor', 'palm', 'sur']) { mk(n); mk(n + '_n'); onStep(); onStep(); onStep(); } for (const n of ['reed', 'reed_n', 'ripple_n']) { mk(n); onStep(); } }
"""+g[j:];open(B+'js/geo.js','w').write(g)
shutil.copy(B+'ses.js',B+'js/audio.js')
yama('main.js',[("await Promise.all([Geo.loadTextures","await Promise.all([Geo.loadTextures")])
yama('duzen.js',[("const b = function () { this.array = new this.array.constructor(0); };","return o; const b = 0;")])
h=open(B+'index.html').read();assert 'three.js (MIT)' in h;h=h.replace('three.js (MIT)','Godot Engine, three.js, Node.js (MIT)');open(B+'index.html','w').write(h)
yama('ui.js',[("if (a && !pm.a) e?.click?.();","")])
# pencereli oyuna uygun yazılar ve ayarlar
yama('main.js',[("if (O.fps && t - last < 1000 / O.fps - 1.6) return;","")])
yama('secenek.js',[
 ("E('tam', 'Tam ekran', 'Tarayıcının çubuklarını gizler.')","E('tam', 'Tam ekran', 'Pencere ile tam ekran arasında geçer. F11 de aynı işi yapar.')"),
 ("Sekme arkadayken sustur', 1, 'Başka sekmeye geçince ses durur.'","Oyun arkadayken sustur', 1, 'Başka pencereye geçince ses durur.'"),
 ("'Telefonda ve oyun kolunda.'","'Oyun kolunda.'"),
 (", R('dokun', 'Dokunmatik hassasiyeti', 1, '', .3, 2.5, .1, (v) => v.toFixed(1)), R('dugme', 'Ekran düğmesi boyutu', 1, 'Dokunmatik düğmeler ve yürüme çubuğu.', .7, 1.6, .05), B('solak', 'Solak düzen', 0, 'Dokunmatikte yürüme sağda, bakış solda olur.')",""),
 (", T('oda', 'Oda paneli (çevrimiçi)')",""),("'Yaz (arkadaş ve çevrimiçi)'","'Arkadaşa yaz'"),
 (", B('ySes', 'Sesli cevap versin', 0, 'Yazdığı cevapları bilgisayar sesiyle okur. claude.ai’de çalışır.')",""),
 (" R('mb', 'Hareket bulanıklığı', 1, 'Sinematiklerde hızlı hareketin izi.', 0, 1.5, .1),",""),
 ("export const O = { tus:","export const O = { dokun: 1, dugme: 1, solak: 0, ySes: 0, mb: 1, tus:")])
z=open(B+'js/zeka.js').read();i=z.index("e.textContent = sample ? ");j=z.index("; }",i)
z=z[:i]+"e.textContent = 'Arkadaşın kısa emirleri anlar: “iskeletleri öldür”, “vahayı çöz”, “beni takip et”…'"+z[j:];z=z.replace("'Claude kullanım sınırına takıldı, kısa emirler çalışıyor'","''");i=z.index("await window.claude.use(n)");z=z.replace("await window.claude.use(n)","null").replace("!window.claude?.use","true");open(B+'js/zeka.js','w').write(z)
yama('ayar.js',[("ui.toast('Tam ekran açılamadı', 'Tarayıcı bu pencerede izin vermiyor. F11’i dene')","0"),("'Bu sekme sıfırlandı'","'Bu bölüm sıfırlandı'"),("r.k === 'tam' && !document.documentElement.requestFullscreen","false")])
h=open(B+'index.html').read().replace('Bu sekmeyi sıfırla','Bu bölümü sıfırla');open(B+'index.html','w').write(h)
import json
EK={"Pencere ile tam ekran arasında geçer. F11 de aynı işi yapar.":"Switches between window and full screen. F11 does the same.","Oyun arkadayken sustur":"Mute in the background","Başka pencereye geçince ses durur.":"Sound stops when you switch to another window.","Oyun kolunda.":"On controllers.","Arkadaşa yaz":"Write to your friend","Bu bölüm sıfırlandı":"This section was reset","Bu bölümü sıfırla":"Reset this section","Arkadaşın kısa emirleri anlar: “iskeletleri öldür”, “vahayı çöz”, “beni takip et”…":"Your friend understands short orders: “kill the skeletons”, “solve the oasis”, “follow me”…"}
e=open(B+'js/en.js').read();i=e.index('"Geçmek için Boşluk’a basılı tut":');e=e[:i]+''.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False)+',\n' for k,v in EK.items())+e[i:];open(B+'js/en.js','w').write(e)
for f in os.listdir(B+'js'):
    t=open(B+'js/'+f).read()
    if f=='en.js':t='\n'.join(l for l in t.split('\n') if 'claude' not in l.lower())
    t=t.replace('window.claude','window.__hic');open(B+'js/'+f,'w').write(t)
h=open(B+'index.html').read();h=re.sub(r'<p[^>]*>[^<]*claude\\.ai[^<]*</p>','',h);open(B+'index.html','w').write(h)
t=open(B+'js/cevrim.js').read();t=t.replace('claude.ai hesabınla giriş yapmış olman ve ','');assert 'laude.ai' not in t;open(B+'js/cevrim.js','w').write(t)
h=open(B+'index.html').read();h=re.sub(r'<meta name="claude[^>]*>','',h);assert 'claude' not in h.lower();open(B+'index.html','w').write(h)
# kum yazısı saniyede 30 kez tazelenir: açılışta işlemciyi yormaz
yama('acilis.js',[("if (t > 7.6 || !kum) { kumBitir(); return; }","if (t > 7.6 || !kum) { kumBitir(); return; } if ((kum.tek = !kum.tek) && t > .1) { ha = requestAnimationFrame(ciz); return; }")])
# ---- hareket düzeltmeleri (Godot sürümü) ----
yama('actors.js',[
("  hand(s, p, f, sp = 9) {","""  /** üst gövde hareketi: bacaklar yürümeye devam ederken kol ve sırt klibi oynar */
  ustOyna(n, ts = 1, at = 0, son = .92) { const c = this.act[n]?.getClip(); if (!c) return; const K = (this.uk ||= {})[n] ||= c.tracks.filter((t) => /quaternion$/.test(t.name)).map((t) => { const b = t.name.split('.')[0], w = /^(spine0[123]|clavicle_R|shoulder01_R|upperarm0[12]_R|lowerarm0[12]_R|wrist_R)$/.test(b) ? 1 : /^spine0[45]$/.test(b) ? .7 : /^(clavicle_L|upperarm0[12]_L|lowerarm0[12]_L)$/.test(b) ? .45 : /finger.*_R|metacarpal.*_R/.test(b) ? 1 : 0; return { b: this.bones[b], i: t.createInterpolant(new Float32Array(4)), w }; }).filter((k) => k.b && k.w); this.uz = { K, t: at, a: at, ts, d: c.duration * son }; }
  ust(dt) { const u = this.uz; if (!u) return; u.t += dt * u.ts; if (u.t >= u.d) { this.uz = null; return; } const ac = Math.min(1, (u.t - u.a) / (.07 * u.ts)), kp = Math.min(1, (u.d - u.t) / (.26 * u.ts)), w = ac * ac * (3 - 2 * ac) * kp * kp * (3 - 2 * kp); for (const k of u.K) { const v = k.i.evaluate(u.t); _q.set(v[0], v[1], v[2], v[3]); k.b.quaternion.slerp(_q, w * k.w * (this.arm?.L?.w && /_L$/.test(k.b.name) ? 0 : 1)); } }
  /** yürürken kollar karşı bacakla birlikte sallanır */
  kolSalla() { if (this.hw < .5 || !this.hk || this.sv < .45 || this.name === 'bebek') return; const B = this.bones, s = Math.sin(this.yaw), c = Math.cos(this.yaw), il = (n) => { B[n].getWorldPosition(_C); return (_C.x - this.pos.x) * s + (_C.z - this.pos.z) * c; }, sw = Math.max(-1, Math.min(1, (il('foot_L') - il('foot_R')) / (.62 * this.K * .62))), g = .22 * Math.min(1, (this.sv - .45) / .7) * (this.sv > 2.3 ? .35 : 1) * this.hw; for (const [y, k] of [['L', 1], ['R', -1]]) { const h = this.arm?.[y]; if (h && (h.w || (h.k || 0) > .05) || this.uz && y === 'R') continue; const a = g * sw * k; this.turnBone(B['upperarm01_' + y], 0, a - .03); this.turnBone(B['lowerarm01_' + y], 0, a < 0 ? a * .75 : a * .1); } }
  hand(s, p, f, sp = 9) {"""),
("this.root.rotation.y = this.yaw; this.face3(dt); if (this.name !== 'skeleton') { this.poise(dt); this.feet(dt); }","this.ust(dt); this.root.rotation.y = this.yaw; this.face3(dt); if (this.name !== 'skeleton') { this.poise(dt); this.feet(dt); this.kolSalla(); }"),
("if (this.hw > .5 && !this.kneel && !(this.kn > .004)) { this.body.position.y *= this.hw === 1 ? 0 : .8;","if (this.hw > .5 && !this.kneel && !(this.kn > .004)) { this.body.position.multiplyScalar(this.hw === 1 ? 0 : .8); if (this.dn) this.dn[0] = this.dn[1] = 0;"),
("if (!env.ground || this.noFeet) { this.body.position.y *= .8; return; }","if (!env.ground || this.noFeet) { this.body.position.multiplyScalar(.8); return; }"),
("this.body.position.y = 0; this.root.updateMatrixWorld(true); const base = this.pos.y,","this.body.position.set(0, 0, 0); this.root.updateMatrixWorld(true); const base = this.pos.y,"),
("if (Math.abs(this.drop) < .004 && Math.abs(S.L.h) < .006 && Math.abs(S.R.h) < .006) return; this.body.position.y = this.drop * this.legW; this.root.updateMatrixWorld(true);","""
    /* bilek yerin altına inmez, ağırlık ayakların üstünde kalır */
    if (this.bil == null) { const sk = this.meshes.find((m) => m.isSkinnedMesh).skeleton, i = sk.bones.findIndex((b) => b.name === 'foot_L'); this.bil = -sk.boneInverses[i].elements[13]; const j = sk.bones.findIndex((b) => b.name === 'upperleg01_L'); this.kal = -sk.boneInverses[j].elements[13]; }
    const oy = this.root.scale.y, bil = this.bil * oy, B = this.bones, dn = this.dn ||= [0, 0], sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); let tx = 0, tz = 0;
    { B.upperleg01_L.getWorldPosition(_A); B.upperleg01_R.getWorldPosition(_B); const hx = (_A.x + _B.x) / 2, hy = (_A.y + _B.y) / 2 - base, hz = (_A.z + _B.z) / 2; B.spine01.getWorldPosition(_v); const wy = (q) => 1 / (1 + Math.pow(Math.max(0, q.y - base - bil) / .05, 2)), a = wy(S.L), b = wy(S.R), t = a + b, il = .045 * this.K * oy, fx = (S.L.x * a + S.R.x * b) / t + sy * il, fz = (S.L.z * a + S.R.z * b) / t + cy * il, ox = hx * .6 + _v.x * .4 - fx, oz = hz * .6 + _v.z * .4 - fz, l = Math.hypot(ox, oz), dik = Math.min(1, Math.max(0, (hy / (this.kal * oy) - .62) / .2)); if (l > .02) { const m = Math.min(.17 * this.K, l - .02) / l * dik * Math.min(1, t); tx = -ox * m; tz = -oz * m; } }
    { const k = 1 - Math.exp(-7 * dt); dn[0] += (tx - dn[0]) * k; dn[1] += (tz - dn[1]) * k; }
    const alt = Math.max(0, base + S.L.h + bil * .95 - S.L.y - S.L.h, base + S.R.h + bil * .95 - S.R.y - S.R.h);
    if (Math.abs(this.drop) < .004 && Math.abs(S.L.h) < .006 && Math.abs(S.R.h) < .006 && alt < .003 && Math.hypot(dn[0], dn[1]) < .003) return; this.body.position.set((cy * dn[0] - sy * dn[1]) / oy, this.drop * this.legW / oy, (sy * dn[0] + cy * dn[1]) / oy); this.root.updateMatrixWorld(true);"""),
("new V(q.x, q.y + q.h, q.z), this.legW, side);","new V(q.x, Math.max(q.y, base + bil * .95) + q.h, q.z), this.legW, side);"),
])
yama('savas.js',[("S.cd = .5; G.lock = 1; const t0 = L[0];","S.cd = .5; const dur = player.spd < .5; if (dur) G.lock = 1; const t0 = L[0];"),("boy.play('throw', 2.3, 14, { once: true, restart: true, at: .42 });","boy.ustOyna('throw', 2.3, .42);"),("after(.42, () => { G.lock = 0; G.turn = null; });\n}","after(.42, () => { if (dur) { G.lock = 0; G.turn = null; } });\n}")])
yama('yoldas.js',[("a.play('throw', 2.3, 14, { once: true, restart: true, at: .42 });","a.ustOyna('throw', 2.3, .42);")])
yama('fragman.js',[("boy.play('throw', 1.9, 14, { once: true, restart: true, at: .25, snap: true });","boy.play('idle', .4, 9, { snap: true }); boy.ustOyna('throw', 1.9, .25);")])
# ================= YENİ PARÇALAR (ek/) =================
import glob
for f in glob.glob(B+'ek/*.js'):shutil.copy(f,B+'js/')
yama('game.js',[
("if (G.net || G.hile) return; G.saved = {","if (G.net || G.hile || G.vaha) return; G.saved = {"),
("if (pl) { reNear(dt); movePlayer(dt);","if (pl) { reNear(dt); if (G.binek) H.binek(dt); else movePlayer(dt);"),
("- Math.max(0, -cam.pitch) * 1.6 + (bk - 1) * 2.7;","- Math.max(0, -cam.pitch) * 1.6 + (bk - 1) * 2.7 + (G.binek ? 1.9 : 0);"),
("pos.y + (under ? 1.12 : 1.16) * bk,","pos.y + (under ? 1.12 : 1.16) * bk + (G.binek ? .62 : 0),"),
("on = G.lamp && !G.lock && !G.ko","on = G.lamp && !boy.uz && !G.binek && !G.lock && !G.ko"),
("const f1 = boy.bones['finger3-1_R'], f2 = boy.bones['finger3-2_R'];","const el = boy.uz && !G.mesale ? '_L' : '_R', f1 = boy.bones['finger3-1' + el], f2 = boy.bones['finger3-2' + el];"),
("lampG.userData.gl.material.emissive.set(G.lampCol ? '#5fe070' : '#ff8a2a')","lampG.userData.gl.material.emissive.set(G.lampCol || '#ff8a2a')"),
])
yama('main.js',[
("const { G } = Gm, qs =","import { ekYukle, ekKur, ekKare, fotoAdim, ekDbg } from './ekler.js';\nconst { G } = Gm, qs ="),
("kumasDoku().catch(() => 0)]);","kumasDoku().catch(() => 0), ekYukle()]);"),
("yoldas.log = (a, t, r) =>","ekKur(); yoldas.log = (a, t, r) =>"),
("upYoldas(dt); upKod(dt); }","upYoldas(dt); upKod(dt); ekKare(dt); }"),
("function resetAll() {","Object.assign(Gm.H, { ekBasla: async () => { await kilit(); menuBitir(); Gm.clearTimers(); Gm.boy.show(true); ui.screen(''); resetAll(); }, ekGo: () => { go(); }, ekMenu: () => menu() });\nfunction resetAll() { Gm.H.ekSifirla?.();"),
("sayi: (n) => { hizliTus(n) || sayiTus(n); }","sayi: (n) => { hizliTus(n) || Gm.H.silahSec?.(n) || sayiTus(n); }"),
("export function advance(dt) {","export function advance(dt) { if (G.mode === 'foto') { readInput({}); fotoAdim(dt); ui.update(dt); return; }"),
("window.__g = {","window.__g = { ek: ekDbg,"),
])
yama("ui.js",[("'net', 'yz']) cls($(s), 'on', s === id)","'net', 'yz', 'isim', 'dolap']) $(s) && cls($(s), 'on', s === id)"),("if (pad1(g, 0)) h.act();","if (pad1(g, 0)) h.act?.();")])
yama('gece.js',[
("this.route = route; this.hp = 1;","this.route = route; this.yeni = 1; this.tur = ''; this.hp = 1;"),
("this.sp = damp(this.sp, want * zr().hiz, 3, dt);","want = H.turHiz?.(this, want, d, dt) ?? want; this.sp = damp(this.sp, want * zr().hiz, 3, dt);"),
("smash() { this.st = 'melt';","smash() { this.st = 'melt'; H.dagil?.(this);"),
("(d < 2.4 || G.stage === 5) && !hid","(d < 2.4 || G.stage === 5 || G.stage === 7) && !hid"),
])
yama('savas.js',[
("export function fire() {\n","export function fire() {\n  if (H.silahAt?.()) return;\n"),
("export function kill(w) {","/** ek silahların mermisi */\nexport function ozelAt(s, vv, g, o = {}) { const q = shots.find((e) => !e.on); if (!q) return null; q.on = 1; q.gor = q.yz = 0; q.life = 3.5; q.p.copy(s); q.v.copy(vv); q.g = g; q.hot = !!o.hot; q.r = o.r || 2.7; q.boss = o.boss ? 1 : 0; q.dmg = o.dmg || 0; q.com = o.com || 0; return q; }\nexport function kill(w, q) { if (H.vurus?.(w, q)) return;"),
("hyp(w.a.pos.x - q.p.x, w.a.pos.z - q.p.z) < q.r) kill(w); }","hyp(w.a.pos.x - q.p.x, w.a.pos.z - q.p.z) < q.r) kill(w, q); }"),
("if (q.hot) impact(q); else { q.on = 0; kill(w); }","if (q.hot) impact(q); else { q.on = 0; kill(w, q); }"),
("for (const w of night.L) if (w.st !== 'off' && w.st !== 'melt' && w.st !== 'up' && hyp(q.p.x - w.a.pos.x","if (H.ekVur?.(q)) { if (q.hot) boom(q.p, q.r); q.on = 0; break; } for (const w of night.L) if (w.st !== 'off' && w.st !== 'melt' && w.st !== 'up' && hyp(q.p.x - w.a.pos.x"),
("(q.hot ? .11 : .07) : 0)); });","q.com ? 0 : (q.hot ? .11 : .07) : 0)); if (!q.on) { q.dmg = q.com = 0; } }); H.comlekCiz?.(shots);"),
("if (G.net) L.push(...H.netHedef()); return L;","if (G.net) L.push(...H.netHedef()); H.ekHedef?.(L); return L;"),
("(G.stage >= 2 && G.stage < 6 || G.net) &&","(G.stage >= 2 && G.stage < 6 || G.stage === 7 || G.net) &&"),
("(G.net ||S.lv ||","(G.net || G.stage === 7 || H.silahAd?.() || S.lv ||"),
("$('lvt').textContent = S.lv ?","$('lvt').textContent = H.silahAd?.() ? H.silahAd() : S.lv ?"),
(": nav.free(x, z)) q = [x, z];",": G.stage === 7 ? H.vahaYer(x, z) : nav.free(x, z)) q = [x, z];"),
])
yama('tilki.js',[
("else if (G.stage === 4.5) { [tx, tz, want, look] = H.deepFox(d); }","else if (G.stage === 4.5) { [tx, tz, want, look] = H.deepFox(d); } else if ((H.tk = H.tilki2?.(d, dt))) { [tx, tz, want, look] = H.tk; }"),
])
yama('core.js',[("Object.assign(Q, KD[l]);","l = Math.min(3, l); Object.assign(Q, KD[l]);"),("uWind: { value: 1 },","uWind: { value: 1 }, uRuz: { value: new THREE.Vector3() },")])
yama('world.js',[("export function groundH(x, z) {","export function groundH(x, z) { if (x < -700 && W.vahaH) return W.vahaH(x, z);")])
yama('rehber.js',[("if (G.fight) return G.stage === 5","if (G.stage === 7) return H.vahaGec?.() || ''; if (G.fight) return G.stage === 5"),("H.skip3(true); else if","H.skip3(true); else if (G.stage === 7) H.vahaGec(true); else if"),("if (s === 3) return pos.y","if (s === 7) return H.vahaHedef?.(); if (s === 3) return pos.y")])
yama('gorev.js',[("on: () => fox.on && G.still > 1.2 &&","on: () => false && fox.on &&")])
yama('esya.js',[("/** W: dünya. Kayıtlı ağaçları kurar */","E.govde = govde;\n/** W: dünya. Kayıtlı ağaçları kurar */")])
t=open(B+'js/audio.js').read()
if os.path.exists(B+'ek/en.json'):
    EN2=json.load(open(B+'ek/en.json'));e=open(B+'js/en.js').read();i=e.index('"Arkadaşa yaz":');e=e[:i]+''.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False)+',\n' for k,v in EN2.items() if '\n'+json.dumps(k,ensure_ascii=False)+':' not in e)+e[i:];open(B+'js/en.js','w').write(e)
if os.path.exists(B+'ek/kalip.json'):
    e=open(B+'js/en.js').read();k='export const KALIP = [';assert k in e;open(B+'js/en.js','w').write(e.replace(k,k+''.join(json.dumps(q,ensure_ascii=False)+',\n' for q in json.load(open(B+'ek/kalip.json')))))
yama('ui.js',[(" ipucu · Esc duraklat`"," ipucu · Esc duraklat · Boşluk yana kaç · 1-4 silah · K fotoğraf`")])
yama('secenek.js',[("[3, 'Ultra'], [2, 'Yüksek'], [1, 'Orta'], [0, 'Hızlı']]","[4, 'Sinema'], [3, 'Ultra'], [2, 'Yüksek'], [1, 'Orta'], [0, 'Hızlı']]"),("Bütün görüntüyü tek seferde ayarlar. Yağmur, iskelet ve ışık sayısı oyunu bir sonraki açışında değişir.","Sinema: 4K kaplamalar ve en ince gölgeler. Çok güçlü ekran kartı ister.")])
yama('geo.js',[("c.width = w; c.height = h; draw(c.getContext('2d'), w, h);","const kt = Math.max(w, h) <= 256 ? 3 : Math.max(w, h) <= 512 ? 2 : 1; c.width = w * kt; c.height = h * kt; { const x = c.getContext('2d'); x.scale(kt, kt); draw(x, w, h); }")])
yama('game.js',[("if (G.fight) A.music(G.stage === 5 ? 'dev' : 'chase', .85, .5);","if (H.yilanVar?.()) A.music('yilan', 1, .5); else if (G.fight) A.music(G.stage === 5 ? 'dev' : 'chase', .85, .5);")])
h=open(B+'index.html').read();k='<p><strong>Müzik ve sesler</strong> bu oyun için bestelendi;';assert h.count(k)==1;h=h.replace(k,'<p><strong>Kum Yılanı dövüşünün müziği:</strong> Charmer’s Asylum, dmassaiii</p><p><strong>Diğer müzik ve sesler</strong> bu oyun için bestelendi;');open(B+'index.html','w').write(h)
