// Rüzgâr ve atalet: saç, kıyafet ve atkı aynı esintiyle oynar
import { U, fx } from './core.js';
import { G } from './game.js';
import { v } from './ortak.js';
export const RZ = v(0, 0, 0); const n1 = (t) => Math.sin(t) * .5 + Math.sin(t * 1.73 + 1.3) * .3 + Math.sin(t * 3.11 + .4) * .2; let t = 0, k = 1, cek = 1;
/** m/sn olarak rüzgâr */
export function ruzgar(dt) { t += dt; const ic = G.inRoom || U.uUnder.value > .4 ? .06 : G.roofed ? .45 : 1; cek += (ic - cek) * Math.min(1, dt * 2.5); const f = fx.storm || 0, es = Math.max(0, n1(t * .42)), a = .55 + n1(t * .11) * .7, g = (1.0 + 3.2 * es * es + 1.1 * Math.max(0, n1(t * 1.9 + 4))) * (U.uWind.value ?? 1) * (1 + f * 7) * cek * k; RZ.set(Math.sin(a) * g, n1(t * 1.3) * .22 * g, Math.cos(a) * g); U.uRuz.value.copy(RZ); return RZ; }
/** yay: ağırlıklı ucun başa göre kayması */
export class Yay { constructor(sert = 90, son = 9, tut = .05, ruz = .0075) { Object.assign(this, { sert, son, tut, ruz, x: v(0, 0, 0), h: v(0, 0, 0), p: null, w: v(0, 0, 0), a: v(0, 0, 0) }); }
  kare(p, dt, cik) { if (!this.p) { this.p = p.clone(); return; } dt = Math.min(dt, .05); if (dt < 1e-4) return; const w = this.a.copy(p).sub(this.p).divideScalar(dt); this.p.copy(p); if (w.lengthSq() > 300) { this.w.set(0, 0, 0); this.x.set(0, 0, 0); this.h.set(0, 0, 0); cik.copy(this.x); return; }
    /* hava direnci: rüzgâr eksi kendi hızı */ const sx = RZ.x - w.x, sy = RZ.y - w.y * .8, sz = RZ.z - w.z, n = Math.max(1, Math.ceil(dt / .012)), q = dt / n, ax = (w.x - this.w.x) / dt, ay = (w.y - this.w.y) / dt, az = (w.z - this.w.z) / dt; this.w.copy(w); const c = (e) => Math.max(-30, Math.min(30, e)); for (let i = 0; i < n; i++) { this.h.x += (-this.sert * this.x.x - this.son * this.h.x + sx * this.ruz * this.sert - c(ax) * .28) * q; this.h.y += (-this.sert * this.x.y - this.son * this.h.y + sy * this.ruz * this.sert - c(ay) * .28) * q; this.h.z += (-this.sert * this.x.z - this.son * this.h.z + sz * this.ruz * this.sert - c(az) * .28) * q; this.x.addScaledVector(this.h, q); } const l = this.x.length(); if (l > this.tut) { this.x.multiplyScalar(this.tut / l); this.h.multiplyScalar(.6); } cik.copy(this.x); } }
