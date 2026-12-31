// Geometri kurucu, materyaller ve çarpışma
import * as THREE from '../vendor/three.module.js';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';
import { P, U, Q } from './core.js';
import { duvarGeo, kutuGeo } from './yapi.js';
import { birak } from './duzen.js';

export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const V = THREE.Vector3;
export const T = {};               // dokular
export const M = {};               // materyaller

/* ---------- dokular ---------- */
export const TEL = matchMedia('(pointer:coarse)').matches;
/** telefonda model dokularını küçült: bir karakter resmi 22 MB yerine 1,4 MB tutar */
export function kucult(texs) { if (!TEL) return; const b = Q.level < 1 ? 512 : 1024, S = new Map(); for (const t of texs) { const m = t?.image; if (!m || S.has(t.source)) continue; S.set(t.source, 1); const w = m.width, h = m.height, k = b / Math.max(w, h); if (!(k < 1)) continue; const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, c.width, c.height); t.source.data = c; t.needsUpdate = true; m.close?.(); } }
/* Paket: üç resim (renk, yüz yönü, yükseklik/kuytu/pürüz) iki dokuya iner. Renk dokusu: rgb + pürüz. İkinci doku: yön x, yön y, yükseklik, kuytu.
   Kart her noktada üç yerine iki kez okur; bellekte de üçte bir yer açılır */
