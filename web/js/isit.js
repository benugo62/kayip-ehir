// Yükleme ekranında ısınma: oyunda görünecek her şey bir kez küçücük bir köşeye çizilir.
// Böylece gölgelendirici derleme ve doku yükleme oyunun ortasında takılma yapmaz
import * as THREE from '../vendor/three.module.js';
import * as C from './core.js';
import { Actor } from './actors.js';
import { T } from './geo.js';

const doku = (m, S) => { for (const k in m) { const t = m[k]; if (t && t.isTexture) S.add(t); } const u = m.uniforms; if (u) for (const k in u) { const t = u[k]?.value; if (t && t.isTexture && !t.isRenderTargetTexture) S.add(t); } };
/** adim: yükleme çubuğunu ilerletir (0–1), kare: ekranın tazelenmesini bekler */
export async function isit(adim, kare) {
  let bs = performance.now(); const sure = (k) => { (window.__isit ||= {})[k] = Math.round(performance.now() - bs); bs = performance.now(); };
  const r = C.renderer, s = C.scene, c = C.camera, ek = []; for (const a of Actor.L) if (!a.root.parent) { s.add(a.root); ek.push(a.root); }
  const H = [], R = []; s.traverse((o) => { H.push([o, o.visible, o.frustumCulled]); if (o.isLight) return; if (o.isMesh || o.isPoints || o.isSprite || o.isLine) { R.push(o); o.frustumCulled = false; o.visible = false; } else if (o !== s) o.visible = true; }); const pay = R.map((o) => [o, o.parent && (o.parent.isMesh || o.parent.isSprite) ? o.parent : null]);
  const p0 = c.position.clone(), q0 = c.quaternion.clone(); c.position.set(0, 3, 20); c.lookAt(0, 2, 0); c.updateMatrixWorld();
  const rt = C.sahneRT(); r.setRenderTarget(rt); try { await r.compileAsync(s, c); } catch (e) { console.warn('derleme', e); } adim(.45); await kare(); sure('derle');
  /* dokular: her karede birkaç tane karta gider */ const S = new Set(C.gokDokulari()); for (const o of R) for (const m of [o.material].flat()) if (m) doku(m, S); for (const k in T) if (T[k]?.isTexture) S.add(T[k]); { let n = 0, bas = performance.now(); const L = [...S]; for (const t of L) { if (t.image) try { r.initTexture(t); } catch (e) { /* boş doku */ } if (performance.now() - bas > 40) { adim(.45 + .2 * ++n / L.length); await kare(); bas = performance.now(); } } }
  sure('doku');
  /* nesneler: küçük bir köşeye öbek öbek çizilir; gölge, köşe ve malzeme hepsi hazır olur */ const V = rt.viewport.clone(); rt.viewport.set(0, 0, 8, 8); const L = [C.sunF, ...C.golgeli()], au = L.map((l) => l.shadow.autoUpdate); r.shadowMap.autoUpdate = true; L.forEach((l) => { l.shadow.autoUpdate = l.shadow.needsUpdate = false; }); let bas = performance.now(); const n = 36; for (let i = 0; i < pay.length; i += n) { const G = pay.slice(i, i + n); for (const [o, u] of G) { o.visible = true; let k = u; while (k && (k.isMesh || k.isSprite)) { k.visible = true; k = k.parent; } } C.sun.shadow.needsUpdate = true; r.setRenderTarget(rt); r.render(s, c); for (const [o, u] of G) { o.visible = false; let k = u; while (k && (k.isMesh || k.isSprite)) { k.visible = false; k = k.parent; } } if (performance.now() - bas > 60) { r.getContext().flush(); adim(.65 + .3 * i / pay.length); await kare(); bas = performance.now(); } }
  /* öteki ışıkların gölgesi: her türden bir örnek yeter */ { const g = new Set(), G = pay.filter(([o]) => { if (!o.castShadow) return false; const m = [o.material].flat()[0], k = [!!o.isSkinnedMesh, !!o.isInstancedMesh, !!(m?.alphaTest > 0), !!m?.alphaMap, !!m?.map && m.alphaTest > 0, m?.side].join(); if (g.has(k)) return false; g.add(k); return true; }); for (const [o, u] of G) { o.visible = true; if (u) u.visible = true; } for (const l of L) l.shadow.needsUpdate = true; r.setRenderTarget(rt); r.render(s, c); L.forEach((l, k) => { l.shadow.autoUpdate = au[k]; }); }
  sure('ciz'); rt.viewport.copy(V); for (const [o, v, f] of H) { o.visible = v; o.frustumCulled = f; } for (const o of ek) s.remove(o); c.position.copy(p0); c.quaternion.copy(q0); c.updateMatrixWorld(); r.setRenderTarget(null);
  /* son işlemenin bütün geçişleri */ const f = C.fx, y = { dof: f.dof, mb: f.mb, film: f.film, mix: f.mix, vol: f.vol }, w = C.U.uWet.value; Object.assign(f, { dof: 1, mb: .5, film: 1, mix: .5, vol: .1 }); C.U.uWet.value = .5; c.position.set(0, 3, 20); c.updateMatrixWorld(); C.render(); C.render(); Object.assign(f, y); C.U.uWet.value = w; c.position.copy(p0); c.updateMatrixWorld(); C.farDirty(); adim(1); await kare();
}
