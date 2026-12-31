// Rehber: ekranda hedef işareti, bulmaca geçme, haritadan kestirme
import * as THREE from '../vendor/three.module.js';
import { camera } from './core.js';
import { W } from './world.js';
import * as A from './audio.js';
import { ui, $, touch } from './ui.js';
import { O } from './secenek.js';
import { G, H, player, place, after, closeBook, cl, save } from './game.js';
import { night } from './gece.js';
const V = THREE.Vector3, pos = player.pos, v = (x, y, z) => new V(x, y, z), p2 = v(0, 0, 0); let t = 0, target = null, key = '', since = 0, vis = 0;
/** şu an gidilecek nokta */
function goal() {
  const s = G.stage; if (G.fight && !H.sarkida?.() && s !== 4.7) return null; if (G.chase) return v(47, -4.5, -135); if (H.sarkida?.() || s === 4.7) return H.goal3(); if (s === 4.5) return H.goalD?.(); if (s === 0) return v(1.1, 1.5, -1.3); if (s === 1) return v(W.items.book.x, 1.1, W.items.book.z);
  if (s === 2) { if (H.floatAt?.()) return H.floatAt(); if (G.dev === 'gaze') return v(0, 2, -62); if (G.dev) { const n = W.pillars.filter((p) => p.on).length, p = W.pillars.find((q) => q.k === n); return p ? v(p.p.x, 1.9, p.p.z) : null; } return H.goal?.(); }
  if (s === 3) return pos.y > -1 ? v(0, 1.2, -91) : v(0, -5.4, -141); if (s === 5) return v(78, 1.8, -135); return null;
}
/** hangi zorluğun içindeyiz: geç tuşu buna göre çalışır */
function trouble() { if (G.mode !== 'play' || G.caught || G.net) return ''; if (H.sarkida?.() || G.stage === 4.7) return H.skip3() || ''; if (G.fight) return G.stage === 5 ? 'boss' : 'raid'; if (G.chase) return G.fails > 0 ? 'chase' : ''; if (G.stage === 4.5) return H.skipD?.() || ''; if (G.dev === 'gaze') return 'gaze'; return G.stage === 2 && !G.dev ? H.skipQ?.() || '' : ''; }
export function skip() { const k = trouble(); if (!k || G.lock || since < 3) return; since = -4; $('gec').classList.remove('on'); A.sfx('chime', .7); if (/^(ses|song)/.test(k)) H.skip3(true); else if (k === 'boss') H.skipBoss(); else if (k === 'raid') H.endRaid(true); else if (k === 'chase') { G.chase = false; G.fails = 0; H.fall(); } else if (k === 'gaze') place(0, -61, Math.PI); else if (G.stage === 4.5) H.skipD(true); else H.skipQ(true); }
export function travel(i) { if ((G.stage !== 2 && G.stage !== 4.7) || G.dev || G.lock || H.skip3?.()) return; closeBook(); if (night.hunt) return ui.toast('Şimdi olmaz', 'Önce peşindekini atlat'); const g = H.gates[i]; G.lock = 1; G.fadeT = 1; G.fadeS = 2.6; A.sfx('storm', .3, { dur: 1.6 }); after(.6, () => { place(g[0], g[1], g[2] ?? Math.PI); G.lock = 0; G.fadeT = 0; G.fadeS = 1.4; save(); }); }
export function initGuide() { const box = $('trv'); ['Boyahane', 'Vaha', 'Medrese', 'Kervansaray', 'Tahıl kalesi', 'Kasba', 'Türbe'].forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => travel(i); box.append(b); }); $('gec').onclick = skip; }
export function upGuide(dt) {
  const el = $('way'), k = trouble(); if (k !== key) { key = k; since = 0; } since += dt; const show = !!k && since > (G.fight ? 14 : 7); if (show !== vis) { vis = show; $('gec').firstChild.textContent = G.fight ? 'Dövüşü geç' : 'Bulmacayı geç'; $('gec').classList.toggle('on', show); }
  if ($('trv').hidden !== !((G.stage === 2 || G.stage === 4.7) && !G.dev)) $('trv').hidden = !$('trv').hidden; if ((t -= dt) < 0) { t = .25; target = G.mode === 'play' ? goal() : null; } if (!target || G.mode !== 'play' || !O.isaret) { el.classList.remove('on'); return; }
  const d = Math.hypot(target.x - pos.x, target.z - pos.z); if (d < 1.9) { el.classList.remove('on'); return; } p2.copy(target).applyMatrix4(camera.matrixWorldInverse); const back = p2.z > 0; p2.applyMatrix4(camera.projectionMatrix); let x = p2.x, y = p2.y; if (back) { x = -x; y = -1; const m = Math.max(Math.abs(x), .001); x = x / m; } const mx = .90, my = .70, out = back || x < -mx || x > (touch ? .66 : mx) || Math.abs(y) > my; x = cl(x, -mx, touch ? .66 : mx); y = cl(y, -my, my); el.style.transform = `translate(${((x * .5 + .5) * innerWidth).toFixed(1)}px,${((-y * .5 + .5) * innerHeight).toFixed(1)}px)`; const a = out ? Math.atan2(x, y) * 57.3 : 180; $('wayi').style.transform = `rotate(${a.toFixed(0)}deg)`; $('wayt').textContent = Math.round(d) + ' m'; el.classList.add('on');
}
