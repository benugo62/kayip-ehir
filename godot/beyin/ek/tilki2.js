// Safran 2: lakap takma, sevme, hazine koklama, iskelet oyalama
import * as A from './audio.js';
import { ui, $ } from './ui.js';
import { G, H, boy, player, say, after, dust, hint } from './game.js';
import { fox, guide, bark, headOf } from './tilki.js';
import { night, nav } from './gece.js';
import { S, hudW } from './savas.js';
import { EK, sakla, v, pos, rnd, any, hyp, esya, bosMu, don, elver, elal, ekran, POSE } from './ortak.js';
export const ad = () => EK.ad || 'Safran'; let oy = null, soT = 9, koT = 40; void hint; void dust; void player;
const ek = (s) => { const a = ad(), son = [...a.toLowerCase()].reverse().find((c) => 'aeıioöuü'.includes(c)) || 'e', k = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[son]; return a + '’' + ('aeıioöuü'.includes(a.at(-1).toLowerCase()) ? 'y' : '') + k + s; };
function sev() {
  don(fox.pos); G.lock = 1; fox.sev = 3.4; boy.kneel = 1; boy.mood({ smile: 1, sefkat: .7 }); boy.lookAt(headOf(), 1); let t0 = G.time; after(.55, () => elver('L', (o) => { const h = headOf(), k = Math.sin((G.time - t0) * 5.2) * .035; o.p.set(h.x - Math.sin(fox.yaw) * k, h.y + .06, h.z - Math.cos(fox.yaw) * k); const dx = h.x - pos.x, dz = h.z - pos.z, l = hyp(dx, dz) || 1; o.f.set(dx / l * .9, -.25, dz / l * .9); o.n.set(0, -1, 0); }, { sp: 6 })); after(.9, () => bark(.35)); after(1.9, () => bark(.3));
  after(3.0, () => { elal('L'); boy.kneel = 0; boy.mood({ smile: .4 }); boy.lookAt(null); }); after(3.7, () => { G.lock = 0; G.turn = null; EK.sev++; if (S.hp < S.mx) { S.hp++; hudW(); } sakla(); soT = 25; if (EK.sev === 1) ui.toast(ad() + ' artık en iyi dostun', 'Onu sevince canın dolar, gizli şeyleri koklar'); const h = H.hazineYakin?.(); if (h && !G.fight && !night.hunt && G.stage >= 2 && G.stage < 5) after(.6, () => { if (guide(h)) { say(`${ad()} bir koku aldı!`, 2.4); } }); else say(any(['Aferin sana.', 'İyi ki varsın.', 'Kulakların ne yumuşak!']), 2); });
}
export function isimAc() { G.mode = 'book'; $('isimi').value = EK.ad || 'Safran'; ui.screen('isim'); ui.hud(false); }
function isimKapat(k) { if (G.mode !== 'book') return; if (k) { const t = String($('isimi').value || '').trim().slice(0, 14); EK.ad = t || 'Safran'; sakla(); } G.mode = 'play'; ui.screen(''); ui.hud(true); if (k) { ui.toast(ad(), 'Güzel isim. Beğendi!'); bark(.6); } }
export function kur() {
  ekran('isim', '<h2>Tilkinin adı ne olsun?</h2><p>Şimdilik adı Safran. İstersen başka bir isim takabilirsin.</p><input id="isimi" class="gir" maxlength="14" autocomplete="off" aria-label="Tilkinin adı"><div class="btns"><button class="btn" id="isimt">Tamam</button><button class="btn" id="isimv" data-geri>Vazgeç</button></div>'); $('isimt').onclick = () => isimKapat(1); $('isimv').onclick = () => isimKapat(0);
  const I = esya({ ek: 1, p: () => fox.pos, get y() { return fox.pos.y; }, r: 1.5, on: () => fox.on && fox.vis && !fox.sev && !oy && soT <= 0 && !G.fight && !G.chase && !night.hunt && !G.dev && pos.y > -1.5 && (G.stage >= 2 && G.stage < 5) && player.spd < .4 && !(fox.gT > 0) && bosMu(I), get t() { return EK.ad ? `${ek('')} sev` : 'Tilkiye isim ver'; }, f() { EK.ad ? sev() : isimAc(); } });
}
/** tilki.js sorar: [x, z, hız, bakış] ya da null */
H.tilki2 = (d, dt) => {
  if (fox.sev > 0) { fox.sev -= dt; const x = fox.pos.x - pos.x, z = fox.pos.z - pos.z, l = hyp(x, z) || 1; return l > .80 && fox.sev > 2.2 ? [pos.x + x / l * .74, pos.z + z / l * .74, 1.1, pos] : [null, null, 0, pos]; } if (oy) { oy.t += dt; const w = oy.w, p = w.a.pos, l = hyp(p.x - fox.pos.x, p.z - fox.pos.z); if (w.st === 'off' || w.st === 'melt' || oy.t > 9 || pos.y < -1.5) { oy = null; return null; } if (l < 1.9) { if (!oy.v) { oy.v = 1; w.oyT = 4.5; bark(.8); after(.7, () => bark(.7)); after(1.5, () => bark(.7)); w.a.lookAt(v(fox.pos.x, fox.pos.y + .3, fox.pos.z), 1); if (Math.random() < .5) say(any(['Aferin! Oyala onu!', `Dikkat et ${ad()}!`]), 2); } const a = G.time * 1.9; if (oy.t > (oy.v0 ??= oy.t) + 4.3) { oy = null; return null; } return [p.x + Math.sin(a) * 1.7, p.z + Math.cos(a) * 1.7, 2.6, p]; } const n = l > 3 ? nav.step(oy.f, fox.pos.x, fox.pos.z) : [p.x, p.z]; return n ? [n[0], n[1], 4.4, p] : null; }
  return null;
};
export function kare(dt) {
  if (G.mode !== 'play') return; soT -= dt; koT -= dt; if (fox.on && fox.vis && !oy && koT < 0 && pos.y > -1.5 && G.stage >= 2 && G.stage < 5 && !G.dev && !night.routes) { const L = night.L.filter((w) => w.st === 'hunt' && !w.oyT && w.tur !== 'atici' && hyp(w.a.pos.x - pos.x, w.a.pos.z - pos.z) < 13); if (L.length && (L.length > 1 || S.hp < 3)) { const w = any(L); oy = { w, t: 0, f: nav.field(w.a.pos.x, w.a.pos.z, 30) }; koT = rnd(14, 20); } else koT = .8; }
}
export const sifirla = () => { oy = null; fox.sev = 0; soT = 8; koT = 12; };