const PAKET = []; let pkc = null;
function piksel(im, b) { pkc ||= document.createElement('canvas'); pkc.width = pkc.height = b; const x = pkc.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, b, b); return x.getImageData(0, 0, b, b).data; }
function veriDoku(d, b, srgb) { const t = new THREE.DataTexture(d, b, b); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = [1, 2, 4, 8][Q.level]; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; PAKET.push(t); return t; }
function paketle(n, ren, yon, yuk, b) { const C = piksel(ren, b), N = piksel(yon, b), H = piksel(yuk, b), A = new Uint8Array(b * b * 4), B = new Uint8Array(b * b * 4); for (let y = 0; y < b; y++) { let s = y * b * 4, o = (b - 1 - y) * b * 4; for (let x = 0; x < b; x++, s += 4, o += 4) { A[o] = C[s]; A[o + 1] = C[s + 1]; A[o + 2] = C[s + 2]; A[o + 3] = H[s + 2]; B[o] = N[s]; B[o + 1] = N[s + 1]; B[o + 2] = H[s]; B[o + 3] = H[s + 1]; } } T[n] = veriDoku(A, b, 1); T[n + '_n'] = veriDoku(B, b, 0); }
/** karta yüklendikten sonra işlemcideki kopyayı bırak */
export function bosalt() { for (const t of PAKET) { const s = t.source; if (s.data) s.data = { width: s.data.width, height: s.data.height, data: null }; } PAKET.length = 0; }
export function loadTextures(onStep) {
  const L = new THREE.ImageLoader(), P3 = ['plaster', 'worn', 'stone', 'rubble', 'block', 'sand', 'pave', 'wood', 'planks', 'gate', 'rock', 'floor', 'palm', 'sur'], ana = /^(plaster|worn|stone|rubble|sand|pave|sur)$/, iki = Q.level > 2 && !TEL, ince = new Set(['sand', 'pave', 'plaster', 'worn', 'stone', 'rubble', 'sur', 'block']);
  /* telefonda takımlar ikişer ikişer açılır: hepsi birden bellekte durmaz */ const sira = [Promise.resolve(), Promise.resolve()]; let no = 0; const tek = (f) => { if (!TEL) return f(); const i = no++ % 2; return sira[i] = sira[i].then(f); }, al = async (u) => { const im = await L.loadAsync(`assets/tex/${u}.webp`); await im.decode?.().catch(() => 0); onStep(); return im; };
  const duz = async (n, srgb) => { const im = await al(n), t = new THREE.Texture(im); if (Q.level < 1 || TEL) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 512, 512); t.image = c; } t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = [1, 2, 4, 8][Q.level]; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; T[n] = t; };
  return Promise.all([...P3.map((n) => tek(async () => { const b2 = iki && ince.has(n), [r, y, h] = await Promise.all([al(n + (b2 ? '_2k' : '')), al(n + (b2 ? '_n2k' : '_n')), al(n + '_h')]); paketle(n, r, y, h, Q.level < 1 || (TEL && !ana.test(n)) ? 512 : b2 ? 2048 : 1024); await new Promise((f) => setTimeout(f, 0)); })), tek(() => duz('reed', 1)), tek(() => duz('reed_n')), tek(() => duz('ripple_n'))]);
}
export function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function noiseTex() { // 4 kanallı, döşenebilir gradyan gürültüsü (kafes izi bırakmaz)
  const n = 512, d = new Uint8Array(n * n * 4), r = rng(5);
  { /* 4. kanal: ince tane (14, 37, 84 göz) */ const a = new Float32Array(n * n), r = rng(91); for (const [f, k] of [[14, .34], [37, .36], [84, .30]]) { const g = new Float32Array(f * f); for (let i = 0; i < f * f; i++) g[i] = r(); for (let y = 0; y < n; y++) { const v = y / n * f, j = v | 0, t = v - j, s = t * t * (3 - 2 * t), j0 = j * f, j1 = (j + 1) % f * f; for (let x = 0; x < n; x++) { const u = x / n * f, i = u | 0, q = u - i, w = q * q * (3 - 2 * q), i1 = (i + 1) % f, A = g[j0 + i], B = g[j0 + i1], C = g[j1 + i], D = g[j1 + i1], p = A + (B - A) * w; a[y * n + x] += k * (p + (C + (D - C) * w - p) * s); } } } for (let i = 0; i < n * n; i++) d[i * 4 + 3] = a[i] * 255; }
  for (let c = 0; c < 3; c++) {
    const a = new Float32Array(n * n); let amp = 1;
    for (let f = c & 1 ? 7 : 4; f <= 120; f = f * 2 + (f & 1 ? 0 : 1)) { const gx = new Float32Array(f * f), gy = new Float32Array(f * f); for (let i = 0; i < f * f; i++) { const t = r() * 6.2832; gx[i] = Math.cos(t); gy[i] = Math.sin(t); }
      const X = [], F1 = new Float32Array(n), S = new Float32Array(n); for (let x = 0; x < n; x++) { const u = x / n * f; X.push(u | 0); F1[x] = u - (u | 0); S[x] = F1[x] ** 3 * (F1[x] * (F1[x] * 6 - 15) + 10); }
      for (let y = 0; y < n; y++) { const j = X[y] * f, j1 = (X[y] + 1) % f * f, v = F1[y], sv = S[y]; for (let x = 0; x < n; x++) { const i = X[x], i1 = (i + 1) % f, u = F1[x], su = S[x]; const A = gx[j + i] * u + gy[j + i] * v, B2 = gx[j + i1] * (u - 1) + gy[j + i1] * v, C = gx[j1 + i] * u + gy[j1 + i] * (v - 1), D = gx[j1 + i1] * (u - 1) + gy[j1 + i1] * (v - 1); const p = A + (B2 - A) * su, q = C + (D - C) * su; a[y * n + x] += amp * (p + (q - p) * sv); } } amp *= .58; }
    const s = Float32Array.from(a).sort(), lo = s[n * n * .004 | 0], hi = s[n * n * .996 | 0]; for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.max(0, Math.min(255, (a[i] - lo) / (hi - lo) * 255));
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
}

/* ---------- materyaller ---------- */
const WP = 'vec3 wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;';
/* Yükseklik haritasıyla gerçek derinlik (parallax), pürüz ve çukur gölgesi. HQ: kalite düzeyi */
const HQ = () => `#define HQ ${Q.level}\n#define PS ${Q.level > 2 ? 14 : 8}\n#define PD ${Q.level > 2 ? '16.' : '8.'}\n#define PX ${Q.level > 2 ? '4194304.' : '1048576.'}\n`; export { HQ };
/** ince tane: gürültü dokusunun 4. kanalı, eğik döşeli */
export const TANE = 'float grain(vec2 p){return texture2D(tN,mat2(.83,.56,-.56,.83)*p*2.43).a;}';
function blendWall(a, b, o) { // sıva + altından çıkan taş
  const m = new THREE.MeshStandardMaterial({ map: T[a], normalMap: T[a + '_n'], vertexColors: true, roughness: .93, side: o.side || THREE.FrontSide });
  m.normalScale.set(o.ns || 1.1, o.ns || 1.1); m.envMapIntensity = o.env ?? 1;
  return P(m, (s) => {
    Object.assign(s.uniforms, { tS: { value: T[b] }, nS: { value: T[b + '_n'] }, tN: { value: T.noise }, uPeel: { value: o.peel }, uSa: { value: o.sa }, uSb: { value: o.sb }, uDust: { value: new THREE.Color(o.dust || '#b98a5c') }, uDusty: { value: o.dusty ?? 1 } });
    s.fragmentShader = HQ() + s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tS,nS,tN;uniform float uPeel,uSa,uSb,uDusty,uWet;uniform vec3 uDust;float gE,gR,gN;vec2 gU,gM;${TANE}
        #if HQ>2
        #define TX(t,s) textureGrad(t,w*(s),gX*(s),gY*(s))
        #else
        #define TX(t,s) texture2D(t,w*(s))
        #endif`)
      .replace('#include <map_fragment>', `${WP}
        vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix); float vd=length(vViewPosition); gN=smoothstep(6.5,1.2,vd);
        vec2 w=vMapUv,gX=dFdx(w),gY=dFdy(w); vec4 n1=texture2D(tN,w*.031+.13),n2=texture2D(tN,w*.13+.4),n3=texture2D(tN,w*.61);
        float m0=n1.r*.62+n2.g*.30+n3.b*.16; float hb=exp(-max(wp.y,0.)*1.1)*.13; float th=uPeel-hb; gE=smoothstep(th+.012,th-.012,m0);
        #if HQ>1
        if(vd<PD){ vec3 V=normalize(cameraPosition-wp); bool up=abs(wN.y)>.72; vec3 Tg=up?vec3(1.,0.,0.):normalize(vec3(wN.z,0.,-wN.x)),Bt=up?vec3(0.,0.,1.):vec3(0.,1.,0.);
          vec3 vt=vec3(dot(V,Tg),dot(V,Bt),max(abs(dot(V,wN)),.22)); float D=mix(.022,.062,gE)*smoothstep(PD,PD*.46,vd); const float dl=1./float(PS); vec2 st=-vt.xy/vt.z*D*dl,p=w; float lh=1.,hh=0.,ph=0.,sc=gE>.5?uSb:uSa,lod=.5*log2(max(max(dot(gX,gX),dot(gY,gY))*sc*sc*PX,1.)); bool ic=gE>.5;
          #if HQ>2
          for(int i=0;i<=PS;i++){ hh=ic?textureLod(nS,p*sc,lod).b:textureLod(normalMap,p*sc,lod).b; if(hh>=lh)break; ph=hh; p+=st; lh-=dl; }
          float a1=hh-lh,b1=lh+dl-ph; w=p-st*clamp(a1/max(a1+b1,1e-3),0.,1.);
          #else
          st*=float(PS)*.8; for(int i=0;i<3;i++){ hh=ic?textureLod(nS,p*sc,lod+.6).b:textureLod(normalMap,p*sc,lod+.6).b; p=w+st*(1.-hh); } w=p;
          #endif
        }
        #endif
        /* renk+pürüz ve yön+yükseklik+kuytu: katman başına iki okuma */
        gU=w; vec4 CA=vec4(0.,0.,0.,.9),CB=CA,YA=vec4(.5,.5,.5,1.),YB=YA;
        #if HQ>2
        if(gE<.997)
        #endif
        { CA=TX(map,uSa); YA=TX(normalMap,uSa); }
        #if HQ>2
        if(gE>.003)
        #endif
        { CB=TX(tS,uSb); YB=TX(nS,uSb); }
        gM=mix(YA.xy,YB.xy,gE)*2.-1.; vec3 A=CA.rgb*(.86+.28*n2.r)*mix(1.,YA.a,.7),B=CB.rgb*(.84+.3*n1.g)*mix(1.,YB.a*YB.a,.85)*(.80+.28*YB.b);
        float ln=1.-smoothstep(0.,.045,abs(m0-th)); vec3 K=mix(A,B*.86,gE); K*=1.-ln*(gE>.5?.42:.10);
        #if HQ>0
        if(gN>0.){ K*=1.+(grain(w*.8)-.5)*.46*gN; }
        #endif
        float st0=texture2D(tN,vec2(w.x*.41,w.y*.021)).b; K*=1.-.34*smoothstep(.52,.86,st0)*(1.-gE*.5);
        float sb=smoothstep(.62,-.05,wp.y+(n2.g-.5)*.9)*uDusty*step(-1.,wp.y); K=mix(K,uDust*(.42+.3*n3.r),sb*.75); float up2=smoothstep(.55,.95,wN.y)*uDusty*step(-1.,wp.y); K=mix(K,uDust*(.55+.35*n3.r),up2*.55*smoothstep(.35,.62,n2.b+.12));
        gR=clamp(mix(CA.a,CB.a,gE)*1.02,.35,1.); if(uWet>0.){ float dr=smoothstep(.30,.72,texture2D(tN,vec2(w.x*.23,w.y*.035)).g+.15*wN.y); K*=mix(1.,.62,uWet*(.55+.45*dr)); gR=mix(gR,mix(.60,.34,dr),uWet*.85); } diffuseColor.rgb*=K;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', `vec2 e2=vec2(0.);
        #if HQ>0
        if(vd<14.){ float q0=texture2D(tN,vNormalMapUv*.61).b; e2=vec2(texture2D(tN,vNormalMapUv*.61+vec2(.014,0.)).b-q0,texture2D(tN,vNormalMapUv*.61+vec2(0.,.014)).b-q0)*1.8*smoothstep(14.,8.,vd); }
        #endif
        #if HQ>1
        if(gN>0.) { float g0=texture2D(tN,gU*2.9).g; gM-=vec2(texture2D(tN,gU*2.9+vec2(.006,0.)).g-g0,texture2D(tN,gU*2.9+vec2(0.,.006)).g-g0)*2.*gN; }
        #endif
        vec3 mapN=vec3(gM*normalScale-e2,sqrt(clamp(1.-dot(gM,gM),.04,1.))); normal=normalize(tbn*mapN);`);
  }, 'wall');
}
function simple(t, sc, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T[t], normalMap: T[t + '_n'], vertexColors: true, roughness: o.r ?? .85, metalness: o.m ?? 0, side: o.side || THREE.FrontSide }); m.normalScale.set(o.ns || 1, o.ns || 1); const hh = t !== 'reed';
  return P(m, (s) => { s.uniforms.uSc = { value: sc }; s.uniforms.tN = { value: T.noise }; s.fragmentShader = HQ() + s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSc;uniform sampler2D tN;float gR;').replace('#include <map_fragment>', `vec4 C0=texture2D(map,vMapUv*uSc),Y0=texture2D(normalMap,vMapUv*uSc); diffuseColor.rgb*=C0.rgb*(.8+.4*texture2D(tN,vMapUv*.17).g); gR=roughness; float vd=length(vViewPosition); if(vd<6.){ float g1=texture2D(tN,vMapUv*7.3).b*.5+texture2D(tN,vMapUv*17.).r*.5; diffuseColor.rgb*=1.+(g1-.5)*.30*smoothstep(6.,1.,vd); }` + (hh ? 'diffuseColor.rgb*=mix(1.,Y0.a,.85)*(.86+.2*Y0.b); gR=clamp(roughness*(.55+.5*C0.a),.2,1.);' : '')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <normal_fragment_maps>', 'vec2 y0=Y0.xy*2.-1.; normal=normalize(tbn*vec3(y0*normalScale,sqrt(clamp(1.-dot(y0,y0),.04,1.))));'); }, 'simple' + (hh ? 1 : 0));
}
export function flat(col, r = .8, m = 0, o = {}) { return P(new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m, ...o })); }
const windV = `float wq=uv.y*(1.-uv.y)*4.; `;
export function clothMat(tex, o = {}) { // rüzgârda dalgalanan, ışık geçiren kumaş
  const m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .95, vertexColors: false, ...o.mat });
  return P(m, (s) => {
    s.uniforms.uAmp = { value: o.amp ?? .12 }; s.uniforms.uHang = { value: o.hang ? 1 : 0 }; s.uniforms.uTr = { value: o.tr ?? .38 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uWind,uAmp,uHang;').replace('#include <begin_vertex>', `vec3 transformed=position; {vec3 q=(modelMatrix*vec4(position,1.)).xyz; float k=uHang>.5?1.-uv.y:sin(uv.x*3.1416)*sin(uv.y*3.1416); float w=sin(uTime*2.1+q.x*1.7+q.z*1.3+q.y)*.6+sin(uTime*3.7+q.x*2.9-q.z*2.1)*.4; transformed+=normal*w*uAmp*k*uWind; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunCol;uniform float uTr;').replace('#include <emissivemap_fragment>', 'vec3 sv=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*uTr*max(dot(-normal,sv),0.)*.30;');
  }, 'cloth');
}
export function makeMaterials() {
  T.noise = noiseTex();
  M.adobe = blendWall('plaster', 'stone', { peel: .50, sa: .42, sb: .40 });
  M.white = blendWall('worn', 'rubble', { peel: .52, sa: .30, sb: .52, ns: 1.3 });
  M.ruin = blendWall('stone', 'rubble', { peel: .44, sa: .40, sb: .5 });
  M.block = blendWall('block', 'stone', { peel: .40, sa: .36, sb: .4, ns: 1.4 });
  M.sur = blendWall('sur', 'rubble', { peel: .37, sa: .333, sb: .5, ns: 1.35 });
  M.crypt = blendWall('rock', 'stone', { peel: .43, sa: .42, sb: .42, dusty: .0, ns: 1.25 }); M.crypt.side = THREE.DoubleSide;
  M.cryptF = simple('floor', .42, { r: .78 });
  M.wood = simple('wood', .7, { r: .82 }); M.planks = simple('planks', .7, { r: .85 }); M.gate = simple('gate', 1, { r: .7 });
  M.palm = simple('palm', 1, { r: .95 }); M.reed = simple('reed', .8, { r: 1, side: THREE.DoubleSide });
  for (const k of ['adobe', 'white', 'ruin', 'block', 'crypt', 'sur']) M[k].userData.soft = .55; Object.assign(M.adobe.userData, { dalga: 1, pah: .065 }); Object.assign(M.white.userData, { dalga: .75, pah: .05 }); Object.assign(M.ruin.userData, { dalga: 1.25, pah: .075 }); Object.assign(M.block.userData, { dalga: .34, pah: .04 }); Object.assign(M.sur.userData, { dalga: .42, pah: .05 }); for (const k of ['wood', 'planks', 'gate']) M[k].userData.pah = .012;for (const k of ['wood', 'planks', 'gate', 'palm', 'cryptF']) M[k].userData.soft = .5;
  for (const k of ['wood', 'planks', 'gate']) M[k].userData.far = 120; M.dark = P(new THREE.MeshStandardMaterial({ color: '#0b0806', roughness: 1 }));
  M.clay = simple('plaster', 1.3, { r: .72, ns: .7 }); M.iron = flat('#2b2622', .55, .8); M.brass = flat('#a87a33', .38, .9); M.bone = flat('#c9b592', .8);
  // kafes (maşrabiye) – alfa dokulu
  const lat = canvasTex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; const s = w / 8; g.lineWidth = s * .2; for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) { const X = x * s, Y = y * s; g.beginPath(); g.arc(X, Y, s * .25, 0, 7); g.fill(); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s, Y); g.moveTo(X, Y); g.lineTo(X, Y + s); g.stroke(); g.beginPath(); g.arc(X + s / 2, Y + s / 2, s * .16, 0, 7); g.fill(); g.lineWidth = s * .11; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s, Y + s); g.moveTo(X + s, Y); g.lineTo(X, Y + s); g.stroke(); g.lineWidth = s * .2; } }, false);
  M.lattice = P(new THREE.MeshStandardMaterial({ color: '#4a2f1c', roughness: .8, alphaMap: lat, alphaTest: .45, side: THREE.DoubleSide }));
  M.lattice.userData.far = 85; M.iron.userData.far = 45; M.dark.userData.far = 170; M.brass.userData.far = 400; for (const [k, n] of [['dark', 80], ['lattice', 52], ['planks', 48], ['iron', 52], ['cryptF', 80], ['gate', 80], ['brass', 90], ['bone', 80], ['clay', 60], ['wood', 52], ['reed', 60], ['ruin', 60], ['block', 34], ['sur', 40]]) M[k].userData.ch = n; M.adobe.userData.ch = M.white.userData.ch = 36;
  // kumaş ve kilimler
  const stripes = (a, b, c) => canvasTex(256, 256, (g, w) => { const R = rng(a.length + b.charCodeAt(2)); const C = [a, b, a, c, a, b]; let x = 0, i = 0; while (x < w) { const k = 10 + R() * 34; g.fillStyle = C[i++ % 6]; g.fillRect(x, 0, k + 1, w); x += k; } for (let y = 0; y < w; y += 2) { g.fillStyle = `rgba(0,0,0,${.05 + R() * .08})`; g.fillRect(0, y, w, 1); } for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(90,60,30,${R() * .12})`; g.beginPath(); g.ellipse(R() * w, R() * w, 10 + R() * 40, 6 + R() * 26, R() * 3, 0, 7); g.fill(); } });
  M.cloth = [stripes('#a8452a', '#d9b98a', '#5c2a1c'), stripes('#c9a46c', '#8a5a34', '#e2cda4'), stripes('#2f4a63', '#c9b38c', '#1e2f44'), stripes('#b5762a', '#7a2f1e', '#dcb878')].map((t) => clothMat(t));
  const kilim = (p) => canvasTex(256, 384, (g, w, h) => { const R = rng(p.length * 7 + p[1].charCodeAt(3)); g.fillStyle = p[0]; g.fillRect(0, 0, w, h); const bands = 9, bh = h / bands; for (let b = 0; b < bands; b++) { const c1 = p[1 + b % 3], c2 = p[1 + (b + 1) % 3], n = 4 + (b % 3) * 2, s = w / n; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { g.fillStyle = [c1, c2, p[0], c1][k]; const q = 1 - k * .25, cx = (i + .5) * s, cy = (b + .5) * bh; g.beginPath(); const st = 5; for (let a = 0; a <= st; a++) { g.lineTo(cx - s * .5 * q + a / st * s * .5 * q, cy - Math.floor(a) / st * bh * .5 * q); } for (let a = 0; a <= st; a++) g.lineTo(cx + a / st * s * .5 * q, cy - (st - a) / st * bh * .5 * q); for (let a = 0; a <= st; a++) g.lineTo(cx + s * .5 * q - a / st * s * .5 * q, cy + a / st * bh * .5 * q); for (let a = 0; a <= st; a++) g.lineTo(cx - a / st * s * .5 * q, cy + (st - a) / st * bh * .5 * q); g.fill(); } g.fillStyle = p[3]; g.fillRect(0, b * bh - 2, w, 4); } for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(0,0,0,${.06 + R() * .1})`; g.fillRect(0, y, w, 1); } });
  M.kilim = [['#6e1f16', '#d8b277', '#1f2c40', '#b5562a'], ['#1d2b3c', '#b8492c', '#d9bd8b', '#7c5a24'], ['#83461c', '#e0c48e', '#4a1712', '#2c3a2c']].map((p) => clothMat(kilim(p), { hang: 1, amp: .05, tr: .12 }));
  for (const m of [...M.cloth, ...M.kilim]) Object.assign(m.userData, { ch: 66, far: 130 });
  // palmiye yaprağı
  const leaf = canvasTex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const R = rng(4); for (let y = 6; y < h; y += 5) { const t = y / h, L = w * .5 * Math.sin(Math.min(1, t * 1.25 + .06) * Math.PI) ** .6; for (const s of [-1, 1]) { g.strokeStyle = `rgb(${95 + R() * 60},${100 + R() * 45},${45 + R() * 25})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * L * .5, y - 12, w / 2 + s * L * (.8 + R() * .2), y - 34); g.stroke(); } } g.strokeStyle = '#8a7a48'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 8); g.stroke(); });
  M.leaf = clothMat(leaf, { amp: .10, tr: .5, hang: 0, mat: { alphaTest: .35 } });
  M.flame = P(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, tN: { value: T.noise } },
    vertexShader: `varying vec2 vUv;varying float vS;void main(){vUv=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);
      #ifdef USE_INSTANCING
      c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      #endif
      float sz=1.;
      #ifdef USE_INSTANCING
      sz=length(instanceMatrix[1].xyz);
      #endif
      vS=fract(c.x*3.7+c.z*1.9); vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); r=normalize(vec3(r.x,0.,r.z)); vec3 p=c.xyz+r*position.x*sz+vec3(0.,position.y*sz,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 vUv;varying float vS;uniform float uTime;uniform sampler2D tN;void main(){vec2 u=vUv; float n=texture2D(tN,vec2(u.x*.35+vS,u.y*.3-uTime*.55+vS*7.)).g-.5; float n2=texture2D(tN,vec2(u.x*.8+vS*3.,u.y*.5-uTime*.9)).b-.5; float x=(u.x-.5)*2.+(n*.9+n2*.5)*u.y; float w=.62*pow(1.-u.y,.75)*smoothstep(0.,.16,u.y+.06); float d=1.-smoothstep(w*.25,w,abs(x)); float core=1.-smoothstep(0.,w*.6,abs(x)); vec3 c=mix(vec3(1.5,.32,.04),vec3(2.6,1.45,.42),core*(1.-u.y*.7)); gl_FragColor=vec4(c*d*1.9,d);}` }), null, 'flame');
}

/* ---------- kurucu ---------- */
const _w = new THREE.Color(1, 1, 1), _v = new V(), _n = new V(), _c = new THREE.Color(), _m3 = new THREE.Matrix3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V();
export function mtx(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) { return new THREE.Matrix4().compose(new V(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), new V(sx, sy, sz)).clone(); }
/** yüzey yüzey döşeme: her üçgen kendi yönünden kaplanır */
function yuzUv(g) { const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i += 3) { const x1 = p.getX(i + 1) - p.getX(i), y1 = p.getY(i + 1) - p.getY(i), z1 = p.getZ(i + 1) - p.getZ(i), x2 = p.getX(i + 2) - p.getX(i), y2 = p.getY(i + 2) - p.getY(i), z2 = p.getZ(i + 2) - p.getZ(i); let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = Math.hypot(nx, ny, nz) || 1; ny /= l; const yat = Math.abs(ny) > .72, h = Math.hypot(nx, nz) || 1; for (let k = i; k < i + 3; k++) if (yat) { uv[k * 2] = p.getX(k); uv[k * 2 + 1] = p.getZ(k); } else { uv[k * 2] = (p.getX(k) * nz - p.getZ(k) * nx) / h; uv[k * 2 + 1] = p.getY(k); } } q.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return q; }
/** güçlü ekran kartında ince işçilik */
export const GUZEL = () => Q.level > 1 && !TEL;
/** tek parçayı dünyaya yerleştir: kaplama yeri, renk, 16 bit yüz yönü */
function hazirla(mat, geo, m, color, proj, ao, raw, guz) {
    let g = geo.index && !guz ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); if (guz && (proj === 2 || (proj && g.index && geo.type !== 'CylinderGeometry' && geo.type !== 'SphereGeometry'))) { g = yuzUv(g); proj = false; }
    const p = g.attributes.position, n = g.attributes.normal, N = p.count, uv = new Float32Array(N * 2), c = new Float32Array(N * 3); _c.set(color); if (mat.userData.soft && !raw) _c.lerp(_w, mat.userData.soft); if (mat.userData.gain) _c.multiplyScalar(mat.userData.gain);
    { const q = geo.parameters, ga = g.attributes.uv; if (geo.type === 'CylinderGeometry') { proj = false; const C = 6.283 * Math.max(q.radiusTop, q.radiusBottom), nn = (geo.index && !guz ? geo.toNonIndexed() : geo).attributes.normal; for (let i = 0; i < ga.count; i++) { const cap = !q.openEnded && Math.abs(nn.getY(i)) > .98; ga.setXY(i, ga.getX(i) * (cap ? 2 * q.radiusTop : C), ga.getY(i) * (cap ? 2 * q.radiusTop : q.height)); } } else if (geo.type === 'SphereGeometry') { proj = false; for (let i = 0; i < ga.count; i++) ga.setXY(i, ga.getX(i) * 6.283 * q.radius, ga.getY(i) * 3.14 * q.radius); } }
    const ou = g.attributes.uv; let cx = 0, cz = 0, cy = 0;
    for (let i = 0; i < N; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i); cx += x; cz += z; cy += y;
      if (proj) { if (Math.abs(ny) > .72) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else { const l = Math.hypot(nx, nz) || 1; uv[i * 2] = (x * nz - z * nx) / l; uv[i * 2 + 1] = y; } } else if (ou) { uv[i * 2] = ou.getX(i); uv[i * 2 + 1] = ou.getY(i); }
      const k = ao ? ao(x, y, z, nx, ny, nz) : 1; c[i * 3] = _c.r * k; c[i * 3 + 1] = _c.g * k; c[i * 3 + 2] = _c.b * k;
    }
    const o = new THREE.BufferGeometry(), n8 = new Int16Array(N * 4), c8 = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { n8[i * 4] = n.getX(i) * 32767; n8[i * 4 + 1] = n.getY(i) * 32767; n8[i * 4 + 2] = n.getZ(i) * 32767; for (let q = 0; q < 3; q++) c8[i * 4 + q] = Math.max(0, Math.min(255, c[i * 3 + q] * 255 + .5)); c8[i * 4 + 3] = 255; } o.setAttribute('position', p); o.setAttribute('normal', new THREE.BufferAttribute(n8, 4, true)); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setAttribute('color', new THREE.BufferAttribute(c8, 4, true)); if (g.index) o.setIndex(g.index);
    o._m = [cx / N, cy / N, cz / N]; return o;
}
const INCE = /^(Plane|Circle|Ring|Shape)Geometry$/;
export class Builder {
  /** G: gölge kopyası toplayıcısı (yalnız durgun şehir için) */
  constructor(scene, chunk = 26, G = null) { this.s = scene; this.b = new Map(); this.chunk = chunk; this.col = []; this.G = G; }
  /** geo: BufferGeometry, m: Matrix4, color: tepe rengi (hex). sade: {geo, m, proj} uzaktan ve gölgede kullanılan hâli */
  add(mat, geo, m, color = '#ffffff', { proj = true, ao = null, shadow = true, group = '', raw = 0, sade = null } = {}) {
    const guz = GUZEL(), tip = geo.type; if (guz && tip === 'BoxGeometry' && mat.userData.pah && (geo.parameters.widthSegments || 1) * (geo.parameters.heightSegments || 1) === 1) { geo.computeBoundingBox(); const b = geo.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z, k = Math.min(w, h, d); if (k > .018) { if (!group) sade = { geo, m, proj }; geo = kutuGeo(w, h, d, Math.min(mat.userData.pah, k * .22), (b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2); proj = 2; } }
    const o = hazirla(mat, geo, m, color, proj, ao, raw, guz), S = sade ? hazirla(mat, sade.geo, sade.m, color, sade.proj ?? true, ao, raw, false) : null, [cx, cy, cz] = o._m, ch = group ? this.chunk : mat.userData.ch || this.chunk, vekil = this.G && !group && !(mat.alphaTest > 0) && !mat.transparent;
    if (vekil && shadow) this.G.ekle(S || o, null, cx, cz, mat.side === THREE.DoubleSide || INCE.test(tip), cy < -3);
    const key = mat.uuid + '|' + Math.floor(cx / ch) + ',' + Math.floor(cz / ch) + '|' + group + (shadow ? 1 : 0) + (cy < -3 ? 'u' : ''); let e = this.b.get(key); if (!e) this.b.set(key, e = { mat, L: [], S: [], shadow: shadow && !vekil, group, iki: 0 }); e.L.push(o); e.S.push(S || o); if (S) e.iki = 1;
  }
  box(mat, x, y, z, w, h, d, color, o = {}) { this.add(mat, new THREE.BoxGeometry(w, h, d, o.sx || 1, o.sy || 1, o.sz || 1), mtx(x, y + h / 2, z, o.ry || 0, 1, 1, 1, o.rx || 0, o.rz || 0), color, o); if (o.solid) this.solid(x, z, w / 2, d / 2, o.ry || 0, y, y + h); }
  solid(x, z, hx, hz, ry = 0, y0 = -1, y1 = 20) { this.col.push({ x, z, hx, hz, c: Math.cos(ry), s: Math.sin(ry), y0, y1, r: Math.hypot(hx, hz) }); return this.col[this.col.length - 1]; }
  finish() {
    const out = {}, tek = (L, e) => { if (L.some((q) => q.index)) L = L.map((q) => { if (q.index) return q; const n = q.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; q.setIndex(new THREE.BufferAttribute(a, 1)); return q; }); const g = mergeGeometries(L, false), m = new THREE.Mesh(g, e.mat); m.castShadow = e.shadow; m.receiveShadow = true; m.matrixAutoUpdate = false; if (e.group) g.computeBoundingSphere(); else birak(g); this.s.add(m); return m; };
    for (const e of this.b.values()) { const m = tek(e.L, e); m.userData.far = e.mat.userData.far || 1e4; if (e.iki) { m.userData.sade = tek(e.S, e); m.userData.yak = 24; } if (e.group) (out[e.group] ||= []).push(m); for (const q of [...e.L, ...e.S]) q.dispose(); } this.b.clear(); return out;
  }
  /** a->b duvarı; sol tarafı dış yüz. op:[{u,w,h,y,arch,door}] */
  wall(mat, ax, az, bx, bz, h, t, op = [], color = '#fff', o = {}) {
    const L = Math.hypot(bx - ax, bz - az), y0 = o.y0 || 0, R = rng((ax * 73 + az * 131 + bx * 17 + h * 997) | 0), s = new THREE.Shape(); s.moveTo(0, 0);
    const doors = op.filter((q) => !q.y).sort((p, q) => p.u - q.u);
    const arc = (path, u, w, H, y, dir) => { const r = w / 2, k = Math.min(r * 1.15, H * .6), sp = y + H - k, n = 9; const pts = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; const px = -Math.cos(a) * r; pts.push([u + px, sp + k * Math.pow(Math.sin(a), .82)]); } if (dir < 0) pts.reverse(); pts.forEach(([X, Y]) => path.lineTo(X, Y)); };
    for (const d of doors) { s.lineTo(d.u - d.w / 2, 0); if (d.arch !== false) arc(s, d.u, d.w, d.h, 0, 1); else { s.lineTo(d.u - d.w / 2, d.h); s.lineTo(d.u + d.w / 2, d.h); } s.lineTo(d.u + d.w / 2, 0); }
    s.lineTo(L, 0); const step = .85, n = Math.max(1, Math.round(L / step)), rough = o.rough ?? .05;
    for (let i = n; i >= 0; i--) { let y = h + (R() - .5) * 2 * rough; if (o.broken) { y = h * (1 - o.broken * Math.pow(R(), 1.4)); for (const q of op) if (Math.abs(i / n * L - q.u) < q.w / 2 + step) y = Math.max(y, (q.y || 0) + q.h + .28 + .2 * R()); } if (o.crenel && i % 2) y += .45; const X = i / n * L; if (o.crenel) { s.lineTo(Math.min(L, X + step * .24), y - (i % 2 ? .45 : 0)); s.lineTo(Math.min(L, X + step * .24), y); s.lineTo(Math.max(0, X - step * .24), y); s.lineTo(Math.max(0, X - step * .24), y - (i % 2 ? .45 : 0)); } else s.lineTo(X, y); }
    for (const q of op) if (q.y) { const p = new THREE.Path(); p.moveTo(q.u - q.w / 2, q.y); p.lineTo(q.u + q.w / 2, q.y); if (q.arch !== false) arc(p, q.u, q.w, q.h, q.y, -1); else { p.lineTo(q.u + q.w / 2, q.y + q.h); p.lineTo(q.u - q.w / 2, q.y + q.h); } p.closePath(); s.holes.push(p); }
    const ry = Math.atan2(-(bz - az), bx - ax), M0 = mtx(ax, y0, az, ry); let g = null; const duz = { geo: new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }), m: M0.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -t)) }; if (GUZEL() && mat.userData.dalga != null && t > .06) { g = duvarGeo(s, t, M0, { s: mat.userData.dalga * (o.rough === 0 ? .35 : 1), r: mat.userData.pah, tek: o.tek, y0, E: o.E || (Q.level > 2 ? 1.5 : 1.9) }); if (g) this.add(mat, g, null, color, { ...o, proj: false, sade: duz }); }
    if (!g) this.add(mat, duz.geo, duz.m, color, o);
    if (o.solid !== false) { let u0 = 0; const dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx; const seg = (a, b) => { if (b - a < .05) return; const m = (a + b) / 2; this.solid(ax + dx * m + nx * t / 2, az + dz * m + nz * t / 2, (b - a) / 2, t / 2, ry, y0 - .5, y0 + h); }; for (const d of doors) { seg(u0, d.u - d.w / 2); u0 = d.u + d.w / 2; } seg(u0, L); }
    return { L, ry, at: (u, off = 0) => [ax + (bx - ax) * u / L + (bz - az) / L * -off, az + (bz - az) * u / L + (bx - ax) / L * off] };
  }
}

/* ---------- çarpışma ---------- */
export function collide(cols, p, r, y) {
  for (let it = 0; it < 2; it++) for (const b of cols) {
    if (y + 1.1 < b.y0 || y + .35 > b.y1 || b.off) continue; const dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx) > b.r + r || Math.abs(dz) > b.r + r) continue;
    const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = Math.max(-b.hx, Math.min(b.hx, lx)), qz = Math.max(-b.hz, Math.min(b.hz, lz)); let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez);
    if (d >= r) continue; let ox, oz;
    if (d > 1e-5) { ox = ex / d * (r - d); oz = ez / d * (r - d); } else { const px = b.hx - Math.abs(lx), pz = b.hz - Math.abs(lz); if (px < pz) { ox = Math.sign(lx) * (px + r); oz = 0; } else { ox = 0; oz = Math.sign(lz) * (pz + r); } }
    p.x += ox * b.c + oz * b.s; p.z += -ox * b.s + oz * b.c;
  }
}
export function blocked(cols, x, y, z, r = .18) { for (const b of cols) { if (b.nocam || b.off || y < b.y0 - r || y > b.y1 + r) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > b.r + r || Math.abs(dz) > b.r + r) continue; if (Math.abs(dx * b.c - dz * b.s) < b.hx + r && Math.abs(dx * b.s + dz * b.c) < b.hz + r) return b; } return null; }
export { V, U };
