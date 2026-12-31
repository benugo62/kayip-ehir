// Ekler: yontulmuş canlılar, kalıcı ek kayıt ve küçük yardımcılar
import * as THREE from '../vendor/three.module.js';
import { P, scene } from './core.js';
import { W } from './world.js';
import { E } from './esya.js';
import { M } from './geo.js';
import { G, H, ITEMS, boy, player, after } from './game.js';
import { place as elKoy, release as elBirak, POSE } from './el.js';
export const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), pos = player.pos, rnd = (a, b) => a + Math.random() * (b - a), any = (a) => a[Math.random() * a.length | 0], hyp = Math.hypot;
/* ---------- kalıcı kayıt: yolculuk sıfırlansa da kalır ---------- */
const KN = 'kayip-sehir-ek', BOS = () => ({ v: 1, haz: [], aile: [], kiy: 0, fen: 0, sil: [1, 0, 0, 0], com: 3, gizli: 0, vaha: 0, vbit: 0, ad: '', sev: 0 });
export const EK = BOS(); try { const e = JSON.parse(localStorage.getItem(KN) || 'null'); if (e?.v === 1) Object.assign(EK, e); } catch (e) { }
export const sakla = () => { try { localStorage.setItem(KN, JSON.stringify(EK)); } catch (e) { } };
/* ---------- modeller ---------- */
export const MD = {}; const co = (s, T) => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new T(b.buffer); };
export async function modelleriYukle() {
  await Promise.all(['deve', 'yilan', 'kertenkele', 'akrep', 'guvercin'].map(async (ad) => { const j = await (await fetch(`assets/ek/${ad}.json`)).json(), o = MD[ad] = { kemik: j.kemik, g: {} }; for (const q of j.parca) { const g = new THREE.BufferGeometry(), c = co(q.c, Float32Array); for (let i = 0; i < c.length; i++) c[i] = Math.pow(c[i], 2.2); g.setAttribute('position', new THREE.BufferAttribute(co(q.p, Float32Array), 3)); g.setAttribute('normal', new THREE.BufferAttribute(co(q.d, Float32Array), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.n * 2), 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(co(q.i, Uint32Array), 1)); if (q.j) { g.setAttribute('skinIndex', new THREE.BufferAttribute(co(q.j, Uint16Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(co(q.w, Float32Array), 4)); } g.computeBoundingSphere(); g.computeBoundingBox(); o.g[q.ad] = g; } }));
}
export const renkMat = (o = {}) => P(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, ...o }));
export const duzMat = (renk, r = .8, m = 0, o = {}) => P(new THREE.MeshStandardMaterial({ color: renk, roughness: r, metalness: m, ...o }));
export const ag = (g, m, golge = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = golge; return o; };
/** örnekli küçük eşya: her kare matrisi elle yazılır */
export function surt(g, m, n, golge = true) { if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const o = new THREE.InstancedMesh(g, m, n), z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, z); o.frustumCulled = false; o.castShadow = golge; o.receiveShadow = true; scene.add(o); return o; }
/** uzaktayken çizilmez */
export const uzakla = (o, far, r = 1, c = o.position) => { Object.assign(o.userData, { far, s: { center: c.clone(), radius: r }, y0: c.y, y1: c.y + 1 }); W.cull.push(o); return o; };
/* ---------- etkileşim ---------- */
export const esya = (o) => { ITEMS.push(o); return o; };
/** başka bir şey seçilebiliyorsa araya girmez */
export const bosMu = (ben) => { for (const i of ITEMS) { if (i === ben || i.ek || !i.on()) continue; const p = i.p(); if (hyp(p.x - pos.x, p.z - pos.z) < i.r + .4 && Math.abs((i.y ?? p.y) - pos.y) < 3.5) return false; } return !H.near?.(); };
export const don = (p) => { G.turn = Math.atan2(p.x - pos.x, p.z - pos.z); };
export const kilitle = (s, f) => { G.lock = 1; player.vel.set(0, 0, 0); after(s, () => { G.lock = 0; G.turn = null; f?.(); }); };
export const elver = (s, fn, o = {}) => elKoy(boy, s, { pose: POSE.flat, spread: .08, pole: [.7, -.75, -.2], fn, ...o }, o.sp || 6), elal = (s) => elBirak(boy, s);
export { POSE };
/* ---------- ek ekranlar (html yok sayılmaz: Godot aynı ağaçtan çizer) ---------- */
export function ekran(id, html) { const s = document.createElement('section'); s.id = id; s.className = 'scr'; s.innerHTML = `<div class="in">${html}</div>`; document.body.append(s); return s; }

/** taranmış eşya: testilerin rengi kil malzemesinden gelir */
const kilG = {}; export const esyaGM = (k) => { if (!/^testi/.test(k)) return [E.g[k], E.m]; let g = kilG[k]; if (!g) { g = kilG[k] = E.g[k].clone(); const u = g.attributes.uv, f = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { f[i * 2] = u.getX(i) * .9; f[i * 2 + 1] = u.getY(i) * .9; } g.setAttribute('uv', new THREE.BufferAttribute(f, 2)); const r = new Float32Array(u.count * 3), t = new THREE.Color('#c07a4e'); for (let i = 0; i < u.count; i++) t.toArray(r, i * 3); g.setAttribute('color', new THREE.BufferAttribute(r, 3)); } return [g, M.clayP]; };
