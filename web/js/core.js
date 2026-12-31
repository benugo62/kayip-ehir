// Çekirdek: işleyici, gökyüzü, sis, ışık ve sinema son-işleme zinciri
import * as THREE from '../vendor/three.module.js';
import { O } from './secenek.js';
import { sira, gozYeri, GK, GD } from './duzen.js';

/* ---------- ortak uniform'lar ---------- */
export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunFog: { value: new THREE.Color() },
  uFogK: { value: 0.045 }, uFogBase: { value: 0 }, uWind: { value: 1 }, uSunCol: { value: new THREE.Color() }, uUnder: { value: 0 }, uRat: { value: 0 }, uTurn: { value: 0 }, uPl: { value: new THREE.Vector3() }, uEc: { value: new THREE.Vector4(0, -999, 0, 0) }, uEk: { value: 0 },
  uWet: { value: 0 }, uRain: { value: 0 }, uRefK: { value: 0 }, tRefl: { value: null }, uRefM: { value: new THREE.Matrix4() }, uMoonR: { value: .99955 },
  tGi: { value: null }, uGi: { value: new THREE.Vector4(0, 1, 0, 0) }, uGiS: { value: new THREE.Color(0, 0, 0) },
};

/* ---------- yükseklik + güneş saçılımlı sis ---------- */
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vFogV;
#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
vFogV = mvPosition.xyz;
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; uniform float fogDensity; varying vec3 vFogV;
uniform vec3 uSunDir, uSunFog; uniform float uFogK;
vec4 fogMix(){
  vec3 d=(vec4(vFogV,0.)*viewMatrix).xyz; float L=length(d); vec3 r=d/max(L,1e-4);
  float ry=abs(r.y)<1e-3?1e-3:r.y; float cy=max(cameraPosition.y,-8.);
  float a=fogDensity*exp(-max(cy,0.)*uFogK)*(1.-exp(-clamp(ry*L*uFogK,-6.,30.)))/(ry*uFogK);
  float s=max(dot(r,uSunDir),0.);
  return vec4(fogColor+uSunFog*(pow(s,6.)*.55+pow(s,48.)*.7),1.-exp(-max(a,0.)));
}
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{ vec4 f=fogMix(); gl_FragColor.rgb=mix(gl_FragColor.rgb,f.rgb,f.a); }
#endif`;

/* yüz yönü dokusunun üçüncü kanalı başka işe ayrıldı: derinlik x ve y'den bulunur */
THREE.ShaderChunk.normal_fragment_maps = THREE.ShaderChunk.normal_fragment_maps.replace('#if defined( USE_PACKED_NORMALMAP )', '#if 1');
/* Işık hesabı: sönük ya da uzaktaki ışık atlanır; güneşe sırtı dönük yüzeyde gölge aranmaz. Güneş gölgesi iki kademeli: yakında keskin, uzakta bütün şehir */
{ const cik = (s, a, b) => { if (!s.includes(a)) throw new Error('ışık parçası yok: ' + a.slice(0, 40)); return s.replace(a, b); };
  let L = THREE.ShaderChunk.lights_fragment_begin; const RD = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  { const a = L.indexOf('getPointLightInfo( pointLight'), b = L.indexOf(RD, a) + RD.length; L = L.slice(0, a) + 'if ( dot( pointLight.color, vec3( 1. ) ) > 1e-4 ) { ' + cik(L.slice(a, b), 'getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight ); if ( directLight.visible ) {') + ' } }' + L.slice(b); }
  { const a = L.indexOf('getSpotLightInfo( spotLight'), b = L.indexOf(RD, a) + RD.length; L = L.slice(0, a) + 'if ( dot( spotLight.color, vec3( 1. ) ) > 1e-4 ) { ' + L.slice(a, b) + ' }' + L.slice(b); }
  const a = L.indexOf('#pragma unroll_loop_start', L.indexOf('DirectionalLight directionalLight;')), e = '#pragma unroll_loop_end', b = L.indexOf(e, a) + e.length;
  THREE.ShaderChunk.lights_fragment_begin = L.slice(0, a) + `#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
  directionalLight = directionalLights[ 0 ]; getDirectionalLightInfo( directionalLight, directLight );
  #ifdef ARKA
  bool gunes = dot( directLight.color, vec3( 1. ) ) > 1e-4;
  #else
  bool gunes = dot( directLight.color, vec3( 1. ) ) > 1e-4 && dot( geometryNormal, directLight.direction ) > 0.;
  #endif
  if ( gunes ) {
    if ( receiveShadow ) { vec2 e0 = abs( vDirectionalShadowCoord[ 0 ].xy * 2. - 1. ); float k0 = smoothstep( .84, .97, max( e0.x, e0.y ) ), s0 = 1., s1 = 1.;
      if ( k0 < 1. ) { directionalLightShadow = directionalLightShadows[ 0 ];
        #if defined( HQ ) && HQ > 2
        s0 = golge9( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius * 1.5, vDirectionalShadowCoord[ 0 ] );
        #else
        s0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, 1., directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
        #endif
      }
      if ( k0 > 0. ) { directionalLightShadow = directionalLightShadows[ 1 ]; s1 = getShadow( directionalShadowMap[ 1 ], directionalLightShadow.shadowMapSize, 1., directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 1 ] ); }
      directLight.color *= mix( s0, s1, k0 ); }
    ${RD}
  }
#else
` + L.slice(a, b) + '\n#endif\n' + L.slice(b);
  /* gölge örnekleri türevsiz: kart dallanmayı gerçekten atlayabilir */
  let S = THREE.ShaderChunk.shadowmap_pars_fragment, n = 0; S = S.replace(/texture\( shadowMap, (vec3\( shadowCoord\.xy \+ vogelDiskSample\( \d, 5, phi \) \* radius, shadowCoord\.z \)) \)/g, (_, v) => { n++; return `textureLod( shadowMap, ${v}, 0. )`; }); if (n !== 5) console.warn('gölge yaması', n);
  const ek = `#if defined( SHADOWMAP_TYPE_PCF ) && defined( HQ ) && HQ > 2
  float golge9( sampler2DShadow m, vec2 b, float bias, float r, vec4 c ) { c.xyz /= c.w; c.z += bias; if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.; vec2 R = r / b; float f = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, s = 0.; for ( int i = 0; i < 9; i ++ ) s += textureLod( m, vec3( c.xy + vogelDiskSample( i, 9, f ) * R, c.z ), 0. ); return s / 9.; }
  #endif
`, y = S.lastIndexOf('#endif'); THREE.ShaderChunk.shadowmap_pars_fragment = S.slice(0, y) + ek + S.slice(y); }

