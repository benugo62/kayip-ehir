// Sahne düzeni: yüzlerce küçük parçayı bölge bölge tek parça yapar; gölgeye ve uzağa sade kopya verir
import * as THREE from '../vendor/three.module.js';

const fl = Math.floor, rd = Math.round, _c = new THREE.Color();
/** köşe kümeleme: h boyundaki küpe düşen köşeler tek köşe olur. uvK: doku dikişleri ayrı kalsın, yon: zıt yüzler karışmasın */
export function sadele(g, h, { uvK = 0, yon = 1, deri = 0 } = {}) {
  const A = g.attributes, p = A.position, n = A.normal, u = A.uv, c = A.color, si = deri && A.skinIndex, sw = deri && A.skinWeight, N = p.count, id = new Int32Array(N), M = new Map(), P = [], O = [], U = [], C = [], K = [], ilk = [];
  for (let i = 0; i < N; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let k = rd(x / h) + ',' + rd(y / h) + ',' + rd(z / h); if (uvK && u) k += ',' + rd(u.getX(i) * uvK) + ',' + rd(u.getY(i) * uvK);
    if (yon && n) { const a = n.getX(i), b = n.getY(i), d = n.getZ(i), q = Math.abs(a), r = Math.abs(b), s = Math.abs(d); k += q > r && q > s ? a > 0 ? 'a' : 'b' : r > s ? b > 0 ? 'c' : 'd' : d > 0 ? 'e' : 'f'; }
    let j = M.get(k); if (j === undefined) { j = K.length; M.set(k, j); K.push(0); ilk.push(i); P.push(0, 0, 0); if (n) O.push(0, 0, 0); if (u) U.push(0, 0); if (c) C.push(0, 0, 0); } id[i] = j; K[j]++; P[j * 3] += x; P[j * 3 + 1] += y; P[j * 3 + 2] += z; if (n) { O[j * 3] += n.getX(i); O[j * 3 + 1] += n.getY(i); O[j * 3 + 2] += n.getZ(i); } if (u) { U[j * 2] += u.getX(i); U[j * 2 + 1] += u.getY(i); } if (c) { C[j * 3] += c.getX(i); C[j * 3 + 1] += c.getY(i); C[j * 3 + 2] += c.getZ(i); }
  }
  const m = K.length; for (let j = 0; j < m; j++) { const k = 1 / K[j]; for (let q = 0; q < 3; q++) { P[j * 3 + q] *= k; if (c) C[j * 3 + q] *= k; } if (u) { U[j * 2] *= k; U[j * 2 + 1] *= k; } if (n) { const l = Math.hypot(O[j * 3], O[j * 3 + 1], O[j * 3 + 2]) || 1; for (let q = 0; q < 3; q++) O[j * 3 + q] /= l; } }
  const I = [], ix = g.index, T = ix ? ix.count : N, G = new Set(); for (let i = 0; i < T; i += 3) { const a = id[ix ? ix.getX(i) : i], b = id[ix ? ix.getX(i + 1) : i + 1], d = id[ix ? ix.getX(i + 2) : i + 2]; if (a === b || b === d || a === d) continue; const s = Math.min(a, b, d), e = Math.max(a, b, d), k = (s * m + a + b + d - s - e) * m + e; if (G.has(k)) continue; G.add(k); I.push(a, b, d); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (n) o.setAttribute('normal', new THREE.Float32BufferAttribute(O, 3)); if (u) o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (c) o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  if (si) { const X = new Uint16Array(m * 4), W = new Float32Array(m * 4); for (let j = 0; j < m; j++) for (let q = 0; q < 4; q++) { X[j * 4 + q] = si.getComponent(ilk[j], q); W[j * 4 + q] = sw.getComponent(ilk[j], q); } o.setAttribute('skinIndex', new THREE.BufferAttribute(X, 4)); o.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); }
  o.setIndex(m > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); return o;
}
/** L: [{g, m: Matrix4|null, c: renk|null}] → tek geometri. yalin: yalnız köşe yeri (gölge için, kaynaklı) */
export function birlestir(L, yalin = false) {
  let nv = 0, ni = 0; for (const { g } of L) { const n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; }
  const P = new Float32Array(nv * 3), N = yalin ? null : new Int8Array(nv * 4), T = yalin ? null : new Float32Array(nv * 2), C = yalin ? null : new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, q = 0;
  for (const { g, m, c } of L) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, k = g.attributes.color, e = m?.elements, K = p.count; let a = 1, b = 0, d = 0, f = 0, h = 1, s = 0, r = 0, t = 0, w = 1, X = 0, Y = 0, Z = 0, ters = 0; if (e) { [a, b, d] = [e[0], e[1], e[2]]; [f, h, s] = [e[4], e[5], e[6]]; [r, t, w] = [e[8], e[9], e[10]]; X = e[12]; Y = e[13]; Z = e[14]; ters = a * (h * w - s * t) - f * (b * w - d * t) + r * (b * s - d * h) < 0; }
    /* yüz yönleri eş çarpan matrisiyle döner */ const n0 = h * w - s * t, n1 = s * r - f * w, n2 = f * t - h * r, n3 = d * t - b * w, n4 = a * w - d * r, n5 = b * r - a * t, n6 = b * s - d * h, n7 = d * f - a * s, n8 = a * h - b * f; if (c) _c.set(c); const cr = c ? _c.r : 1, cg = c ? _c.g : 1, cb = c ? _c.b : 1;
    for (let i = 0; i < K; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = v + i; P[o * 3] = a * x + f * y + r * z + X; P[o * 3 + 1] = b * x + h * y + t * z + Y; P[o * 3 + 2] = d * x + s * y + w * z + Z; if (yalin) continue;
      if (n) { const l = n.getX(i), j = n.getY(i), y2 = n.getZ(i); let gx = n0 * l + n3 * j + n6 * y2, gy = n1 * l + n4 * j + n7 * y2, gz = n2 * l + n5 * j + n8 * y2; const y3 = (ters ? -127 : 127) / (Math.hypot(gx, gy, gz) || 1); N[o * 4] = rd(gx * y3); N[o * 4 + 1] = rd(gy * y3); N[o * 4 + 2] = rd(gz * y3); }
      if (u) { T[o * 2] = u.getX(i); T[o * 2 + 1] = u.getY(i); } C[o * 4] = Math.min(255, rd((k ? k.getX(i) : 1) * cr * 255)); C[o * 4 + 1] = Math.min(255, rd((k ? k.getY(i) : 1) * cg * 255)); C[o * 4 + 2] = Math.min(255, rd((k ? k.getZ(i) : 1) * cb * 255)); C[o * 4 + 3] = k && k.itemSize > 3 ? rd(k.getW(i) * 255) : 255;
    }
    const ix = g.index; if (ix) { const J = ix.array; for (let i = 0; i < J.length; i += 3) { I[q++] = J[i] + v; I[q++] = J[i + (ters ? 2 : 1)] + v; I[q++] = J[i + (ters ? 1 : 2)] + v; } } else for (let i = 0; i < K; i += 3) { I[q++] = v + i; I[q++] = v + i + (ters ? 2 : 1); I[q++] = v + i + (ters ? 1 : 2); } v += K;
  }
  const o = new THREE.BufferGeometry(); if (yalin) return kaynak(o, P, I); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); o.setAttribute('uv', new THREE.BufferAttribute(T, 2)); o.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); o.setIndex(new THREE.BufferAttribute(I, 1)); return birak(o);
}
/** karta yüklenince işlemcideki kopya bırakılır (sınırlar önceden hesaplanır) */
export function birak(o) { o.computeBoundingBox(); o.computeBoundingSphere(); const b = function () { this.array = new this.array.constructor(0); }; for (const k in o.attributes) o.attributes[k].onUpload(b); o.index?.onUpload(b); return o; }
/** aynı yerdeki köşeleri kaynat: gölge çiziminde kart üçte bir köşe işler */
function kaynak(o, P, I) {
  const n = P.length / 3, id = new Uint32Array(n), M = new Map(), x0 = P[0], y0 = P[1], z0 = P[2]; let m = 0; for (let i = 0; i < n; i++) { const k = ((rd((P[i * 3] - x0) * 330) + 65536) * 131072 + rd((P[i * 3 + 1] - y0) * 330) + 65536) * 131072 + rd((P[i * 3 + 2] - z0) * 330) + 65536; let j = M.get(k); if (j === undefined) { j = m++; M.set(k, j); P[j * 3] = P[i * 3]; P[j * 3 + 1] = P[i * 3 + 1]; P[j * 3 + 2] = P[i * 3 + 2]; } id[i] = j; }
  let q = 0; const J = m > 65535 ? new Uint32Array(I.length) : new Uint16Array(I.length); for (let i = 0; i < I.length; i += 3) { const a = id[I[i]], b = id[I[i + 1]], c = id[I[i + 2]]; if (a === b || b === c || a === c) continue; J[q++] = a; J[q++] = b; J[q++] = c; }
  o.setAttribute('position', new THREE.BufferAttribute(P.slice(0, m * 3), 3)); o.setIndex(new THREE.BufferAttribute(J.slice(0, q), 1)); return birak(o);
}

