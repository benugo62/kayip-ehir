// Yapay zekâ arkadaş: yanında yürüyen, savaşan, görev çözen ve yazışılan ikinci çocuk (gövde ve işler; anlama tarafı zeka.js)
import * as THREE from '../vendor/three.module.js';
import { O, tusAd, dinle } from './secenek.js';
import { camera, cur, U } from './core.js';
import { W, floorAt } from './world.js';
import { collide } from './geo.js';
import { Actor } from './actors.js';
import * as A from './audio.js';
import { ui, $, inp, touch } from './ui.js';
import { cev } from './dil.js';
import { G, H, ITEMS, BEADS, boy, player, props, after, dust, cl, damp, wrap } from './game.js';
import { nav, night, makeNoise } from './gece.js';
import { S, yzAtis } from './savas.js';
import { fox } from './tilki.js';
import { RENK } from './cevrim.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), pos = player.pos, hyp = Math.hypot, any = (a) => a[Math.random() * a.length | 0], _h = v(0, 0, 0), _p = v(0, 0, 0);
export const Y = { on: false, a: null, p: null, yaw: 0, sp: 0, mod: 'takip', savun: true, is: null, ad_: '', gecmis: [], dusman: 0 };
let DT = .016, kuyruk = [], iz = [], izT = v(0, -99, 0), lamba, isik, et, bal, adE, balT = 0, atT = 0, fA = null, fK = '', fT = 0, col = [], colT = 0, lafT = 12, hw = 0, emir = 0, el = null, once = {}, bekN = null, yat = 0;
export const ad = () => (O.yAd || 'Baran').slice(0, 14);
/* ================= KURULUŞ ================= */
export function initYoldas() {
  et = document.createElement('div'); et.className = 'et yz'; bal = document.createElement('p'); adE = document.createElement('span'); et.append(bal, adE); $('etk').append(et); dinle(['yoldas', 'yAd', 'yRenk'], () => { if (G.mode === 'play' || G.mode === 'pause') O.yoldas ? ac() : kapa(); gor(); });
  isik = { p: v(0, -99, 0), on: true, big: .001, k: 4, r: 10, mov: 1 };
}
const gor = () => { adE.textContent = ad(); adE.style.setProperty('--r', RENK[O.yRenk]?.[1] || '#2b7d92'); Y.a?.renk?.(RENK[O.yRenk]?.[1]); };
export function ac() { if (!O.yoldas || G.net) return kapa(); if (!Y.a) { Y.a = new Actor('boy', { clone: true, tam: true }); Y.p = Y.a.pos; lamba = props.lantern.clone(true); props.lantern.parent.add(lamba); } if (!Y.on) { Y.on = true; Y.mod = 'takip'; Y.is = null; kuyruk = []; iz = []; once = {}; if (!W.torches.includes(isik)) W.torches.push(isik); yanina(); Y.a.play('idle', .4, 6, { snap: true }); } gor(); document.body.classList.add('yzda'); $('netui').hidden = false; }
export function kapa() { if (!Y.on) return; Y.on = false; Y.is = null; kuyruk = []; Y.a.show(false); lamba.visible = false; et.style.opacity = 0; const i = W.torches.indexOf(isik); if (i >= 0) W.torches.splice(i, 1); document.body.classList.remove('yzda'); $('yzk').hidden = true; if (!G.net) $('netui').hidden = true; }
const yuzey = (p) => p.y > -1 && p.y < 2.4, yer = (x, z, y) => floorAt(x, z, y);
/** oyuncunun arkasında, görünmeyen yakın bir yere gelir */
function yanina() { const a = player.yaw + Math.PI, L = [[.7, 1.5], [-.7, 1.5], [0, 2], [1.3, .6], [-1.3, .6], [0, 1]]; let q = null; for (const [s, d] of L) { const x = pos.x + Math.sin(a) * d + Math.cos(a) * s, z = pos.z + Math.cos(a) * d - Math.sin(a) * s; if (!yuzey(pos) || nav.free(x, z)) { q = [x, z]; break; } } q ||= [pos.x, pos.z]; Y.p.set(q[0], yer(q[0], q[1], pos.y), q[1]); if (Math.abs(Y.p.y - pos.y) > 1) Y.p.set(pos.x, pos.y, pos.z); Y.yaw = player.yaw; Y.sp = 0; iz = []; fA = null; fK = ''; }
/* ================= YÜRÜME ================= */
function ilerle(tx, tz, hiz, duz) { // bir kare; hedefe yön ver
  const p = Y.p; const y = Math.atan2(tx - p.x, tz - p.z); Y.yaw += wrap(y - Y.yaw) * (1 - Math.exp(-9 * DT)); const sap = Math.abs(wrap(y - Y.yaw)); Y.sp = damp(Y.sp, hiz * (sap > 1.2 ? .35 : 1), hiz > Y.sp ? 4.5 : 7, DT); p.x += Math.sin(Y.yaw) * Y.sp * DT; p.z += Math.cos(Y.yaw) * Y.sp * DT; if (!duz) { if ((colT -= DT) < 0) { colT = .3; col = W.cols.filter((c) => Math.abs(c.x - p.x) < c.r + 4 && Math.abs(c.z - p.z) < c.r + 4); } collide(col, p, .22, p.y); }
}
function yuru(x, z, hiz, o = {}) { // engelleri dolanarak
  const p = Y.p, d = hyp(x - p.x, z - p.z); if (o.duz || !yuzey(p)) { ilerle(x, z, hiz, o.duz); return d; } const k = Math.round(x * 2) + ',' + Math.round(z * 2); fT -= DT; if (!fA || (k !== fK && (fT < 0 || !o.hareketli))) { fK = k; fT = .5; fA = nav.field(x, z, o.uzun ? 700 : Math.max(50, d * 2.4)); } const n = nav.step(fA, p.x, p.z), dn = nav.dist(fA, p.x, p.z); if (d < 1.4 || !n) ilerle(x, z, hiz); else ilerle(n[0], n[1], hiz); return dn < 1e8 ? Math.max(d, dn) : d;
}
const dur = () => { Y.sp = damp(Y.sp, 0, 9, DT); };
/* ---- iş parçaları ---- */
function* bekle(s) { let t = 0; while (t < s) { t += DT; dur(); yield; } }
function* gitYa(x, z, r = 1.2, o = {}) { let t = 0, son = 1e9, tk = 0; for (;;) { const d0 = hyp(x - Y.p.x, z - Y.p.z); if (d0 < r) { dur(); return true; } const d = yuru(x, z, o.hiz || 4.5, { uzun: 1, ...o }); t += DT; if (d < son - .25) { son = d; tk = 0; } else if ((tk += DT) > 2.6) { tk = 0; son = 1e9; const n = !o.duz && fA && nav.step(fA, Y.p.x, Y.p.z); dust(Y.p, 3, .3, .5, .2, 1); if (n) { Y.p.x = n[0]; Y.p.z = n[1]; } else { Y.p.x += (x - Y.p.x) / d0 * 1.2; Y.p.z += (z - Y.p.z) / d0 * 1.2; } } if (t > 110) { Y.p.x = x; Y.p.z = z; return false; } yield; } }
/** oyuncunun yapabildiği bir etkileşimi arkadaş yapar */
function* yap(it) {
  const p = it.p(), a = Y.a; let bit = 0, t = 0, cag = 0; const y = Math.atan2(p.x - Y.p.x, p.z - Y.p.z); while (Math.abs(wrap(y - Y.yaw)) > .15 && t < .8) { t += DT; Y.yaw += wrap(y - Y.yaw) * (1 - Math.exp(-10 * DT)); dur(); yield; }
  G.yzBak = 1; const acik = !it.on || it.on(); G.yzBak = 0; if (!acik) return false; const gt = G.turn; G.vekil = (clip, ts, then, at = .55) => { cag = 1; const c = a.has(clip) ? clip : 'wave', d = a.dur(c) / ts; Y.el = 1; a.play(c, ts, 7, { once: true, restart: true }); after(d * at, () => { G.vekilA = Y; then(); G.vekilA = null; }); after(d * .93, () => { bit = 1; }); }; try { it.f(); } finally { G.vekil = null; G.turn = gt; } if (!cag) bit = 1; t = 0; while (!bit && t < 6) { t += DT; dur(); yield; } Y.el = 0; a.play('idle', .4, 6); return true;
}
/* ================= SAVAŞ ================= */
const canliIsk = () => night.L.filter((w) => w.st !== 'off' && w.st !== 'melt' && w.st !== 'up');
function hedefSec(R, benden) { if (R <= 0) return null; let b = null, bd = 1e9; for (const w of canliIsk()) { const q = w.a.pos, d1 = hyp(q.x - pos.x, q.z - pos.z), d2 = hyp(q.x - Y.p.x, q.z - Y.p.z); if (Math.abs(q.y - Y.p.y) > 3 || (benden && !(emir > 0) ? d2 : Math.min(d1, d2)) > R) continue; const d = (benden ? d2 : d1 * .6 + d2 * .5) - (w.st === 'hunt' ? 6 : 0); if (d < bd) { bd = d; b = w; } } return b; }
const yakinTehlike = () => canliIsk().some((w) => hyp(w.a.pos.x - Y.p.x, w.a.pos.z - Y.p.z) < 6.5);
function atis(p, vx = 0, vz = 0, boss) { const a = Y.a; atT = emir > 0 ? .62 : 1.5; Y.el = 1; a.play('throw', 2.3, 14, { once: true, restart: true, at: .42 }); after(.2, () => { const s = a.boneWorld('wrist_R', v(0, 0, 0)); if (s.distanceTo(Y.p) > 3) s.set(Y.p.x, Y.p.y + 1.2, Y.p.z); yzAtis(s, p, vx, vz, boss); A.sfx('cloth', .35, { rate: 1.7 }); }); after(.45, () => { Y.el = 0; }); }
/** dövüş karesi; dönerse o karede savaştı */
function savas(R, benden) {
  if (S.boss) { if (S.boss.open > 0) { const h = H.devHead?.(); if (h) { Y.yaw += wrap(Math.atan2(h.x - Y.p.x, h.z - Y.p.z) - Y.yaw) * .2; dur(); if (atT <= 0) atis(h.clone(), 0, 0, 1); return true; } } return false; }
  const w = hedefSec(R, benden || emir > 0); if (!w) return false; const q = w.a.pos, dx = q.x - Y.p.x, dz = q.z - Y.p.z, d = hyp(dx, dz), goz = !yuzey(Y.p) || nav.see(Y.p.x, Y.p.z, q.x, q.z); Y.dusman = 1; const y = Math.atan2(dx, dz);
  const bosa = (w.yzn || 0) > 4 && d > 2.6; if (d > (emir > 0 ? 9 : 11) || !goz || bosa) yuru(q.x, q.z, 4.4, { hareketli: 1 }); else if (d < 3 && !Y.el) { const bx = Y.p.x - dx / d * 2.5, bz = Y.p.z - dz / d * 2.5; if (nav.free(bx, bz) || !yuzey(Y.p)) { Y.p.x -= dx / d * 2.4 * DT; Y.p.z -= dz / d * 2.4 * DT; } Y.yaw += wrap(y - Y.yaw) * (1 - Math.exp(-10 * DT)); Y.sp = 1.6; } else { Y.yaw += wrap(y - Y.yaw) * (1 - Math.exp(-12 * DT)); dur(); }
  if (goz && d < 13 && atT <= 0 && Math.abs(wrap(y - Y.yaw)) < .5) w.yzn = (w.yzn || 0) + 1, atis(v(q.x, q.y + 1.25, q.z), Math.sin(w.a.yaw) * w.sp, Math.cos(w.a.yaw) * w.sp); return true;
}
/* ================= GÖREVLER ================= */
const Q = () => H.qz, YER = { boyahane: 0, vaha: 1, medrese: 2, kervansaray: 3, tahil: 4, kasba: 5 };
const yakin = (x, z, r) => { let b = null, bd = r; G.yzBak = 1; for (const i of ITEMS) { if (!i.on()) continue; const p = i.p(), d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = i; } } G.yzBak = 0; return b; };
function* muhur() { let t = 0; while (!Q().float() && t < 9) { t += DT; dur(); yield; } let f = Q().float(); if (!f) return; const yakinda = hyp(pos.x - f.x, pos.z - f.z) < 13; de(yakinda ? 'Mühür çıktı! Al onu, senin hakkın.' : 'Mührü buldum! Alıyorum.'); t = 0; while (yakinda && Q().float() && t < 13) { t += DT; dur(); bak(pos); yield; } f = Q().float(); if (!f) return; if (Math.abs(f.y0 - Y.p.y) < 2.5) yield* gitYa(f.x + .7, f.z + .5, .9, { duz: f.y0 > 5 }); else { Y.p.set(f.x + .8, yer(f.x + .8, f.z, f.y0 + .5), f.z); } yield* yap({ p: () => v(f.x, 0, f.z), f: () => Q().al() }); }
function* kapidan(c) { const d = W.doors.filter((q) => q.room != null).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0], fx = d.x + d.nx * .95, fz = d.z + d.nz * .95; yield* gitYa(fx, fz, .8); if (!d.open) { const y = Math.atan2(-d.nx, -d.nz); Y.yaw = y; Y.el = 1; Y.a.play('kick', 1.1, 9, { once: true, restart: true }); let t = 0; while (t < .45) { t += DT; dur(); yield; } A.sfx('thud', 1); H.kapiAc(d); t = 0; while (t < 1) { t += DT; dur(); yield; } Y.el = 0; } return [d, fx, fz]; }
function* icerden(c, f) { const [d, fx, fz] = yield* kapidan(c); yield* gitYa(d.x - d.nx * .7, d.z - d.nz * .7, .4, { duz: 1, hiz: 2.2 }); yield* gitYa(c.x + d.nx * .5, c.z + d.nz * .5, .7, { duz: 1, hiz: 2.2 }); yield* f(); yield* gitYa(d.x - d.nx * .7, d.z - d.nz * .7, .4, { duz: 1, hiz: 2.4 }); yield* gitYa(fx, fz, .5, { duz: 1, hiz: 2.4 }); }
function* gorev(i, sessiz) {
  const q = Q(); if (q.has(i)) { if (!sessiz) de(`${q.ad[i]} zaten tamam.`); return; } let t = 0, n = 0; while (!q.solved(i)) {
    if (i === 5) { yield* kasba(); break; } if (i === 3) { for (const c of q.parca()) { yield* icerden(c, function* () { const it = yakin(c.x, c.z, 1.2); if (it) yield* yap(it); }); de(q.parca().length ? 'Anahtarın bir parçası bende!' : 'Anahtar tamam, sandığa gidiyorum.'); } }
    const g = q.tgt(i); yield* gitYa(g[0], g[1], 1.45); const it = yakin(g[0], g[1], 2.4); if (it && !/oku|çizim|boncu/i.test(it.t)) { yield* yap(it); n++; yield* bekle(i === 0 ? .7 : .35); } else yield* bekle(.6); t += .1; if (++once.dn > 400 || n > 40) break; void t;
  } once.dn = 0; yield* muhur(); }