/* ---------- ışık hacmi: şehrin her noktasında gökyüzünün ne kadarı görünür, güneş duvarlardan ne kadar seker ---------- */
{ const bos = new THREE.Data3DTexture(new Uint8Array([255, 128, 255, 128]), 1, 1, 1); bos.needsUpdate = true; U.tGi.value = bos; }
export async function isikHacmi() {
  const j = await (await fetch('assets/isik/hacim.json')).json(), [nx, nz, ny] = j.b, out = new Uint8Array(nx * nz * ny * 16); let o = 0; for (const s of j.d) { const t = atob(s); for (let i = 0; i < t.length; i++) out[o++] = t.charCodeAt(i); }
  const t = new THREE.Data3DTexture(out, nx, nz, ny * 4); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; U.tGi.value = t; U.uGi.value.x = 1; giV = { d: out, nx, nz, ny };
}
let giV = null; /** bir noktadaki çevre ışığı: [gökyüzü, seken] (0–1) */
export function giNokta(x, y, z) { if (!giV) return null; const { d, nx, nz, ny } = giV, i = Math.round((x + 155.7) / 1.8), k = Math.round((z + 112.1) / 1.8), j = Math.max(0, Math.min(ny - 1, Math.round(Math.log(Math.max((y - .2) / 1.35 + 1, 1e-3)) / .350657))); if (i < 0 || k < 0 || i >= nx || k >= nz || y < -1) return null; const o = ((j * nz + k) * nx + i) * 4, N = nx * nz * ny * 4; return [d[o] / 255, d[o + N * (U.uGi.value.y | 0)] / 510]; }
/** göz uyumu: gölgeye girince göz bebeği açılır, güneşe çıkınca kısılır */
const goz = { e: 1, p: new THREE.Vector3(1e4, 0, 0) }; export const gozE = () => goz.e;
function uyum(dt, f) { const c = camera.position, k = goz.p.distanceTo(c) > 7 || dt <= 0; goz.p.copy(c); let h = 1; if (giV && U.uUnder.value < .5) { const a = giNokta(c.x, c.y, c.z), b = giNokta(f.x, f.y + 1.2, f.z), g = (q) => q ? Math.min(1.1, q[0] / .68) + 1.75 * q[1] * U.uGi.value.z : 1.12, B = g(a) * .55 + g(b) * .45; h = Math.max(1, Math.min(2.15, Math.pow(1.02 / Math.max(.05, B), .52))); } h = 1 + (h - 1) * (1 - U.uUnder.value); goz.e = k ? h : goz.e + (h - goz.e) * (1 - Math.exp(-dt * (h > goz.e ? .9 : 1.9))); }
const GI = { on: false }; export const giAc = () => { GI.on = true; };
const giS = [new THREE.Vector3(-.70, .40, -.66).normalize(), new THREE.Vector3(.90, .17, -.30).normalize(), new THREE.Vector3(.52, .62, -.42).normalize()];
function giGun(dt) { const g = U.uGi.value; if (!g.x) return; let b = 0, bw = -1; giS.forEach((d, i) => { const k = d.dot(U.uSunDir.value); if (k > bw) { bw = k; b = i + 1; } }); const w = Math.max(0, Math.min(1, (bw - .55) / .33)); if (b !== g.y) { g.z -= dt * 3; if (g.z <= 0 || dt <= 0) { g.y = b; g.z = 0; } } else { const t = w; g.z = dt <= 0 ? t : g.z + (t - g.z) * Math.min(1, dt * 2.5); } }
const GIF = `
#ifdef GI
uniform highp sampler3D tGi; uniform vec4 uGi; uniform vec3 uGiS;
vec2 giF(vec3 p,vec3 n){
  vec3 q=p+n*vec3(.75,.45,.75); float yi=clamp(log(max((q.y-.2)/1.35+1.,1e-3))/.350657,0.,7.); vec2 h=(vec2(q.x+155.7,q.z+112.1)/1.8+.5)/vec2(174.,98.);
  vec2 e=smoothstep(vec2(0.),vec2(.02),h)*smoothstep(vec2(1.),vec2(.98),h); float ic=e.x*e.y*smoothstep(-1.6,-.4,p.y)*uGi.x;
  vec4 s=texture(tGi,vec3(h,(yi+.5)/32.)),b=texture(tGi,vec3(h,(yi+.5+8.*uGi.y)/32.)); float v=s.x*(1.+2.*dot(s.yzw*2.-1.,n)),c=.5*b.x*(1.+2.*dot(b.yzw*2.-1.,n));
  float ac=.5*n.y+.5; return vec2(mix(ac,max(v,0.),ic),mix(.16*(1.-ac),max(c,0.),ic)*uGi.z);
}
#endif
`;
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin + GIF;
THREE.ShaderChunk.lights_fragment_end = `
#ifdef GI
{ vec3 gp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz, gn=inverseTransformDirection(geometryNormal,viewMatrix); vec2 gi=giF(gp,gn); float go=min(gi.x/max(.5*gn.y+.5,.22),1.12);
  #if defined( RE_IndirectDiffuse )
  irradiance*=go; irradiance+=uGiS*gi.y;
  #endif
  #if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )
  radiance*=clamp(go*1.05,.08,1.);
  #endif
}
#endif
` + THREE.ShaderChunk.lights_fragment_end;