/* ---------- gölge kopyası: bütün durgun şehir, yalnız ışığın gördüğü katmanda (1) ---------- */
export const GK = 1, GD = 2; /* 1: durgun şehir, 2: hareketli karakterler */ const kp = new THREE.MeshBasicMaterial(), ac = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
export class Golge {
  constructor(boy = 26) { this.H = new Map(); this.b = boy; }
  /** acik: ince yüzey (iki yüzü de gölge atar) */
  ekle(g, m, x, z, acik = false, alt = false) { const k = fl(x / this.b) + ',' + fl(z / this.b) + (acik ? 'a' : 'k') + (alt ? 'u' : ''); let e = this.H.get(k); if (!e) this.H.set(k, e = { acik, L: [] }); e.L.push({ g, m }); }
  bitir(hedef) { const S = []; for (const e of this.H.values()) { const m = new THREE.Mesh(birlestir(e.L, true), e.acik ? ac : kp); durgun(m); m.layers.set(GK); m.castShadow = true; hedef.add(m); S.push(m); } this.H.clear(); return S; }
}
/** yeri hiç değişmeyen parça: matrisi bir daha hesaplanmaz */
export function durgun(m) { m.matrixAutoUpdate = false; m.updateMatrix(); m.updateMatrixWorld(true); return m; }

