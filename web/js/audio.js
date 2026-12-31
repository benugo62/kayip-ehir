// Ses: döngüler çapraz geçişle, efektler, konumlu ses
const F = ['acilis', 'theme', 'sarki', 'explore', 'dark', 'chase', 'finale', 'hum', 'steps', 'wind', 'storm', 'quake', 'rattle', 'teeth', 'stone', 'creak', 'heart', 'find', 'sting', 'bell', 'fire', 'whisper', 'breath', 'knock', 'thud', 'latch', 'door', 'birds', 'cloth', 'pant', 'ani', 'gece', 'dev', 'roar', 'water', 'yip', 'whine', 'chime', 'page', 'turn', 'splash', 'derin', 'ucus', 'balina', 'inilti', 'yanki', 'cam', 'yagmur', 'gok', 'koro', 'fragman'];
import { O, dinle } from './secenek.js';
let ctx, master, mus, sfxG, rev, vd, mgG, ortG, konG; const raw = {}, buf = {}; export const vol = { m: .9 };
/** sözü olan parçalar: her dilin kendi kaydı */
const SOZLU = ['theme', 'sarki', 'koro', 'fragman'], getir = async (n) => (await fetch(`assets/snd/${n}${O.dil && SOZLU.includes(n) ? '_en' : ''}.mp3`)).arrayBuffer();
dinle('dil', () => SOZLU.forEach(async (n) => { if (lazy && MUS.includes(n)) { delete buf[n]; busy[n] = 0; loops[n]?.stop(); delete loops[n]; return; } const d = O.dil; let r; try { r = await getir(n); if (ctx && !(lazy && MUS.includes(n))) r = await ctx.decodeAudioData(r); } catch (e) { return; } if (d !== O.dil) return; if (ctx && !(lazy && MUS.includes(n))) buf[n] = r; else { raw[n] = r; delete buf[n]; } if (loops[n]) { loops[n].stop(); delete loops[n]; } }));
export async function loadAudio(onStep) { await Promise.all(F.map(async (n) => { if (lazy && MUS.includes(n)) return onStep(); try { raw[n] = await getir(n); } catch (e) { console.warn('ses yok', n); } onStep(); })); }
export async function unlock() {
  if (ctx) { ctx.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ctx = lazy ? new A({ sampleRate: 32000 }) : new A(); } catch (e) { ctx = new A(); } master = ctx.createGain(); master.gain.value = vol.m; const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3; master.connect(cp); cp.connect(ctx.destination); mus = ctx.createGain(); vd = ctx.createGain(); mgG = ctx.createGain(); ortG = ctx.createGain(); konG = ctx.createGain(); mus.connect(vd); vd.connect(mgG); mgG.connect(master); ortG.connect(master); konG.connect(master); sfxG = ctx.createGain(); sfxG.connect(master); mix(0);
  rev = ctx.createConvolver(); const n = ctx.sampleRate * 2.6 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += ((Math.random() * 2 - 1) - lp) * (.5 - .42 * t); d[i] = lp * Math.pow(1 - t, 3.2); } } rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .9; rev.connect(rg); rg.connect(master); ctx.resume?.();
  decVox(); await Promise.all(Object.keys(raw).filter((k) => !lazy || !MUS.includes(k)).map(async (k) => { try { buf[k] = await ctx.decodeAudioData(raw[k]); delete raw[k]; } catch (e) { console.warn('çözülemedi', k); } }));
}
/** ses kanalları ayarlardan */
export function mix(t = .05) { if (!ctx) return; for (const [g, v] of [[mgG, O.muzik], [ortG, O.ortam], [konG, O.konusma], [sfxG, O.efekt]]) t ? g.gain.setTargetAtTime(v, ctx.currentTime, t) : (g.gain.value = v); }
export function setVol(v) { vol.m = v; if (master) master.gain.setTargetAtTime(v, ctx.currentTime, .05); }
export function suspend(b) { if (ctx) b ? ctx.suspend() : ctx.resume(); }
export const env = { cave: 0 };
// telefonda müzik yalnızca çalarken bellekte durur (açılmış hâli parça başına ~30 MB)
const MUS = ['theme', 'sarki', 'explore', 'dark', 'chase', 'finale', 'ani', 'gece', 'dev', 'derin', 'ucus', 'fragman'], lazy = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches, busy = {};
const need = (k) => { if (!lazy || buf[k] || busy[k] > performance.now()) return; busy[k] = performance.now() + 2e4; const d = O.dil; getir(k).then((r) => ctx.decodeAudioData(r)).then((b) => { busy[k] = 0; if (tgt[k] && (d === O.dil || !SOZLU.includes(k))) buf[k] = b; }, () => { busy[k] = performance.now() + 8e3; }); };
/** tek seferlik efekt */
export function sfx(n, g = 1, { rate = 1, pan = 0, at = 0, dur, delay = 0, wet } = {}) { if (!ctx || !buf[n]) return null; const s = ctx.createBufferSource(); s.buffer = buf[n]; s.playbackRate.value = rate; const G = ctx.createGain(); G.gain.value = g; s.connect(G); let o = G; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); G.connect(p); o = p; } o.connect(sfxG); const w = (wet ?? env.cave * .5) * O.efekt; if (w > .01) { const wg = ctx.createGain(); wg.gain.value = w; o.connect(wg); wg.connect(rev); } dur ? s.start(ctx.currentTime + delay, at, dur) : s.start(ctx.currentTime + delay, at); return { stop: (f = .3) => { try { G.gain.setTargetAtTime(0, ctx.currentTime, f / 3); s.stop(ctx.currentTime + f * 2); } catch (e) { } }, gain: G.gain }; }
let si = 0; export function step(stone, g = 1) { si = (si + 1 + (Math.random() * 2 | 0)) % 4; sfx('steps', g, { at: (stone ? 4 + si : si) * .4, dur: .38, rate: .94 + Math.random() * .14 }); }
/** çapraz geçişli döngü */
class Loop { constructor(n, bus, xf = 2) { this.n = n; this.bus = bus; this.xf = xf; this.g = 0; this.next = 0; this.src = []; }
  start() { if (!ctx || !buf[this.n]) return; this.G = this.G || ctx.createGain(); this.G.gain.value = 0; this.G.connect(this.bus()); this.on = true; this.next = this.t0 = ctx.currentTime + .02; this.first = true; this.pump(); }
  pump() { if (!this.on) return; const b = buf[this.n]; while (this.next < ctx.currentTime + 1.5) { const s = ctx.createBufferSource(), g = ctx.createGain(), t = this.next, d = b.duration, x = Math.min(this.xf, d * .2); s.buffer = b; s.connect(g); g.connect(this.G); g.gain.setValueAtTime(this.first ? 1 : 0, t); if (!this.first) g.gain.linearRampToValueAtTime(1, t + x); g.gain.setValueAtTime(1, t + d - x); g.gain.linearRampToValueAtTime(0, t + d); s.start(t); s.onended = () => { this.src = this.src.filter((q) => q !== s); }; this.src.push(s); this.next = t + d - x; this.first = false; } }
  stop() { this.on = false; this.src.forEach((s) => { try { s.stop(); } catch (e) { } }); this.src = []; } }
