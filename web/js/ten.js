// Ten ve kumaş: ışığı içine alan deri, dokuması görünen bez, meşin
import * as THREE from '../vendor/three.module.js';
import { P, U, Q } from './core.js';
import { GUZEL } from './geo.js';
import { itPar, itGl, haPar, haGl } from './govde.js';
let kT = null; export async function kumasDoku() { if (!GUZEL()) return; const t = await new THREE.TextureLoader().loadAsync('assets/tex/kumas.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; kT = t; }
const GRN = `float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** bir uv birimi kaç metre */
function uvM(g) { const p = g.attributes.position, u = g.attributes.uv, ix = g.index; let a = 0, b = 0; const n = ix ? ix.count : p.count, st = Math.max(3, Math.floor(n / 1500 / 3) * 3), I = (k) => ix ? ix.getX(k) : k, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let i = 0; i + 2 < n; i += st) { const x = I(i), y = I(i + 1), z = I(i + 2); A.fromBufferAttribute(p, x); B.fromBufferAttribute(p, y).sub(A); C.fromBufferAttribute(p, z).sub(A); a += B.cross(C).length(); b += Math.abs((u.getX(y) - u.getX(x)) * (u.getY(z) - u.getY(x)) - (u.getX(z) - u.getX(x)) * (u.getY(y) - u.getY(x))); } return Math.sqrt(a / Math.max(b, 1e-9)); }
/* kenar ışığı; katlanıp gözden dönen yüz ve kumaşın içi parlamaz */ const kenar = (a, b, ic) => `#include <emissivemap_fragment>\n${ic ? 'if(!gl_FrontFacing) diffuseColor.rgb*=.40;' : ''}{ float nv=dot(normalize(vViewPosition),normal),rim=pow(1.-max(nv,0.),3.)*smoothstep(-.28,-.02,nv)${ic ? '*(gl_FrontFacing?1.:0.)' : ''}; totalEmissiveRadiance+=diffuseColor.rgb*fogColor*(${a}+${b}*rim); /* katlanan üçgende yumuşak normal gözden döner, arkadan gelen güneş sahte parlar: orada üçgenin kendi yönü geçerlidir */ if(nv<.05){ vec3 gn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,gn,smoothstep(.05,-.18,nv))); } }`;
/** yüz: göz ortası ve göz arası (nesne uzayı) */
export function tenMat(mt, a) {
  const g = GUZEL(), y = a.yuzO || { c: new THREE.Vector3(0, 9, 0), s: .06 }; mt.roughness = .50; mt.normalScale?.set(.62, .62); mt.envMapIntensity = g ? 1 : 1.35; if (mt.map) mt.map.anisotropy = 8;
  P(mt, (s) => {
    s.uniforms.uYc = { value: y.c }; s.uniforms.uYs = { value: y.s }; s.uniforms.uKz = a.kizar ||= { value: 0 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = '#define ARKA\n' + s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 uYc;uniform float uYs,uKz;float gDu,gKu;' + GRN + 'float gz(vec3 p){return ns(p*1150.)*.6+ns(p*2300.+7.)*.4;}')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 f=(vO-uYc)/uYs; float on=smoothstep(-.1,.5,f.z+.4); gDu=smoothstep(.62,.40,length(vec2(f.x*.92,(f.y+1.32)*1.75)))*on; gKu=smoothstep(1.5,.9,length(vec2(f.x*.5,f.y+1.6)))*0.;
          float yn=smoothstep(.52,.20,length(vec2(abs(f.x)-.62,f.y+.62)))*on; float l=dot(diffuseColor.rgb,vec3(.3,.5,.2)); diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,1.10); diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,.84,.80),gDu*.75); diffuseColor.rgb*=mix(vec3(1.),vec3(1.18,.90,.84),yn*(.35+.65*uKz));
          float bn=ns(vO*62.)*.6+ns(vO*190.)*.4; diffuseColor.rgb*=.94+.12*bn; }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float vd=length(vViewPosition),gzk=smoothstep(3.2,.7,vd); { vec3 f=(vO-uYc)/uYs; float yag=smoothstep(1.1,.2,length(vec2(f.x*1.5,max(f.y-.3,0.)*.9)))*smoothstep(-1.15,-.5,f.y); roughnessFactor*=mix(1.,.80+.42*ns(vO*260.),gzk); roughnessFactor*=1.-.14*yag; roughnessFactor=mix(roughnessFactor,.34,gDu*.75); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gzk>.01){ vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); float h0=gz(vO),hx=gz(vO+dFdx(vO))-h0,hy=gz(vO+dFdy(vO))-h0; vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.00017*gzk*(1.-gDu*.7)); }')
      .replace('#include <emissivemap_fragment>', kenar(g ? '.05' : '.26', g ? '.42' : '.8'))
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        #if NUM_DIR_LIGHTS > 0
        { vec3 sd=directionalLights[0].direction,Vw=normalize(vViewPosition); float nl=dot(normal,sd),n0=max(nl,0.); vec3 w=vec3(.34,.12,.055); vec3 wr=clamp((vec3(nl)+w)/(1.+w),0.,1.); wr=wr*wr*(1.3-.3*wr); vec3 lc=directionalLights[0].color; float sh=dot(directLight.color,vec3(1.))/max(dot(lc,vec3(1.)),1e-4); float sk=mix(.24,1.,clamp(sh,0.,1.));
          reflectedLight.directDiffuse+=RECIPROCAL_PI*diffuseColor.rgb*max(wr-vec3(n0),0.)*lc*sk;
          vec3 H=normalize(sd+Vw); float nh=max(dot(normal,H),0.),a2=.020; float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.)),F=.028+.972*pow(1.-max(dot(Vw,H),0.),5.); reflectedLight.directSpecular+=lc*sh*n0*D*F*.16*(.6+.8*gDu);
          vec3 f=(vO-uYc)/uYs; float kl=smoothstep(1.24,1.37,abs(f.x))*smoothstep(-1.0,-.75,f.y)*smoothstep(.45,.15,f.y)*smoothstep(-1.2,-1.42,f.z)*step(-2.6,f.z); float ar=pow(max(dot(-Vw,sd),0.),1.5); reflectedLight.directDiffuse+=lc*vec3(.42,.060,.018)*kl*ar*.30; }
        #endif
        #if NUM_POINT_LIGHTS > 0
        { IncidentLight pw; for(int i=0;i<NUM_POINT_LIGHTS;i++){ if(dot(pointLights[i].color,vec3(1.))<.01) continue; getPointLightInfo(pointLights[i],geometryPosition,pw); float nl=dot(normal,pw.direction); vec3 w=vec3(.36,.13,.06); vec3 wr=clamp((vec3(nl)+w)/(1.+w),0.,1.); wr=wr*wr*(1.3-.3*wr); reflectedLight.directDiffuse+=RECIPROCAL_PI*diffuseColor.rgb*max(wr-vec3(max(nl,0.)),0.)*pw.color*.8; } }
        #endif`);
  }, 'ten' + (g ? 1 : 0));
}
/** tip: 0 penye, 1 keten, 2 meşin */
export function kumasMat(mt, mesh, tip, o = {}) {
  const g = GUZEL() && kT; if (tip < 2) mt.side = THREE.DoubleSide; /* katlanınca kumaşın içi görünür, delik değil */ mt.envMapIntensity = g ? .9 : 1.35; if (mt.map) mt.map.anisotropy = 8; const om = uvM(mesh.geometry), bo = [.264, .271, .40][tip];
  P(mt, (s) => {
    if (o.it) { for (const n in o.it) if (n !== 'halka') s.uniforms[n] = o.it[n]; const h = o.it.halka; s.vertexShader = h ? s.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + haPar.replace('#include <common>', '')).replace('#include <skinning_vertex>', haGl) : s.vertexShader.replace('#include <common>', itPar).replace('#include <skinning_vertex>', itGl); }
    if (g) { Object.assign(s.uniforms, { tKu: { value: kT }, uKc: { value: new THREE.Vector3(+(tip === 0), +(tip === 1), +(tip === 2)) }, uKt: { value: om / bo * (o.sik || 1) }, uKs: { value: o.guc ?? [.55, .75, .45][tip] } });
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tKu;uniform vec3 uKc;uniform float uKt,uKs;float gKh,gKf;')
        .replace('#include <map_fragment>', `#include <map_fragment>\n gKf=smoothstep(4.5,.9,length(vViewPosition)); gKh=dot(texture2D(tKu,vMapUv*uKt).rgb,uKc); diffuseColor.rgb*=mix(1.,${tip === 2 ? '.80+.38*gKh' : '.60+.82*gKh'},gKf*.8);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor=${tip === 2 ? 'clamp(roughnessFactor*(1.15-.4*gKh),.30,1.)' : 'max(roughnessFactor,.88)'};`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n#if defined( USE_NORMALMAP_TANGENTSPACE )\n if(gKf>.01){ float e=1./900.; vec2 w=vMapUv*uKt; float hx=dot(texture2D(tKu,w+vec2(e,0.)).rgb,uKc)-gKh,hy=dot(texture2D(tKu,w+vec2(0.,e)).rgb,uKc)-gKh; normal=normalize(normal-(tbn[0]*hx+tbn[1]*hy)*uKs*gKf*1.9); }\n#endif`); }
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', kenar(g ? '.05' : '.26', g ? '.5' : '.8', tip < 2));
    if (g && tip < 2) s.fragmentShader = '#define ARKA\n' + s.fragmentShader.replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      { vec3 sd=directionalLights[0].direction; float nl=dot(normal,sd); float nv=dot(normalize(vViewPosition),normal),fz=pow(1.-max(nv,0.),2.5)*smoothstep(-.28,-.02,nv)*(gl_FrontFacing?1.:0.); float w=clamp((nl+.18)/1.18,0.,1.)-max(nl,0.); reflectedLight.directDiffuse+=RECIPROCAL_PI*diffuseColor.rgb*directLight.color*(max(w,0.)*.8+fz*clamp(nl+.35,0.,1.)*.75); }
      #endif`);
  }, 'kumas' + tip + (g ? 1 : 0) + (mt.normalMap ? 'n' : '') + (o.it ? o.it.halka ? 'h' : 'i' : ''));
}