/* ---------- karakter gölgesi: on parça yerine tek ve sade bir gövde ---------- */
const KG = new Map(); const ATLA = /^(eye|teeth|tongue|hair|taki)/;
export function karakterGolge(a) {
  const L = a.meshes.filter((m) => m.isSkinnedMesh && m.castShadow && !ATLA.test(m.name) && !ATLA.test(m.material.name)); if (!L.length) return null; const an = a.name + '|' + L.map((m) => m.geometry.uuid).join(); let g = KG.get(an);
  if (!g) { const h = a.name === 'skeleton' ? .011 : .0155 * Math.min(1.3, a.K || 1), P = L.map((m) => sadele(m.geometry, h, { yon: 0, deri: 1 })); let n = 0, t = 0; for (const q of P) { n += q.attributes.position.count; t += q.index.count; } const p = new Float32Array(n * 3), x = new Uint16Array(n * 4), w = new Float32Array(n * 4), I = n > 65535 ? new Uint32Array(t) : new Uint16Array(t); let v = 0, i = 0; for (const q of P) { p.set(q.attributes.position.array, v * 3); x.set(q.attributes.skinIndex.array, v * 4); w.set(q.attributes.skinWeight.array, v * 4); for (const k of q.index.array) I[i++] = k + v; v += q.attributes.position.count; } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(x, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); KG.set(an, g); }
  const o = new THREE.SkinnedMesh(g, ac), b = L[0], k = new THREE.Sphere(new THREE.Vector3(), 1.25 * (a.KH || 1)); o.bind(b.skeleton, b.bindMatrix); o.layers.set(GD); o.castShadow = true; o.name = 'golge'; o.intersectsFrustum = (f) => { const r = a.root.scale.y * (a.KH || 1); k.center.set(a.pos.x, a.pos.y + .75 * r, a.pos.z); k.radius = 1.25 * r; return f.intersectsSphere(k); }; b.parent.add(o); for (const m of a.meshes) m.castShadow = false; return o;
}