/** Materyali ortak uniform'lara bağlar; ek GLSL değişiklikleri alır */
export const KAR = { on: false }; U.uKar = { value: 0 };
/** yılbaşı karı: yukarı bakan bütün yüzeyler (karakterler hariç) */
const karla = (s) => { const a = '#include <lights_physical_fragment>'; if (!s.fragmentShader.includes(a)) return; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uKar;').replace(a, '#ifndef USE_SKINNING\n{ float kr=inverseTransformDirection(normal,viewMatrix).y; kr=uKar*smoothstep(.42,.82,kr); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),kr*.93); roughnessFactor=mix(roughnessFactor,.92,kr); }\n#endif\n' + a); };
export function P(m, mod, key = '') {
  m.onBeforeCompile = (s) => { for (const k in U) s.uniforms[k] = U[k]; if (mod) mod(s); if (KAR.on) karla(s); if (GI.on && Q.level > 0) s.fragmentShader = '#define GI\n' + s.fragmentShader; };
  m.customProgramCacheKey = () => key + Q.level + (KAR.on ? 'k' : '') + (GI.on ? 'g' : '');
  return m;
}

/* ---------- işleyici ---------- */
export const Q = { level: 2, yuk: 0, uzak: 1, dpr: 1, lo: .6, max: 1, shadow: 2048, far: 2048, ao: true, aoN: 10, msaa: 4, lampShadow: true, dof: true, dofN: 18, vol: 12 };
/* kalite takımları. ust: ekran noktası başına en çok kaç nokta, mp: toplam milyon nokta sınırı, lo: yöneticinin inebileceği en düşük ölçek */
const KD = [
  { ust: .8, mp: 1.1, lo: .42, shadow: 1024, far: 1024, ao: false, aoN: 0, msaa: 0, lampShadow: false, dof: false, dofN: 0, vol: 0 },
  { ust: 1, mp: 2.1, lo: .5, shadow: 1536, far: 2048, ao: true, aoN: 7, msaa: 2, lampShadow: false, dof: true, dofN: 13, vol: 7 },
  { ust: 1.5, mp: 3.7, lo: .58, shadow: 2048, far: 2048, ao: true, aoN: 10, msaa: 4, lampShadow: true, dof: true, dofN: 18, vol: 11 },
  { ust: 2, mp: 5, lo: .75, shadow: 3072, far: 4096, ao: true, aoN: 16, msaa: 4, lampShadow: true, dof: true, dofN: 26, vol: 18 }];
export function setQuality(l) {
  Object.assign(Q, KD[l]); Q.level = l; const d = window.devicePixelRatio || 1, px = Math.max(1, innerWidth * innerHeight); if (O.golge >= 0) { Q.shadow = [1024, 1536, 2048, 3072][O.golge]; Q.far = [1024, 2048, 2048, 4096][O.golge]; } if (!O.ao) Q.ao = false; if (!O.dof) Q.dof = false; if (!O.hacim) Q.vol = 0;
  Q.max = Math.max(.25, Math.min(l > 2 ? Math.max(d, 1.25) : d, KD[l].ust, Math.sqrt(KD[l].mp * 1e6 / px)) * O.olcek); Q.lo = Math.min(Q.max, Q.lo * Math.min(1, O.olcek)); Q.dpr = Math.min(Q.max, l > 2 ? Math.max(1, Math.min(d, 1)) : 1);
}
export let renderer, scene, camera, sun, sunF, hemi, skyMesh;
let pmrem, skyScene, envRT;

const skyFrag = `
varying vec3 vD; uniform vec3 uTop,uMid,uHor,uSunDir,uDisc; uniform float uStars,uTime,uCloud,uMoon,uMoonR,uFl,uGm; uniform sampler2D tG0,tG1; uniform vec4 uG0,uG1; uniform vec3 uGt0,uGt1; float gKap;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 foto(sampler2D t,vec4 g,vec3 tn,vec3 d){ float el=asin(clamp(d.y,-1.,1.))*57.29578; float k=smoothstep(0.,1.,clamp(el/90.,0.,1.)); float e2=el*mix(g.w,1.,k*k*.6+k*.4); float u=(atan(d.x,-d.z)*57.29578+g.y)/360.; vec3 q=textureLod(t,vec2(u,1.-(90.-max(e2,-4.))/94.5),0.).rgb; return q/max(1.-q,.05)*tn*g.x; }
void main(){
  vec3 d=normalize(vD); float y=max(d.y,0.); float s=max(dot(d,uSunDir),0.); gKap=0.;
  vec3 c=mix(uHor,uMid,smoothstep(0.,.22,y)); c=mix(c,uTop,smoothstep(.12,.75,y));
  c+=uDisc*(pow(s,5.)*.10+pow(s,40.)*.30)*(1.-uMoon*.85);
  if(max(uG0.x*(1.-uGm),uG1.x*uGm)>.001&&d.y>-.08){ vec3 p0=c,p1=c; if(uG0.x>.001&&uGm<.999) p0=foto(tG0,uG0,uGt0,d); if(uG1.x>.001&&uGm>.001) p1=foto(tG1,uG1,uGt1,d); vec3 f=mix(p0,p1,uGm); gKap=1.; float pus=1.-smoothstep(-.01,.115,d.y); c=mix(f,uHor*(.75+.25*dot(f,vec3(.33))/max(dot(uHor,vec3(.33)),.02))+uDisc*pow(s,7.)*.22*(1.-uMoon*.8),pus*.80); }
  else if(uCloud>0.&&d.y>.02){ vec2 q=d.xz/(d.y+.12); float n=fbm(q*vec2(.7,1.7)+uTime*.004); float k=smoothstep(.48,.86,n)*smoothstep(.02,.18,d.y)*uCloud;
    vec2 sd=normalize(uSunDir.xz+vec2(1e-4)); float nl=fbm((q-sd*.16)*vec2(.7,1.7)+uTime*.004); float hi=clamp(.42+(n-nl)*3.4,0.,1.); float edge=1.-smoothstep(.5,.72,n); vec3 lit=mix(uMid*.62+uTop*.10,uDisc*.55+uHor*.62,clamp(hi*(.45+.55*pow(s,1.5))+edge*pow(s,4.)*.9+(fbm(q*3.1+3.)-.45)*.5,0.,1.)); c=mix(c,lit,k*.86);
    float cr=fbm(q*vec2(.35,2.6)+7.+uTime*.002); c=mix(c,uDisc*.35+uHor*.55,smoothstep(.55,.95,cr)*.28*uCloud*smoothstep(.05,.3,d.y)); }
  if(uStars>0.&&d.y>0.){ float yl=uStars*(gKap>.5?1.-smoothstep(.035,.16,dot(c,vec3(.3,.5,.2))):1.); vec3 q=d*190.; vec3 i=floor(q); float r=h31(i); if(r>.9965){ float m=length(fract(q)-.5); float tw=.65+.35*sin(uTime*2.+r*9000.); c+=vec3(.8,.9,1.)*smoothstep(.34,.0,m)*tw*yl*(r-.9965)*600.*smoothstep(.0,.25,d.y);}
    float mw=exp(-pow(dot(d,normalize(vec3(.5,.35,-.75)))*3.4,2.)); c+=vec3(.10,.11,.17)*mw*fbm(d.xz*7.+d.y*5.)*yl*.55; }
  float ds=smoothstep(.99955,.99975,s);
  if(uMoon>.5){ float w=1.-uMoonR; ds=smoothstep(uMoonR,uMoonR+w*.03,s); float big=step(.0008,w); vec3 a1=normalize(cross(vec3(0.,1.,0.),uSunDir)),a2=cross(uSunDir,a1); vec2 mp=vec2(dot(d,a1),dot(d,a2))/sqrt(2.*w); float r2=dot(mp,mp); float mr=fbm(mp*2.1+4.7),cr2=fbm(mp*9.+1.3); vec3 mc=vec3(1.,.97,.88)*(.65+.5*fbm(d.xy*120.)); if(big>.5) mc=vec3(1.,.965,.90)*(mix(.34,1.,smoothstep(.30,.56,mr))*(.80+.36*cr2))*(1.-.35*pow(clamp(r2,0.,1.),3.)); float cv=1.-smoothstep(.50,.80,fbm(d.xz/(d.y+.12)*vec2(.7,1.7)+uTime*.004))*.75*uCloud*(1.-gKap); c=mix(c,mc*mix(1.9,2.3,big)*mix(1.,cv,big),ds); c+=vec3(.35,.42,.6)*(pow(s,220.)*.35+big*(pow(s,42.)*.16+pow(s,900.)*.35))*(1.-ds*.8); }
  else c+=uDisc*ds*14.;
  if(uFl>0.){ float n=fbm(d.xz/(max(d.y,0.)+.18)*1.6+uTime*.02); c+=vec3(.55,.68,1.)*uFl*(.10+.9*n*n*n*2.2)*smoothstep(-.05,.2,d.y); }
  c=mix(c,uHor,smoothstep(.03,-.05,d.y));
  gl_FragColor=vec4(c,1.);
}`;
const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uDisc: { value: new THREE.Color() }, uSunDir: U.uSunDir, uStars: { value: 0 }, uTime: U.uTime, uCloud: { value: 1 }, uMoon: { value: 0 }, uMoonR: U.uMoonR, uFl: { value: 0 }, tG0: { value: null }, tG1: { value: null }, uG0: { value: new THREE.Vector4() }, uG1: { value: new THREE.Vector4() }, uGt0: { value: new THREE.Color(1, 1, 1) }, uGt1: { value: new THREE.Color(1, 1, 1) }, uGm: { value: 0 } };
/* ---------- gökyüzü fotoğrafları: güneşin fotoğraftaki yeri oyundaki güneşe döndürülür ---------- */
const GOK = { gun: [214.56, 13.5], safak: [220.32, 6.5], ay: [215.77, 38.2], yildiz: [215.62, 17], aksam: [216.45, 5] }, gokT = {};
export async function gokYukle(kucuk) { const l = new THREE.TextureLoader(), L = Object.keys(GOK); await Promise.all(L.map(async (n) => { const t = await l.loadAsync(`assets/isik/${kucuk ? 'k' : 'gok'}_${n}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; gokT[n] = t; })); envDirty = true; }
function gokKur(i, T) { const g = skyU['uG' + i].value, q = T?.gk, t = q && gokT[q[0]]; if (!t) { g.x = 0; return; } const G = GOK[q[0]], az = Math.atan2(T.dir.x, -T.dir.z) * 57.29578, el = Math.asin(T.dir.y) * 57.29578; skyU['tG' + i].value = t; skyU['uGt' + i].value.copy(q[2] || _bir); g.set(q[1], G[0] - az, el, Math.min(1.6, q[3] ?? G[1] / Math.max(2, el))); }
const _bir = new THREE.Color(1, 1, 1);

/* ---------- günün zamanı ---------- */
const c = (h) => new THREE.Color(h), v = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
export const TOD = {
  sunset: { dir: v(-.70, .40, -.66), sun: c('#ffb06a'), sunI: 7.5, env: 1.25, hs: c('#c4cde0'), hg: c('#b49a78'), hI: 2.1, fog: c('#c08a62'), fogD: .0036, sf: c('#ff9a4a'), top: c('#2f5b94'), mid: c('#b59880'), hor: c('#e0905a'), disc: c('#ffb25e'), stars: 0, cloud: 1, moon: 0, exp: .92 },
  ani: { dir: v(-.70, .235, -.62), sun: c('#ffb469'), sunI: 5.4, env: 1.35, hs: c('#d8cdd0'), hg: c('#c0a078'), hI: 2.3, fog: c('#cf9c70'), fogD: .0058, sf: c('#ffa24c'), top: c('#4a6c98'), mid: c('#d0a084'), hor: c('#f0a560'), disc: c('#ffc070'), stars: 0, cloud: .9, moon: 0, exp: .98 },
  aniG: { dir: v(-.60, .10, -.74), sun: c('#d08a68'), sunI: 1.5, env: 1.15, hs: c('#8088b8'), hg: c('#7a5c50'), hI: 1.35, fog: c('#5a4458'), fogD: .0085, sf: c('#b0583a'), top: c('#161f44'), mid: c('#4c446c'), hor: c('#a4745e'), disc: c('#ff8a50'), stars: .8, cloud: .6, moon: 0, exp: 1.05 },
  dusk: { dir: v(-.62, .05, -.75), sun: c('#ff8a55'), sunI: 1.6, env: 1.5, hs: c('#8a93c0'), hg: c('#7d6258'), hI: 1.9, fog: c('#5d4257'), fogD: .0065, sf: c('#c44a2a'), top: c('#121c40'), mid: c('#54466a'), hor: c('#a87a5c'), disc: c('#ff6a30'), stars: .35, cloud: .9, moon: 0, exp: .95 },
  night: { dir: v(.52, .62, -.42), sun: c('#9db8e8'), sunI: 2.3, env: 1.4, hs: c('#4c618f'), hg: c('#2c2f3c'), hI: 1.3, fog: c('#131c30'), fogD: .010, sf: c('#1a2a48'), top: c('#050a1c'), mid: c('#0d1832'), hor: c('#1b2944'), disc: c('#6f8fc8'), stars: 1, cloud: .5, moon: 1, exp: 1.12 },
  film: { dir: v(.27, .185, -.94), sun: c('#8fb0ea'), sunI: 2.6, env: 1.15, hs: c('#3c5180'), hg: c('#171b28'), hI: .85, fog: c('#0b1322'), fogD: .0105, sf: c('#22385f'), top: c('#02040b'), mid: c('#070d1c'), hor: c('#14203a'), disc: c('#6f8fc8'), stars: 1.25, cloud: .55, moon: 1, exp: 1.12 },
  ayaz: { dir: v(-.36, .56, -.74), sun: c('#9dbcf2'), sunI: 3.6, env: 1.25, hs: c('#40578c'), hg: c('#191e2c'), hI: .95, fog: c('#0d1628'), fogD: .0115, sf: c('#22385f'), top: c('#03060f'), mid: c('#091124'), hor: c('#182644'), disc: c('#6f8fc8'), stars: 1.25, cloud: .6, moon: 1, exp: 1.2 },
  gokgur: { dir: v(-.30, .42, -.86), sun: c('#8aa6d8'), sunI: 1.9, env: .9, hs: c('#3a4a6c'), hg: c('#1d212d'), hI: 1.5, fog: c('#0f1622'), fogD: .028, sf: c('#10182a'), top: c('#04060c'), mid: c('#0a0f19'), hor: c('#121a28'), disc: c('#010102'), stars: 0, cloud: 1, moon: 0, exp: 1.2 },
  titan: { dir: v(-.42, .46, .62), sun: c('#a9c2ee'), sunI: 3.4, env: 1.6, hs: c('#5a72a4'), hg: c('#2e3140'), hI: 1.5, fog: c('#1b2740'), fogD: .010, sf: c('#1a2a48'), top: c('#060c20'), mid: c('#13203f'), hor: c('#33405e'), disc: c('#7a9ad2'), stars: 1, cloud: .7, moon: 1, exp: 1.2 },
  dawn: { dir: v(.90, .17, -.30), sun: c('#ffc182'), sunI: 6.5, env: 1.2, hs: c('#b4c4e4'), hg: c('#b89478'), hI: 1.5, fog: c('#cf9f88'), fogD: .0034, sf: c('#ffb070'), top: c('#5a86c0'), mid: c('#d3a7a4'), hor: c('#f2b083'), disc: c('#ffc98a'), stars: 0, cloud: 1, moon: 0, exp: .92 },
  storm: { dir: v(-.62, .25, -.75), sun: c('#c06a30'), sunI: .5, env: .55, hs: c('#a0683a'), hg: c('#7a4a28'), hI: 1.6, fog: c('#a5673a'), fogD: .16, sf: c('#6a3a18'), top: c('#7a4c2c'), mid: c('#94603a'), hor: c('#a5673a'), disc: c('#c07a40'), stars: 0, cloud: 0, moon: 0, exp: .85 },
};
{ const w = (r, g, b) => new THREE.Color().setRGB(r, g, b); for (const [k, q] of Object.entries({ sunset: ['gun', .92, w(1.10, .96, .84)], ani: ['safak', .86, w(1.14, .94, .74)], aniG: ['aksam', .62, w(1.05, .86, .86)], dusk: ['aksam', .72, w(1.02, .88, .94)], dawn: ['safak', .92, w(1.02, .97, .98)], night: ['ay', .16, w(.80, .94, 1.12)], ayaz: ['ay', .15, w(.78, .94, 1.14)], titan: ['ay', .30, w(.85, .96, 1.10)], film: ['yildiz', .34, w(.80, .94, 1.12)], gokgur: ['ay', .055, w(.85, .95, 1.08)] })) TOD[k].gk = q; }
export const cur = {}; for (const k in TOD.sunset) { const a = TOD.sunset[k]; cur[k] = a.clone ? a.clone() : a; }
let from = null, to = null, simdi = TOD.sunset, tt = 0, td = 1, envT = 0, envDirty = true;
export function setTOD(name, dur = 0) {
  if (!TOD[name]) return; if (dur <= 0) { to = null; simdi = TOD[name]; for (const k in cur) { const a = TOD[name][k]; cur[k] = a?.clone ? a.clone() : a; } envDirty = true; applyTOD(0); refreshEnv(); return; }
  from = {}; from.gokT = simdi; simdi = TOD[name]; for (const k in cur) from[k] = cur[k]?.clone ? cur[k].clone() : cur[k]; to = TOD[name]; tt = 0; td = dur;
}
export const mods = { deep: 0, fogMul: 1, sunMul: 1, envMul: 1, fogTint: null, fogTintA: 0, flash: 0 };
function applyTOD(dt) {
  if (to) {
    tt = Math.min(1, tt + dt / td); const e = tt * tt * (3 - 2 * tt);
    for (const k in cur) {
      if (k === 'gk') cur[k] = to[k]; else if (k === 'moon') cur[k] = e > .5 ? to[k] : from[k];
      else if (k === 'dir') cur.dir.copy(from.dir).lerp(to.dir, e).normalize();
      else if (cur[k].isColor) cur[k].copy(from[k]).lerp(to[k], e); else cur[k] = from[k] + (to[k] - from[k]) * e;
    }
    envT += dt; if (envT > .8) { envT = 0; envDirty = true; } if (tt >= 1) { to = null; envDirty = true; }
  }
  const u = U.uUnder.value, out = 1 - u;
  U.uSunDir.value.copy(cur.dir); skyU.uTop.value.copy(cur.top); skyU.uMid.value.copy(cur.mid); skyU.uHor.value.copy(cur.hor); skyU.uDisc.value.copy(cur.disc);
  if (to) { gokKur(0, from.gokT); gokKur(1, to); const e = tt * tt * (3 - 2 * tt); skyU.uGm.value = e; } else { gokKur(0, simdi); skyU.uGm.value = 0; }
  skyU.uStars.value = cur.stars; skyU.uCloud.value = cur.cloud; skyU.uMoon.value = cur.moon;
  sunF.color.copy(cur.sun); sun.color.copy(cur.sun); sun.intensity = cur.sunI * mods.sunMul * out; hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hI * mods.envMul * out + 1.15 * u; const dq = mods.deep * u; hemi.intensity += 2.6 * dq; hemi.color.lerp(_uA, u).lerp(_dA, dq); hemi.groundColor.lerp(_uB, u).lerp(_dB, dq);
  U.uSunCol.value.copy(cur.sun).multiplyScalar(cur.sunI * mods.sunMul * out); U.uGiS.value.copy(cur.sun).lerp(_gt, .18).multiply(_gk).multiplyScalar(cur.sunI * mods.sunMul * out * 1.25); giGun(dt);
  scene.environmentIntensity = cur.env * mods.envMul * (out + .13 * u);
  scene.fog.color.copy(cur.fog); if (mods.fogTintA) scene.fog.color.lerp(mods.fogTint, mods.fogTintA);
  scene.fog.color.lerp(_under, u).lerp(_dF, dq); scene.fog.density = (cur.fogD * mods.fogMul) * out + (.030 - .0185 * mods.deep) * u;
  U.uSunFog.value.copy(cur.sf).multiplyScalar(out * .55); skyU.uFl.value = mods.flash; if (mods.flash > .003) { const F = mods.flash; sun.color.lerp(_fl, Math.min(1, F)); sun.intensity += F * 7; hemi.color.lerp(_fl, Math.min(.9, F)); hemi.intensity += F * 1.5; scene.fog.color.lerp(_fl, F * .13); }
}
const _gk = new THREE.Color().setRGB(1.10, .92, .70), _gt = new THREE.Color(1, 1, 1); const _fl = new THREE.Color('#b9ceff'); let mirrorF = null; export const setMirror = (f) => { mirrorF = f; }; const _dA = new THREE.Color('#4a86a0'), _dB = new THREE.Color('#2c4654'), _dF = new THREE.Color('#0b2732'); const _uA = new THREE.Color('#77695f'), _uB = new THREE.Color('#5a4433'), _under = new THREE.Color('#0b0806');
export function refreshEnv() { if (!envDirty) return; envDirty = false; const o = envRT; envRT = pmrem.fromScene(skyScene, .03, .1, 1000); scene.environment = envRT.texture; if (o) o.dispose(); }

export function initCore(canvas) {
  // ekran kartı ilk istekte vermeyebilir: daha az şart koşarak yeniden iste
  let err; const base = { antialias: false, alpha: true, depth: true, stencil: false }; renderer = null;
  for (const o of [{ powerPreference: 'high-performance' }, {}, { powerPreference: 'low-power' }]) { let gl = null; const note = (e) => { err = e.statusMessage || err; }; canvas.addEventListener('webglcontextcreationerror', note); try { gl = canvas.getContext('webgl2', { ...base, ...o }); } catch (e) { err = e.message; } canvas.removeEventListener('webglcontextcreationerror', note); if (gl) { renderer = new THREE.WebGLRenderer({ canvas, context: gl, ...base }); break; } }
  if (!renderer) throw Object.assign(new Error('WebGL: ' + (err || 'context yok')), { gl: 1, why: err || '' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = false; renderer.setOpaqueSort(sira);
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xffffff, .005);
  camera = new THREE.PerspectiveCamera(50, 1, .08, 1400);
  sun = new THREE.DirectionalLight(0xffffff, 4); sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow);
  const sc = sun.shadow.camera; sc.left = sc.bottom = -GR; sc.right = sc.top = GR; sc.near = 22; sc.far = 80 + GR + 8; sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2; sun.shadow.camera.layers.enable(GK); sun.shadow.camera.layers.enable(GD); scene.add(sun, sun.target);
  sunF = new THREE.DirectionalLight(0xffffff, 0); sunF.castShadow = true; sunF.shadow.mapSize.set(Q.far, Q.far); { const f = sunF.shadow.camera; f.left = -175; f.right = 175; f.bottom = -150; f.top = 150; f.near = 1; f.far = 620; } sunF.shadow.bias = -.0011; sunF.shadow.normalBias = .30; sunF.shadow.radius = 1.6; sunF.shadow.camera.layers.set(GK); sunF.shadow.autoUpdate = false; sunF.shadow.needsUpdate = true; scene.add(sunF, sunF.target);
  hemi = new THREE.HemisphereLight(0xffffff, 0x886644, .5); scene.add(hemi);
  const sm = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: skyFrag });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 24), sm); skyMesh.frustumCulled = false; skyMesh.renderOrder = 50; scene.add(skyMesh);
  skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(skyMesh.geometry, sm));
  pmrem = new THREE.PMREMGenerator(renderer); initPost(); applyTOD(0); refreshEnv();
}
let gvO = true, gk = false; const GR = 23; /* yakın gölge: oyuncunun çevresinde 23 metre */ let farT = 0; const farD = new THREE.Vector3(); export const farDirty = () => { farD.set(0, 0, 0); farT = 0; };
export function updateCore(dt, focus) {
  U.uTime.value += dt; applyTOD(dt); if (envDirty) refreshEnv(); uyum(dt, focus);
  // gölge kamerasını oyuncuya kilitle (texel'e yuvarla)
  const s = 2 * GR / sun.shadow.mapSize.x; const f = focus; sun.target.position.set(Math.round(f.x / s) * s, Math.max(0, Math.round(f.y / s) * s), Math.round(f.z / s) * s);
  if (farD.distanceTo(cur.dir) > .0004 && (farT -= dt) < 0) { farT = .5; farD.copy(cur.dir); sunF.target.position.set(4, 0, -58); sunF.position.copy(sunF.target.position).addScaledVector(cur.dir, 300); sunF.shadow.needsUpdate = true; }
  sun.position.copy(sun.target.position).addScaledVector(cur.dir, 80); const gv = U.uUnder.value < .97 && cur.sunI * mods.sunMul > .02; if (gv && !gvO) sunF.shadow.needsUpdate = true; gvO = gv; sun.shadow.autoUpdate = gv && (Q.yuk < 2 || (gk = !gk)); if (!gv) sunF.shadow.needsUpdate = false;
}

/* ---------- son-işleme ---------- */
const fsV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
let quad, qcam, rtS, rtAO, rtAO2, rtV, rtV2, rtD, rtD2, mVol, bl = [], mAO, mBlur, mDown, mUp, mDofA, mDofB, mFin, W = 2, H = 2;
export const fx = { bloom: .55, vig: .22, sat: .92, contrast: 1.12, tint: new THREE.Color(1, 1, 1), focus: 6, dof: 0, fade: 0, fadeCol: new THREE.Color(0, 0, 0), ca: .0012, grain: .022, fear: 0, storm: 0, bars: 0, white: 0, vol: .050, expo: 1, film: 0, mix: 0, mb: 0, grab: 0, hurt: 0, glow: 0, streak: 0, night: 0, lights: [], stormC: new THREE.Color().setRGB(.52, .29, .13) };
function mk(f, u) { return new THREE.ShaderMaterial({ vertexShader: fsV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); }
/* derinlikten uzaklık: uZ = (P[3][2], P[2][2]); uK = yarım görüş açısının tanjantı (x, y) */
const ZF = 'uniform vec2 uZ,uK;float lz(float d){return uZ.x/(d*2.-1.+uZ.y);}', zU = { value: new THREE.Vector2() }, kU = { value: new THREE.Vector2() };
function initPost() {
  qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  mAO = mk(`varying vec2 vUv;uniform float uN;uniform sampler2D tD;uniform vec2 uR;uniform float uPy;${ZF}
  vec3 vp(vec2 u){float z=lz(texture2D(tD,u).x);return vec3((u*2.-1.)*uK*z,-z);}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){ float z0=texture2D(tD,vUv).x; if(z0>.9999){gl_FragColor=vec4(1.,4.,0.,1.);return;}
   vec3 p=vp(vUv); vec2 e=1./uR; vec3 a=vp(vUv+vec2(e.x,0.))-p,b=p-vp(vUv-vec2(e.x,0.)),c=vp(vUv+vec2(0.,e.y))-p,d=p-vp(vUv-vec2(0.,e.y));
   vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); float o=0.,j=ign(gl_FragCoord.xy); float dist=-p.z;
   if(dist>70.){gl_FragColor=vec4(1.,dist/100.,0.,1.);return;}
   float R=mix(.38,1.5,clamp(dist/30.,0.,1.)); float sr=min(R*uPy*.5/dist,.22);
   for(int i=0;i<16;i++){ if(float(i)>=uN)break; float f=(float(i)+j)/uN; float an=float(i)*2.39996+j*6.2831; vec2 u=vUv+vec2(cos(an)*uR.y/uR.x,sin(an))*sr*sqrt(f); vec3 q=vp(u)-p; float l=length(q); o+=max(dot(n,q)/max(l,1e-3)-.09,0.)*smoothstep(R*1.6,R*.3,l); }
   float ao=clamp(1.-o/uN*2.6,0.,1.); gl_FragColor=vec4(mix(ao,1.,smoothstep(45.,70.,dist)),dist/100.,0.,1.); }`, { tD: { value: null }, uN: { value: 12 }, uPy: { value: 1 }, uR: { value: new THREE.Vector2() }, uZ: zU, uK: kU });
  mBlur = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 e;void main(){vec2 c=texture2D(t,vUv).xy;float s=c.x,w=1.;for(int i=0;i<8;i++){float a=float(i)*.785398+.39;vec2 q=texture2D(t,vUv+vec2(cos(a),sin(a))*(i%2==0?1.15:2.3)*e).xy;float k=exp(-abs(q.y-c.y)*220./(c.y*10.+.3));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`, { t: { value: null }, e: { value: new THREE.Vector2() } });
  mVol = mk(`varying vec2 vUv;uniform sampler2D tD;uniform highp sampler2DShadow tSh;uniform mat4 uVi,uSm;uniform vec3 uCam,uSunDir;uniform float uN;${ZF}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){ float z=lz(texture2D(tD,vUv).x); vec3 v=vec3((vUv*2.-1.)*uK*z,-z); float L=length(v); vec3 d=normalize((uVi*vec4(v,0.)).xyz); float M=min(L,30.); float j=ign(gl_FragCoord.xy); float s=0.; vec4 q0=uSm*vec4(uCam,1.),qd=uSm*vec4(d,0.);
   for(int i=0;i<20;i++){ if(float(i)>=uN)break; float t=(float(i)+j)/uN; t*=t; vec3 e=q0.xyz+qd.xyz*t*M; float k=1.; if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.&&e.z<1.) k=textureLod(tSh,e-vec3(0.,0.,.0012),0.); s+=k*2.*sqrt(t)*exp(-max(uCam.y+d.y*t*M,0.)*.10); }
   float g=.72,m=dot(d,uSunDir); float ph=(1.-g*g)/pow(max(1.+g*g-2.*g*m,1e-3),1.5)*.22+.10; gl_FragColor=vec4(s/uN*M*ph*.05,min(L,300.)/100.,0.,1.); }`, { tD: { value: null }, tSh: { value: null }, uVi: { value: new THREE.Matrix4() }, uSm: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uSunDir: U.uSunDir, uN: { value: 12 }, uZ: zU, uK: kU });
  mDown = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 e;uniform float f;vec3 g(vec2 o){vec3 c=min(texture2D(t,vUv+o*e).rgb,vec3(24.));if(f>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.9,l);}return c;}
  void main(){vec3 s=g(vec2(0))*4.+g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1));s+=(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*.5;gl_FragColor=vec4(s/10.,1.);}`, { t: { value: null }, e: { value: new THREE.Vector2() }, f: { value: 0 } });
  mUp = mk(`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 e;void main(){vec3 s=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);s+=texture2D(t,vUv+o*e).rgb*3.;}gl_FragColor=vec4(texture2D(b,vUv).rgb+s/16.*.85,1.);}`, { t: { value: null }, b: { value: null }, e: { value: new THREE.Vector2() } });
  /* alan derinliği yarım boyda: önce renk + bulanıklık çapı, sonra tek okumalı toplama */
  mDofA = mk(`varying vec2 vUv;uniform sampler2D tS,tA,tD;uniform vec2 e;uniform float uFocus,uDof,uAo;${ZF} void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(tS,vUv+vec2(i<2?-.5:.5,i%2==0?-.5:.5)*e).rgb,vec3(30.));c*=.25;if(uAo>.5)c*=mix(1.,texture2D(tA,vUv).x,.9);float d=min(lz(texture2D(tD,vUv).x),900.);gl_FragColor=vec4(c,clamp(abs(d-uFocus)/max(d,.2)*uDof,0.,1.));}`, { tS: { value: null }, tA: { value: null }, tD: { value: null }, e: { value: new THREE.Vector2() }, uFocus: { value: 5 }, uDof: { value: 0 }, uAo: { value: 1 }, uZ: zU, uK: kU });
  mDofB = mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 uR;uniform float uN;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){vec4 c0=texture2D(t,vUv);vec3 s=c0.rgb;float w=1.,cc=c0.a,j=h(gl_FragCoord.xy)*6.28;if(cc>.02)for(int i=1;i<27;i++){if(float(i)>=uN)break;float r=sqrt(float(i)/(uN-1.)),a=float(i)*2.39996+j;vec4 q=texture2D(t,vUv+vec2(cos(a)*uR.y/uR.x,sin(a))*r*cc*.011);float k=smoothstep(0.,1.,q.a/max(r*cc,1e-3)*1.15)*(1.+min(dot(q.rgb,vec3(.33)),4.)*.35);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,cc);}`, { t: { value: null }, uR: { value: new THREE.Vector2() }, uN: { value: 18 } });
  mFin = mk(`varying vec2 vUv;uniform sampler2D tS,tA,tB,tD,tV,tF;uniform vec3 uVol;uniform float uSh;uniform float uT,uBloom,uVig,uSat,uCon,uExp,uFocus,uDof,uFade,uCa,uGr,uFear,uStorm,uBars,uWhite,uAo;uniform vec3 uTint,uFadeC;uniform vec2 uR;uniform mat4 uPV;uniform float uMb,uHurt,uGlow,uStk,uNt;uniform sampler2D tK;uniform vec3 uGp[6],uGc[6],uSc,uUt;uniform float uRk;${ZF}
  vec3 rk(vec3 c){ vec3 l=vec3(dot(c,vec3(17.8824,43.5161,4.11935)),dot(c,vec3(3.45565,27.1554,3.86714)),dot(c,vec3(.0299566,.184309,1.46709))); if(uRk<1.5) l.x=2.02344*l.y-2.52581*l.z; else if(uRk<2.5) l.y=.494207*l.x+1.24827*l.z; else l.z=-.395913*l.x+.801109*l.y; vec3 s=vec3(dot(l,vec3(.0809444479,-.130504409,.116721066)),dot(l,vec3(-.0102485335,.0540193266,-.113614708)),dot(l,vec3(-.000365296938,-.00412161469,.693511405))); vec3 e=c-s; return uRk<2.5?c+vec3(0.,.7*e.r+e.g,.7*e.r+e.b)*.9:c+vec3(e.r+.7*e.b,e.g+.7*e.b,0.)*.9; }
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.432951)+.238081;return clamp(B*(a/b),0.,1.);}
  vec3 S(vec2 u){vec3 c=texture2D(tS,u).rgb;if(uAo>.5)c*=mix(1.,texture2D(tA,u).x,.9);if(uDof>0.){float d=min(lz(texture2D(tD,u).x),900.),k=clamp(abs(d-uFocus)/max(d,.2)*uDof,0.,1.);if(k>.10)c=mix(c,texture2D(tF,u).rgb,smoothstep(.10,.34,k));}return c;}
  void main(){ vec2 u=vUv; vec2 cc=u-.5;
   if(uFear>0.){u+=cc*dot(cc,cc)*-.10*uFear+vec2(sin(u.y*9.+uT*3.),cos(u.x*8.+uT*2.6))*.0016*uFear;}
   vec2 mv=vec2(0.); if(uMb>0.){ float z=lz(texture2D(tD,u).x); vec4 q=uPV*vec4((u*2.-1.)*uK*z,-z,1.); if(q.w>0.){ mv=(u-(q.xy/q.w*.5+.5))*uMb; mv*=smoothstep(.10,.55,abs(z-uFocus)/max(uFocus,.5)); float ml=length(mv); mv*=min(1.,.030/max(ml,1e-5)); } }
   vec3 c; float ca=uCa*(1.+4.*uFear); vec2 o=cc*dot(cc,cc)*ca*14.;
   if(uMb>0.&&dot(mv,mv)*uR.y*uR.y>1.){ float j=h(gl_FragCoord.xy); c=vec3(0.); for(int i=0;i<7;i++) c+=S(u+mv*((float(i)+j)/7.-.5)); c/=7.; }
   else { c=S(u); if(ca>.0001){c.r=mix(c.r,texture2D(tS,u+o).r,.6);c.b=mix(c.b,texture2D(tS,u-o).b,.6);} }
   if(uSh>0.&&uFear<.1){ vec2 e=.9/uR; vec3 m=(texture2D(tS,u+vec2(e.x,0.)).rgb+texture2D(tS,u-vec2(e.x,0.)).rgb+texture2D(tS,u+vec2(0.,e.y)).rgb+texture2D(tS,u-vec2(0.,e.y)).rgb)*.25; vec3 r0=texture2D(tS,u).rgb; vec3 dl=(r0-m)/(m+.12); c*=1.+clamp(dl,-.35,.35)*uSh; }
   if(uVol.x+uVol.y+uVol.z>0.) c+=uVol*texture2D(tV,u).x;
   c+=texture2D(tB,u).rgb*uBloom;
   if(uGlow>0.){ float z=lz(texture2D(tD,u).x); vec3 p=vec3((u*2.-1.)*uK*z,-z); float L=min(length(p),60.); vec3 rd=normalize(p); float ns=.72+.56*n2(rd.xy/max(-rd.z,.2)*5.+vec2(uT*.10,uT*-.05));
     for(int i=0;i<6;i++){ if(uGc[i].x+uGc[i].y+uGc[i].z<.001) continue; float b=dot(rd,uGp[i]); float hh=sqrt(max(dot(uGp[i],uGp[i])-b*b,0.)+.012); c+=uGc[i]*(atan((L-b)/hh)+atan(b/hh))/hh*uGlow*ns; } }
   if(uStk>0.){ vec3 s=vec3(0.); float w=0.; float jt=h(gl_FragCoord.xy+fract(uT)*7.)-.5; for(int i=-9;i<=9;i++){ float x=(float(i)+jt)/9.; float k=exp(-abs(x)*4.6); s+=max(texture2D(tK,u+vec2(x*.34,0.)).rgb-.06,0.)*k; w+=k; } c+=s/w*vec3(.45,.62,1.)*uStk; }
   if(uStorm>0.){float n=n2(vec2(u.x*3.-uT*7.,u.y*13.+sin(u.x*4.+uT)*1.5))*.45+n2(vec2(u.x*9.-uT*15.,u.y*85.+sin(u.x*7.)*2.))*.3+n2(vec2(u.x*70.-uT*60.,u.y*260.))*.25;c=mix(c,uSc*(.55+n*.7),uStorm*(.1+1.3*n*n));}
   c*=uExp; {float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,mix(.5,.95,smoothstep(0.,.5,l)));} c=aces(c*1.35*vec3(.97,1.02,1.)); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,uSat*(1.-.35*uFear)); c*=uTint; if(uNt>0.){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,c*mix(vec3(.80,.98,1.22),vec3(1.05,1.,.94),smoothstep(.04,.42,l)),uNt); }
   float v=dot(cc*vec2(1.,.92),cc)*2.4; c*=exp(-v*(uVig+.5*uFear)*1.7); c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),(uCon-1.)*2.2); c=c*.975+vec3(.020,.017,.017); c*=uUt; if(uRk>.5) c=clamp(rk(clamp(c,0.,1.)),0.,1.);
   c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*uGr; c=mix(c,vec3(1.,.94,.84),uWhite); { float hv=dot(cc,cc)*2.6; c=mix(c,vec3(.55,.03,.01),clamp(uHurt*hv,0.,.85)); } c=mix(c,uFadeC,uFade);
   if(uBars>0.){float b=uBars*max(0.,.5-uR.x/uR.y/2.39*.5); b=max(b,uBars*.06); c*=step(b,vUv.y)*step(vUv.y,1.-b);} gl_FragColor=vec4(c,1.);}`,
    { tS: { value: null }, tA: { value: null }, tB: { value: null }, tD: { value: null }, tF: { value: null }, uZ: zU, uK: kU, uT: U.uTime, uBloom: { value: 0 }, uVig: { value: 0 }, uSat: { value: 1 }, uCon: { value: 1 }, uExp: { value: 1 }, uFocus: { value: 5 }, uDof: { value: 0 }, uFade: { value: 0 }, uCa: { value: 0 }, uGr: { value: 0 }, uFear: { value: 0 }, uStorm: { value: 0 }, uBars: { value: 0 }, uWhite: { value: 0 }, uAo: { value: 1 }, uTint: { value: fx.tint }, uFadeC: { value: fx.fadeCol }, uPV: { value: new THREE.Matrix4() }, uMb: { value: 0 }, uHurt: { value: 0 }, uGlow: { value: 0 }, uStk: { value: 0 }, uNt: { value: 0 }, tK: { value: null }, uSc: { value: fx.stormC }, uGp: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 99)) }, uGc: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, tV: { value: null }, uVol: { value: new THREE.Vector3() }, uSh: { value: 0 }, uRk: { value: 0 }, uUt: { value: new THREE.Vector3(1, 1, 1) }, uR: { value: new THREE.Vector2() } });
}
const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o }), IKI = { format: THREE.RGFormat };
/** renk: kayan noktalı 11-11-10 bit; yarım kayan noktanın yarısı kadar bant genişliği ister */
const renk = () => R11 ? { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type } : {}; let R11 = true;
export function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(1); W = Math.max(2, Math.round(w * Q.dpr)); H = Math.max(2, Math.round(h * Q.dpr)); renderer.setSize(W, H, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  [rtS, rtAO, rtAO2, rtV, rtV2, rtD, rtD2, ...bl.flat()].forEach((r) => r && r.dispose()); bl = [];
  rtS = RT(W, H, { ...renk(), depthBuffer: true, samples: Q.msaa }); rtS.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
  rtAO = RT(W / 2, H / 2, IKI); rtAO2 = RT(W / 2, H / 2, IKI); const vk = Q.level > 2 ? 2 : 3; rtV = RT(W / vk, H / vk, IKI); rtV2 = RT(W / vk, H / vk, IKI); rtD = RT(W / 2, H / 2); rtD2 = RT(W / 2, H / 2, renk()); let a = W / 2, b = H / 2; for (let i = 0; i < (Q.level ? 6 : 4) && (!i || Math.min(a, b) > 8); i++) { bl.push([RT(a, b, renk()), RT(a, b, renk())]); a /= 2; b /= 2; }
}
export const sahneRT = () => rtS, gokDokulari = () => Object.values(gokT), golgeli = () => { const L = []; scene.traverse((o) => { if (o.isLight && o.castShadow && o !== sun && o !== sunF) L.push(o); }); return L; };
function pass(m, rt) { quad.material = m; renderer.setRenderTarget(rt); renderer.render(quad, qcam); }
const pvM = new THREE.Matrix4(), tmM = new THREE.Matrix4(); let rtF, rtP, mCopy, pvOk = 0;
export function render() {
  olcBas(); renderer.info.reset(); gozYeri(camera.position, [.006, .0045, .0036, .003][Q.level]); const sa = renderer.shadowMap.autoUpdate, G0 = Q.yuk; if (mirrorF?.(W, H)) renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rtS); renderer.clear(); renderer.render(scene, camera);
  renderer.shadowMap.autoUpdate = false; { const p = camera.projectionMatrix.elements; zU.value.set(p[14], p[10]); kU.value.set(1 / p[0], 1 / p[5]); }
  const ao = Q.ao && G0 < 2; if (ao) {
    mAO.uniforms.uN.value = Q.aoN; mAO.uniforms.tD.value = rtS.depthTexture; mAO.uniforms.uPy.value = camera.projectionMatrix.elements[5]; mAO.uniforms.uR.value.set(rtAO.width, rtAO.height); pass(mAO, rtAO);
    mBlur.uniforms.t.value = rtAO.texture; mBlur.uniforms.e.value.set(1 / rtAO.width, 1 / rtAO.height); pass(mBlur, rtAO2);
  }
  const sm = sun.shadow.map, vol = Q.vol > 0 && G0 < 1 && fx.vol > .001 && fx.storm < .95 && sm && sm.depthTexture && gvO && U.uUnder.value < .9;
  if (vol) { const v = mVol.uniforms; v.tD.value = rtS.depthTexture; v.tSh.value = sm.depthTexture; v.uVi.value.copy(camera.matrixWorld); v.uSm.value.copy(sun.shadow.matrix); v.uCam.value.copy(camera.position); v.uN.value = Q.vol; pass(mVol, rtV); mBlur.uniforms.t.value = rtV.texture; mBlur.uniforms.e.value.set(1.2 / rtV.width, 1.2 / rtV.height); pass(mBlur, rtV2); }
  let src = rtS, i = 0; for (const [d] of bl) { mDown.uniforms.t.value = src.texture; mDown.uniforms.e.value.set(1 / src.width, 1 / src.height); mDown.uniforms.f.value = i++ === 0 ? 1 : 0; pass(mDown, d); src = d; }
  for (let k = bl.length - 2; k >= 0; k--) { mUp.uniforms.t.value = src.texture; mUp.uniforms.b.value = bl[k][0].texture; mUp.uniforms.e.value.set(1 / src.width, 1 / src.height); pass(mUp, bl[k][1]); src = bl[k][1]; }
  const dof = Q.dof && G0 < 3 && fx.dof > .24 ? fx.dof : 0; if (dof) { const a = mDofA.uniforms, b = mDofB.uniforms; a.tS.value = rtS.texture; a.tA.value = rtAO2.texture; a.tD.value = rtS.depthTexture; a.e.value.set(1 / W, 1 / H); a.uFocus.value = fx.focus; a.uDof.value = dof; a.uAo.value = ao ? 1 : 0; pass(mDofA, rtD); b.t.value = rtD.texture; b.uR.value.set(rtD.width, rtD.height); b.uN.value = Q.dofN; pass(mDofB, rtD2); }
  const u = mFin.uniforms; u.tS.value = rtS.texture; u.tA.value = rtAO2.texture; u.tB.value = src.texture; u.tD.value = rtS.depthTexture; u.tF.value = rtD2.texture; u.uAo.value = ao ? 1 : 0;
  u.uBloom.value = fx.bloom * .35 * O.bloom; u.uVig.value = fx.vig * O.vin; u.uSat.value = fx.sat * O.doy; u.uCon.value = fx.contrast + (O.kontrast - 1); u.uRk.value = O.renk; u.uUt.value.set(1 + O.sicak * .10, 1 + O.sicak * .012, 1 - O.sicak * .13); u.uExp.value = cur.exp * goz.e * fx.expo * O.parlak * (1 + .25 * U.uUnder.value); u.tV.value = rtV2.texture; { const k = vol ? fx.vol * (1 - U.uUnder.value) * (1 - fx.storm) : 0; u.uVol.value.set(U.uSunCol.value.r * k, U.uSunCol.value.g * k, U.uSunCol.value.b * k); } u.uSh.value = Q.level > 0 ? .55 : .35; u.uFocus.value = fx.focus; u.uDof.value = dof; u.uFade.value = fx.fade; u.uCa.value = fx.ca * O.ca * (Q.level > 2 ? .4 : 1); u.uGr.value = fx.grain * O.gren; u.uFear.value = fx.fear; u.uStorm.value = fx.storm; u.uBars.value = fx.bars; u.uWhite.value = fx.white; u.uR.value.set(W, H);
  tmM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); if (fx.grab) pvOk = 0; u.uPV.value.multiplyMatrices(pvM, camera.matrixWorld); u.uMb.value = Q.level > 0 && G0 < 2 && pvOk ? fx.mb * O.mb : 0; pvM.copy(tmM); pvOk = 1; u.uHurt.value = fx.hurt * O.hasar; u.uGlow.value = Q.level > 0 ? fx.glow * .0052 * O.hale : 0; u.uStk.value = Q.level > 1 && G0 < 3 ? fx.streak : 0; u.uNt.value = fx.night; u.tK.value = (bl[3] || bl[0])[0].texture; for (let k = 0; k < 6; k++) { const l = fx.lights[k]; if (l && fx.glow) { u.uGp.value[k].copy(l.position).applyMatrix4(camera.matrixWorldInverse); u.uGc.value[k].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity); } else u.uGc.value[k].set(0, 0, 0); }
  if (fx.film || fx.mix > 0) { // çekimler arası erime: önceki kare saklanır
    if (!rtF || rtF.width !== W || rtF.height !== H) { rtF?.dispose(); rtP?.dispose(); rtF = RT(W, H, { type: THREE.UnsignedByteType }); rtP = RT(W, H, { type: THREE.UnsignedByteType }); fx.mix = 0; } if (fx.grab) { [rtF, rtP] = [rtP, rtF]; fx.grab = 0; }
    pass(mFin, rtF); mCopy ||= mk('varying vec2 vUv;uniform sampler2D a,b;uniform float k;void main(){vec3 x=texture2D(a,vUv).rgb;if(k>0.){vec3 y=texture2D(b,vUv).rgb;float l=dot(y,vec3(.3,.6,.1));x=mix(x,y,clamp(k*1.25-.12+(l-.5)*.22*sin(k*3.1416),0.,1.));}gl_FragColor=vec4(x,1.);}', { a: { value: null }, b: { value: null }, k: { value: 0 } }); mCopy.uniforms.a.value = rtF.texture; mCopy.uniforms.b.value = rtP.texture; { const e = fx.mix; mCopy.uniforms.k.value = e * e * (3 - 2 * e); } pass(mCopy, null); } else { fx.grab = 0; pass(mFin, null); }
  renderer.shadowMap.autoUpdate = sa; olcSon();
}

