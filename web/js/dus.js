// Yenilince: Amari yere düşer, kamera göğe yükselir, annesinin sesiyle olduğu yerden kalkıp devam eder
import * as THREE from '../vendor/three.module.js';
import { U, camera, fx } from './core.js';
import { ceilAt, floorAt, tunZ } from './world.js';
import * as A from './audio.js';
import { ui } from './ui.js';
import { G, H, boy, player, cam, say, after, shake, dust, cl, ss, damp, foes, fear, wake } from './game.js';
import { night } from './gece.js';
import { S, boom, hudW } from './savas.js';
import { calm } from './jest.js';
const V = THREE.Vector3, pos = player.pos, any = (a) => a[Math.random() * a.length | 0]; void U;
const ANNE = ['Kalk, Amari. Kalk, canım.', 'Buradayım. Sesimi takip et, kalk.', 'Daha bitmedi, oğlum. Ayağa kalk.', 'Nefes al. Şimdi kalk.'], BEN = ['Kalkıyorum… Kalkıyorum anne.', 'Pes etmeyeceğim.', 'Daha bitmedi. Buradayım.', 'Canım acıyor… Ama kalkacağım.'];
const p0 = new V(), pt = new V(), lk = new V(), l0 = new V(), dir = new V(); let K = null, cnt = 0;
/** o: {then} kalkınca çağrılır */
export function knock(o = {}) {
  if (G.caught || K) return; cnt++; G.caught = true; G.lock = 1; G.turn = null; calm(boy); player.spd = 0; S.kx = S.kz = 0; S.combo = 0; S.slow = .7; const hz = cnt > 2 ? 1.35 : 1; camera.getWorldDirection(dir); K = { t: 0, hz, o, a: cam.yaw, p: camera.position.clone(), st: 0, ses: any(ANNE), ben: any(BEN) }; G.ko = 1; ui.hud(false); l0.copy(camera.position).add(dir.multiplyScalar(2.4)); fx.sat0 = fx.sat;
  const D = boy.dur('getup'); boy.play('getup', -D * .75 / 1.05 * hz, 14, { once: true, restart: true, at: D * .75 }); boy.lookAt(null); boy.mood({ worry: 1, sad: .6, open: .3 }); A.sfx('thud', 1, { rate: .7 }); A.sfx('breath', .8); A.sfx('cloth', .8, { rate: .7 }); shake(.8); A.duck(.18, .4); ui.sub('');
}
/** kamera: gövdenin yanından göğe; true dönerse normal kamera çalışmaz */
H.koCam = (dt) => {
  if (!K) return false; const h = ceilAt(pos.x, pos.z, pos.y) - pos.y, top = Math.min(9.5, Math.max(1.7, h - .35)); K.t += dt * K.hz; const t = K.t, up = ss(.5, 5.0, t), dn = ss(5.9, 8.3, t), k = up * (1 - dn), a = K.a + 1.5 * ss(.3, 6, t) * (1 - dn);
  const r = 1.9 * (1 - up * .72) + .12; pt.set(pos.x + Math.sin(a) * r, pos.y + .75 + (top - .75) * k * k * (3 - 2 * k) * .35 + (top - .75) * k * .65, pos.z + Math.cos(a) * r); const e = ss(0, .9, t); camera.position.copy(K.p).lerp(pt, e); lk.set(pos.x, pos.y + .25 + .85 * dn, pos.z); l0.lerp(lk, 1 - Math.exp(-6 * dt)); if (dn >= .001) { // oyun kamerasına yumuşak dönüş
    const cp = Math.cos(cam.pitch), w = 2.6; pt.set(pos.x + Math.sin(cam.yaw) * cp * w + Math.cos(cam.yaw) * .3, pos.y + 1.16 + Math.sin(cam.pitch) * w, pos.z + Math.cos(cam.yaw) * cp * w - Math.sin(cam.yaw) * .3); camera.position.lerp(pt, dn * dn); }
  camera.up.set(0, 1, 0); camera.lookAt(l0); const f = 52 - 6 * k; if (Math.abs(camera.fov - f) > .02) { camera.fov = f; camera.updateProjectionMatrix(); cam.fov = f; } boy.meshes.forEach((m) => { m.visible = true; }); fx.dof = damp(fx.dof, 0, 4, dt); return true;
};
export function upKnock(dt) {
  if (!K) return; if (G.mode !== 'play') { fx.sat = fx.sat0; A.duck(1, .3); K = null; G.ko = 0; G.key = G.keyC = null; G.keyR = G.keyS = 0; G.caught = false; return; } const t = K.t, on = (i, at, f) => { if (K.st === i && t >= at) { K.st++; f(); } }; fx.sat = damp(fx.sat, t < 5.4 ? .5 : fx.sat0, t < 5.4 ? 1.8 : 3, dt); fx.hurt = Math.max(fx.hurt * .9, .24 * (1 - ss(4.2, 5.6, t))); G.key = K.isik ||= new V(); G.key.set(pos.x + .5, pos.y + (ceilAt(pos.x, pos.z, pos.y) - pos.y < 4 ? 1.5 : 2.6), pos.z + .4); G.keyC = '#bcd2ff'; G.keyR = 9; G.keyS = 1; G.keyI = 26 * ss(.5, 2.2, t) * (1 - ss(6.8, 8.2, t)) + .01;
  on(0, .85, () => { A.sfx('thud', .9, { rate: .55 }); dust(pos, 3, .4, .5, .25, 1.0); shake(.5); });
  on(1, 1.7, () => A.sfx('heart', .9)); on(2, 2.7, () => A.sfx('heart', .8)); on(3, 3.4, () => { ui.sub(K.ses, 3, 'ANNE'); A.sfx('hum', .28, { dur: 7, wet: 1 }); }); on(4, 3.8, () => A.sfx('heart', .7));
  on(5, 5.3, () => { boom(new V(pos.x, pos.y + .2, pos.z), 2.2, 1); A.sfx('find', .8); A.sfx('bell', .25, { rate: 1.5 });  shake(.35); for (const w of night.L) if (w.st !== 'off' && w.st !== 'melt' && Math.hypot(w.a.pos.x - pos.x, w.a.pos.z - pos.z) < 9) { if (w.kom) { w.stun = 4; w.sp = -3; } else { w.raid = 0; w.st = 'melt'; w.t = 0; dust(w.a.pos, 5, .6, .9, .4); } } else { w.al = 0; }
    if (G.chase) foes.forEach((f, i) => { if (f.st !== 'hunt' && f.st !== 'rise') return; if (pos.x > 16) { f.pos.x = Math.max(10, pos.x - 9 - i * 1.2); f.pos.z = tunZ(f.pos.x); } else { f.pos.x = -5 + (i % 3) * 1.4; f.pos.z = -139 + i * 1.7; } f.pos.y = floorAt(f.pos.x, f.pos.z, -6); f.st = 'hunt'; f.sp = 0; }); fear.set(.2); });
  on(6, 5.6, () => { boy.play('getup', boy.dur('getup') * .75 / 2.5 * K.hz, 9, { once: true, restart: true, at: .05 }); boy.mood({ worry: .7 }); A.duck(1, 1.6); });
  on(7, 6.9, () => say(K.ben, 2.6));
  on(8, 8.35, () => { const o = K.o; K = null; G.ko = 0; G.key = G.keyC = null; G.keyR = G.keyS = 0; ui.hud(true); fx.sat = fx.sat0; S.hp = S.mx; S.inv = 3.2; G.lock = 0; G.caught = false; boy.play('idle', .5, 5); cam.d = 2.6; cam.t.set(pos.x, pos.y + 1.16, pos.z); hudW(); fear.set(0); o.then?.(); });
}
H.knock = knock; export const koState = () => K;
