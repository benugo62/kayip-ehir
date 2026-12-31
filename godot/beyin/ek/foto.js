// Fotoğraf modu: zaman durur, kamera serbest gezer, kare resim klasörüne kaydedilir
import * as THREE from '../vendor/three.module.js';
import { camera, fx, updateCore } from './core.js';
import * as A from './audio.js';
import { ui, $, inp, bas } from './ui.js';
import { G, boy, player, cl } from './game.js';
import { floorAt } from './world.js';
import { v, pos, hyp } from './ortak.js';
const SUZ = [['Doğal', 1, 1, [1, 1, 1], .2], ['Altın saat', 1.12, 1.04, [1.10, 1, .86], .3], ['Gece mavisi', .85, 1.06, [.88, .98, 1.16], .4], ['Eski film', .35, 1.10, [1.10, 1, .84], .7], ['Siyah beyaz', 0, 1.16, [1, 1, 1], .5], ['Masal', 1.35, 1.08, [1.04, .98, 1.04], .25]];
let F = null; export const FT = { n: 0, on: () => !!F }; const _f = v(0, 0, 0), _r = v(0, 0, 0);
const bilgi = () => ui.toast(`Fotoğraf modu: ${SUZ[F.s][0]}`, 'WASD gez, fare bak, Q/E alçal yüksel, tekerlek yakınlaş, F filtre, B bulanıklık, Boşluk çek, K çık', 600);
export function ac() {
  if (G.mode !== 'play' || G.lock || G.caught || G.net || G.ko) return; F = { y: 0, p: 0, fov: camera.fov, s: 0, b: 0, k: {}, e: { sat: fx.sat, con: fx.contrast, tint: fx.tint.clone(), vig: fx.vig, dof: fx.dof, foc: fx.focus, hurt: fx.hurt } }; const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); F.y = e.y; F.p = e.x; boy.meshes.forEach((m) => { m.visible = true; }); G.mode = 'foto'; ui.hud(false); A.sfx('latch', .5, { rate: 1.6 }); bilgi();
}
function kapa() { const e = F.e; F = null; fx.sat = e.sat; fx.contrast = e.con; fx.tint.copy(e.tint); fx.vig = e.vig; fx.dof = e.dof; fx.focus = e.foc; fx.hurt = e.hurt; G.mode = 'play'; ui.hud(true); ui.toast('', '', .01); inp.lx = inp.ly = 0; for (const k in inp.keys) inp.keys[k] = 0; }
export function adim(dt) {
  if (!F) { G.mode = 'play'; return; } if (F.cik) return kapa(); const s = SUZ[F.s], K = inp.keys, h = (bas('kos') ? 4.4 : 1.5) * dt; F.y -= inp.lx * .0020; F.p = cl(F.p - inp.ly * .0020, -1.45, 1.45); inp.lx = inp.ly = 0; camera.rotation.set(F.p, F.y, 0, 'YXZ'); camera.getWorldDirection(_f); _r.set(1, 0, 0).applyQuaternion(camera.quaternion); let x = (bas('sag') || K.ArrowRight ? 1 : 0) - (bas('sol') || K.ArrowLeft ? 1 : 0), z = (bas('ileri') || K.ArrowUp ? 1 : 0) - (bas('geri') || K.ArrowDown ? 1 : 0), y = (K.KeyE ? 1 : 0) - (K.KeyQ ? 1 : 0); const g = navigator.getGamepads?.()[0]; if (g) { const d = (q) => Math.abs(q) < .16 ? 0 : q; x += d(g.axes[0]); z -= d(g.axes[1]); F.y -= d(g.axes[2]) * dt * 1.8; F.p = cl(F.p - d(g.axes[3]) * dt * 1.4, -1.45, 1.45); }
  const p = camera.position, q = _f.clone().multiplyScalar(z * h).addScaledVector(_r, x * h); q.y += y * h; p.add(q); const dx = p.x - pos.x, dy = p.y - pos.y - 1, dz = p.z - pos.z, l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > 16) { p.x = pos.x + dx / l * 16; p.y = pos.y + 1 + dy / l * 16; p.z = pos.z + dz / l * 16; } p.y = Math.max(p.y, floorAt(p.x, p.z, p.y) + .12); if (Math.abs(camera.fov - F.fov) > .01) { camera.fov = F.fov; camera.updateProjectionMatrix(); }
  fx.sat = F.e.sat * s[1]; fx.contrast = F.e.con * s[2]; fx.tint.setRGB(...s[3]); fx.vig = s[4]; fx.hurt = 0; fx.dof = F.b ? .45 + F.b * .25 : 0; fx.focus = hyp(p.x - pos.x, p.z - pos.z, p.y - pos.y - 1); void player;
}
export function kur() {
  addEventListener('keydown', (e) => { if (inp.yaz) return; const c = e.code; if (!F) { if (c === 'KeyK' && G.mode === 'play') ac(); return; } if (c === 'KeyK' || c === 'Escape') F.cik = 1; else if (c === 'KeyF') { F.s = (F.s + 1) % SUZ.length; A.sfx('page', .3); bilgi(); } else if (c === 'KeyB') { F.b = (F.b + 1) % 3; } else if (c === 'TekerY') F.fov = cl(F.fov - 3, 14, 90); else if (c === 'TekerA') F.fov = cl(F.fov + 3, 14, 90); else if (c === 'Space' || c === 'Enter') { FT.n++; A.sfx('latch', .8, { rate: 1.9 }); } });
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'fotb'; b.textContent = 'Fotoğraf modu'; b.onclick = () => { $('res').click(); setTimeout(ac, 60); }; $('ayarp').after(b); void updateCore;
}
