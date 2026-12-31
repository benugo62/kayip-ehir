// Hatıralar: kum taneleri yükselir, insan olur, yaşar ve rüzgâra karışır
import * as THREE from '../vendor/three.module.js';
import { P, U, Q, scene, camera, mods, fx, setTOD, cur } from './core.js';
import { T, rng } from './geo.js';
import { groundH, floorAt } from './world.js';
import { Actor, models } from './actors.js';
import * as A from './audio.js';
import { ui } from './ui.js';
import { G, boy, player, say, after, shake, dust, ss, cl, damp } from './game.js';
import { playCine } from './cine.js';

const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), _p = new V(), _q = new V();
export const sU = { uD: { value: 1 }, uGl: { value: 1 }, uWd: { value: new V(.9, .25, .35) } };
export function sandMat(o = {}) { // dağılan kum gövde
  const u = o.u || sU, m = new THREE.MeshStandardMaterial({ color: o.color || '#d8a765', roughness: .95, side: THREE.DoubleSide, normalMap: T.sand_n });
  return P(m, (s) => {
    s.uniforms.uD = u.uD; s.uniforms.uGl = u.uGl; s.uniforms.tN = { value: T.noise }; s.uniforms.uK = { value: o.k || 1 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform float uD,uGl,uTime,uK;uniform sampler2D tN;
      float tri(vec3 p){return (texture2D(tN,p.xy).r+texture2D(tN,p.yz+.3).g+texture2D(tN,p.zx+.6).b)/3.;}`)
      .replace('#include <map_fragment>', `vec3 q=vO*uK; float n=tri(q*1.3+vec3(0.,-uTime*.05,0.))*.6+tri(q*5.)*.4; float th=mix(.30,.72,uD)+(.5-clamp(q.y/1.8,0.,1.))*-.10*uD; float rim=smoothstep(th,th+.10,n); if(uD>.985||n<th) discard; diffuseColor.rgb*=(.55+.9*tri(q*9.))*(.75+.35*sin(q.y*70.+n*22.-uTime*3.));`)
      .replace('#include <emissivemap_fragment>', 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.); totalEmissiveRadiance+=vec3(1.,.52,.16)*uGl*((1.-rim)*1.5+fr*.55+.05);');
  }, 'kum');
}
/* ---- kum taneleri ---- */
const N = () => [1400, 2600, 4200, 8000][Q.level]; let pts, P0, gA; const act = []; // act: sahnedeki kum aktörler
function initGrains() {
  const n = N(), g = new THREE.BufferGeometry(), r = rng(91); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n), 1)); gA = []; for (let i = 0; i < n; i++) gA.push({ d: r(), a: r() * 6.28, h: r(), s: .3 + r() * .8, o: r(), R: .5 + r() * 2.2, w: r() < .34, vi: r(), jx: r() - .5, jy: r() - .5, jz: r() - .5 });
  pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx: { value: 1 }, uC: { value: new THREE.Color('#ffc274') }, uGl: sU.uGl }, vertexShader: 'attribute float aA;uniform float uPx;varying float vA;void main(){vec4 e=modelViewMatrix*vec4(position,1.);vA=aA;gl_Position=projectionMatrix*e;gl_PointSize=clamp(uPx*9./max(-e.z,.3),1.,9.*uPx);}', fragmentShader: 'uniform vec3 uC;uniform float uGl;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uC*(.35+uGl*.95),smoothstep(.5,.15,d)*vA);}' })); pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false; scene.add(pts);
}
export class Sand {
  /** name: father|mother|boy|skeleton */
  constructor(name) { const a = this.a = new Actor(name, { clone: true, lo: true }); a.noFeet = true; a.meshes = a.meshes.filter((m) => { const drop = /eyes|teeth|eyelash|eyebrow/.test(m.name); if (drop) m.visible = false; return !drop; }); this.u = { uD: { value: 1 }, uGl: sU.uGl }; const mt = sandMat({ u: this.u }); a.meshes.forEach((m) => { m.material = mt; m.castShadow = true; }); this.f = 0; this.want = 0; this.sp = .5; a.show(false); this.tot = a.meshes.reduce((s, m) => s + m.geometry.attributes.position.count, 0); }
  at(x, z, yaw, y) { this.a.pos.set(x, y ?? Math.max(0, floorAt(x, z, player.pos.y)), z); this.a.face(yaw); return this; }
  form(sp = .5) { this.want = 1; this.sp = sp; if (!act.includes(this)) act.push(this); this.a.show(true); return this; }
  melt(sp = .5) { this.want = 0; this.sp = sp; }
  kill() { this.f = this.want = 0; this.a.show(false); const i = act.indexOf(this); if (i >= 0) act.splice(i, 1); }
}
export const pool = {}; export const sand = (n) => pool[n] ||= new Sand(n.replace(/\d+$/, ''));
let ph = 0; export function upSand(dt) {
  if (!act.length) { if (pts?.visible) pts.visible = false; return; } if (!pts) initGrains(); pts.visible = true; pts.material.uniforms.uPx.value = Q.dpr; ph += dt; const pa = pts.geometry.attributes.position, aa = pts.geometry.attributes.aA, n = gA.length, K = act.length, half = (upSand.k = !upSand.k) ? 0 : 1;
  for (const s of act) { s.f += cl(s.want - s.f, -dt * s.sp, dt * s.sp); s.u.uD.value = 1 - ss(.38, 1, s.f) * .97; s.a.update(dt); s.a.root.updateMatrixWorld(true); }
  for (let i = half; i < n; i += 2) { const q = gA[i], s = act[i % K], e = ss(q.d * .55, q.d * .55 + .42, s.f); if (s.f < .002) { aa.array[i] = 0; continue; } if (q.sk !== s) { q.sk = s; let k = q.vi * s.tot | 0; for (const m of s.a.meshes) { const c = m.geometry.attributes.position.count; if (k < c) { q.m = m; q.k = k; break; } k -= c; } }
    if (e > .01) { _p.fromBufferAttribute(q.m.geometry.attributes.position, q.k); q.m.applyBoneTransform(q.k, _p); _p.applyMatrix4(q.m.matrixWorld); } const b = s.a.pos, sw = q.a + ph * (1.2 + q.s * 1.6), R = q.R * (1 - e * .8); _q.set(b.x + Math.cos(sw) * R, b.y + .02 + q.h * q.h * 2.4 * Math.min(1, s.f * 2.4) * (1 - e * .5), b.z + Math.sin(sw) * R); if (e > .01) _q.lerp(_p, e); let al = Math.min(1, s.f * 5) * .75;
    if (q.w && e > .6) { const t = (ph * q.s * .55 + q.o) % 1; _q.x += (sU.uWd.value.x * t * 1.1 + q.jx * t * .5); _q.y += (sU.uWd.value.y * t + Math.sin(t * 7 + q.a) * .05 * t); _q.z += (sU.uWd.value.z * t * 1.1 + q.jz * t * .5); al *= Math.sin(Math.min(1, t * 1.2 + .1) * Math.PI) ** .6; } else { _q.x += q.jx * .012; _q.y += q.jy * .012; _q.z += q.jz * .012; if (e > .9) al *= .55; } pa.setXYZ(i, _q.x, _q.y, _q.z); aa.array[i] = al; }
  pa.needsUpdate = aa.needsUpdate = true; for (let i = act.length - 1; i >= 0; i--) if (act[i].f <= 0 && act[i].want === 0) act[i].kill();
}
export function clearSand() { while (act.length) act[0].kill(); if (pts) pts.visible = false; }
/* ================= SAHNELER ================= */
const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
/** ortak: ışık kısılır, müzik değişir, kum yükselir */
export function memory(id, C, done) { // C: {x, z, y, yaw}  sahnenin merkezi ve yönü
  const back = { px: player.pos.x, pz: player.pos.z, py: player.pos.y, yaw: player.yaw }, s = Math.sin(C.yaw || 0), c = Math.cos(C.yaw || 0), y0 = C.y ?? 0, L = (x, y, z) => v(C.x + x * c + z * s, y0 + y, C.z - x * s + z * c), yw = (a) => a + (C.yaw || 0);
  const lamp = G.lamp; let sm = 1; const mood = (dt) => { sm = damp(sm, .16, 1.6, dt); mods.sunMul = sm; mods.envMul = .30 + sm * .45; G.key = L(0, 1.5, .8); G.keyI = 4.5 * (1 - sm); };
  const put = (n, x, z, yaw, clip = 'idle', ts = .5) => { const S = sand(n); const p = L(x, 0, z); S.at(p.x, p.z, yw(yaw), y0 || undefined); S.a.play(clip, ts, 6, { snap: true, restart: true, at: 0 }); S.a.lookAt(null); return S; };
  const walk = (S, sp) => { S.a.play('walk', sp / (S.a.meta.walk?.speed || 1), 6); }, adv = (S, sp, dt) => { S.a.pos.x += Math.sin(S.a.yaw) * sp * dt; S.a.pos.z += Math.cos(S.a.yaw) * sp * dt; };
  const bp = L(C.bx ?? 0, 0, C.bz ?? 3.1); player.pos.set(bp.x, y0, bp.z); boy.pos.copy(player.pos); boy.face(yw(Math.PI)); boy.play('idle', .4, 4); boy.lookAt(L(0, 1.2, 0), 1); boy.mood({ wide: .8, open: .2 });
  const sub = (t, d, w) => ui.sub(t, d, w), S = []; const first = { d: 4.2, on() { A.music('ani', .85, 1.2); A.sfx('whisper', .35); A.sfx('storm', .16, { dur: 4 }); dust(L(0, 0, 0), 10, 1.6, 1.2, .3, 4); }, p: (k) => L(1.7 - k * .5, 1.0 + k * .15, 4.0 - k * .3), l: (k) => L(0, .4 + k * .75, 0), fov: [40, 36], dof: .5, f: () => camera.position.distanceTo(L(0, 1, 0)), up: (t, dt) => mood(dt) };
  const wrap = (sh) => { const u = sh.up; return { ...sh, up(t, dt, k) { mood(dt); u?.(t, dt, k); } }; }, react = (t, txt, m, d = 4.2) => wrap({ d, on() { boy.mood(m); boy.pos.copy(bp); if (txt) after(t, () => { boy.talk = 1.4; sub(txt, d - t, 'AMARİ'); }); }, p: (k) => { const h = boy.pos; return v(h.x + Math.sin(yw(Math.PI) + .42) * (1.15 - k * .15), y0 + 1.17, h.z + Math.cos(yw(Math.PI) + .42) * (1.15 - k * .15)); }, l: () => v(bp.x, y0 + 1.1, bp.z), fov: [30, 27], dof: 1 });
  if (id === 0) { // annenin kırmızısı
    let M, F; first.on2 = () => { M = put('mother', -.5, 0, .5, 'idle'); F = put('father', .75, -.35, -.5, 'idle'); M.form(.34); F.form(.30); }; S.push(first);
    S.push(wrap({ d: 6.2, on() { M.a.play('pickup', 1.05, 5, { once: true, restart: true }); after(.7, () => sub('“Bak Idris, kuyunun dibi hâlâ kırmızı!”', 4, 'ANNE')); }, p: (k) => L(1.9 - k * 1.4, .95, 2.0), l: () => L(-.3, .95, 0), fov: [38, 34], dof: .7 }));
    S.push(wrap({ d: 6, on() { F.a.play('wave', .9, 5, { once: true, restart: true }); after(.5, () => sub('“Atkını boya Zola. Amari seni kalabalıkta hep görsün.”', 4.8, 'BABA')); }, p: (k) => L(-1.7 + k * .5, 1.45, 1.6), l: () => L(.7, 1.35, -.35), fov: [34, 30], dof: .8 }));
  }
  if (id === 1) { // vahada dans
    let M, F; first.on2 = () => { M = put('mother', 0, 0, 0, 'dance', 1); F = put('father', 0, 0, 0, 'dance', 1); M.form(.32); F.form(.32); sU.uWd.value.set(1.2, .5, .2); }; first.d = 4.6; S.push(first);
    S.push(wrap({ d: 6.4, on() { after(1.2, () => sub('Müzik yoktu. Yine de dans ettiler.', 4)); }, p: (k) => { const a = -.5 + k * 1.5; return L(Math.sin(a) * 3.6, 1.0, Math.cos(a) * 3.6); }, l: () => L(0, 1.05, 0), fov: [40, 38], dof: .5, ease: 0 }));
    S.push(wrap({ d: 5.2, p: (k) => { const a = 1.0 + k * 1.7; return L(Math.sin(a) * 2.6, .45 + k * .3, Math.cos(a) * 2.6); }, l: () => L(0, 1.25, 0), fov: [44, 40], dof: .5, ease: 0 }));
    S.push(wrap({ d: 5.4, on() { after(.4, () => sub('“Bu şehir ölmemiş. Yalnızca birinin onu hatırlamasını bekliyor.”', 4.8, 'ANNE')); }, p: (k) => L(-3.4 + k * 1.2, 3.8 - k * 1.2, 3.6), l: () => L(0, .9, 0), fov: [38, 34], dof: .3 }));
  }
  if (id === 2) { // yıldızların uyarısı
    let M, F; first.on2 = () => { M = put('mother', 0, 0, 0, 'talk2', 1); F = put('father', 0, 0, 0, 'talk2', 1); M.form(.34); F.form(.34); }; S.push(first);
    S.push(wrap({ d: 5.6, on() { after(.3, () => sub('“Yıldızlar bir resim değil, Zola. Bir uyarı.”', 4.6, 'BABA')); }, p: (k) => L(1.6 - k * .6, 1.2, 2.3), l: () => L(.1, 1.3, 0), fov: [38, 34], dof: .7 }));
    S.push(wrap({ d: 6, on() { after(.4, () => sub('“Bu şehrin altında bir şey uyuyor. Altı mühür onu bağlıyor.”', 5, 'BABA')); A.sfx('quake', .22); shake(.15); }, p: (k) => L(-1.9, .5, 1.9 + k * .4), l: (k) => L(0, 1.4 + k * 1.6, -.4 - k), fov: [40, 44], dof: .4 }));
  }
  if (id === 3) { // şehrin boşaldığı gece
    const cr = []; first.on2 = () => { for (let i = 0; i < 6; i++) { const S2 = put(['mother', 'father', 'boy', 'father2', 'mother2', 'boy2'][i], -4.5 - i * .95, -1.6 + (i % 3) * 1.25 + (i > 2 ? .4 : 0), Math.PI / 2, 'walk', 1.4); S2.a.act.walk.time = i * .23; cr.push(S2); S2.form(.5); } sU.uWd.value.set(-1.3 * c, .2, 1.3 * s); }; const go = (dt) => cr.forEach((q, i) => { adv(q, 1.25 + (i % 3) * .12, dt); }); const u0 = first.up; first.up = (t, dt) => { u0(t, dt); go(dt); }; first.p = (k) => L(2.8, .75, 3.4 - k * .6); first.l = (k) => L(-2 + k * 1.6, 1.0, 0); S.push(first);
    S.push(wrap({ d: 5.6, on() { cr.forEach((q, i) => { const p = L(-5.2 - (i % 3) * 1.1 + (i > 2 ? .5 : 0), 0, -1.4 + (i % 3) * 1.3); q.at(p.x, p.z, yw(Math.PI / 2), y0 || undefined); }); after(.5, () => sub('Bir gecede gitmişler. Ocakta yemek, sokakta oyuncak bırakıp.', 4.8)); A.sfx('quake', .3); }, p: (k) => L(-1.2 + k * 3.2, .55, 1.9), l: (k) => L(-3.6 + k * 4.2, 1.1, -.4), fov: [46, 42], dof: .4, up(t, dt) { go(dt); shake(.12); } }));
    S.push(wrap({ d: 5.2, on() { cr.forEach((q, i) => { if (i > 1) q.melt(.6); }); const F = put('father', 0, 0, 0, 'shelter', .8), B = put('boy', 0, 0, 0, 'shelter', .8); F.f = B.f = 1; F.form(1); B.form(1); cr[0].melt(1.4); after(.5, () => sub('“Arkama geç! Ne olursa olsun bakma!”', 4.2, 'BİR BABA')); }, p: (k) => L(2.2 - k * .5, 1.05, 2.2), l: () => L(0, 1.0, 0), fov: [36, 32], dof: .7, up() { shake(.2); } }));
  }
  if (id === 4) { // fırtınada kopan el
    let M, F; first.on2 = () => { M = put('mother', -.55, 0, 0, 'fearless', 1); M.a.play('look', .8, 6, { snap: true }); F = put('father', .7, -.3, -.4, 'look', .9); M.form(.36); F.form(.34); sU.uWd.value.set(2.2, .3, .5); }; S.push(first);
    S.push(wrap({ d: 6, on() { A.sfx('storm', .4, { dur: 6 }); after(.4, () => { sub('“Elini tutuyordum Idris! Elimdeydi…”', 4.6, 'ANNE'); }); }, p: (k) => L(-1.5 + k * .5, 1.5, 1.5), l: () => L(-.5, 1.42, 0), fov: [32, 28], dof: .9 }));
    S.push(wrap({ d: 5.8, on() { F.a.play('wave', .8, 4, { once: true, restart: true }); after(.4, () => sub('“Onu bulacağız. Bu şehrin her taşını kaldırırım.”', 4.8, 'BABA')); }, p: (k) => L(1.9 - k * .5, 1.55, 1.5), l: () => L(.65, 1.5, -.3), fov: [32, 28], dof: .9 }));
  }
  if (id === 5) { // çatıda ninni
    let M, F; first.on2 = () => { M = put('mother', 0, 0, 0, 'solo', .8); F = put('father', 1.5, -.8, -1.0, 'idle'); M.form(.34); F.form(.30); }; S.push(first);
    S.push(wrap({ d: 7.4, on() { A.sfx('hum', .6, { dur: 9, wet: .7 }); after(.6, () => sub('“Rüzgâr nereye giderse sesim oraya gider. Sen de oradasın, biliyorum.”', 6, 'ANNE')); }, p: (k) => { const a = -.9 + k * 1.3; return L(Math.sin(a) * 2.7, 1.0 + k * .5, Math.cos(a) * 2.7); }, l: () => L(0, 1.25, 0), fov: [38, 34], dof: .6, ease: 0 }));
    S.push(wrap({ d: 4.6, on() { M.a.play('idle', .4, 3); }, p: (k) => L(-2.6, 1.5 + k * 2.4, 3.4 + k * 1.5), l: () => L(.4, 1.0, -.2), fov: [38, 42], dof: .2 }));
  }
  const on0 = first.on; first.on = () => { on0(); first.on2?.(); }; const says = [['Annem… Atkı bu yüzden kırmızıymış.', { smile: .6, sad: .5 }], ['Hiç bu kadar güzel dans ettiklerini görmemiştim.', { smile: .9, wide: .4 }], ['Altı mühür… Ben… ben onları topluyorum.', { worry: 1, wide: .8 }], ['Neden kaçtılar? Neyden?', { worry: 1, wide: .6 }], ['Beni aramışlar. Hep aramışlar.', { sad: 1, worry: .8 }], ['Duydum anne. Her gece duydum.', { sad: .7, smile: .5 }]][id];
  S.push(react(.5, `“${says[0]}”`, says[1])); S.push(wrap({ d: 3.4, on() { act.forEach((q) => q.melt(.42)); A.sfx('storm', .2, { dur: 3 }); sub(''); }, p: (k) => L(.3, .9 + k * .3, 5.2), l: (k) => L(k * .8, 1.0 + k * .5, 0), fov: [38, 42], dof: .3 }));
  playCine(S, () => { clearSand(); sU.uWd.value.set(.9, .25, .35); mods.sunMul = 1; mods.envMul = 1; G.key = null; G.lamp = lamp; G.mode = 'play'; ui.hud(true); boy.lookAt(null); boy.mood({ worry: .5 }); boy.play('idle', .4, 6); player.pos.set(back.px, back.py, back.pz); boy.pos.copy(player.pos); player.yaw = back.yaw; boy.face(back.yaw); G.cineBack?.(); done?.(); });
}