/* ---------- örneklenmiş eşyayı bölgelere pişir ---------- */
const SD = new WeakMap(); /** uzaktan görünen sade hâl */
export function uzakHal(g, uvK = 14) { let s = SD.get(g); if (s !== undefined) return s; const t = (g.index ? g.index.count : g.attributes.position.count) / 3; if (t < 150) { SD.set(g, g); return g; } g.computeBoundingBox(); const b = g.boundingBox, d = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); s = sadele(g, d / 11, { uvK }); SD.set(g, s); return s; }
const SG = new WeakMap(); /** gölge için en sade hâl: yalnız dış biçim */
export const golgeVer = (g, s) => SG.set(g, s); export function golgeHal(g) { let s = SG.get(g); if (s) return s; const t = (g.index ? g.index.count : g.attributes.position.count) / 3; if (t < 60) { SG.set(g, g); return g; } g.computeBoundingBox(); const b = g.boundingBox, e = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].sort((x, y) => x - y); s = sadele(g, Math.max(1e-3, Math.min(e[2] / 6.5, e[0] / 2.2)), { yon: 0 }); if (s.index.count / 3 > t * .8) s = g; SG.set(g, s); return s; }
export class Toplu {
  constructor(golge) { this.M = new Map(); this.g = golge; }
  ekle(geo, mat, list, far, { shadow = true, yak = 13 } = {}) {
    const cs = Math.max(22, Math.min(46, far * .8)), s = uzakHal(geo); for (const e of list) { const m = e.m || e, p = m.elements, alt = p[13] < -3, k = mat.uuid + '|' + far + '|' + yak + '|' + fl(p[12] / cs) + ',' + fl(p[14] / cs) + (alt ? 'u' : ''); let q = this.M.get(k); if (!q) this.M.set(k, q = { mat, far, yak, L: [], S: [], iki: 0 }); q.L.push({ g: geo, m, c: e.c }); q.S.push({ g: s, m, c: e.c }); if (s !== geo) q.iki = 1; if (shadow) this.g.ekle(golgeHal(geo), m, p[12], p[14], false, alt); }
  }
  bitir(hedef, cull) { for (const q of this.M.values()) { const mk = (L) => { const o = durgun(new THREE.Mesh(birlestir(L), q.mat)); o.receiveShadow = true; o.userData.far = q.far; hedef.add(o); return o; }, a = mk(q.L); if (q.iki) { a.userData.sade = mk(q.S); a.userData.yak = q.yak; } cull.push(a); } this.M.clear(); }
}

/* ---------- görünmeyeni hiç çizme: ekranda birkaç nokta kalan küçük şeyler atlanır ---------- */
const goz = new THREE.Vector3(), _s = new THREE.Sphere(); let esik = .0022; export function gozYeri(p, e) { goz.copy(p); esik = e; }
THREE.Mesh.prototype.intersectsFrustum = function (f) {
  let b = this.boundingSphere; if (b === undefined) { const g = this.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); b = g.boundingSphere; } else if (b === null) { this.computeBoundingSphere(); b = this.boundingSphere; }
  _s.center.copy(b.center).applyMatrix4(this.matrixWorld); _s.radius = this.matrixAutoUpdate ? b.radius * this.matrixWorld.getMaxScaleOnAxis() : b.radius * (this._ol ??= this.matrixWorld.getMaxScaleOnAxis()); const d = goz.distanceTo(_s.center); this._uz = d - _s.radius; if (_s.radius < d * esik && !this.userData.hep) return false; return f.intersectsSphere(_s);
};
/** önden arkaya: arkada kalan pahalı yüzeyler hiç hesaplanmaz */
const kova = (o) => o._uz === undefined ? -1 : Math.max(-1, fl(o._uz / 8));
export const sira = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || kova(a.object) - kova(b.object) || a.material.id - b.material.id || (a.object._uz || 0) - (b.object._uz || 0) || a.id - b.id;