function* kasba() { const q = Q(); if (Y.p.y < 5) { yield* gitYa(37.0, -83.0, .9); de('Çatıya çıkıyorum, çanlar bende!'); for (const [x, z] of [[37.4, -83.9], [38.6, -83.9], [51.1, -83.9], [51.4, -86.2]]) yield* gitYa(x, z, .5, { duz: 1, hiz: 3.4 }); } for (const n of [2, 5, 4, 2, 5, 4, 3, 2]) { const x = 37.6 + n * .78; yield* gitYa(x, -87.25, .28, { duz: 1, hiz: 3.2 }); Y.yaw = Math.PI; Y.el = 1; Y.a.play('wave', 2.6, 12, { once: true, restart: true }); let t = 0; while (t < .42) { t += DT; dur(); yield; } q.can(n); t = 0; while (t < .3) { t += DT; dur(); yield; } Y.el = 0; } yield* bekle(.8); q.bitir(5); }
function* cik() { if (Y.p.y > 5 && pos.y < 3) for (const [x, z] of [[51.4, -86.2], [51.1, -83.9], [38.6, -83.9], [37.0, -83.0]]) yield* gitYa(x, z, .5, { duz: 1, hiz: 3.8 }); }
const PIL = () => { const n = W.pillars.filter((p) => p.on).length; return W.pillars.find((p) => p.k === n); };
function* turbe() { let n = 0; while (G.stage === 2 && G.dev === 'watch' && n++ < 6) { const p = PIL(); if (!p) break; yield* gitYa(p.p.x, p.p.z + 1.1, .7); const it = yakin(p.p.x, p.p.z, 1); if (it) yield* yap(it); yield* bekle(.8); } }
/** önden gidip yolu gösterir */
function* yol(h, adi) { de(adi ? `${adi}: beni takip et, yolu biliyorum.` : 'Gel, yolu biliyorum. Beni takip et.'); let t = 0, son = 0; while (t < 240) { t += DT; const g = typeof h === 'function' ? h() : h; if (!g) return; const d = hyp(g.x - Y.p.x, g.z - Y.p.z), ara = hyp(pos.x - Y.p.x, pos.z - Y.p.z), od = hyp(g.x - pos.x, g.z - pos.z); if (od < 3.2) { de(any(['İşte burası!', 'Geldik!'])); return; } if (d < 2) { dur(); bak(pos); if ((son -= DT) < 0) { son = 9; de('Buradayım, gel!'); if (!Y.el) selam(); } } else if (ara > 9) { dur(); bak(pos); Y.yaw += wrap(Math.atan2(pos.x - Y.p.x, pos.z - Y.p.z) - Y.yaw) * .06; if ((son -= DT) < 0) { son = 8; de(any(['Hadi, bu taraftan!', 'Arkamda kal, gel!'])); selam(); } } else if (!yuzey(Y.p) || !yuzey(pos)) { takip(); } else yuru(g.x, g.z, ara > 5 ? 1.7 : Math.max(2.2, player.spd * 1.12), { uzun: 1 }); yield; } }
const selam = () => { if (Y.el) return; Y.el = 1; Y.a.play('wave', 1.2, 6, { once: true, restart: true }); after(1.6, () => { Y.el = 0; }); };
function* boncuk() { let n = 0; for (;;) { let b = null, bd = 1e9; for (const it of ITEMS) { if (it.t !== 'Boncuğu al' || !it.on() || it.y < -1) continue; const p = it.p(), d = hyp(p.x - Y.p.x, p.z - Y.p.z); if (d < bd) { bd = d; b = it; } } if (!b) break; const p = b.p(); yield* gitYa(p.x, p.z, 1.1); yield* yap(b); n++; yield* bekle(.5); } de(n ? `${n} boncuk topladım. Annenin kolyesi tamamlanıyor!` : 'Yukarıda boncuk kalmadı. Kalanı yeraltında olmalı.'); }
function* mektup() { const L = ITEMS.filter((i) => { return i.t === 'Mektubu oku' && i.on(); }).sort((a, b) => hyp(a.p().x - Y.p.x, a.p().z - Y.p.z) - hyp(b.p().x - Y.p.x, b.p().z - Y.p.z)); if (!L.length) return de('Bütün mektupları bulmuşuz!'); const it = L[0], c = it.p(); yield* icerden(c, function* () { de('Bir mektup buldum, okuyorum!'); yield* yap(it); }); }
function* cizim() { let b = null, bd = 1e9; for (const i of ITEMS) if (i.t === 'Çizimi al' && i.on() && i.p().y < 2) { const d = hyp(i.p().x - Y.p.x, i.p().z - Y.p.z); if (d < bd) { bd = d; b = i; } } if (!b) return de('Aşağıda babanın çizimlerinden kalmadı.'); yield* gitYa(b.p().x, b.p().z, 1.2); yield* yap(b); }
/** oyunun şu anki adımı: arkadaş ne yapabilir */
export function siradaki() {
  const s = G.stage, q = Q(); if (G.chase) return { t: 'kac' }; if (s === 0) return { t: 'yol', h: v(1.1, 0, -1.2), ad: 'Kırmızı atkı' }; if (s === 1) return { t: 'yol', h: v(W.room.x1 + .8, 0, W.room.z), ad: 'İzlerin girdiği ev' };
  if (s === 2) { if (q.float()) return { t: 'muhur' }; if (G.dev === 'gaze') return { t: 'yol', h: v(0, 0, -62), ad: 'Türbe' }; if (G.dev === 'watch') return { t: 'turbe' }; if (G.seals.size >= 3) return { t: 'yol', h: v(0, 0, -64), ad: 'Türbe' }; let z = q.zone(); if (z < 0 || q.has(z)) { z = -1; let bd = 1e9; for (let i = 0; i < 6; i++) if (!q.has(i)) { const g = q.gate[i], d = hyp(g[0] - Y.p.x, g[1] - Y.p.z); if (d < bd) { bd = d; z = i; } } } return { t: 'gorev', i: z }; }
  if (s === 3) return { t: 'yol', h: v(0, -7, -140), ad: 'Aşağısı' }; if (s === 4.5) return { t: 'derin' }; if (s === 4.7) return H.skip3?.() ? { t: 'ses' } : { t: 'yol', h: () => H.goal3(), ad: 'Bir ailenin ruhu' }; if (s === 5) return { t: 'yol', h: v(78, 0, -134), ad: 'Çan kulesi' }; return null;
}
function* sirada() { const r = siradaki(); if (!r) return de('Şu an yapacak bir şey yok, yanındayım.'); if (r.t === 'gorev') { de(`${Q().ad[r.i]} bende. Hallediyorum!`); yield* gorev(r.i); } else if (r.t === 'muhur') yield* muhur(); else if (r.t === 'turbe') { de('Sırayı biliyorum: güneş, ay, yıldız.'); yield* turbe(); } else if (r.t === 'yol') yield* yol(r.h, r.ad); else if (r.t === 'derin') { if (!H.skipD?.()) { de('Üç kapı var, üçünde de bir kalp. Birine gir, içeride çözerim.'); return; } de('Bu odayı ben çözerim. Birkaç saniye ver.'); yield* bekle(4); if (H.skipD?.()) H.skipD(true); de('Oldu!'); } else if (r.t === 'ses') { de('Dayan, bunu birlikte bitiriyoruz!'); yield* bekle(7); if (H.skip3?.()) H.skip3(true); } else if (r.t === 'kac') de('Şimdi değil, KOŞ!'); }
function* turGit(k) { const q = Q(), g = k === 'turbe' ? [0, -62] : k === 'meydan' ? [1.5, 6] : q.gate[YER[k]]; if (!g) return; de('Oraya gidiyorum.'); yield* gitYa(g[0], g[1], 1.6); de('Vardım. Burada bekliyorum.'); Y.mod = 'bekle'; }
function* dikkat() { de('Hey kemik torbaları! Buraya!'); for (let i = 0; i < 6; i++) { selam(); makeNoise(Y.p.x, Y.p.z, 22); yield* bekle(1.4); } }
function* mimik(c) { const M = { salla: ['wave', 1.1], dans: ['happy', 1], zipla: ['skip', 1], etraf: ['look', 1], esne: ['yawn', 1] }[c] || ['wave', 1.1]; if (!Y.a.has(M[0])) return; Y.el = 1; Y.a.play(M[0], M[1], 6, { once: true, restart: true }); let t = 0; const d = Math.min(5, Y.a.dur(M[0]) / M[1]); while (t < d) { t += DT; dur(); yield; } Y.el = 0; }
/* ================= EMİRLER (anlayan taraf buraya yollar) ================= */
/** e: {tur, hedef}; ekle: sıraya koy */
export function emret(e, ekle) {
  const k = e.tur, h = e.hedef; if (!Y.on) return false; const koy = (g, m = 'takip') => { if (ekle && (Y.is || kuyruk.length)) kuyruk.push([g, m]); else { Y.is = g; kuyruk = []; Y.mod = m; fA = null; } }; Y.el = 0;
  switch (k) {
    case 'takip': if (ekle && Y.is) kuyruk.push([cik(), 'takip']); else { Y.mod = 'takip'; Y.is = Y.p.y > 5 && pos.y < 3 ? cik() : null; kuyruk = []; iz = []; emir = 0; } return true;
    case 'bekle': if (ekle && Y.is) kuyruk.push([bekle(.1), 'bekle']); else { Y.is = null; kuyruk = []; Y.mod = 'bekle'; } return true;
    case 'savas': Y.savun = true; emir = 45; Y.bos = 0; if (!canliIsk().length && !S.boss) emir = 6; return true;
    case 'savasma': Y.savun = false; emir = 0; return true; case 'koru': Y.savun = true; Y.mod = 'takip'; Y.is = null; emir = 20; return true;
    case 'gorev': koy(h in YER ? gorev(YER[h]) : h === 'turbe' && G.dev === 'watch' ? turbe() : h === 'turbe' ? yol(v(0, 0, -64), 'Türbe') : sirada()); return true;
    case 'yol': { if (h in YER) { const g = Q().gate[YER[h]]; koy(yol(v(g[0], 0, g[1]), Q().ad[YER[h]])); return true; } const r = siradaki(), g = r?.t === 'gorev' ? Q().gate[r.i] : null; koy(g ? yol(v(g[0], 0, g[1]), Q().ad[r.i]) : r?.t === 'yol' ? yol(r.h, r.ad) : sirada()); return true; }
    case 'topla': koy(h === 'mektup' ? mektup() : h === 'cizim' ? cizim() : boncuk()); return true; case 'git': koy(turGit(h), 'bekle'); return true; case 'dikkat': koy(dikkat()); return true; case 'mimik': koy(mimik(h), Y.mod); return true;
  } return false;
}
/* ================= SÖZ ================= */
export let soyleSes = null; export const setSes = (f) => { soyleSes = f; };
export function de(t, ses) { if (!Y.on || !t) return; t = cev(t); bal.textContent = t; bal.classList.add('on'); balT = Math.max(3.2, Math.min(9, t.length * .085)); Y.a.talk = Math.min(4, t.length * .055); Y.log?.(ad(), t, 1); Y.gecmis.push(['arkadas', t]); if (Y.gecmis.length > 16) Y.gecmis.shift(); lafT = 11; if (ses !== 0) soyleSes?.(t); }
const bak = (p) => Y.a.lookAt(_h.set(p.x, p.y + 1.1, p.z), .9);
function laflar() { // kendiliğinden, seyrek sözler
  const h = night.hunt || S.raid || S.boss; if (h && !hw) { hw = 1; if (lafT < 6) de(S.boss ? 'Gözü açılınca ikimiz birden atalım!' : any(['Arkamda kal, hallederiz!', 'İskelet! Ben de atıyorum!', 'Sırt sırta verelim!'])); } if (!h) { if (hw && lafT < 4) de(any(['Temiz. Güzel dövüştün.', 'Bitti galiba. İyi misin?'])); hw = 0; }
  if (G.caught && !yat) { yat = 1; de(any(['Kalk! Yanındayım!', 'Hayır! Dayan, geldim!'])); } if (!G.caught) yat = 0; if (lafT > 0) return; const bir = (k, t) => { if (once[k]) return false; once[k] = 1; de(t); return true; };
  if (S.hp <= 1 && S.mx > 2 && h) return void (de('Canın çok az, geri çekil! Ben oyalarım.'), makeNoise(Y.p.x, Y.p.z, 12)); if (bir('ilk', touch ? 'Ben yanındayım. “Yaz” düğmesine basıp ne istersen söyle.' : `Ben yanındayım. ${tusAd('sohbet')} ile yaz, ne istersen yaparım.`)) return; if (G.stage === 2 && !G.dev && G.seals.size === 0 && bir('bol', 'İş bölümü yapalım mı? “Vahayı sen çöz” de, ben giderim.')) return; if (G.dev === 'gaze' && bir('isik', 'Işık geçince koş, tentelerin altında dur.')) return; if (G.stage === 3 && bir('alt', 'Burası çok karanlık… Fenerimi yakın tutuyorum.')) return; if (G.stage === 4.5 && bir('derin', 'Burada takılırsan “şunu çöz” de, hallederim.')) return; if (G.stage === 4.7 && bir('ruh', 'Beş ruhu bulmalıyız. İstersen yolu göstereyim.')) return;
  for (const [i, b] of BEADS.entries()) if (!G.beads.has(i) && b[1] > -1 && hyp(b[0] - pos.x, b[2] - pos.z) < 9 && bir('b' + i, any(['Şurada parlayan bir şey var, boncuk olabilir!', 'Boncuk gördüm! İstersen alayım.']))) return; lafT = 6;
}
/* ================= HER KARE ================= */
function takip() {
  const d = hyp(pos.x - Y.p.x, pos.z - Y.p.z), ay = Math.abs(pos.y - Y.p.y); if (d < 1.55 && ay < 1.4) { iz = []; dur(); if (player.spd < .3) { bekN = (bekN || 0) + DT; if (bekN > 2.5) bak(pos); } return; } bekN = 0; const hiz = d > 6 ? 4.9 : d > 3 ? Math.max(2.4, player.spd * 1.15) : Math.max(1.1, player.spd * 1.02);
  if (d > 42 || ay > 9 || (Y.kay = d > 4 && Y.sp < .4 ? (Y.kay || 0) + DT : 0) > 3) { Y.kay = 0; yanina(); return; } if (yuzey(pos) && yuzey(Y.p) && ay < 1.2 && !G.inRoom && G.stage !== 4.5) { const a = player.yaw + Math.PI + .55, x = pos.x + Math.sin(a) * 1.3, z = pos.z + Math.cos(a) * 1.3; nav.free(x, z) ? yuru(x, z, hiz, { hareketli: 1 }) : yuru(pos.x, pos.z, hiz, { hareketli: 1 }); return; }
  while (iz.length > 1 && hyp(iz[0].x - Y.p.x, iz[0].z - Y.p.z) < .55) iz.shift(); const q = iz[0] || pos; ilerle(q.x, q.z, hiz, iz.length > 1);
}
export function upYoldas(dt) {
  if (!Y.on) return; const a = Y.a, oyun = G.mode === 'play'; if (!oyun || G.stage >= 6) { a.show(false); lamba.visible = false; et.style.opacity = 0; isik.big = .001; return; } if (!a.root.visible) { if (hyp(pos.x - Y.p.x, pos.z - Y.p.z) > 14 && !Y.is || Math.abs(pos.y - Y.p.y) > 6 && !Y.is) yanina(); a.show(true); } DT = dt; atT -= dt; lafT -= dt; emir = Math.max(0, emir - dt); Y.dusman = 0;
  // oyuncunun ayak izi
  const at = izT.distanceTo(pos); if (at > 7) { iz = []; izT.copy(pos); if (Y.mod === 'takip' && !Y.is) yanina(); } else if (at > .45) { izT.copy(pos); iz.push(pos.clone()); if (iz.length > 500) iz.shift(); }
  let dov = false; const uzak = hyp(pos.x - Y.p.x, pos.z - Y.p.z); if (Y.savun && !G.chase) { const is = Y.is && !(emir > 0) && uzak > 16; dov = is ? yakinTehlike() && savas(8, true) : (emir > 0 || uzak < 30) && savas(emir > 0 ? 45 : S.raid || S.boss ? 24 : night.hunt ? 16 : 0); } if (emir > 0 && !dov && !S.boss) { Y.bos = (Y.bos || 0) + dt; if (Y.bos > 2.2) { emir = 0; de(canliIsk().length ? 'Yakındakiler bitti.' : any(['Etraf temiz, iskelet kalmadı.', 'Şu an ortada iskelet yok. Çıkarsa bendeler.'])); } } else Y.bos = 0;
  if (!dov) { if (Y.is) { const r = Y.is.next(); if (r.done) { Y.el = 0; Y.is = null; fA = null; const n = kuyruk.shift(); if (n) { Y.is = n[0]; Y.mod = n[1]; } else if (Y.mod === 'takip' && uzak > 30) de(any(['Bu iş tamam! Yanına geliyorum.', 'Bitti! Geliyorum.'])); if (Y.mod === 'takip' && !Y.is && Y.p.y > 5 && pos.y < 3) Y.is = cik(); if (Y.mod === 'takip' && !Y.is) Y.don = 1; } } else if (Y.mod === 'takip') { if (Y.don && uzak > 12 && yuzey(pos) && yuzey(Y.p)) yuru(pos.x, pos.z, 5.2, { hareketli: 1, uzun: 1 }); else { Y.don = 0; takip(); } } else { dur(); if (uzak < 9) bak(pos); } }
  // yer, canlandırma
  const p = Y.p, fy = yer(p.x, p.z, p.y + .35); p.y = Math.abs(fy - p.y) > 2.5 ? fy : damp(p.y, fy, 14, dt); a.yaw = Y.yaw; const s = Y.sp; if (!Y.el) { if (s < .15) a.play('idle', .4, 6); else if (s > 2.1) a.play('run', s / 2.6, 7); else a.play('walk', cl(s / 1.039, .5, 1.8), 6); } a.mood(Y.dusman ? { frown: .8 } : { smile: .35 }); if (!Y.dusman && !Y.is && s > .4) a.lookAt(null); a.curious = Y.dusman ? 0 : .7; const dc = hyp(p.x - camera.position.x, p.z - camera.position.z); if (dc < 65) a.update(dt);
  if (s > .5 && dc < 14) { Y.st = (Y.st || 0) + dt * s; if (Y.st > (s > 2 ? 1.05 : .62)) { Y.st = 0; A.step(true, .22 * (1 - dc / 14)); } } const fen = G.lamp || cur.sunI < 3 || U.uUnder.value > .3; a.boneWorld('wrist_L', _p); lamba.visible = fen && dc < 60; lamba.position.set(_p.x, _p.y - .07, _p.z); lamba.rotation.y = Y.yaw; isik.p.set(_p.x + Math.sin(Y.yaw) * .2, _p.y + .15, _p.z + Math.cos(Y.yaw) * .2); isik.big = fen ? .7 : .001;
  _p.set(p.x, p.y + 1.62, p.z).applyMatrix4(camera.matrixWorldInverse); const z2 = _p.z; _p.applyMatrix4(camera.projectionMatrix); const on = z2 < -.3 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1; et.style.opacity = on ? 1 : 0; if (on) et.style.transform = `translate(${((_p.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-_p.y * .5 + .5) * innerHeight).toFixed(1)}px)`; const y = uzak > 12 ? `${ad()} · ${Math.round(uzak)} m` : ad(); if (adE.textContent !== y) adE.textContent = y; if (balT > 0 && (balT -= dt) <= 0) bal.classList.remove('on'); laflar(); void boy; void fox; void inp; void ui; void el;
}
/** zekâya verilecek durum özeti */
export function durum() { const q = Q(), s = G.stage; return { asama: s === 0 ? 'Meydanda annesinin kırmızı atkısını bulacak' : s === 1 ? 'Kumdaki ayak izlerini izleyip eve girecek, babanın defterini alacak' : s === 2 ? (G.dev === 'gaze' ? 'Devin ışığından kaçıp türbeye ulaşacak' : G.dev ? 'Türbenin önündeki üç taşa güneş, ay, yıldız sırasıyla dokunulacak' : `En az üç mühür toplanacak, sonra türbeye gidilecek`) : s === 3 ? 'Türbenin altındaki tünelden babanın pusulasına ulaşılacak' : s === 4 ? 'İskeletlerden kaçılıyor' : s === 4.5 ? 'Yeraltındaki mağarada üç kalp toplanacak' : s === 4.7 ? 'Beş ailenin ruhu bulunup sesleri alınacak' : 'Çan kulesinde devle son hesaplaşma', muhur: `${G.seals?.size || 0}`, alinanMuhurler: q ? q.ad.filter((_, i) => q.has(i)) : [], kalanMahalleler: q && s === 2 ? q.ad.filter((_, i) => !q.has(i)) : [], can: `${S.hp}/${S.mx}`, yakinIskelet: canliIsk().filter((w) => hyp(w.a.pos.x - pos.x, w.a.pos.z - pos.z) < 30).length, dovus: !!(S.raid || S.boss || night.hunt), boncuk: `${G.beads.size}/7`, arkadasSuAn: Y.is ? 'bir iş yapıyor' : emir > 0 ? 'savaşıyor' : Y.mod === 'bekle' ? 'bekliyor' : 'oyuncuyu takip ediyor', aradakiMesafe: Math.round(hyp(pos.x - Y.p.x, pos.z - Y.p.z)), gorevYazisi: ui.objText || '' }; }
