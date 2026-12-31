// Dil: oyunun metni Türkçe yazılır; İngilizce seçiliyken ekrana çıkan her yazı burada çevrilir. Dil oyunun ortasında da değişebilir
import { O, koy, dinle } from './secenek.js';
import { EN, KALIP } from './en.js';
export const DILLER = [['tr', 'Türkçe'], ['en', 'English']]; export const en = () => O.dil === 1;
const K = KALIP.map(([r, b, k]) => [new RegExp(r, 's'), b, k]), hz = new Map(), yok = window.__cevsiz = new Set(), TRH = /[çğıöşüÇĞİÖŞÜâî]/;
const VAR = Object.prototype.hasOwnProperty; const bul = (t, d = 0) => {
  if (VAR.call(EN, t)) return EN[t]; { const m = /^(“?)(.*?)(”?)$/s.exec(t); if (m[1] || m[3]) { const c = bul(m[2], d + 1); if (c != null) return m[1] + c + m[3]; } } for (const [r, b, k] of K) if (t.includes(k)) { const m = r.exec(t); if (m) return b.replace(/\{(\d)\}/g, (_, i) => d < 3 ? bul(m[+i + 1], d + 1) ?? m[+i + 1] : m[+i + 1]); }
  if (/[“”]/.test(t)) { const c = EN[t.replace(/[“”]/g, '')]; if (c) return c; }
  if (d < 3) for (const s of [' · ', ' ×']) if (t.includes(s)) { const p = t.split(s), q = p.map((x) => bul(x, d + 1)); if (q.some((x) => x != null)) return q.map((x, i) => x ?? p[i]).join(s); }
  return null;
};
/** Türkçe metnin seçili dildeki karşılığı; karşılığı yoksa kendisi */
export function cev(t) { if (!en() || typeof t !== 'string') return t; const h = hz.get(t); if (h !== undefined) return h; const s = t.trim(); let r = t; if (s && /\p{L}/u.test(s)) { const c = bul(s); if (c != null) r = t.replace(s, () => c); else if (TRH.test(s) && s !== 'Türkçe') yok.add(s); } if (hz.size > 4000) hz.clear(); hz.set(t, r); return r; }
/* ---- sayfadaki yazılar ---- */
const AT = ['aria-label', 'placeholder', 'title'], yz = new WeakMap(), oz = new WeakMap();
function metin(n) { const e = yz.get(n); if (e && e[1] === n.data) return; const t = n.data, c = cev(t); if (c !== t) { yz.set(n, [t, c]); n.data = c; } }
function nitelik(e) { for (const a of AT) { const v = e.getAttribute(a); if (!v) continue; let m = oz.get(e); if (m?.[a]?.[1] === v) continue; const c = cev(v); if (c !== v) { oz.set(e, m = { ...m, [a]: [v, c] }); e.setAttribute(a, c); } } }
function gez(k, f) { if (k.nodeType === 3) return f(k); if (k.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(k.tagName)) return; f(k); for (const c of k.childNodes) gez(c, f); }
const cevir = (n) => n.nodeType === 3 ? metin(n) : nitelik(n), geri = (n) => { if (n.nodeType === 3) { const e = yz.get(n); if (e && e[1] === n.data) n.data = e[0]; yz.delete(n); } else { const m = oz.get(n); if (m) { for (const a in m) if (n.getAttribute(a) === m[a][1]) n.setAttribute(a, m[a][0]); oz.delete(n); } } };
const goz = new MutationObserver((L) => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach((n) => gez(n, cevir)); else if (m.type === 'characterData') metin(m.target); else nitelik(m.target); });
function uygula() {
  const h = document.documentElement; goz.disconnect(); hz.clear(); h.lang = DILLER[O.dil]?.[0] || 'tr'; document.title = en() ? 'The Lost City' : 'Kayıp Şehir'; gez(document.body, en() ? cevir : geri); if (en()) goz.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: AT });
  document.querySelectorAll('#dilk button').forEach((b, i) => { b.classList.toggle('on', i === O.dil); b.setAttribute('aria-pressed', i === O.dil); });
}
dinle('dil', uygula); { const k = document.getElementById('dilk'); DILLER.forEach(([c, ad], i) => { const b = document.createElement('button'); b.lang = c; b.textContent = ad; b.onclick = () => { if (O.dil !== i) koy('dil', i); }; k.append(b); }); } uygula();
