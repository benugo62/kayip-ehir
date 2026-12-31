// Başlatma, menüler, ayarlar, ana döngü
import * as THREE from '../vendor/three.module.js';
import * as C from './core.js';
import * as Geo from './geo.js';
import { esyaYukle } from './esya.js';
import { kumasDoku } from './ten.js';
import * as WW from './world.js';
import { loadModels, modelYukle } from './actors.js';
import * as A from './audio.js';
import { ui, $, inp, initInput, readInput, kolMenu, touch } from './ui.js';
import { O, dinle, koy, tusAd } from './secenek.js';
import { initAyar, ac as ayarAc, kapat as ayarKapat, acik as ayarAcik, sayac } from './ayar.js';
import { menuBasla, menuBitir, fragman } from './fragman.js';
import { aniYukle } from './ani.js';
import { isit } from './isit.js';
import { hareketYukle } from './hareket.js';
import { initNet, upNet, netAc, ayril, panel, mimik, sohbet, sayiTus, N as net } from './cevrim.js';
import { sozu } from './konus.js';
import './dil.js';
import { initKod, upKod, zip, tisort, dene as kodDene, acik as kodlar } from './kod.js';
import { initYoldas, upYoldas, ac as yzBasla, kapa as yzBitir, Y as yoldas, emret } from './yoldas.js';
import { initZeka, yzAc, soz as yzSoz, hizli, hizliTus, zekaBagla, anla, eylemOku } from './zeka.js';
import * as Gm from './game.js';
import { resetDoors, buildPages, setPages, drawMap } from './yasam.js';
import * as Hatira from './hatira.js';
import { upSand, clearSand, memory } from './hatira.js';
import { initFox, upFox, fox, guide, hideFox } from './tilki.js';
import { initNight, upNight, upStone, throwStone, night, nav } from './gece.js';
import { wakeFilm, startGaze, initDev, upDev, upGaze, dev, devAtTower, showDev } from './dev.js';
import { initQuests, upQuests, sky, dbgQ } from './gorev.js';
import { buildDeep, initDeep, upDeep, resetDeep, shout, floorD, ceilD, dbgD } from './derin.js';
import { whale } from './balina.js';
import { initGuide, upGuide, skip } from './rehber.js';
import { upGestures, gesture } from './jest.js';
import * as jest from './jest.js';
import * as el from './el.js';
import { initIsik, upIsik, filmOn, filmOff, wet } from './isik.js';
import * as isik from './isik.js';
import { initWar, upWar, fire, timeScale, startRaid, endRaid, startBoss, skipBoss, bossWon, resetWar, hudW, S as warS, targets, setWon, zorDegis } from './savas.js';
import { initUcuncu, upUcuncu, dbg3 } from './ucuncu.js';
import { knock, upKnock, koState } from './dus.js';
import { initKonus, kayit } from './konus.js';
import { intro, ending, finish, setCredits, dbg } from './cine.js';

