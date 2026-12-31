// Charmer’s Asylum: Kum Yılanı dövüşünde çalar, ana menüden de dinlenir
import * as A from './audio.js';
import { $ } from './ui.js';
import { G } from './game.js';
import { O } from './secenek.js';
let on = 0; const yaz = () => { const b = $('asyb'); if (b) b.textContent = on ? '■ Asylum' : '♪ Asylum'; };
export function kur() { const b = document.createElement('button'); b.className = 'btn'; b.id = 'asyb'; b.onclick = async () => { if (!A.ready()) await A.unlock(); on = !on; A.setVol(O.ses); A.music(on ? 'asylum' : 'sarki', on ? .95 : .85, 1); yaz(); }; $('sarkib').after(b); yaz(); $('sarkib').addEventListener('click', () => { on = 0; yaz(); }); }
export function kare() { if (on && G.mode !== 'menu') { on = 0; yaz(); } }
