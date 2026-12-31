// Karakter sesleri: her altyazının kaydı, dudak eşlemesi, müziğin geri çekilmesi
import * as A from './audio.js';
import { ui } from './ui.js';
import { G, H, boy, mom, dad, after } from './game.js';
import { SOZ, PAKET } from './sozler.js';
import { SOZ_EN, PAKET_EN } from './sozler_en.js';
import { O, dinle } from './secenek.js';

export const temiz = (t) => String(t).replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
export const kayit = [];
/** repliğin seçili dildeki kaydı; k her zaman Türkçe metindir */
export const sozu = (k) => (O.dil ? SOZ_EN : SOZ)[k]; const inen = new Set(), indir = () => { for (const p of O.dil ? PAKET_EN : PAKET) if (!inen.has(p)) { inen.add(p); A.loadVox(p); } };
const WHO = { 'AMARİ': () => boy, ANNE: () => mom, BABA: () => dad };
/** paketleri arka planda indir; oyun bunu beklemez */
export function initKonus() {
  indir(); dinle('dil', () => { A.hush(); indir(); }); ui.voice = (t, who) => { const s = sozu(temiz(t)); if (!s) return 0; const a = WHO[who]?.() || H.kim?.(who), film = G.mode === 'cine'; kayit.push([G.time, who || 'ANLATICI', temiz(t), s[2]]); const v = A.speak(s, { who: who || '-', g: s[3] ?? 1, wet: s[4] ?? (A.env.cave > .1 ? .45 : film ? .10 : .05) }); if (!v) return 0; if (a) { a.vox = v; a.talk = 0; } return v.dur; };
}
/** defter sayfasını babanın sesi okur; defter kapanınca susar */
let okT = 0; H.oku = (t) => { clearTimeout(okT); const s = sozu(temiz(t)); if (s) okT = setTimeout(() => { if (G.mode === 'book') A.speak(s, { who: 'oku', wet: .18 }); }, 700); };
/** Amari söyler: k 0–1 kıta arası dizeler, 9 koro eşliğinde bütün ninni */
A.setSar((k) => { const s = sozu('#sar' + k); if (!s) return; if (k === 9) A.sfx('koro', 1); const v = A.speak(s, { who: 'AMARİ', g: k === 9 ? 0 : 1, wet: .35 }); if (v) { boy.vox = v; boy.talk = 0; } const D = ['Kaybolursan şarkımı dinle…', 'Yıldızlar söyler sana…', 'Karanlıkta korkma sakın…', 'Şarkım getirir bana…']; (k === 9 ? [0, 1, 2, 3] : [k * 2, k * 2 + 1]).forEach((i, j) => after(.4 + j * 6.7, () => ui.sub(D[i], 5.6, 'AMARİ'))); });
H.sus = () => { clearTimeout(okT); A.hush(); };