const { G } = Gm, qs = new URLSearchParams(location.search);
let saved = null; try { saved = JSON.parse(localStorage.getItem('kayip-sehir') || 'null'); } catch (e) { }
/** otomatik kalite: telefonda belleğe, bilgisayarda ekran kartının ölçülen hızına göre */
let otoL = 1; const autoQ = () => otoL; async function kartSec() { if (touch) return otoL = (navigator.deviceMemory || 4) >= 8 ? 1 : 0; const p = await C.kartPuani(), c = navigator.hardwareConcurrency || 8; window.__puan = p; otoL = p < 110 ? 0 : p < 560 ? 1 : p < 3200 ? 2 : 3; if (c < 5) otoL = Math.min(otoL, 1); else if (c < 7) otoL = Math.min(otoL, 2); try { const s = localStorage.getItem('kayip-sehir-kart'); if (s !== null) otoL = Math.min(otoL, Math.max(0, +s)); } catch (e) { } return otoL; }
let done = 0; const ISIN = 26, total = 45 + 5 + 51 + 4 + 3 + ISIN; const step = (t) => { done++; $('bar').style.transform = `scaleX(${Math.min(1, done / total)})`; $('pct').textContent = Math.round(Math.min(1, done / total) * 100) + '%'; if (t) $('ldt').textContent = t; }; const frame = () => new Promise((r) => { let ok = 0; const f = () => { if (!ok) { ok = 1; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); });

// açılış/oyun ekran kartını düşürdüyse bir sonraki açılış bir kademe hafif başlar
let eased = 0, lost = 0; const MK = 'kayip-sehir-acilis'; function mark(v) { try { if (v === undefined) { const r = localStorage.getItem(MK); return r === null ? null : +r; } if (v === null) localStorage.removeItem(MK); else localStorage.setItem(MK, v); } catch (e) { } return null; }
addEventListener('pagehide', () => { if (!lost) mark(null); });
async function boot() {
  ui.screen('load'); C.setQuality(1); C.initCore($('c')); const kart = await kartSec(); let lv = qs.has('q') ? +qs.get('q') : O.q >= 0 ? O.q : kart; const cr = mark(); if (cr !== null && !qs.has('q') && lv >= cr) { lv = Math.max(0, cr - 1); koy('q', lv); eased = 1; } mark(lv); C.setQuality(lv); C.applyShadows(); C.resize();
  if (C.Q.level > 0 && !Geo.TEL) C.giAc(); const [, geo] = await Promise.all([Geo.loadTextures(() => step('Taşlar ve sıvalar')), loadModels(() => step('Yolcular')), A.loadAudio(() => step('Ezgiler')), modelYukle('bebek').catch(() => 0), hareketYukle('ana').catch((e) => console.warn('hareket yok', e)), C.Q.level > 0 && !Geo.TEL ? C.isikHacmi().catch((e) => console.warn('ışık hacmi yok', e)).then(() => step('Işık')) : step(), C.gokYukle(Geo.TEL || C.Q.level < 2).catch((e) => console.warn('gökyüzü yok', e)).then(() => step('Gökyüzü')), esyaYukle().catch((e) => console.warn('eşya yok', e)).then(() => step('Eşyalar')), kumasDoku().catch(() => 0)]); const hrk = hareketYukle('stil').catch((e) => console.warn('hareket yok', e));
  step('Şehir kumdan çıkarılıyor'); await frame(); Geo.makeMaterials(); WW.lateMaterials(); Object.assign(WW.W, { deepBuild: buildDeep, deepFloor: floorD, deepCeil: ceilD }); WW.buildWorld(geo); step('Gölgeler'); await frame(); Gm.initGame(); Gm.ITEMS.push(...buildPages()); initFox(); initNight(); initDev(); initQuests(); initDeep(); initWar(); initGuide(); wet.actors = [Gm.boy, Gm.mom, Gm.dad]; initIsik(); initUcuncu(); initKonus(); initNet(); initKod(); initYoldas(); initZeka((f) => begin(f, 1)); yoldas.log = (a, t, r) => Gm.H.yazLog(a, t, O.yRenk); Object.assign(Gm.H, { yzOn: () => yoldas.on, yzSoz }); Gm.H.lights = upIsik; Object.assign(Gm.H, { startRaid, endRaid, startBoss, skipBoss, bossWon, resetWar, raidOn: () => !!warS.raid }); Object.assign(Gm.H, { life2(dt) { upSand(dt); if (G.mode !== 'menu') { upFox(dt); upNight(dt); upStone(dt); upGaze(dt); upDev(dt); } upQuests(dt); upDeep(dt); upGestures(dt); upWar(dt); upGuide(dt); upUcuncu(dt); upKnock(dt); upNet(dt); upYoldas(dt); upKod(dt); }, mus: Gm.music, hunted: () => night.hunt, nightOn: () => night.on || night.routes, guide, tower: () => { if (G.seals.size >= 3) devAtTower(); } }); Gm.H.resetDoors = resetDoors; Gm.H.setPages = setPages; Gm.H.map = drawMap; G.pages = new Set(); G.rooms = new Set();
  await aniYukle().then(() => { window.aniOk = 1; }, (e) => console.warn('anı yüklenemedi', e)); await hrk; for (const k of ['mother', 'father', 'boy']) Hatira.sand(k); step('Işık'); await frame();
  // oyunda görünecek her şeyi yükleme ekranında bir kez çiz: başlayınca takılma olmaz
  { const d0 = done; C.setTOD('sunset'); C.updateCore(.016, new THREE.Vector3(0, 0, 0)); if (!qs.has('hz')) { await isit((k) => { done = d0 + Math.round(k * ISIN) - 1; step(k < .45 ? 'Işık' : k < .65 ? 'Taşlar yerine oturuyor' : 'Gölgeler'); }, frame); Geo.bosalt(); C.basla(C.sahneOlc()); } } step('Hazır'); await frame();
  let hot = null; try { hot = window.claude?.hot; hot?.snapshot?.(() => ({ save: G.saved, playing: G.mode === 'play' })); } catch (e) { }
  menu(); requestAnimationFrame(loop); if (C.yazilimKart() && !qs.has('q')) setTimeout(() => ui.toast('Tarayıcı ekran kartını kullanmıyor', 'Oyun bu yüzden kasar. Tarayıcı ayarlarında “donanım hızlandırma”yı açıp tarayıcıyı yeniden başlat', 14), 2500); const d = hot?.data; if (d?.save) saved = d.save, menu(); window.done = 1; setTimeout(() => { if (!lost) mark(null); }, 20000); if (eased) ui.toast('Grafik bir kademe düşürüldü', 'Geçen sefer ekran kartı zorlandı. Ayarlar’dan değiştirebilirsin');
}
function menu() { yzBitir(); G.boyK = 1; G.zh = G.zv = 0; Gm.boy.root.scale.setScalar(1); $('zipb').hidden = true; tisort(); $('sohf').hidden || sohbet(false); menuBitir(); G.mode = 'menu'; G.cine = null; G.lock = 0; G.chase = false; Gm.fear.set(0); Gm.fear.turn(0); filmOff(); C.mods.sunMul = C.mods.envMul = 1; C.fx.storm = C.fx.white = 0; G.senk = null; Gm.H.senk = null; Gm.cam.side = .3; C.U.uUnder.value = 0; ui.screen('menu'); ui.hud(false); ui.title(false); $('cont').hidden = !(saved && saved.stage > 0 && saved.stage < 6); G.fadeT = 0; G.fadeS = .9; $('start').textContent = $('cont').hidden ? 'Yolculuğa başla' : 'Baştan başla'; Gm.props.scarf.visible = false; menuBasla(); if (A.ready()) { A.music('sarki', .8, 2.5); A.loop('wind', .14, 2); } ($('cont').hidden ? $('start') : $('cont')).focus({ preventScroll: true }); }
const BT = ['start', 'cont', 'cevb', 'sineb', 'yzb'];
async function kilit(f) { if (begin.b) return; begin.b = 1; BT.forEach((b) => { $(b).disabled = true; }); $('menu').classList.add('busy'); try { await A.unlock(); A.setVol(O.ses); await f?.(); } finally { begin.b = 0; BT.forEach((b) => { $(b).disabled = false; }); $('menu').classList.remove('busy'); } }
async function begin(fresh, yz) { if (!yz) koy('yoldas', fresh ? 0 : (saved || G.saved)?.yz ? 1 : 0);
  if (begin.b) return; await kilit(async () => { if (touch) { try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch (e) { } } }); menuBitir(); Gm.clearTimers(); Gm.boy.show(true); ui.screen('');
  if (fresh) { resetAll(); intro(() => { Gm.restore(0, [], []); go(); Gm.after(1.5, () => Gm.say('Neredeler…? Onları bulmalıyım.', 4)); Gm.after(6, () => ui.toast(touch ? 'Sol: yürü · Sağ: bak' : 'WASD yürü · Fare bak · Shift koş', touch ? 'Parlayan şeylere yaklaş ve dokun' : 'E ile etkileş · M harita · N defter · H ipucu')); }); } else { filmOff(); C.fx.vol = .072; Gm.boy.show(true); resetAll(); const s = saved || G.saved; if (s.stage >= 2) G.hasBook = 1; Gm.restore(Math.min(5, s.stage), s.beads, s.pages || [], s); C.fx.fade = 1; G.fadeT = 0; go(); }
}
function resetAll() { Gm.H.setU?.({}, 0); G.fails = G.kills = 0; resetDeep(null); clearSand(); showDev(0); hideFox(); G.dev = 0; G.safe = null; C.mods.sunMul = C.mods.envMul = C.mods.fogMul = 1; resetDoors(); setPages([]); G.beads.clear(); ui.beads(0, 7); G.lamp = false; WW.W.pillars.forEach((p) => { p.on = false; }); WW.W.door.position.y = 0; WW.W.doorT = 0; WW.W.doorCol.off = false; WW.W.brazierMesh.visible = false; if (WW.W.brLit) { WW.W.torches.splice(-2, 2); WW.W.brLit = 0; } const e = WW.W.blockE; e.visible = true; e.position.y = 0; e.userData.fall = 0; WW.W.blockEcol.off = false; WW.W.blockN.visible = false; WW.W.blockNcol.off = true; Gm.foes.forEach((f) => { f.st = 'dead'; }); Gm.resetFoes(); Gm.props.lantern.visible = true; Gm.props.lantern.position.copy(WW.W.items.book).add(new THREE.Vector3(.42, .22, .12)); G.saved = null; }
function go() { if (O.yoldas && !G.net) { if (!yoldas.on) $('sohl').textContent = ''; yzBasla(); zekaBagla(); } else yzBitir(); G.mode = 'play'; G.cine = null; G.lock = 0; ui.screen(''); ui.hud(true); $('c').focus?.({ preventScroll: true }); }
/* ---- çevrimiçi: aynı şehir, hikâye kapalı ---- */
Object.assign(Gm.H, { netBasla: async () => { await kilit(); menuBitir(); Gm.clearTimers(); resetAll(); G.net = 1; Gm.restore(2, [0, 1, 2, 3, 4, 5, 6], [], {}); G.stage = 8; G.dev = 0; ui.beads(0, 7); fox.on = false; hideFox(); W0(); Gm.props.lantern.visible = true; G.lamp = true; Gm.boy.show(true); Gm.boy.mood({ smile: .2 }); C.fx.fade = 1; G.fadeT = 0; G.fadeS = 1; go(); }, netBitti: () => { $('bitis').classList.remove('on'); ui.toast('Odadan ayrıldın'); menu(); }, onizle() { }, ciz_: 0 });
const W0 = () => { WW.W.notes?.forEach((m) => { m.visible = m.userData.g.visible = false; }); };
function pause(auto) { if (ayarKapat()) return; if (G.net) { if (!$('sohf').hidden) return sohbet(false); if (!$('mimp').hidden) return mimik(false); if (!$('odap').hidden) return panel(false); if ($('pause').classList.contains('on')) return auto ? 0 : resume(); if (auto) return; $('pbas').textContent = 'Oyun arkada sürüyor'; $('gpu').textContent = ''; inp.kapa = 1; ui.screen('pause'); try { document.exitPointerLock?.(); } catch (e) { } $('res').focus({ preventScroll: true }); return; } if ($('net').classList.contains('on')) return $('ngeri').click(); if ($('yz').classList.contains('on')) return $('yzgeri').click(); if (yoldas.on && !$('yzk').hidden) return hizli(false); if (!$('sohf').hidden) return sohbet(false); $('pbas').textContent = 'Duraklatıldı'; if (G.mode === 'play') { G.mode = 'pause'; ui.screen('pause'); { const s = C.stats(); $('gpu').textContent = [C.gpuName(), `${s.w}×${s.h}`, `${s.fps} kare/sn`].filter(Boolean).join(' · '); } ui.hud(false); A.suspend(true); try { document.exitPointerLock?.(); } catch (e) { } if (!auto) $('res').focus({ preventScroll: true }); } else if (G.mode === 'pause' && !auto) resume(); else if (G.mode === 'book') Gm.closeBook(); }
let calar = 1; $('sarkib').onclick = async () => { if (!A.ready()) await A.unlock(); else calar = !calar; $('sarkib').textContent = calar ? '♪ Şarkıyı durdur' : '♪ Şarkıyı dinle'; A.setVol(O.ses); A.music(calar ? 'sarki' : null, .9, 1); };
/* tarayıcı sese ilk dokunuşta izin verir: menüde şarkı o an başlar */
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, async (e) => { if (G.mode !== 'menu' || A.ready() || BT.includes(e.target?.id)) return; await A.unlock(); A.setVol(O.ses); if (G.mode === 'menu') { A.music('sarki', .85, 1); A.loop('wind', .12, 2); } });
function resume() { if (G.net) { inp.kapa = 0; ui.screen(''); $('c').focus?.({ preventScroll: true }); return; } if (G.mode !== 'pause') return; A.suspend(false); go(); }
function credits() { G.mode = 'credits'; A.music('sarki', .85, 2.5); ui.screen('credits'); if (!G.hile) { try { localStorage.removeItem('kayip-sehir'); } catch (e) { } saved = null; } $('again').focus({ preventScroll: true }); }
setCredits(credits);
/* ---- skip ---- */
let sk = -1; const skipDown = () => { if (G.cine && sk < 0 && !dbgD.fl.on) sk = 0; }, skipUp = () => { sk = -1; $('skb').style.transform = 'scaleX(0)'; };
/* ---- ayarlar ---- */
initAyar({ otoQ: autoQ, zor: zorDegis, ciz() { if (G.mode === 'pause' && C.renderer) C.render(); }, dene() { const k = sozu('Tam isabet!'); if (k) A.speak(k, { who: 'dene' }); }, sil() { try { localStorage.removeItem('kayip-sehir'); } catch (e) { } saved = G.saved = null; $('cont').hidden = true; $('start').textContent = 'Yolculuğa başla'; } });
const tusEt = () => document.querySelectorAll('[data-tus]').forEach((e) => { e.textContent = tusAd(e.dataset.tus); }); dinle(['tus', 'dil'], tusEt); tusEt();
$('ayarb').onclick = () => ayarAc(() => { ui.screen('menu'); $('ayarb').focus({ preventScroll: true }); }); $('ayarp').onclick = () => ayarAc(() => { ui.screen('pause'); $('ayarp').focus({ preventScroll: true }); });
$('cevb').onclick = async () => { await kilit(); netAc(() => { ui.screen('menu'); $('cevb').focus({ preventScroll: true }); }); };
$('yzb').onclick = async () => { await kilit(); yzAc(() => { ui.screen('menu'); $('yzb').focus({ preventScroll: true }); }, !$('cont').hidden); };
$('sineb').onclick = async () => { await kilit(); ui.screen(''); fragman(() => { menu(); $('sineb').focus({ preventScroll: true }); }); };
$('emekb').onclick = () => { G.emek = 1; ui.screen('credits'); $('again').focus({ preventScroll: true }); };
$('start').onclick = () => begin(true); $('cont').onclick = () => begin(false); $('res').onclick = resume; $('quit').onclick = () => { if (G.net) { inp.kapa = 0; return ayril(); } A.suspend(false); saved = G.saved || saved; Gm.clearTimers(); menu(); }; $('again').onclick = () => { if (G.emek) { G.emek = 0; ui.screen('menu'); $('emekb').focus({ preventScroll: true }); return; } ui.screen(''); C.fx.fade = 1; menu(); }; $('tyn').onclick = () => shout(); $('tfox').onclick = () => Gm.hint(); $('tst').onclick = () => fire(); $('bookx').onclick = () => Gm.closeBook();
$('mp').onclick = () => { if (G.mode === 'play' && G.stage === 4.5) Gm.say('Babamın haritası burayı göstermiyor.', 3); else if (G.mode === 'play' && !G.lock && !G.chase) Gm.openBook(3); };
$('nt').onclick = () => { if (G.mode === 'play' && G.stage >= 2) Gm.openBook(0); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.net || !O.arka) { if (O.arka) A.suspend(true); } else if (G.mode === 'play') pause(true); else if (G.mode !== 'pause') A.suspend(true); } else if (G.mode !== 'pause') A.suspend(false); });
addEventListener('resize', () => { C.resize(); if (G.mode === 'pause' || G.mode === 'book') C.render(); });
$('c').addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = 1; mark(C.Q.level); fail('Ekran kartı bağlantısı koptu. Sayfayı yenile: oyun bir kademe hafif grafikle açılacak, kaydın duruyor.'); });
initInput($('c'), { act: () => { if (G.mode === 'book') Gm.closeBook(); else Gm.doAct(); }, pause, book: () => { if (G.net) return; if (G.mode === 'book') Gm.closeBook(); else if (G.mode === 'play' && G.stage >= 2 && !G.lock) Gm.openBook(0); }, map: () => { if (G.net) return; if (G.mode === 'book') Gm.closeBook(); else if (G.mode === 'play' && G.stage === 4.5) Gm.say('Babamın haritası burayı göstermiyor. Kimse buraya inmemiş ki.', 3.6); else if (G.mode === 'play' && !G.lock && !G.chase) Gm.openBook(3); }, stone: fire, shout, skipQ: skip, hint: () => { if (!G.net) Gm.hint(); }, skipDown, skipUp, zip, oda: 1, odaP: () => { if (G.net && G.mode === 'play') panel(); }, mimik: () => { if (G.net) mimik(); else if (G.mode === 'play') hizli(); }, sohbet: () => { if (G.net || yoldas.on && G.mode === 'play') sohbet(true); }, sayi: (n) => { hizliTus(n) || sayiTus(n); }, playing: () => G.mode === 'play' && !inp.kapa }); if (touch) document.body.classList.add('touch');
/* ---- döngü ---- */
let last = 0; function loop(t) { requestAnimationFrame(loop); if (window.__stop) return; if (O.fps && t - last < 1000 / O.fps - 1.6) return; const ger = (t - last) / 1000 || .016, dt = Math.min(.25, ger); last = t; if (document.querySelector('.scr.on')) kolMenu(dt); /* kare gecikince zaman yavaşlamaz: süre küçük adımlara bölünür */ const n = Math.max(1, Math.ceil(dt / .036)); for (let i = 0; i < n; i++) advance(dt / n); sayac(dt); if (G.mode !== 'pause' && G.mode !== 'credits') { C.adapt(ger); C.render(); } }
export function advance(dt) { if (G.mode === 'pause' || G.mode === 'credits') return; readInput({ act: Gm.doAct, stone: fire, pause, hint: () => { if (!G.net) Gm.hint(); }, map: () => { if (G.net) return; if (G.mode === 'play' && !G.lock && !G.chase && G.stage !== 4.5) Gm.openBook(3); }, book: () => { if (!G.net && G.mode === 'play' && G.stage >= 2 && !G.lock) Gm.openBook(0); } }); if (Gm.H.senk) dt = Gm.H.senk(dt); if (sk >= 0) { sk += dt; $('skb').style.transform = `scaleX(${Math.min(1, sk / .7)})`; if (sk > .7) { skipUp(); C.fx.fade = 1; finish(); } } { const k = timeScale(dt); dt *= k; } Gm.tick(dt); C.updateCore(dt, G.mode === 'play' ? Gm.player.pos : focusOf()); ui.update(dt); A.updateAudio(dt); }
const _f = new THREE.Vector3(); function focusOf() { C.camera.getWorldDirection(_f); return _f.multiplyScalar(G.mode === 'menu' ? 30 : 9).add(C.camera.position); }
function fail(m) { window.done = window.__err = 1; $('ldt').textContent = m; $('pct').textContent = ''; ui.screen('load'); $('load').classList.add('err'); }
boot().catch((e) => { console.error(e); if (!e.gl) return fail('Oyun yüklenemedi. Sayfayı yenileyip tekrar dene.'); if (!C.renderer) mark(null); fail(window.WebGL2RenderingContext ? 'Tarayıcı ekran kartını kullanamıyor. Tarayıcıyı tamamen kapatıp yeniden aç. Düzelmezse tarayıcı ayarlarında “donanım hızlandırma”yı aç ve bağlantıyı Chrome ya da Edge’de dene.' : 'Bu tarayıcıda 3B grafik (WebGL 2) yok. Bağlantıyı güncel Chrome, Edge, Safari ya da Firefox’ta aç.'); });
window.__g = { kodDene, kodlar, zip, net, yoldas, emret, anla, eylemOku, yzSoz, N: net, O, koy, fragman, menu, menuBitir, ayarAc,  dbg3, knock, koState, kayit, isik, gesture, jest, el, warS, startBoss, startRaid, fire, targets, setWon, dbgD, whale, memory, wakeFilm, startGaze, fox, night, nav, dev, dbgQ, sky, G, Gm, C, WW, A, begin, advance, dbg, finish, ending, inp, THREE, Geo };

void ayarAcik;