/* ---------- akıcılık yöneticisi: ekran kartı neyi kaldırıyorsa onu çizer ---------- */
let tq, tqS = [], tqA = null, tqN = 0, gpuT = 0; /** kart süresi sayacı (tarayıcı izin veriyorsa) */
function olcBas() { const gl = renderer.getContext(); if (tq === undefined) { try { tq = TELE ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch (e) { tq = null; } } if (!tq) return; const boz = tqS.length && gl.getParameter(tq.GPU_DISJOINT_EXT); while (tqS.length && gl.getQueryParameter(tqS[0], gl.QUERY_RESULT_AVAILABLE)) { const q = tqS.shift(), n = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); if (!boz && n > .05 && n < 400) gpuT = gpuT ? gpuT + (n - gpuT) * .35 : n; } if (++tqN % 5 || tqS.length > 3) return; tqA = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, tqA); }
function olcSon() { if (!tqA) return; renderer.getContext().endQuery(tq.TIME_ELAPSED_EXT); tqS.push(tqA); tqA = null; }
const TELE = matchMedia('(pointer:coarse)').matches; let ft = 16, say = [], top = 0, iyi = 0, tavan = 9, tavT = 0, zorla = 0, simdiki = 0, uzun = 0, bitik = 0;
export const stats = () => ({ fps: Math.round(1000 / ft), w: W, h: H, gpu: gpuT, yuk: Q.yuk, dpr: Q.dpr });
/** yük: 0 tam … 4 en hafif. Çözünürlük yetmezse sırayla ışık huzmesi, köşe gölgesi, alan derinliği, uzaktaki ayrıntı bırakılır */
export function yukKoy(y) { Q.yuk = Math.max(0, Math.min(4, y)); Q.uzak = [1, .86, .74, .62, .5][Q.yuk]; }
const alt = () => Math.min(Q.max, Q.lo * (Q.yuk > 3 ? .8 : 1));
/** gerçek kare süresi (sn) ile her karede çağrılır */
export function adapt(dt) {
  const ms = dt * 1000; ft += (Math.min(ms, 200) - ft) * .06; simdiki += dt; if (!O.uyar) return; /* tek uzun kare (sekme değişti) sayılmaz, üst üste gelirse kart gerçekten yetişemiyordur */ if (ms > 260 && (ms > 2500 || ++uzun < 3)) { say.length = 0; top = 0; return; } if (ms <= 260) uzun = 0; say.push(ms); top += ms; if (top < 380 || (say.length < 9 && top < 900)) return; if (Q.yuk > 3 && ft > 34 && Q.level > 0) { if (++bitik === 9 && !(O.q >= 0)) try { /* en hafif hâl bile yetmedi: bir sonraki açılış bir alt ayarla */ localStorage.setItem('kayip-sehir-kart', Q.level - 1); } catch (e) { } } else if (bitik < 9) bitik = 0;
  say.sort((a, b) => a - b); const n = Math.max(1, Math.round(say.length * .88)); let o = 0; for (let i = 0; i < n; i++) o += say[i]; o /= n; say.length = 0; top = 0; const hd = O.fps && O.fps < 58 ? 1000 / O.fps : 16.8, zor = o > hd * 1.13, g = gpuT;
  if (zor || (g > hd * .93 && o > hd * 1.04)) {
    if (iyi < 0 || simdiki - tavT < 4) { tavan = Math.min(tavan, Q.dpr * .97); } iyi = 0; const t = g > 1 ? Math.max(g, o > hd * 1.5 && g > hd * .6 ? o * .8 : g) : o, isl = g > 1 && g < hd * .6; /* kart boş ama kare geç: iş işlemcide, çözünürlük düşürmek boşuna */
    if (isl) { if (++zorla > 1 && Q.yuk < 4) { zorla = 0; yukKoy(Q.yuk + 1); farDirty(); } return; } zorla = 0;
    const l = alt(), y = Math.max(l, Q.dpr * Math.max(.72, Math.min(.94, Math.sqrt(hd * .82 / t)))); if (y < Q.dpr - .012) { Q.dpr = y; resize(); } else if (Q.yuk < 4) { yukKoy(Q.yuk + 1); if (Q.yuk === 3) resize(); }
  } else { zorla = 0; iyi = Math.max(0, iyi) + 1; const bol = g > 1 ? g < hd * .62 : iyi > 6; if (simdiki - tavT > 40) tavan = Math.max(tavan, Q.dpr * 1.12);
    if (iyi > 4 && bol) { if (Q.yuk > 0) { yukKoy(Q.yuk - 1); if (Q.yuk === 2) resize(); iyi = 0; tavT = simdiki; } else if (Q.dpr < Math.min(Q.max, tavan) - .02) { const k = g > 1 ? Math.min(1.16, Math.sqrt(hd * .74 / g)) : 1.07; if (k > 1.02) { Q.dpr = Math.min(Q.max, tavan, Q.dpr * k); resize(); } iyi = 0; tavT = simdiki; } } }
}
export function applyShadows() { const mx = renderer.capabilities.maxTextureSize; for (const [l, n] of [[sun, Q.shadow], [sunF, Q.far]]) { l.shadow.mapSize.setScalar(Math.min(n, mx)); l.shadow.map?.dispose(); l.shadow.map = null; } farDirty(); }
export function gpuName() { try { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '').replace(/^ANGLE \((.*)\)$/, '$1').replace(/^[^,]*, */, '').replace(/ *(\(0x|Direct3D|vs_|OpenGL).*$/i, ''); } catch (e) { return ''; } }
/** ekran kartı yerine işlemciyle mi çiziliyor (tarayıcıda donanım hızlandırma kapalı) */
export const yazilimKart = () => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpuName());
const bek = (rt) => { const gl = renderer.getContext(), b = new Uint8Array(4); renderer.setRenderTarget(rt); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); };
/** kısa deneme: kart saniyede kaç milyar işlem yapıyor (yaklaşık). Oyunun hangi ayarla açılacağını bu belirler */
export async function kartPuani() {
  if (yazilimKart()) return 5; const d = new Uint8Array(64 * 64 * 4).map((_, i) => (i * 7919) >> 3 & 255), t = new THREE.DataTexture(d, 64, 64); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const rt = RT(1024, 1024, { type: THREE.UnsignedByteType }), m = mk('varying vec2 vUv;uniform sampler2D t;void main(){vec4 v=vec4(vUv,vUv.yx);const mat4 M=mat4(.7,.2,-.4,.3,-.3,.6,.2,.5,.4,-.5,.7,.1,.1,.3,-.2,.8);for(int i=0;i<48;i++){v=v*M+vec4(.31,.47,.11,.73);v-=floor(v*.25)*4.;v.xy+=texture2D(t,vUv*7.+v.zw*.004).xy*.1;}gl_FragColor=v*.25;}', { t: { value: t } }), F = 48 * 46; let p = 0;
  const kos = (n) => { const a = performance.now(); for (let i = 0; i < n; i++) pass(m, rt); bek(rt); return performance.now() - a; }; try { kos(1); let n = 2, s = kos(n); for (let i = 0; i < 6 && s < 42; i++) { n = Math.min(900, Math.ceil(n * Math.max(1.5, Math.min(10, 62 / Math.max(s, .8))))); s = kos(n); await new Promise((r) => setTimeout(r, 0)); } p = 1.048576e6 * n * F / (s * 1e6); } catch (e) { p = 0; } rt.dispose(); m.dispose(); t.dispose(); renderer.setRenderTarget(null); return p;
}
/** sahnenin kendisiyle ölç: çözünürlüğü daha ilk karede doğru yerden başlat */
export function sahneOlc(n = 2) { render(); bek(null); const a = performance.now(); for (let i = 0; i < n; i++) render(); bek(null); return (performance.now() - a) / n; }
export function basla(ms) { gpuT = 0; tavan = 9; iyi = 0; if (!O.uyar) return; let y = 0; if (ms > 13) { let d = Q.dpr * Math.sqrt(12 / ms); while (d < alt() && y < 4) { y++; yukKoy(y); d *= 1.13; } Q.dpr = Math.max(alt(), Math.min(Q.max, d)); } resize(); }
