// Arayüz: altyazı, görev, defter, menüler, dokunmatik denetimler
import { O, tusYaz as tusY, tusAd, dinle } from './secenek.js';
import { cev } from './dil.js';
const tusYaz = (t) => tusY(cev(t));
export const $ = (i) => document.getElementById(i);
export const touch = matchMedia('(pointer:coarse)').matches;
let subT = 0, objT = 0; const cls = (e, c, on) => e.classList.toggle(c, on);
export const ui = {
  sub(t, d = 4, who = '') { const e = $('sub'); if (t) { const L = ui.voice?.(t, who); if (L) d = Math.max(L + .5, Math.min(d, L + 1.6)); } if (!t) { cls(e, 'on', false); subT = 0; return; } e.innerHTML = ''; if (who && O.altA) { const b = document.createElement('b'); b.textContent = who; e.append(b); } const y = document.createElement('span'); y.textContent = t; e.append(y); cls(e, 'on', !!O.alt); subT = d; },
  obj(t) { this.objHam = t; t = tusYaz(t); $('objt').textContent = t; cls($('obj'), 'on', true); $('obj').classList.remove('new'); void $('obj').offsetWidth; $('obj').classList.add('new'); this.objText = t; },
  beads(n, N) { $('beads').textContent = `${n} / ${N}`; cls($('beadw'), 'on', n > 0); },
  prompt(t) { const e = $('act'); if (t) { $('actt').textContent = t; } cls(e, 'on', !!t); }, hud(v) { cls($('hud'), 'on', v); if (!v) this.prompt(''); },
  title(v, big = 'KAYIP ŞEHİR', small = '') { $('ctt').textContent = big; $('cts').textContent = small; cls($('ct'), 'on', v); },
  skip(v) { cls($('skip'), 'on', v); }, toast(t, s = '', d = 4.2) { $('toastt').textContent = tusYaz(t); $('toasts').textContent = tusYaz(s); cls($('toast'), 'on', true); clearTimeout(this._t); this._t = setTimeout(() => cls($('toast'), 'on', false), d * 1000); },
  update(dt) { if (subT > 0 && (subT -= dt) <= 0) cls($('sub'), 'on', false); }, screen(id) { for (const s of ['load', 'menu', 'pause', 'book', 'credits', 'over', 'ayar', 'net', 'yz']) cls($(s), 'on', s === id); document.body.dataset.screen = id || ''; },
};
dinle('dil', () => { if (ui.objHam) { const e = $('obj').classList, a = e.contains('on'); ui.obj(ui.objHam); e.toggle('on', a); } });
export const inp = { x: 0, y: 0, run: false, lx: 0, ly: 0, act: false, keys: {}, locked: false, any: false, runT: 0, snT: 0, yaz: 0 };
/** basılı mı: işlev adıyla */
export const bas = (k) => !!inp.keys[O.tus[k]] || (k === 'kos' && O.tus.kos === 'ShiftLeft' && !!inp.keys.ShiftRight) || (k === 'sessiz' && O.tus.sessiz === 'KeyC' && !!inp.keys.ControlLeft);
const yazi = (e) => { const t = e.target; return t && (t.tagName === 'INPUT' && !/range|checkbox/.test(t.type) || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA'); };
export function initInput(cv, h) {
  const K = inp.keys; dinle(['kosTip', 'sesTip'], () => { inp.runT = inp.snT = 0; });
  addEventListener('keydown', (e) => { if (inp.yaz || yazi(e)) return; if (e.repeat) return; K[e.code] = 1; const T = O.tus, c = e.code, dug = e.target.closest?.('button,input,select'); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c) && !dug && h.playing()) e.preventDefault(); if (c === 'Escape' || c === T.durdur) h.pause(); else if (c === T.etkiles || c === 'Enter' && !dug) h.act(); if (h.oda && c === T.sohbet) { e.preventDefault(); h.sohbet?.(); } if (c === T.defter) h.book(); if (c === T.harita) h.map(); if (c === T.tas) h.stone(); if (c === T.seslen) h.shout(); if (c === T.gec) h.skipQ(); if (c === T.ipucu) h.hint(); if (c === T.oda) h.odaP?.(); if (c === T.mimik) h.mimik?.(); if (c === T.kos && O.kosTip === 1) inp.runT = !inp.runT; if (c === T.sessiz && O.sesTip === 1) inp.snT = !inp.snT; if (/^Digit[1-9]$/.test(c)) h.sayi?.(+c[5]); if (c === 'Space') { h.zip?.(); h.skipDown(); } });
  addEventListener('keyup', (e) => { K[e.code] = 0; if (e.code === 'Space') h.skipUp(); }); addEventListener('blur', () => { for (const k in K) K[k] = 0; h.skipUp(); });
  let drag = null; cv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; drag = [e.clientX, e.clientY]; if (h.playing()) { try { const p = cv.requestPointerLock?.(); p?.catch?.(() => { }); } catch (_) { } } }); addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') drag = null; });
  document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; if (inp.locked && !l && h.playing()) h.pause(true); inp.locked = l; });
  addEventListener('mousemove', (e) => { if (inp.locked) { if (Math.abs(e.movementX) < 300) { inp.lx += e.movementX; inp.ly += e.movementY; } } else if (drag) { inp.lx += (e.clientX - drag[0]) * 1.6; inp.ly += (e.clientY - drag[1]) * 1.6; drag = [e.clientX, e.clientY]; } });
  // dokunmatik: sol yarı yürüme, sağ yarı bakış
  let js = null, lk = null; const st = $('stick'), kn = $('knob'); inp.jx = inp.jy = 0;
  cv.addEventListener('touchstart', (e) => { e.preventDefault(); for (const t of e.changedTouches) { if ((O.solak ? t.clientX > innerWidth * .55 : t.clientX < innerWidth * .45) && !js) { js = { id: t.identifier, x: t.clientX, y: t.clientY }; st.style.left = t.clientX + 'px'; st.style.top = t.clientY + 'px'; st.classList.add('on'); kn.style.transform = ''; } else if (!lk) lk = { id: t.identifier, x: t.clientX, y: t.clientY }; } }, { passive: false });
  cv.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) { if (js && t.identifier === js.id) { let dx = (t.clientX - js.x) / (56 * O.dugme), dy = (t.clientY - js.y) / (56 * O.dugme); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } inp.jx = dx; inp.jy = dy; kn.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; } else if (lk && t.identifier === lk.id) { inp.lx += (t.clientX - lk.x) * 2.2 * O.dokun; inp.ly += (t.clientY - lk.y) * 2.0 * O.dokun; lk.x = t.clientX; lk.y = t.clientY; } } }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) { if (js && t.identifier === js.id) { js = null; inp.jx = inp.jy = 0; st.classList.remove('on'); } if (lk && t.identifier === lk.id) lk = null; } }; cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  $('act').addEventListener('click', () => h.act()); $('btnp').addEventListener('click', () => h.pause()); const sk = $('skip'); sk.addEventListener('pointerdown', () => h.skipDown()); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) sk.addEventListener(n, () => h.skipUp()); cv.addEventListener('contextmenu', (e) => e.preventDefault());
}
const pb = {}; const pad1 = (g, i) => { const d = !!g.buttons[i]?.pressed, r = d && !pb[i]; pb[i] = d; return r; };
export function readInput(h) {
  let x = (bas('sag') || inp.keys.ArrowRight ? 1 : 0) - (bas('sol') || inp.keys.ArrowLeft ? 1 : 0), y = (bas('geri') || inp.keys.ArrowDown ? 1 : 0) - (bas('ileri') || inp.keys.ArrowUp ? 1 : 0), run = O.kosTip === 2 ? !bas('kos') : O.kosTip === 1 ? !!inp.runT : bas('kos'); let mag = 1, sn = 0; if (inp.jx || inp.jy) { x = inp.jx; y = inp.jy; mag = Math.hypot(x, y); run = mag > .86; }
  const g = navigator.getGamepads?.()[0]; if (g) { const d = (v) => Math.abs(v) < .16 ? 0 : v; if (d(g.axes[0]) || d(g.axes[1])) { x = g.axes[0]; y = g.axes[1]; } inp.lx += d(g.axes[2] || 0) * 14 * O.kol; inp.ly += d(g.axes[3] || 0) * 9 * O.kol; if (g.buttons[7]?.value > .3 || g.buttons[1]?.pressed) run = true; if (g.buttons[6]?.value > .3) sn = 1; if (pad1(g, 0)) h.act(); if (pad1(g, 2) || pad1(g, 5)) h.stone?.(); if (pad1(g, 3)) h.map?.(); if (pad1(g, 4)) h.hint?.(); if (pad1(g, 9)) h.pause?.(); if (pad1(g, 8)) h.book?.(); }
  if (inp.kapa) { x = y = 0; run = false; inp.lx = inp.ly = 0; } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .1 && O.kosTip === 1) inp.runT = 0; inp.x = x; inp.y = y; inp.run = run && l > .1; inp.sneak = !inp.run && !!(sn || (O.sesTip === 1 ? inp.snT : bas('sessiz')) || (touch && l > .1 && mag < .55));
}
/** oyun koluyla menüde gezinme */
let pT = 0, pm = {}; export function kolMenu(dt) {
  const g = navigator.getGamepads?.()[0]; if (!g) return; const s = document.querySelector('.scr.on:not(#load)'); if (!s) return; const v = Math.abs(g.axes[1]) > .5 ? Math.sign(g.axes[1]) : g.buttons[13]?.pressed ? 1 : g.buttons[12]?.pressed ? -1 : 0, w = g.buttons[15]?.pressed ? 1 : g.buttons[14]?.pressed ? -1 : 0; pT -= dt; const L = [...s.querySelectorAll('button,input,select')].filter((e) => !e.disabled && e.offsetParent), i = L.indexOf(document.activeElement);
  if (v && pT < 0) { pT = .22; const e = L[(i + v + L.length) % L.length] || L[0]; e?.focus(); e?.scrollIntoView({ block: 'nearest' }); } else if (!v && !w) pT = 0; const e = document.activeElement; if (w && pT < 0 && e?.type === 'range') { pT = .12; e.value = +e.value + w * +e.step; e.dispatchEvent(new Event('input')); } const a = g.buttons[0]?.pressed; if (a && !pm.a) e?.click?.(); pm.a = pb[0] = a; const b = g.buttons[1]?.pressed; if (b && !pm.b) s.querySelector('[data-geri]')?.click(); pm.b = b;
}
/** menü altındaki tuş özeti */
export const tusOzet = () => `${tusYaz('WASD')} yürü · Fare bak · ${tusAd('kos')} koş · ${tusAd('etkiles')} etkileş · ${tusAd('sessiz')} sessiz yürü · ${tusAd('tas')} taş at · ${tusAd('harita')} harita · ${tusAd('ipucu')} ipucu · Esc duraklat`;
