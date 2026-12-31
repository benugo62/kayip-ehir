// Ayarlar ekranı: sekmeler, satırlar, tuş atama; değişiklik anında oyuna geçer
import * as C from './core.js';
import * as A from './audio.js';
import { ui, $, inp, tusOzet } from './ui.js';
import { SEKME, O, koy, dinle, sifirla, keep, kodAd, tusAd, TUS0 } from './secenek.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let sek = 'g', geri = null, bekle = null, H = {}; const say = [];
/** arayüze ait ayarlar gövdeye işlenir */
function govde() { const b = document.body, k = b.classList; b.style.setProperty('--hud', O.hud); b.style.setProperty('--ui', O.arayuz); b.style.setProperty('--db', O.dugme); b.style.setProperty('--alt', [.8, 1, 1.35, 1.75][O.altB]); b.style.setProperty('--altz', O.altZ); k.toggle('duz', !!O.okunakli); k.toggle('solak', !!O.solak); k.toggle('gorevsiz', !O.gorev); if (!O.alt) $('sub').classList.remove('on'); $('fps').hidden = !O.sayac; const t = tusAd('etkiles'); document.querySelector('#act kbd').textContent = t.length > 2 ? '•' : t; $('gec').lastChild.textContent = tusAd('gec'); $('tusoz').textContent = tusOzet(); }
let gT = 0; const goruntu = () => { clearTimeout(gT); gT = setTimeout(() => { C.scene.traverse((o) => { if (o.material) for (const m of [o.material].flat()) m.needsUpdate = true; }); C.setQuality(O.q >= 0 ? O.q : H.otoQ()); C.applyShadows(); C.resize(); H.ciz?.(); }, 60); };
export function initAyar(h) {
  H = h; dinle(['q', 'olcek', 'golge', 'ao', 'dof', 'hacim'], goruntu); dinle('uyar', () => { if (!O.uyar) { C.Q.dpr = C.Q.max; C.resize(); } }); dinle('ses', (v) => A.setVol(v)); dinle(['muzik', 'konusma', 'efekt', 'ortam'], () => A.mix()); dinle('zor', () => H.zor?.()); dinle('*', (k) => { govde(); if (!/^(q|olcek|golge)$/.test(k)) H.ciz?.(); }); dinle('tus', govde); govde();
  for (const s of SEKME) { const b = el('button', 'sek', s.ad); b.id = 'sek_' + s.id; b.setAttribute('role', 'tab'); b.onclick = () => { sek = s.id; bekle = null; kur(); }; $('sekler').append(b); }
  $('ayargeri').onclick = kapat; $('ayarsifir').onclick = () => { sifirla(sek); kur(); ui.toast('Bu sekme sıfırlandı'); };
  addEventListener('keydown', (e) => { if (!bekle) return; e.preventDefault(); e.stopImmediatePropagation(); const k = bekle; bekle = null; if (e.code !== 'Escape') { const t = { ...O.tus }; for (const q in t) if (t[q] === e.code && q !== k) t[q] = t[k]; t[k] = e.code; koy('tus', t); } kur(k); }, true);
}
export const acik = () => $('ayar').classList.contains('on');
export function ac(don) { geri = don; ui.screen('ayar'); kur(); $('sek_' + sek).focus({ preventScroll: true }); }
export function kapat() { if (!acik()) return false; bekle = null; keep(); geri?.(); return true; }
function acikla(r) { $('ayarad').textContent = r?.ad || ''; $('ayarnot').textContent = r?.not || ''; }
function kur(odak) {
  for (const s of SEKME) { const b = $('sek_' + s.id); b.classList.toggle('on', s.id === sek); b.setAttribute('aria-selected', s.id === sek); } const g = $('satirlar'), y = odak ? g.scrollTop : 0; g.textContent = ''; acikla(null);
  for (const r of SEKME.find((s) => s.id === sek).s) {
    if (r.t === 'bas') { g.append(el('h3', '', r.ad)); continue; } if (r.k === 'tam' && !document.documentElement.requestFullscreen) continue; const d = el('div', 'sat'), l = el('label', '', r.ad), id = 'a_' + r.k; l.htmlFor = id; d.append(l); let c;
    if (r.t === 'sec') { if (r.ops.length > 5) { c = el('select'); for (const [v, a] of r.ops) { const o = el('option', '', a); o.value = v; c.append(o); } c.value = O[r.k]; c.onchange = () => koy(r.k, +c.value); } else { c = el('div', 'dilim'); c.setAttribute('role', 'radiogroup'); c.setAttribute('aria-label', r.ad); r.ops.forEach(([v, a]) => { const b = el('button', '', a); b.setAttribute('role', 'radio'); const im = () => { const on = O[r.k] === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }; im(); b.onclick = () => { koy(r.k, v); for (const q of c.children) q.im(); }; b.im = im; c.append(b); }); } }
    else if (r.t === 'kay') { c = el('div', 'kaydir'); const i = el('input'); Object.assign(i, { type: 'range', min: r.a, max: r.b, step: r.s, value: O[r.k] }); i.id = id; const v = el('output', '', r.f(+O[r.k])), dol = () => i.style.setProperty('--d', ((i.value - r.a) / (r.b - r.a) * 100) + '%'); dol(); i.oninput = () => { koy(r.k, +(+i.value).toFixed(3)); v.textContent = r.f(O[r.k]); dol(); }; i.ondblclick = () => { i.value = r.d; i.oninput(); }; c.append(i, v); }
    else if (r.t === 'ac') { c = el('button', 'anahtar'); c.setAttribute('role', 'switch'); const im = () => { c.setAttribute('aria-checked', !!O[r.k]); c.lastChild.textContent = O[r.k] ? 'Açık' : 'Kapalı'; }; c.append(el('i'), el('span')); im(); c.onclick = () => { koy(r.k, O[r.k] ? 0 : 1); im(); }; }
    else if (r.t === 'tus') { c = el('button', 'tus', kodAd(O.tus[r.k])); c.onclick = () => { bekle = r.k; c.textContent = 'Bir tuşa bas…'; c.classList.add('on'); }; if (O.tus[r.k] !== TUS0[r.k]) c.classList.add('fark'); if (odak === r.k) setTimeout(() => c.focus(), 0); }
    else { c = el('button', 'isb', r.k === 'sil' ? 'Sil' : r.k === 'dene' ? 'Çal' : r.k === 'tam' ? (document.fullscreenElement ? 'Kapat' : 'Aç') : 'Sıfırla'); c.onclick = () => is(r.k, c); }
    if (!c.id && r.t !== 'kay') c.id = id; d.append(c); for (const ev of ['pointerenter', 'focusin']) d.addEventListener(ev, () => acikla(r)); g.append(d);
  } g.scrollTop = y;
}
let emin = 0; async function is(k, b) {
  if (k === 'tusSifir') { koy('tus', { ...TUS0 }); kur(); } if (k === 'dene') { await A.unlock(); A.setVol(O.ses); A.suspend(false); A.sfx('bell', .6); setTimeout(() => H.dene?.(), 700); }
  if (k === 'tam') { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { ui.toast('Tam ekran açılamadı', 'Tarayıcı bu pencerede izin vermiyor. F11’i dene'); } setTimeout(kur, 120); }
  if (k === 'sil') { if (!emin) { emin = 1; b.textContent = 'Emin misin? Bir daha bas'; setTimeout(() => { emin = 0; b.textContent = 'Sil'; }, 3500); } else { emin = 0; H.sil?.(); b.textContent = 'Silindi'; } }
}
/** kare sayacı */
let fT = 0; export function sayac(dt) { if (!O.sayac || (fT -= dt) > 0) return; fT = .4; const s = C.stats(); $('fps').textContent = `${s.fps} kare/sn · ${s.w}×${s.h}`; }
void inp; void say;
