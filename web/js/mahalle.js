// Yeni mahalleler: şehrin doğusu ve batısı (sokak ağı, evler, simge yapılar)
import * as THREE from '../vendor/three.module.js';
import { P, U, Q } from './core.js';
import { M, T, V, mtx, rng, canvasTex, clothMat } from './geo.js';

const R = rng(9041), R0 = R, rr = (a, b) => a + R() * (b - a), pick = (a) => a[R() * a.length | 0];
export function quarters(k) {
  const { B, W, I, house, arcade, awning, rug, jars, rubble, stall, palm, door, beams, win, torch, SAND, ramp, floor, drift, cloth, spot } = k;
  const roads = []; let hn = 0;
  const road = (x0, x1, z0, z1, w = 1) => { roads.push({ x0, x1, z0, z1, w }); W.roads.push([x0, x1, z0, z1]); };
  /* ---- ev sırası: face = cephenin baktığı yön ---- */
  function row(x0, x1, z0, z1, face, o = {}) {
    const ns = face === 'S' || face === 'N', len = ns ? x1 - x0 : z1 - z0, dep = ns ? z1 - z0 : x1 - x0; let t = 0;
    while (t < len - .2) {
      let L = rr(5.4, 8.8); if (len - t - L < 4.9) L = len - t > 10.6 ? (len - t) / 2 : len - t; const s = Math.min(rr(0, .6), dep * .08), d = dep - s; hn++;
      const ab = face === 'S' ? [x0 + t, z1 - s, x0 + t + L, z1 - s] : face === 'N' ? [x1 - t, z0 + s, x1 - t - L, z0 + s] : face === 'E' ? [x1 - s, z1 - t, x1 - s, z1 - t - L] : [x0 + s, z0 + t, x0 + s, z0 + t + L];
      const dc = o.decay || 0, ruin = R() < dc * .5; let h = rr(o.h0 || 4.2, o.h1 || 9.6); const room = !ruin && L > 5.6 && d > 5.4 && hn % 5 === 2; if (room) h = Math.max(h, 4.4);
      const w = house(...ab, d - .03, ruin ? rr(2.6, 5) : h, { mash: !ruin && !room && h > 6.8 && L > 6.4 && R() < .34 ? L * rr(.4, .6) : 0, crenel: !ruin && R() < .36, dome: !ruin && R() < .13 ? Math.min(L, d) * .34 : 0, mat: R() < (o.white ?? .33) ? M.white : M.adobe, col: pick(SAND), broken: ruin ? .55 : 0, back: o.back, room: room ? (hn / 5 | 0) % 5 : null, doors: room ? [L * rr(.4, .6)] : [L * rr(.25, .75)] });
      if (!ruin && !room && R() < .22) rug(w, L * (R() < .5 ? .14 : .86), 1.8, 1.0, 1.65, hn);
      if (ruin && R() < .7) { const [x, z] = w.at(L / 2, rr(.4, 1)); rubble(x, z, 16, 1.3); }
      t += L;
    }
  }
  function fill(x0, x1, z0, z1, o) {
    const w = x1 - x0, d = z1 - z0; if (Math.min(w, d) < 4) { rubble((x0 + x1) / 2, (z0 + z1) / 2, 18, 1.4); return; }
    if (w >= d) { if (d >= 11.4) { const m = z0 + d * rr(.46, .54); row(x0, x1, m, z1, 'S', o); row(x0, x1, z0, m, 'N', o); } else row(x0, x1, z0, z1, R() < .5 ? 'S' : 'N', { ...o, back: 1 }); }
    else if (w >= 11.4) { const m = x0 + w * rr(.46, .54); row(m, x1, z0, z1, 'E', o); row(x0, m, z0, z1, 'W', o); } else row(x0, x1, z0, z1, R() < .5 ? 'E' : 'W', { ...o, back: 1 });
  }
  function split(x0, x1, z0, z1, o = {}) { // düzensiz ara sokaklar
    const w = x1 - x0, d = z1 - z0; if (Math.max(w, d) < 22 || (Math.max(w, d) < 27 && R() < .35)) return fill(x0, x1, z0, z1, o); const a = rr(2.3, 3.3);
    if (w > d) { const c = x0 + w * rr(.38, .62); road(c - a / 2, c + a / 2, z0, z1); split(x0, c - a / 2, z0, z1, o); split(c + a / 2, x1, z0, z1, o); }
    else { const c = z0 + d * rr(.38, .62); road(x0, x1, c - a / 2, c + a / 2); split(x0, x1, z0, c - a / 2, o); split(x0, x1, c + a / 2, z1, o); }
  }
  /* ---- sokak süsleri ---- */
  function sabat(cx, cz, along, w) { // sokağın üstünden geçen oda
    const h = rr(5.6, 7.2), col = pick(SAND), H = w / 2 + .35; for (const s of [1, -1]) { const e = s * 1.5; const w2 = along === 'z' ? B.wall(M.adobe, cx - s * H, cz + e, cx + s * H, cz + e, h, .35, [{ u: H, w: w - .3, h: 3.0 }, { u: H, w: .8, h: 1.1, y: 4.0 }], col, { solid: false }) : B.wall(M.adobe, cx + e, cz + s * H, cx + e, cz - s * H, h, .35, [{ u: H, w: w - .3, h: 3.0 }, { u: H, w: .8, h: 1.1, y: 4.0 }], col, { solid: false }); win(w2, H, 4.0, .8, 1.1); if (s > 0) beams(w2, h - .7, 6, .4); }
    const [bx, bz] = along === 'z' ? [w + .6, 2.7] : [2.7, w + .6]; B.box(M.planks, cx, 3.05, cz, bx, .18, bz, '#8b6a4c'); B.box(M.adobe, cx, h - .45, cz, bx, .3, bz, col);
  }
  function dress() {
    let n = 0; for (const r of roads) {
      const ax = r.x1 - r.x0 > r.z1 - r.z0, L = ax ? r.x1 - r.x0 : r.z1 - r.z0, w = ax ? r.z1 - r.z0 : r.x1 - r.x0, at = (t, s) => ax ? [r.x0 + t, (r.z0 + r.z1) / 2 + s] : [(r.x0 + r.x1) / 2 + s, r.z0 + t];
      for (let t = rr(3, 6); t < L - 3; t += rr(3.6, 7)) {
        const q = R(), s = R() < .5 ? -1 : 1, [x, z] = at(t, s * (w / 2 - .35)), [cx, cz] = at(t, 0); n++;
        if (q < .26 && w < 5.4) { const a = at(t, -w / 2 - .1), b = at(t + rr(-.5, .5), w / 2 + .1); awning(a[0], a[1], b[0], b[1], rr(3.3, 4.1), rr(3.3, 4.1), rr(2.2, 3.2), n); }
        else if (q < .36 && w < 4.5 && t > 5 && t < L - 5) sabat(cx, cz, ax ? 'x' : 'z', w);
        else if (q < .55) jars(x, z, 2 + (R() * 4 | 0), .4);
        else if (q < .67) rubble(x, z, 16, .9);
        else if (q < .82) drift(x, z, ax ? rr(1.3, 2.8) : rr(.5, .9), ax ? rr(.5, .9) : rr(1.3, 2.8), rr(.14, .36));
        else if (q < .92 && w > 3.4) { const f = ax ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2); const [X, Z] = at(t, s * (w / 2 - .22)); stall(X, Z, f, n); }
        else I.crate.push({ m: mtx(x, 0, z, R() * 3, rr(.8, 1.1)), c: pick(['#e0c6a0', '#c9a67c']) });
      }
    }
  }
  const gateArch = (x, z, along, w = 4.4) => { const h = 7.2, H = w / 2 + 1.1; if (along === 'x') { B.wall(M.block, x + .7, z + H, x + .7, z - H, h, 1.4, [{ u: H, w, h: 5 }], '#ecd0a4', { crenel: 1 }); } else B.wall(M.block, x - H, z + .7, x + H, z + .7, h, 1.4, [{ u: H, w, h: 5 }], '#ecd0a4', { crenel: 1 }); };

  /* ================= BATI ================= */
  road(-23.2, -20.2, -106, 14); road(-148, -23, -2.1, 2.2, 1); road(-148, -23, -40.4, -37); road(-148, -23, -74.4, -71); road(-60, -57, -106, 14); road(-100.4, -97, -106, 14);
  gateArch(-23.6, 0, 'x'); gateArch(-58.5, -38.7, 'x', 3.2);
  split(-57, -23.2, 2.2, 14, {}); split(-97, -60, 2.2, 14, {}); split(-148, -100.4, 2.2, 14, { decay: .5 });
  split(-57, -23.2, -37, -2.1, {}); split(-148, -100.4, -37, -2.1, { decay: .55 }); split(-57, -23.2, -71, -40.4, { white: .6 }); split(-97, -60, -71, -40.4, {}); split(-57, -23.2, -106, -74.4, {}); split(-148, -100.4, -106, -74.4, { decay: .3 });
  dyers(-97, -60, -37, -2.1); oasis(-148, -100.4, -71, -40.4); medrese(-97, -60, -106, -74.4);
  /* ================= DOĞU ================= */
  road(23.6, 26.4, -106, 14); road(26.4, 148, 3.0, 7.0, 1); road(26.4, 148, -44, -40.8); road(26.4, 148, -78, -74.8); road(62, 65.2, -106, 14); road(104, 107.2, -106, 14);
  gateArch(27, 5, 'x', 4.0); gateArch(63.6, -42.4, 'x', 3);
  row(26.4, 62, 7, 14, 'N', {}); row(65.2, 104, 7, 14, 'N', {}); row(107.2, 148, 7, 14, 'N', { decay: .6 });
  split(26.4, 62, -40.8, 3, {}); split(107.2, 148, -40.8, 3, { decay: .7 }); split(26.4, 62, -74.8, -44, {}); split(65.2, 104, -74.8, -44, { white: .55 }); split(65.2, 104, -106, -78, {}); split(107.2, 148, -106, -78, { decay: .5 });
  kervansaray(65.2, 104, -40.8, 3); ksar(107.2, 148, -74.8, -44); kasbah(26.4, 62, -106, -78);
  // çarşı ile yeni mahalleler arası arka sıra
  row(-20.2 + .1, -13.2, -56.8, -32.4, 'W', { back: 1 }); row(12.4, 23.5, -56.8, -33.4, 'E', { back: 1 }); row(16.6, 23.5, -29.2, -15, 'E', { back: 1 });
  dress();

  /* ---- Boyahane ---- */
  function dyers(x0, x1, z0, z1) {
    const D = 6.2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; row(x0, cx - 1.8, z1 - D, z1, 'S', { back: 1 }); row(cx + 1.8, x1, z1 - D, z1, 'S', { back: 1 }); row(x0, x0 + D, z0, z1 - D, 'W', { back: 1 }); row(x1 - D, x1, z0, z1 - D, 'E', { back: 1 }); row(x0 + D, cx - 1.6, z0, z0 + D, 'N', { back: 1 }); row(cx + 1.6, x1 - D, z0, z0 + D, 'N', { back: 1 });
    W.places.push(['Boyahane', cx, cz]); W.yards.push([x0 + D, x1 - D, z0 + D, z1 - D]);
    const X0 = x0 + D + 2.4, X1 = x1 - D - 2.4, Z0 = z0 + D + 2.6, Z1 = z1 - D - 3.4, nx = 6, nz = 6, dye = ['#a3271c', '#c98a1c', '#20476e', '#5c2440', '#8f4a1c', '#e4d5b4', '#2d5a4a', '#6d1a18'];
    const mt = (c) => (W.dye[c] ||= P(new THREE.MeshStandardMaterial({ color: c, roughness: .42, normalMap: T.sand_n }))); const rg = new THREE.CylinderGeometry(.92, 1.0, .52, 18, 1, true), ri = new THREE.CylinderGeometry(.76, .76, .52, 18, 1, true); ri.scale(-1, 1, 1);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (Math.abs(i - 2.5) < 1 && j < 1) continue; const x = X0 + (X1 - X0) * i / (nx - 1), z = Z0 + (Z1 - Z0) * j / (nz - 1); B.add(M.white, rg, mtx(x, .24, z), '#e8d2b0'); B.add(M.white, ri, mtx(x, .24, z), '#9c8468'); B.add(M.white, new THREE.RingGeometry(.74, .94, 18), mtx(x, .5, z, 0, 1, 1, 1, -Math.PI / 2), '#efdcbb'); const c = R() < .16 ? null : dye[(i * 3 + j * 5 + (R() * 2 | 0)) % 8]; const g = new THREE.CircleGeometry(.76, 18); B.add(c ? mt(c) : M.dark, g, mtx(x, c ? rr(.22, .40) : .1, z, 0, 1, 1, 1, -Math.PI / 2), '#fff'); B.solid(x, z, .7, .7, 0, 0, .9).nocam = 1; B.solid(x, z, .7, .7, .785, 0, .9).nocam = 1; }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { // kurutma ipleri
      const x = cx + s * ((X1 - X0) / 2 + 1.15), z = Z0 + (Z1 - Z0) * (i + .1) / 3.2; for (const q of [-1.35, 1.35]) B.add(M.planks, new THREE.CylinderGeometry(.045, .055, 2.9, 7), mtx(x, 1.45, z + q, 0, 1, 1, 1, rr(-.03, .03)), '#8a6a4c'); B.add(M.planks, new THREE.CylinderGeometry(.035, .035, 3, 6), mtx(x, 2.72, z, 0, 1, 1, 1, Math.PI / 2), '#8a6a4c'); if (R() < .85) cloth(x, 1.62, z, Math.PI / 2, 2.3, 2.1, i + (s > 0 ? 4 : 0)); }
    jars(cx - 4, Z1 + 1.6, 7, 1); jars(cx + 5, Z1 + 1.4, 6, .8); drift(X0 - 1, Z0 - 1, 2, 1.4, .3); spot('boya', cx + 3.2, .06, Z1 + 1.5); roads.push();
  }
  /* ---- Vaha ---- */
  function oasis(x0, x1, z0, z1) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; W.places.push(['Vaha', cx, cz]); W.yards.push([x0, x1, z0, z1]); const w = 19, d = 9.5;
    const gw = (ax, az, bx, bz, u) => B.wall(M.adobe, ax, az, bx, bz, 2.7, .45, u ? [{ u, w: 2.4, h: 2.35 }] : [], '#ecd2a6', { crenel: 1 }); gw(x0, z1, x1, z1, 24); gw(x1, z1, x1, z0, 15); gw(x1, z0, x0, z0, 24);
    for (const [px, pz, pw, pd] of [[cx, cz - d / 2, w + 1.4, .7], [cx, cz + d / 2, w + 1.4, .7], [cx - w / 2, cz, .7, d - .7], [cx + w / 2, cz, .7, d - .7]]) { B.box(M.block, px, -.1, pz, pw, .62, pd, '#e8cfa4'); B.solid(px, pz, pw / 2, pd / 2, 0, -1, .9).nocam = 1; } B.solid(cx, cz, w / 2, d / 2, 0, -1, .9).nocam = 1;
    const wm = new THREE.MeshStandardMaterial({ color: '#0f2a2a', roughness: .05, metalness: .0 }); wm.envMapIntensity = 1.25; P(wm, (s) => { s.uniforms.tN = { value: T.noise }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tN;uniform float uTime,uWind;').replace('#include <normal_fragment_maps>', `vec3 wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz; vec2 q=wp.xz; float t=uTime*.03; vec2 e=vec2(.004,0.);
      #define HW(p) (texture2D(tN,(p)*.21+vec2(t,t*.6)).r+texture2D(tN,(p)*.47-vec2(t*1.3,-t)).g*.6)
      float h0=HW(q); vec2 gr=vec2(HW(q+vec2(.05,0.))-h0,HW(q+vec2(0.,.05))-h0); vec3 nw=normalize(vec3(-gr.x*1.1,1.,-gr.y*1.1)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz);`).replace('#include <map_fragment>', 'vec3 wq=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz; float ed=smoothstep(.0,1.4,min(' + (w / 2 - .35).toFixed(2) + '-abs(wq.x-(' + cx.toFixed(2) + ')),' + (d / 2 - .35).toFixed(2) + '-abs(wq.z-(' + cz.toFixed(2) + ')))); diffuseColor.rgb=mix(vec3(.16,.17,.10),vec3(.012,.05,.05),ed)*(.8+.5*texture2D(tN,wq.xz*.3).g);'); }, 'su');
    const wg = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, d - .6), wm); wg.rotation.x = -Math.PI / 2; wg.position.set(cx, .36, cz); wg.receiveShadow = true; k.scene.add(wg); W.water = wg;
    for (const [a, b, h] of [[-13, -7.5, 8], [-8, -8.5, 6.4], [-2, -7.6, 9], [4, -8.4, 7], [10, -7.4, 8.6], [14, -3, 6.6], [13.5, 4.5, 9.2], [8, 8, 7], [2, 7.4, 8.4], [-4.5, 8.3, 6.6], [-10, 7.6, 9], [-14, 2, 7.6], [18, 9, 7], [-19, -9, 6.4], [19, -10, 8], [-18, 10, 7.2]]) palm(cx + a, cz + b, h, rr(-.2, .2));
    const near = (n, a, b, R = R0, rr = (a, b) => a + R() * (b - a), pick = (a) => a[R() * a.length | 0]) => { for (let i = 0; i < n; i++) { const t = R() * 6.283, X = cx + Math.cos(t) * (w / 2 + rr(a, b)), Z = cz + Math.sin(t) * (d / 2 + rr(a, b)); if (Math.abs(X - cx) < w / 2 + .45 && Math.abs(Z - cz) < d / 2 + .45) continue; I.grass.push({ m: mtx(X, 0, Z, R() * 7, rr(.6, 1.35), rr(.5, 1.3)), c: pick(['#ffffff', '#e8e2b8', '#d8e0b0', '#fff2c8']) }); } }; near(420, .5, 3.4); near(260, 2, 9); if (Q.level > 2) { const q = rng(77); near(620, .5, 4.2, q); near(420, 2, 10, q); }
    // kubbeli köşk
    const px = cx - 17, pz = cz; for (const [a, b, c, e] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) B.wall(M.white, px + a * 2.3, pz + b * 2.3, px + c * 2.3, pz + e * 2.3, 3.7, .45, [{ u: 2.3, w: 2.7, h: 2.9 }], '#f3e6cf', { rough: 0 }); { const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * 2.2, Math.sin(a) * 2.5)); } B.box(M.white, px, 3.6, pz, 4.9, .3, 4.9, '#efe0c6'); B.add(M.white, new THREE.LatheGeometry(pts, 28), mtx(px, 3.88, pz), '#f7ecd9', { proj: false }); }
    B.box(M.block, px, 0, pz - 1, 1.6, .42, .6, '#e2c69c'); B.solid(px, pz - 1, .8, .3, 0, 0, .8); spot('vaha', px + .1, .47, pz - 1); jars(px + 1.2, pz + 1.3, 3, .3); drift(x0 + 3, z0 + 4, 4, 3, .7); drift(x1 - 4, z1 - 4, 3.4, 2.4, .5); drift(x0 + 3, z1 - 5, 3, 4, .8);
  }
  /* ---- Medrese ---- */
  function medrese(x0, x1, z0, z1) {
    const D = 5.2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, c = '#f1e3cb'; W.places.push(['Medrese', cx, cz]); W.yards.push([x0 + D, x1 - D, z0 + D, z1 - D]);
    const a = x0 + D, b = x1 - D, e = z0 + D, f = z1 - D; arcade(a, f, a, e, 4.4, 5, 3.4, { mat: M.white, col: c }); arcade(b, e, b, f, 4.4, 5, 3.4, { mat: M.white, col: c, par: 1 }); arcade(a, e, b, e, 4.4, 7, 3.4, { mat: M.white, col: c, par: 1 });
    // güney: büyük eyvan kapısı
    B.wall(M.block, x0, z1 - .2, x1, z1 - .2, 7.6, 1.0, [{ u: (x1 - x0) / 2, w: 3.2, h: 4.8 }], '#f1d9b2', { crenel: 1 }); for (const [w2, h2, d2] of [[6.4, 8.6, .5], [5.0, 7.0, .26]]) B.wall(M.block, cx - w2 / 2, z1 - .2 + d2, cx + w2 / 2, z1 - .2 + d2, h2 + .6, d2, [{ u: w2 / 2, w: w2 - 1.6, h: h2 - 1.6 }], '#ecd0a2', { solid: false, rough: 0 });
    const fz = new THREE.Mesh(new THREE.PlaneGeometry(6, .7), M.frieze); fz.position.set(cx, 8.5, z1 + .32); k.scene.add(fz); for (const s of [-1, 1]) B.wall(M.white, s < 0 ? x0 : b, f, s < 0 ? a : x1, f, 6, .5, [], c, { crenel: 1 });
    // şadırvan
    B.add(M.block, new THREE.CylinderGeometry(2.1, 2.2, .6, 8, 1, true), mtx(cx, .3, cz), '#ecd2a8'); B.add(M.block, new THREE.RingGeometry(1.6, 2.12, 8), mtx(cx, .6, cz, 0, 1, 1, 1, -Math.PI / 2), '#f2dcb4'); B.add(M.dark, new THREE.CircleGeometry(1.7, 8), mtx(cx, .16, cz, 0, 1, 1, 1, -Math.PI / 2)); B.add(M.block, new THREE.CylinderGeometry(.2, .32, 1.5, 10), mtx(cx, .75, cz), '#ecd2a8'); B.add(M.block, new THREE.CylinderGeometry(.7, .22, .28, 14), mtx(cx, 1.5, cz), '#ecd2a8'); B.solid(cx, cz, 1.9, 1.9, 0, 0, 1); B.solid(cx, cz, 1.9, 1.9, .785, 0, 1);
    { const pts = []; for (let i = 0; i <= 20; i++) { const q = i / 20 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(q) * 4.6 * (1 + .05 * Math.sin(q * 2)), Math.sin(q) * 5.4)); } const g = new THREE.LatheGeometry(pts, 40), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 28, uv.getY(i) * 8); B.add(M.block, new THREE.CylinderGeometry(4.7, 4.9, 2, 16, 1, true), mtx(cx, 7.4, e - 3.6), '#e9cda2', { proj: false }); B.add(M.white, g, mtx(cx, 8.3, e - 3.6), '#f5ead6', { proj: false }); B.add(M.brass, new THREE.ConeGeometry(.1, 1.5, 8), mtx(cx, 14.3, e - 3.6), '#fff', { proj: false }); }
    { const mx = x0 + 3, mz = z1 - 3.4; let y = 0; for (const [s, h, q] of [[4.4, 11, 0], [3.4, 7, 1], [2.4, 4, 2]]) { const c2 = s / 2; for (const [i, j, l, m] of [[-c2, c2, c2, c2], [c2, c2, c2, -c2], [c2, -c2, -c2, -c2], [-c2, -c2, -c2, c2]]) { const w = B.wall(M.block, mx + i, mz + j, mx + l, mz + m, h, .35, [{ u: c2, w: .8, h: 1.7, y: h - 3 }], '#f3dcb4', { y0: y, crenel: 1, solid: q === 0 }); const [p, r] = w.at(c2, -.3); B.add(M.dark, new THREE.PlaneGeometry(.8, 1.7), mtx(p, y + h - 2.15, r, w.ry)); } B.box(M.block, mx, y + h - .3, mz, s, .3, s, '#f3dcb4'); y += h; } B.add(M.white, new THREE.SphereGeometry(1.0, 20, 12, 0, 7, 0, 1.7), mtx(mx, y + .1, mz, 0, 1, 1.3), '#f7ecd9', { proj: false }); W.birds.push([mx, y + 4, mz]); }
    palm(cx - 7, cz - 4, 6.4, .14); palm(cx + 7.5, cz + 3, 7.2, -.12); jars(a + 1.4, f - 1.5, 5, .6); rubble(b - 2, e + 2, 30, 1.8); drift(b - 1.6, f - 2, 1.8, 3, .45); drift(a + 1, e + 3, 1.2, 2.4, .3); spot('medrese', cx, .66, cz + 1.85); roads.push({ x0: cx - 1.6, x1: cx + 1.6, z0: z1 - 4, z1, w: 1 });
  }
  /* ---- Kervansaray ---- */
  function kervansaray(x0, x1, z0, z1) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, D = 4.6, a = x0 + D, b = x1 - D, e = z0 + D, f = z1 - D; W.places.push(['Kervansaray', cx, cz]); W.yards.push([a, b, e, f]);
    B.wall(M.block, x0, z1, x1, z1, 8.4, 1, [{ u: (x1 - x0) / 2, w: 3.6, h: 5 }], '#ecd0a4', { crenel: 1 }); B.wall(M.block, x1, z1, x1, z0, 8, .9, [], '#e6c79b', { crenel: 1 }); B.wall(M.block, x1, z0, x0, z0, 8, .9, [{ u: (x1 - x0) / 2, w: 2.6, h: 3.6 }], '#e6c79b', { crenel: 1 }); B.wall(M.block, x0, z0, x0, z1, 8, .9, [], '#e6c79b', { crenel: 1 });
    for (const [x, z] of [[x0, z1], [x1, z1], [x0, z0], [x1, z0]]) { B.add(M.block, new THREE.CylinderGeometry(1.7, 2.2, 9.4, 16, 5, true), mtx(x, 4.7, z), '#e8cda2', { proj: false }); B.add(M.block, new THREE.CylinderGeometry(1.95, 1.7, .7, 16), mtx(x, 9.7, z), '#dcbd92', { proj: false }); B.solid(x, z, 1.7, 1.7, .5, 0, 10); }
    arcade(a, f, a, e, 4.1, 7, 3.2, { mat: M.block, col: '#efd6ac' }); arcade(b, e, b, f, 4.1, 7, 3.2, { mat: M.block, col: '#efd6ac', par: 1 }); arcade(a, e, cx - 2.2, e, 4.1, 3, 3.2, { mat: M.block, col: '#efd6ac' }); arcade(cx + 2.2, e, b, e, 4.1, 3, 3.2, { mat: M.block, col: '#efd6ac' }); for (const s of [-1, 1]) B.wall(M.block, s < 0 ? x0 + .9 : cx + 2.4, f, s < 0 ? cx - 2.4 : x1 - .9, f, 4.6, .5, [], '#efd6ac', { crenel: 1 }); B.wall(M.block, cx - 2.4, z1 - .9, cx - 2.4, f - .4, 4.6, .4, [], '#e6c79b', {}); B.wall(M.block, cx + 2.4, f - .4, cx + 2.4, z1 - .9, 4.6, .4, [], '#e6c79b', {}); W.cart.push([cx - 5, cz + 4, .4], [cx + 6, cz - 7, 2.2]); for (const [x, z, r] of W.cart.slice(-2)) k.cart(x, z, r);
    // hayvan yalağı + çadırlar
    B.box(M.block, cx, 0, cz, 5.2, .7, 1.5, '#dcc097'); B.box(M.dark, cx, .701, cz, 4.7, .01, 1.0, '#fff'); B.solid(cx, cz, 2.6, .75, 0, 0, 1);
    for (const [x, z, q, n] of [[cx - 8, cz - 6, 0, 0], [cx + 8, cz + 6, 1, 2], [cx - 7.5, cz + 10, 0, 1]]) { for (const [i, j] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) B.add(M.planks, new THREE.CylinderGeometry(.04, .05, 2.3, 6), mtx(x + i, 1.15, z + j, 0, 1, 1, 1, rr(-.05, .05), rr(-.05, .05)), '#8a6a4c'); awning(x - 1.8, z, x + 1.8, z, 2.35, 2.25, 2.9, n); for (let i = 0; i < 4; i++) I.sack.push({ m: mtx(x + rr(-1.2, 1.2), 0, z + rr(-1, 1), R() * 7, rr(.8, 1.1)), c: pick(['#b89b72', '#a5885f', '#c9ae86']) }); I.crate.push({ m: mtx(x + 1, 0, z - .8, R(), 1) }); }
    jars(cx + 2, f - 1.8, 6, .9); jars(a + 1.3, cz, 4, .4); drift(a + 1.2, e + 3, 1.4, 3, .4); drift(b - 2, f - 2.2, 2.4, 1.5, .4); rubble(b - 2.5, e + 3, 26, 1.8); spot('kervan', cx + 8.2, .62, cz + 5.2); I.crate.push({ m: mtx(cx + 8.2, 0, cz + 5.2, .2, 1) }); B.solid(cx + 8.2, cz + 5.2, .32, .32, .2, 0, .8);
  }
  /* ---- Tahıl kalesi (ksar) ---- */
  function ksar(x0, x1, z0, z1) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; W.places.push(['Tahıl Kalesi', cx, cz]); W.yards.push([x0, x1, z0, z1]); const cell = (x, z, ry, w, n, dp) => { // üst üste tonozlu ambar gözleri
      const s = new THREE.Shape(), r = w / 2, h = n * 2.35 - .5; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h); for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; s.lineTo(Math.cos(a) * r, h + Math.sin(a) * r * .9); } s.lineTo(-r, h); s.closePath();
      for (let i = 0; i < n; i++) { const y = .12 + i * 2.35, q = new THREE.Path(), ww = .48, hh = i ? 1.25 : 1.75; q.moveTo(-ww, y); q.lineTo(ww, y); q.lineTo(ww, y + hh - ww); for (let j = 1; j < 7; j++) { const a = Math.PI * j / 7; q.lineTo(Math.cos(a) * ww, y + hh - ww + Math.sin(a) * ww); } q.lineTo(-ww, y + hh - ww); q.closePath(); s.holes.push(q); }
      const g = new THREE.ExtrudeGeometry(s, { depth: dp, bevelEnabled: false, curveSegments: 4 }); const m = mtx(x, 0, z, ry); const col = pick(['#e6c79b', '#efd9b4', '#dcb084', '#e9cfa6']); B.add(M.adobe, g, m.clone().multiply(mtx(0, 0, -dp)), col); B.add(M.dark, new THREE.PlaneGeometry(w - .2, h), m.clone().multiply(mtx(0, h / 2, -.75)), '#fff'); const nx = Math.sin(ry), nz = Math.cos(ry);
      for (let i = 1; i < n; i++) for (const e of [-.62, .62]) I.beam.push({ m: m.clone().multiply(mtx(e, i * 2.35 + .02, .12, 0, .8, .55, .8, Math.PI / 2)), c: '#8a6a4c' }); if (R() < .4) { const g2 = new THREE.BoxGeometry(.9, 1.5, .06); B.add(M.gate, g2, m.clone().multiply(mtx(-.25, .85, .05, .5)), '#c9a98a', { proj: false }); } B.solid(x - nx * dp / 2, z - nz * dp / 2, w / 2, dp / 2, ry, 0, h + 1); };
    const line = (ax, az, bx, bz, ry, n0 = 3) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2.9); for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (Math.abs(t - .5) < .055) continue; cell(ax + (bx - ax) * t, az + (bz - az) * t, ry, L / n + .02, n0 - (R() < .25 ? 1 : 0) + (R() < .2 ? 1 : 0), 5); } };
    line(x0 + 1, z0 + 5.4, x1 - 1, z0 + 5.4, 0); line(x0 + 1, z1 - 5.4, x1 - 1, z1 - 5.4, Math.PI); line(x1 - 5.4, z0 + 6, x1 - 5.4, z1 - 6, -Math.PI / 2, 4); line(x0 + 5.4, z0 + 6, x0 + 5.4, z1 - 6, Math.PI / 2);
    for (const [ax, az, bx, bz, u] of [[x0, z1, x1, z1, (x1 - x0) / 2], [x1, z0, x0, z0, (x1 - x0) / 2]]) B.wall(M.adobe, ax, az, bx, bz, 5.6, .4, [{ u, w: 2.6, h: 3.2 }], '#e2c094', {}); B.wall(M.adobe, x0, z0, x0, z1, 5.6, .4, [{ u: (z1 - z0) / 2, w: 2.2, h: 3 }], '#e2c094', {}); 
    drift(cx - 6, cz + 3, 5, 3.4, .7); drift(cx + 7, cz - 4, 4, 3, .55); jars(cx + 3, cz + 5, 7, 1); jars(cx - 9, cz - 6, 6, .8); rubble(cx + 9, cz + 6, 30, 1.8); for (let i = 0; i < 9; i++) I.sack.push({ m: mtx(cx + rr(-3, 3), 0, cz - 7 + rr(-.6, .6), R() * 7, rr(.8, 1.1)), c: pick(['#b89b72', '#a5885f']) }); I.crate.push({ m: mtx(cx, 0, cz, .4, 1.1) }); B.solid(cx, cz, .36, .36, .4, 0, .9); spot('ksar', cx, .68, cz); for (const [x, z] of [[118.4, -56.5], [118, -63.4], [124, -66.6], [131.8, -66.4], [137.4, -63.2], [137.2, -57.2], [123.6, -52.6], [131.6, -61.8], [131, -52.4]]) { I.jar.push({ m: mtx(x, 0, z, x, 2.35), c: '#c08a62' }); I.jar.push({ m: mtx(x + .75, 0, z + .3, z, 1.9), c: '#b0724c' }); B.solid(x, z, .5, .5, .6, 0, 1.55).nocam = 1; B.solid(x + .75, z + .3, .4, .4, .2, 0, 1.3).nocam = 1; } palm(cx - 3, cz - 2.5, 7, .12);
  }
  /* ---- Kasba: çatısına çıkılır ---- */
  function kasbah(x0, x1, z0, z1) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2 - 1, X0 = cx - 10, X1 = cx + 10, Z0 = cz - 8.5, Z1 = cz + 8.5, H = 7, c = '#dcae80'; W.places.push(['Kasba', cx, cz]); W.yards.push([x0, x1, z0, z1]);
    const tower = (x, z, s, h) => { const g = new THREE.BoxGeometry(s, h, s, 1, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + .5, q = 1 - t * .20; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); B.add(M.adobe, g, mtx(x, h / 2, z), c); const st = s * .80; for (const [a, b, ry] of [[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]]) { for (let r = 0; r < 3; r++) for (let j = -1; j <= 1; j++) { const y = h - 1.0 - r * .75, off = s / 2 * (1 - y / h * .20) + .012; if (r === 1 && j) continue; B.add(M.dark, new THREE.PlaneGeometry(r === 1 ? .5 : .26, r === 1 ? .62 : .42), mtx(x + a * off + (b ? j * st * .27 : 0), y, z + b * off + (a ? j * st * .27 : 0), ry, 1, 1, 1, -.02), '#fff'); } for (const j of [-1, 1]) B.box(M.adobe, x + a * st * .42 + (b ? j * st * .40 : 0), h - .02, z + b * st * .42 + (a ? j * st * .40 : 0), st * .2, .85, st * .2, c); } B.box(M.adobe, x, h, z, st, .3, st, c); B.solid(x, z, s / 2, s / 2, 0, -1, h + 1); };
    const op = []; for (let i = 0; i < 5; i++) op.push({ u: 3 + i * 3.5, w: .55, h: 1.1, y: 4.2 }); const w = B.wall(M.adobe, X0, Z1, X1, Z1, H, .6, op, c, {}); op.forEach((q) => win(w, q.u, q.y, q.w, q.h)); B.wall(M.adobe, X1, Z1, X1, Z0, H, .6, [], c, {}); B.wall(M.adobe, X1, Z0, X0, Z0, H, .6, [], c, {}); B.wall(M.adobe, X0, Z0, X0, Z1, H, .6, [], c, {});
    B.box(M.adobe, cx, H - .3, cz, 19.4, .3, 16.4, '#e2b98c'); tower(X0, Z1, 4, 11.5); tower(X1, Z1, 4, 11.5); tower(X0, Z0, 4, 12.6); tower(X1, Z0, 4, 14.5); floor(X0, X1, Z0, Z1 + .2, H); beams(w, H - .8, 26, .4);
    const par = (ax, az, bx, bz) => { B.wall(M.adobe, ax, az, bx, bz, .95, .35, [], c, { y0: H - .02, crenel: 1 }); }; par(X1 - .1, Z1 - 2, X1 - .1, Z0 + 2); par(X1 - 2, Z0 + .1, X0 + 2, Z0 + .1); par(X0 + .1, Z0 + 2, X0 + .1, Z1 - 2); par(X0 + 2, Z1 - .1, X1 - 5.2, Z1 - .1);
    // dış merdiven (batıdan doğuya, güney duvarına yaslı)
    const sx0 = X0 + 3.6, sx1 = X1 - 5.0, sz = Z1 + .85; ramp(sx0, sx1, sz - .75, sz + .75, 0, H, 'x'); floor(sx1 - .1, sx1 + 3.2, sz - .95, sz + .8, H); B.box(M.adobe, sx1 + 1.5, 0, sz, 3, H, 1.5, c); B.solid(sx1 + 1.5, sz, 1.5, .75, 0, -1, H - .2); const ns = 34, sw = (sx1 - sx0) / ns; for (let i = 0; i < ns; i++) { const h = (i + 1) * H / ns; B.box(M.adobe, sx0 + (i + .5) * sw, Math.max(0, h - 1.6), sz, sw + .01, Math.min(1.6, h), 1.5, '#e8c89c'); }
    { const n = 14; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = sx0 + (sx1 - sx0) * t, h = t * H; if (i > 1) B.box(M.adobe, x, Math.max(0, h - 1.2), sz + .86, (sx1 - sx0) / n + .02, Math.min(1.2, h) + .75, .24, c); B.solid(x, sz, (sx1 - sx0) / n / 2, .74, 0, -1, h - .32); if (i > 1) B.solid(x, sz + .9, (sx1 - sx0) / n / 2 + .02, .13, 0, -1, h + 1.1).nocam = 1; } B.solid(sx1 + 1.5, sz + .9, 1.6, .13, 0, -1, H + 1).nocam = 1; B.box(M.adobe, sx1 + 1.5, H, sz + .82, 3, .75, .24, c); B.solid(sx1 + 3.05, sz, .1, .8, 0, 0, H + 1).nocam = 1; B.box(M.adobe, sx1 + 3, H, sz, .2, .75, 1.5, c); }
    awning(cx - 5, cz - 3, cx - .5, cz - 3, H + 2.5, H + 2.3, 3.2, 1); for (const [i, j] of [[-5, -4.5], [-.5, -4.5], [-5, -1.5], [-.5, -1.5]]) B.add(M.planks, new THREE.CylinderGeometry(.045, .055, 2.5, 6), mtx(cx + i, H + 1.25, cz + j), '#8a6a4c'); B.box(M.planks, cx - 2.6, H + .32, cz - 3, 1.5, .07, .8, '#8d6c4d'); for (const s of [-1, 1]) B.box(M.planks, cx - 2.6 + s * .6, H, cz - 3, .08, .32, .7, '#7d5b40'); spot('kasba', cx - 2.6, H + .42, cz - 3); W.roof = new V(cx, H, cz);
    row(x0, x0 + 6, z0, z1 - 8, 'W', { back: 1 }); drift(cx, z1 - 3, 4, 1.6, .3); jars(cx + 12, z1 - 5, 6, .9); palm(cx + 13.5, z1 - 7, 7.4, .1); palm(cx - 11.8, z1 - 3.6, 6.2, -.1); rubble(cx + 12.5, z0 + 6, 26, 1.8); W.birds.push([X1, 19, Z0]);
  }
}
/* ---- kuş sürüsü ---- */
export function birds(scene, list) {
  const n = 42, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .16, 0, 0, -.16, .42, 0, -.04, 0, 0, .16, -.42, 0, -.04, 0, 0, -.16, 0, .015, -.14, .06, .01, -.34, -.06, .01, -.34], 3)); const a = new Float32Array(n * 4), q = rng(4), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.set([q(), q(), q(), q()], i * 4); const p = list[i % list.length]; c.set(p, i * 3); } const ig = new THREE.InstancedBufferGeometry(); ig.setAttribute('position', g.attributes.position); ig.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); ig.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3)); ig.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uC: { value: new THREE.Color('#1c1512') } }, vertexShader: `attribute vec4 aR;attribute vec3 aC;uniform float uTime;varying float vD;
    vec3 path(float t){float r=9.+aR.y*17.;return aC+vec3(cos(t)*r,sin(t*1.7+aR.z*9.)*2.6+aR.w*8.,sin(t)*r*(.7+.4*aR.z));}
    void main(){float s=(.20+.10*aR.z)*(aR.x>.5?1.:-1.);float t=uTime*s+aR.x*40.;vec3 p=path(t),q=path(t+.02*sign(s));vec3 f=normalize(q-p),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);r=normalize(r+u*sign(s)*-.35);u=cross(f,r);float g=sin(uTime*.7+aR.y*30.);float w=sin(uTime*(13.+aR.w*5.)+aR.x*50.)*smoothstep(-.3,.4,g)*.8+.15;vec3 v=position;v.y+=abs(v.x)*w;v.x*=cos(w*.6);vec3 k=p+(r*v.x+u*v.y+f*v.z)*(.75+.4*aR.y);vec4 e=viewMatrix*vec4(k,1.);vD=-e.z;gl_Position=projectionMatrix*e;}`, fragmentShader: 'uniform vec3 uC;varying float vD;void main(){gl_FragColor=vec4(mix(uC,vec3(.45,.32,.24),1.-exp(-vD*.006)),1.);}' });
  const o = new THREE.Mesh(ig, m); o.frustumCulled = false; scene.add(o); return o;
}