const loops = {}, tgt = {};
export function loop(n, g, fade = 2, music = false) { tgt[n] = { g, fade, music }; }
export function music(n, g = .75, fade = 2.5) { for (const k of MUS) if (k !== n && tgt[k]) loop(k, 0, fade, true); if (n) loop(n, g, fade, true); }
/** müziğin çalmaya başladığından beri geçen süre */
export const musicTime = (n) => loops[n]?.on ? ctx.currentTime - loops[n].t0 : null;
let ms = 0; export function updateAudio(dt) { if (!ctx) return; for (const k in tgt) { const t = tgt[k]; let l = loops[k]; if (t.g > 0 && t.music) need(k); if (t.g > 0 && !l && buf[k]) { l = loops[k] = new Loop(k, () => (t.music ? mus : ortG), k === 'theme' || k === 'finale' || k === 'sarki' ? 1 : 2); l.start(); l.v = 0; } if (!l || !l.G) continue; l.v += Math.sign(t.g - l.v) * Math.min(Math.abs(t.g - l.v), dt / Math.max(.05, t.fade)); l.G.gain.setTargetAtTime(l.v, ctx.currentTime, .04); if (l.on) l.pump(); if (t.g === 0 && l.v <= 0) { l.stop(); delete loops[k]; delete tgt[k]; if (lazy && MUS.includes(k)) delete buf[k]; } } ms += dt; }
export function duck(v, t = .4) { if (mus) mus.gain.setTargetAtTime(v, ctx.currentTime, t); }
/* ---------- konuşma ---------- */
const VP = {}, VB = {}, act = {}; let vEnd = 0;
export async function loadVox(n) { try { VP[n] = await (await fetch(`assets/ses/${n}.mp3`)).arrayBuffer(); if (ctx) decVox(); } catch (e) { console.warn('konuşma yok', n); } }
/* telefonda konuşma paketi açılmaz: yalnız söylenen cümlenin mp3 kareleri kesilip çözülür (161 MB yerine en çok birkaç MB) */
const KR = {}; function kareler(n) { if (KR[n]) return KR[n]; const u = new Uint8Array(VP[n]), o = []; let i = 0; if (u[0] === 0x49 && u[1] === 0x44) i = 10 + ((u[6] & 127) << 21 | (u[7] & 127) << 14 | (u[8] & 127) << 7 | u[9] & 127); while (i < u.length - 4) { if (u[i] !== 0xFF || (u[i + 1] & 0xE0) !== 0xE0) { i++; continue; } o.push(i); i += Math.floor(144 * 96000 / 44100) + (u[i + 2] >> 1 & 1); } o.push(u.length); return KR[n] = o; }
const KS = 1152 / 44100, GEC = 1105 / 44100; function dilim(s) { const o = kareler(s[0]), a = Math.max(1, Math.floor((s[1] + GEC) / KS) - 1), z = Math.min(o.length - 1, Math.ceil((s[1] + s[2] + GEC) / KS) + 4); return ctx.decodeAudioData(VP[s[0]].slice(o[a], o[z])).then((b) => [b, Math.max(0, s[1] + GEC - (a - 1) * KS)]); }
async function decVox() { if (lazy) return; for (const n in VP) { const r = VP[n]; delete VP[n]; try { VB[n] = await ctx.decodeAudioData(r); } catch (e) { console.warn('konuşma çözülemedi', n); } } }
/** Amari'nin söylediği dizeler: k 0-2 kıta, 9 bütün şarkı */
export let sarSoz = null; export const setSar = (f) => { sarSoz = f; }; export const speakSar = (k) => sarSoz?.(k);
export const hush = (f = .25) => { for (const k in act) { act[k].stop(f); delete act[k]; } if (ctx) { vd.gain.cancelScheduledValues(0); vd.gain.setTargetAtTime(1, ctx.currentTime, .3); } };
/** s: [paket, başlangıç, süre]; dönen level() dudak açıklığı verir (0–1), bitince −1 */
export function speak(s, { who = '-', g = 1, wet = 0 } = {}) {
  if (ctx && lazy && VP[s[0]]) { for (const k in act) { act[k].stop(k === who ? .06 : .18); delete act[k]; } let ic = null, dur0 = 0; const h = { dur: s[2], id: s[0] + ':' + s[1], t: () => ic ? ic.t() : 0, stop(f) { dur0 = 1; ic?.stop(f); }, level() { return dur0 ? -1 : ic ? ic.level() : 0; } }; act[who] = h; dilim(s).then(([b, y]) => { if (dur0) return; ic = cal(b, y, s, who, g, wet, () => act[who] === h && delete act[who]); }, () => { dur0 = 1; if (act[who] === h) delete act[who]; }); return h; }
  const b = VB[s[0]]; if (!ctx || !b) return null; for (const k in act) { act[k].stop(k === who ? .06 : .18); delete act[k]; } const h = cal(b, s[1], s, who, g, wet, () => act[who] === h && delete act[who]); return act[who] = h;
}
/** çözülmüş kaydın y. saniyesinden başlayarak cümleyi çalar */
function cal(b, y, s, who, g, wet, son) {
  const src = ctx.createBufferSource(), G = ctx.createGain(); src.buffer = b; G.gain.value = g; src.connect(G); G.connect(konG); if (wet > .01) { const w = ctx.createGain(); w.gain.value = wet * O.konusma; G.connect(w); w.connect(rev); }
  const t0 = ctx.currentTime + .03, dur = s[2]; src.start(t0, y, dur); vEnd = t0 + dur; vd.gain.cancelScheduledValues(0); vd.gain.setTargetAtTime(O.kis ? .50 : 1, ctx.currentTime, .12); vd.gain.setTargetAtTime(1, t0 + dur + .15, .5);
  if (!s.env) { const d = b.getChannelData(0), sr = b.sampleRate, n = Math.ceil(dur * 60), e = new Float32Array(n), i0 = y * sr | 0, L = sr / 60 | 0; let mx = 1e-4; for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < L; j += 3) { const x = d[i0 + i * L + j] || 0; q += x * x; } e[i] = Math.sqrt(q / (L / 3)); mx = Math.max(mx, e[i]); } for (let i = 0; i < n; i++) e[i] = Math.pow(e[i] / mx, .75); s.env = e; }
  let dead = 0; const h = { dur, id: s[0] + ':' + s[1], t: () => ctx.currentTime - t0, stop(f) { dead = 1; try { G.gain.setTargetAtTime(0, ctx.currentTime, f / 3); src.stop(ctx.currentTime + f * 2); } catch (e) { } }, level() { const t = ctx.currentTime - t0; return dead || t > dur ? -1 : t < 0 ? 0 : s.env[Math.min(s.env.length - 1, t * 60 | 0)]; } }; src.onended = son; return h;
}
export const ready = () => !!ctx && Object.keys(buf).length > 5;
